exec(open('verify13.py').read())
from gga import protocol as gp
from PIL import ImageDraw
def hand14(p,s,x,v,t,r):
    i=np.argmin(t[0])
    direction=-1 if x[0,i]>=p[0] else 1
    if p[0]<.12:direction=1
    if p[0]>.88:direction=-1
    out=np.zeros((1,3,11))
    out[0,1 if direction<0 else 2,:]=np.sign(_w14)
    return out
if sys.argv[3]=='rule':_features14=hand14
def play(seed):
 pending=0
 rng=np.random.default_rng(seed)
 W,H=400,250
 info=dict(width=W,height=H,description='Dodge falling projectiles to survive.',controls='Left and right arrow keys',fps=20,grid_frames=4)
 a=MODEL_AGENT();tools=gp.tools(W,H);p=.5;hits=calls=0
 sp=rng.uniform(.054,.094);half=rng.uniform(.031,.055)
 bg=tuple(map(int,rng.integers(0,55,3)));fg=tuple(map(int,rng.integers(140,255,3)))
 xs=rng.uniform(.12,.88,5);vs=rng.uniform(-.025,.025,5)
 ys=np.arange(5)*.15;speed=rng.uniform(.052,.102,5)
 for j in range(60):
  im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im)
  d.rectangle(((p-half)*W,208,(p+half)*W,220),fill=(90,215,235))
  for x,y in zip(xs,ys):
   box=(x*W-5,y*H-5,x*W+5,y*H+5)
   (d.ellipse if seed%2 else d.rectangle)(box,fill=fg)
  buf=io.BytesIO();im.save(buf,format='JPEG',quality=int(rng.integers(68,95)))
  obs=gp.Observation(image=buf.getvalue(),info=info,elapsed_s=j*.2,frame=j*4)
  action,_=a._step(obs,tools);gp.validate(action.tool,action.params,W,H)
  calls+=int(a.mode=='dodge14')
  keys=action.params.get('keys',[action.params.get('key')])
  if action.tool=='sequence':keys=action.params['steps'][0].get('keys',[])
  p=np.clip(p+sp*pending,half,1-half);pending=int("ArrowRight" in keys)-int("ArrowLeft" in keys)
  cross=(ys<.856)&(ys+speed>=.856)
  hits+=int(np.sum(cross&(abs(xs+vs*(.856-ys)/speed-p)<half+.0125)))
  ys+=speed;xs+=vs
  mask=ys>1;ys[mask]=0;xs[mask]=rng.uniform(.18,.82,mask.sum())
 assert not getattr(a,'_disabled14',False)
 return dict(seed=seed,hits=hits,calls=calls)
rows=[play(seed) for seed in range(500,520)]
json.dump(rows,open(sys.argv[2],'w'))
print(sum(r['hits'] for r in rows),sum(r['calls'] for r in rows))
