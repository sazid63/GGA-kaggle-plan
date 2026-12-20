import test from 'node:test';
import assert from 'node:assert/strict';
import { OPEN_WEIGHT_MODELS } from '../data/models';
import { classifyFeasibility, estimateModelWeightsGB, estimateStackBudget } from './hardware';

test('estimateModelWeightsGB reduces VRAM meaningfully from BF16 to FP8 to INT4', () => {
  const gemma31 = OPEN_WEIGHT_MODELS.find((m) => m.id === 'gemma-4-31b-dense')!;
  const bf16 = estimateModelWeightsGB(gemma31, 'BF16');
  const fp8 = estimateModelWeightsGB(gemma31, 'FP8');
  const int4 = estimateModelWeightsGB(gemma31, 'INT4');

  assert.ok(bf16 > fp8);
  assert.ok(fp8 > int4);
  assert.ok(int4 > 15 && int4 < 25);
});

test('dual-process Gemma 4 26B MoE + NitroGen on SGLang fits comfortably and beats 200ms budget', () => {
  const budget = estimateStackBudget(
    {
      system2Id: 'gemma-4-26b-moe',
      system1Id: 'nitrogen-500m',
      quantization: 'FP8',
      engine: 'sglang',
      historyFrames: 3,
      outputTokens: 48,
      speculativeDecoding: true,
      prefixCaching: true,
    },
    OPEN_WEIGHT_MODELS
  );

  assert.equal(budget.feasibility, 'Comfortable');
  assert.equal(budget.meets200msBudget, true);
  assert.ok(budget.totalVramGB < 70);
  assert.equal(budget.missedTicksPerSecond, 0);
});

test('GLM-4.5V in BF16 exceeds 96 GB single RTX Pro 6000 VRAM', () => {
  const budget = estimateStackBudget(
    {
      system2Id: 'glm-45v-106b-moe',
      system1Id: 'none',
      quantization: 'BF16',
      engine: 'vllm',
      historyFrames: 3,
      outputTokens: 32,
      speculativeDecoding: false,
      prefixCaching: true,
    },
    OPEN_WEIGHT_MODELS
  );

  assert.equal(budget.feasibility, 'Exceeds 96 GB');
  assert.ok(budget.headroomGB < 0);
});

test('classifyFeasibility applies accurate headroom thresholds', () => {
  assert.equal(classifyFeasibility(-1.5), 'Exceeds 96 GB');
  assert.equal(classifyFeasibility(8), 'Tight');
  assert.equal(classifyFeasibility(24), 'Comfortable');
});
