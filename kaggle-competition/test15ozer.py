exec(open('verify13.py').read())
from types import SimpleNamespace
from gga.protocol import Observation,tools
MANAGER=SimpleNamespace(ready=lambda:True,timing={'PLAN_EVERY_S':10,'PLAN_MIN_GAP_S':2})
for age in (.6,3.2):
 a=MODEL_AGENT();a._get_coach_pool=lambda:None
 a.last_elapsed=1.;a.turn_hold=True;a.turn_t=1.;a.turn_until=1.;a.turn_ops=None
 a.prev_small=np.zeros((36,64,3),dtype=np.float32)
 buf=io.BytesIO();Image.new('RGB',(320,200),(10,10,10)).save(buf,'JPEG')
 a._step(Observation(image=buf.getvalue(),elapsed_s=1+age,info={'description':'turn-based puzzle'}),tools(320,200))
 print(age,a.mode,a.turn_live)
 assert a.mode=='turn-wait' and (a.turn_live>0)==(age>=TURN_QUIET_S)
