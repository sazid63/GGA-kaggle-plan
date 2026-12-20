import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown, ExternalLink } from 'lucide-react';
import {
  COMPETITION_FACTS,
  LEADERBOARD_SNAPSHOT,
  PROTOCOL_FIELDS,
} from '../data/competition';
import { sortLeaderboard } from '../lib/filters';
import type { NavTab } from '../types/gga';
import { ImageWithFallback } from './ImageWithFallback';

interface OverviewViewProps {
  readonly onNavigate: (tab: NavTab) => void;
  readonly paperCount: number;
  readonly modelCount: number;
}

const HERO_IMAGE = '/src/assets/images/hero_gga_diagram_1797782849791.jpg';

export function OverviewView({ onNavigate, paperCount, modelCount }: OverviewViewProps) {
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedBoard = useMemo(
    () => sortLeaderboard(LEADERBOARD_SNAPSHOT, sortDir),
    [sortDir]
  );

  return (
    <div className="space-y-16">
      {/* Hero 2-column balanced split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#57534E] tracking-wide">
              Kaggle Code Competition · GARC · Offline evaluation
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.08] text-[#141413]">
              Winning the Generalist Gaming Agent benchmark
            </h1>
            <p className="text-base text-[#57534E] leading-relaxed max-w-[60ch]">
              One offline agent must play 32 real-time browser games across 10 genres using raw
              viewport pixels and mouse-and-keyboard commands. The clock never pauses while your
              model thinks—making latency engineering and continual memory the decisive edges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('research')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Browse {paperCount} papers</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#141413] bg-white border border-[#CCC8BE] rounded-md hover:border-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Audit your agent.py
            </button>
            <a
              href={COMPETITION_FACTS.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Kaggle page</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[260px] bg-white border border-[#E2DFD7] rounded-lg overflow-hidden">
            <ImageWithFallback
              src={HERO_IMAGE}
              alt="Isometric scientific diagram of layered game viewports converging into an anodized aluminum compute prism"
              fallbackLabel="Multi-genre pixel perception to unified action policy"
              className="w-full h-full object-cover"
            />
          </div>
          <p className="mt-2 text-xs text-[#78716C]">
            Fig. 1 — Four-frame pixel observations converge through one unified policy across 10 genres.
          </p>
        </div>
      </section>

      {/* Full-width 4-column operational metrics strip */}
      <section aria-label="Competition specifications" className="border-y border-[#E2DFD7] py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs text-[#78716C]">Game suite</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
              {COMPETITION_FACTS.totalGames} games
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              {COMPETITION_FACTS.sampleGames} sample · {COMPETITION_FACTS.hiddenGames} hidden · {COMPETITION_FACTS.genresCount} genres
            </p>
          </div>
          <div>
            <p className="text-xs text-[#78716C]">Decision budget</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
              {COMPETITION_FACTS.decisionBudgetMs} ms
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              {COMPETITION_FACTS.fps} FPS · every {COMPETITION_FACTS.decisionIntervalFrames} frames · {COMPETITION_FACTS.gameDurationMinutes} min each
            </p>
          </div>
          <div>
            <p className="text-xs text-[#78716C]">Compute envelope</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
              {COMPETITION_FACTS.gpuVramGB} GB
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              Single {COMPETITION_FACTS.gpuName} · offline
            </p>
          </div>
          <div>
            <p className="text-xs text-[#78716C]">Prize pool &amp; deadline</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#141413]">
              ${(COMPETITION_FACTS.prizePoolUSD / 1000).toFixed(0)}k
            </p>
            <p className="mt-1 text-xs text-[#57534E]">
              ${(COMPETITION_FACTS.firstPlaceUSD / 1000).toFixed(0)}k 1st · {COMPETITION_FACTS.entryDeadline}
            </p>
          </div>
        </div>
      </section>

      {/* Real-time note on Kaggle token status (honest & secure) */}
      <section className="bg-white border border-[#E2DFD7] rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl font-medium text-[#141413]">
            Your current submission notebook was not attached
          </h2>
          <p className="text-sm text-[#57534E] leading-relaxed">
            No temporary Kaggle token was included in your prompt, so remote notebook inspection
            could not run. For security hygiene, avoid pasting raw secret tokens into web apps—paste
            your latest <span className="font-mono text-[#141413]">agent.py</span> source or summary
            into the offline Audit tool to receive an immediate rule, latency, and memory review.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('audit')}
          className="px-4 py-2.5 text-sm font-medium text-[#1D4ED8] border border-[#1D4ED8] rounded-md hover:bg-[#EFF6FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open static audit
        </button>
      </section>

      {/* Real-time loop schematic + genres */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#141413]">
              01. Real-time loop and protocol
            </h2>
            <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
              Every 200 ms the Chromium harness emits a decision tick while gameplay continues.
              Standard starter notebooks run synchronous Transformers generation (~1–2 seconds),
              missing 4 to 10 ticks per action.
            </p>
          </div>

          {/* Clean custom SVG timeline diagram */}
          <div className="bg-white border border-[#E2DFD7] rounded-lg p-5">
            <svg
              viewBox="0 0 640 175"
              className="w-full h-auto"
              role="img"
              aria-label="Comparison between 200 ms real-time game tick loop, synchronous Transformers stalling, and async Dual-Process System-1 plus System-2 execution"
            >
              {/* Grid header */}
              <text x="12" y="20" fill="#78716C" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Wall clock (ms)
              </text>
              {[0, 200, 400, 600, 800, 1000, 1200].map((ms, idx) => {
                const x = 148 + idx * 78;
                return (
                  <g key={ms}>
                    <line x1={x} y1="28" x2={x} y2="162" stroke="#E2DFD7" strokeDasharray="3 3" />
                    <text x={x} y="20" textAnchor="middle" fill="#78716C" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                      {ms}
                    </text>
                  </g>
                );
              })}

              {/* Row 1: Game Clock */}
              <text x="12" y="54" fill="#141413" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                Browser (20 FPS)
              </text>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect
                  key={i}
                  x={148 + i * 78 + 2}
                  y={38}
                  width="74"
                  height="22"
                  rx="3"
                  fill="#F1EFE9"
                  stroke="#CCC8BE"
                />
              ))}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <text
                  key={`t-${i}`}
                  x={148 + i * 78 + 39}
                  y="53"
                  textAnchor="middle"
                  fill="#57534E"
                  fontSize="9.5"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  tick {i + 1}
                </text>
              ))}

              {/* Row 2: Baseline Transformers */}
              <text x="12" y="96" fill="#991B1B" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                Baseline 31B sync
              </text>
              <rect x="150" y="80" width="464" height="22" rx="3" fill="#FEE2E2" stroke="#DC2626" />
              <text x="382" y="95" textAnchor="middle" fill="#991B1B" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                blocked in generate() (~1,180 ms) · misses 5 ticks
              </text>

              {/* Row 3: Dual-Process */}
              <text x="12" y="138" fill="#1D4ED8" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                Dual-Process S1+S2
              </text>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect
                  key={`r-${i}`}
                  x={148 + i * 78 + 2}
                  y={120}
                  width="26"
                  height="16"
                  rx="2"
                  fill="#1D4ED8"
                />
              ))}
              <rect x="150" y="142" width="310" height="14" rx="2" fill="#292524" />
              <text x="305" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                System-2 async plan / memory update (~800 ms)
              </text>
            </svg>
            <p className="mt-3 text-xs text-[#78716C]">
              Blue blocks represent sub-65 ms System-1 reflex steps (NitroGen / UI-TARS / OpenCV)
              acting on every 200 ms tick while System-2 plans and reflects asynchronously.
            </p>
          </div>

          {/* Protocol hairline list */}
          <div className="divide-y divide-[#E2DFD7] border-t border-b border-[#E2DFD7]">
            {PROTOCOL_FIELDS.map((item) => (
              <div
                key={item.field}
                className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
              >
                <div className="sm:col-span-5 font-mono text-xs font-medium text-[#141413]">
                  {item.field}
                  <span className="ml-2 text-[#78716C] font-normal">{item.type}</span>
                </div>
                <p className="sm:col-span-7 text-xs sm:text-sm text-[#57534E]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Leaderboard + 10 Genres */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-medium text-[#141413]">
                02. Public leaderboard
              </h2>
              <button
                type="button"
                onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#141413] whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={`Sort leaderboard ${sortDir === 'asc' ? 'descending' : 'ascending'}`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{sortDir === 'asc' ? 'Top first' : 'Bottom first'}</span>
              </button>
            </div>
            <div className="bg-white border border-[#E2DFD7] rounded-lg overflow-hidden">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#E2DFD7] bg-[#F1EFE9]/60 text-left text-xs text-[#57534E]">
                    <th className="py-2.5 px-4 font-medium">Rank</th>
                    <th className="py-2.5 px-4 font-medium">Competitor</th>
                    <th className="py-2.5 px-4 font-medium text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DFD7]">
                  {sortedBoard.map((entry) => (
                    <tr key={entry.competitor} className="hover:bg-[#F8F7F4] transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-[#78716C]">
                        #{entry.rank}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-[#141413]">{entry.competitor}</div>
                        <div className="text-xs text-[#78716C]">{entry.tier}</div>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs tabular-nums text-right text-[#141413]">
                        {entry.score !== null ? entry.score.toFixed(3) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[#78716C]">
              Scores normalized on [0, 1] relative to human baseline per game. Public split covers
              ~50% of evaluation; 28 of 32 games stay hidden.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-xl font-medium text-[#141413]">
              Target game genres (10)
            </h3>
            <p className="text-sm text-[#57534E] leading-relaxed">
              {COMPETITION_FACTS.genres.join(' · ')}
            </p>
            <div className="pt-3 flex items-center gap-6 text-sm">
              <button
                type="button"
                onClick={() => onNavigate('models')}
                className="font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Compare {modelCount} open models
              </button>
              <button
                type="button"
                onClick={() => onNavigate('strategy')}
                className="font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                View winning stack
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
