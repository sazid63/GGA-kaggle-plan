import type {
  ImplementationEffort,
  LeaderboardEntry,
  PaperPillar,
  ResearchPaper,
} from '../types/gga';

export type PaperSortKey = 'relevance' | 'year' | 'effort';

const EFFORT_RANK: Record<ImplementationEffort, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
};

export function filterAndSortPapers(
  papers: readonly ResearchPaper[],
  query: string,
  pillar: PaperPillar | 'All',
  sortBy: PaperSortKey,
  onlySaved: boolean,
  savedIds: ReadonlySet<string>
): readonly ResearchPaper[] {
  const normalized = query.trim().toLowerCase();

  const filtered = papers.filter((paper) => {
    if (onlySaved && !savedIds.has(paper.id)) {
      return false;
    }
    if (pillar !== 'All' && paper.pillar !== pillar) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    const haystack = [
      paper.title,
      paper.authors,
      paper.summary,
      paper.whyItMattersForGGA,
      paper.implementationTakeaway,
      paper.pillar,
      paper.identifier,
      ...paper.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'relevance') {
      return b.relevanceScore - a.relevanceScore || b.year - a.year;
    }
    if (sortBy === 'year') {
      return b.year - a.year || b.relevanceScore - a.relevanceScore;
    }
    return EFFORT_RANK[a.effort] - EFFORT_RANK[b.effort] || b.relevanceScore - a.relevanceScore;
  });
}

export function sortLeaderboard(
  entries: readonly LeaderboardEntry[],
  direction: 'asc' | 'desc' = 'asc'
): readonly LeaderboardEntry[] {
  return [...entries].sort((a, b) => (direction === 'asc' ? a.rank - b.rank : b.rank - a.rank));
}
