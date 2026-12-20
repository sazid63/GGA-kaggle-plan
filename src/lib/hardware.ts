import { COMPETITION_FACTS } from '../data/competition';
import type {
  BudgetEstimate,
  FeasibilityStatus,
  OpenWeightModel,
  Quantization,
  ServingEngine,
  StackConfiguration,
} from '../types/gga';

const BYTES_PER_PARAM: Record<Quantization, number> = {
  BF16: 2.0,
  FP8: 1.05,
  INT4: 0.58,
};

const ENGINE_TTFT_MULTIPLIER: Record<ServingEngine, number> = {
  transformers: 2.4,
  vllm: 1.15,
  sglang: 0.92,
};

const ENGINE_DECODE_MULTIPLIER: Record<ServingEngine, number> = {
  transformers: 2.6,
  vllm: 1.08,
  sglang: 0.94,
};

const QUANT_SPEED_MULTIPLIER: Record<Quantization, number> = {
  BF16: 1.0,
  FP8: 0.72,
  INT4: 0.82,
};

const ENGINE_RUNTIME_OVERHEAD_GB: Record<ServingEngine, number> = {
  transformers: 4.5,
  vllm: 6.5,
  sglang: 6.0,
};

export function estimateModelWeightsGB(
  model: OpenWeightModel,
  quantization: Quantization
): number {
  const raw = model.totalParamsB * BYTES_PER_PARAM[quantization];
  return Number((raw + model.visionOverheadGB * (quantization === 'BF16' ? 1 : 0.75)).toFixed(1));
}

export function estimateSingleModelLatencyMs(
  model: OpenWeightModel,
  quantization: Quantization,
  engine: ServingEngine,
  historyFrames: number,
  outputTokens: number,
  speculativeDecoding: boolean,
  prefixCaching: boolean
): number {
  const frameFactor = 0.75 + 0.25 * Math.max(1, historyFrames);
  const prefixFactor = prefixCaching && engine !== 'transformers' ? 0.58 : 1.0;
  const specFactor = speculativeDecoding && engine !== 'transformers' && model.architecture !== 'DiT' ? 0.56 : 1.0;

  const ttft =
    model.baseTtftMsBF16 *
    QUANT_SPEED_MULTIPLIER[quantization] *
    ENGINE_TTFT_MULTIPLIER[engine] *
    frameFactor *
    prefixFactor;

  const decode =
    model.baseDecodeMsPerTokBF16 *
    Math.max(1, outputTokens) *
    QUANT_SPEED_MULTIPLIER[quantization] *
    ENGINE_DECODE_MULTIPLIER[engine] *
    specFactor;

  return Math.round(ttft + decode);
}

export function classifyFeasibility(headroomGB: number): FeasibilityStatus {
  if (headroomGB < 0) {
    return 'Exceeds 96 GB';
  }
  if (headroomGB < 14) {
    return 'Tight';
  }
  return 'Comfortable';
}

export function estimateStackBudget(
  config: StackConfiguration,
  models: readonly OpenWeightModel[]
): BudgetEstimate {
  const system2 = models.find((m) => m.id === config.system2Id) ?? models[0];
  const system1 =
    config.system1Id === 'none'
      ? null
      : models.find((m) => m.id === config.system1Id) ?? null;

  const system2WeightsGB = estimateModelWeightsGB(system2, config.quantization);
  const system1Quant: Quantization =
    system1 && system1.architecture === 'DiT' ? 'BF16' : config.quantization === 'BF16' ? 'FP8' : config.quantization;
  const system1WeightsGB = system1 ? estimateModelWeightsGB(system1, system1Quant) : 0;

  const clampedFrames = Math.max(1, Math.min(12, config.historyFrames));
  const visionBufferGB = Number(((clampedFrames * (system2.kvPerFrameMB + (system1?.kvPerFrameMB ?? 0)) * 2.1) / 1024).toFixed(1));
  const kvCacheGB = Number(
    (
      ((system2.activeParamsB * 0.14 + (system1 ? system1.activeParamsB * 0.1 : 0)) * (config.engine === 'transformers' ? 1.5 : 1.0)) +
      (config.prefixCaching ? 3.2 : 0.8) +
      clampedFrames * 0.45
    ).toFixed(1)
  );
  const runtimeOverheadGB = ENGINE_RUNTIME_OVERHEAD_GB[config.engine];

  const totalVramGB = Number(
    (system2WeightsGB + system1WeightsGB + visionBufferGB + kvCacheGB + runtimeOverheadGB).toFixed(1)
  );
  const headroomGB = Number((COMPETITION_FACTS.gpuVramGB - totalVramGB).toFixed(1));
  const feasibility = classifyFeasibility(headroomGB);

  const system2LatencyMs = estimateSingleModelLatencyMs(
    system2,
    config.quantization,
    config.engine,
    clampedFrames,
    config.outputTokens,
    config.speculativeDecoding,
    config.prefixCaching
  );

  const system1LatencyMs = system1
    ? system1.architecture === 'DiT'
      ? 22
      : estimateSingleModelLatencyMs(
          system1,
          system1Quant,
          config.engine === 'transformers' ? 'vllm' : config.engine,
          Math.min(2, clampedFrames),
          14,
          false,
          true
        )
    : 0;

  const effectiveActionCadenceMs = system1 ? system1LatencyMs : system2LatencyMs;
  const meets200msBudget = effectiveActionCadenceMs <= COMPETITION_FACTS.decisionBudgetMs;
  const ticksPerSecond = 1000 / COMPETITION_FACTS.decisionBudgetMs;
  const missedTicksPerSecond = meets200msBudget
    ? 0
    : Number(Math.max(0, ticksPerSecond - 1000 / effectiveActionCadenceMs).toFixed(1));

  const bottlenecks: string[] = [];
  if (feasibility === 'Exceeds 96 GB') {
    bottlenecks.push('Exceeds the 96 GB single RTX Pro 6000 ceiling — switch to FP8/INT4 or remove the secondary VLM.');
  } else if (feasibility === 'Tight') {
    bottlenecks.push('Less than 14 GB headroom remains — long 10-minute episodes risk CUDA OOM without a bounded KV cache.');
  }
  if (config.engine === 'transformers') {
    bottlenecks.push('Transformers generate() is blocking and ~2.5× slower than SGLang/vLLM; arcade genres will stall.');
  }
  if (!config.prefixCaching && config.engine !== 'transformers') {
    bottlenecks.push('Enable prefix caching so repeated obs.info system rules and game lessons avoid re-prefill.');
  }
  if (!system1 && system2LatencyMs > COMPETITION_FACTS.decisionBudgetMs) {
    bottlenecks.push(
      `Single-model cadence (${system2LatencyMs} ms) exceeds the 200 ms tick. Pair a fast System-1 reflex (NitroGen / UI-TARS-7B) or emit multi-step sequence macros.`
    );
  }
  if (clampedFrames > 4) {
    bottlenecks.push('Sending >4 raw frames per turn inflates vision prefill latency; use StreamingVLM-style windowing (2–4 frames).');
  }
  if (bottlenecks.length === 0) {
    bottlenecks.push('Well-balanced stack: fits comfortably inside 96 GB VRAM and keeps action cadence inside the 200 ms real-time tick.');
  }

  return {
    totalVramGB,
    system2WeightsGB,
    system1WeightsGB,
    visionBufferGB,
    kvCacheGB,
    runtimeOverheadGB,
    headroomGB,
    feasibility,
    system2LatencyMs,
    system1LatencyMs,
    effectiveActionCadenceMs,
    meets200msBudget,
    missedTicksPerSecond,
    bottlenecks,
  };
}
