import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { COMPETITION_FACTS } from '../data/competition';
import { OPEN_WEIGHT_MODELS } from '../data/models';
import { RESEARCH_PAPERS } from '../data/papers';
import { STRATEGY_BLUEPRINTS, WINNING_ROADMAP } from '../data/strategies';
import { estimateStackBudget } from '../lib/hardware';
import { buildStrategyBriefMarkdown } from '../lib/markdown';
import type { Quantization, ServingEngine, StackConfiguration } from '../types/gga';
import { ImageWithFallback } from './ImageWithFallback';

interface StrategyViewProps {
  readonly config: StackConfiguration;
  readonly onChangeConfig: (next: StackConfiguration) => void;
  readonly completedMilestones: ReadonlySet<string>;
  readonly onToggleMilestone: (id: string) => void;
  readonly savedPaperIds: ReadonlySet<string>;
}

const DUAL_PROCESS_IMAGE = '/src/assets/images/architecture_dual_process_1797782849620.jpg';

export function StrategyView({
  config,
  onChangeConfig,
  completedMilestones,
  onToggleMilestone,
  savedPaperIds,
}: StrategyViewProps) {
  const [copied, setCopied] = useState(false);

  const budget = useMemo(
    () => estimateStackBudget(config, OPEN_WEIGHT_MODELS),
    [config]
  );

  const system2Options = useMemo(
    () => OPEN_WEIGHT_MODELS.filter((m) => m.role !== 'System-1 Reflex'),
    []
  );

  const system1Options = useMemo(
    () => OPEN_WEIGHT_MODELS.filter((m) => m.role !== 'System-2 Strategist'),
    []
  );

  const handleCopyBrief = async () => {
    const savedTitles = RESEARCH_PAPERS.filter((p) => savedPaperIds.has(p.id)).map(
      (p) => `${p.indexCode}: ${p.title}`
    );
    const md = buildStrategyBriefMarkdown(config, budget, OPEN_WEIGHT_MODELS, savedTitles);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const pct = (gb: number) => Math.min(100, Math.max(0, (gb / COMPETITION_FACTS.gpuVramGB) * 100));
  const statusColor =
    budget.feasibility === 'Comfortable'
      ? 'text-[#14532D]'
      : budget.feasibility === 'Tight'
        ? 'text-[#92400E]'
        : 'text-[#991B1B]';

  return (
    <div className="space-y-14">
      {/* Dual-process hero header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#E2DFD7] pb-10">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#57534E]">
              Leaderboard blueprint · Target: surpassing 0.588 public benchmark
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]">
              Dual-process architecture &amp; 96 GB budget planner
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              The fastest path above 0.60 combines a deliberate System-2 strategist (genre routing,
              sub-goals, Reflexion memory, Python MCTS for puzzles) with a sub-65 ms System-1 reflex
              layer that never drops a 200 ms browser tick.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              <span>{copied ? 'Copied Markdown brief' : 'Copy strategy brief'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full max-h-[260px] bg-white border border-[#E2DFD7] rounded-lg overflow-hidden">
            <ImageWithFallback
              src={DUAL_PROCESS_IMAGE}
              alt="Synchronized cobalt reflex arc and charcoal strategic planning arc interlocking over an isometric grid"
              fallbackLabel="Dual-process System-1 / System-2 diagram"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="mt-2 text-xs text-[#78716C]">
            Fig. 2 — Continuous System-1 reflexes (cobalt) paired with asynchronous System-2 planning (slate).
          </p>
        </div>
      </section>

      {/* 3 Blueprint presets */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-medium text-[#141413]">
          01. Competing architecture presets
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {STRATEGY_BLUEPRINTS.map((bp) => {
            const isActive =
              config.system2Id === bp.recommendedPreset.system2Id &&
              config.system1Id === bp.recommendedPreset.system1Id &&
              config.engine === bp.recommendedPreset.engine &&
              config.quantization === bp.recommendedPreset.quantization;

            return (
              <article
                key={bp.id}
                className={`bg-white border rounded-lg p-6 flex flex-col justify-between gap-5 ${
                  isActive ? 'border-[#1D4ED8]' : 'border-[#E2DFD7]'
                }`}
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#78716C] tabular-nums">
                    {bp.expectedLatency} · {bp.vramFootprint}
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#141413]">{bp.title}</h3>
                  <p className="text-xs font-medium text-[#57534E]">{bp.subtitle}</p>
                  <p className="text-sm text-[#57534E] leading-relaxed">{bp.summary}</p>
                  <ul className="space-y-1.5 text-xs text-[#141413] list-disc pl-4">
                    {bp.components.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#E2DFD7]">
                  <p className="font-mono text-xs tabular-nums text-[#57534E]">
                    Est. score range: <span className="text-[#141413] font-medium">{bp.estimatedCeiling}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onChangeConfig(bp.recommendedPreset)}
                    className={`w-full py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]'
                        : 'bg-white text-[#141413] border-[#CCC8BE] hover:border-[#141413]'
                    }`}
                  >
                    {isActive ? 'Loaded in simulator' : 'Load into simulator'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive VRAM & Latency Budget Simulator */}
      <section id="budget-simulator" className="space-y-5 scroll-mt-24">
        <h2 className="font-display text-2xl font-medium text-[#141413]">
          02. RTX Pro 6000 (96 GB) &amp; 200 ms simulator
        </h2>

        <div className="bg-white border border-[#E2DFD7] rounded-lg p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="s2-select" className="block text-xs font-medium text-[#57534E]">
                System-2 strategist
              </label>
              <select
                id="s2-select"
                value={config.system2Id}
                onChange={(e) => onChangeConfig({ ...config, system2Id: e.target.value })}
                className="w-full py-2 px-3 text-sm bg-[#F8F7F4] border border-[#CCC8BE] rounded-md text-[#141413]"
              >
                {system2Options.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.totalParamsB}B {m.architecture})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="s1-select" className="block text-xs font-medium text-[#57534E]">
                System-1 reflex / grounder
              </label>
              <select
                id="s1-select"
                value={config.system1Id}
                onChange={(e) => onChangeConfig({ ...config, system1Id: e.target.value })}
                className="w-full py-2 px-3 text-sm bg-[#F8F7F4] border border-[#CCC8BE] rounded-md text-[#141413]"
              >
                <option value="none">None (single-model loop)</option>
                {system1Options.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.totalParamsB}B {m.architecture})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="quant-select" className="block text-xs font-medium text-[#57534E]">
                  Quantization
                </label>
                <select
                  id="quant-select"
                  value={config.quantization}
                  onChange={(e) =>
                    onChangeConfig({ ...config, quantization: e.target.value as Quantization })
                  }
                  className="w-full py-2 px-3 text-sm bg-[#F8F7F4] border border-[#CCC8BE] rounded-md text-[#141413]"
                >
                  <option value="BF16">BF16 (Full)</option>
                  <option value="FP8">FP8 (Recommended)</option>
                  <option value="INT4">INT4 (Compact)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="engine-select" className="block text-xs font-medium text-[#57534E]">
                  Serving engine
                </label>
                <select
                  id="engine-select"
                  value={config.engine}
                  onChange={(e) =>
                    onChangeConfig({ ...config, engine: e.target.value as ServingEngine })
                  }
                  className="w-full py-2 px-3 text-sm bg-[#F8F7F4] border border-[#CCC8BE] rounded-md text-[#141413]"
                >
                  <option value="sglang">SGLang (Radix)</option>
                  <option value="vllm">vLLM (Paged)</option>
                  <option value="transformers">Transformers (Sync)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="frames-range" className="font-medium text-[#57534E]">
                  Vision window frames
                </label>
                <span className="font-mono tabular-nums text-[#141413]">{config.historyFrames}</span>
              </div>
              <input
                id="frames-range"
                type="range"
                min={1}
                max={8}
                step={1}
                value={config.historyFrames}
                onChange={(e) =>
                  onChangeConfig({ ...config, historyFrames: Number(e.target.value) })
                }
                className="w-full accent-[#1D4ED8]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="tokens-range" className="font-medium text-[#57534E]">
                  System-2 output tokens
                </label>
                <span className="font-mono tabular-nums text-[#141413]">
                  {config.outputTokens} tok
                </span>
              </div>
              <input
                id="tokens-range"
                type="range"
                min={16}
                max={160}
                step={8}
                value={config.outputTokens}
                onChange={(e) =>
                  onChangeConfig({ ...config, outputTokens: Number(e.target.value) })
                }
                className="w-full accent-[#1D4ED8]"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1 text-xs text-[#141413]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.prefixCaching}
                  onChange={(e) =>
                    onChangeConfig({ ...config, prefixCaching: e.target.checked })
                  }
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                <span>Prefix caching</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.speculativeDecoding}
                  onChange={(e) =>
                    onChangeConfig({ ...config, speculativeDecoding: e.target.checked })
                  }
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                <span>EAGLE speculative decoding</span>
              </label>
            </div>
          </div>

          {/* Readouts */}
          <div className="lg:col-span-7 space-y-6 lg:border-l lg:border-[#E2DFD7] lg:pl-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="text-xs text-[#78716C]">Total VRAM</p>
                <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
                  {budget.totalVramGB.toFixed(1)} GB
                </p>
                <p className={`text-xs font-medium mt-0.5 ${statusColor}`}>
                  {budget.feasibility} ({budget.headroomGB >= 0 ? `+${budget.headroomGB}` : budget.headroomGB} GB)
                </p>
              </div>
              <div>
                <p className="text-xs text-[#78716C]">Action cadence</p>
                <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
                  {budget.effectiveActionCadenceMs} ms
                </p>
                <p
                  className={`text-xs font-medium mt-0.5 ${
                    budget.meets200msBudget ? 'text-[#14532D]' : 'text-[#991B1B]'
                  }`}
                >
                  {budget.meets200msBudget
                    ? 'Hits 200 ms tick'
                    : `Misses ${budget.missedTicksPerSecond} ticks/s`}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#78716C]">System-2 cycle</p>
                <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
                  {budget.system2LatencyMs} ms
                </p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  {config.system1Id === 'none' ? 'Blocking main loop' : 'Async background update'}
                </p>
              </div>
            </div>

            {/* Stacked VRAM breakdown bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#57534E]">
                <span>VRAM breakdown vs. 96 GB ceiling</span>
                <span className="font-mono tabular-nums">{budget.totalVramGB.toFixed(1)} / 96.0 GB</span>
              </div>
              <div
                className="w-full h-5 bg-[#F1EFE9] rounded-sm overflow-hidden flex border border-[#E2DFD7]"
                role="img"
                aria-label={`VRAM usage bar showing ${budget.totalVramGB} GB out of 96 GB`}
              >
                <div
                  style={{ width: `${pct(budget.system2WeightsGB)}%` }}
                  className="bg-[#1D4ED8] h-full"
                  title={`System-2 weights: ${budget.system2WeightsGB} GB`}
                />
                <div
                  style={{ width: `${pct(budget.system1WeightsGB)}%` }}
                  className="bg-[#2563EB]/60 h-full"
                  title={`System-1 weights: ${budget.system1WeightsGB} GB`}
                />
                <div
                  style={{ width: `${pct(budget.kvCacheGB)}%` }}
                  className="bg-[#57534E] h-full"
                  title={`KV cache: ${budget.kvCacheGB} GB`}
                />
                <div
                  style={{ width: `${pct(budget.visionBufferGB)}%` }}
                  className="bg-[#A8A29E] h-full"
                  title={`Vision buffer: ${budget.visionBufferGB} GB`}
                />
                <div
                  style={{ width: `${pct(budget.runtimeOverheadGB)}%` }}
                  className="bg-[#D6D3CD] h-full"
                  title={`Runtime overhead: ${budget.runtimeOverheadGB} GB`}
                />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#57534E] font-mono tabular-nums">
                <span>S2 {budget.system2WeightsGB}G</span>
                <span>S1 {budget.system1WeightsGB}G</span>
                <span>KV {budget.kvCacheGB}G</span>
                <span>Vis {budget.visionBufferGB}G</span>
                <span>Runtime {budget.runtimeOverheadGB}G</span>
              </div>
            </div>

            {/* Diagnostic notes */}
            <div className="space-y-2 pt-2 border-t border-[#E2DFD7]">
              <p className="text-xs font-medium text-[#141413]">Engineering assessment</p>
              <ul className="space-y-1.5 text-sm text-[#57534E] list-disc pl-4">
                {budget.bottlenecks.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Checkable 6-Phase Roadmap */}
      <section className="space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-2xl font-medium text-[#141413]">
            03. Execution roadmap to leaderboard dominance
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#57534E]">
            {completedMilestones.size} / {WINNING_ROADMAP.length} completed
          </span>
        </div>

        <div className="divide-y divide-[#E2DFD7] border-y border-[#E2DFD7] bg-white rounded-lg overflow-hidden">
          {WINNING_ROADMAP.map((m) => {
            const done = completedMilestones.has(m.id);
            return (
              <div
                key={m.id}
                className="p-5 flex items-start gap-4 hover:bg-[#F8F7F4]/70 transition-colors"
              >
                <input
                  id={`milestone-${m.id}`}
                  type="checkbox"
                  checked={done}
                  onChange={() => onToggleMilestone(m.id)}
                  className="mt-1 w-4 h-4 accent-[#1D4ED8] cursor-pointer shrink-0"
                />
                <label htmlFor={`milestone-${m.id}`} className="flex-1 cursor-pointer space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                    <span className="font-mono text-[#141413]">{m.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span>{m.targetWindow}</span>
                    <span aria-hidden="true">·</span>
                    <span>Impact: {m.impact}</span>
                  </div>
                  <div
                    className={`font-medium text-base ${
                      done ? 'line-through text-[#78716C]' : 'text-[#141413]'
                    }`}
                  >
                    {m.title}
                  </div>
                  <p className="text-sm text-[#57534E] leading-relaxed">{m.description}</p>
                  <p className="text-xs text-[#78716C]">Deliverable: {m.deliverable}</p>
                </label>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
