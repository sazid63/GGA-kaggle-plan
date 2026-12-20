import { useMemo, useState } from 'react';
import { OPEN_WEIGHT_MODELS } from '../data/models';
import { COMPETITION_FACTS } from '../data/competition';
import {
  classifyFeasibility,
  estimateModelWeightsGB,
  estimateSingleModelLatencyMs,
} from '../lib/hardware';
import type { ModelRole, Quantization } from '../types/gga';

interface ModelsViewProps {
  readonly selectedSystem2Id: string;
  readonly selectedSystem1Id: string | 'none';
  readonly onAssignSystem2: (modelId: string, quant: Quantization) => void;
  readonly onAssignSystem1: (modelId: string) => void;
}

const QUANTS: readonly Quantization[] = ['BF16', 'FP8', 'INT4'];
const ROLES: readonly (ModelRole | 'All')[] = [
  'All',
  'System-2 Strategist',
  'System-1 Reflex',
  'Dual-Mode',
];

export function ModelsView({
  selectedSystem2Id,
  selectedSystem1Id,
  onAssignSystem2,
  onAssignSystem1,
}: ModelsViewProps) {
  const [quant, setQuant] = useState<Quantization>('FP8');
  const [roleFilter, setRoleFilter] = useState<ModelRole | 'All'>('All');

  const rows = useMemo(() => {
    return OPEN_WEIGHT_MODELS.filter(
      (model) => roleFilter === 'All' || model.role === roleFilter
    ).map((model) => {
      const effectiveQuant: Quantization = model.architecture === 'DiT' ? 'BF16' : quant;
      const weightsGB = estimateModelWeightsGB(model, effectiveQuant);
      const kvAndRuntimeGB = model.architecture === 'DiT' ? 1.5 : 10.5;
      const headroomGB = Number(
        (COMPETITION_FACTS.gpuVramGB - weightsGB - kvAndRuntimeGB).toFixed(1)
      );
      const status = classifyFeasibility(headroomGB);
      const latencyMs =
        model.architecture === 'DiT'
          ? 22
          : estimateSingleModelLatencyMs(model, effectiveQuant, 'sglang', 3, 32, true, true);

      return {
        model,
        effectiveQuant,
        weightsGB,
        headroomGB,
        status,
        latencyMs,
      };
    });
  }, [quant, roleFilter]);

  return (
    <div className="space-y-10">
      <section className="space-y-3 border-b border-[#E2DFD7] pb-8">
        <p className="text-xs font-medium text-[#57534E]">
          Open-weights candidate matrix · Single {COMPETITION_FACTS.gpuName} ({COMPETITION_FACTS.gpuVramGB} GB VRAM)
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]">
          Models that fit the offline compute envelope
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-[66ch]">
          Estimated memory footprints include vision encoder weights plus ~10.5 GB reserve for SGLang
          runtime and bounded KV cache. Latency assumes SGLang with prefix caching, 3 recent frames,
          32 output tokens, and speculative decoding enabled.
        </p>
      </section>

      {/* Controls */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter models by role"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EFE9] rounded-lg border border-[#E2DFD7]"
        >
          {ROLES.map((role) => (
            <button
              key={role}
              type="button"
              role="tab"
              aria-selected={roleFilter === role}
              onClick={() => setRoleFilter(role)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                roleFilter === role
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#57534E] hover:text-[#141413]'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#57534E]">Precision</span>
          <div
            role="group"
            aria-label="Select quantization precision"
            className="inline-flex items-center gap-1 p-1 bg-[#F1EFE9] rounded-lg border border-[#E2DFD7]"
          >
            {QUANTS.map((q) => (
              <button
                key={q}
                type="button"
                aria-pressed={quant === q}
                onClick={() => setQuant(q)}
                className={`px-3 py-1.5 font-mono text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  quant === q
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Precision comparison table */}
      <section className="bg-white border border-[#E2DFD7] rounded-lg overflow-x-auto">
        <table className="w-full min-w-[780px] text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#E2DFD7] bg-[#F1EFE9]/60 text-left text-xs text-[#57534E]">
              <th className="py-3 px-4 font-medium">Model</th>
              <th className="py-3 px-4 font-medium">Role · Arch</th>
              <th className="py-3 px-4 font-medium text-right">Params (Act.)</th>
              <th className="py-3 px-4 font-medium text-right">Weights</th>
              <th className="py-3 px-4 font-medium text-right">Headroom</th>
              <th className="py-3 px-4 font-medium text-right">Est. SGLang</th>
              <th className="py-3 px-4 font-medium">Fit</th>
              <th className="py-3 px-4 font-medium text-right">Assign</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DFD7]">
            {rows.map(({ model, effectiveQuant, weightsGB, headroomGB, status, latencyMs }) => {
              const isS2 = selectedSystem2Id === model.id;
              const isS1 = selectedSystem1Id === model.id;
              const statusColor =
                status === 'Comfortable'
                  ? 'text-[#14532D]'
                  : status === 'Tight'
                    ? 'text-[#92400E]'
                    : 'text-[#991B1B]';

              return (
                <tr key={model.id} className="hover:bg-[#F8F7F4]/70 transition-colors align-top">
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[#141413]">{model.name}</div>
                    <div className="text-xs text-[#78716C]">
                      {model.provider} · {model.license} · {model.contextWindowK}K ctx
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#57534E]">
                    <div>{model.role}</div>
                    <div className="text-[#78716C]">
                      {model.architecture} · {effectiveQuant}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-[#141413]">
                    {model.totalParamsB}B ({model.activeParamsB}B)
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-[#141413]">
                    {weightsGB.toFixed(1)} GB
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-[#57534E]">
                    {headroomGB >= 0 ? `+${headroomGB.toFixed(1)}` : headroomGB.toFixed(1)} GB
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-[#141413]">
                    {latencyMs} ms
                  </td>
                  <td className={`py-3.5 px-4 text-xs font-medium whitespace-nowrap ${statusColor}`}>
                    {status}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {model.role === 'System-1 Reflex' ? (
                      <button
                        type="button"
                        onClick={() => onAssignSystem1(model.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          isS1
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-white text-[#141413] border-[#CCC8BE] hover:border-[#141413]'
                        }`}
                      >
                        {isS1 ? 'System-1 active' : 'Use as System-1'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAssignSystem2(model.id, effectiveQuant)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          isS2
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-white text-[#141413] border-[#CCC8BE] hover:border-[#141413]'
                        }`}
                      >
                        {isS2 ? 'System-2 active' : 'Use as System-2'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Strengths & caveats editorial notes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rows.slice(0, 6).map(({ model }) => (
          <div key={`note-${model.id}`} className="bg-white border border-[#E2DFD7] rounded-lg p-5 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-medium text-[#141413]">{model.name}</h2>
              <span className="font-mono text-xs text-[#78716C]">
                Rec: {model.recommendedQuant}
              </span>
            </div>
            <p className="text-xs text-[#57534E]">{model.defaultServingNote}</p>
            <div className="space-y-1.5 text-xs text-[#141413]">
              <p className="font-medium text-[#14532D]">Strengths</p>
              <ul className="space-y-1 text-[#57534E] list-disc pl-4">
                {model.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1.5 text-xs text-[#141413]">
              <p className="font-medium text-[#92400E]">Watch out for</p>
              <ul className="space-y-1 text-[#57534E] list-disc pl-4">
                {model.caveats.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
