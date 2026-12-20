from pathlib import Path
import json,ast
src=Path('vision-v15')
out=Path('vision-v15r2');out.mkdir(exist_ok=True)
m=json.loads((src/'kernel-metadata.json').read_text())
n=json.loads((src/m['code_file']).read_text(encoding='utf8'))
c=n['cells']
def edit(i,a,b):
 s=''.join(c[i]['source']); assert s.count(a)==1,a
 c[i]['source']=s.replace(a,b)
edit(8,'DIFF_EPS = 18','DIFF_EPS = 24')
edit(8,'DIFF_MIN_SHARE = 0.005','DIFF_MIN_SHARE = 0.0005')
edit(8,"elif not text and el - max(c.t0, c.last_t) > 5.0:","elif not text and el - max(c.t0, c.last_t) > (15.0 if c.last and c.still == 0 else 5.0):")
edit(8,"why = 'no command for five seconds'","why = 'controller quiet timeout'")
edit(14,"        mgr_ready = MANAGER.ready() if 'MANAGER' in globals() else False","""        mgr_ready = MANAGER.ready() if globals().get('MANAGER') is not None else False
        patience = 0.8 if self.worked is not None else 2.2
        under_cap = self.start_index < (2 if self.worked is not None else 5)
        recent_menu = coach_reads_menu(getattr(self.gemma,'notes',''))
        menu_age = obs.elapsed_s - self.menu_since""")
edit(14,"and (obs.elapsed_s <= PROBE_OPEN_S or not mgr_ready)):","""and (not mgr_ready or (under_cap and menu_age < 6.0 and
                     (obs.elapsed_s <= PROBE_OPEN_S or recent_menu)))):""")
edit(14,'if obs.elapsed_s - self.menu_since < START_PATIENCE_S:', 'if menu_age < (patience if mgr_ready else START_PATIENCE_S):')
c[0]['source']="""# Apex Vision V15 revision 2 | Offline candidate
Preserves the V15 tracker and embedded skill library. Adapts menu caps and quiet-controller handling from [B2](https://www.kaggle.com/code/goodpjw2008/gga-17-versions-no-clear-gain-lb-0-414) and uses the change-image thresholds of [GGA Agent](https://www.kaggle.com/code/ozertuu/gga-agent-0-429). No leaderboard score has been measured for this revision.
"""+''.join(c[0]['source'])
c[27]['source']="""def _check_r2():
    a=MODEL_AGENT()
    im=Image.new('RGB',(640,400))
    changed=im.copy()
    changed.paste('white',(32,32,48,48))
    assert a._diff_image(im,changed) is not None
    assert a._diff_image(im,im) is None
    assert coach_reads_menu('SCREEN: Game Over')
_check_r2()
"""+''.join(c[27]['source'])
m.update(id='sajidhossain004/gga-apex-vision-v15r2',title='GGA Apex Vision V15r2',code_file='gga-apex-vision-v15r2.ipynb')
for i,cell in enumerate(c):
 if cell['cell_type']=='code':
  z=''.join(cell['source']);compile(z.split('\n',1)[1] if z.startswith('%%') else z,str(i),'exec')
(out/m['code_file']).write_text(json.dumps(n),encoding='utf8')
(out/'kernel-metadata.json').write_text(json.dumps(m),encoding='utf8')
