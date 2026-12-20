"""Exercise the actual candidate cells with a deterministic replacement for inference."""
import io
import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from PIL import Image
from train_scroll import scenes


def load_agent(path):
    notebook = json.loads(path.read_text(encoding='utf-8-sig'))
    scope = {'__name__': '__main__', 'MANAGER': None}
    for index in (6, 8):
        exec(compile(''.join(notebook['cells'][index]['source']), f'cell{index}', 'exec'), scope)
    return scope


root = Path.home() / 'Downloads/GGA-Apex-validation'
baseline = load_agent(root / 'v3-offline/gga-apex-generalist-v1.ipynb')
candidate = load_agent(Path('apex-motion-candidate.ipynb'))
specs = [SimpleNamespace(name='click', parameters={'properties': {'x': {}, 'y': {}}})]
table = candidate['ToolTable'](specs)
parse = candidate['parse_program']
for bad in ('CLICK [9, 1000]', 'CLICK [-1,0]', 'CLICK [2,3] extra', 'ACT: CLICK [4,5]; TAP Space',
            'CLICK [0,1.2]', 'CLICK [9, 1, 5]', 'CLICK [1,2]\nCLICK 3 4', 'CLICK [[1,2]]'):
    assert not parse(bad), bad
for command in ('CLICK 24 79', 'TAP Space', 'TAP ArrowLeft', 'DRAG 0 1 50 100', 'WAIT 300'):
    assert parse(command) == baseline['parse_program'](command)
labels = root / 'external-games/mouse-hud-dev-r1/examples.jsonl'
checks = 0
for line in labels.read_text().splitlines():
    label = json.loads(line)['action']
    x, y = label['x'], label['y']
    command = f'CLICK [{round(999*x)}, {round(999*y)}]'
    assert not baseline['parse_program'](command)
    for width, height, box in [(320, 200, None), (1280, 720, None), (1680, 1050, (66, 42, 1126, 835))]:
        left, top, right, bottom = box or (0, 0, width, height)
        compiler = candidate['Compiler'](width, height, table, None, box)
        for prefix in ('', 'ACT: '):
            action = compiler.single(parse(prefix + command)[0])
            assert action.tool == 'click'
            assert abs(action.params['x'] - round(left + x * (right - left - 1))) <= 1
            assert abs(action.params['y'] - round(top + y * (bottom - top - 1))) <= 1
            checks += 1
assert checks == 1152
print('Click-coordinate checks:', checks)


class Backend:
    timing = candidate['FlashNextBackend'].timing

    def ready(self):
        return True

    def generate(self, system, images, prompts, *args):
        self.prompt = prompts[1]
        return 'CLICK [500, 500]'


backend = Backend()
assert backend.timing['ACT_SECONDS'] == 0
agent = candidate['ApexAgent'](lambda: backend)
sent = wrong = moving = 0
for pair, truth in scenes('mountains', 200, 23191):
    agent.reset_game()
    assert agent.scroll_previous is None
    moving += int(truth is not None and truth != (0, 0))
    for step, grid in enumerate(pair):
        image = Image.fromarray(grid.astype(np.uint8)).resize((384, 240), Image.Resampling.NEAREST)
        data = io.BytesIO()
        image.save(data, format='JPEG', quality=82)
        obs = SimpleNamespace(image=data.getvalue(), elapsed_s=0.2 * step, info={
            'description': 'Click the target', 'controls': 'Mouse', 'width': 384, 'height': 240,
            'remaining_s': 600 - step * 0.2}, last_action={})
        backend.prompt = ''
        action = agent.step(obs, specs)
        assert action.tool == 'click' and backend.prompt
        if 'Likely background shift' in backend.prompt:
            assert step == 1
            sent += 1
            if not truth or f'right {truth[0]:+d}, down {truth[1]:+d}.' not in backend.prompt:
                wrong += 1
print('JPEG pairs: 200, moving:', moving, 'hints:', sent, 'wrong:', wrong)
assert sent > 0
