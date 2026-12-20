exec(open('verify13.py').read())
sys.path.insert(0,'.gga-train')
import gymnasium as gym,ale_py
from gga import protocol as gp
gym.register_envs(ale_py)
e=gym.make('ALE/Breakout-v5',frameskip=4,repeat_action_probability=.25)
info=dict(width=160,height=210,description='Return the ball with the paddle to clear the bricks.',controls='Left and right arrow keys move, Space to serve.',fps=20,grid_frames=4)
tools=gp.tools(160,210)
results=[]
for seed in range(720,730):
 a=MODEL_AGENT();img=e.reset(seed=seed)[0];score=0;calls=0;fire=True
 for j in range(420):
  buf=io.BytesIO();Image.fromarray(img).save(buf,format='JPEG',quality=90)
  obs=gp.Observation(image=buf.getvalue(),info=info,elapsed_s=j*.2,frame=j*4)
  act,_=a._step(obs,tools);gp.validate(act.tool,act.params,160,210)
  calls+=int(a.mode=='expert13')
  keys=act.params.get('keys',[act.params.get('key')])
  if act.tool=='sequence':keys=act.params['steps'][0].get('keys',[])
  action=1 if fire or 'Space' in keys else 2 if 'ArrowRight' in keys else 3 if 'ArrowLeft' in keys else 0
  life=e.unwrapped.ale.lives()
  img,r,end,trunc,_=e.step(action);score+=r;fire=e.unwrapped.ale.lives()<life
  if end or trunc:break
 results.append(dict(seed=seed,score=score,steps=j+1,calls=calls));print(results[-1],flush=True)
json.dump(results,open(sys.argv[2],'w'))
