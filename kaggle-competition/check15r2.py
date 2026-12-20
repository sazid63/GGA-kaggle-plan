exec(open('verify13.py').read())
from types import SimpleNamespace
from gga.protocol import Observation,tools
MANAGER=SimpleNamespace(ready=lambda:True)
a=StartStepAgent()
im=Image.new('RGB',(640,400));im.paste('white',(190,160,450,240))
buf=io.BytesIO();im.save(buf,'JPEG')
calls=[]
a.gemma.observe_only=lambda *args:None
a.gemma.step=lambda obs,t: calls.append(obs.elapsed_s) or Action('skip')
for i in range(22):
 obs=Observation(image=buf.getvalue(),elapsed_s=i*.2,info=dict(width=640,height=400,description='Start game',controls='Enter or Space'))
 a.step(obs,tools(640,400))
print('first model call',calls[0],'attempts',a.start_index)
def controller_test(last,when):
 a=MODEL_AGENT()
 c=a.ctl=Controller(lambda s:'','',0)
 c.last=last;c.last_t=0
 a.ctl_vnow=np.zeros((30,60,3),dtype=np.int16)
 a._ctl_step(im,when,0,None,640,400,'test')
 return c.on
print('active after 6s,16s,never emitted',controller_test('wait',6),controller_test('wait',16),controller_test('',6))
counts=[]
for size in (6,12,16,20,28,40):
 b=im.copy();b.paste('red',(0,0,size,size))
 counts.append(int(a.gemma._diff_image(im,b) is not None))
print('change detection',counts)
