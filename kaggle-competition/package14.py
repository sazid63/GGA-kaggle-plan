import json,glob,hashlib
from pathlib import Path
p=Path('expert-v14');p.mkdir(exist_ok=True)
m=json.load(open('expert-v13/kernel-metadata.json'))
n=json.load(open('expert-v13/'+m['code_file'],encoding='utf8'))
m.update(id='sajidhossain004/gga-apex-expert-v14',title='GGA Apex Expert V14',code_file='gga-apex-expert-v14.ipynb')
c=n['cells'];s=c[8]['source'];r=json.load(open('fit14.json'))
s=s.replace('        self._track13=None','        self._scene14=None\n        self._speed14=.07\n        self._disabled14=False\n        self._track13=None')
hook="""        if not self._disabled14 and not refused and self.use_sequence and self.table.has('sequence'):
            try:
                cmd14=_dodge14(self,frame,info,el)
                if cmd14:
                    self.mode='dodge14'
                    return self._send(parse_program(cmd14),W,H,el,skey),0.0
            except Exception:
                self._disabled14=True
"""
marker='        if not mgr or not mgr.ready():\n            self.mode ='
assert s.count(marker)==1
s=s.replace(marker,hook+marker)
c[8]['source']=s+'\n_w14='+repr(r['weights'][0])+'\n'+Path('features14.py').read_text()+Path('dodge14.py').read_text()
c[0]['source']='# V14 | Offline skill library\nAdds a narrow falling-hazard controller trained by imitation of a short-horizon simulator. V13 remains first in dispatch order.\n'+c[0]['source']
c[27]['source']="""def _check14():
    a=MODEL_AGENT()
    info=dict(description='Dodge falling projectiles',controls='Left and right arrows')
    for j in range(2):
        im=Image.new('RGB',(320,200))
        im.paste('white',(148,166,172,176))
        im.paste('white',(162,125+j*20,170,133+j*20))
        cmd=_dodge14(a,im,info,.2*j)
    assert cmd=='hold ArrowLeft 160',cmd
    assert _dodge14(a,im,dict(info,controls='left right arrows fire'),.4) is None
    a.reset_game()
    assert a._scene14 is None and a._track13 is None
_check14()
"""+c[27]['source']
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
