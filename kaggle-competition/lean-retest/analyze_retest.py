import collections, json, math, statistics, sys, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
from io import BytesIO

folder = Path('lean-retest-results')
folder.mkdir(exist_ok=True)
archive = Path(sys.argv[1])
with zipfile.ZipFile(archive) as z:
    data = json.loads(z.read('gameplay.json'))
    expected = {'v3':'085d1881b062861399d068e39b4276f7ee8c132337fd534d6082e01faccc31a6','lean':'f8b6589b3a6c59a26bd2eaa2c8ca129eeb86f2950047f829beee541cf57e5873'}
    assert data['source_sha256'] == expected and data['seconds']==20 and 'RTX PRO 6000' in data['gpu'].upper()
    games=['off_line','blarglike','asteroid_capitalist','cavebots']
    assert len(data['runs'])==16 and {(r['game'],r['variant'],r['rep']) for r in data['runs']} == {(g,v,i) for g in games for v in expected for i in (0,1)}
    print('Episode failures:',[r for r in data['runs'] if 'failure' in r])
    assert not any('failure' in r for r in data['runs'])
    assert not any(r['driver_error'] or r['stats']['errors'] for r in data['runs'])
    (folder/'gameplay.json').write_text(json.dumps(data,indent=2),encoding='utf8')
    for game in games:
        rs=sorted((r for r in data['runs'] if r['game']==game),key=lambda r:(r['rep'], r['variant']!='v3'))
        samples=[3,8,12,16,19]
        crop={'off_line':(72,73,155,119),'blarglike':(59,0,870,55),'asteroid_capitalist':(550,0,750,60),'cavebots':(0,795,1360,904)}[game]
        w,h=(270,70) if game!='cavebots' else (270,75)
        sheet=Image.new('RGB',(5*w, len(rs)*(h+29)),'#181818')
        draw=ImageDraw.Draw(sheet)
        for row,r in enumerate(rs):
            for col,sec in enumerate(samples):
                t=min(r['pictures'],key=lambda t:abs(t-sec))
                f=f'{r["key"]}_{t:05.2f}.jpg'
                with Image.open(BytesIO(z.read(f))) as im:
                    thumb=ImageOps.contain(im.crop(crop),(w-7,h-3))
                y=row*(h+29)
                sheet.paste(thumb,(col*w,y+18))
                draw.text((col*w+3,y+2),f'{r["variant"]} #{r["rep"]+1} at {t:.1f}s',fill='white')
        sheet.save(folder/f'{game}-hud.png')

def stats(runs):
    traces=[a for r in runs for a in r['trace'] if a['error']!='episode is stopped']
    non_skips=[a for a in traces if a['tool']!='skip']
    age=sorted((a['applied']-a['frame'])*50 for a in non_skips if a['ok'] and a['applied'] is not None and a['frame'] is not None)
    p95=lambda s: s[math.ceil(.95*len(s))-1] if s else None
    step=sorted(a['ms'] for a in traces if a['actor'])
    return {'non_skip':len(non_skips),'rejects':sum(not a['ok'] for a in traces),
            'turn_wait':sum(a['mode']=='turn-wait' for a in traces), 'actor_calls':sum(len(a['actor']) for a in traces),
            'applied':len(age),'action_delivery_median_ms':statistics.median(age) if age else None,
            'action_delivery_p95_ms':p95(age),'actor_step_median_ms':statistics.median(step) if step else None,
            'actor_step_p95_ms':p95(step),'errors':[a['error'] for a in traces if not a['ok']]}
summary={}
for v in expected:
    vdata=[r for r in data['runs'] if r['variant']==v]
    summary[v]={'overall':stats(vdata)}
    for g in games:
        summary[v][g]=stats([r for r in vdata if r['game']==g])
(folder/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
print(json.dumps(summary,indent=2))

