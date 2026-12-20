# Each row is one candidate action. Only relative positions and velocities enter the policy.
def _features14(p,s,x,v,t,r):
    moves=np.array([0.,-1.,1.])[None,:]
    a=np.clip(p[:,None]+s[:,None]*moves,.04,.96)
    impact=x+v*t
    margin=np.abs(a[:,:,None]-impact[:,None,:])-r[:,None,:]
    cols=[np.abs(a-.5),np.abs(a-p[:,None])]
    for lo,hi in ((-.35,1.45),(1.45,2.5),(2.5,4.1)):
        nearest=np.where(((t>lo)&(t<=hi))[:,None,:],margin,.25).min(2)
        cols.extend([np.minimum(nearest,.12),np.maximum(.035-nearest,0),np.maximum(-nearest,0)])
    return np.stack(cols,axis=-1)
