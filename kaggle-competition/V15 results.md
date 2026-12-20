# V15 | Offline controller validation

The candidate retains V14b and replaces the large-mask connected component search with OpenCV. It removes previous projectile locations only in the fallback detector on flat backgrounds. The general movement mask remains unchanged.

## Speed on local Atari frames

85 frames per game. Values are milliseconds at the 95th percentile for resizing, tracker update and projectile query. Both timing paths use the new fallback. The reference uses the earlier connected component code. These timings exclude model inference.

|Game|Reference 250|V15 250|V15 320|V15 384|
|---|---:|---:|---:|---:|
|SpaceInvaders|29.02|23.66|29.94|41.41|
|Assault|51.52|36.25|52.61|69.81|
|DemonAttack|28.04|22.66|32.95|72.68|
|Riverraid|99.15|77.8|98.64|139.03|

## Checks

240 masks matched the previous connected component results. On 300 synthetic flat-background JPEG pairs at 250 pixels, the old fallback returned 292 extra blobs. The new one returned zero. Both found the current object in 296 pairs. The 320 and 384 tests used separate samples.

All per-seed results and skill activations matched V14b on paddle (87/96), immediate dodge (12 hits) and delayed dodge (24 hits), with Qwen disabled. These are regression tests. They do not predict a leaderboard score.

## GPU evaluation

V10 and AB13 failed before gameplay with CUDA unavailable. AB15 removes the pinned container image, requests the RTX Pro 6000 and checks device visibility before model startup. The comparison runs two 35-second episodes per arm per public game with sample solvers disabled. No competition submission is made.