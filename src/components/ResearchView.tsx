import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Search, X } from 'lucide-react';
import { RESEARCH_PAPERS } from '../data/papers';
import { filterAndSortPapers, type PaperSortKey } from '../lib/filters';
import type { PaperPillar, ResearchPaper } from '../types/gga';
import { ImageWithFallback } from './ImageWithFallback';

interface ResearchViewProps {
  readonly savedPaperIds: ReadonlySet<string>;
  readonly onToggleSave: (paperId: string) => void;
}

const ARCHIVE_IMAGE = '/src/assets/images/paper_archive_plate_1797782852971.jpg';

const PILLARS: readonly (PaperPillar | 'All')[] = [
  'All',
  'End-to-End VLA',
  'World Models & MCTS',
  'Computer-Use & Grounding',
  'Continual & Test-Time',
  'Latency & RL Training',
];

export function ResearchView({ savedPaperIds, onToggleSave }: ResearchViewProps) {
  const [query, setQuery] = useState('');
  const [pillar, setPillar] = useState<PaperPillar | 'All'>('All');
  const [sortBy, setSortBy] = useState<PaperSortKey>('relevance');
  const [onlySaved, setOnlySaved] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedPaper(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredPapers = useMemo(
    () => filterAndSortPapers(RESEARCH_PAPERS, query, pillar, sortBy, onlySaved, savedPaperIds),
    [query, pillar, sortBy, onlySaved, savedPaperIds]
  );

  return (
    <div className="space-y-10">
      {/* Editorial header split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-[#E2DFD7] pb-10">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#57534E]">
              Curated literature · 2024–2026 · {RESEARCH_PAPERS.length} verified entries
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-[#141413]">
              Research archive for generalist gaming agents
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-[62ch]">
              Filtered specifically for offline single-GPU play: end-to-end Vision-Language-Action
              models, Code World Models with MCTS, sub-10 ms visual reflexes, bounded KV caching,
              and test-time continual learning across sequential unseen games.
            </p>
          </div>
          <p className="text-xs text-[#78716C] tabular-nums">
            Showing {filteredPapers.length} of {RESEARCH_PAPERS.length} papers · {savedPaperIds.size} saved to reading plan
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="h-full max-h-[220px] bg-white border border-[#E2DFD7] rounded-lg overflow-hidden">
            <ImageWithFallback
              src={ARCHIVE_IMAGE}
              alt="Matte aluminum GPU heatsink beside a grid notebook and cobalt pen on pale limestone"
              fallbackLabel="Research Archive"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Filter & search toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="paper-search" className="sr-only">
              Search research papers
            </label>
            <input
              id="paper-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, model, method, or arXiv ID..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#CCC8BE] rounded-md text-[#141413] placeholder:text-[#78716C] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="paper-sort" className="text-xs text-[#57534E]">
              Sort
            </label>
            <select
              id="paper-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PaperSortKey)}
              className="py-2 px-3 text-sm bg-white border border-[#CCC8BE] rounded-md text-[#141413]"
            >
              <option value="relevance">GGA Relevance</option>
              <option value="year">Newest First</option>
              <option value="effort">Lowest Effort</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              aria-pressed={onlySaved}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlySaved
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#141413] border-[#CCC8BE] hover:border-[#141413]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Saved ({savedPaperIds.size})</span>
            </button>
          </div>
        </div>

        {/* Interactive pillar filter tabs */}
        <div
          role="tablist"
          aria-label="Filter papers by research pillar"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1EFE9] rounded-lg border border-[#E2DFD7]"
        >
          {PILLARS.map((item) => {
            const active = pillar === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPillar(item)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#57534E] hover:text-[#141413]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog rows */}
      {filteredPapers.length === 0 ? (
        <div className="bg-white border border-[#E2DFD7] rounded-lg p-12 text-center space-y-3">
          <p className="font-display text-xl text-[#141413]">No matching papers</p>
          <p className="text-sm text-[#57534E]">
            Try clearing your search query or switching back to all research pillars.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setPillar('All');
              setOnlySaved(false);
            }}
            className="px-4 py-2 text-xs font-medium text-[#1D4ED8] border border-[#1D4ED8] rounded-md hover:bg-[#EFF6FF] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E2DFD7] border-y border-[#E2DFD7] bg-white rounded-lg overflow-hidden">
          {filteredPapers.map((paper) => {
            const isSaved = savedPaperIds.has(paper.id);
            return (
              <article
                key={paper.id}
                className="p-5 sm:p-6 hover:bg-[#F8F7F4]/70 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                    <span className="font-mono text-[#141413] tabular-nums">{paper.indexCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.pillar}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{paper.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{paper.identifier}</span>
                  </div>

                  <h2 className="font-display text-xl font-medium text-[#141413] leading-snug">
                    <button
                      type="button"
                      onClick={() => setSelectedPaper(paper)}
                      className="text-left hover:text-[#1D4ED8] transition-colors cursor-pointer"
                    >
                      {paper.title}
                    </button>
                  </h2>

                  <p className="text-sm text-[#57534E] leading-relaxed max-w-[74ch]">
                    {paper.whyItMattersForGGA}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] pt-1">
                    <span>Relevance {paper.relevanceScore}/5</span>
                    <span aria-hidden="true">·</span>
                    <span>Effort: {paper.effort}</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.openSource}</span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedPaper(paper)}
                    className="px-3 py-1.5 text-xs font-medium text-[#141413] border border-[#CCC8BE] rounded-md hover:border-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read brief
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(paper.id)}
                    aria-label={isSaved ? `Remove ${paper.indexCode} from reading plan` : `Save ${paper.indexCode} to reading plan`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSaved
                        ? 'text-[#1D4ED8] bg-[#EFF6FF]'
                        : 'text-[#57534E] hover:text-[#141413]'
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accession detail drawer */}
      {selectedPaper && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#141413]/35 backdrop-blur-[1px]"
          onClick={() => setSelectedPaper(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="paper-drawer-title"
            className="w-full max-w-xl bg-white h-full overflow-y-auto border-l border-[#E2DFD7] p-6 sm:p-8 flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2DFD7] pb-4">
              <div className="space-y-1">
                <p className="font-mono text-xs text-[#78716C] tabular-nums">
                  {selectedPaper.indexCode} · {selectedPaper.identifier} · {selectedPaper.year}
                </p>
                <h2
                  id="paper-drawer-title"
                  className="font-display text-2xl font-medium text-[#141413] leading-snug"
                >
                  {selectedPaper.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                aria-label="Close paper brief"
                className="p-2 text-[#57534E] hover:text-[#141413] rounded-md hover:bg-[#F1EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <dl className="divide-y divide-[#E2DFD7] text-sm">
              <div className="py-2.5 grid grid-cols-3 gap-2">
                <dt className="text-[#78716C]">Authors</dt>
                <dd className="col-span-2 text-[#141413]">{selectedPaper.authors}</dd>
              </div>
              <div className="py-2.5 grid grid-cols-3 gap-2">
                <dt className="text-[#78716C]">Pillar</dt>
                <dd className="col-span-2 text-[#141413]">{selectedPaper.pillar}</dd>
              </div>
              <div className="py-2.5 grid grid-cols-3 gap-2">
                <dt className="text-[#78716C]">Availability</dt>
                <dd className="col-span-2 text-[#141413]">{selectedPaper.openSource}</dd>
              </div>
              <div className="py-2.5 grid grid-cols-3 gap-2">
                <dt className="text-[#78716C]">Fit / Effort</dt>
                <dd className="col-span-2 font-mono text-xs tabular-nums text-[#141413]">
                  Relevance {selectedPaper.relevanceScore}/5 · Effort: {selectedPaper.effort}
                </dd>
              </div>
            </dl>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#141413]">Paper summary</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">{selectedPaper.summary}</p>
            </div>

            <div className="space-y-2 bg-[#F8F7F4] border border-[#E2DFD7] rounded-lg p-4">
              <h3 className="text-sm font-semibold text-[#141413]">Why it matters for GGA</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {selectedPaper.whyItMattersForGGA}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[#141413]">Actionable implementation</h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {selectedPaper.implementationTakeaway}
              </p>
            </div>

            <div className="mt-auto pt-4 border-t border-[#E2DFD7] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleSave(selectedPaper.id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                {savedPaperIds.has(selectedPaper.id) ? (
                  <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {savedPaperIds.has(selectedPaper.id)
                    ? 'Saved in reading plan'
                    : 'Save to reading plan'}
                </span>
              </button>

              <a
                href={selectedPaper.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:underline"
              >
                <span>Open source / search</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
