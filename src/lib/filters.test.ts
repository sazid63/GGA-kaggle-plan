import test from 'node:test';
import assert from 'node:assert/strict';
import { RESEARCH_PAPERS } from '../data/papers';
import { filterAndSortPapers } from './filters';

test('filterAndSortPapers filters by pillar and search query', () => {
  const results = filterAndSortPapers(
    RESEARCH_PAPERS,
    'Code World',
    'World Models & MCTS',
    'relevance',
    false,
    new Set()
  );
  assert.equal(results.length, 1);
  assert.equal(results[0].id, 'cwm-ggp-2026');
});

test('filterAndSortPapers respects onlySaved filter', () => {
  const saved = new Set(['nitrogen-2026', 'streaming-vlm-2025']);
  const results = filterAndSortPapers(RESEARCH_PAPERS, '', 'All', 'year', true, saved);
  assert.equal(results.length, 2);
  assert.equal(results[0].id, 'nitrogen-2026');
});
