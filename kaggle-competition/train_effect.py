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
from sklearn.tree import DecisionTreeClassifier
train=['Breakout','Asteroids','Boxing','MsPacman','Seaquest']
data={}
for name in train+['Pong','SpaceInvaders','Frostbite','Qbert']:
 e=gym.make('ALE/'+name+'-v5',frameskip=4,repeat_action_probability=0.).unwrapped
 a=e.reset(seed=222)[0]; rows=[];prev=None
 for i in range(700):
  state=e.ale.cloneState()
  idle=e.step(0)[0].copy()
  e.ale.restoreState(state)
  b,_,done,trunc,_=e.step(int(rng.integers(1,e.action_space.n)))
  x,y=frame(a),frame(b)
  if prev is not None and np.abs(x-y).mean()<.004:
   causal=not np.array_equal(idle,b)
   d=np.abs(x-y).max(2);p=np.abs(x-prev).max(2)
   rows.append([d.max(),d.mean(),p.max(),p.mean(),np.maximum(d-p,0).max(),float((d>.05).sum()),np.minimum(d,p).mean(),causal,_local_change_v10(x,y)])
  prev=x
  a=e.reset()[0] if done or trunc else b
 data[name]=np.array(rows);e.close()
np.savez('action_pairs.npz',**data)
t=np.concatenate([data[n] for n in train])
model=DecisionTreeClassifier(max_depth=4,min_samples_leaf=35,random_state=42).fit(t[:,:7],t[:,7])
from sklearn.tree import export_text
print(export_text(model,decimals=6))
for n,a in data.items():
 if n in train:continue
 mask=model.predict_proba(a[:,:7])[:,1]>=.7
 y=a[:,7]==1
 print(n,len(a),y.sum(),[(int((y&m).sum()),int((~y&m).sum())) for m in [a[:,8]>0,mask]])
