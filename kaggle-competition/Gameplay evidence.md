# Action filtering experiments

V9 scored 0.345 publicly. These tests measure a simplified controller, so the rewards cannot be converted to a Kaggle score.

Each ALE episode runs up to 600 decisions with frame skip 4 and no sticky actions. Every four decisions the controller draws a new random list of non-idle actions. It chooses the first one still available for the screen fingerprint. A refusal here is a hard block, while Apex normally warns its actor and blocks a coach fallback. Real Apex also aggregates motion across frames and uses delayed action receipts.

The baseline uses the V9 screen hash and 0.004 change threshold. Motion uses the V10 classifier. Tree uses a model trained on action versus no-action transitions. Retry permits one extra attempt for each screen and action when both detectors agree.

## Probe

|Game|Seeds|v9|motion|tree|Last arm wins / ties / losses vs baseline|
|---|---:|---:|---:|---:|---|
|Frostbite|6|43.33|61.67|58.33|4 / 1 / 1|
|Pong|6|-14.33|-13.67|-12.50|4 / 1 / 1|
|Qbert|6|120.83|125.00|129.17|2 / 2 / 2|
|SpaceInvaders|6|171.67|131.67|82.50|1 / 0 / 5|

## Retry

|Game|Seeds|v9|retry|Last arm wins / ties / losses vs baseline|
|---|---:|---:|---:|---|
|Amidar|12|5.25|10.58|6 / 2 / 4|
|BankHeist|12|14.17|10.00|2 / 5 / 5|
|BeamRider|12|223.67|227.33|1 / 11 / 0|
|Enduro|12|0.08|0.00|0 / 11 / 1|
|Frostbite|12|46.67|60.00|5 / 5 / 2|
|Pong|12|-13.33|-12.58|6 / 2 / 4|
|Qbert|12|110.42|122.92|5 / 4 / 3|
|SpaceInvaders|12|102.50|152.08|5 / 1 / 6|
