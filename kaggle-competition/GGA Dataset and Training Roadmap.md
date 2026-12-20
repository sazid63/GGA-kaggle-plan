# Kaggle Generalist Gaming Agent: dataset and training roadmap

**Owner:** Sajid Hossain • **Updated:** December 16, 2026 (Dhaka)  
**Goal:** Compete for first prize by building an agent that can read the screen, work out the controls, and play an unfamiliar game on its first run. First place is the target, not a forecast. **Baseline:** the recoverable private v3 notebook; do not replace it without measured results.

## 1. Competition scope

Kaggle distributes four public practice games and the evaluation harness. The other 28 of 32 games are not distributed. Practice games are examples, not a complete specification of the hidden games. For transfer tests, give the agent rendered pixels, the public objective and controls, elapsed/remaining time, legal tools and permitted action receipts. Keep internal simulator state, filenames, game IDs used for routing, oracle action labels and future frames out of the agent inputs.

| Official practice game | Skill to teach and measure |
|---|---|
| Asteroid Capitalist | Start from the menu; aim, fire and maneuver together; judge threats and progress from the screen. |
| Blarglike: Ascend. Detonate. Bloom. | Read a grid and plan steps around battery usage; collect useful resources and track completed moves. |
| Cavebots | Interpret build controls, manage resources and power, construct defenses, and check visible outcomes. |
| Off Line | Start and recover from failure, follow the green track, and steer from short, timely visual feedback. |

Use game-specific lesson notes and existing scripts only as public-game coaching, development teachers or comparator policies. Keep the generalist evaluation path script-free, with the same rules and compute in both arms. Short uncoached and coached runs did execute all four public games, but the local scorer returned no reliable value. This is **not** evidence of mastery or a score of zero. Diagnose and validate a trusted score channel or clearly label a separately audited visible progress metric.

## 2. Dataset inventory and acquisition

| Source | Status | Use |
|---|---|---|
| [Official Kaggle competition data](https://www.kaggle.com/competitions/generalist-gaming-agent/data) | Four playable games attached to the private notebook. | First curriculum and official harness compatibility tests. |
| [Farama ALE](https://ale.farama.org/) and [MiniGrid](https://minigrid.farama.org/) | **49 verified Windows environments:** 33 Atari titles and 16 MiniGrid task variants. Each ran and generated a small frame/action/reward smoke trace: 1,162 frames and 1,113 action transitions in total. The manifest's 42 development-smoke and 7 heldout-smoke labels are only starter buckets, not a locked final transfer split. | Simulated visual control and planning. Existing random-action traces test interfaces and supply negative examples; they are not expert demonstrations. |
| [Farama Minari](https://minari.farama.org/datasets/atari/asteroids/expert-v0/) | Per-game offline expert data; first source to sample. | Download approved development titles only; test one small slice before expanding. |
| [Hugging Face JAT](https://huggingface.co/datasets/jat-project/jat-dataset) | Metadata confirms 57 Atari configs; no full download. Quick preview requests failed. | Alternate expert source; use small verified shards where available. Do not count mirrored Atari data as new games. |
| [Google Research DQN Replay](https://github.com/google-research/batch_rl) | Public logged transitions for 60 Atari games; not locally downloaded. | Broader offline behavior coverage if smaller sources are insufficient. Do not pull the full archive by default. |
| [OpenAI Procgen](https://github.com/openai/procgen) | Source saved; 16 procedural games, not runtime-verified here. | Add after a compatibility smoke check; useful for new layouts and motion. |
| [Zenodo MineRL](https://zenodo.org/records/12659939) | Optional human Minecraft video/action archive; not downloaded. | First-person camera and mouse-control coverage, not another set of Atari examples. |
| [UW–Madison Open Game Data](https://opengamedata.fielddaylab.wisc.edu/) | Optional event logs, not aligned vision demonstrations. | Investigate decisions only; not a substitute for frame/action data. |

On this PC the current data lives in **Downloads → GGA-Apex-validation → external-games**. The **windows-playable-manifest.json** file records verified IDs, controls, resolutions and trace paths. **smoke-trajectories** contains the small paired recordings. Before using anything for competition training, confirm the current [competition rules](https://www.kaggle.com/competitions/generalist-gaming-agent/rules), source/asset licenses, and approval for any publication, use of a gated source, or spend. Log source URL/version, file hash and rights. Do not import ROMs or redistribute raw footage from unofficial sources.

### Verified environments

The following lists are generated from the Windows run manifest, not an assumed upstream catalog. Preserve exact IDs for reproducibility. These are 49 environments, not 49 unique commercial games. Unverified sources are excluded from this total.

#### Atari / ALE (33)

- `ALE/Enduro-v5`
- `ALE/RoadRunner-v5`
- `ALE/Amidar-v5`
- `ALE/BankHeist-v5`
- `ALE/Frostbite-v5`
- `ALE/MsPacman-v5`
- `ALE/Venture-v5`
- `ALE/BattleZone-v5`
- `ALE/Kangaroo-v5`
- `ALE/MontezumaRevenge-v5`
- `ALE/Pitfall-v5`
- `ALE/PrivateEye-v5`
- `ALE/Qbert-v5`
- `ALE/Assault-v5`
- `ALE/Asteroids-v5`
- `ALE/BeamRider-v5`
- `ALE/DemonAttack-v5`
- `ALE/Galaxian-v5`
- `ALE/SpaceInvaders-v5`
- `ALE/StarGunner-v5`
- `ALE/Breakout-v5`
- `ALE/Boxing-v5`
- `ALE/Centipede-v5`
- `ALE/Freeway-v5`
- `ALE/Pong-v5`
- `ALE/Riverraid-v5`
- `ALE/Seaquest-v5`
- `ALE/Skiing-v5`
- `ALE/Atlantis-v5`
- `ALE/FishingDerby-v5`
- `ALE/Hero-v5`
- `ALE/Krull-v5`
- `ALE/Tutankham-v5`

#### MiniGrid (16)

- `MiniGrid-BlockedUnlockPickup-v0`
- `MiniGrid-LavaCrossingS9N2-v0`
- `MiniGrid-DistShift1-v0`
- `MiniGrid-DoorKey-8x8-v0`
- `MiniGrid-Dynamic-Obstacles-8x8-v0`
- `MiniGrid-Fetch-8x8-N3-v0`
- `MiniGrid-FourRooms-v0`
- `MiniGrid-GoToDoor-8x8-v0`
- `MiniGrid-GoToObject-8x8-N2-v0`
- `MiniGrid-KeyCorridorS4R3-v0`
- `MiniGrid-LavaGapS7-v0`
- `MiniGrid-LockedRoom-v0`
- `MiniGrid-MemoryS13-v0`
- `MiniGrid-MultiRoom-N4-S5-v0`
- `MiniGrid-PutNear-8x8-N3-v0`
- `MiniGrid-RedBlueDoors-8x8-v0`

## 3. Where the model stands

- **Recoverable v3:** Qwen Flash-Next vision actor via SGLang on the private RTX Pro 6000 session. A slower coach can run in the background. Review the saved notebook's actual brand/version IDs and loader before choosing an adapter recipe. The measured active actor pacing setting was 0.25 s; 200 ms is the internal stress-test target, not a guarantee about every official decision deadline.
- **Static vision:** 12/12 exact small-HUD reads, 12/12 menu choices, 12/12 target coordinates within one pixel on fresh generated fixtures. The actual parser recovered only 8/12 click actions because four outputs included brackets. Treat perception accuracy and executable action accuracy as separate metrics.
- **Motion:** Separate frames initially got 7/12 with 283 ms median. In a new, paired 16-scene comparison, raw separate frames scored **9/16 at 279 ms median** and labeled before/after panels scored **13/16 at 173 ms median**. Promising on synthetic frames, not validated gameplay or proof of transferable vision.
- **Blanket downscaling rejected:** A 576-pixel cap improved a simple synthetic probe but not closed-loop gameplay. Across 16 private trials the small-text score fell 19 to 14 and invalid actions rose 2 to 7. Keep original resolution for the baseline.
- **Official status:** A December 16 public leaderboard check showed 0.588 at the top, and the configured account showed no submissions. That is a dated comparison, not a live target value or our score. Nothing was submitted; no production model weights were trained in these experiments.

## 4. First milestone: play the four official games reliably

Fix the evaluation harness before touching weights. Start a fresh game, log timestamped observations and executed actions, stop cleanly, then read the official score. Record initialization, score-reader failures and missing values separately. Confirm a known successful run yields a valid reading; preserve the official scoring code. Track concrete progress while diagnosing: first productive action and target tracking in Asteroid Capitalist; wasted steps, resource pickups and floor reached in Blarglike; useful digs/builds, idle time and survival in Cavebots; path departures, survival and recovery in Off Line.

Run idle, frozen v3, v3 generalist-only and the candidate under matched conditions. Start with short smoke tests; advance to one full ten-minute trial per game, then three matched trials per game for finalists. Pair seeds where supported. A four-game full pass costs 40 minutes of game time per policy, before startup. Do not compare a short run with a full run. **Gate:** valid terminal readings on all four, no crashes or stuck menus, and independently verified progress on each. Keep game-specific coaching in a separate diagnostic arm; never feed it into the zero-shot test.

## 5. Make vision the first upgrade

1. **Preserve detail.** Keep a full-resolution reference frame. Compare a compact whole scene plus native-resolution crops for small text, controller, nearby objects or cursor against v3. Preserve coordinate transforms across every crop and resize. Do not use the rejected global 576 px cap.
2. **Read motion and identify what we control.** Buffer the last 2–4 timestamped images and executed inputs. Test labeled before/after panels only when temporal evidence is useful. Estimate direction, velocity and confidence; distinguish motion of the camera, player and other objects. Keep the coach's high-detail images untouched when testing the actor.
3. **Check what an input actually did.** Predict a visible effect from a small allowed action, then check the next frame. When expectations fail repeatedly, release held inputs, refresh the scene and reconsider the control mapping rather than repeating the same action.
4. **Fix the output boundary.** Test a strictly bounded single-action syntax for bracketed clicks such as CLICK [x, y]. Canonicalize only if the entire answer is an unambiguous supported action. Validate coordinates, allowed keys, durations and frame age. Reject multiple commands in this path, malformed input or extra fields. Verify the complete path from model response to the intended pixel.
5. **Measure visual skills separately.** Score HUD transcription, exact button identification, target hit rate and motion accuracy before measuring gameplay. Include tiny sprites, occlusion, scrolling, new palettes and low-contrast HUD text; test both synthetic labels and blind annotated real screenshots. Preliminary target: recover all 12 original click cases with zero false accepts on a negative corpus; aim for at least 90% motion accuracy on 200 fresh balanced clips while preserving HUD accuracy. These are proposed gates, not achieved results. Carry diagnostics into gameplay tests instead of promoting on visual answers alone.

## 6. Data splits and trajectories

Freeze the split before training. Start with **29 training, 10 development and 10 blind environments** as a proposed allocation; enumerate immutable title IDs and seeds in a private split manifest before running it. Reserve the seven Atari holdout-smoke titles as starting candidates plus three structurally different MiniGrid tasks, and ensure the blind group includes a full mechanic family. The old smoke labels alone do not define the final split. Keep alternate versions, mirrors and near-duplicate data for each title on the same side. Verify rights and source provenance by provider and underlying assets. If anyone tunes on blind feedback, retire that split into development and replace it before making transfer claims.

Add independently authored environments for mouse control, menu affordances and text-heavy interfaces because Atari and MiniGrid do not cover them well. Train on successful demonstrations, ordinary recovery trajectories, stochastic action outcomes and explicit no-op cases; keep data balanced across mechanics so one long title cannot dominate. Preserve episode boundaries, per-frame/action timestamps, applied inputs and duration, rewards or progress, and a clean versioned mapping to Kaggle actions. A model observing frames must not receive state, future outcomes, teacher labels or game IDs from the offline dataset as runtime inputs. Use data hashes and deduplication across all providers.

## 7. Training ladder

| Stage | Experiment | Advance only when |
|---|---|---|
| A. No weight changes | Fix official score collection and command parsing; isolate motion panels and adaptive crops | Four-game baseline is reproducible; valid input rate and end-to-end timing pass |
| B. Visual learning | Train small frozen-encoder feature heads on an initial 10k–50k authorized transitions for motion, controllable-object localization and action effects | Fresh visual probes improve without slowing real play |
| C. Imitation | Learn a compact policy or adapter from successful, game-balanced demonstrations; include recovery and action duration | Beats idle, random and a simple reactive policy on development games and is competitive against v3 |
| D. Memory | Add a small recurrent controller or bounded state over visual features, objective, previous input and observed effect; reset between games | Improves delayed objectives and navigation without harming faster games |
| E. In-episode adaptation | Use short reversible control probes, observations and permitted receipts to learn control mappings and update strategy without persistent weight changes | First-attempt progress improves at 30 seconds, 2 minutes and 10 minutes on unseen titles |
| F. Release candidate | Freeze one candidate, run blind games without tuning and reproduce the package offline | Gains survive blind tests, startup/runtime constraints and independent replay |

Start with short sequences and a small pilot batch of 8–16, mixed precision where supported and three training seeds for promising variants. Set a small storage and GPU-time budget before acquisition; stop on unstable loss, data errors, regressions or budget. Inspect 50–100 human-readable trajectories for frame/action alignment before scaling. Prefer a small head or compact sidecar over full fine-tuning. Evaluate a LoRA/QLoRA experiment only after checking that the actual checkpoint, processor and quantized SGLang serving path can load or merge it correctly offline. No final-system dependency on a paid API.

The Windows laptop's RTX 4050 has 6 GB VRAM: use it for smoke rollouts, instrumentation, split/dedup, small heads and data checks, not full fine-tuning of the current serving model. Keep Kaggle training separate from the already-loaded model session using only authorized free quota. Pilot with one short job at a time, checkpoint it, and do not duplicate GPU jobs. If runtime incompatibility or data rights block model updates, keep working on architecture-independent parsing, crops, visual probes and timed held-out tests rather than buying compute or replacing v3 prematurely.

## 8. Runtime and first-place decision

Use a fast controller for movement and a slower optional planner for objectives, menus and recovery. Have the fast path use the newest frame and the planner return observations or short-horizon advice asynchronously. Drop stale plans when the scene changes. Release held inputs on timeouts or errors and fall back to an allowed safe action or skip. Benchmark capture-to-execution p50/p95/p99, action age, repeated actions, parse/refusal rate, missed windows, cold start and peak memory. Treat 200 ms as a v3 stress-test target and verify actual harness settings separately.

Compare on equal elapsed game time, using matched seeds, identical GPU settings, one changed component at a time, and frozen v3 as the control. For official games use official scoring. For external games, pre-register idle/reference anchors and report both raw metrics and normalized per-game scores; show first progress, sustained play, weakest game family and paired uncertainty. Start with a development screen, then freeze and run the blind split once. As a proposed promotion bar, require improvement across multiple mechanic families, no material worst-quartile drop, no added illegal/stale actions, and a repeatable positive median paired improvement; with small samples report the uncertainty and seek another independent block before replacing v3.

Before any approved submission, check the current rules, time and GPU limits, offline inputs, packaging/version selection, credentials leakage and fallback. Perform a cold start and independent full rerun; keep v3 and the last tested checkpoint as rollbacks. Track the public score as an external benchmark, not a training objective for the hidden games. A saved notebook, local score or better synthetic vision result is not a leaderboard score. Ask for authorization before submitting or publishing.

**Operating rhythm:** On each half-hour wake, check the live Chrome session and previous artifacts, then do the next useful non-overlapping experiment. Update the log only with evidenced changes. Never reload a productive draft; avoid paid compute, duplicate jobs and public release without permission.

## Immediate priorities

1. **Recover useful scores from the four real practice games.** Confirm the harness returns a trusted score or record the visible progress metrics and accepted moves. Compare idle, v3, isolated coaching and a public-game teacher on matched budgets.
2. **Fix click formatting in an isolated candidate.** Test strict whole-line acceptance of a single unambiguously valid bracketed coordinate pair; reject extra actions, invalid numbers, out-of-range coordinates and trailing text. Verify the compiler actually sends the intended tool at the intended pixel.
3. **Validate motion panels on real screens.** Test with fresh images and full-resolution HUD/click guards; enable them only for an observation that actually needs temporal comparison. Compare fixed-time play, not just answer accuracy.
4. **Lock the dataset split before teaching.** Use development-only demonstrations, quarantine a set of whole titles and mechanic families, then record named v3 baselines before training. Use the .npz smoke traces to test input/output wiring, not imitation.
5. **Build one small candidate, then one meaningful comparison.** Do not launch duplicate jobs or buy compute. Leave the signed-in Chrome draft running; keep v3 separately recoverable. The existing half-hour notebook task should favor next reproducible progress, not repeat unchanged checks or experiments.

## Run record template

For every experiment save: candidate/base version and checksums; data source and immutable split; intended hypothesis; exact seeds and elapsed-time budget; GPU/backend settings; p50/p95/p99 capture-to-action timing; score/progress per game; rejected and stale actions; raw trace location; decision to advance, revise or reject; and who authorized any publication or external submission.
