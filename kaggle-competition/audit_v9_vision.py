import glob,json,threading,time,io
from PIL import ImageDraw
c=json.load(open(glob.glob('v9-review/*ipynb')[0],encoding='utf8'))['cells']
MANAGER=None
for i in [6,8]:exec(''.join(c[i]['source']))
rng=np.random.default_rng(77)
results=[]
for size in [2,4,8,12,16,24]:
 rows=[]
 for i in range(30):
  im=Image.new('RGB',(1600,900),(30,34,42))
  x,y=rng.integers([50,50],[1480,800])
  col=(245,60,50)
  ImageDraw.Draw(im).rectangle((x,y,x+size-1,y+size-1),fill=col)
  buf=io.BytesIO();im.save(buf,'JPEG',quality=85);frame=Image.open(buf).convert('RGB')
  base=Image.new('RGB',im.size,(30,34,42))
  row=[float(np.abs(_small(frame)-_small(base)).mean())>=FROZEN_EPS]
  for CTL_VIEW in [250,384,512]:
   t=time.perf_counter()
   cur=ctl_view(frame)
   state=CtlState(cur,np.broadcast_to(np.array([30,34,42],dtype=np.int16),cur.shape),{},.5,1,'')
   row.extend([bool(state.find(col)),bool(state.moving()),(time.perf_counter()-t)*1000])
  rows.append(row)
 results.append([size,*np.mean(rows,axis=0).tolist()])
 print(size,np.round(results[-1][1:],3))
json.dump(dict(columns=['size','global']+[str(i)+k for i in [250,384,512] for k in ['find','moving','ms']],results=results),open('v9_vision_audit.json','w'),indent=2)
