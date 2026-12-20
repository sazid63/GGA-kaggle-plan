from pathlib import Path
import json,glob,ast
p=Path('v15-select');p.mkdir(exist_ok=True)
m=json.load(open('vision-v15r2/kernel-metadata.json'))
n=json.load(open('vision-v15r2/'+m['code_file'],encoding='utf8'))
c=n['cells'];s=c[8]['source']
s=s.replace('el >= self.turn_until + TURN_QUIET_S:', 'el >= self.turn_until + (3.0 if _turn_based(info) else TURN_QUIET_S):')
assert s.count('3.0 if _turn_based(info) else TURN_QUIET_S')==1
c[8]['source']=s
c[0]['source']="""# GGA Apex V15 Select
V9 with embedded paddle and dodge skills, V15 projectile filtering, bounded opening attempts, and recovery for active controllers. Adapted menu handling from [B2](https://www.kaggle.com/code/goodpjw2008/gga-17-versions-no-clear-gain-lb-0-414). Uses [Özer's](https://www.kaggle.com/code/ozertuu/gga-agent-0-429) change-image thresholds and a three-second quiet interval for explicitly turn-based controls. Preserves the default timing for other games. The paddle parameters were trained offline on [JAT](https://huggingface.co/datasets/jat-project/jat-dataset) Atari demonstrations, Apache 2.0.
"""
m.update(id='sajidhossain004/gga-apex-v15-select',title='GGA Apex V15 Select',code_file='gga-apex-v15-select.ipynb')
m.pop('docker_image',None);n['metadata']['kaggle'].pop('dockerImageVersionId',None)
for i,a in enumerate(c):
 if a['cell_type']=='code':
  z=''.join(a['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
base=json.load(open(glob.glob('vision-v15/*ipynb')[0],encoding='utf8'))['cells']
assert s.split('_skill13=')[1]==base[8]['source'].split('_skill13=')[1]
(p/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(p/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
stage=Path('stage15.py').read_text().replace('vision-v15/','v15-select/').replace('ab15','ab15select').replace('AB15','AB15 Select').replace("('v15',blocks(n)","('v15select',blocks(n)").replace('V9 and V15 gameplay','V9 and V15 Select gameplay')
exec(stage.replace('gga-apex-vision-ab15select\',', 'gga-apex-vision-ab15-select\','))
