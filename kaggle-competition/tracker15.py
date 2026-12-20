exec(open('verify13.py').read())
sys.path.insert(0,'.gga-train')
import gymnasium as gym,ale_py
gym.register_envs(ale_py)
rng=np.random.default_rng(1515)
fast=ctl_blobs
out={}
for game in ['SpaceInvaders','Assault','DemonAttack','Riverraid']:
 e=gym.make('ALE/'+game+'-v5')
 e.reset(seed=51);frames=[]
 for i in range(85):
  b,_,done,trunc,_=e.step(int(rng.integers(1,e.action_space.n)))
  frames.append(Image.fromarray(b).resize((720,480),Image.NEAREST))
  if done or trunc:e.reset()
 e.close()
 for CTL_VIEW,ctl_blobs in [(250,_old_blobs15),(250,fast),(320,fast),(384,fast)]:
  ts=[];proj=[];tracker=CtlTracker()
  for i,frame in enumerate(frames):
   start=time.perf_counter()
   cur=ctl_view(frame)
   tracker.update(cur,.2*i)
   state=CtlState(cur,tracker.prev,{},i*.2,i,'',tracker)
   proj.append(len(state.projectiles()))
   ts.append((time.perf_counter()-start)*1000)
  key=game+str(CTL_VIEW)+ctl_blobs.__name__
  out[key]=[round(float(x),2) for x in [np.median(ts),np.percentile(ts,95),np.mean(proj)]]
  print(key,out[key],flush=True)
json.dump(out,open('tracker15.json','w'))
