"""Create a private inference-only candidate without the unused visual classifier."""
import json
from pathlib import Path

notebook = json.loads(Path('apex-recent-frames.ipynb').read_text(encoding='utf8'))
cells = notebook['cells']
code = ''.join(cells[8]['source'])


def remove_section(text, start, end):
    first = text.index(start)
    return text[:first] + text[text.index(end, first):]


code = remove_section(code, 'def scroll_features(', '_BRACKET_CLICK =')
code = remove_section(code, "        scroll_note = ''", '        _pre_small =')
code = code.replace('        self.scroll_previous = None\n', '')
code = code.replace('            dyn_p = scroll_note + dyn_p\n', '')
code = remove_section(code, "            if 'per press' in controls:", '        th = self.table.capability_hint()')
code = code.replace("        if 'arrow keys' in controls and not re.search(",
                    "        if not _turn_based(info) and 'arrow keys' in controls and not re.search(")
code = code.replace('class ApexAgent:', '''def _turn_based(info):
    brief = str(info.get('description', '')) + ' ' + str(info.get('controls', ''))
    return bool(re.search(r'\\bturn[- ]based\\b|\\bone (?:grid )?step per press\\b', brief, re.I))


class ApexAgent:''')
code = code.replace('            stalled = self.turn_until is not None and el > self.turn_until + 3.0',
                    '            stalled = self.turn_until is not None and el > self.turn_until + 3.0 and not _turn_based(info)')
code = code.replace(", mgr.timing['ACT_SECONDS']\n", ", (0.25 if _turn_based(info) else mgr.timing['ACT_SECONDS'])\n")
assert 'scroll_hint' not in code and 'scroll_grid' not in code
compile(code, 'lean', 'exec')
cells[8]['source'] = code.splitlines(keepends=True)
cells[0]['source'] = [
    '# Apex Generalist | Lean candidate\n',
    'Private development version. The actor uses keyboard guidance and a bounded coach wait in real-time games. '
    'Explicit turn-based briefs keep v3 pacing. The original practice solvers run by default. '
    'This notebook loads the pretrained model offline and runs the official inference server.']
stage = Path('lean')
stage.mkdir(exist_ok=True)
metadata = json.loads(Path('private-benchmark/kernel-metadata.json').read_text())
metadata.update(id='sajidhossain004/apex-generalist-lean', title='Apex Generalist Lean',
                code_file='apex-generalist-lean.ipynb')
(stage / metadata['code_file']).write_text(json.dumps(notebook, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
(stage / 'kernel-metadata.json').write_text(json.dumps(metadata, indent=2), encoding='utf8')
