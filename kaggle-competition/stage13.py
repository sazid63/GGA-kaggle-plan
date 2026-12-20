from pathlib import Path
import json,glob
m=json.load(open('expert-v13/kernel-metadata.json'))
n=json.load(open('expert-v13/'+m['code_file'],encoding='utf8'))
v9=json.load(open(glob.glob('v9-review/*ipynb')[0],encoding='utf8'))
p=Path('ab-v13');p.mkdir(exist_ok=True)
m.update(id='sajidhossain004/gga-apex-expert-ab13',title='GGA Apex Expert AB13',code_file='gga-apex-expert-ab13.ipynb')
cell=Path('trial13.py').read_text()+'\nBASE13='+repr(''.join(v9['cells'][8]['source']))+"""
import sys,types
assert MANAGER.ready()
base=types.ModuleType('apexbase9')
sys.modules[base.__name__]=base
base.__dict__.update(MANAGER=MANAGER, BackgroundCoach=BackgroundCoach,CoachConvo=CoachConvo,COACH_STATS=COACH_STATS)
exec(BASE13,base.__dict__)
records=[]
for seed in (313,314,315,316):
    arms=[('v9',base.MODEL_AGENT,base.BACKGROUND_COACH),('v13',MODEL_AGENT,BACKGROUND_COACH)]
    if seed%2:arms.reverse()
    for label,make,pool in arms:
        assert MANAGER.ready()
        row=trial13(make,seed,6)
        row.update(variant=label)
        records.append(row)
        print(row,flush=True)
        Path('/kaggle/working/paired13.json').write_text(json.dumps(records))
        deadline=time.monotonic()+35
        while not pool.available() and time.monotonic()<deadline:time.sleep(.2)
assert sum(r['skill_calls'] for r in records if r['variant']=='v13')>0
"""
compile(cell,'comparison','exec')
n['cells']=n['cells'][:28]+[dict(cell_type='code',source=cell,outputs=[],execution_count=None,metadata={})]
n['cells'][0]['source']='# Private paired paddle evaluation with Qwen enabled. Fixed decision grid, no competition submission.'
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
