# GGA model experiments

## December 16, 2026: camera-pan lesson

Live private Kaggle GPU, 12 matched synthetic scene pairs across three palettes/shapes and four directions. In each pair the screen camera moved opposite to the player's world movement. Compared a plain landmark question with the same question plus a short worked example on subtracting landmark motion; arm order was counterbalanced.

| Arm | Correct | Median model call |
|---|---:|---:|
| Plain question | 9/12 | 184.9 ms |
| Worked example | 9/12 | 144.1 ms |

No accuracy gain. Timing on 24 calls is descriptive, not an established speed gain. This is a vision-only probe, not gameplay, training, or a leaderboard result. No v3 change. Raw results in the private Kaggle draft: gga_landmark_teaching_r1.json. Next: benchmark camera movement on actual scrolling frames; align a short action-labeled development clip, and measure gameplay progress only on held-out games with a matched time budget.


## December 16, 12:32 Dhaka: why official public play is unscored

The live private Chrome draft was still running. All four prior coached runs again verified score=None. The public kit explicitly documents that score readers are withheld and ships an empty READERS registry; missing scores are expected, not an agent score of zero or an autosave failure. Do not try to recreate private instrumentation. For local iteration, use blinded review and predefined screen-visible milestones: time to first visible progress, correct inputs, completion visible on screen, and an idle/reference replay under the same budget. Keep those proxy scores distinct from Kaggle's official metric. No model change or submission.

## December 16, 13:02 Dhaka: Off Line visible progress

Captured four fresh 12-second public-game replays, order idle/model/model/idle. Every run accepted the same initial Space action; idle thereafter only waited. Model ran unchanged. Same visible starting layout, but no explicit seed control. Capture approximately every two seconds, not resampled or treated as exact time.

- Both idle launches reached the game-over menu at t=10.0 seconds, reading Score and Highscore 46.
- Model run 1 reached a sampled visible score of 41 at 8.0 seconds, then showed a new run at score 6 at 10.4. Its exact first-life final score is unobserved.
- Model run 2 remained active at 10.2 seconds and displayed 58, above both idle controls. Best observed window, not final score.
- Model calls: 21 and 20 decisions, 1 and 0 rejected; controls 59 waits/start decisions, none rejected. No claim of a consistent win, genuine transfer, or leaderboard score.

Reviewed the 24-frame montage saved to Windows Downloads as blind_frames.png. Private Kaggle output folder gga_offline_replay_r1 contains the 211,512-byte montage and 32,694-byte action trace. No change to v3. Next use initial-life-only, closely synchronized captures and at least one independent public game; count resets separately and keep same-budget idle-vs-model comparisons.
## December 16, 13:32 Dhaka: MiniGrid expert data pilot

Chrome's existing Kaggle editor reported "Kernel died unexpectedly." No new game test ran; did not refresh or restart it without a known fix. The previous Off Line montage was already saved.

Generated 18 local development-only shortest-path demonstrations across MiniGrid FourRooms, LavaGapS7, and DistShift1 (six seeds each). 230 aligned action transitions with 112x112 RGB partial observations, public mission, action, reward, termination and truncation. All 18 completed with positive reward; all matched-budget turn-only controls completed zero. Each saved episode replayed byte-for-byte with the same seed/actions and passed the frame/action count and terminal-boundary checks. The teacher knows the grid to produce labels; saved model inputs include no grid state. None of this measures model performance or transfer. No model training, publication, or competition notebook change.

Files: Downloads\GGA-Apex-validation\external-games\minigrid-expert-pilot-r1\manifest.json and 18 compressed episode files. Next pair a pixels-only learner with this development set; keep an independently authored navigation game untouched for final transfer, and do not treat the expert teacher as the competition agent.
## December 16, 14:02 Dhaka: pixels-only imitation pilot

Trained two small CPU policies on 230 expert moves from the previous 18 trajectories. Only downsampled RGB reached the policy; no game ID, position, grid data, mission text, reward, or expert labels at inference. One arm used only current pixels; the other added a difference from the prior frame. Tested 24 development episodes on unseen seed numbers across the three same game types, with equal 64-action budgets per policy. Unseen seeds do not guarantee distinct layouts, especially in fixed-map DistShift1; no whole-game transfer claim.

| Completion by game | Current frame | Frame difference | Always forward | Random |
|---|---:|---:|---:|---:|
| FourRooms | 1/8 | 0/8 | 0/8 | 0/8 |
| LavaGapS7 | 4/8 | 3/8 | 0/8 | 0/8 |
| DistShift1 | 8/8 | 8/8 | 0/8 | 0/8 |
| Total | 13/24 | 11/24 | 0/24 | 0/24 |

On 326 expert-path test moves, held-out action match was 90.2% with current frame and 89.6% with frame difference, versus 79.4% majority action. Offline accuracy sharply overstates rollout reliability. Keep current-frame model as a local comparison only. Next: collect recovery corrections from new development-only states with no test-seed reuse and compare against an equally sized fresh expert-only arm, then use genuinely new layouts/tasks before promotion.

Windows raw results: Downloads\GGA-Apex-validation\external-games\minigrid-expert-pilot-r1\imitation_pilot_r1.json. The Kaggle editor still reports "Kernel died unexpectedly." No restart, upload or competition notebook changes.
## December 16, 14:32 Dhaka: recovery labels versus more expert examples

Compared three equally evaluated pixels-only policies on 36 fresh development episodes (12 seeds per familiar game type, 64 actions). Original used the 230 demonstrations. Two retrains added exactly 99 distinct labeled screens each, matched by game: 80 FourRooms, 19 LavaGapS7, zero DistShift1 (no new matched screen pairs). Compared labels from states where the original policy disagreed with the teacher to labels from fresh clean expert paths. Collection seeds and test seeds were disjoint; the original weights were reproduced exactly. No unseen game or competition notebook used.

| Arm | FourRooms | LavaGapS7 | DistShift1 | Total |
|---|---:|---:|---:|---:|
| Original | 0/12 | 4/12 | 12/12 | 16/36 |
| Recovery corrections | 0/12 | 3/12 | 12/12 | 15/36 |
| More clean expert labels | 0/12 | 6/12 | 12/12 | 18/36 |

Only three paired outcomes changed overall. More expert labels added two wins; corrections lost one. The corrections were turn-heavy (91/99 turn actions, 8 forward) versus the extra expert arm (23 turns, 76 forward). This tests these two batches, not the general usefulness of recovery training; action-class imbalance is a competing explanation. No model promotion. Further comparisons should match both action class and game, record episode diversity, and use independent changed layouts; FourRooms remains unsolved on these seeds. Raw Windows result: Downloads\GGA-Apex-validation\external-games\minigrid-expert-pilot-r1\recovery_vs_expert_r2.json.
## December 16, 15:02 Dhaka: frozen policies on independent games

Built a separate pixel simulator for 12 seeded two-wall mazes and 12 pressure-plate gate puzzles. Compared original, clean-expert retrain, recovery retrain, random and always-forward, with 64 actions and no retries. The held-out games use a new renderer and layouts; the pressure plate adds a new rule. The local pilot can only receive 112x112 RGB, not game rules as text. Frozen weight hashes were unchanged before and after evaluation. No training on either task family. A state-aware reference verified that all 24 cases are solvable within budget; only the evaluator has this state.

All three learned policies finished 0/24, as did both simple controls. On the 12 gate puzzles, plate activation was 2 original, 0 clean-expert, 5 recovery, 3 random, 2 forward and 12 reference; activation is not a solve. This shows failure to transfer under combined changes, not whether changed artwork, new layouts, lack of rule input, or the new gate mechanic was decisive. This is the small Windows pilot, not v3 or a Kaggle result.

Keep this suite frozen as a diagnostic, not training data. Next isolate appearance changes from rule changes in a separate development suite, and require a rules-aware agent for the mechanic comparison rather than assuming a pixels-only clone can infer the rule. Raw results and frozen test protocol are in Downloads\GGA-Apex-validation\external-games\minigrid-expert-pilot-r1: independent_transfer_r1.json and independent_transfer_protocol_r1.json.
## December 16, 15:32 Dhaka: appearance-only transfer diagnostic

Held mechanics, level seeds and action budget fixed. Compared untouched MiniGrid rendering, an exact cyclic RGB channel rotation, the same rotation reversed before policy input, and a moderate brightness transform. Used 36 development episodes per condition (12 unseen seeds per familiar task), two frozen local policies and a 64-move budget.

| Local policy | Untouched | Colors rotated | Rotation reversed | Brightness |
|---|---:|---:|---:|---:|
| Original pixel pilot | 18/36 | 1/36 | 18/36 | 18/36 |
| Extra expert labels | 18/36 | 1/36 | 18/36 | 19/36 |

All 72 inverse-color action traces exactly matched the untouched controls. Changing colors alone was enough to break these pilots; this does not establish whether the Kaggle agent is equally sensitive or whether the new gate rule was learned. No Kaggle change. Raw 288 rollouts: art_only_diagnostic_r1.json in the Windows minigrid-expert-pilot-r1 folder. Rules-aware test procedure saved separately as public_rules_protocol_r1.json: identical starting screens with different public rules, compare accurate, withheld and shuffled rules using an actor that also accepts text.

Next: compare augmentation during training against the same number of clean examples; remap entire episodes coherently, retain symbol identities, include unseen transforms and preserve clean performance. Treat the independent transfer suite as frozen; do not tune directly on it.
## December 16, 16:02 Dhaka: equal-budget palette training test

Both little RGB-only policies received 920 labeled examples from the same 18 development demonstrations and the same optimizer. The comparison arm repeated the clean examples, and the varied-palette arm assigned four consistent appearances per episode. Evaluated each arm on the same 24 fresh seed numbers for each of four conditions, within 64 actions. These are familiar MiniGrid tasks, including fixed-map DistShift1, not independent game transfer.

| Test condition | Equally sized clean training | Palette training |
|---|---:|---:|
| Original appearance | 14/24 | 10/24 |
| Color rotation seen during training | 0/24 | 11/24 |
| New cross-channel mix | 1/24 | 10/24 |
| New gamma and channel change | 0/24 | 0/24 |

Missed the predefined clean-view guard (at most two lost solves). Most robustness gains came from DistShift1; no general improvement established. 192 rollouts saved in palette_augmentation_r1.json and protocol palette_aug_protocol_r1.json in the local MiniGrid pilot. Kaggle still reported a dead kernel in Chrome. No promotion. Next distinguish photometric changes that keep original UI/HUD readable from extreme channel remaps, and test a mostly clean mix with matched examples on fresh cases.
## December 16, 16:32 Dhaka: mostly-clean palette follow-up

Compared 920 labels per arm: unchanged data repeated four times versus three original views plus one episode-coherent mild color/brightness transform. Also evaluated the prior strongly augmented policy on the same fresh seeds. Three familiar MiniGrid tasks, 24 episodes per condition per arm, 64-action budget.

| Appearance | Clean | Mostly clean | Prior strong |
|---|---:|---:|---:|
| Original | 14/24 | 13/24 | 10/24 |
| Unseen color mix | 2/24 | 0/24 | 10/24 |
| Unseen gamma | 0/24 | 0/24 | 0/24 |
| Unseen warm/low contrast | 13/24 | 13/24 | 12/24 |

Mostly-clean passed the original-art guard but did not improve robustness. Strong augmentation again traded clean performance for a gain dominated by fixed-map DistShift1. No more tiny palette sweeps until a competition-model vision check is possible. Raw: mostly_clean_palette_r2.json, 288 runs. The Kaggle editor still says "Kernel died unexpectedly" and "Failed to save draft"; no restart/refresh or saved-version change. Standard local model cache/runner checks did not find a ready image-plus-text actor; no download attempted.
## December 16, 16:54 Dhaka: Player-1 paired smoke
- Two native browser tasks ran in Google Chrome on Windows using loopback HTTP and a sparse checkout of Player-1 commit be3ee399bb351d5a1b05ed8ad6af1dd727f57ff9 at Downloads\GGA-Apex-validation\external-games\player1-source-audit. The temporary server was stopped afterward. No Python Gym/Playwright install or external data.
- 2D Aiming: one vision-guided manual click, one hit, zero misses, primary score 1.10. 2D Platforming: direct Right input changed displayed distance from 0 to 5 px. No full run or score improvement verified for the platformer. No model or v3 inference was involved.
- In the platformer, the HUD confirmed baseline seed 42 and independent appearance-only, control-only, and combined switches with camera and scene unchanged. The stock control variant changes response parameters such as movement and jump strength, **not key bindings**. UI shortcut seed samples differed between single and combined runs; this verifies controls are separable but is not a matched comparison.
- Next matched test: preselect one appearance and one control-response seed, reuse the exact pair across the four conditions, and replay each with matched initial state/action windows. If testing a key remap, add an explicit local adapter and update the public control text; never call the stock control seed a remap. Keep seed and score diagnostics outside the model's crop; supply only the game pixels and public controls. Report initial correct action plus time and a separate continuous-clock result; no v3 edit or submission.

## December 16, 17:02 Dhaka: Rules-aware gate fixture
- Added public_rules_gate_r1.py and the frozen example frames plus manifest in Downloads\GGA-Apex-validation\external-games\minigrid-expert-pilot-r1. Verified all 12 distinct PNG hashes locally. The same starting pixels occur under two opposite public rule cards (diamond or triangle opens the exit); layouts vary plate positions and routes. The actor callback receives PNG bytes and public text only, then emits a single arrow action. Internal coordinates, seed, and state stay on the evaluator side.
- Verified 72 scripted baseline episodes: correct-rule reference 24/24 solved with the correct first plate, opposite-rule reference 0/24 solved and 0/24 first-correct, always-diamond reference 12/24 on both metrics. Separately verified recovery after the wrong plate in all 12 layouts. These are harness controls, **not learned behavior or v3 results**.
- Keep these cases out of training. The action budget is 64 decisions; callback latency is logged, but this evaluator pauses between actions. Real-time gameplay needs a separate gate. No GPU restart, notebook edit, or submission.

## December 16, 17:32 Dhaka slot: Matched platformer smoke
- Verified 16 scripted, short runs in Windows Chrome: two distinct scene seeds (41, 73), four matched conditions (base, appearance only, movement/jump response only, both), two repeats each. In both layouts the unchanged-control pairs had identical action dynamics despite different initial PNGs; the response-only pairs had identical initial PNGs but different dynamics. Starting position, layout and camera were held fixed within each group. All repeat traces and initial/final image hashes matched. The fixed run+jump sequence covered 178.72 px under default response and 186.75 px under the changed response in both layouts. Captures were 1138 x 640. These are controls validating the test, not any model result.
- Fixture: Downloads\GGA-Apex-validation\external-games\player1-source-audit\player1\gym\matched_platform_local_r1.html, pinned upstream be3ee399bb351d5a1b05ed8ad6af1dd727f57ff9. Chrome displayed all 16 results; optional JSON export did not complete after the local download approval was dismissed. No alternative export attempted. Local port 8767 closed after testing.
- Use canvas-only images plus public rules, no evaluator state in inference. Apply the same time budgets and scene/appearance/response seeds to v3 and any candidate; additionally test with continuous browser time and compare first reward, score, action validity and latency. No Kaggle run, model promotion or submission.

## December 16, 20:40 Dhaka: Approved private v3 restart
- Sajid authorized one private free-quota GPU session. Copied saved version 3 in Windows Chrome; source unchanged. The copy had Private checked, RTX Pro 6000 using the standard 30-hour quota (UI displayed 14:06/30), Internet off, and all seven existing sources. Started Run All exactly once. The copy moved from Starting to Running and passed route setup checks. Model readiness was not yet confirmed at this checkpoint.
- A bounded rules/vision evaluation command was entered once in the same live session. The Windows public_rules_gate_v3_adapter_r1.py path was verified against reference controls before use. It evaluates the v3 foreground actor with the same starting pixels, 3 seeds, crossed rule wording, no coach, and 36 decisions per episode. Do not claim scores until completed trials are inspected. No competition submission or paid purchase.

## December 16, 20:46 Dhaka: Private Kaggle rules test finished
- The one authorized private RTX Pro 6000 run booted copied v3 and reported model ready/gateway startup at 330 seconds. The original v3 and original draft were not edited. No official scoring or submission, no paid credit. After the benchmark, the private fork showed Session stopped.
- All 18 episodes completed, 6 per rules condition, 36 decisions each, with no time-budget abort. Every arm solved 0/6 and first correct plate was 0/6. No arm reached any plate; **not clean evidence about rule comprehension or eyesight** because no decision resulted in a legal executed arrow move under this adapter.
- Correct: 187 rejected / 29 skips; inverted: 192 rejected / 24 skips; no rule: 203 rejected / 13 skips. Total 582 rejected and 66 skips over 648 decisions. Median of episode p50 decision times about 250 ms in each arm (includes v3 pacing). Console diagnostics on a static snapshot showed model ready, mode act; one raw ArrowDown tap and a rejected mixed click/wait/multiple-tap program in a separate probe. This establishes an adapter/policy integration problem to isolate, not the cause of every rejection. The 18-episode output was observed in the Kaggle console; the notebook output filesystem was not downloaded.
- Next: on Windows validate the benchmark action adapter against the exact v3 compiler and recorded commands (normalized names and legitimate sequences, no bypass of actual input refusals). Separate rejected commands, unsupported keys, waits, and executed arrow movement; require a real accepted-movement smoke before using zero scores to infer gameplay. Do not launch a second GPU session without approval.

## December 16, 20:53 Dhaka: Exact key-name mismatch fixed
- Invalidates the preceding rules-gate model result. An exact saved-v3 compiler replay reproduced the defect: tool actions send ArrowRight/ArrowDown, whereas the grid benchmark expected Right/Down. The first adapter's scripted test accidentally used the benchmark's short labels and therefore did not detect this mismatch. The old 0/18 is not a valid gameplay score. The initial GPU run is already stopped and was not repeated.
- The new gate input adapter maps canonical arrow names at the evaluator boundary, supports explicit time-limited keyboard sequences, separates skips/rejections/unsupported keys/blocked moves/actual moves, and rejects malformed actions. Tested exact unchanged v3 compiler with nine malformed cases and 72 scripted layout/control cases; preflight matched all 12 frozen PNG hashes. The long mixed command recovered its seven spaced arrow presses across decision windows, without treating clicks as motion.
- The corrected 18-episode driver accepted 290 arrow inputs with exact compiler and scripted reference, then the actual v3 actor/compiler pipeline driven by a **scripted fake backend** made 254 genuine grid moves, with reference solves 6/6 correct rules, 0/6 inverted, 3/6 fixed-marker no rules and no actor errors. Both are offline positive/negative harness controls, not live model strength.
- Laptop paths: Downloads\GGA-Apex-validation\external-games\minigrid-expert-pilot-r1\public_rules_gate_input_r2.py, public_rules_gate_v3_driver_r2.py, package_public_rules_gate_r2.py, and kaggle_rules_gate_r2_payload.py. Portable payload starts no model on import; its explicit entry requires a ready model and refuses an existing result. Original notebook unchanged and no submission.

### Mouse/HUD synthetic teaching data (Dec 16, 22:02 Dhaka)

Built 192 reproducible, pre-action screen-to-click examples across 12 local episodes. HUD badge chooses a target among three candidate shapes; same-frame scripted teacher 192/192, wrong shape and idle 0/192, deliberately stale click 0/180. Original procedural development data only. Score is rendered but not OCR-tested; movement timing and model performance not measured. No Kaggle lesson, weight change, submission or quota use. Use an independent unseen visual/mechanical family for any promotion decision.

### v3 click-coordinate bridge (Dec 16, 22:32 Dhaka)

Replayed 192 scripted teaching labels in original, wide and offset-crop coordinate frames against the exact saved-v3 parser/compiler. Standard commands hit 576/576; bare bracket commands hit 0/576 in v3 and 576/576 using the isolated strict parser candidate. Correctly normalized clicks landed within one pixel of their expected centers. Feeding full-screen coordinates into the crop-relative compiler hit only 39/192 cropped targets versus 192/192 with correct crop coordinates. The wrong coordinate convention is a deliberately injected test error, not proof the model makes it. Bare bracket replay does not establish coverage for prefixed coach output. No screenshots inferred, no candidate shipped, and no Kaggle compute started. Details: mouse-hud-dev-r1/click_bridge_r2.json. Next live A/B should count parse errors separately from accepted-but-wrong target clicks and compare on matched full/cropped views.

### v3 auto-crop can remove a dim HUD (Dec 16, 23:02 Dhaka)

Exact saved-v3 crop finder, crop state and actor view tested on 144 original screenshots (6 layouts x 3 resolutions x lossless/JPEG quality 82 x 4 arms). Separated dim score text was fully removed in 36/36; matched bright score was kept in 36/36. Clean border and sparse decorative-noise controls cropped all 36/36 each; they had no text. The crop detector downsamples and treats pixels at or below an 18-level difference from the estimated border background as background, so the 15-level score never expanded the initial crop. In three additional temporal sequences the dim badge was omitted, then a bright frame expanded the crop and a later identical dim badge stayed inside it. This establishes a reproduced preprocessing failure on a synthetic fixture, not its rate in official games or any increase in gameplay score. Preserve v3; next confirm with screenshot classes containing real low-contrast interface elements and compare candidate retention, area/latency and held-out score. Artifacts: mouse-hud-dev-r1/hud_crop_audit_r1.json plus four source/actor images. No model inference or Kaggle changes.

### Off Line public practice replay crop check (Dec 16, 23:32 Dhaka)

Applied exact saved-v3 crop logic to 24 archived 192x192 gameplay tiles (four episodes) cut out of Downloads\blind_frames.png. On separate cold inputs, 18/24 cropped; no visible score or instruction pixels were clipped in 30 annotated regions. Replaying saved frames in order per episode, 0/24 cropped and zero regions clipped. This is one public game at montage resolution, not raw runtime frames or a claim about other games. The dim-HUD failure remains reproduced on the synthetic cases only. Raw boxes, ROI counts and montage SHA-256: mouse-hud-dev-r1/offline_montage_crop_r1.json. No Kaggle change or GPU use. Keep v3 cropping unless an isolated candidate earns its keep on real or independently authored footage.

### Isolated crop expansion candidate (Dec 17, 00:02 Dhaka)

Tested fixed low-contrast cluster-based expansion, not a v3 change, on 180 newly generated screens across three resolutions, offset HUDs, PNG and JPEG quality 70/88. Kept 21/36 dim icons fully versus 0/36 with v3, but both retained 0/36 dim text labels. There were no crop expansions on 108 patterned-border, grain and clean negatives. Candidate icon arm increased median source area by 4.33 percentage points; local added processing p95 up to 9.7 ms, not GPU latency. Rejected for the stated text/HUD objective. Do not tune on this small suite or ship. Code and JSON under mouse-hud-dev-r1/retention_candidate_r1. No model inference, quota or notebook change.

### Atari Pong screen-only reference (Dec 17, 00:32 Dhaka)

Used installed ALE/Pong-v5 (ALE 0.12.1), RGB pixel observations only, 4 native frames per action and at most 1,600 decisions, with the same start/serve actions in all arms. At the usual 25% sticky-action setting, the simple paddle tracker scored 18 points and conceded 27 over six distinct action/frame traces; anticipated wall bounces also scored 18 but conceded 35. Idle scored 0 and conceded 126 over six resets, all reproducing the same idle trajectory and ending at 764 decisions. Neither tracker won a full match; the six active episodes in each arm reached the cap. Without sticky input, changing reset seeds did not yield distinct traces, so do not count those as independent tests. Repeated the first anticipatory sticky episode and matched its full observation/action hash and scores. Use basic tracking as a development reference, not as generalist logic, expert training data, a held-out title, or a competitive result. No visuals/ROM exported, no training, no GPU, no notebook change. See external-games/pong-reference-r1/pong_screen_reference_r1.json and script. Reserve an entirely different game and rendering family for transfer before any training.

### Frozen two-game local transfer protocol (Dec 17, 01:02 Dhaka)

Reserved ALE Freeway and the whole MiniGrid KeyCorridor family from project training/tuning for separate local diagnostic evaluation. Both public families may have appeared in foundation pretraining; Freeway had earlier random smoke data. Protocol and controls at external-games/transfer-gate-r1, with a SHA-256 in the result locking planned seed lists, normal RGB inputs, one real-time-style timing contrast (simulated queue, not actual wall-clock) and one turn-based rules task. Installed environments passed 18 control runs. Freeway idle 0 and always-up 8 crossings within 640 decisions (first at 43); each arm has one unique trace despite six seed values. Do not use idle alone as a bar or treat repeated runs as independent. KeyCorridor turn-only 0/6, with six distinct partial RGB starts at 112x112; a true reference and learned scores are pending. These are public diagnostics, not the competition holdout. No GPU, training, new downloads or notebook changes.

### KeyCorridor reachability reference (Dec 17, 01:32 Dhaka)

On the six frozen KeyCorridor layouts, a privileged evaluator-only shortest-path search solved 6/6 in 12-23 actual environment actions, using key pickup, door unlock and target pickup in that order. The same search with door toggles disabled found 0/6 reachable targets; turn-only control previously solved 0/6. The frozen protocol hash matched the prior control preflight. Saved event steps and one frame/action hash each, not layouts, trajectories, actions or frames. Solver uses full state, only verifies the task is reachable and turns correct; it is not approximate gameplay performance or data for the model. No GPU, training, or Kaggle changes. Next material model check is the corrected v3 screen-and-public-rules run, still awaiting explicit approval for one more private free session.

## Dec 17, 2026: Pong RGB observation age
Ran the same screen-only anticipation policy across six matched seeds with 0, 1, 3, or 6 ticks of observation delay; a tick is 4 emulator frames. Legal action dispatch was immediate in every arm. Points for/against: 18/35, 11/94, 2/126, 0/126. Zero rejected commands over 30,439 dispatches. The zero-delay arm matched the archived scores and steps for each seed; one delayed replay matched exactly. Losses may terminate an episode early, so this is not a per-step comparison.
This is a scripted development control, not a live model result. Add observation age at dispatch to the private evaluator before drawing conclusions about vision or training; separate stale frames, invalid commands, and model no-moves. No GPU run, submission, or notebook edit.
Raw data and script: Downloads/GGA-Apex-validation/external-games/pong-reference-r1/pong_observation_delay_r1.json and .py.
