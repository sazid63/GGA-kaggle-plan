from pathlib import Path
import json,ast,glob,numpy as np
p=Path('retry-v11');p.mkdir(exist_ok=True)
m=json.load(open('motion-v10/kernel-metadata.json'))
n=json.load(open('motion-v10/'+m['code_file'],encoding='utf8'))
m.update(id='sajidhossain004/gga-apex-retry-v11',title='GGA Apex Retry V11',code_file='gga-apex-retry-v11.ipynb')
c=n['cells']
c[0]['source']=c[0]['source'].replace('Motion v10','Retry v11')+'One reprieve per screen and command when both visual models agree. No online training.\n'
s=c[8]['source']
tree=json.load(open('effect_tree.json'))
fn=open('retry_probe.py').read().split('def effect(')[1].split('def frame(')[0]
fn='tree_v11='+repr(tree)+'\ndef _effect_v11('+fn.replace('tree[','tree_v11[')
s=s.replace('def _local_change_v10',fn+'\ndef _local_change_v10').replace('self.noop = {}','self.noop = {}\n        self._reprieved = set()\n        self._prior = None')
s=s.replace('        self.prev_small = small','        self._prior, self.prev_small = self.prev_small, small')
s=s.replace('_local_change_v10(small, self.prev_small):','_local_change_v10(small, self.prev_small) and _effect_v11(self._prior, self.prev_small, small):')
s=s.replace("and not e.get('local_change'):",""":
            pair = (e['key'], e['cmd'])
            if e.get('local_change') and pair not in self._reprieved:
                self._reprieved.add(pair)
                return""")
c[8]['source']=s
for i,a in enumerate(c):
 if a['cell_type']=='code':
  z=''.join(a['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
import types,textwrap
exec(fn)
for node in ast.walk(ast.parse(s)):
 if isinstance(node,ast.FunctionDef) and node.name=='_finish':
  exec(textwrap.dedent(ast.get_source_segment(s,node)))
FROZEN_EPS=.004
e=dict(key='screen',cmd='tap A',active=.001,change=.001,local_change=True)
for game in range(2):
 a=types.SimpleNamespace(noop={},_reprieved=set())
 _finish(a,e);assert not a.noop
 _finish(a,e);assert a.noop=={'screen':{'tap A'}}
 _finish(a,dict(e,key='other',local_change=False));assert 'other' in a.noop
print('compile and retry checks passed',len(s))
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
