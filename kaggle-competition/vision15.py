def _live_motion15(cur,prev,tol):
    mask=ctl_motion_mask(cur,prev,tol)
    if not mask.any() or mask.mean()>.12:return mask
    # On flat playfields, reject pixels that returned to the background.
    sample=cur[::6,::6]
    bg=_np.median(sample.reshape(-1,3),axis=0).astype(_np.int16)
    if (_np.abs(sample-bg).max(2)<16).mean()<.65:return mask
    mask[mask]=_np.abs(cur[mask]-bg).max(1)>tol*.65
    return mask

def ctl_blobs(mask,limit=24,min_n=1,img=None,static=None):
    if _np.count_nonzero(mask)<48 or limit<=0:
        return _old_blobs15(mask,limit,min_n,img,static)
    import cv2
    h,w=mask.shape
    count,labels,stats,centers=cv2.connectedComponentsWithStatsWithAlgorithm(
        mask.astype('uint8'),4,cv2.CV_32S,cv2.CCL_SAUF)
    ids=_np.argsort(-stats[1:,4],kind='stable')[:limit]+1
    ids=ids[stats[ids,4]>=min_n]
    if not len(ids):return []
    idx=labels[mask]
    if img is not None:
        pixels=img[mask]
        rgb=_np.stack([_np.bincount(idx,weights=pixels[:,b],minlength=count)[ids] for b in range(3)],axis=1)//stats[ids,4,None]
    else:rgb=[(0,0,0)]*len(ids)
    frozen=_np.bincount(idx,weights=static[mask],minlength=count) if static is not None else None
    result=[]
    for i,c in zip(ids,rgb):
        x,y=centers[i];_,_,bw,bh,n=map(int,stats[i])
        result.append(Blob(round(float(x)*999/max(1,w-1)),round(float(y)*999/max(1,h-1)),max(1,round(bw*1000/w)),max(1,round(bh*1000/h)),n,c,frozen is not None and frozen[i]>=.7*n))
    return result
