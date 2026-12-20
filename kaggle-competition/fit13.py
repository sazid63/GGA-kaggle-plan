import numpy as np,json
from sklearn.linear_model import LogisticRegression
sets={g:np.load('expert13_'+g+'.npy') for g in ('breakout','pong')}
rows=[];weights=[];report={}
for g,d in sets.items():
 a=d[d[:,0]%5!=0]
 w=np.exp(np.clip(a[:,4]*.45,-1,1))
 weights.extend(w/w.sum()*10000)
 rows.extend(a)
t=np.array(rows)
for name,w in [('plain',None),('weighted',weights)]:
 m=LogisticRegression(fit_intercept=False).fit(t[:,1:3],t[:,3],sample_weight=w)
 report[name]=dict(weights=m.coef_[0].tolist())
 for g,d in sets.items():
  v=d[d[:,0]%5==0]
  report[name][g]=[len(v),float(m.score(v[:,1:3],v[:,3])),float(np.mean(np.sign(v[:,1])==v[:,3]))]
def rollout(coef,threshold,seed):
 rng=np.random.default_rng(seed);n=4000
 p,x=rng.uniform(.12,.88,(2,n));vx=rng.uniform(-.075,.075,n)
 speed=rng.uniform(.04,.11,n);half=rng.uniform(.05,.12,n);steps=rng.integers(5,20,n)
 def bounce(u):return 1-abs(u%2-1)
 moves=np.zeros(n)
 for j in range(20):
  f=coef[0]*(bounce(x+j*vx)-p)+coef[1]*(bounce(x+steps*vx)-p)
  action=np.sign(f)*(abs(f)>threshold*half)*(j<steps)
  moves+=abs(action);p=np.clip(p+action*speed,half,1-half)
 hit=abs(bounce(x+steps*vx)-p)<=half
 return float(hit.mean()-.005*moves.mean()),float(hit.mean())
c=m.coef_[0]/m.coef_[0].sum()
best=max((rollout(c,h,31)[0],h) for h in np.arange(.15,1.05,.05))[1]
report.update(train=len(t),deadzone=best,policy=c.tolist(),test=rollout(c,best,81),before=rollout(c,0,81))
print(report)
json.dump(report,open('fit13.json','w'),indent=2)
