from pathlib import Path
import numpy as np,json
out=['# Action filtering experiments','', 'V9 scored 0.345 publicly. These tests measure a simplified controller, so the rewards cannot be converted to a Kaggle score.','', 'Each ALE episode runs up to 600 decisions with frame skip 4 and no sticky actions. Every four decisions the controller draws a new random list of non-idle actions. It chooses the first one still available for the screen fingerprint. A refusal here is a hard block, while Apex normally warns its actor and blocks a coach fallback. Real Apex also aggregates motion across frames and uses delayed action receipts.','', 'The baseline uses the V9 screen hash and 0.004 change threshold. Motion uses the V10 classifier. Tree uses a model trained on action versus no-action transitions. Retry permits one extra attempt for each screen and action when both detectors agree.','']
for prefix,arms in [('probe',['v9','motion','tree']),('retry',['v9','retry'])]:
 out+=['## '+prefix.title(),'', '|Game|Seeds|'+'|'.join(arms)+'|Last arm wins / ties / losses vs baseline|','|---|---:|'+'---:|'*len(arms)+'---|']
 for file in sorted(Path('.').glob(prefix+'_*.json')):
  rows=json.loads(file.read_text())
  assert [r[1] for r in rows]==arms*(len(rows)//len(arms))
  z=np.array([r[2] for r in rows]).reshape(-1,len(arms))
  d=z[:,-1]-z[:,0]
  out.append('|'+file.stem.split('_')[1]+'|'+str(len(z))+'|'+'|'.join('%.2f'%a for a in z.mean(0))+f'|{sum(d>0)} / {sum(d==0)} / {sum(d<0)}|')
 out+=['']
Path('Gameplay evidence.md').write_text('\n'.join(out),encoding='utf8')
print('\n'.join(out[-11:]))
