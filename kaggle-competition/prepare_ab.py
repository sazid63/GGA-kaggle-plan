"""Package the two agent implementations with one shared offline model server."""
import json
from pathlib import Path

base = Path.home() / 'Downloads/GGA-Apex-validation'
stage = Path('private-benchmark')
stage.mkdir(exist_ok=True)
metadata = json.loads((base / 'blind-benchmark-r1/kernel-metadata.json').read_text(encoding='utf-8-sig'))
slug = 'apex-motion-gameplay-ab'
metadata.update(id='sajidhossain004/' + slug, title='Apex Motion Gameplay AB', code_file=slug + '.ipynb')
assert metadata['is_private'] and not metadata['enable_internet'] and metadata['machine_shape'] == 'NvidiaRtxPro6000'
baseline = json.loads((base / 'v3-offline/gga-apex-generalist-v1.ipynb').read_text(encoding='utf-8-sig'))
candidate = json.loads(Path('apex-motion-candidate.ipynb').read_text(encoding='utf8'))


def blocks(notebook):
    return [''.join(notebook['cells'][index]['source']) for index in (8, 14, 26)]


sources = [('v3', blocks(baseline), 0.25), ('motion', blocks(candidate), 0.0)]
settings = "GAMES = ['off_line', 'blarglike', 'asteroid_capitalist', 'cavebots']\nREPEATS = 2\nSECONDS = 20\n"
cell = settings + 'SOURCES = ' + repr(sources) + '\n' + Path('gameplay_ab.py').read_text()
compile(cell, 'gameplay_ab', 'exec')
candidate['cells'] = candidate['cells'][:28]
candidate['cells'][0]['source'] = ['# Private generalist gameplay comparison\nOffline evaluation only.']
candidate['cells'].append(dict(cell_type='code', metadata={}, execution_count=None, outputs=[],
                               source=cell.splitlines(keepends=True)))
(stage / metadata['code_file']).write_text(json.dumps(candidate), encoding='utf8')
(stage / 'kernel-metadata.json').write_text(json.dumps(metadata, indent=2), encoding='utf8')
