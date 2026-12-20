import type { AuditFinding, AuditReport } from '../types/gga';

const NETWORK_CALL_REGEX =
  /\b(requests\.(get|post|put)|urllib\.request|httpx\.|openai\.|anthropic\.|google\.genai|aiohttp\.ClientSession)\b/i;

const MODEL_HINTS: readonly { readonly pattern: RegExp; readonly label: string }[] = [
  { pattern: /gemma[-_\s]?4[-_\s]?31b/i, label: 'Gemma 4 31B' },
  { pattern: /gemma[-_\s]?4[-_\s]?26b/i, label: 'Gemma 4 26B MoE' },
  { pattern: /gemma[-_\s]?4[-_\s]?12b/i, label: 'Gemma 4 12B' },
  { pattern: /qwen[-_\s]?3[-_\s]?vl/i, label: 'Qwen3-VL' },
  { pattern: /qwen[-_\s]?2\.?5[-_\s]?vl/i, label: 'Qwen2.5-VL' },
  { pattern: /glm[-_\s]?4\.?5v/i, label: 'GLM-4.5V' },
  { pattern: /ui[-_\s]?tars/i, label: 'UI-TARS' },
  { pattern: /nitrogen/i, label: 'NitroGen' },
];

export function auditAgentCode(rawCode: string): AuditReport {
  const code = rawCode.trim();
  const findings: AuditFinding[] = [];
  let passedChecks = 0;
  const totalChecks = 8;

  const detectedModel =
    MODEL_HINTS.find((entry) => entry.pattern.test(code))?.label ?? 'Not detected';

  const usesSglang = /sglang|radix/i.test(code);
  const usesVllm = /\bvllm\b|async_llm|AsyncLLMEngine/i.test(code);
  const usesTransformers = /from transformers import|\.generate\s*\(/i.test(code);

  const detectedEngine = usesSglang
    ? 'SGLang'
    : usesVllm
      ? 'vLLM'
      : usesTransformers
        ? 'Transformers (synchronous)'
        : 'Custom / Unspecified';

  // 1. Offline safety
  if (NETWORK_CALL_REGEX.test(code)) {
    findings.push({
      id: 'offline-network',
      severity: 'Critical',
      category: 'Offline Safety',
      title: 'Outbound HTTP or hosted LLM client detected',
      detail:
        'Evaluation runs strictly offline with no internet access. Calls to requests, urllib, httpx, openai, anthropic, or genai SDKs will crash or hang the harness.',
      recommendation:
        'Remove all external API calls and load checkpoints from local Kaggle input paths with local_files_only=True (unless talking strictly to a localhost SGLang/vLLM server).',
    });
  } else {
    passedChecks += 1;
    findings.push({
      id: 'offline-safe',
      severity: 'Good',
      category: 'Offline Safety',
      title: 'No external API / outbound network patterns found',
      detail: 'Static scan found no references to hosted LLM SDKs or outbound HTTP libraries.',
      recommendation: 'Double-check local_files_only=True on every Hugging Face processor/model loader.',
    });
  }

  // 2. Local loading hygiene
  if (usesTransformers && !/local_files_only\s*=\s*True/i.test(code)) {
    findings.push({
      id: 'local-files-only',
      severity: 'High',
      category: 'Offline Safety',
      title: 'Missing local_files_only=True on model loader',
      detail:
        'Hugging Face AutoProcessor/AutoModel loaders attempt Hub metadata checks if local_files_only=True is omitted.',
      recommendation: 'Pass local_files_only=True and point paths directly to /kaggle/input/...',
    });
  } else {
    passedChecks += 1;
  }

  // 3. Real-time serving latency
  if (usesTransformers && !usesSglang && !usesVllm) {
    findings.push({
      id: 'blocking-transformers',
      severity: 'High',
      category: 'Latency',
      title: 'Blocking Transformers .generate() misses 200 ms real-time ticks',
      detail:
        'Synchronous .generate() on a 26B–31B VLM takes roughly 900–2,200 ms per frame, causing the game loop to drop 4–10 consecutive ticks per decision.',
      recommendation:
        'Migrate serving to SGLang (RadixAttention prefix caching) or vLLM (FP8), add async threading, and decouple fast reflexes from System-2 planning.',
    });
  } else if (usesSglang || usesVllm) {
    passedChecks += 1;
    findings.push({
      id: 'fast-engine',
      severity: 'Good',
      category: 'Latency',
      title: `Fast inference engine detected (${detectedEngine})`,
      detail: 'PagedAttention / RadixAttention engines dramatically reduce TTFT on repeated game prompts.',
      recommendation: 'Combine with bounded vision windows (2–4 frames) and speculative decoding if supported.',
    });
  } else {
    findings.push({
      id: 'engine-unspecified',
      severity: 'Medium',
      category: 'Latency',
      title: 'Inference engine could not be verified from snippet',
      detail: 'No explicit SGLang, vLLM, or Transformers serving setup appeared in the pasted code.',
      recommendation: 'Verify that average decision turnaround stays under 200 ms or emits buffered sequence actions.',
    });
  }

  // 4. Protocol field coverage
  const usesImage = /obs\.image/i.test(code);
  const usesInfo = /obs\.info/i.test(code);
  const usesHistory = /obs\.(frames|history)/i.test(code);
  const usesLastAction = /obs\.last_action/i.test(code);

  if (usesImage && usesInfo && (usesHistory || usesLastAction)) {
    passedChecks += 1;
    findings.push({
      id: 'protocol-rich',
      severity: 'Good',
      category: 'Protocol',
      title: 'Rich GGA observation usage (image, info, temporal/action feedback)',
      detail: 'Reading obs.frames/history or obs.last_action lets the agent infer motion velocity and detect dead inputs.',
      recommendation: 'Cap history length to 2–4 recent frames to keep KV cache bounded across 10-minute episodes.',
    });
  } else {
    findings.push({
      id: 'protocol-minimal',
      severity: 'Medium',
      category: 'Protocol',
      title: 'Incomplete observation context (single-frame or missing feedback)',
      detail: `Detected: obs.image=${usesImage}, obs.info=${usesInfo}, obs.frames/history=${usesHistory}, obs.last_action=${usesLastAction}. Single frames cannot tell projectile direction or whether the last keypress worked.`,
      recommendation: 'Include a short 2–4 frame window plus obs.last_action and a cheap L1 pixel diff check.',
    });
  }

  // 5. Action space & sequence macros
  const usesSequence = /["']sequence["']/i.test(code);
  const usesNamedKeys = /NAMED_KEYS/i.test(code);
  if (usesSequence && usesNamedKeys) {
    passedChecks += 1;
    findings.push({
      id: 'action-sequence-ok',
      severity: 'Good',
      category: 'Action Space',
      title: 'Uses NAMED_KEYS validation and multi-step sequence actions',
      detail: 'Validating keys prevents silent no-ops, and sequence bursts mask VLM latency spikes.',
      recommendation: 'Abort queued sequence steps immediately if a pixel-diff spike signals death or level transition.',
    });
  } else {
    findings.push({
      id: 'action-single',
      severity: 'Medium',
      category: 'Action Space',
      title: usesNamedKeys
        ? 'Single-step actions only (no sequence macro buffer)'
        : 'Missing NAMED_KEYS validation or sequence action batching',
      detail:
        'Emitting only one keypress per VLM call wastes ticks whenever inference exceeds 200 ms, and unvalidated key strings are silently ignored by the harness.',
      recommendation:
        'Validate every key against gga.protocol.NAMED_KEYS and emit short sequence macros for predictable movement.',
    });
  }

  // 6. Continual learning & memory persistence
  const usesMemory =
    /(memory|lessons|notes|episode_log|self\.history|genre_prior|reflexion|collage)/i.test(code);
  if (usesMemory) {
    passedChecks += 1;
    findings.push({
      id: 'memory-present',
      severity: 'Good',
      category: 'Memory',
      title: 'Stateful memory or lesson buffer detected',
      detail: 'Maintaining structured notes across deaths lets the agent improve over 10-minute episodes.',
      recommendation: 'Partition keys by game/obs.info hash so game-specific bindings never leak across the 32 games.',
    });
  } else {
    findings.push({
      id: 'memory-stateless',
      severity: 'High',
      category: 'Memory',
      title: 'Agent appears stateless across turns and deaths',
      detail:
        'GGA persists the same agent instance sequentially across 32 games. Resetting context every frame discards discovered controls, hazard locations, and winning strategies.',
      recommendation:
        'Add a compact per-game lesson list (Reflexion post-mortem, max 6 bullets) plus a 2×2 keyframe collage fed back on restarts.',
    });
  }

  // 7. Resilience: timeout / exception fallback
  const hasExceptionGuard = /\btry\s*:/i.test(code) && /\bexcept\b/i.test(code);
  const hasTimeout = /(timeout|deadline|time\.monotonic|time\.perf_counter)/i.test(code);
  if (hasExceptionGuard && hasTimeout) {
    passedChecks += 1;
    findings.push({
      id: 'resilience-strong',
      severity: 'Good',
      category: 'Resilience',
      title: 'Exception recovery and timing budget checks present',
      detail: 'Guarding inference with try/except and monotonic clocks prevents single malformed outputs from killing an episode.',
      recommendation: 'Ensure the fallback action releases stuck movement keys or sends a safe wait/probe.',
    });
  } else {
    findings.push({
      id: 'resilience-weak',
      severity: 'High',
      category: 'Resilience',
      title: 'Missing try/except fallback or monotonic latency guard',
      detail:
        'A single JSON parse error or stalled generation can crash an entire 10-minute game run and score 0.000.',
      recommendation:
        'Wrap model parsing in try/except, enforce a monotonic deadline guard, and always fall back to a valid harness action.',
    });
  }

  // 8. Stuck-screen / pixel-diff detection
  const hasPixelDiff = /(diff|ssim|mean\(abs|np\.abs|cv2|optical_flow|hash)/i.test(code);
  if (hasPixelDiff) {
    passedChecks += 1;
  } else {
    findings.push({
      id: 'no-stuck-detector',
      severity: 'Medium',
      category: 'Resilience',
      title: 'No frame-diff / stuck-screen detector found',
      detail:
        'Browser games frequently open on title/instruction screens or pause dialogs where holding a movement key produces zero progress.',
      recommendation:
        'Compare consecutive frames via L1 pixel diff; if unchanged for 3+ ticks, probe Enter/Space or click center/start buttons.',
    });
  }

  const hasCritical = findings.some((f) => f.severity === 'Critical');
  const highCount = findings.filter((f) => f.severity === 'High').length;

  const readinessLevel: AuditReport['readinessLevel'] = hasCritical
    ? 'Submission Blocked'
    : highCount >= 2
      ? 'Needs Latency Tuning'
      : 'Ready for Dry Run';

  const severityOrder: Record<AuditFinding['severity'], number> = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Good: 3,
  };

  return {
    readinessLevel,
    passedChecks,
    totalChecks,
    detectedModelHint: detectedModel,
    detectedEngine,
    findings: [...findings].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]),
  };
}
