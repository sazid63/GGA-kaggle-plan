import type { BudgetEstimate, OpenWeightModel, StackConfiguration } from '../types/gga';

export function buildStrategyBriefMarkdown(
  config: StackConfiguration,
  budget: BudgetEstimate,
  models: readonly OpenWeightModel[],
  savedPaperTitles: readonly string[]
): string {
  const s2 = models.find((m) => m.id === config.system2Id)?.name ?? config.system2Id;
  const s1 =
    config.system1Id === 'none'
      ? 'None (Single-Model)'
      : models.find((m) => m.id === config.system1Id)?.name ?? config.system1Id;

  const paperLines =
    savedPaperTitles.length > 0
      ? savedPaperTitles.map((t) => `- ${t}`).join('\n')
      : '- (No papers bookmarked yet)';

  return `# GGA Submission Strategy Brief

## Target Hardware
- GPU: NVIDIA RTX Pro 6000 (96 GB VRAM, offline)
- Decision Loop: 20 FPS, 1 decision every 4 frames (200 ms budget)

## Selected Stack
- System-2 Strategist: ${s2}
- System-1 Reflex / Grounder: ${s1}
- Quantization: ${config.quantization}
- Serving Engine: ${config.engine}
- Vision History Window: ${config.historyFrames} frames
- Output Token Budget: ${config.outputTokens} tokens
- Speculative Decoding: ${config.speculativeDecoding ? 'Enabled' : 'Disabled'}
- Prefix Caching: ${config.prefixCaching ? 'Enabled' : 'Disabled'}

## Projected Budget
- Total VRAM: ${budget.totalVramGB} GB / 96 GB (${budget.feasibility}, ${budget.headroomGB} GB headroom)
- System-2 Latency: ${budget.system2LatencyMs} ms
- Action Cadence: ${budget.effectiveActionCadenceMs} ms (${budget.meets200msBudget ? 'Within 200 ms budget' : `${budget.missedTicksPerSecond} missed ticks/sec`})

## Key Notes & Bottlenecks
${budget.bottlenecks.map((b) => `- ${b}`).join('\n')}

## Saved Reading Plan
${paperLines}
`;
}
