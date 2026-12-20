import ast,glob,json,hashlib
from pathlib import Path
def library(path):
 s=json.load(open(path,encoding='utf8'))['cells'][8]['source']
 s=''.join(s)
 return {getattr(a,'name',None) or a.targets[0].id:hashlib.sha256(ast.dump(a).encode()).hexdigest() for a in ast.parse(s).body if (isinstance(a,ast.FunctionDef) and a.name in ('_paddle13','_features14','_dodge14')) or (isinstance(a,ast.Assign) and getattr(a.targets[0],'id',None) in ('_skill13','_w14'))}
base=library(glob.glob('expert-v13/*ipynb')[0])
cand=library(glob.glob('expert-v14/*ipynb')[0])
assert len(base)==2 and len(cand)==5 and base.items()<=cand.items()
manifest=Path('skills14.lock.json')
if manifest.exists():assert json.loads(manifest.read_text())==cand
else:manifest.write_text(json.dumps(cand,indent=2))
def data(name):return json.loads(Path(name+'.json').read_text())
assert [(x['seed'],x['catches'],x['skill_calls']) for x in data('cold13')]==[(x['seed'],x['catches'],x['skill_calls']) for x in data('cold14')]
print('All v13 parameters and paddle logic preserved. All eight paired scores and activation counts match.')
for name in ['dodge13','dodge14','delay13','delayrule','delay14']:
 rows=data(name)
 print(name,len(rows),sum(r['hits'] for r in rows))
