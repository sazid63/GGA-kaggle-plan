# V12 offline transfer test

Decision: retain V9. The new classifier predicts immediate visible consequences, which can include bad moves. Its predictions do not establish reward.

16 training titles, 12,326 low-change frame pairs. Fixed policy grants one retry at probability >= 0.70. Held-out labels compare an action with no input from the same ALE state. A positive means at least one pixel differs. The model uses screenshots alone at runtime.

Each reward comparison used 12 paired seeds per game, 600 decisions maximum, no sticky actions, a shared random action schedule and a simplified filter. This is not the Qwen policy or Kaggle scoring.

|Game|V9 filter|V12 filter|Wins|Ties|Losses|Correct flags / selected|
|---|---:|---:|---:|---:|---:|---:|
|Assault|157.50|157.50|0|12|0|0/0|
|Riverraid|506.67|506.67|0|12|0|16/16|
|Hero|1578.33|1505.42|6|4|2|67/67|
|Krull|260.83|230.00|3|2|7|43/43|
|Kangaroo|50.00|50.00|0|12|0|15/22|
|DemonAttack|95.42|86.67|0|11|1|12/12|

Paired wins, ties, losses: [9, 53, 10].

Rebuild with collect12.py, fit12.py, package12.py. Test in a separate Python interpreter using python -I verify12.py skill-v12/gga-apex-skill-v12.ipynb. The local test uses the public Kaggle protocol and lockstep modules with the model manager disabled. Run play12.py for the ALE proxy. No private competition games used.

Research directions: [Multi-Game Decision Transformers](https://arxiv.org/abs/2205.15241) for reward-labelled gameplay, [Curiosity-driven Exploration by Self-supervised Prediction](https://arxiv.org/abs/1705.05363) for action-related perception and [Voyager](https://arxiv.org/abs/2305.16291) for storing and reusing verified skills.