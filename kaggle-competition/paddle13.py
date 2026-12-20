# Learned from JAT expert demonstrations. All inputs are visible pixels or public controls.
def _paddle13(agent,frame,info,el):
    brief=str(info.get('description','')).lower()
    keys=str(info.get('controls','')).lower()
    if not re.search(r'\b(paddle|bat|racket)\b',brief) or 'ball' not in brief or 'arrow' not in keys:
        return
    if not ('left' in keys and 'right' in keys) or re.search('mouse|drag|reversed',keys):
        return
    import cv2
    a=np.asarray(frame.resize((320,200)),dtype=np.int16)
    bg=np.median(a[::10,::10],axis=(0,1))
    mask=(np.abs(a-bg).max(2)>55).astype('uint8')
    if mask.mean()>.45:return
    _,_,stats,_=cv2.connectedComponentsWithStats(mask)
    pads=[]; balls=[]
    for x,y,w,h,n in stats[1:]:
        if y>=150 and 14<=w<=95 and 2<=h<=13 and w>=3*h and n>.65*w*h:
            pads.append(((x+w*.5)/320,y/200,w/640))
        if 50<y<192 and 2<=w<=13 and 2<=h<=12 and .45<=w/h<=2.3 and n>.44*w*h:
            balls.append(((x+w*.5)/320,(y+h*.5)/200))
    if len(pads)!=1 or len(balls)!=1:
        agent._track13=None
        return
    p,py,half=pads[0];x,y=balls[0]
    prev=agent._track13
    agent._track13=(el,x,y)
    if not prev or not 0<el-prev[0]<=.65:return
    _,u,v=prev
    if not .004<y-v<.22 or abs(x-u)>.22 or y>=py:return
    target=1-abs((x+(x-u)*(py-y)/(y-v))%2-1)
    a,b,h=_skill13
    err=a*(x-p)+b*(target-p)
    if abs(err)<h*half:return 'wait'
    return 'hold ArrowRight 160' if err>0 else 'hold ArrowLeft 160'
