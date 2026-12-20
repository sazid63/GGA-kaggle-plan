import sys,json,glob,io
sys.path.insert(0,'.gga-train')
import numpy as np, gymnasium as gym,ale_py
from PIL import Image
gym.register_envs(ale_py)
s=json.load(open(glob.glob('motion-v10/*ipynb')[0],encoding='utf8'))['cells'][8]['source']
exec(s[s.index('def _local_change_v10'):s.index('def _screen_key')])
def frame(x):
 b=io.BytesIO();Image.fromarray(x).save(b,'JPEG',quality=85)
 return _small(Image.open(b))
rng=np.random.default_rng(290);results={}
for name in ['Pong','SpaceInvaders','Frostbite','Qbert']:
 e=gym.make('ALE/'+name+'-v5',frameskip=4,repeat_action_probability=0.).unwrapped
 a=e.reset(seed=222)[0]; counts=np.zeros(4,int)
 for i in range(300):
  state=e.ale.cloneState()
  idle=e.step(0)[0].copy()
  e.ale.restoreState(state)
  b,_,done,trunc,_=e.step(int(rng.integers(1,e.action_space.n)))
  x,y=frame(a),frame(b)
  if np.abs(x-y).mean()<.004:
   causal=not np.array_equal(idle,b)
   counts[(0 if causal else 2)+int(_local_change_v10(x,y))]+=1
  a=e.reset()[0] if done or trunc else b
 results[name]=counts.tolist();e.close()
print(results)
json.dump(dict(columns=['effective_rejected','effective_rescued','ineffective_rejected','ineffective_rescued'],results=results),open('motion_causal.json','w'),indent=2)
