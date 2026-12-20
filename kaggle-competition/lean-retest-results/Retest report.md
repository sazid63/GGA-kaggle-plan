# Apex Lean vs v3 · private RTX Pro 6000 retest
2026-12-18 (Dhaka). 16 matched 20-second public-practice episodes (two per variant per game), with game-specific solvers disabled. 318 screenshots captured. No agent or driver errors and zero rejected actions, excluding end-of-episode receipts. Private draft session stopped and no competition submission made. The original notebooks were unchanged.

| Visible measure | v3 runs | Lean runs |
| --- | --- | --- |
| Off Line, highest live score in sampled frames | 47, 50 | 56, 50 |
| Blarglike, highest visible score | 1, 1 | 1, 1 |
| Asteroid Capitalist, earnings near 19 seconds | $140, $270 | $210, $190 |
| Cavebots, stone in final sampled frame (progress proxy) | 0, 7 | 0, 2 |

Median delivered-action age was 600 ms for both; p95 was 600 ms for v3 and 800 ms for Lean. Lean cut Cavebots turn-wait records from 85 to 41, but did not turn that into better stone collection in this sample. Lean's overall actor step median was 373 ms vs v3's 372 ms (rounded). These are short practice runs, not hidden-game transfer or leaderboard scores.

Recommendation: retain v3 as the main baseline. Keep Lean as an experimental branch, and next benchmark a lightweight reactive controller against v3 without changing the main notebook. Keep held-out tasks separate and predefine the speed and gameplay gates.

Raw archive: Downloads/apex-lean-retest-results.zip. The JSON trace, metrics and sampled HUD evidence are in lean-retest-results.

