def _dodge14(agent,frame,info,el):
    brief=str(info.get('description','')).lower()
    ctrl=str(info.get('controls','')).lower()
    if not (re.search(r'\b(dodge|avoid|evade)\b',brief) and re.search(r'falling|incoming|projectiles|bullets',brief)
            and all(k in ctrl for k in ('left','right','arrow')) and not re.search(r'fire|shoot|click|mouse|jump|revers|up|down',ctrl)
            and not re.search('paddle|collect|catch|pickup',brief)):return
    import cv2
    a=np.asarray(frame.resize((320,200)),dtype=np.int16)
    mask=(np.abs(a-np.median(a[::12,::12],axis=(0,1))).max(2)>55).astype('uint8')
    if mask.mean()>.14:return
    stats=cv2.connectedComponentsWithStats(mask)[2]
    if len(stats)>60:return
    pads=[];points=[]
    for x,y,w,h,n in stats[1:]:
        if n<.4*w*h:continue
        if 147<y<192 and 16<=w<=52 and 6<=h<=23 and w>=h*1.3:
            pads.append(((x+w/2)/320,(y+h/2)/200,w/640))
        elif 25<y<190 and 3<=w<=14 and 3<=h<=16:
            points.append(((x+w/2)/320,(y+h/2)/200,w/640))
    if len(pads)!=1:
        agent._scene14=None
        return
    p,py,half=pads[0];old=agent._scene14
    agent._scene14=(el,p,points)
    if not old or not .08<=el-old[0]<=.45:return
    threats=[]
    for x,y,size in points:
        near=[(u,v) for u,v,z in old[2] if abs(z-size)<.007 and abs(x-u)<.076 and .018<y-v<.19]
        if len(near)!=1:continue
        u,v=near[0];eta=(py-y)/(y-v)
        if .05<eta<=4:threats.append((x,x-u,eta,half+size))
    if not threats or not any(abs(x+v*t-p)<r+.05 for x,v,t,r in threats):return
    dx=abs(p-old[1])
    if .03<dx<.13:agent._speed14=.6*agent._speed14+.4*dx
    f=_features14(np.array([p]),np.array([agent._speed14]),*np.array(threats).T[:,None,:])
    return ('wait 160','hold ArrowLeft 160','hold ArrowRight 160')[int((f@_w14).argmax())]
