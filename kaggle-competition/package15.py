import json,glob
from pathlib import Path
m=json.load(open('lean-v14b/kernel-metadata.json'))
n=json.load(open('lean-v14b/'+m['code_file'],encoding='utf8'))
p=Path('vision-v15');p.mkdir(exist_ok=True)
c=n['cells'];s=c[8]['source']
s=s.replace('def ctl_blobs(','def _old_blobs15(')
s=s.replace('for b in self.moving(min_n=1):','''live=self.moving(min_n=1) if self._prev is None or self._prev.shape!=self._cur.shape else ctl_blobs(_live_motion15(self._cur,self._prev,CTL_TOL),img=self._cur,static=self._static)
            for b in live:''')
assert s.count('for b in live:')==1
c[8]['source']=s+'\n'+Path('vision15.py').read_text()
c[0]['source']='# V15 | Controller vision\nFaster connected components and removal of old projectile locations on flat backgrounds.\n'+c[0]['source']
m.update(id='sajidhossain004/gga-apex-vision-v15',title='GGA Apex Vision V15',code_file='gga-apex-vision-v15.ipynb')
n['metadata']['kaggle']['isGpuEnabled']=True
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
