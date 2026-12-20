import type { ResearchPaper } from '../types/gga';

export const RESEARCH_PAPERS: readonly ResearchPaper[] = [
  {
    id: 'gamer-2026',
    indexCode: 'P-01',
    title: 'Gamer: A Generalist Vision-Language-Action Foundation Model for Long-Horizon Real-Time Game Agent',
    authors: 'miHoYo Honkai AI R&D Team',
    venue: 'arXiv Preprint',
    year: 2026,
    identifier: 'arXiv (Nov 2026)',
    url: 'https://arxiv.org/search/?query=Gamer+Generalist+Vision-Language-Action+Foundation+Model&searchtype=all',
    pillar: 'End-to-End VLA',
    relevanceScore: 5,
    effort: 'High',
    openSource: 'Paper & Architecture Blueprint',
    summary:
      'End-to-end VLA model for 2D and 3D real-time games trained via continual pre-training on 10,000+ hours of keyboard/mouse traces, sparse-thinking instruction tuning, and Temporal-Aware GRPO (TA-GRPO) for hour-long credit assignment.',
    whyItMattersForGGA:
      'Directly solves the two hardest constraints of GGA: sub-100ms streaming inference via Streaming-vLLM KV-cache reuse and knowing when not to think (sparse-thinking) so fast arcade games do not stall.',
    implementationTakeaway:
      'Adopt sparse thinking in your prompt/policy: emit instant action sequences on routine frames and trigger multi-sentence reasoning only on game-over, level transition, or zero-delta stuck screens.',
    tags: ['VLA', 'TA-GRPO', 'Sparse Thinking', 'Streaming-vLLM'],
  },
  {
    id: 'nitrogen-2026',
    indexCode: 'P-02',
    title: 'NitroGen: An Open Foundation Model for Generalist Gaming Agents',
    authors: 'NVIDIA, Stanford, Caltech, UChicago, UT Austin',
    venue: 'arXiv Preprint',
    year: 2026,
    identifier: 'arXiv:2601.02427',
    url: 'https://arxiv.org/abs/2601.02427',
    pillar: 'End-to-End VLA',
    relevanceScore: 5,
    effort: 'Medium',
    openSource: 'nvidia/NitroGen & MineDojo/NitroGen',
    summary:
      'A compact ~500M parameter Vision-Action model (SigLIP2 + Diffusion Matching Transformer) trained on 40,000 hours of gameplay videos across 1,000+ games with automatically extracted input traces, delivering up to +52% relative gain on unseen games.',
    whyItMattersForGGA:
      'Consumes ~1–2 GB of VRAM on an RTX Pro 6000! It can run comfortably alongside a 31B/26B MoE strategist as an ultra-fast System-1 reflex controller emitting continuous action priors.',
    implementationTakeaway:
      'Map NitroGen discrete/analog predictions to a fallback or reflex head for platformers/racing/shooters when the primary VLM is busy thinking, using obs.info to bind directions to the game’s actual keys.',
    tags: ['Open Weights', '500M', 'SigLIP2', 'DiT'],
  },
  {
    id: 'game-tars-2025',
    indexCode: 'P-03',
    title: 'Game-TARS: Pretrained Foundation Models for Scalable Generalist Multimodal Game Agents',
    authors: 'ByteDance Seed & Peking University',
    venue: 'arXiv Preprint',
    year: 2025,
    identifier: 'arXiv:2510.23691',
    url: 'https://arxiv.org/abs/2510.23691',
    pillar: 'End-to-End VLA',
    relevanceScore: 5,
    effort: 'Medium',
    openSource: 'Proprietary weights (UI-TARS family open)',
    summary:
      'Pre-trains a unified native keyboard-and-mouse action policy across OS, web, and games using sparse-thinking scheduling and decaying continual loss to balance reflex speed against reasoning depth.',
    whyItMattersForGGA:
      'GGA uses raw viewport pixels and mouse/keyboard commands without game APIs — identical to Game-TARS. Its decaying continual loss insight shows why early-game exploration should think heavily while mid-game execution should compress reasoning.',
    implementationTakeaway:
      'Implement dynamic thinking budgets: allocate 120–200 tokens during the first 15 seconds of an unseen game to map controls and hazards, then decay to <24 tokens or pure action JSON.',
    tags: ['Native KBM', 'Sparse Thinking', 'Action Space'],
  },
  {
    id: 'sima-2-2025',
    indexCode: 'P-04',
    title: 'SIMA 2: A Generalist Embodied Agent for Virtual Worlds',
    authors: 'Google DeepMind',
    venue: 'arXiv Preprint',
    year: 2025,
    identifier: 'arXiv:2512.04797',
    url: 'https://arxiv.org/abs/2512.04797',
    pillar: 'End-to-End VLA',
    relevanceScore: 4,
    effort: 'High',
    openSource: 'Paper & Methodological Blueprint',
    summary:
      'Evolves instruction-following game agents into self-improving partners that reason through multi-step objectives, generate their own sub-goals and rewards, and generalize to unseen virtual environments.',
    whyItMattersForGGA:
      'Hidden GGA games give only a brief goal description. Self-generated intermediate sub-goals ("reach top ledge before shooting enemy") prevent wandering on long 10-minute episodes.',
    implementationTakeaway:
      'Maintain a tiny structured sub-goal stack inside your Python agent state; have System-2 propose 1–3 concrete visual sub-goals and score them using frame diffs / HUD OCR deltas.',
    tags: ['Self-Improvement', 'Sub-Goals', 'Reasoning'],
  },
  {
    id: 'ui-tars-2-2025',
    indexCode: 'P-05',
    title: 'UI-TARS & UI-TARS-2: Native GUI & Game Interaction Agents',
    authors: 'ByteDance Seed',
    venue: 'arXiv Technical Reports',
    year: 2025,
    identifier: 'arXiv:2509.02544',
    url: 'https://arxiv.org/abs/2509.02544',
    pillar: 'Computer-Use & Grounding',
    relevanceScore: 5,
    effort: 'Low',
    openSource: 'bytedance/UI-TARS (7B weights)',
    summary:
      'Native screenshot-to-keyboard/mouse agent trained with reinforcement learning and think-then-act System-2 traces. Explicitly incorporates video games during RL training to sharpen spatial grounding.',
    whyItMattersForGGA:
      'Strongest drop-in open-weights coordinate grounder for click-heavy browser puzzles, menus, "Start Game" overlays, and point-and-shoot games where general VLMs miss button hitboxes by 30+ pixels.',
    implementationTakeaway:
      'Use UI-TARS-7B as a lightweight specialist click/grounding verifier (or menu starter) alongside a larger strategist, or fine-tune a LoRA on synthetic bounding-box trajectories.',
    tags: ['Open Weights', 'GUI Grounding', 'RL', '7B'],
  },
  {
    id: 'cwm-ggp-2026',
    indexCode: 'P-06',
    title: 'Code World Models for General Game Playing',
    authors: 'ICLR 2026 Authors',
    venue: 'ICLR 2026',
    year: 2026,
    identifier: 'OpenReview (ICLR 2026)',
    url: 'https://openreview.net/search?term=Code+World+Models+for+General+Game+Playing',
    pillar: 'World Models & MCTS',
    relevanceScore: 5,
    effort: 'High',
    openSource: 'Method Blueprint',
    summary:
      'Synthesizes an executable Python Code World Model (CWM) directly from natural-language game rules, then runs MCTS or Information-Set MCTS (ISMCTS) with learned value functions for strong out-of-distribution play.',
    whyItMattersForGGA:
      'For turn-based, grid, and puzzle genres inside GGA’s 10-genre suite, pure pixel VLMs struggle with 5-step lookahead. A quick synthesized Python simulator + MCTS/BFS crushes human baselines (approaching 1.0 normalized score).',
    implementationTakeaway:
      'Detect static/turn-based board games via low inter-frame motion after obs.last_action. When detected, ask System-2 to parse the grid into an array and run deterministic BFS/MCTS in Python before clicking.',
    tags: ['MCTS', 'ISMCTS', 'Code World Model', 'OOD Puzzles'],
  },
  {
    id: 'skill-png-2026',
    indexCode: 'P-07',
    title: 'Skill.png: Learning Agent Skills in Pixel Space',
    authors: 'arXiv Authors',
    venue: 'arXiv Preprint',
    year: 2026,
    identifier: 'arXiv (Nov 2026)',
    url: 'https://arxiv.org/search/?query=Skill.png+Learning+Agent+Skills+Pixel+Space&searchtype=all',
    pillar: 'Continual & Test-Time',
    relevanceScore: 4,
    effort: 'High',
    openSource: 'Research Concept',
    summary:
      'Encodes transferable agent skills directly as optimized image pixels passed through a frozen VLM encoder, enabling continual skill acquisition and cross-task transfer without brittle prompt drift or model-specific LoRAs.',
    whyItMattersForGGA:
      'GGA persists the same agent instance sequentially across 32 games. Compact visual memory / annotated keyframe sheets ("what worked vs what killed me") convey spatial mechanics far more accurately than text summaries alone.',
    implementationTakeaway:
      'Build a 2×2 annotated memory collage image per game (spawn screen, HUD score region, fatal hazard frame, best progress frame) and feed it back during restarts instead of long text histories.',
    tags: ['Continual Learning', 'Visual Memory', 'Frozen VLM'],
  },
  {
    id: 'streaming-vlm-2025',
    indexCode: 'P-08',
    title: 'StreamingVLM: Real-Time Understanding for Infinite Video Streams',
    authors: 'MIT Han Lab & Collaborators',
    venue: 'arXiv / Systems Paper',
    year: 2025,
    identifier: 'arXiv (StreamingVLM)',
    url: 'https://arxiv.org/search/?query=StreamingVLM+Real-Time+Understanding+Infinite+Video&searchtype=all',
    pillar: 'Latency & RL Training',
    relevanceScore: 5,
    effort: 'Medium',
    openSource: 'Bounded KV Cache Pattern',
    summary:
      'Maintains a bounded KV cache using attention sinks, a short sliding window for recent vision tokens, and a longer window for text state—processing continuous video streams at 8+ FPS on a single H100 without quadratic blowup.',
    whyItMattersForGGA:
      'Each GGA game lasts 10 minutes at 20 FPS (12,000 frames; 3,000 decision points). Naive history accumulation triggers OOM or 5-second TTFT within 60 seconds.',
    implementationTakeaway:
      'Keep pinned attention-sink tokens (obs.info + game rules + control map), discard vision tokens older than 3–4 frames, and retain compact text state deltas (score, deaths, discovered controls).',
    tags: ['KV Cache', 'Attention Sinks', '8+ FPS', 'O(1) Memory'],
  },
  {
    id: 'cradle-2024',
    indexCode: 'P-09',
    title: 'Cradle: Empowering Foundation Agents Towards General Computer Control',
    authors: 'BAAI Agents Lab',
    venue: 'ICML / arXiv',
    year: 2024,
    identifier: 'arXiv:2403.03186',
    url: 'https://arxiv.org/abs/2403.03186',
    pillar: 'Computer-Use & Grounding',
    relevanceScore: 4,
    effort: 'Medium',
    openSource: 'BAAI-Agents/Cradle',
    summary:
      'Modular LMM framework for General Computer Control using only raw screenshots and kbm outputs. Combines information gathering, self-reflection, task inference, skill curation, and action planning across AAA games.',
    whyItMattersForGGA:
      'Battle-tested architecture for pure pixel-to-kbm control with zero game APIs. Its Self-Reflection module explicitly checks if the previous action changed the screen—crucial for diagnosing dead keys or menus.',
    implementationTakeaway:
      'Compute cheap pixel-diff (SSIM or L1) between obs.image and previous frame right after every action. If diff ≈ 0 after 3 actions, bypass the planner and probe NAMED_KEYS / click center-screen buttons.',
    tags: ['GCC', 'Self-Reflection', 'Skill Curation', 'Open Source'],
  },
  {
    id: 'agent-s2-2025',
    indexCode: 'P-10',
    title: 'Agent S2: A Compositional Generalist-Specialist Framework for Computer Use',
    authors: 'Simular AI',
    venue: 'arXiv Preprint',
    year: 2025,
    identifier: 'arXiv (Agent S2)',
    url: 'https://arxiv.org/search/?query=Agent+S2+Compositional+Generalist-Specialist&searchtype=all',
    pillar: 'Computer-Use & Grounding',
    relevanceScore: 4,
    effort: 'Medium',
    openSource: 'simular-ai/Agent-S',
    summary:
      'Separates high-level Proactive Hierarchical Planning (PHP) from specialized Mixture-of-Grounding (MoG) models for pixel-accurate clicking across OSWorld, WindowsAgentArena, and AndroidWorld.',
    whyItMattersForGGA:
      'Validates pairing a generalist strategist (e.g., Gemma 4 26B MoE / 31B) with a specialist coordinate grounder (e.g., UI-TARS-7B or Qwen2.5-VL 7B) instead of forcing one model to do everything.',
    implementationTakeaway:
      'Route clicking actions ("click the red turret") through a fast grounding coordinate head or Set-of-Marks grid overlay so coordinates stay accurate even at high frame resolution.',
    tags: ['Generalist-Specialist', 'MoG', 'Hierarchical Planning'],
  },
  {
    id: 'opencua-2025',
    indexCode: 'P-11',
    title: 'OpenCUA: Open Foundations for Computer-Use Agents',
    authors: 'OpenCUA Contributors',
    venue: 'NeurIPS 2025',
    year: 2025,
    identifier: 'NeurIPS 2025',
    url: 'https://arxiv.org/search/?query=OpenCUA+Open+Foundations+Computer-Use+Agents&searchtype=all',
    pillar: 'Computer-Use & Grounding',
    relevanceScore: 4,
    effort: 'High',
    openSource: 'OpenCUA & AgentNet',
    summary:
      'Open-source computer-use training suite built on AgentNet trajectories across 3 operating systems and 200+ apps, highlighting reflective long Chain-of-Thought curation for recovery from action errors.',
    whyItMattersForGGA:
      'Provides clean open trajectory formatting and error-recovery training patterns if you decide to SFT/LoRA your own offline checkpoint on recorded runs of the 4 sample games plus open HTML5 games.',
    implementationTakeaway:
      'Build an automated local data collector on diverse open-source HTML5/Canvas games (matching GGA genres) and apply reflective error-recovery tagging when score drops.',
    tags: ['SFT Data', 'Error Recovery', 'Reflective CoT'],
  },
  {
    id: 'gamesense-vicor-2026',
    indexCode: 'P-12',
    title: 'GameSense & ViCoR (Visual Conditioned Reflex) for High-Reactivity Games',
    authors: 'ACL / ResearchGate 2026',
    venue: 'ACL 2026',
    year: 2026,
    identifier: 'ACL Anthology (2026)',
    url: 'https://aclanthology.org/',
    pillar: 'Latency & RL Training',
    relevanceScore: 5,
    effort: 'Medium',
    openSource: 'Architecture Pattern',
    summary:
      'Reframes the VLM from a slow per-frame actor into a real-time developer that synthesizes lightweight visual conditioned reflex modules (CV/OpenCV trackers, optical-flow triggers, color-mask aimers) to handle millisecond reactions.',
    whyItMattersForGGA:
      'Game-changer for the 200 ms real-time deadline! While a 31B VLM needs 400–1200 ms to reason, a synthesized OpenCV/NumPy reflex function runs in 3–8 ms on CPU — playing shooters, Pong, dodging, and racing at full 20 FPS!',
    implementationTakeaway:
      'Give your agent a safe, sandboxed exec hook or parameterized reflex templates (dodge nearest high-contrast projectile, track target centroid, steer to lane center) configured by System-2.',
    tags: ['Sub-10ms Reflex', 'OpenCV', 'VLM-as-Developer'],
  },
  {
    id: 'marshal-2026',
    indexCode: 'P-13',
    title: 'MARSHAL: Incentivizing Multi-Agent Reasoning via Self-Play with Strategic LLMs',
    authors: 'OpenReview 2026',
    venue: 'ICLR / OpenReview 2026',
    year: 2026,
    identifier: 'OpenReview (2026)',
    url: 'https://openreview.net/search?term=MARSHAL+Multi-Agent+Reasoning+Self-Play',
    pillar: 'Latency & RL Training',
    relevanceScore: 3,
    effort: 'High',
    openSource: 'Open RL Framework',
    summary:
      'End-to-end RL self-play framework with turn-level advantage estimation and agent-specific normalization for multi-turn strategic games, showing transferable reasoning gains on AIME and GPQA.',
    whyItMattersForGGA:
      'Demonstrates that post-training open VLMs/LLMs on diverse strategic games produces out-of-distribution reasoning gains rather than overfitting to a single game.',
    implementationTakeaway:
      'When fine-tuning your candidate checkpoint locally before submission, include multi-genre strategic tasks and turn-level credit assignment so your agent generalizes to the 28 hidden games.',
    tags: ['GRPO', 'Self-Play', 'Turn-Level Advantage'],
  },
  {
    id: 'lmgame-bench-2026',
    indexCode: 'P-14',
    title: 'Lmgame Bench / GamingAgent Framework',
    authors: 'lmgame-org',
    venue: 'ICLR 2026',
    year: 2026,
    identifier: 'lmgame-org/GamingAgent',
    url: 'https://github.com/lmgame-org/GamingAgent',
    pillar: 'End-to-End VLA',
    relevanceScore: 4,
    effort: 'Low',
    openSource: 'GitHub Open Harness',
    summary:
      'Standardized evaluation harness benchmarking frontier and open-weights models (Qwen, DeepSeek, Claude, o3/o4) across classical and modern video games with modular perception, memory, and reasoning wrappers.',
    whyItMattersForGGA:
      'Testing on only the 4 public GGA sample games leads to massive overfitting! You need an independent 15–30 game validation suite mirroring all 10 genres before committing submissions.',
    implementationTakeaway:
      'Fork GamingAgent alongside open HTML5 browser games (platformer, breakout, snake, tetris, shooter, racer, match-3, sokoban) as your local private-leaderboard surrogate benchmark.',
    tags: ['Benchmarking', 'Local Eval', 'Anti-Overfit'],
  },
  {
    id: 'dreamerv3-2025',
    indexCode: 'P-15',
    title: 'DreamerV3: Mastering Diverse Control Tasks through World Models',
    authors: 'Danijar Hafner et al. (Google DeepMind)',
    venue: 'Nature',
    year: 2025,
    identifier: 'Nature (2025)',
    url: 'https://github.com/danijar/dreamerv3',
    pillar: 'World Models & MCTS',
    relevanceScore: 3,
    effort: 'High',
    openSource: 'danijar/dreamerv3',
    summary:
      'Landmark demonstration that a single fixed hyperparameter configuration of a latent world-model RL agent can master 150+ visually diverse control environments from Atari to Minecraft diamonds.',
    whyItMattersForGGA:
      'Pure RL cannot warm-start in 10 minutes on zero prior knowledge, unless paired with VLM reward shaping and compact latent features. DreamerV3’s symlog scaling and return normalization are ideal for stabilizing online reward heuristics.',
    implementationTakeaway:
      'Apply symlog normalization when tracking unfamiliar game score deltas (e.g., +1 vs +10,000 points across different hidden games) inside your online policy/memory scorer.',
    tags: ['World Model', 'Symlog', 'Fixed Hyperparams'],
  },
  {
    id: 'diamond-2024',
    indexCode: 'P-16',
    title: 'DIAMOND: Diffusion for World Modeling — Visual Details Matter in Atari',
    authors: 'Eloi Alonso et al.',
    venue: 'NeurIPS Spotlight',
    year: 2024,
    identifier: 'arXiv:2405.12399',
    url: 'https://arxiv.org/abs/2405.12399',
    pillar: 'World Models & MCTS',
    relevanceScore: 3,
    effort: 'High',
    openSource: 'eloialonso/diamond',
    summary:
      'Proves that preserving fine-grained visual details (small bullets, thin platforms, score digits) dramatically improves game-playing performance over aggressive downsampling or lossy discrete tokenization.',
    whyItMattersForGGA:
      'Most starter notebooks aggressively shrink obs.image to 336×336 or 448×448 to speed up ViT encoding—completely erasing 3px projectiles in shmups or small puzzle icons!',
    implementationTakeaway:
      'Use adaptive resolution: downscale for coarse navigation/menus, keep native resolution (or motion-region crops) for bullet-hell, shooter, and text-heavy puzzle games.',
    tags: ['Resolution', 'Visual Details', 'Shmup Hazards'],
  },
  {
    id: 'jarvis-1-reflexion',
    indexCode: 'P-17',
    title: 'JARVIS-1 & Reflexion: Memory-Augmented Lifelong Self-Correction',
    authors: 'Zihao Wang et al. / Noah Shinn et al.',
    venue: 'arXiv / NeurIPS',
    year: 2024,
    identifier: 'arXiv:2311.05997',
    url: 'https://arxiv.org/abs/2311.05997',
    pillar: 'Continual & Test-Time',
    relevanceScore: 5,
    effort: 'Low',
    openSource: 'Open Patterns',
    summary:
      'Pairs multimodal experience memory (retrieving past situations that resemble the current frame) with verbal reinforcement learning—writing concise post-mortem lessons after every failure episode.',
    whyItMattersForGGA:
      'Highest ROI low-effort technique for GGA! Across 10 minutes of play, an agent dies and restarts dozens of times. A crisp 5-bullet verbal post-mortem ("Spike pits kill immediately; jump early with Space") compounds score monotonically.',
    implementationTakeaway:
      'Store a per-game lessons.md buffer (capped at 6 highest-signal lessons + discovered working controls) plus a cross-game genre_priors.json bank so game #15 benefits from lessons learned in games #1–14.',
    tags: ['Verbal RL', 'Episodic Memory', 'Post-Mortem', 'High ROI'],
  },
  {
    id: 'ttcl-2026',
    indexCode: 'P-18',
    title: 'Test-Time Continual Learning Agents & Pixel-Space Transfer',
    authors: 'NeurIPS 2026 TTCL Workshop',
    venue: 'NeurIPS 2026 Workshop',
    year: 2026,
    identifier: 'NeurIPS 2026 TTCL',
    url: 'https://neurips.cc/',
    pillar: 'Continual & Test-Time',
    relevanceScore: 4,
    effort: 'Medium',
    openSource: 'Workshop Benchmarks',
    summary:
      'Formalizes how deployed agents acquire, consolidate, and refine capabilities purely at test time across open-ended horizons without catastrophic forgetting or offline retraining.',
    whyItMattersForGGA:
      'Directly matches GGA’s sequential multi-game harness. Separate game-specific bindings (never leak "press J to fire" from Game A to Game B) from genre-universal heuristics ("avoid red flashing borders").',
    implementationTakeaway:
      'Partition persistent memory into two strict scopes: game_scoped (wiped or keyed per obs.info hash) and global_heuristics (menu clicking, stuck recovery, exploration patterns).',
    tags: ['TTCL', 'Memory Hygiene', 'No Interference'],
  },
];
