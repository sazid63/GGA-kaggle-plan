import io,time,json
import numpy as np
from PIL import Image,ImageDraw
from gga import protocol as gp
def trial13(make,seed,num):
    rng=np.random.default_rng(seed)
    W,H=640,400
    info=dict(width=W,height=H,description='Catch the incoming ball with your paddle at the bottom. Each catch gives a point.',controls='Left and right arrow keys move the paddle.',fps=20,grid_frames=4)
    tools=gp.tools(W,H);a=make()
    hits=0;calls=0;timings=[];p=.5;steps=0
    for k in range(num):
        x=rng.uniform(.12,.88);v=rng.uniform(-.074,.074);N=int(rng.integers(7,15))
        half=rng.uniform(.055,.105);speed=rng.uniform(.046,.095)
        for j in range(N):
            u=1-abs((x+v*j)%2-1);y=.3+.56*j/N
            im=Image.new('RGB',(W,H),(20,25,47));d=ImageDraw.Draw(im)
            d.rectangle(((p-half)*W,344,(p+half)*W,355),fill=(85,240,197))
            d.ellipse((u*W-6,y*H-6,u*W+6,y*H+6),fill=(255,225,80))
            d.text((20,18),'Catches '+str(hits),fill='white')
            buf=io.BytesIO();im.save(buf,format='JPEG',quality=86)
            obs=gp.Observation(image=buf.getvalue(),info=info,elapsed_s=steps*.2,frame=steps*4)
            start=time.perf_counter()
            act,_=a._step(obs,tools)
            timings.append((time.perf_counter()-start)*1000)
            gp.validate(act.tool,act.params,W,H)
            calls+=int(a.mode=='expert13')
            keys=act.params.get('keys',[act.params.get('key')])
            if act.tool=='sequence':keys=act.params['steps'][0].get('keys',[])
            p=float(np.clip(p+speed*(int('ArrowRight' in keys)-int('ArrowLeft' in keys)),half,1-half))
            steps+=1
        hits+=int(abs(p-(1-abs((x+v*N)%2-1)))<=half)
    return dict(seed=seed,catches=hits,attempts=num,skill_calls=calls,steps=steps,p95_ms=float(np.percentile(timings,95)))
