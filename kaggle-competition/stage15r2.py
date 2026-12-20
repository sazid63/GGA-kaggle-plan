from pathlib import Path
import json,glob
p=Path('ab15r2');p.mkdir(exist_ok=True)
m=json.load(open('vision-v15r2/kernel-metadata.json'))
n=json.load(open('vision-v15r2/'+m['code_file'],encoding='utf8'))
m.pop('docker_image',None)
m.update(id='sajidhossain004/gga-apex-vision-ab15r2',title='GGA Apex Vision AB15r2',code_file='gga-apex-vision-ab15r2.ipynb')
n['metadata']['kaggle'].pop('dockerImageVersionId',None)
c=n['cells']
c[0]['source']='# Private, offline V9 and V15r2 gameplay evaluation'
c[2]['source']="""import subprocess
gpu15=subprocess.run(['nvidia-smi','--query-gpu=name,driver_version','--format=csv,noheader'],capture_output=True,text=True,timeout=15)
print('Device check',gpu15.stdout,gpu15.stderr,flush=True)
assert gpu15.returncode==0 and '6000' in gpu15.stdout and 'PRO' in gpu15.stdout.upper()
"""+''.join(c[2]['source'])
baseline=json.load(open(glob.glob('v9-review/*.ipynb')[0],encoding='utf8'))
def blocks(n):return [''.join(n['cells'][i]['source']) for i in (8,14,26)]
cell="""GAMES=['asteroid_capitalist','off_line','blarglike','cavebots']
REPEATS=2
SECONDS=35
SOURCES="""+repr([('v9',blocks(baseline),0.),('v15r2',blocks(n),0.)])+'\n'+Path('gameplay_ab.py').read_text()
compile(cell,'ab15r2','exec')
n['cells']=c[:28]+[dict(cell_type='code',metadata={},source=cell,outputs=[],execution_count=None)]
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
