from pathlib import Path
import json,numpy as np
from skill12 import score12
p=Path('skill-v12');p.mkdir(exist_ok=True)
m=json.load(open('retry-v11/kernel-metadata.json'))
n=json.load(open('retry-v11/'+m['code_file'],encoding='utf8'))
m.update(id='sajidhossain004/gga-apex-skill-v12',title='GGA Apex Skill V12',code_file='gga-apex-skill-v12.ipynb')
c=n['cells']
c[0]['source']='# Apex v12 | Action feedback\nTrained offline on public Farama ALE environments (https://ale.farama.org/) including '+', '.join(json.load(open('eval12.json'))['titles'])+'. Fixed classifier embedded below. Gives a single extra opportunity per screen and command when subtle movement may be caused by player input. No emulator or training data required at inference.'
s=c[8]['source']
s=s[:s.index('tree_v11=')]+Path('skill12.py').read_text()+'\n'+s[s.index('def _small(frame):'):]
s=s.replace('_local_change_v10(small, self.prev_small) and _effect_v11(self._prior, self.prev_small, small)','retry12(self._prior, self.prev_small, small)')
assert s.count('retry12(')==2 and '_local_change_v10' not in s
c[8]['source']=s
a=np.load('v12_pairs.npz')['Breakout'][:,:11]
hi=max(a,key=score12).tolist();lo=min(a,key=score12).tolist()
assert score12(hi)>.7 and score12(lo)<.7
check=f"""assert len(_trees12)==16
assert abs(score12({hi})-{score12(hi)}) < 1e-6
assert abs(score12({lo})-{score12(lo)}) < 1e-6
print('Apex v12 offline skill loaded and verified')
"""
c[27]['source']=check+c[27]['source'][c[27]['source'].index('# 5. Pre-serve'):]
for i,a in enumerate(c):
 if a['cell_type']=='code':
  z=''.join(a['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
