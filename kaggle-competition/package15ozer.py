from pathlib import Path
import json,re,glob,ast
p=Path('vision-v15-ozer');p.mkdir(exist_ok=True)
m=json.load(open('vision-v15/kernel-metadata.json'))
n=json.load(open('vision-v15/'+m['code_file'],encoding='utf8'))
ref=json.load(open(glob.glob('ozer-latest/*.ipynb')[0],encoding='utf8'))
o=''.join(ref['cells'][13]['source'])
def read(s,key):return re.search('^'+key+r'\s*=\s*([0-9.]+)',s,re.M).group(1)
c=n['cells'];s=c[8]['source']
for key in ['TURN_SETTLE_S','TURN_SETTLE_MAX_S','TURN_QUIET_S','TURN_LIVE_EPS','DIFF_EPS','DIFF_MIN_SHARE','CTL_PLAN_EVERY_S']:
 old=read(s,key);new=read(o,key)
 print(key,old,new)
 s,num=re.subn('^'+key+r'\s*=\s*[0-9.]+',key+' = '+new,s,flags=re.M)
 assert num==1
s=s.replace('Never walk into walls, and never repeat a move that changed nothing."""','''Avoid walls. If a move had no effect, change direction or key. Prefer reachable new tiles, floor advances and score gains."""''')
assert 'Prefer reachable' in s
s=s.replace('el > self.turn_until + 3.0 and not _turn_based(info)', 'el > self.turn_until + TURN_QUIET_S + 0.6 and not _turn_based(info)')
c[8]['source']=s
c[0]['source']="""# Apex Vision V15 | Özer timing experiment
Reference [Ertuğrul Özer, GGA Agent 0.429+](https://www.kaggle.com/code/ozertuu/gga-agent-0-429). Based on the original Apex V15. Uses the reference's turn timing, visual difference thresholds, and active controller review interval. Retains the Apex offline skills and validity checks. This variant has no leaderboard score.
"""+''.join(c[0]['source'])
c[27]['source']="""assert (TURN_SETTLE_S,TURN_SETTLE_MAX_S,TURN_QUIET_S,TURN_LIVE_EPS)==(.8,3.,3.,.008)
assert CTL_PLAN_EVERY_S==6 and DIFF_MIN_SHARE==.0005 and DIFF_EPS==24
assert 'Prefer reachable' in SYSTEM_ACT and 'Prefer reachable' in SYSTEM_PLAN
"""+''.join(c[27]['source'])
m.update(id='sajidhossain004/gga-apex-vision-v15-ozer',title='GGA Apex Vision V15 Ozer',code_file='gga-apex-vision-v15-ozer.ipynb')
for i,a in enumerate(c):
 if a['cell_type']=='code':
  z=''.join(a['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
