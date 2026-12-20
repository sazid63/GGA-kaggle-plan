# GGA Game and Dataset Sources

**Checked:** December 16, 2026 • **Purpose:** find playable games and data sources for a screen-first agent that can handle unfamiliar games.

**First picks:** PyGame Learning Environment for reaction/steering, Crafter for resource planning, Gymnasium Car Racing for track following, and MiniWoB++ for small visual targets. For recorded demonstrations, start with one Minari title or a small Atari-HEAD slice.

**Status key:** Public access does not establish that something was installed, downloaded, or cleared for a prize competition. The 33 Atari and 16 MiniGrid environments were already verified on Windows. The restricted sources below are reference only.

## Playable games and benchmarks

| Source | Status | What it adds |
|---|---|---|
| [Kaggle GGA public kit](https://www.kaggle.com/competitions/generalist-gaming-agent/data) | Already attached | Four official examples and the harness. The 28 undistributed games are not a data source. |
| [Arcade Learning Environment](https://ale.farama.org/) | 33 verified on Windows | Pixel-based timing, steering, tracking and action effects. Check game and recording rights separately. |
| [MiniGrid](https://minigrid.farama.org/) | 16 verified on Windows | Navigation, memory and planning. Use RGB and normal mission text rather than symbolic grid state. |
| [Procgen](https://github.com/openai/procgen) | Source saved; runtime unverified | 16 procedural titles. Reserve whole titles or mechanic families, not only seeds. |
| [PyGame Learning Environment](https://pygame-learning-environment.readthedocs.io/en/latest/user/games.html) | Public; quick pilot | Small pixel games such as Pixelcopter and Flappy Bird. Good for reaction and steering. Check third-party assets. |
| [Crafter](https://github.com/danijar/crafter) | Public; quick pilot | 2D survival, crafting, inventory and longer objectives. MIT code. |
| [Gymnasium Car Racing](https://gymnasium.farama.org/environments/box2d/car_racing/) | Public; quick pilot | Top-down RGB track following and steering. Box2D setup required. |
| [MiniWoB++](https://miniwob.farama.org/) | Public; supplementary | Browser UI exercises for small text, clicking and dragging. Use screenshots rather than DOM for vision tests. |
| [GVGAI](https://github.com/GAIGResearch/GVGAI) | Public; adapter needed | Java framework with varied 2D game descriptions and levels. Add a pixel/input wrapper instead of passing symbolic state. |
| [LMGame-Bench / GamingAgent](https://github.com/lmgame-org/GamingAgent) | Public MIT code; check assets | Interactive visual games and an agent harness. Check each game's dependencies, assets and modes. |
| [Tribes](https://github.com/GAIGResearch/Tribes) | Public; game/asset review | Turn-based Polytopia-inspired research environment. Helps fill strategy and resource-management gaps without giving the policy engine state. |
| [HighwayEnv](https://github.com/Farama-Foundation/HighwayEnv) | Public; Windows best effort | Driving and racetrack scenarios that can render RGB. Keep simulator telemetry out of the policy. |
| [MiniWorld](https://github.com/Farama-Foundation/Miniworld) | Public; OpenGL setup | First-person rendered navigation, changed view angles and scene geometry. |
| [MiniHack](https://minihack.readthedocs.io/en/latest/) | Public; adapter needed | Dungeons, inventory and long-horizon exploration. Choose a rendered or terminal-vision setup. |
| [Craftax](https://craftaxenv.github.io/) | Public; optional | JAX benchmark combining survival and dungeon mechanics. Use pixel observations; not wholly independent of Crafter. |
| [OpenSpiel](https://github.com/google-deepmind/open_spiel) | Public; supplementary | Board/card and strategic planning environments. Not primarily pixel-first; a visual front end is needed to test sight. |
| [DeepMind Lab](https://github.com/google-deepmind/lab) | Public; heavier setup | 3D rendered navigation and memory tasks. Review engine and asset terms. |
| [VideoGameBench practice games](https://vgbench.com/practice-games.html) | Practice only; check per title | Close methodological fit for raw-screen control. Do not assume proprietary titles in the full benchmark are freely supplied or licensed. |

## Recorded gameplay and demonstration datasets

| Source | Status | What it adds |
|---|---|---|
| [Farama Minari Atari expert](https://minari.farama.org/datasets/atari/asteroids/expert-v0/) | Public; bounded pilot | Select one training title and verify screen, actions and rewards align before pulling more. |
| [Atari-HEAD on Zenodo](https://zenodo.org/records/3451402) | Public files; verify terms | 20 Atari titles with human frames, inputs, rewards and gaze. Useful for attention and target localization; not a real-time latency benchmark. |
| [Atari Grand Challenge](https://github.com/yobibyte/atarigrandchallenge) | Public; verify archive | Human Atari replays for action diversity and recovery. Check timing and benchmark-title overlap. |
| [Google DQN Replay](https://github.com/google-research/batch_rl) | Public bucket; large | Observations, actions and rewards from 60 Atari titles. Sample a single development shard; not all transitions are expert behavior. |
| [DeepMind RL Unplugged](https://github.com/google-deepmind/deepmind-research/tree/master/rl_unplugged) | Public; large | Offline Atari with stacked frames. Treat overlapping DQN replay as a format alternative, not independent data. |
| [Hugging Face JAT](https://huggingface.co/datasets/jat-project/jat-dataset) | 57 Atari configurations verified; no bulk download | Action-labeled 84×84 grayscale trajectories; insufficient for color and fine HUD. Preview requests failed in our check. |
| [Atari expert Parquet repack](https://huggingface.co/datasets/blanchon/atari_parquet) | Public card; small pilot only | Per-frame repack of Minari experts. Confirm action mapping and provenance; do not count duplicated trajectories twice. |
| [Zenodo MineRL](https://zenodo.org/records/12659939) | Public archive; optional | Human Minecraft video plus actions for first-person navigation. Individual archives can be large. |
| [OpenAI Minecraft VPT contractor data](https://github.com/openai/Video-Pre-Training#contractor-data) | Public index; rights check | Contractor videos with keyboard and mouse JSONL. The release does not grant underlying Minecraft IP rights. |
| [MiniWoB++ demonstrations](https://miniwob.farama.org/content/demonstrations/) | Supplementary logs | Human browser interaction JSON. Useful for action structure; don't assume matching screenshots are bundled. |
| [UW–Madison Open Game Data](https://opengamedata.fielddaylab.wisc.edu/) | Supplementary event logs | Learning-game events and sessions. Useful for studying player decisions, not as a screen/action corpus. |

## Reference only until licensing or access is cleared

| Source | Status | What it adds |
|---|---|---|
| [GameWorld browser games](https://github.com/gameworld-project/GameWorld-Games) | License hold; 34 browser snapshots | Strong visual variety and a local harness, but game repository forbids commercial/profit-making uses. Do not use for a prize entry without clearance. No game-state API in model inputs. |
| [GameWorld agent trajectories](https://huggingface.co/datasets/yyyang/gameworld-benchmark-trajectories/tree/main) | License hold; large | Linked model rollouts, not human demonstrations. Review the nonstandard terms and source game rights before considering any download. |
| [GameDojo benchmark](https://github.com/THUSI-Lab/GameDojo) | License hold; research-only code | 20 game environments and real-time/paused comparison. Useful methodological reference; not cleared for prize work. |
| [GameDojo trajectory viewer](https://huggingface.co/datasets/THUSI-Lab/GameDojo/viewer/default/train) | License hold; linked data | Public format preview for the same GameDojo project. Verify dataset and per-game terms independently; not an additional game collection. |
| [OriginLab Game Recordings v4](https://huggingface.co/datasets/originlab/game-recordings-v4) | Access/license review | Publisher reports 19 licensed titles and synchronized game video and inputs. Confirm access, dataset terms, title rights and size first. |

## Intake checklist

- Verify the current Kaggle rules and the source, data, recording and asset terms before use. Do not use sources on license hold for prize work without clearance.
- For playable environments, verify start, RGB frame, one accepted action and a trustworthy score. Keep game IDs and internal state on the evaluator side.
- For data, validate a small sample for aligned screen/action data and episode boundaries. Record title, source version, checksum, license, action mapping and size.
- Deduplicate by game and source trajectory, and reserve whole game titles/mechanic families before tuning.
- This is a link catalog. No new game runtime or dataset was downloaded during this search.


## December 16 follow-up: datasets and teaching resources

| Source | Status | What it adds |
|---|---|---|
| [Procgen expert trajectories on Hugging Face](https://huggingface.co/datasets/EpicPinkPenguin/procgen) | Apache-2.0 on card; viewer verified; roughly 755 GB in total | Trained-agent trajectories across 16 separate game configs. Viewer confirms 64x64 RGB, action, reward, terminated and truncated fields. Start with a bounded sample from one development title; reserve entire titles and don't use 64px images to test fine HUD reading. |
| [Pong Rainbow replay on Hugging Face](https://huggingface.co/datasets/p-doom/atari-pong-dataset) | CC0-1.0 on card; verify game rights and overlap | Card reports 10M frames and actions during training, not uniformly expert. Useful for motion and recovery; don't reserve Pong for final transfer if using it here. |
| [Flappy Bird frames, inputs and rewards](https://huggingface.co/datasets/Karajan42/dreamer4-flappybird) | MIT on card; asset rights and serialized tensors need review | About 14.8 GB according to the Hub. Use one bounded, safely decoded shard and confirm frame/action offsets; no bulk download or unrestricted deserialization. |
| [Generals.io replay moves](https://huggingface.co/datasets/strakammm/generals_io_replays) | Apache-2.0 on card; original replay rights need review | Turn-stamped moves and map data, not screenshots. Useful for strategy lesson design; use rendered observations only for any vision evaluation. |
| [ObayData synchronized gameplay](https://huggingface.co/datasets/obaydata/world-model-gameplay-recording) | CC BY-NC 4.0, proprietary games; reference only | High-resolution screen and synchronized keyboard, mouse or controller logs. Do not use for the prize entry without clearance. |
| [Behavioral Cloning tutorial](https://imitation.readthedocs.io/en/latest/algorithms/bc.html) | Teaching reference, not data | Learn from aligned observation/action pairs; evaluate feedback and recovery on new games rather than assuming offline accuracy transfers. |
| [DAgger tutorial](https://imitation.readthedocs.io/en/latest/algorithms/dagger.html) | Teaching reference, not data | Collect corrections where the agent actually gets stuck, instead of sampling only clean expert paths. Collect on allowed development games; no expert hints in final evaluation. |

**Next data pilot:** inspect a short Procgen development clip for chronological continuity and frame/action alignment, then test whether a small behavior-cloning warm start improves first meaningful progress on an untouched title. Verify rules and rights before training; data itself has not been downloaded.


## December 16 follow-up: preview and rules

- [Procgen BigFish, 32-row preview](https://datasets-server.huggingface.co/rows?dataset=EpicPinkPenguin%2Fprocgen&config=bigfish&split=train&offset=0&length=32): Chrome returned consecutive rows 0–31, 64x64 RGB fields, 13 distinct action IDs and no truncated fields. No reward or episode boundary occurred in this slice. Consecutive indexes do not prove temporal/action alignment. No images, shards or episodes saved; don't train on this slice yet.
- [Official Kaggle rules, External Data and Tools](https://www.kaggle.com/competitions/generalist-gaming-agent/rules): verify equal public no-cost access or the host's reasonableness standard, plus source and asset rights. The winning submission and source code are subject to MIT requirements, with a stated exception for incompatible input data or pretrained models; this does not clear third-party noncommercial rights.
- [Farama Stable-Retro](https://github.com/Farama-Foundation/stable-retro): MIT toolkit for generating screen/action traces from compatible classic games, not a freely licensed ROM bundle. The explicitly included Airstriker example is noncommercial. Use only separately verified, permission-compatible titles, and keep emulator memory out of the agent's inputs. Windows runtime not tested.

## December 16 follow-up: episode boundary and curriculum

- [Procgen BigFish rows 32–131](https://datasets-server.huggingface.co/rows?dataset=EpicPinkPenguin%2Fprocgen&config=bigfish&split=train&offset=32&length=100): verified the consecutive preview has a reward of +1 at row 75 and a truncation at row 85. Do not make transition pairs across row 85 to 86. Joined with the previous 0–31 preview these are candidate first-episode rows 0–85, but actual pixel/action temporal alignment still requires a visual cross-check. No image shards downloaded.
- [DeepMind pycolab](https://github.com/google-deepmind/pycolab): Apache-2.0 gridworld engine with example games and a scrolling/partial-observation example. Useful for generating independent camera-motion and occlusion cases with known actions. Supply rendered pixels to the policy; keep symbolic board data and reward annotations on the evaluator side. Windows runtime not tested.
## December 16 follow-up: local demonstration data

- [MiniGrid project](https://minigrid.farama.org/): generated 18 development-only expert demonstrations on Windows (FourRooms, LavaGapS7, DistShift1; 230 transitions). See the adjacent model experiment log for file locations and alignment checks. This is generated gameplay, not the previous random smoke set or a downloaded expert corpus.
## December 16 follow-up: language-grounded demonstrations

- [Original BabyAI project](https://github.com/mila-iqia/babyai) (BSD-3-Clause code): an expert bot and demonstration workflow for language-conditioned gridworld tasks. The shipped historic demos were not generated for pixels. Prefer generating new RGB/action trajectories in the current MiniGrid implementation, with public mission text; hold whole instruction/task families out. No archived demos or serialized data downloaded.
## December 16 follow-up: procedurally changed rules

- [XLand-MiniGrid](https://github.com/dunnolab/xland-minigrid): Apache-2.0 framework with procedurally combined rule sets, layouts and goals, useful for separating rule changes from visual changes. Its [linked Hugging Face rule-set files](https://huggingface.co/datasets/Howuhh/xland_minigrid/tree/main) are not aligned expert video. Verify dataset terms independently, or generate development rules from the framework if compatible; use rendered pixels plus normal public rules, not internal rule tensors. No archive downloaded and Windows runtime not tested.
## December 16 follow-up: appearance training method

- [Reinforcement Learning with Augmented Data (RAD), authors' repository](https://github.com/MishaLaskin/rad): methodological reference for testing task-preserving visual transforms. Not a gameplay dataset or evidence that all transforms preserve performance. Use separate clean-view gates and held-out appearances for the competition.
## December 16 follow-up: browser games and raw controls

- [Player-1-Gym environment and action reference](https://github.com/TencentARC/Player-1/blob/main/docs/GYM.md): 16 seedable synthetic 2D/3D environments. Strong development candidates: base_2d_aim (pointer localization and clicking), base_2d_platform (keyboard movement and jump timing), base_2d_drive_lane_collect (rapid steering), and base_2d_ui_crafting (HUD and inventory). Its stepped screenshot API freezes between actions, so a separate real-time check is required. [MIT code license](https://github.com/TencentARC/Player-1/blob/main/LICENSE); [external engines and art terms](https://github.com/TencentARC/Player-1/blob/main/docs/SOURCES.md) apply separately. Public source is mirrored on GitHub; no hosted Tencent service or account is required for local evaluation. Do not use bundled optional packs until their notices are checked. Environment IDs verified in the official documentation; Windows runtime not yet verified.
- [Player-1-Data on Hugging Face](https://huggingface.co/datasets/yyyang/Player-1-Data): the publisher reports 6,044 trajectories and 295,207 screenshot/action turns. [Source terms](https://huggingface.co/datasets/yyyang/Player-1-Data/blob/main/SOURCES.md) apply by recording and game; MIT for the Gym code does not cover this release. The card documents that the video and action clocks may differ: use the frame index and declared action clock. Reference or a small rights-cleared sample only; no download, training, or bulk import. Published rationale and agent-generated annotations are not expert truth.
- GameWorld and GameDojo are already listed above and remain on license hold for competition use; do not count them again.

Development test design: cross one held-out visual treatment with one altered control mapping for fixed seeds. Report first correct action, score, completion, invalid actions and time separately. Keep a color-dependent control so a grayscale shortcut cannot pass. Game IDs, seed, internal coordinates and score-state fields belong to the evaluator, not the policy; policy input is pixels and the same public instructions a player receives.

**Pinned Windows smoke:** Two previously unlisted environments now verified in Chrome from commit [be3ee39](https://github.com/TencentARC/Player-1/tree/be3ee399bb351d5a1b05ed8ad6af1dd727f57ff9): 2D Aiming and 2D Platforming. The two-game sparse checkout and shared renderer use approximately 1.7 MB of working-tree files. The applied Kenney packs (shooting-gallery, crosshair, particles, and platform) include CC0 notices; Three.js includes an MIT notice. No corpus, external engine, or game service was used. The other 14 are documentation leads only. The separate 49-game Atari/MiniGrid manifest is unchanged.

## December 16 follow-up: BigFish action alignment verified on one preview episode

- [Hugging Face BigFish rows 0–85](https://datasets-server.huggingface.co/rows?dataset=EpicPinkPenguin%2Fprocgen&config=bigfish&split=train&offset=0&length=86): verified one contiguous preview episode, 86 RGB 64x64 JPEG images (about 143 KB altogether), one +1 reward at row 75 and truncation at row 85. There are 85 within-episode frame transitions; never join 85 to the next episode. [Dataset card](https://huggingface.co/datasets/EpicPinkPenguin/procgen) describes the action as chosen for the current observation. [Pinned Procgen source](https://github.com/openai/procgen/blob/37b521dbb530f0734fd82f72d921f5e0e715c0d1/procgen/src/basic-abstract-game.cpp) confirms the direction mapping; actions 9–14 are neutral for movement in this game.
- The Windows audit tracked the visible green player over all 86 images. On 40 later transitions inside this same episode, a movement fit using the action at row t to predict motion from image t to t+1 gave mean axis error 0.434 pixels versus 0.902–0.925 for the four one/two-row shifts. That supports the card's frame/action indexing on this sample, not every title or the exact reward timestamp. No training, full shard download, external service, or Kaggle change.
- Raw audit JSON, per-frame hashes, code and montage saved at Downloads\GGA-Apex-validation\external-games\bigfish-preview-r1. Engineering follow-up: verify on a second complete episode before behavior-cloning; use a source-level holdout by whole title, not adjacent rows. [Procgen asset notices](https://github.com/openai/procgen/blob/37b521dbb530f0734fd82f72d921f5e0e715c0d1/ASSET_LICENSES.md) include CC0 and attribution-required water art, so carry required source credits and verify full prize-use rights before training.

### BigFish cross-episode check

- [Following complete BigFish preview, rows 86–175](https://datasets-server.huggingface.co/rows?dataset=EpicPinkPenguin%2Fprocgen&config=bigfish&split=train&offset=86&length=90): 90 RGB frames, 89 within-episode transitions, truncation at 175, no positive rewards. No duplicate JPEG hashes with rows 0–85. Never form pairs across either reset. Two trajectories now cover 174 aligned transitions, but only one positive reward; this is movement data, not enough to teach scoring or prove an expert policy.
- Fit only on the first episode, the movement diagnostic predicted 84 comparable transitions of the second with 0.317 px mean-axis error at the card's same-row alignment, versus 0.628–0.644 px with shifted labels. The level seed is unknown; this is a separate trajectory, not an unseen-game transfer result. The evidence generalizes the indexing check across these two trajectories only.
- Audit output: Downloads\GGA-Apex-validation\external-games\bigfish-preview-r1\bigfish_cross_episode_alignment_r2.json and its episode-2 hashes/montage. No full shard, training or new Kaggle session.

### Original mouse/HUD teaching data (development only)

- Generated on Windows in Downloads\GGA-Apex-validation\external-games\mouse-hud-dev-r1. Twelve seeded short episodes contain 192 RGB PNGs (396,302 bytes), aligned normalized click coordinates, visible target-shape badges and numeric score, rewards, viewport sizes and SHA-256 hashes. No third-party game recordings, art, or ROMs; no download.
- Deterministic replay reproduced all 192 frame bytes and scores; an exact-color pixel reference selected the HUD-matched shape on 192/192. Idle and wrong-shape clicks scored zero; clicks carried from the immediately preceding frame scored zero on 180 pairs. This is a scripted teacher's result on fixed-slot scenes, not model training or numeric HUD OCR. Target positions randomize; the generator prevents consecutive targets sharing a slot, so the stale-click control is intentionally constructed, not real-world evidence.
- Keep the full source out of the final holdout. Use for development only: verify click coordinates and HUD-conditioned selection before using richer browser gameplay. Files: generate_mouse_hud.py, examples.jsonl, summary.json, frames.
