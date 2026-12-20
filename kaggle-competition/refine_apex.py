"""Apply the control-brief and recent-frame changes used in the interactive retest."""
import json
from pathlib import Path


def refine(source):
    old = '                if previous_size == frame.size and 0 < el - previous_time <= 0.45:'
    new = '''                if el - previous_time > 0.45:
                    for stamp, jpeg in reversed(getattr(obs, 'history', None) or []):
                        if 0.15 <= el - stamp <= 0.35:
                            with Image.open(io.BytesIO(jpeg)) as earlier:
                                previous_time, previous_size = stamp, earlier.size
                                previous_grid = scroll_grid(earlier)
                            break
''' + old
    assert source.count(old) == 1
    source = source.replace(old, new)
    anchor = '        th = self.table.capability_hint()'
    notice = '''        controls = str(info.get('controls', '')).lower()
        if 'arrow keys' in controls and not re.search(r'mouse|click|drag|pointer|hover|cursor|touch|aim|scroll', controls):
            parts.append('Keyboard game. Do not click. Use the stated start key only on a menu. During play choose ArrowLeft, ArrowRight, ArrowUp or ArrowDown based on the visible objective.')
            if 'per press' in controls:
                parts.append('Use a single tap per step. Check the result before choosing another direction.')
'''
    assert source.count(anchor) == 1
    source = source.replace(anchor, notice + anchor)
    timeout = '            if el - self.turn_t > COACH_STALE_S + 15.0:'
    assert source.count(timeout) == 1
    return source.replace(timeout, '''            stalled = self.turn_until is not None and el > self.turn_until + 3.0
            if stalled or el - self.turn_t > COACH_STALE_S + 15.0:
                self.is_deliberate_turn = False''')


if __name__ == '__main__':
    notebook = json.loads(Path('apex-motion-candidate.ipynb').read_text(encoding='utf8'))
    core = notebook['cells'][8]
    code = refine(''.join(core['source']))
    compile(code, 'refined', 'exec')
    core['source'] = code.splitlines(keepends=True)
    notebook['cells'][0]['source'] = [
        '# Apex Generalist | Recent frames and control guidance\n',
        'Private test candidate derived from v3. Uses the supplied frame history for delayed observations, '
        'adds keyboard guidance for arrow controls, limits idle coach waits, accepts bracket clicks and removes the actor delay floor. '
        'The four published games use the original scripted routes by default. '
        'Use GGA_GENERALIST_ONLY=1 to reproduce generalist testing.']
    Path('apex-recent-frames.ipynb').write_text(
        json.dumps(notebook, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
