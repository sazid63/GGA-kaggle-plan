import sys,json,threading,time
c=json.load(open(sys.argv[1],encoding='utf8'))['cells']
from pathlib import Path
import tempfile
tmp=tempfile.TemporaryDirectory()
work=Path(tmp.name)
sys.path[:0]=[str(Path('.bench-kit').resolve()),str(work),str(work/'o1')]
MANAGER=None
for i in (6,8):exec(''.join(c[i]['source']))

for i in (10,11,12,13,17,18,19,20,21,22,23,24):
 name,body=''.join(c[i]['source']).split('\n',1)
 f=work/name.split('/kaggle/working/')[1]
 f.parent.mkdir(exist_ok=True)
 f.write_text(body,encoding='utf8')
import importlib;importlib.invalidate_caches()
for i in (14,26):exec(''.join(c[i]['source']))
exec(''.join(c[27]['source']).split('if not RERUN and FULL_COMMIT')[0])
