# Lesson.md: Generalist Gaming Agent (Kaggle GGA)

How Sajid likes this project run, and what we learned. Update after every round.

## How he wants it done
- Explain results simply, like to a 12-year-old. Lead with what changed and what it means.
- Python only because the Kaggle harness is Python; he prefers Rust elsewhere.
- Kaggle work goes through his laptop Chrome (Browser 2, Windows, signed in to Kaggle).
- Free Kaggle quota only, one GPU job at a time, no duplicate jobs, never overwrite v3.
- Never submit, publish or make anything public without his yes.
- Use only sources the roadmap marks cleared. License hold: GameWorld, GameDojo, OriginLab, ObayData.
- Never ask him to paste a token or key in chat. Tell him when work is finished so he can revoke any temporary token.
- Delegate small parts to helper agents where the tools allow (Haiku was not offered in Dec 18 session).

## Facts we confirmed (Dec 18, 2026)
- Local runs give no score: the participant kit ships an empty READERS dict; get_score() returns None. Only an official submission is scored.
- So "score: null" in gameplay.json is expected, not a bug. Measure local progress from the HUD in saved frames.
- Saved frames are 1600x1000, not 640x640.
- Off Line's top-left number is the score (time on the line). A drop means the player died and restarted.
- The lean candidate already has the bracket-click parser; v3 does not. Lean still missed trailing newlines, 4-digit x and "CLICK[" with no space.

## Results so far
- Version 2 (20 s smoke runs): lean ahead on Blarglike and Cavebots, v3 ahead on Off Line, Asteroid Capitalist a tie. Too short to trust.
- Strict click parser candidate: 12/12 bracket clicks, 0 false accepts on 24 tricky negatives, normal actions untouched.
- vision_plus candidate: motion direction 198/200 on synthetic scenes, 0/50 false motion, camera pan 20/20, HUD strip 40/40, about 9 ms per frame on CPU. Synthetic only.
- Split v1 locked: 29 train / 10 dev / 10 blind, sha256 dc2f26fa2ca247ad493e32354e001d3e9c4a219c5d2ba774d83317668e88b12f.
- Pilot (MiniGrid, train split only): a tiny "what did my input do" probe. Round 1 hit 100% on dev but fell to chance (25%) when colours were inverted: it learned the palette. Round 2 normalised each window: 98% dev, 93-96% with unseen gamma, 98% low contrast. Inversion is solved by design, not learned.

## Lessons
- A perfect dev score on a visually uniform world means little. Always test an unseen palette.
- Count the parser path separately from perception: reading the right pixel is not the same as executing the right click.
- Read HUD values from native-resolution crops; blurry full-frame reads gave wrong digits.

## Files
- /mnt/project-files/gga-agent/candidate/strict_click.py and vision_plus.py
- /mnt/project-files/gga-agent/tests/ (both tests rerun with python3)
- /mnt/project-files/gga-agent/split/split_v1.json (read-only) + .sha256
- /mnt/project-files/gga-agent/pilot/ (scripts, data, results)
