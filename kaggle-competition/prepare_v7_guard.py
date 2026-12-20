import json,glob,pathlib
p=pathlib.Path("v7-guard");p.mkdir(exist_ok=True)
m=json.load(open('v7-review/kernel-metadata.json'))
m.pop("id_no");m.update(id="sajidhossain004/gga-apex-v7-guard",title="GGA Apex V7 Guard",code_file="gga-apex-v7-guard.ipynb")
n=json.load(open(glob.glob('v7-review/*ipynb')[0],encoding="utf8"))
c=n['cells']
def src(i):return ''.join(c[i]['source'])
c[0]['source']='# Apex Generalist Gaming Agent | v7 serving revision\nPrivate validation of v7 with bounded decisions and a shorter model wait during scoring.\n'+src(0).split('\n',1)[1]
guard="""
from concurrent.futures import ThreadPoolExecutor as _StepPool
from gga.protocol import Action as _Reply
_V7Agent = Agent

class Agent:
    def __init__(self):
        self.player = _V7Agent()
        self.worker = _StepPool(max_workers=1)
        self.pending = None
        self.lock = threading.Lock()
        self.limit = 3.5

    def step(self, obs, tools):
        with self.lock:
            if self.pending is not None and not self.pending.done():
                return _Reply('skip')
            job = self.pending = self.worker.submit(self.player.step, obs, tools)
        try:
            return job.result(timeout=self.limit)
        except Exception:
            return _Reply('skip')
"""
c[26]['source']=src(26)+'\n'+guard
c[29]['source']=src(29).replace('MANAGER.wait_until(SERVE_AT_S)','MANAGER.wait_until(480 if RERUN else SERVE_AT_S)').replace('GGAInferenceServer().run()',"""server = GGAInferenceServer()
if not RERUN:
    from kaggle_evaluation.gga.gga_inference_server import predict
    assert predict({'ping': True})
server.run()""")
for i,x in enumerate(c):
 if x['cell_type']=='code':
  x.update(outputs=[],execution_count=None)
  s=src(i)
  compile(s.split('\n',1)[1] if s.startswith('%%') else s,str(i),'exec')
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
import threading,time
class Agent:
 def step(self,obs,tools):
  if obs=='slow':time.sleep(.2)
  if obs=='bad':raise ValueError()
  return obs
exec(guard.replace('from gga.protocol import Action as _Reply','_Reply=str'))
a=Agent();a.limit=.05
assert a.step('go',[])=='go' and a.step('bad',[])=='skip'
t=time.monotonic()
assert a.step('slow',[])==a.step('busy',[])=='skip' and time.monotonic()-t<.15
time.sleep(.25)
assert a.step('recovered',[])=='recovered'
print('guard tests passed')
