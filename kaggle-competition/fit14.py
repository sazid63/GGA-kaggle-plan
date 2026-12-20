from itertools import product
import numpy as np,json
from sklearn.linear_model import LogisticRegression
exec(open('features14.py').read())
acts=np.array([0,-1,1])
plans=acts[np.array(list(product(range(3),repeat=3)))]
def expert(p,s,x,v,t,r):
    q=p[:,None];cost=np.zeros((len(p),27))
    for j in range(3):
        q=np.clip(q+s[:,None]*plans[:,j],.04,.96)
        dist=np.abs(q[:,:,None]-(x+v*t)[:,None,:])-r[:,None,:]
        use=((t>j-.35)&(t<=j+1.0))[:,None,:]
        cost+=(np.where(use,(dist<0)*10+np.maximum(.05-dist,0)*5,0).sum(2)+.008*np.abs(plans[:,j])+.01*np.abs(q-.5))*.88**j
    return cost.argmin(1)//9
def episode(seed,n,w=None,teach=False):
    rng=np.random.default_rng(seed)
    p=rng.uniform(.12,.88,n);s=rng.uniform(.045,.105,n)
    x=rng.uniform(.1,.9,(n,5));v=rng.uniform(-.035,.035,x.shape)
    t=rng.uniform(0,6,x.shape);r=rng.uniform(.045,.082,x.shape)
    data=[];hits=0
    for j in range(24):
        f=_features14(p,s,x,v,t,r)
        if teach:
            label=expert(p,s,x,v,t,r)
            diff=f[np.arange(n),label,None,:]-f
            data.append(diff[np.arange(3)!=label[:,None]])
        action=label if w is None else (f@w).argmax(1)
        p=np.clip(p+s*acts[action],.04,.96)
        hits+=(((t>0)&(t<=1))&(np.abs(p[:,None]-x-v*t)<r)).sum()
        x+=v;t-=1
        m=t<=0
        t[m]=rng.uniform(4,8,m.sum());x[m]=rng.uniform(.12,.88,m.sum())
    return data,float(hits/n)
if __name__=='__main__':
    X=[];w=None;out=[]
    for i in range(3):
        d,_=episode(100+i,320,w,True);X.extend(d)
        z=np.concatenate(X)
        clf=LogisticRegression(fit_intercept=False,C=100,max_iter=300)
        w=clf.fit(np.vstack([z,-z]),np.repeat([1,0],len(z))).coef_[0]
        out.append(w.tolist())
    metrics=[episode(734,1500,np.array(a))[1] for a in [np.zeros(11),out[0],out[-1]]]
    print(metrics)
    json.dump(dict(weights=out,hits=metrics),open('fit14.json','w'),indent=2)
