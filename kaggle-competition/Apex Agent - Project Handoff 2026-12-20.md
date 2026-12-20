# Apex Generalist Gaming Agent — project handoff

**Owner** Sajid Hossain · **Updated** 21 December 2026, Bangladesh time · **Target** 0.500 on Kaggle

## 1. Where to resume

### Apex V16 · experimental learned memory

**Current decision.** Preserve V15r2 V3 as the unchanged competition baseline. V16 changes the actor prompt with optional retrieved advice. The new learned weights belong to a compact visual and controls model. Qwen, its drafter, the coach and specialist controller weights remain unchanged. Do not infer a leaderboard gain from the classification tests.

| Private Kaggle notebook | Evidence and output |
|---|---|
| [Visual Memory Training](https://www.kaggle.com/code/sajidhossain004/apex-visual-memory-training/output) | Seven sets of private practice logs produced 119 distinct image/action-category examples from ten games. The original image-only ridge weights are in apex_visual.npz. |
| [Multimodal Checkpoint](https://www.kaggle.com/code/sajidhossain004/apex-multimodal-checkpoint/output) | apex_fused.npz contains the fitted coefficients, feature normalization and memory vectors. apex_memory.json holds examples and normalized actions. apex_features.py and apex_recall.py run offline. Verify weights_manifest.json before loading. |
| [Memory Recall Audit](https://www.kaggle.com/code/sajidhossain004/apex-memory-recall-audit/output) | A separate session reloaded and checked the files. Across nine familiar titles, 144 of 160 idle screenshots cleared both similarity thresholds. All 144 retrieved the same title. Exact training images were excluded, but controls and near-identical scenes remain strong cues. |
| [CPU test](https://www.kaggle.com/code/sajidhossain004/apex-memory-game-test/output) | Actual ApexAgent decision core with a deterministic stand-in for the actor and no coach. Six 20-second episodes on seed 831, no refusals or retrieval errors, 244 suggestions and zero close visual matches. The earlier CPU Transfer job omitted coach definitions and failed before play. |
| [Portable build](https://www.kaggle.com/code/sajidhossain004/apex-v16-portable-build/output) | Apex_V16_Experimental.ipynb embeds the checkpoint, memory and runtime. Reattach the original model, cache, wheel and competition inputs from inputs.json. Verified in a clean CPU process with Apex self-checks, memory retrieval, actor prompt on/off and game reset. See verified.json and Visual_learning_plan.md. |
| [GPU transfer branch](https://www.kaggle.com/code/sajidhossain004/apex-v16-memory-transfer) | Private copy of V15r2 V3 configured for the RTX Pro 6000, attached checkpoint and full SGLang smoke test. Check Logs and transfer.json for completed comparisons before reporting full-model outcomes. |

**What the agent learned.** The first model uses coarse color, layout and edge features. The second uses a regularized linear mapping from those features and the listed controls to six input categories. Leave-one-title-out fits predicted 75/119 categories correctly with both modalities, 72/119 with trained control-text features alone, and 54/119 with legal-category filtering and training frequencies. The three-example advantage over text alone was uneven across titles. This test measures imitation of the next accepted input in a winning trajectory. It cannot establish whether any one action caused a reward.

**How memory works.** The bank persists across notebook restarts. Apex checks the current image and controls on actor calls, skips advice after refused input and uses a specific command hint only for a close visual and control match. Otherwise a compatible category may be suggested. The actor decides whether to follow it. No game identifier is needed for retrieval. The memory is read-only during inference. The existing episode journal resets and does not automatically update permanent weights. Set APEX_MEMORY=0 before constructing the agent for a rollback comparison.

**Unseen relative to training.** The CPU comparison held out Open Jam entirely and removed title, ID and genre. Ranger Down tied 0 to 0, Lovely Drive 0 to 0 and Glitch Blob 130 to 130. Ranger Down and Glitch Blob lacked normalized scores. Keep the raw values separate. These titles are now development evidence. For the GPU branch, use disjoint titles and inspect each row for errors, server readiness, queries and retained actions. No official hidden games were accessed.

### General visual understanding plan

**Goal.** Given the screen, objective and controls of an unfamiliar game, identify actionable objects, predict what an input will change and choose a useful action. Evaluate on unfamiliar titles and mechanic families. The current visual model predicts an input category from coarse layout, color, image gradients and controls. It has no learned object detector, tracking head or outcome predictor.

| Stage | What to build | How to decide whether it works |
|---|---|---|
| 1. Aligned experience | In private practice sessions, record the actual image at each decision, program and receipt, action timing, viewport, next two frames, terminal state and verified raw change. Store rejected commands, failed starts and idle runs separately. | Verify timestamp alignment, interrupted holds, duplicates and passive progress. The first checkpoint uses sparse images with the next accepted command up to seven decisions later. Replace this approximation. |
| 2. Visual representation | Compare a frozen, license-cleared visual backbone with a compact trainable encoder. Train on crops, resolution shifts, palette changes and adjacent frames. Include grayscale sprites and scrolling backgrounds. | Measure same-object retrieval across adjacent frames, localization error, missed objects and identity swaps. Split titles and source families before training or augmentation. |
| 3. Grounding and interaction | Label a small reviewed set of menus, player sprites, hazards, targets, HUD regions and cursor locations. Learn target heatmaps and action-conditioned displacement with uncertainty. Use the viewport for coordinate conversion. | Compare click error, tracking during occlusion, menu exits and response latency with the current detectors. Reject screen motion alone as evidence of progress. |
| 4. Learn from outcomes | Train short action sequences using demonstrations with verified progress. Compare success and failure under identical starts. Include action duration, refusal, hold continuity, death and restart signals. | Compare controls-only, image-only, fused, retrieval-only and combined agents with identical model and timing budgets. Report score by title, failed launches, cap flags and decision age. |
| 5. Durable memory | Retain a versioned bank of scene embeddings, normalized commands, context, outcomes and provenance. For new private runs, review score readers and action traces first. Add compatible paired outputs to a new training version, regenerate the checkpoint, verify hashes and attach the new version to an experimental Apex copy. | Test retrieval on later seeds and visually similar unrelated games. Check incorrect matches and harmful advice. Keep unverified episodes out of the bank. Reset live state at game boundaries. |
| 6. Model adaptation and release | Consider a vision adapter or Qwen fine-tuning only after validating training rights, an appropriate training checkpoint, memory requirements, adapter support and offline serving. Preserve the frozen baseline. | Compare on fresh games held out by family. Use at least three paired seeds per title, alternate order, bootstrap over titles, then use ten-minute episodes for finalists. Promote only with repeatable gains and acceptable startup, inference and failure rates. |

**Evaluation hygiene.** A game becomes development data once results guide tuning. Keep new holdouts disjoint from every training and memory source. Do not ingest competition rerun observations into training. The offline inference path can reuse only the attached checkpoint and temporary in-game state. Save new durable weights through private development runs.

### Prior six-game follow-up · 21 December 2026

The table lists raw scores from the final diagnostic scripts. Trials used a 15-second warm-up and the same game budget within each pair. A baseline skips after any shared start inputs. All selected pairs showed higher raw and normalized scores with active inputs. Each game has its own scale.

| Game | Seconds | Seeds in order | Baseline each | Active by seed | What changed |
|---|---:|---|---:|---|---|
| Canvas TD | 30 | 204, 205, 206 | 0 | 11, 11, 11 | Click the top-left map thumbnail, place laser towers, call waves and toggle speed. The first kill appeared after 27 s. |
| Klondike | 30 | 204, 205, 206 | 0 | 1, 3, 1 | Draw from the actual stock and drag the waste card to the first foundation. The screenshot shows an ace on the foundation. |
| Space Huggers | 30 | 204, 205, 206 | 100 | 102, 104, 104 | Move left, jump, fire and use grenades. The original policy ran to the right edge. |
| Progress Knight | 60 | 204, 205, 206 | 17 | 18, 18, 18 | Select Farmer after it unlocks. Passive leveling accounts for most of the final score. |
| Black Hole Square | 30 | 204, 205, 206 | 0 | 1, 1, 1 | Swipe left twice to clear the title and instructions, then click arrow tiles detected from pixels. The screen advanced to puzzle two. |
| PuttLab | 60 | 205, 206, 207 | 0 | 1, 1, 1 | Start with Space, locate the stationary ball, aim around barriers and adjust power. The four-shot completion screen stayed open. |

**Run ledger.** Open Output for audit.csv, browser_trials.csv, manifest.json, play.py, per-trial JSON and sampled frames. Each notebook below is Version 1. Preserve its source and outputs before editing.

- [Saved-frame diagnostics](https://www.kaggle.com/code/sajidhossain004/apex-six-game-diagnostics) compares earlier seed-203 screenshots. The reader sometimes reported playing during a menu. Screen checks matter.
- [Six Game Trials](https://www.kaggle.com/code/sajidhossain004/apex-six-game-trials) supplied seed 204 for the first four rows. Black Hole Square and PuttLab originally tied at zero.
- [Four Game Repeats](https://www.kaggle.com/code/sajidhossain004/apex-four-game-repeats) repeated those four controls on 205 and 206 with alternating order.
- [Puzzle and Golf](https://www.kaggle.com/code/sajidhossain004/apex-puzzle-and-golf) supplied the revised puzzle result on 204. Golf still tied at zero.
- **Exclude Apex Golf Calibration V1 entirely.** The action loop ran only on the opening step. Four pairs on 205 and 206 reported no_input. The replacement asserts accepted input after opening.
- [Verified Input Trials](https://www.kaggle.com/code/sajidhossain004/apex-verified-input-trials) supplied the corrected golf and puzzle pairs on 205 and 206. [Golf Third Pair](https://www.kaggle.com/code/sajidhossain004/apex-golf-third-pair) supplied the last golf pair on 207.

These are development results. Earlier failed attempts informed the scripts, some seeds were reused, and static levels can repeat across seeds. The three pairs per title test reproducibility under these inputs. They do not measure transfer, estimate leaderboard performance or justify deploying title-specific policies.

Keep gameplay, training, model downloads, screenshots and benchmark outputs on Kaggle. Colab and Drive are approved alternatives. This handoff is the local project-folder exception. Keep all notebooks and competition data private.

### Earlier runs and competition candidate

| Notebook | Verified state | What to use it for |
|---|---|---|
| [Practice Reader Audit V3](https://www.kaggle.com/code/sajidhossain004/apex-practice-reader-audit?scriptVersionId=385606877) · [Output](https://www.kaggle.com/code/sajidhossain004/apex-practice-reader-audit/output?scriptVersionId=385606877) | Complete, 20 trials on 10 games | Main 30-second screen and all six tied titles |
| [Reader Control Check V1](https://www.kaggle.com/code/sajidhossain004/apex-reader-control-check?scriptVersionId=385607696) · [Output](https://www.kaggle.com/code/sajidhossain004/apex-reader-control-check/output?scriptVersionId=385607696) | Complete, 10 trials on 5 games | Preferred start and input sequences for the three previously missing readings, plus two further ties |
| [Practice Reader Audit V2](https://www.kaggle.com/code/sajidhossain004/apex-practice-reader-audit?scriptVersionId=385599261) | Complete, 22 five-second trials | Original failure diagnosis and 2048 control. Audit V1 caught per-trial errors and is unusable for scores. |
| [Private Game Lab V1](https://www.kaggle.com/code/sajidhossain004/apex-private-game-lab) · [Output](https://www.kaggle.com/code/sajidhossain004/apex-private-game-lab/output) | Complete, 99 files, 425.8 s | Preserve as the original browser, synthetic and Atari baseline. The appendix restores this lab and its separate tracker diagnostic. |
| [Apex Vision V15r2](https://www.kaggle.com/code/sajidhossain004/gga-apex-vision-v15r2) · [Output](https://www.kaggle.com/code/sajidhossain004/gga-apex-vision-v15r2/output) | Last verified save was V3 with submission.parquet | Competition candidate. Its full model was outside the CPU tests. No changes or submissions during the reader work. |

Audit V3 and Control V1 used private CPU notebooks with internet disabled. No monitoring job is scheduled. The notebook landing page can default to a previous completed version during a run. Use the version links above, check **Logs** for trial rows, then check **Output** for audit.csv and browser_trials.csv. A green notebook status alone can hide caught failures.

### Earlier 30-second screen on seed 203

All 30 trials completed 30 seconds and 150 decisions each on seed 203, with a 15-second warm-up. Logs showed zero refused actions, no reported observer failures and no lost readers. Each cell below shows **baseline → active** in that game's raw units. A dash means the follow-up omitted that title. Both notebooks used seed 203 with different inputs.

| Game | Unit | Audit V3 | Control V1 | Interpretation |
|---|---|---:|---:|---|
| Canvas Cruiser | Laps including fractions | 0.00586 → 0.11583 | 0 → 0.58274 | A short throttle press moved the first baseline. Prefer the Enter-only start. |
| Radius Raid | Points | 0 → 20 | 0 → 15 | Both firing probes gained points. |
| Zero Volt X | Points | 0 → 0 | 0 → 275 | Z fired successfully. First observed increase at 13.4 s. |
| Elematter | Wave | 0 → 2 | — | The only gain among the seven originally tied games. |
| Black Hole Square | Puzzles solved | 0 → 0 | — | Need a completed puzzle. |
| Space Huggers | 100 × level + kills | 100 → 100 | — | Starting level alone gave 100. Both normalized to zero. |
| Canvas TD | Creeps killed | 0 → 0 | 0 → 0 | Verify map selection, tower placement and wave start. |
| Progress Knight | Total job and skill levels | 13 → 13 | — | Idle progress fully matched active play. |
| Klondike | Foundation cards plus win bonus | 0 → 0 | — | Verify a legal transfer to a foundation. |
| PuttLab | Holes completed | 0 → 0 | 0 → 0 | A drag or moving ball alone cannot confirm a score. |

The corresponding active normalized values were 0.11655 for Canvas Cruiser, 0.000375 for Radius Raid and 0.01375 for Zero Volt X in Control V1, and 0.100 for Elematter in Audit V3. The paired baselines for these four comparisons were zero. These are provisional practice scales. Keep the four titles pending screenshot review and fresh-seed checks. The six ties prompted the follow-up at the top of this file.

### Why the missing values disappeared

Audit V2 used a two-second warm-up and five seconds of play. Radius Raid idled in its menu, Zero Volt X remained in loading when idle, and both Canvas Cruiser trials stayed in the menu. The harness could report normalized zero without a raw measurement. Preserve the missing fields in V2.

Audit V3 gave those three games the same opening actions in each arm for the first 25 decisions. Control V1 used 15 opening decisions for all five titles. The baseline then skipped inputs. The other seven Audit V3 baselines skipped throughout. These changes recovered numeric readings without changing the readers or filling in zeros.

- **Canvas Cruiser** — press Enter at steps 0 and 6. The active arm holds Up and periodically adds Right.
- **Radius Raid** — click the center at step 0. The active arm uses stationary drags to hold the left mouse button at sampled aim points.
- **Zero Volt X** — click the center for focus. Hold Z with alternating left and right movement. Audit V3 used Space and scored zero.
- **Canvas TD and PuttLab** — Control V1 tried turret selection and Enter for waves, and Space followed by drags from candidate white balls. Neither demonstrated a positive score.

2048 was excluded from the 30-second runs because it had already served as a development control. Audit V2 recorded 0 → 164 points in five seconds using Left, Down, Right, Down. Keep 2048, Roads, Breakout and all ten audited games in development. Reserve unfamiliar titles separately before tuning.

### Competition score record

Use the [competition](https://www.kaggle.com/competitions/generalist-gaming-agent), [protocol](https://www.kaggle.com/competitions/generalist-gaming-agent/data) and [submission history](https://www.kaggle.com/competitions/generalist-gaming-agent/submissions) for official decisions. No official result follows from the CPU runs.

- **0.414** is the team's reported best result from a version whose score was not recorded on the leaderboard, according to Sajid. We do not have a matching official receipt. The difference to 0.500 is 0.086. Keep it as a project reference and verify the exact notebook before treating it as a reproducible baseline.
- **0.345** is a confirmed Apex V9 public result, submission 60128810, script 385181378. The gap from that confirmed run to 0.500 is 0.155. Another visible submission, 60141309, showed 0.320. Its exact policy attribution was not established.
- **60150644** was the separate B2 attempt. Earlier review recorded a server disconnect or timeout. The later listing showed complete with no numeric score. Do not treat a blank as zero.
- A community B2 notebook also advertised a best of 0.414. That independent result cannot verify our own run. See the [B2 source](https://www.kaggle.com/code/goodpjw2008/gga-17-versions-no-clear-gain-lb-0-414).
- Browser points, normalized community scores, catch rates and Atari returns have different units. Never combine these into an estimate of 0.500. Keep an explicit column for the metric and evaluation environment.

## 2. Why the challenge is hard

Each submission plays 32 games from ten undisclosed genres. Each game runs for ten minutes of game time. The four public examples are Asteroid Capitalist, Blarglike, Cavebots and Off Line. Only these samples provide an identifier, title and genre. The remaining 28 games are hidden. The agent receives a screenshot, objective and controls, viewport dimensions, timing and recent action feedback. Audio is unnecessary.

The official public board averages the four samples and twelve hidden games. The private board uses sixteen different hidden games. Up to two final submissions may be selected, and the better private score determines placement. At the earlier account check the daily submission limit was five. Check current limits before scheduling runs.

Every game is normalized against an idle floor and a human reference, clipped to [0,1]. Each public game is worth at most 1/16 = 0.0625. The samples together contribute at most 0.250. If all four samples are perfect, the twelve hidden public games must average (16 × 0.500 − 4) / 12 = 0.3333 to reach the target. If samples average 0.8, the required hidden average rises to 0.4. These are scenarios. The actual sample contribution is unknown.

The scoring split makes generalization the central development goal. A controller that solves a named sample can help the public score without improving the private one. Keep a separate generalist evaluation with sample-specific routing disabled.

### Timing and action semantics

- The game advances at 20 frames/s with one decision opportunity every four frames, or 200 ms. A delayed reply takes effect at a later boundary. Three decision windows can pass while an action ages 600 ms.
- A new non-skip action replaces the outstanding program. A model that repeatedly sends a new action can interrupt a good hold or sequence. Use skip to preserve useful running inputs. Wait replaces inputs and needs a valid duration.
- Eleven action tools cover clicking, moving, dragging, scrolling, key presses, key holds, key down/up, waiting, sequences and skipping. Sequences can contain up to 200 steps. A refusal and its reason arrive through the next action receipt.
- Map pointer coordinates from the displayed image or crop back to the original viewport. The viewport varies across games. Avoid a hard-coded 1600 × 900 assumption.
- A single instance handles successive games. Clear per-game state when elapsed time resets. Reject stale background replies from a previous episode.
- The inference server must listen within 15 minutes. A decision taking more than 90 seconds ends that game with its best score so far. Exception handling should still return a usable fallback promptly.
- Competition evaluation is offline. The notebook save creates a placeholder parquet. The official rerun executes the agent against the games. A successful notebook save alone establishes neither model readiness nor a score.

## 3. Current agent architecture

### Perception and action

1. The opening agent uses the supplied controls, screen state and bounded input probes to reach gameplay. It can fall back to lightweight actions during model startup.
2. The model-facing actor uses a Qwen3.8-Flash-Next stack served by SGLang, with quantized weights, a drafter and cached startup assets attached to the candidate notebook. It interprets screenshots and the coach's plan and emits short actions or timed programs.
3. The background coach runs longer reasoning requests asynchronously. It records observations, hypotheses, progress and plans. It can generate Python controllers for tasks that need repeated visual feedback. The actor and coach share compute, so longer coach calls can increase action age.
4. The controller execution layer processes image changes, object candidates and command state. It can retain a useful action, stop a failing controller and return control to the actor. Existing checks cover slow or invalid controller output, repeated errors, still images, stale plan replies and some mode transitions.
5. The notebook also contains sample-specific solvers. These have a separate path. The lab's built-in policies do not import them. The lab extension hides sample metadata when testing compatible standalone policies. Audit any external file for its own game recognition before describing a run as generalist.

### What has changed across versions

| Version or line | Contribution | Evidence and limits |
|---|---|---|
| Apex V7 / V9 | Parser recovery for prose replies and validation. V7 and V9 were found to share cell sources. | Confirmed V9 score above. The exact parent relationship to community code is uncertain. |
| V10–V12 | Motion, retry and transfer experiments with offline action-effect data. | Consult the earlier gameplay and transfer reports. Some cloud jobs failed before gameplay. |
| V13 | Reward-weighted paddle controller trained previously with JAT Atari demonstrations. | Historical synthetic test, 87 catches out of 96. The Qwen backend was disabled. This is separate from the new simulator. |
| V14 / V14b | Added visual features and dodge behavior, including tests under delayed input. | Historical checks counted 12 hits in immediate dodge and 24 in delayed dodge. Hits are undesirable. Different seeds and tasks limit comparisons. |
| V15 | Motion filtering and connected-component improvements for low-resolution JPEG observations. | On an earlier 300-pair synthetic test, extra blobs fell from 292 to zero. Both detectors found the intended object in 296 pairs. |
| V15r2 | Keeps existing paddle weights, dodge policy and tracker. Bounds menu probes while the model is ready and extends quiet tolerance after a working controller acts. | A synthetic ready-model menu test moved model handoff from 3.6 s to 2.0 s and reduced attempts from nine to five. No full-model score established. |
| V15 Select | Uses a three-second quiet interval for explicitly turn-based controls while retaining the usual interval elsewhere. | Experimental branch. Do not silently attribute that setting to V15r2. |
| Private lab | Learns short-horizon displacement from simulated trajectories and real Breakout frames. Also searches input patterns for merge puzzles. | Standalone CPU experiments. No lab weights were inserted into V15r2. |

A few V15 Select source settings worth rechecking when tuning: coach replies expire after 14 s, the controller cap is 45 s, controller planning interval is 26 s and the controller view is 250 pixels. The coach difference image uses a pixel threshold of 24 and a minimum changed fraction of 0.0005. The separate frozen-screen threshold is 0.004. These serve different purposes. Do not copy forum thresholds across detectors without checking units and image scaling.

### Infrastructure incident and recovery

V15r2 Version 2 stopped at the CUDA availability assertion. It produced no submission file. Version 3 explicitly requested an RTX Pro 6000, removed the pinned container image and disabled the full model smoke test during the ordinary commit. The competition rerun still requests the model. Kaggle eventually showed Version 3 as successful, with agent.py, scripted_agent.py, solver folders, gga_validation.json and submission.parquet. The small agent.py imports the notebook's Agent from __main__. Copying that file alone cannot reproduce the model.

At the earlier GPU check the CLI reported 6.21 of 30 hours used and 23.79 hours remaining. That was a snapshot, not a live balance. [Kaggle's capacity announcement](https://www.kaggle.com/discussions/product-feedback/766456) explained demand had doubled. CPU work provides a way to continue when GPU instances are unavailable.

## 4. Private game inventory

Kaggle inputs are the official competition, the [Practice Pack](https://www.kaggle.com/datasets/teddybrown414/gga-practice-pack) and [Open Jam](https://www.kaggle.com/datasets/alexchilton/gga-open-jam-games-test-set). The lab reads their registries at runtime. The practice candidates have since been screened as described in section 1. The separate ALE emulator and synthetic tasks do not count in the 72 source rows.

| Pool | Source rows | Disposition |
|---|---:|---|
| Official samples | 4 | Timing and launch checks only. No official score readers supplied. |
| Practice | 14 | 11 candidates, 3 quarantined. A candidate is not yet a validated metric. |
| Open Jam | 54 | 44 candidates, 2 duplicate IDs and 8 marked trivial. |
| Total | 72 | 55 candidate community entries before reserving development games. |

The first pass normalizes IDs to lowercase alphanumeric strings. It catches off_line and radius_raid in the Jam pack. It will miss renamed clones. Before freezing a holdout, compare source repositories, asset hashes and opening screenshots. The authoritative per-row flags are in games.csv.

**Official samples.** Asteroid Capitalist tests real-time aiming and motion. Blarglike is useful for action spacing and interaction timing. Cavebots stresses resource use and multi-step strategy. Off Line is useful for navigation, object identification and delayed action feedback. These are proposed test emphases.

**Practice candidates.** 2048, Black Hole Square, Radius Raid, Zero Volt X, Space Huggers, Elematter, Canvas TD, Progress Knight, Klondike Solitaire, Canvas Cruiser and PuttLab. Because 2048 was used for training, it cannot contribute to a claim of unseen-game transfer.

**Quarantine.** Bounce Back was reported to produce a black screen. PULSEGRID may remain at the play screen without starting audio. A Dark Room may progress while its score reader remains at zero. These are [community reports](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/766155). Retest with a known successful trajectory before admitting any of them. Preserve errors separately from genuine zeros.

**Complete Open Jam registry, including exclusions.** Roads was used for a pilot. Reserve different games for final validation.

```text
star_crasher, ranger_down, lovely_drive, roads, glitched_15, terraform
glitch_blob, goblin_tower, falling_down, theos_escape, domination, petty_kingdoms
cat_out, dodge_that_shit, bridge_the_gap, space_invaders_reimagined, gravity_golf
gauntlet_13c, nine_lives, blast_13kb, rainbow_right_there, lazer_car, rainbow_dash
super_section, unicorns_trial, hyperspace, dive_and_pick, far_from_ground_control
deserter, sciara_of_colors, backspace_figadore, tir, unicorn_castle_defense
protect_the_base, master_13k_suns, backout, boing_kat, shapeblocks, lost_parents
captain_katamov, bittrip, rogue_reversal, fat_kids_trampoline, refuel_factory
off_line, reverse_ground_battle, super_bunny, starship_toggle, stay_off_the_line
pulse, road_frogger, radius_raid, sopwith_back, junojs
```

**Other tasks.** Atari Breakout currently runs through ALE on Kaggle. Earlier Atari experiments and prior JAT training make this a familiar task. Fresh seeds test robustness on that task, not transfer to a novel title. The simulator has straight and accelerating trajectories, reflections at the sides, pixel quantization and 200/600 ms delay conditions.

## 5. Experimental results and interpretation

### A. Synthetic motion model

We generated 12,000 straight trajectories from seed 108. A free-flight filter removes examples near walls or with obvious bounces during the training window. Four prediction horizons yield 32,740 retained training rows. A least-squares model predicts future horizontal position from the current position, one-step and two-step estimates of velocity multiplied by the requested horizon, and an intercept. A reflection rule maps predicted positions back into [0,1]. This is a small regression model trained on generated motion. No language-model weights changed.

Evaluation uses seeds 601–608 with 100 trajectories per seed per condition, paired between policies. Both policies see the same starting positions. A catch means terminal horizontal error below 0.085 normalized screen widths. Baseline aims at the last observed target. The learned controller forecasts where it will be. Synthetic action accuracy compares the chosen direction with a simulator oracle that knows the future position. Future positions are never passed into the acting policy.

| Trajectory | Assumed delay | Reactive catches | Learned catches | Difference in percentage points |
|---|---:|---:|---:|---:|
| Straight | 200 ms | 734/800 (91.75%) | 778/800 (97.25%) | +5.50 |
| Straight | 600 ms | 334/800 (41.75%) | 714/800 (89.25%) | +47.50 |
| Curved | 200 ms | 730/800 (91.25%) | 765/800 (95.63%) | +4.38 |
| Curved | 600 ms | 344/800 (43.00%) | 707/800 (88.38%) | +45.38 |

**Interpretation.** Prediction helps here, particularly with a long delay. This simulation supplies a clean one-dimensional position rather than requiring object recognition in cluttered images. Its timing represents an observation-to-target horizon. It does not model a GPU queue, variable frame timing or the full competition loop. The trial counts share trajectories across delays, so they are not independent across all table rows.

### B. Original five-second browser pilot

The CPU notebook installs Playwright from Kaggle's bundled wheels, copies Chromium into writable temporary space, unpacks missing system libraries there and runs each game in a separate process. The practice pack creates a writable harness twin. Open Jam uses its own loader. No platform-wide package installation or game code patch is needed on the laptop.

The initial fixed load hold was too slow for short tests. The pilot sets the warm-up to 0.5 seconds versus the supplied 15 seconds. Game time is five seconds per browser trial, capped at 25 actions. This is a launch and input check, not a full episode. Some games may still be loading or showing their menus. The candidate policy reads the brief and controls, issues simple inputs and uses a learned sequence when the objective describes a tile merge. Random play chooses arrow keys. Neither is the full Apex agent.

**Merge training:** Arrow indices 0, 1, 2, 3 mean Down, Left, Up, Right. Three five-second trials on seed 11 scored 92 for 0123, 104 for 0103 and 140 for 1030. We selected 1030, meaning Left, Down, Right, Down. This is a small search over action programs. It does not learn how to solve an arbitrary board.

| Game | Seed | Random | Brief-based policy | Interpretation |
|---|---:|---:|---:|---|
| 2048 | 82 | 108 | 168 | +60 |
| 2048 | 83 | 96 | 84 | −12 |
| 2048 | Two-seed mean | 102 | 126 | One win and one loss. Too little evidence for promotion. |
| Roads | 82 | 0 | 31 | One paired smoke test. An earlier random five-second launch on seed 1 scored zero. |
| Official four | 82 | 25 decisions per game | 25 decisions per game | No host score. Each controller completed the five-second window on each game. |

The generic brief policy in Roads and the merge pattern in 2048 are separate mechanisms. The Roads result does not show transfer of the merge skill. The samples did not receive a zero. Their score fields are deliberately blank. A launched browser or a stream of accepted actions does not prove the character started playing.

### C. Atari transfer and adaptation

Environment: ALE/Breakout-v5 with frame skip four, sticky action probability 0.25 and a 900-decision cap. The action queue has either zero or two additional agent steps of delay. Two ALE steps are **not** equivalent to 600 ms of Kaggle game time. Pixel detections drive movement. The wrapper reads emulator life counts to trigger serves and reset the action queue, so this is not a fully pixel-only restart evaluation.

First screen on 12 seeds (1201–1212):

| Extra delay | Reactive points | Predictor points | Mean steps reactive / predictor |
|---|---:|---:|---:|
| 0 | 5.500 | 5.250 | 248.25 / 239.08 |
| 2 | 4.917 | 5.833 | 293.75 / 317.25 |

Tracking was available on roughly 6% of decisions. The initial detector thresholded the maximum color channel, making gray walls part of the foreground. Paddle and border can become one component. In a diagnostic frame the ball occupied just 2 × 4 pixels and the paddle occupied 16 × 4. Small segmentation errors matter.

**Training on our own gameplay.** We collected 2,182 labeled forecasting examples from eight Breakout runs, seeds 3001–3008. The trainer fits a regularized update toward the synthetic coefficients using the ball's observed future position at horizons one and three. It saves this model separately. On 20 new seeds (4001–4020), with two extra steps, the old tracker produced these results:

| Controller | Mean points | W / T / L against reactive |
|---|---:|---:|
| Reactive | 6.50 | Reference |
| Synthetic forecast | 6.25 | 2 / 16 / 2 |
| Forecast adapted on our own recordings | 6.25 | 2 / 16 / 2 |

For each forecast variant the 95% paired bootstrap interval for the point change against reactive was approximately [−1.3, +0.7]. This does not support switching to the adapted model. The fitted coefficients and training examples are worth keeping so the experiment can be repeated with a better detector.

**Tracking ablation.** A subsequent diagnostic used the absolute difference between red and green channels above 28, which removes neutral gray components. It kept the shape filters and compared the same 20 seeds. We reused these seeds for diagnosis, so a fresh independent test is still needed.

| Controller | Earlier mean | Color-filter mean | W / T / L vs same controller with old tracker |
|---|---:|---:|---:|
| Reactive | 6.50 | 8.30 | 11 / 7 / 2 |
| Synthetic forecast | 6.25 | 8.30 | 10 / 10 / 0 |

Both new runs averaged 326.6 steps, about 85.4% joint ball/paddle detections and zero capped episodes. The p95 policy computation averaged about 0.59–0.61 ms. That excludes rendering, observation transport and Qwen inference. The 6% figure comes from the earlier 12-seed screen, so the cross-cohort tracking percentages are descriptive. Point comparisons in the table use the same seeds.

**Decision:** prioritize detector robustness. Both policies tied after the detector change. The adapted weights have not been retested with the improved detector. Do not enable a red-green filter globally. It may suppress white objects or objects with similar red and green intensities. Generalize using adaptive background subtraction, multiple candidate masks and temporal consistency before deployment.

## 6. What the leaderboard measures

| Metric | Implemented today | Requirement before promotion |
|---|---|---|
| Mean points | Raw per-game points and separate normalized browser columns. Atari points, synthetic catch rates. | Require identical budgets and validated readers. Use game-level paired differences across unfamiliar games. |
| Survival | Emulator steps with a cap flag. Browser elapsed time only. | Measure first death, total time alive and right-censored runs separately. Do not call a timeout survival. |
| Reaction speed | CPU policy milliseconds, action receipts and game timestamps. | Trace image capture to actual visible effect, p50/p95, action age, missed boundaries and coach overlap. |
| Successful starts | Browser launch, elapsed time and decisions are recorded. | Label menu exit using gameplay evidence. Check false starts against saved screenshots. |
| Recovery | Serve attempts in ALE, receipts and browser traces. | Count eligible failures, valid recoveries, false triggers and time to restored progress. A key press alone is not proof of recovery. |
| Action accuracy | Synthetic directional agreement with future-position oracle. | Use labeled demonstrations or objective-specific evidence elsewhere. Distinguish valid commands from useful commands. |
| Tracking | Fraction of eligible loop iterations with both detections in the Breakout test. | Audit false matches, missed detections, identity switches and behavior near edges. |

### Scoring discipline

1. Partition by title, mechanic and source family first, then by seed. Reserve games the developer has not tuned against. Keep synthetic training, 2048, Roads and Breakout in the development ledger.
2. For each new reader run an idle policy and a known successful positive control. Confirm the screenshot and raw value tell the same story. An idle zero and an active zero are inconclusive. Flag loading failures, stalled audio, blank images or constant scores.
3. Compare versions with alternating order on the same seeds, duration and hardware. Use at least three paired repeats per title for screening and more for noisy results. Use full ten-minute episodes on finalists. Record every failure, including missing data.
4. Aggregate per game first. Then compare equally weighted games within the same scoring scheme. Report wins, ties, losses and bootstrap confidence intervals over titles for transfer claims. A seed bootstrap within one game answers a narrower question.
5. The practice references are provisional. Open Jam may normalize against a random or simple scripted baseline over two minutes. A normalized 1.0 there has a different meaning from 1.0 on Kaggle. Do not pool these denominators.
6. An earlier benchmark in ab16/summary.json measured 600 ms median action age for V3 and Motion. It was not a measurement of the latest V15r2. Instrument that version before choosing a prediction horizon.

## 7. Reproduction and outputs

### Reader audits

Use the exact notebook versions in section 1. Start a private CPU copy with internet off and the three inputs in section 4. Both notebooks build play.py in Kaggle working storage. Preserve each output under its own notebook and version because filenames overlap.

| File | What to check |
|---|---|
| audit.csv and audit_*.json | Paired raw and normalized measurements, status, elapsed time and errors. The review status flags a candidate for inspection. validated stays false pending independent checks. |
| browser_trials.csv | Individual trials, controls, state durations, decisions and rejection counts. Control V1 also reports after_start_ok. |
| practice_*.json and practice_*.jpg | One action trace per arm and frames at decision indices 0, 10, 25, 60, 100 and 145 when available. Keep private. |
| manifest.json, games.csv and play.py | Seed, budgets, source hashes, catalog and generated runner. Verify mounted versions and retain the notebook version ID alongside these files. |
| review.html | Summary and relative image links. Keep the image files alongside it on Kaggle. |

Audit V1 called the render_stats property as a function and caught the resulting TypeError for individual trials. Use the property directly. Verify expected row counts and numeric fields after every run. Do not use the original lab's optional sweep as a substitute for either corrected audit.

### Original Private Game Lab

The saved V1 contains cells 1–5. Cell 6 ran separately in the interactive draft. Its results are recorded in section 5 and its code is preserved in section 10. Do not assume tracking_ablation.csv exists in V1. The appendix does not include the later audit notebooks, whose source is available at the version links in section 1.

Open Private Game Lab V1 from section 1. Use a fresh Kaggle CPU session with the three data sources attached, and run cells in order. No RTX is required for these tests. The code at the end of this document preserves the lab cell contents for recovery. Run it only in a cloud notebook with those inputs. The production Qwen notebook remains independent.

| Cell | Purpose |
|---|---|
| 1 | Discover assets, fit synthetic model, score synthetic tasks, prepare browser dependencies, build a game register, generate play.py and run the browser pilot. |
| 2 | Measure zero-delay and delayed Breakout baselines on the original detector. |
| 3 | Create the browser table and a standalone HTML leaderboard. |
| 4 | Add a runner for compatible standalone Agent files and optional reader sweeps. |
| 5 | Collect real pixel tracks, fit the adapted model and evaluate on new seeds. |
| 6 | Compare the color filter on the same diagnostic cohort. This redefines paddle. Restart from cell 2 before repeating the old detector baseline. |

Important files in /kaggle/working:

| Filename | Contents |
|---|---|
| games.csv | Registry, genre, status and scoring metadata |
| training.npz, intercept.json | Synthetic training matrix, labels and fitted coefficients |
| synthetic_trials.csv, synthetic_leaderboard.csv | 6,400 controller-trial rows, including paired policies, and grouped rates |
| play.py | Browser game process and generic policy interface |
| browser_trials.csv, browser_leaderboard.csv | Individual browser runs, error fields if applicable, per-game means |
| merge_pattern.json | Chosen action pattern with training seed |
| Per-episode JSON and selected JPEGs | Action trace, timestamps, action receipt text and sampled frames in the saved-run code. Keep private. |
| breakout_trials.csv | 48 initial Breakout trials |
| breakout_training.npz, intercept_adapted.json | Data collected from the agent's own play and regularized coefficients |
| adaptation_test.csv | 60 runs on 20 fresh seeds under the old detector |
| tracking_ablation.csv | 40 diagnostic runs with the alternate detector in cell 6 |
| leaderboard.html | Standalone overview. Read together with the per-trial files and caveats above. |

The optional paired function accepts built-ins random, brief and idle or an attached Python path exporting Agent with step(obs, tools). The wrapper strips game_id, title and genre for custom agents. It records a source hash prefix. External model assets and additional files are not part of that hash. Keep a full manifest before real comparisons. The custom interface and optional sweep require separate validation. It is insufficient to pass V15r2's thin agent.py alone.

For a short comparison after the six cells, a cloud-only example is:

```python
paired('jam', 'road_frogger', ['idle', 'brief'], seconds=10,
       seeds=(221, 222, 223), split='reader_check')
```

The sweep function screens the ten remaining practice candidates plus four Jam titles. It does not run automatically. Confirm their status in the registry first. Configure longer timeouts and default warm-up with configure_long_runs() before long evaluations. Restart the session before switching back to the quick configuration. Archive the old results before rerunning because filenames can be reused. The in-memory table is rebuilt on a fresh run. A permanent cross-version database has not been implemented.

## 8. Next work in priority order

### Milestone 1 — Establish trustworthy measurements

**First session.** Keep the six-game controls frozen. Review the ten development titles together with 2048. For the four earlier single-seed gains, verify the screenshots and repeat on matched seeds before using them in averages. For the six-game follow-up, check menu exit and progress against both arms of each trace. Add a post-opening input check to every runner. A zero with no accepted active inputs belongs in the failure column.

**Generalist comparison.** Start with a standalone policy that reads the brief, controls and screenshot. Hide title, ID and genre, disable sample solvers, and isolate the score reader from the policy. Compare it with idle and the diagnostic controls under the same timing and starts. Keep the named controls separate in reports. Use a new seed ledger beyond 207. Reserve unseen titles by mechanic and source before any tuning.

**Known limits.** Progress Knight's one-level difference needs longer observations. PuttLab needs completion-dialog handling to reach the next hole. Black Hole Square needs planning beyond the first puzzle. Neither automatic menu labels nor accepted inputs prove actual gameplay. Keep the 30- and 60-second budgets separate.

**Fix measurement gaps before promotion.** Save the first valid raw reading, the first increase and the time of the first accepted action after the shared opening. A missing initial reading can hide a later increase. The audit's first_ok_s can describe a menu action. Check post-opening receipts directly. Separate menu exit, death, restart and re-entry using reviewed frames. Record timeouts and observer errors separately.

**Exit condition.** For every reader admitted to a comparison, show an idle baseline, a successful active trajectory, matching visual evidence and a consistent normalization response. Publish coverage alongside means. Exclude unresolved titles from performance averages. Keep the title-specific test actions out of generalist inference.

### Milestone 2 — Test a detector that generalizes

- Keep the original, chromatic and motion-based masks as independent alternatives. Detect likely border attachment, then try an alternate mask. Avoid dropping gray or white sprites just because the Breakout experiment favored color.
- On simulated imagery, vary contrast, object scale, JPEG quality, camera motion, occlusion and distractors. Hold out entire palettes and layouts. Measure overlap with labeled objects, false positives, missed targets and track swaps near the screen edges.
- Recollect training tracks with the improved detector. Reject samples that cross a death, restart or unexplained position jump. Hold out independent games and seeds. Compare reactive, synthetic and adapted predictors using exactly the same detector and input budget.
- Extend testing to additional compatible ALE games and original simulated interception or avoidance tasks. Select games by their controls and licensing. A paddle rule is inappropriate for a shooter simply because both contain moving objects.

**Exit condition:** improvement persists on fresh seeds and at least one materially different task, without a large regression on low-motion or neutral-color scenes. Keep a rollback path to the previous controller.

### Milestone 3 — Extend and verify the experimental integration

1. Copy the private candidate into an experimental branch. Export an importable generalist-only policy with its dependencies and a lightweight mock backend for CPU tests. Verify that it cannot reach named sample solvers.
2. Start with an observation-only trial. Log the new controller's proposed action alongside the existing action without overriding it. Inspect where the two disagree and whether the alternate motion estimate is reliable.
3. Enable the alternate tracker only where the existing trajectory is unreliable and the brief indicates a compatible control task. Preserve current menu, refusal, stale-plan and turn-based guards.
4. Compare the same policy with a single feature changed. Measure actor time, controller time, full action age, skipped boundaries, sequence interruptions, invalid output, and score by game. The first integration should not simultaneously change prompts, model weights and scheduling.
5. Perform a short GPU smoke test when available. Check actual CUDA visibility, model readiness, action production, and degraded behavior if startup is slow. Confirm the submitted notebook can run offline and starts the server before its deadline.

### Milestone 4 — Improve behavior across genres

- **Latency:** estimate the distribution of action effect times and predict moving targets at the relevant horizon. Run a simple controller while the slower actor works. Defer nonessential coach work when actor latency rises. Do not add extra model calls without measuring contention.
- **Learning during a game:** maintain a short record of the objective, candidate player, controls, hazards, evidence for progress, failed experiments and best action sequence. Use brief tests to separate passive resource accumulation from action-caused reward.
- **Controller rollback:** store the last productive controller with a scene signature and evidence. Compare a new controller against it. Restore a prior one only when the scene is compatible and the new controller repeatedly fails. Reset tracker state on restoration.
- **Recovery:** distinguish turn-based waiting from failure. Log recovery triggers before enabling them. Wait at least two observations to assess the result of a restart command. Use the documented controls. Penalize false resets, repeated menu clicks and interruption of successful play.
- **Training data:** store aligned screenshot or feature, action, action receipt, next observation, elapsed time and verified outcome. Keep evaluator labels out of inference inputs. Split before fitting and retain poor trajectories as negative examples. Consider small policy distillation only after the traces are trustworthy.

### Milestone 5 — Decide whether to submit

Use repeated paired evaluations, per-game results and a clear failure audit. Favor gains that survive multiple games and seeds, with no increase in critical errors. If uncertainty remains large, collect more pairs. Once a candidate passes, verify the official inference path and the current submission limit. Record the public score and version immediately. Preserve competition slots for materially different candidates. Select final entries based on transfer evidence and different failure patterns.

## 9. Evidence and provenance

- [Official rules](https://www.kaggle.com/competitions/generalist-gaming-agent/rules) · [Staff clarification on reused code](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/763335) · [Unlicensed notebooks](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/768887). Keep original notices, record dependencies and confirm rights for prize eligibility. Do not assume that a publicly visible notebook grants all reuse rights.
- [Özer notebook](https://www.kaggle.com/code/ozertuu/gga-agent-0-429) · [B2 results](https://www.kaggle.com/code/goodpjw2008/gga-17-versions-no-clear-gain-lb-0-414) · [JAT demonstrations](https://huggingface.co/datasets/jat-project/jat-dataset). Audit the exact assets, weights and licenses used in any release.
- [Variance and harmful overrides](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/766295) · [Paired tests and restarts](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/769714) · [Controller rollback ideas](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/766900) · [Latency costs](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/763717). Forum observations are hypotheses until reproduced here.
- Earlier project notes: [forum review](GGA%20Forum%20Review.md), [V15r2 review](V15r2%20review.md), [V15 results](V15%20results.md), [V14 results](V14%20results.md), [V13 gameplay](V13%20gameplay%20report.md), [training roadmap](GGA%20Dataset%20and%20Training%20Roadmap.md), [game sources](GGA%20Game%20and%20Dataset%20Sources.md).
- Earlier code references: verify13.py, local13.py, trial13.py, ale13.py, gameplay_ab.py, compare_gameplay.py, check15r2.py, select15.py and ab16/summary.json. These are references, not instructions to run anything on the laptop.

## 10. Recovery appendix — private lab source

The following code blocks record the six cloud notebook cells, including the later tracker diagnostic. Copy each block into a separate Python cell in order only if recovering the Kaggle notebook. The first cell recreates output files in a fresh cloud working directory. Preserve previous experiment outputs first. This snapshot does not embed production weights, third-party game assets or credentials.

### Cell 1 — Training, inventory and browser trials

```python
# Apex Private Game Lab | CPU | version 1
# Inputs: Generalist Gaming Agent, teddybrown414/GGA Practice Pack,
# alexchilton/GGA Open Jam Games. The public samples have no host score reader.
# Read leaderboard.html and games.csv in Output. All normalizations are unofficial.
# Cell 1 trains interception, then trains a separate merge pattern for the browser.
# Browser runs are short probes with a 0.5s warm-up instead of the default 15s.
# No full Qwen inference. No competition submission. Never publish the sample frames.
from pathlib import Path
import json, sys, os, inspect
I=Path('/kaggle/input')
pack=next(I.rglob('gga_practice/install.py')).parents[1]
jam=next(I.rglob('games_extra.json'))
kit=next(I.rglob('gga/protocol.py')).parents[1]
sys.path.insert(0,str(pack))
# Apex CPU lab | one action every 200 ms. Training labels come only from our simulator.
import numpy as np, pandas as pd, time, json
from pathlib import Path
W=Path('/kaggle/working')
def reflect(x): return 1-abs(x%2-1)
def episodes(seed,n,curve=False):
    rng=np.random.default_rng(seed)
    x=rng.uniform(0,1,n)
    v=rng.uniform(-.085,.085,n)
    a=rng.uniform(-.002,.002,n) if curve else np.zeros(n)
    xy=np.array([reflect(x+t*v+t*t*a/2) for t in range(14)]).T
    # Quantize observations to screen pixels. The last column is the intercept.
    return np.round(xy*255)/255,rng.uniform(.1,.9,n)
tracks,_=episodes(108,12000)
def features(p,d):
    return np.array([p[-1],(p[-1]-p[-2])*d,(p[-1]-p[-3])*d/2,1.])
X=np.vstack([features(p[:3],d) for p in tracks for d in [1,2,3,4]])
y=np.array([p[2+d] for p in tracks for d in [1,2,3,4]])
# Learn free flight, then apply wall reflections separately.
mask=np.all((tracks[:,:7]>.03)&(tracks[:,:7]<.97),axis=1)
mask &= np.max(abs(np.diff(tracks[:,:7],n=2)),axis=1)<.009
take=mask.repeat(4)
coef=np.linalg.lstsq(X[take],y[take],rcond=None)[0]
np.savez_compressed(W/'training.npz',X=X[take],y=y[take])
(W/'intercept.json').write_text(json.dumps(coef.tolist()))
rows=[]
for group in ['straight','curved']:
 for seed in range(601,609):
    paths,starts=episodes(seed,100,group=='curved')
    for delay in [1,3]:
     for version in ['reactive','learned']:
        for j,(p,start) in enumerate(zip(paths,starts)):
            pos=start
            hits=[]
            latency=[]
            for t in range(2,14-delay):
                t0=time.perf_counter_ns()
                aim=p[t] if version=='reactive' else reflect(features(p[:t+1],delay)@coef)
                action=np.sign(aim-pos) if abs(aim-pos)>.035 else 0
                latency.append((time.perf_counter_ns()-t0)/1e6)
                hits.append(action==(np.sign(p[t+delay]-pos) if abs(p[t+delay]-pos)>.035 else 0))
                pos=np.clip(pos+.095*action,0,1)
            rows.append(dict(game=group,seed=seed,trial=j,delay_ms=delay*200,agent=version,catch=int(abs(pos-p[-1])<.085),action_accuracy=np.mean(hits),policy_ms=np.mean(latency)))
df=pd.DataFrame(rows)
df.to_csv(W/'synthetic_trials.csv',index=False)
board=df.groupby(['game','delay_ms','agent']).agg(catch_rate=('catch','mean'),accuracy=('action_accuracy','mean'),mean_ms=('policy_ms','mean'),trials=('catch','size'))
board.to_csv(W/'synthetic_leaderboard.csv')
print('training rows',take.sum(),coef)
print(board.round(4).to_string())
import shutil,subprocess as sp
from pathlib import Path
import pandas as pd,numpy as np
W=Path('/kaggle/working')
B=Path('/tmp/apex_browser')
os.environ.update(PLAYWRIGHT_BROWSERS_PATH=str(B),GGA_HEADLESS='1')
if not B.exists():
    shutil.copytree(kit/'kit/browsers',B)
    for f in B.rglob('*'):
        if f.name in ['chrome-headless-shell','chrome','ffmpeg','chrome_crashpad_handler']: f.chmod(0o755)
sp.run([sys.executable,'-m','pip','install','-q','--no-index','--find-links',str(kit/'kit/wheels'),'playwright==1.60.0'],check=True)
libs=Path('/tmp/apex_libs')
for deb in (kit/'kit/debs').glob('*.deb'):
    if deb.name.startswith(('libatk','libatspi','libxcomposite')):
        sp.run(['dpkg-deb','-x',str(deb),str(libs)],check=True)
os.environ['LD_LIBRARY_PATH']=str(libs/'usr/lib/x86_64-linux-gnu')+':'+os.getenv('LD_LIBRARY_PATH','')
import re
catalog=[]
seen=set()
for pool,file in [('sample',kit/'games.json'),('practice',pack/'games.json'),('jam',jam)]:
    for key,v in json.loads(file.read_text())['games'].items():
        norm=re.sub('[^a-z0-9]','',key.lower())
        flag='duplicate' if norm in seen else 'unscored' if pool=='sample' else 'quarantine' if key in ['pulsegrid','bounce_back','a_dark_room'] else 'trivial' if v.get('trivial') else 'candidate'
        seen.add(norm)
        catalog.append(dict(pool=pool,game=key,title=v.get('title'),genre=v.get('genre'),status=flag,scoring=str(v.get('scoring'))))
catalog=pd.DataFrame(catalog)
catalog.to_csv(W/'games.csv',index=False)
print(catalog.groupby(['pool','status']).size())
(W/'play.py').write_text(r'''import faulthandler
faulthandler.dump_traceback_later(90,exit=True)
import sys,os,json,time,random
from pathlib import Path
pack,kit,jam,pool,key,version,seed,seconds=sys.argv[1:]
sys.path.insert(0,pack)
if pool=='jam':
    sys.path[:0]=[kit,str(Path(jam).parents[2]/'tools')]
    os.chdir(kit)
    import extra_games
else:
    from gga_practice import install
    root=install()
    os.chdir(root)
from gga.game import Game,EpisodeEnded
from gga.protocol import Action
rng=random.Random(int(seed))
import gga.browser
gga.browser.LOAD_HOLD_S=.5
os.environ['GGA_SEED']=seed
g=Game(key)
g.initialize({'minutes':float(seconds)/60})
times=[]
pattern=os.getenv('PATTERN','0103')
steps=0
trace=[]
try:
    while steps<5*float(seconds):
        o=g.get_observation()
        if steps in (0,5,15,23):
            Path(f'/kaggle/working/{pool}_{key}_{version}_{seed}_{steps}.jpg').write_bytes(o.image)
        t=time.perf_counter()
        import re
        info=o.info
        ctrl=info.get("controls","").lower()
        desc=info.get("description","").lower()
        w,h=info['width'],info['height']
        arrow=['Down','Left','Up','Right']
        def click(x,y): return Action('click',dict(x=int(x*w),y=int(y*h)))
        if version=='idle': a=Action('skip')
        elif version.startswith('seq'):
            a=Action('press_key',dict(key='Arrow'+arrow[int(version[3:][steps%len(version[3:])])]))
        elif version=='random':
            a=Action('press_key',dict(key='Arrow'+rng.choice(arrow)))
        elif 'merge' in desc and 'tile' in desc:
            a=Action('press_key',dict(key='Arrow'+arrow[int(pattern[steps%len(pattern)])]))
        elif steps==0 and ('click' in ctrl or 'mouse' in ctrl):
            a=click(.5,.5)
        elif 'space' in ctrl and steps%5==0:
            a=Action('press_key',dict(key='Space'))
        elif 'arrow' in ctrl or 'wasd' in ctrl:
            k=(steps//3)%4
            a=Action('press_key',dict(key='Arrow'+arrow[k] if 'arrow' in ctrl else 'sawd'[k]))
        elif 'click' in ctrl or 'mouse' in ctrl:
            a=click(rng.uniform(.15,.85),rng.uniform(.15,.85))
        else:a=Action('press_key',dict(key='Enter'))
        times.append((time.perf_counter()-t)*1000)
        trace.append(dict(t=o.elapsed_s,tool=a.tool,params=a.params,receipt=str(getattr(o,'last_action',None))[:240],ms=times[-1]))
        steps+=1
        g.handle_tool(a.tool,a.params)
except EpisodeEnded: pass
finally:g.stop()
Path(f'/kaggle/working/{pool}_{key}_{version}_{seed}.json').write_text(json.dumps(trace))
print(json.dumps(dict(steps=steps,score=g.get_score() if pool!='sample' else None,raw=g.best_value if pool!='sample' else None,elapsed=trace[-1]['t'],p95_ms=sorted(times)[int(.95*len(times))])))''')
def play(pool,key,version='random',seed=1,seconds=8):
    result=sp.run([sys.executable,str(W/'play.py'),str(pack),str(kit),str(jam),pool,key,version,str(seed),str(seconds)],stdout=sp.PIPE,stderr=open('/tmp/bencherr','w'),text=True,timeout=seconds*7+75)
    if result.returncode: raise RuntimeError(Path("/tmp/bencherr").read_text()[-1450:]+result.stdout[-300:])
    return json.loads(result.stdout.strip().splitlines()[-1])
# Short, repeatable CPU screen. No game IDs, readers or engine state enter the policy.
# Raw scores are comparable only within a game, duration and harness configuration.
import importlib.util
print('ALE available:',bool(importlib.util.find_spec('ale_py')))
records=[]
def trial(pool,key,v,seed,seconds,split):
    row=dict(pool=pool,game=key,agent=v,seed=seed,seconds=seconds,split=split)
    try: row.update(play(pool,key,v,seed,seconds))
    except Exception as exc: row.update(error=str(exc)[-430:])
    records.append(row)
    print(row,flush=True)
    pd.DataFrame(records).to_csv(W/'browser_trials.csv',index=False)
# Search for a useful input pattern using training episodes only
for v in ['seq0123','seq0103','seq1030']:
    trial('practice','g2048',v,11,5,'train')
valid=[r for r in records if r.get('raw') is not None]
if valid:
    os.environ['PATTERN']=max(valid,key=lambda r:r['raw'])['agent'][3:]
    (W/'merge_pattern.json').write_text(json.dumps(dict(pattern=os.environ['PATTERN'],training_seed=11)))
for seed in [82,83]:
    for v in (['random','brief'] if seed==82 else ['brief','random']):
        trial('practice','g2048',v,seed,5,'validation')
for pool,key in [('jam','roads')]+[('sample',k) for k in catalog[catalog.pool=='sample'].game]:
    for v in ['random','brief']:
        trial(pool,key,v,82,5,'smoke')
```

### Cell 2 — Atari transfer

```python
# Transfer test. The predictions learned above see pixel tracks, never ALE RAM or rewards.
import cv2, time, pandas as pd, numpy as np
def paddle(img):
    mask=(img.max(axis=2)>90).astype('uint8')
    _,_,boxes,centres=cv2.connectedComponentsWithStats(mask)
    bats=[]; balls=[]
    for (x,y,w,h,area),(cx,cy) in zip(boxes[1:],centres[1:]):
        if y>img.shape[0]*.76 and y<img.shape[0]*.93 and 8<=w<=29 and 2<=h<=7: bats.append(cx)
        if .18*img.shape[0]<y<.91*img.shape[0] and 1<=w<=5 and 2<=h<=6: balls.append((cy,cx))
    return (np.mean(bats) if bats else None,max(balls)[1] if balls else None)
def test_ale(version,seed,delay,cap=900):
    import ale_py,gymnasium as gym
    gym.register_envs(ale_py)
    game=gym.make('ALE/Breakout-v5',frameskip=4,repeat_action_probability=.25)
    img,_=game.reset(seed=seed)
    actions=game.unwrapped.get_action_meanings()
    hist=[]; queue=[0]*delay; ms=[]; score=0; seen=0
    fire=True; serves=0; lives=game.unwrapped.ale.lives()
    try:
        for i in range(cap):
            start=time.perf_counter()
            bx,x=paddle(img)
            cmd='NOOP'
            if x is None: hist.clear()
            else: hist.append(x/img.shape[1])
            if fire:
                cmd='FIRE'; fire=False; serves+=1
            elif bx is not None and x is not None:
                seen+=1
                aim=x
                if version=='learned' and len(hist)>=3:
                    aim=reflect(features(hist,delay+1)@coef)*img.shape[1]
                if abs(aim-bx)>2: cmd='RIGHT' if aim>bx else 'LEFT'
            queue.append(actions.index(cmd))
            ms.append((time.perf_counter()-start)*1000)
            img,r,done,trunc,_=game.step(queue.pop(0))
            score+=r
            remaining=game.unwrapped.ale.lives()
            if remaining<lives:
                hist.clear();fire=True;queue=[0]*delay
            lives=remaining
            if done or trunc: break
    finally: game.close()
    return dict(agent=version,seed=seed,delay_steps=delay,points=score,steps=i+1,capped=not(done or trunc),tracking=seen/(i+1),serve_attempts=serves,p95_ms=np.percentile(ms,95))
ale_rows=[]
try:
    for seed in range(1201,1213):
        for delay in (0,2):
            for v in ('reactive','learned'):
                ale_rows.append(test_ale(v,seed,delay))
except Exception as error:
    print('Atari unavailable or incomplete:',repr(error))
if ale_rows:
    ale=pd.DataFrame(ale_rows)
    ale.to_csv(W/'breakout_trials.csv',index=False)
    print(ale.groupby(['delay_steps','agent']).agg(mean_points=('points','mean'),mean_steps=('steps','mean'),tracking=('tracking','mean'),runs=('seed','size')).round(3))
```

### Cell 3 — Leaderboard export

```python
# Private leaderboard. Compare only rows with the same game, settings and seeds.
# Different packs use different denominator conventions. Blank means unavailable.
from IPython.display import display,HTML
def report():
    frame=pd.DataFrame(records)
    for name in ['score','raw','steps','p95_ms','elapsed']:
        if name not in frame: frame[name]=np.nan
    frame['ok']=frame.steps.notna()
    tab=frame.groupby(['pool','game','split','seconds','agent']).agg(
        runs=('seed','size'),complete=('ok','sum'),points=('raw','mean'),normalized=('score','mean'),
        decisions=('steps','mean'),game_seconds=('elapsed','mean'),mean_p95_ms=('p95_ms','mean')).round(4).reset_index()
    tab.to_csv(W/'browser_leaderboard.csv',index=False)
    parts=['<h1>Apex private leaderboard</h1><p>Kaggle CPU · exploratory tests only · no full Qwen inference or sample solvers. Missing values are unmeasured. Do not compare these scores to Kaggle.</p>']
    parts+=['<h2>Browser games</h2><p>Short launch tests. Game seconds measure observation time, not survival. Latency excludes rendering. Normalization is provisional.</p>',tab.to_html(index=False,na_rep='—')]
    parts+=['<h2>Interception</h2><p>Simulated motion, controller-only time in ms. Accuracy means agreement with a future-position oracle.</p>',board.round(4).to_html()]
    if len(ale_rows):
        parts+=['<h2>Breakout</h2><p>Sticky actions. Steps are capped at 900. Each step covers four emulator frames.</p>',ale.groupby(['delay_steps','agent']).mean(numeric_only=True).drop(columns='seed').round(3).to_html()]
    parts+=['<h2>Game register</h2><p>Candidate means pending score-reader verification. The public samples have no official reader.</p>',catalog.drop(columns='scoring').to_html(index=False)]
    html='<meta charset="utf-8"><style>body{font:15px system-ui;max-width:1150px;margin:auto;color:#20314a}table{border-collapse:collapse;font-size:14px}th,td{border:1px solid #dee6eb;padding:7px}th{background:#e1f4ee}h2{color:#076557}</style>'+''.join(parts)
    (W/'leaderboard.html').write_text(html)
    display(tab)
    if 'error' in frame:display(frame[frame.error.notna()][['game','agent','error']])
report()
```

### Cell 4 — Standalone policy comparison

```python
# Reusable CPU runner for additional versions. Pass a standalone Agent class in an attached .py file.
# Keep the public solvers disabled and hide sample metadata from the policy.
import hashlib
runner_src=(W/'play.py').read_text()
extension="""        if version.startswith('custom_'):
            import dataclasses
            if steps==0:
                import importlib.util
                spec=importlib.util.spec_from_file_location('candidate',os.environ['APEX_MODULE'])
                mod=importlib.util.module_from_spec(spec)
                sys.modules['candidate']=mod
                spec.loader.exec_module(mod)
                agent=mod.Agent()
            from gga.protocol import tools
            hidden={k:v for k,v in info.items() if k not in ('game_id','title','genre')}
            obs=dataclasses.replace(o,info=hidden)
            a=agent.step(obs,tools(w,h))
        elif version=='idle':"""
if "version.startswith('custom_')" not in runner_src:
    assert "        if version=='idle':" in runner_src
    runner_src=runner_src.replace("        if version=='idle':",extension)
    (W/'play.py').write_text(runner_src)
os.environ['GGA_GENERALIST_ONLY']='1'
def paired(pool,key,versions,seconds=10,seeds=(221,222,223),split='transfer'):
    assert seconds>0 and len(versions)>=2
    assert key in set(catalog[(catalog.pool==pool)&(catalog.status.isin(['candidate','unscored']))].game)
    assert (pool,key)!=('practice','g2048') or split!='transfer'
    for i,seed in enumerate(seeds):
        for path in (versions[::-1] if i%2 else versions):
            if path in ['random','brief','idle']: label=path
            else:
                file=Path(path).resolve()
                os.environ['APEX_MODULE']=str(file)
                label='custom_'+hashlib.sha256(file.read_bytes()).hexdigest()[:10]
            trial(pool,key,label,seed,seconds,split)
    report()
# Long episodes need normal warm-up and a larger subprocess timeout.
def configure_long_runs():
    file=W/'play.py'
    file.write_text(file.read_text().replace('gga.browser.LOAD_HOLD_S=.5','# standard warm-up').replace('later(90,exit=True)','later(4800,exit=True)'))
# Optional sweep of the other ten practice games plus selected Jam titles.
# Call once per fresh notebook version, keeping these seeds out of training.
def sweep():
    for row in catalog[catalog.status=='candidate'].itertuples():
        if row.game in ['g2048','roads']: continue
        if row.pool=='practice' or row.game in ['pulse','road_frogger','star_crasher','gravity_golf']:
            paired(row.pool,row.game,['idle','brief'],seconds=6,seeds=(203,),split='reader_check')
print('Ready for paired tests. See games.csv for the candidate list.')
```

### Cell 5 — Training from gameplay

```python
# Learn from our own visual trajectories. Never fit to the evaluation seeds above.
# Compare adapted, synthetic-only and reactive agents on a separate cohort.
if len(ale_rows)==48:
    import gymnasium as gym
    def collect(seed):
        env=gym.make('ALE/Breakout-v5',frameskip=4,repeat_action_probability=.25)
        image,_=env.reset(seed=seed)
        labels=env.unwrapped.get_action_meanings()
        life=env.unwrapped.ale.lives()
        fire=True
        tracks=[]; sample=[]
        try:
            for tick in range(800):
                bx,x=paddle(image)
                if x is None: tracks=[]
                else:
                    tracks.append(x/image.shape[1])
                    if len(tracks)>=6:
                        for d in (1,3):
                            sample.append([seed,d,*features(tracks[:-d],d),tracks[-1]])
                key='FIRE' if fire else ('NOOP' if x is None or bx is None or abs(x-bx)<=2 else 'RIGHT' if x>bx else 'LEFT')
                image,r,over,trunc,_=env.step(labels.index(key))
                left=env.unwrapped.ale.lives()
                fire=left<life
                if fire:tracks=[]
                life=left
                if over or trunc:break
        finally: env.close()
        return sample
    samples=np.asarray([r for seed in range(3001,3009) for r in collect(seed)])
    if len(samples)>100:
        np.savez_compressed(W/'breakout_training.npz',rows=samples)
        baseline=coef.copy()
        obs=samples[:,2:-1]; target=samples[:,-1]
        fitted=np.linalg.solve(obs.T@obs+.1*np.eye(4),obs.T@target+.1*baseline)
        (W/'intercept_adapted.json').write_text(json.dumps(fitted.tolist()))
        print('Screen-derived examples:',len(samples),'weights:',fitted)
        final=[]
        try:
            for seed in range(4001,4021):
                for name,weights in [('reactive',baseline),('learned',baseline),('adapted',fitted)]:
                    coef=weights
                    row=test_ale('reactive' if name=='reactive' else 'learned',seed,2)
                    row['agent']=name
                    final.append(row)
        finally:coef=baseline
        final=pd.DataFrame(final)
        final.to_csv(W/'adaptation_test.csv',index=False)
        pairs=final.pivot(index='seed',columns='agent',values='points')
        print('20 new seeds, two-step delay, points')
        print(pairs.mean().round(3))
        for key in ['learned','adapted']:
            delta=(pairs[key]-pairs.reactive).values
            ci=np.quantile(np.random.default_rng(735).choice(delta,(5000,len(delta))).mean(axis=1),[.025,.975])
            print(key,'wins/ties/losses',sum(delta>0),sum(delta==0),sum(delta<0),'95% paired interval',ci)
        with (W/'leaderboard.html').open('a') as f:
            f.write('<h2>Breakout adaptation, fresh seeds</h2>'+pairs.describe().round(3).to_html())
    else: print('Insufficient tracked ball positions for adaptation:',len(samples))
```

### Cell 6 — Color-filter diagnostic

```python
# Tracking ablation. Ignore gray borders that connect to a colored paddle.
# Fix controller perception only. No extra training on validation frames.
def paddle(img):
    mask=(cv2.absdiff(img[:,:,0],img[:,:,1])>28).astype('uint8')
    _,_,boxes,centres=cv2.connectedComponentsWithStats(mask)
    bats=[]; balls=[]
    for (x,y,w,h,area),(cx,cy) in zip(boxes[1:],centres[1:]):
        if y>img.shape[0]*.76 and y<img.shape[0]*.93 and 8<=w<=29 and 2<=h<=7: bats.append(cx)
        if .18*img.shape[0]<y<.91*img.shape[0] and 1<=w<=5 and 2<=h<=6: balls.append((cy,cx))
    return (np.mean(bats) if bats else None,max(balls)[1] if balls else None)
if len(ale_rows)==48:
    compare=[]
    for seed in range(4001,4021):
        for version in ['reactive','learned']:
            compare.append(test_ale(version,seed,2))
    ab=pd.DataFrame(compare)
    ab.to_csv(W/'tracking_ablation.csv',index=False)
    print(ab.groupby('agent')[['points','steps','tracking','capped','p95_ms']].mean())
    if (W/'adaptation_test.csv').exists():
        old=pd.read_csv(W/'adaptation_test.csv')
        for name in ['reactive','learned']:
            gain=ab[ab.agent==name].set_index('seed').points-old[old.agent==name].set_index('seed').points
            print(name,'mean gain vs old tracker',gain.mean(),'wins/ties/losses',sum(gain>0),sum(gain==0),sum(gain<0))
    with (W/'leaderboard.html').open('a') as f:
        f.write('<h2>Tracking ablation (same 20 seeds)</h2>'+ab.groupby('agent').mean(numeric_only=True).round(3).to_html())
```
