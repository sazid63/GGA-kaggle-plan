from pathlib import Path
import json
m=json.load(open('expert-v14/kernel-metadata.json'))
n=json.load(open('expert-v14/'+m['code_file'],encoding='utf8'))
p=Path('lean-v14b');p.mkdir(exist_ok=True)
m.update(id='sajidhossain004/gga-apex-lean-v14b',title='GGA Apex Lean V14b',code_file='gga-apex-lean-v14b.ipynb')
c=n['cells'];s=c[8]['source']
s=s[:s.index('_w14=')]+s[s.index('def _dodge14('):]
s=s[:s.index('    dx=abs(p-old[1])')]+"""    x=min(threats,key=lambda item:item[2])[0]
    right=p<.12 or (p<=.88 and x<p)
    return 'hold ArrowRight 160' if right else 'hold ArrowLeft 160'
"""
c[8]['source']=s.replace('        self._speed14=.07\n','')
c[0]['source']=c[0]['source'].replace('V14 |','V14b |').replace('trained by imitation of a short-horizon simulator','using the lower-hit heuristic from paired local tests')
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
exec(open('regression14.py').read())
assert base.items()<=library(p/m['code_file']).items()
print(sum(len(''.join(a['source']).encode()) for a in c if a['cell_type']=='code')-290360)
