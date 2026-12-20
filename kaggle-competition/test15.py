exec(open('verify13.py').read())
import cv2
rng=np.random.default_rng(77)
def desc(bs):return [(b.x,b.y,b.w,b.h,b.n,b.rgb,b.static) for b in bs]
times=[[],[]]
for i in range(240):
 m=rng.random((140,250))<(.001,.004,.02,.1,.5)[i%5]
 im=rng.integers(0,256,(140,250,3),dtype=np.int16)
 st=rng.random(m.shape)<.6
 res=[]
 for j,fn in enumerate((_old_blobs15,ctl_blobs)):
  t=time.perf_counter();b=fn(m,limit=8,min_n=2,img=im,static=st);times[j].append((time.perf_counter()-t)*1000)
  res.append(desc(b))
 assert res[0]==res[1],i
print('median and p95 ms',np.percentile(times,[50,95],axis=1))
new=globals()['ctl_blobs']
out={}
for size in [250,320,384]:
 CTL_VIEW=size
 totals=np.zeros((2,4))
 for i in range(300):
  bg=tuple(map(int,rng.integers(0,70,3)))
  fg=tuple(map(int,rng.integers(160,255,3)))
  x,y=map(int,rng.integers([90,90],[1450,800]))
  dx,dy=rng.choice([-1,1],2)*rng.integers(24,62,2)
  side=[4,6,8,12,16][i%5]
  pics=[]
  for u,v in [(x-dx,y-dy),(x,y)]:
   im=Image.new('RGB',(1600,900),bg);im.paste(fg,(int(u),int(v),int(u+side),int(v+side)))
   buf=io.BytesIO();im.save(buf,'JPEG',quality=int(rng.integers(65,96)))
   pics.append(ctl_view(Image.open(buf)))
  prev,cur=pics
  state=CtlState(cur,prev,{},.2,1,'')
  for j,bs in enumerate([state.moving(),state.projectiles()]):
   correct=[b for b in bs if abs(b.x-(x+side/2)*999/1600)<10 and abs(b.y-(y+side/2)*999/900)<15]
   totals[j]+=[bool(correct),len(bs)-len(correct),bool(correct and bs[0] in correct),bool(state.find(fg))]
 out[size]=totals.tolist()
 print(size,totals,flush=True)
json.dump(dict(timings=np.percentile(times,[50,95],axis=1).tolist(),tests=out),open('vision15.json','w'))
