import type { RoadmapMilestone, StrategyBlueprint } from '../types/gga';

export const STRATEGY_BLUEPRINTS: readonly StrategyBlueprint[] = [
  {
    id: 'baseline-seq',
    title: 'Baseline Sequential VLM',
    subtitle: 'Public Starter Pattern (Gemma 4 31B, 4-bit Transformers)',
    expectedLatency: '900 – 2,200 ms',
    vramFootprint: '~24 GB / 96 GB',
    estimatedCeiling: '0.15 – 0.30',
    summary:
      'Synchronous single-frame loop calling Hugging Face transformers .generate() directly on the main game thread. Works for slow turn-based menus, stalls badly on every real-time genre.',
    components: [
      'Gemma 4 31B loaded in 4-bit bitsandbytes',
      'Single obs.image JPEG per turn, stateless prompt',
      'One action dict emitted per 1–2 seconds of wall time',
    ],
    tradeoffs: [
      'Leaves ~72 GB of RTX Pro 6000 VRAM unused',
      'Misses 4–10 consecutive 200 ms ticks per decision',
      'No cross-episode lessons or control-key verification',
    ],
    recommendedPreset: {
      system2Id: 'gemma-4-31b-dense',
      system1Id: 'none',
      quantization: 'INT4',
      engine: 'transformers',
      historyFrames: 1,
      outputTokens: 96,
      speculativeDecoding: false,
      prefixCaching: false,
    },
  },
  {
    id: 'moe-sglang',
    title: 'Single Optimized MoE + SGLang',
    subtitle: 'High-Throughput Prefix-Cached Agent with Action Sequences',
    expectedLatency: '180 – 310 ms',
    vramFootprint: '~38 GB / 96 GB',
    estimatedCeiling: '0.45 – 0.58',
    summary:
      'Replaces blocking Transformers with an SGLang server exploiting RadixAttention prefix caching on pinned game rules, bounded 3-frame vision window, sparse thinking, and multi-step sequence macros.',
    components: [
      'Gemma 4 26B MoE in FP8 on SGLang with RadixAttention',
      'StreamingVLM-style bounded KV cache (pinned obs.info + 3 recent frames)',
      'Structured JSON grammar + sequence action bursts + pixel-diff stuck detector',
    ],
    tradeoffs: [
      'Single model architecture simplifies offline Kaggle submission packaging',
      'Still slower than native 20 FPS on bullet-hell shooters and tight platforming',
    ],
    recommendedPreset: {
      system2Id: 'gemma-4-26b-moe',
      system1Id: 'none',
      quantization: 'FP8',
      engine: 'sglang',
      historyFrames: 3,
      outputTokens: 32,
      speculativeDecoding: true,
      prefixCaching: true,
    },
  },
  {
    id: 'dual-process-champ',
    title: 'Dual-Process Reflex + Memory',
    subtitle: 'Recommended Winning Stack for 0.60+ Generalization',
    expectedLatency: '25 – 65 ms reflex · Async S2',
    vramFootprint: '~52 GB / 96 GB',
    estimatedCeiling: '0.62 – 0.78',
    summary:
      'Decouples real-time survival from high-level intelligence. System-2 asynchronously classifies the game genre, writes per-game lessons, and dispatches either a fast neural/OpenCV reflex policy or a Code-World-Model BFS/MCTS solver for grid puzzles.',
    components: [
      'System-2: Gemma 4 26B MoE (FP8, SGLang + EAGLE-3) running async every 0.8–1.5s',
      'System-1: UI-TARS-7B (clicks/grounding) or NitroGen 500M / ViCoR CV reflexes (20 Hz)',
      'Puzzle Mode: Auto-detected static board -> Python BFS/MCTS solver',
      'Memory Bank: Scoped per-game lessons.md + 2×2 keyframe collage + global genre priors',
    ],
    tradeoffs: [
      'Requires disciplined async thread queues & clean VRAM isolation during startup',
      'Higher local engineering & multi-genre eval harness effort before submission',
    ],
    recommendedPreset: {
      system2Id: 'gemma-4-26b-moe',
      system1Id: 'nitrogen-500m',
      quantization: 'FP8',
      engine: 'sglang',
      historyFrames: 3,
      outputTokens: 48,
      speculativeDecoding: true,
      prefixCaching: true,
    },
  },
];

export const WINNING_ROADMAP: readonly RoadmapMilestone[] = [
  {
    id: 'm1-eval-harness',
    phase: 'Phase 01',
    title: 'Build an Anti-Overfit 16-Game Local Eval Harness',
    targetWindow: 'Week 1',
    impact: 'High',
    description:
      'Do not optimize solely on the 4 public sample games. Pair them with 12+ open HTML5 Canvas games (platformer, shmup, breakout, sokoban, match-3, racer, stealth) running inside the exact 20 FPS / 200 ms timing constraint.',
    deliverable: 'Automated local benchmark CSV reporting normalized score & p95 latency per genre.',
  },
  {
    id: 'm2-serving-stack',
    phase: 'Phase 02',
    title: 'Swap Transformers for Async SGLang + Bounded KV Cache',
    targetWindow: 'Weeks 1–2',
    impact: 'High',
    description:
      'Serve Gemma 4 26B MoE or 31B in FP8 via SGLang with RadixAttention caching obs.info + system rules. Apply StreamingVLM-style windowing (keep last 3 frames max) and grammar-constrained JSON output for zero parse failures.',
    deliverable: 'Sub-250 ms decision turnaround with zero OOM over full 10-minute episodes.',
  },
  {
    id: 'm3-memory-reflection',
    phase: 'Phase 03',
    title: 'Add Pixel-Diff Stuck Detector & Scoped Episodic Memory',
    targetWindow: 'Week 2',
    impact: 'High',
    description:
      'Compute L1 frame diff after every action to catch dead keys and menu screens. Log a concise Reflexion post-mortem on score-reset/game-over plus a 2×2 keyframe collage, strictly partitioned into game_scoped and global_heuristics.',
    deliverable: 'Monotonic score curve across restarts during 10-minute continuous runs.',
  },
  {
    id: 'm4-dual-process',
    phase: 'Phase 04',
    title: 'Add Genre Router: ViCoR CV Reflexes, NitroGen & Puzzle MCTS',
    targetWindow: 'Weeks 3–4',
    impact: 'High',
    description:
      'Let System-2 classify genre during the first 10 seconds: route arcade/shooter/racing to sub-10ms CV reflex templates or NitroGen 500M, click-heavy UIs to UI-TARS-7B/grid overlay, and turn-based boards to Python BFS/MCTS.',
    deliverable: 'Async dual-process agent.py breaking past the 0.588 public benchmark.',
  },
  {
    id: 'm5-adaptive-res',
    phase: 'Phase 05',
    title: 'Adaptive Resolution & Sparse-Thinking Decay Schedule',
    targetWindow: 'Week 5',
    impact: 'Medium',
    description:
      'Dynamically allocate thinking tokens (heavy during initial exploration & death recovery, minimal during active combat) and preserve native resolution crops for small projectiles and HUD score OCR (DIAMOND insight).',
    deliverable: 'Ablation proving +0.04–0.08 normalized gain on shooter and puzzle genres.',
  },
  {
    id: 'm6-offline-hardening',
    phase: 'Phase 06',
    title: 'Offline Packaging, Determinism & Timeout Hardening',
    targetWindow: 'Before Feb 22, 2027',
    impact: 'High',
    description:
      'Verify zero outbound network calls, warm-start model compilation before the first game clock ticks, enforce hard per-call fallback timeouts (return safe last action on overrun), and test full sequential 32-episode memory hygiene.',
    deliverable: 'Clean offline Kaggle submission verified via end-to-end dry run.',
  },
];
