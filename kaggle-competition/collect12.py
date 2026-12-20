from retry_probe import frame,gym,np,json
from multiprocessing import Pool
train='Breakout Asteroids Boxing MsPacman Seaquest Pong SpaceInvaders Frostbite Qbert BeamRider BankHeist Amidar Enduro BattleZone Venture Centipede'.split()
test='Assault Riverraid Hero Krull Kangaroo DemonAttack'.split()
def features12(prev,x,y):
 d=np.abs(x-y).max(2);p=np.abs(x-prev).max(2)
 return [d.max(),d.mean(),p.max(),p.mean(),np.maximum(d-p,0).max(),(d>.05).sum(),np.minimum(d,p).mean(),(d>.15).sum(),np.minimum(d[:,1:],d[:,:-1]).max(),np.minimum(d[1:],d[:-1]).max(),np.abs(d-p).mean()]
def collect(name):
 e=gym.make('ALE/'+name+'-v5',frameskip=4,repeat_action_probability=0.).unwrapped
 data=[]
 for seed in (127,329):
  rng=np.random.default_rng(seed)
  x=frame(e.reset(seed=seed)[0]);prev=None
  for j in range(480):
   if j%3==0:act=int(rng.integers(1,e.action_space.n))
   state=e.ale.cloneState()
   idle=e.step(0)[0].copy()
   e.ale.restoreState(state)
   b,r,end,trunc,_=e.step(act)
   y=frame(b)
   if prev is not None and np.abs(x-y).mean()<.004:
    data.append(features12(prev,x,y)+[int(np.any(idle!=b))])
   prev,x=x,y
   if end or trunc:x=frame(e.reset()[0]);prev=None
 e.close()
 print(name,len(data),flush=True)
 return np.asarray(data).reshape(-1,12)
if __name__=='__main__':
 with Pool(4) as p:ds=dict(zip(train+test,p.map(collect,train+test,chunksize=1)))
 np.savez('v12_pairs.npz',**ds)
