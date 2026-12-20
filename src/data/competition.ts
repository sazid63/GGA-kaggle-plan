import type { LeaderboardEntry, ProtocolField } from '../types/gga';

export const COMPETITION_FACTS = {
  name: 'Generalist Gaming Agent',
  shortName: 'GGA',
  host: 'GARC (Generalist Agent Research Collective)',
  url: 'https://www.kaggle.com/competitions/generalist-gaming-agent',
  competitionType: 'Research / Code Competition (Offline)',
  prizePoolUSD: 50_000,
  firstPlaceUSD: 16_000,
  entryDeadline: 'February 22, 2027',
  totalGames: 32,
  sampleGames: 4,
  hiddenGames: 28,
  genresCount: 10,
  gameDurationMinutes: 10,
  fps: 20,
  decisionIntervalFrames: 4,
  decisionBudgetMs: 200,
  gpuName: 'NVIDIA RTX Pro 6000',
  gpuVramGB: 96,
  scoringRange: '0.000 – 1.000 (normalized per game vs. human baseline)',
  publicPrivateSplit: '~50% public / ~50% private',
  genres: [
    'Platformers',
    'Shooters',
    'Puzzles',
    'Racing',
    'Arcade / Reflex',
    'Strategy / Grid',
    'Stealth / Avoidance',
    'Physics / Timing',
    'Top-Down Action',
    'Resource / Survival',
  ] as const,
} as const;

export const PROTOCOL_FIELDS: readonly ProtocolField[] = [
  {
    field: 'obs.image',
    type: 'JPEG bytes',
    description: 'Current game viewport frame captured at native browser resolution.',
  },
  {
    field: 'obs.frames / obs.history',
    type: 'Sequence<Frame>',
    description: 'Rolling buffer of recent frames enabling velocity, trajectory, and collision inference.',
  },
  {
    field: 'obs.info',
    type: 'str / dict',
    description: 'Concise natural-language brief describing game objective, win condition, and control schema.',
  },
  {
    field: 'obs.last_action',
    type: 'Action | None',
    description: 'Feedback on the action actually dispatched in the preceding tick.',
  },
  {
    field: 'gga.protocol.NAMED_KEYS',
    type: 'frozenset[str]',
    description: 'Canonical allowlist of valid keyboard identifiers accepted by the Chromium harness.',
  },
  {
    field: 'click / press_key / wait / sequence',
    type: 'Tool primitives',
    description: 'Mouse and keyboard output commands. Using sequence lets a slower VLM emit multi-step macros.',
  },
];

export const LEADERBOARD_SNAPSHOT: readonly LeaderboardEntry[] = [
  {
    rank: 1,
    competitor: 'Daniel Franzen',
    score: 0.588,
    tier: 'Gold Zone',
    note: 'Benchmarked #1 public leader (University of Mainz). High-speed offline inference & structured agent loop.',
  },
  {
    rank: 2,
    competitor: 'Naoism',
    score: null,
    tier: 'Gold Zone',
    note: 'Top-tier contender listed directly behind #1 on public snapshot (exact numeric score omitted from search index).',
  },
  {
    rank: 3,
    competitor: 'Majkel',
    score: 0.505,
    tier: 'Gold Zone',
    note: 'Strong gold-tier margin (+0.083 gap behind #1 indicates major headroom in latency & generalization).',
  },
  {
    rank: 4,
    competitor: 'Elias T.-H. Shieh',
    score: null,
    tier: 'Top Contender',
    note: 'Highlighted near top of leaderboard in competition snapshot.',
  },
  {
    rank: 5,
    competitor: 'Android',
    score: null,
    tier: 'Top Contender',
    note: 'Highlighted near top of leaderboard in competition snapshot.',
  },
  {
    rank: 6,
    competitor: 'Zero',
    score: null,
    tier: 'Top Contender',
    note: 'Highlighted near top of leaderboard in competition snapshot.',
  },
  {
    rank: 7,
    competitor: 'evil Beagle',
    score: null,
    tier: 'Top Contender',
    note: 'Highlighted near top of leaderboard in competition snapshot.',
  },
];

export const STARTER_BASELINE_CODE = `"""
Reference pattern matching the public GGA Starter: Gemma 4 31B on Transformers (4-bit).
Use this as a test fixture for the offline static audit tool.
"""
from transformers import AutoProcessor, AutoModelForImageTextToText
import torch
from gga.protocol import NAMED_KEYS

MODEL_PATH = "/kaggle/input/gemma-4-31b-bnb-4bit"

class Agent:
    def __init__(self):
        self.processor = AutoProcessor.from_pretrained(MODEL_PATH, local_files_only=True)
        self.model = AutoModelForImageTextToText.from_pretrained(
            MODEL_PATH,
            torch_dtype=torch.bfloat16,
            device_map="auto",
            local_files_only=True,
        )

    def act(self, obs):
        # Single-frame synchronous generation (typically 900-2200ms per call)
        prompt = f"Goal and controls: {obs.info}\\nReturn one action JSON."
        inputs = self.processor(text=prompt, images=obs.image, return_tensors="pt").to("cuda")
        output = self.model.generate(**inputs, max_new_tokens=128)
        text = self.processor.decode(output[0], skip_special_tokens=True)
        if "click" in text:
            return {"tool": "click", "x": 400, "y": 300}
        return {"tool": "press_key", "key": "ArrowRight"}
`;
