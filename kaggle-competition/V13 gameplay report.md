# V13 | Expert paddle skill

This candidate extends the saved V9 source with one horizontal paddle skill. Other games follow the previous policy. The public description must mention a ball and paddle, bat or racket, controls must specify left and right arrows, and the detector must see a single paddle and a single approaching ball. The code uses current and previous screen coordinates, a reflected intercept and a learned movement threshold. It assumes simple side-wall reflections and a clear background. No game ID or training data lookup occurs at evaluation.

## Learning and persistence

Source: [JAT expert RL demonstrations](https://huggingface.co/datasets/jat-project/jat-dataset), Apache 2.0. Only the Breakout and Pong training splits were used. First 20 and 65 episodes respectively, holding out every fifth episode. 22,343 directional examples for training and 5,497 for validation. Sprite extraction is approximate. This is reward-weighted behavior cloning, with a separate simulation-based search over the movement threshold. The regression uses discounted future rewards over 48 decisions, discount 0.98, and balances games. Qwen weights are unchanged.

|Held-out action direction|Plain imitation|Reward weighted|
|---|---:|---:|
|Breakout|85.70%|85.44%|
|Pong|66.18%|66.70%|

The reward weighting alone showed no clear advantage. A movement threshold selected on 4,000 simulated approaches with a catch reward and a 0.005 movement penalty raised catch rate from 81.88% to 91.48% on another 4,000 simulated approaches. This simulator supplies exact positions. The separate pixel test below uses JPEG screenshots.

The two normalized coefficients and the movement threshold are embedded directly in notebook cell 8 (zero-based). The skill uses OpenCV and NumPy. The source adds 2,581 bytes of code over V9. The notebook runs a synthetic direction check at startup and clears the current track on game reset. Training data and scikit-learn are excluded from the competition notebook.

## Local gameplay with both language models disabled

Both arms run the original ApexAgent._step decision path, bypassing the menu wrapper and sleep. The official protocol validates commands. Fixed-step adapters map the first key state to each move. The benchmark skips simulation of variable latency. The baseline therefore uses the V9 emergency fallback. These results isolate offline availability and cannot establish a full-agent score gain.

JPEG paddle test, eight matched seeds with 12 approaches each. V9 caught 20/96 and V13 caught 87/96.

Breakout uses four-frame action repeats, sticky action probability 0.25, automatic serve and a 420-decision cap. It is a training title with new emulator runs.

|Seed|V9 reward|V13 reward|Skill activations|
|---|---:|---:|---:|
|720|2.0|4.0|27|
|721|0.0|5.0|26|
|722|3.0|4.0|28|
|723|2.0|4.0|28|
|724|2.0|4.0|26|
|725|3.0|2.0|28|
|726|0.0|5.0|27|
|727|2.0|4.0|14|
|728|2.0|2.0|38|
|729|0.0|4.0|32|

Mean rewards 1.60 vs 3.80. V13 won 8, tied 1, lost 1.

## Reproduction

Run get13.py, extract13.py breakout, extract13.py pong, fit13.py and package13.py in order. Run verify13.py in isolated Python with the notebook path. For trials use local13.py or sticky13.py with notebook path and output JSON filename. Local checks use the public .bench-kit protocol, inputs and lockstep modules. The private ab-v13 benchmark uses a shared model server, fresh seeds 313–316 and a fixed grid of decisions. It is separate from the competition candidate.