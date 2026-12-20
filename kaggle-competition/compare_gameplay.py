"""Summarize game receipts and render a time-ordered contact sheet for each run."""
import json
import sys
from collections import Counter
from pathlib import Path
from statistics import median

import numpy as np
from PIL import Image, ImageDraw, ImageOps


def summarize(rows):
    # The last in-flight action can hit the episode boundary. Count it separately.
    valid = [r for r in rows if r['error'] != 'episode is stopped']
    age = [(r['applied'] - r['frame']) * 50 for r in valid
           if r['applied'] is not None and r['frame'] is not None and r['ok'] and r['tool'] != 'skip']
    calls = [c for r in valid for c in r['actor']]
    return dict(decisions=len(valid), boundary=len(rows) - len(valid), calls=len(calls),
                hints=sum(c['hint'] for c in calls), rejected=sum(not r['ok'] for r in valid),
                skips=sum(r['tool'] == 'skip' for r in valid), drops=sum(len(r['drops']) for r in valid),
                applied=len(age), first_tick=sum(t == 200 for t in age),
                median_age_ms=median(age) if age else None,
                actor_step_ms=[round(v, 1) for v in np.percentile([r['ms'] for r in valid if r['actor']], [50,95])] if calls else [],
                tools=dict(Counter(r['tool'] for r in valid)))


def render(folder, run):
    frames = sorted(folder.glob(run['key'] + '_*.jpg'))
    if not frames:
        return
    sheet = Image.new('RGB', (4 * 360, ((len(frames)+3)//4) * 250), '#171717')
    draw = ImageDraw.Draw(sheet)
    for i, path in enumerate(frames):
        image = ImageOps.contain(Image.open(path), (358, 226))
        x, y = i % 4 * 360, i // 4 * 250
        sheet.paste(image, (x + (360-image.width)//2, y))
        draw.text((x+5, y+228), path.stem.split('_')[-1] + 's', fill='white')
    sheet.save(folder / (run['key'] + '.png'))


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    data = json.loads((folder / 'gameplay.json').read_text())
    print(data['gpu'], data['checks'])
    summary = {}
    for run in data['runs']:
        if 'failure' in run:
            print(run['failure'][-500:])
            continue
        summary[run['key']] = summarize(run['trace'])
        render(folder, run)
        print(run['key'], run['stats']['errors'], run['driver_error'], summary[run['key']])
    for variant in sorted({r['variant'] for r in data['runs']}):
        rows = [row for r in data['runs'] if r['variant'] == variant for row in r.get('trace', [])]
        summary[variant] = summarize(rows)
        print(variant, summary[variant])
    (folder / 'summary.json').write_text(json.dumps(summary, indent=2))
