import sys,json,glob,io,hashlib
sys.path.insert(0,'.gga-train')
import numpy as np,gymnasium as gym,ale_py
from PIL import Image
gym.register_envs(ale_py)
s=json.load(open(glob.glob('motion-v10/*ipynb')[0],encoding='utf8'))['cells'][8]['source']
exec(s[s.index('def _local_change_v10'):s.index('def _jpeg_of')])
tree=json.load(open('effect_tree.json'))
def effect(prev,x,y):
 if prev is None:return False
 d=np.abs(x-y).max(2);p=np.abs(x-prev).max(2)
 f=[d.max(),d.mean(),p.max(),p.mean(),np.maximum(d-p,0).max(),(d>.05).sum(),np.minimum(d,p).mean()]
 i=0
 while tree['left'][i]!=-1:
  i=tree['left' if f[tree['feature'][i]]<=tree['cut'][i] else 'right'][i]
 return tree['prob'][i]>=tree['threshold']
def frame(x):
 b=io.BytesIO();Image.fromarray(x).save(b,'JPEG',quality=85)
 return _small(Image.open(b))
def run(name):
 e=gym.make('ALE/'+name+'-v5',frameskip=4,repeat_action_probability=0.)
 rows=[]
 for seed in range(810,822):
  rng=np.random.default_rng(seed)
  schedule=[rng.permutation(np.arange(1,e.action_space.n)) for _ in range(150)]
  for mode in ['v9','retry']:
   x=frame(e.reset(seed=seed)[0]);prev=None;dead=set();seen=set();score=reject=0
   for j in range(600):
    k=_screen_key(x);opts=schedule[j//4]
    a=next((int(a) for a in opts if (k,a) not in dead),int(opts[0]))
    reject+=int(a!=opts[0])
    obs,r,end,trunc,_=e.step(a);score+=r;y=frame(obs)
    if np.abs(x-y).mean()<.004:
     if mode=='retry' and (k,a) not in seen and _local_change_v10(x,y) and effect(prev,x,y):
      seen.add((k,a))
     else:dead.add((k,a))
    prev,x=x,y
    if end or trunc:break
   rows.append([seed,mode,score,reject,j+1])
 e.close()
 json.dump(rows,open('retry_'+name+'.json','w'))
 print(name,np.array([row[2:4] for row in rows]).reshape(-1,2,2).mean(0),flush=True)
if __name__=='__main__':
 from multiprocessing import Pool
 with Pool(4) as pool:pool.map(run,['Pong','SpaceInvaders','Qbert','Frostbite','BeamRider','BankHeist','Amidar','Enduro'])
