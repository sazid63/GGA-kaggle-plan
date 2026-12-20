# V15 revision 2 | Notebook history and tests

## What the scores mean

Kaggle submission 60128810 scored 0.345 using Apex v9 (script 385181378). Submission 60150644 used a separate B2 notebook (script 385325427) and ended with a server disconnect or timeout. There is no verified score for either V15 revision.

## Source comparison

The published [Özer notebook](https://www.kaggle.com/code/ozertuu/gga-agent-0-429) and its version 21 export differ only in the first two markdown cells in the snapshots compared. Apex v9 shares 19 exact cells, including setup, opening modules and practice solvers. It has a different core and model backend. The exact direct parent of Apex v9 is unconfirmed. Apex v5 to v9 changed only cells 8 and 27, adding prose recovery and checks. V7 and V9 have identical cell sources. V15 changed cells 0, 8 and 27 relative to V9 and preserved its parser.

The separate B2 notebook matches [goodpjw2008's B2](https://www.kaggle.com/code/goodpjw2008/gga-17-versions-no-clear-gain-lb-0-414) across most cells. Its core lacks the published digit-key modification, and a later patch adds bracket-click and prose handling. The published B2 notes credit Özer v21 and give a mean of 0.367 on 17 runs, with a best of 0.414. [Another team](https://www.kaggle.com/competitions/generalist-gaming-agent/discussion/766264) reports 0.358 for an unchanged v21 copy. Public notebook scores are not a forecast for this agent.

## Changes and limits

V15r2 retains the original learned paddle parameters, dodge rule and V15 tracker. It caps opening attempts while the model is ready, allows menu recovery when the coach sees a menu, and extends the quiet timeout for a controller that previously acted while the image is changing. It retains the earlier frozen-screen, refusal and failure checks. The coach difference view uses the public stack's pixel threshold 24 and changed fraction 0.0005. Smaller changes may send more images to the coach. Model weights were not retrained.

The local check15r2.py test uses an artificial menu, a stubbed ready model and synthetic images. Model handoff moved from 3.6 to 2.0 seconds and probes fell from nine to five. The controller survived six seconds of silence after a command but stopped by sixteen. A controller without an earlier command stopped by six seconds. One of six test changes previously triggered a difference image, now five do. The offline self-tests and routing checks passed. The new code adds 672 source characters.

The private [paired benchmark](https://www.kaggle.com/code/sajidhossain004/gga-apex-vision-ab15r2) compares V9 and V15r2 with shared Qwen inference, two 35-second episodes per version on each public game, and practice solvers disabled. The original V15 job stays separate. Neither comparison is a submission.
