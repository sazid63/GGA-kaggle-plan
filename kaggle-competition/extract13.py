import numpy as np, pyarrow.parquet as pq,io,json
from PIL import Image
from sklearn.linear_model import LogisticRegression
def extract(game):
 rows=[]
 for ep,batch in enumerate(pq.ParquetFile(game+'.parquet').iter_batches(1)):
  if ep>=(20 if game=='breakout' else 65):break
  b=batch.to_pylist()[0]
  future=np.convolve(b['rewards'][::-1],.98**np.arange(48))[:len(b['rewards'])][::-1]
  for i,(im,act) in enumerate(zip(b['image_observations'],b['discrete_actions'])):
   if act not in (2,3,4,5):continue
   a=np.asarray(Image.open(io.BytesIO(im['bytes'])))
   if game=='breakout':
    pad=np.where(a[75,5:79,3]>30)[0]+5; z=a[37:74,5:79];offset=37;lo=5;hi=79
   else:
    pad=np.where(a[15:76,74:77,3].max(1)>120)[0]+15;z=a[15:76,33:74].transpose(1,0,2);offset=33;lo=15;hi=77
   if not 3<=len(pad)<=12:continue
   pts=[]
   for k in (2,3):
    q=np.argwhere(z[:,:,k]>(20 if game=='breakout' else 140))
    if not 1<=len(q)<=16:break
    pts.append(q.mean(0)+[offset,lo])
   if len(pts)!=2:continue
   (y0,x0),(y,x)=pts
   if y<=y0 or abs(x-x0)>9:continue
   proj=x+(x-x0)*(75-y)/(y-y0)
   proj=hi-abs((proj-lo)%(2*(hi-lo))-(hi-lo))
   side=1 if act in (2,4) else -1
   if game=='pong':side*=-1
   rows.append([ep,(x-pad.mean())/(hi-lo),(proj-pad.mean())/(hi-lo),side,future[i]])
 d=np.array(rows);print(game,len(d),d.mean(0),flush=True);np.save('expert13_'+game,d)
if __name__=='__main__':
 import sys
 extract(sys.argv[1])
