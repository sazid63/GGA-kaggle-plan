"""Build a local, offline test notebook from the preserved Apex v3 source."""
import json
from pathlib import Path

root = Path.home() / 'Downloads/GGA-Apex-validation'
source = root / 'v3-offline/gga-apex-generalist-v1.ipynb'
notebook = json.loads(source.read_text(encoding='utf-8-sig'))
cells = notebook['cells']
model = json.loads(Path('scroll_model.json').read_text())
training = Path('train_scroll.py').read_text()
vision = training[training.index('def scroll_features'):training.index('def background')]
vision += f"""
SCROLL_WEIGHTS = np.array({model['weights']!r})
SCROLL_BIAS = {model['bias']!r}
SCROLL_THRESHOLD = {model['threshold']!r}
USE_SCROLL_HINT = True


def scroll_hint(previous, current):
    dx, dy, features = scroll_features(previous, current)
    if not (dx or dy) or features @ SCROLL_WEIGHTS + SCROLL_BIAS < SCROLL_THRESHOLD:
        return ''
    return (f'Likely background shift on a 96x60 grid: right {{dx:+d}}, down {{dy:+d}}. '
            'Compare objects relative to scenery. Use the current screenshot for clicks.\\n')


"""
parser = r'''
_BRACKET_CLICK = re.compile(
    r'(?i)[ \t]*(?:ACT:[ \t]*)?CLICK[ \t]+\[[ \t]*([0-9]{1,3})[ \t]*,[ \t]*([0-9]{1,3})[ \t]*\][ \t]*'
)


def parse_program(text):
    bracket = _BRACKET_CLICK.fullmatch(text)
    if bracket:
        text = 'CLICK {} {}'.format(*bracket.groups())
    elif re.search(r'(?im)(?:^|[;|])[ \t]*(?:ACT:[ \t]*)?click[ \t:]*\[', text):
        return []
'''


def replace_once(index, old, new):
    body = ''.join(cells[index]['source'])
    assert body.count(old) == 1, old
    cells[index]['source'] = body.replace(old, new).splitlines(keepends=True)


replace_once(0, '# Apex Generalist Gaming Agent | v3', '''# Apex Generalist Gaming Agent | Local motion candidate
Derived from saved v3. For private evaluation only. The unverified changes are a strict
bracket-click parser, removal of the actor sleep floor, and an optional screen-motion hint.
Set USE_SCROLL_HINT to False for the matched control. The small classifier was trained on
procedural scenes. The Qwen weights are unchanged. The notes below describe the v3 baseline.

## Original v3 notes''')
replace_once(6, 'ACT_SECONDS=0.25,', 'ACT_SECONDS=0.0,  # Return completed actor decisions immediately.')
replace_once(8, 'def parse_program(text):\n', vision + parser)
replace_once(8, '        self.prev_small = None\n',
             '        self.prev_small = None\n        self.scroll_previous = None\n')
replace_once(8, '        _pre_small = self.prev_small', '''        scroll_note = ''
        if USE_SCROLL_HINT:
            current_grid = scroll_grid(frame)
            if self.scroll_previous is not None and FROZEN_EPS < delta <= BIG_CHANGE:
                previous_time, previous_size, previous_grid = self.scroll_previous
                if previous_size == frame.size and 0 < el - previous_time <= 0.45:
                    scroll_note = scroll_hint(previous_grid, current_grid)
            self.scroll_previous = (el, frame.size, current_grid)
        _pre_small = self.prev_small''')
replace_once(8, '            imgs, prompt = ([img], (static_p, dyn_p))',
             '            dyn_p = scroll_note + dyn_p\n            imgs, prompt = ([img], (static_p, dyn_p))')
replace_once(27, "    assert parse_program('tap 1')", """    assert parse_program('ACT: CLICK [590, 775]') == parse_program('CLICK 590 775')
    assert not parse_program('CLICK [1000, 5]')
    assert not parse_program('CLICK [90, 7]; TAP Space')
    assert parse_program('tap 1')""")
for cell in cells:
    if cell['cell_type'] == 'code':
        cell['execution_count'] = None
        cell['outputs'] = []
notebook['metadata'].pop('widgets', None)
Path('apex-motion-candidate.ipynb').write_text(json.dumps(notebook, indent=1), encoding='utf8')
