# V14 | Projectile avoidance and retention

V14 adds 3,634 bytes of Python to V13. It activates only for matching public keyboard controls, an avoidance objective, a distinct lower player and approaching hazards. Ambiguous screens fall through to the existing agent. The learned weights are embedded in the notebook and never updated during evaluation. Episode resets clear movement history. V13 and V14 remain separate files.

## Selected candidate

V14b preserves V13 and uses the hand rule for dodge direction. It adds 2,683 bytes over V13. The separately saved V14 retains the trained policy. After selection, the V14b package reproduced both rule test suites and every paddle score and activation count from V13. These are development results on the same seeds used for selection. Rebuild with package14b.py and replay with the same scripts using the trained argument to execute the packaged logic.

## Training and research

- [Voyager](https://arxiv.org/abs/2305.16291) motivated storing executable skills independently. Dispatch here uses explicit conditions. The regression script checks code and parameter fingerprints and a matched replay.
- [DAgger](https://proceedings.mlr.press/v15/ross11a.html) motivated collecting states visited by the learner and relabelling with a simulator expert. The teacher compared 27 three-step movement plans with collision, proximity and movement costs. Each round collected 7,680 decisions. On 1,500 validation episodes, the first fit averaged 0.341 hits and the aggregate after two additional rounds averaged 0.369. V14 uses the first fit.
- [Domain randomization](https://arxiv.org/abs/1703.06907) motivated varying speed, width and trajectory during simulation and varying color, shape and JPEG quality during visual tests. There is no learned vision network in this skill.

## Paired results

| Test | V13 | V14b hand rule | V14 |
| --- | ---: | ---: | ---: |
| Immediate, 20 episodes, total hits | 44 | 12 | 18 |
| One decision delay, 20 new episodes, total hits | 49 | 24 | 35 |
| Paddle test, 96 attempts, catches | 87 | 87 | 87 |

Immediate results by episode were 12 wins, 6 ties and 2 losses. Delayed testing used different seeds, so do not compare absolute hit counts between suites. The hand rule uses the same detector and moves away from the most imminent hazard unless near a boundary.

These are local synthetic games with the language model disabled on both sides. Each dodge episode has 60 decisions. The adapter checks Kaggle action validity and maps the first key state to one move. It bypasses menu logic and variable model latency. Results measure the fallback controller only. No Kaggle score improvement has been demonstrated.

## Reproduction

Run fit14.py then package14.py. For each notebook use python -I test14.py NOTEBOOK OUTPUT and python -I delay14.py NOTEBOOK OUTPUT trained. Use rule as the last argument for the hand rule on V14. Replay with python -I local13.py NOTEBOOK OUTPUT. Run regression14.py against the saved results and skills14.lock.json. Tests use the public protocol files in .bench-kit. The training and test programs stay outside the competition notebook.
