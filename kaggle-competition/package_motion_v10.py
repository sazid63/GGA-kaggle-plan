from pathlib import Path
import json
p=Path('motion-v10');p.mkdir(exist_ok=True)
m=json.load(open('v9-review/kernel-metadata.json'))
n=json.load(open('v9-review/'+m['code_file'],encoding='utf8'))
m.pop('id_no')
m.update(id='sajidhossain004/gga-apex-motion-v10',title='GGA Apex Motion V10',code_file='gga-apex-motion-v10.ipynb',docker_image=json.load(open('v7-review/kernel-metadata.json'))['docker_image'])
r=json.load(open('motion_eval.json'))
c=n['cells']
c[0]['source']='# Apex Generalist | Motion v10\nV9 with a small motion classifier trained on Farama ALE (https://ale.farama.org/). Training games '+', '.join(r['train'])+'. Used only for action rejection.\n'
s=''.join(c[8]['source'])
fn=f"""def _local_change_v10(x,y):
    d=np.abs(x[4:-3]-y[4:-3]).max(axis=2)
    feats=(d.max(),(d[:,1:]+d[:,:-1]).max(),(d[1:]+d[:-1]).max(),d.mean())
    return np.dot(feats,{r['weights']}) + ({r['bias']}) >= {r['cut']}

"""
s=s.replace('def _small(frame):',fn+'def _small(frame):').replace("            e['active'] = max(e['active'], active)","""            e['active'] = max(e['active'], active)
            if e['active'] < FROZEN_EPS and _local_change_v10(small, self.prev_small):
                e['local_change'] = True""").replace("and e['active'] < FROZEN_EPS:","and e['active'] < FROZEN_EPS and not e.get('local_change'):")
assert s.count('local_change')==4
c[8]['source']=s
c[27]['source']="""_x=np.zeros((36,64,3),np.float32)
assert not _local_change_v10(_x,_x)
_y=_x.copy()
_y[16:18,25:27]=.5
assert _local_change_v10(_x,_y)
"""+''.join(c[27]['source'])
for i,a in enumerate(c):
 if a['cell_type']=='code':
  a.update(outputs=[],execution_count=None)
  z=''.join(a['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
