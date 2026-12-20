from pathlib import Path
import json,glob
p=Path('expert-v13');p.mkdir(exist_ok=True)
m=json.load(open('skill-v12/kernel-metadata.json'))
n=json.load(open(glob.glob('v9-review/*ipynb')[0],encoding='utf8'))
m.update(id='sajidhossain004/gga-apex-expert-v13',title='GGA Apex Expert V13',code_file='gga-apex-expert-v13.ipynb')
c=n['cells'];r=json.load(open('fit13.json'))
params=tuple(map(float,r['policy']+[r['deadzone']]))
s=''.join(c[8]['source']).replace('        self.noop = {}','        self.noop = {}\n        self._track13=None\n        self._disabled13=False')
hook="""        if not self._disabled13 and not refused and self.use_sequence and self.table.has('sequence'):
            try:
                cmd13=_paddle13(self,frame,info,el)
                if cmd13:
                    ops13=parse_program(cmd13)
                    if ops13:
                        self.mode='expert13'
                        return self._send(ops13,W,H,el,skey),0.0
            except Exception:
                self._disabled13=True
"""
marker='        self.steps += 1\n\n        if not mgr or not mgr.ready():'
assert marker in s
s=s.replace(marker,'        self.steps += 1\n'+hook+'\n        if not mgr or not mgr.ready():')
c[8]['source']=s+'\n_skill13='+repr(params)+'\n'+Path('paddle13.py').read_text()
c[0]['source']='# V13 | Reward-weighted paddle skill\nBased on V9. Trained offline on JAT Atari expert demonstrations, Breakout and Pong (https://huggingface.co/datasets/jat-project/jat-dataset, Apache 2.0). Uses the public brief and visible objects only. Fixed coefficients with a simulated reward-calibrated movement threshold.'
c[27]['source']="""import cv2
def _check13():
    a=MODEL_AGENT()
    info=dict(description='Return the ball with your paddle', controls='Left and right arrow keys')
    for i in range(2):
        im=Image.new('RGB',(320,200))
        im.paste('white',(135,174,180,179))
        im.paste('white',(205+i*4,90+i*10,211+i*4,96+i*10))
        cmd=_paddle13(a,im,info,i*.2)
    assert cmd.startswith('hold ArrowRight') and parse_program(cmd)
    a.reset_game()
    assert a._track13 is None and not _paddle13(a,im,{},1.)
_check13()
"""+''.join(c[27]['source'])
for i,a in enumerate(c):
 if a['cell_type']=='code':
  a.update(outputs=[],execution_count=None)
  z=''.join(a['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
