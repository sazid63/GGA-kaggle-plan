import sys,io,json,time
sys.path.insert(0,'.gga-train')
import gymnasium as gym,ale_py,numpy as np
from PIL import Image
from sklearn.linear_model import LogisticRegression
gym.register_envs(ale_py)
rng=np.random.default_rng(123)
def small(a,q):
 b=io.BytesIO()
 Image.fromarray(a).save(b,'JPEG',quality=int(q))
 return np.asarray(Image.open(b).resize((64,36),Image.BILINEAR),np.float32)/255
def features(x,y):
 d=np.abs(x[4:-3]-y[4:-3]).max(axis=2)
 return np.array([d.max(),(d[:,1:]+d[:,:-1]).max(),(d[1:]+d[:-1]).max(),d.mean()])
def samples(name):
 e=gym.make('ALE/'+name+'-v5',frameskip=4)
 a,_=e.reset(seed=78)
 out=[]
 for i in range(360):
  b,_,done,trunc,_=e.step(1 if i%13==0 else int(rng.integers(e.action_space.n)))
  x=small(a,85)
  for z in [b,a]:
   y=small(z,rng.choice([70,80,85,90,95]))
   n=(np.abs(a[26:190].astype(int)-z[26:190]).max(2)>45).sum()
   if n==0 or n>=18:out.append([*features(x,y),np.abs(x-y).mean(),int(n>=18)])
  a=e.reset()[0] if done or trunc else b
 e.close()
 return np.array(out)
train=['Breakout','Asteroids','Boxing','MsPacman','Seaquest']
test=['Pong','SpaceInvaders','Frostbite','Qbert']
t=np.concatenate([samples(n) for n in train])
t=t[t[:,4]<.004]
m=LogisticRegression(C=1000,max_iter=500).fit(t[:,:4],t[:,5])
w=m.coef_[0];b=m.intercept_[0]
cut=max(5,float((t[t[:,5]==0,:4]@w+b).max()+1))
report=dict(weights=w.tolist(),bias=float(b),cut=cut,train=train,training_pairs=len(t),test={})
for name in test:
 s=samples(name);old=s[:,4]>=.004; new=old|(s[:,:4]@w+b>=cut); y=s[:,5]==1
 report['test'][name]=[int(v.sum()) for v in [y,~y,y&~old,y&~new,~y&old,~y&new]]
print(report)
json.dump(report,open('motion_eval.json','w'),indent=2)
