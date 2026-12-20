"""Private Kaggle evaluation cell. Runs inside the initialized Apex notebook."""
import traceback
import types
from gga.game import Game, EpisodeEnded

os.environ.update(GGA_GENERALIST_ONLY='1', GGA_HEADLESS='1')
assert chromium.wait(timeout=60) == 0
assert MANAGER.ready()
gpu_name = subprocess.check_output(['nvidia-smi', '--query-gpu=name', '--format=csv,noheader'], text=True).strip()
print('GPU', gpu_name, flush=True)
assert '6000' in gpu_name and 'PRO' in gpu_name.upper()


class MeasuredBackend:
    def __init__(self, pad):
        self.timing = dict(MANAGER.timing, ACT_SECONDS=pad)
        self.calls = []

    def ready(self):
        return MANAGER.ready()

    def generate(self, *args, **kwargs):
        start = time.monotonic()
        result = MANAGER.generate(*args, **kwargs)
        if len(args) >= 6 and args[5] == 'line':
            self.calls.append(dict(ms=round(1000 * (time.monotonic() - start), 2),
                                   hint='Likely background shift' in str(args[2]), text=result[:220]))
        return result


def load_variant(name, body, pad):
    module = types.ModuleType('apex_' + name)
    sys.modules[module.__name__] = module
    module.__dict__.update(MANAGER=MeasuredBackend(pad), BackgroundCoach=BackgroundCoach,
                           CoachConvo=CoachConvo, COACH_STATS=COACH_STATS)
    for block in body:
        exec(compile(block, name, 'exec'), module.__dict__)
    return module


variants = {name: load_variant(name, body, pad) for name, body, pad in SOURCES}
results = []
output = Path('/kaggle/working')


def episode(game_id, name, rep, seconds):
    module = variants[name]
    agent = module.Agent()
    model = agent.fallback.gemma
    backend = module.MANAGER
    backend.calls.clear()
    game = Game(game_id)
    trace, frames = [], []
    key = f'{game_id}_{rep}_{name}'
    row = dict(key=key, game=game_id, variant=name, rep=rep, trace=trace)
    try:
        random.seed(710 + rep)
        np.random.seed(710 + rep)
        game.initialize({'minutes': seconds / 60})
        schemas = game.tools()
        sample_at = 0
        while not game.is_terminal():
            try:
                obs = game.get_observation()
            except EpisodeEnded:
                break
            if obs.info.get('remaining_s') == 0 or obs.elapsed_s >= seconds:
                break
            if obs.elapsed_s >= sample_at:
                frames.append((obs.elapsed_s, obs.image))
                sample_at = int(obs.elapsed_s) + 1
            before = len(backend.calls)
            start = time.monotonic()
            action = agent.step(obs, schemas)
            latency = round((time.monotonic() - start) * 1000, 2)
            receipt = game.handle_tool(action.tool, action.params)
            trace.append(dict(t=obs.elapsed_s, frame=obs.frame, ms=latency, tool=action.tool,
                              params=action.params, mode=getattr(model, 'mode', None),
                              actor=backend.calls[before:], ok=receipt.get('ok'),
                              error=receipt.get('error'), applied=receipt.get('frame'),
                              drops=(obs.last_action or {}).get('dropped', [])))
        row.update(stats=agent.stats, score=game.get_score(), driver_error=str(game.driver_error or ''))
    finally:
        game.stop()
    assert agent.solver is agent.fallback
    for t, jpeg in frames:
        (output / f'{key}_{t:05.2f}.jpg').write_bytes(jpeg)
    row['pictures'] = [t for t, jpeg in frames]
    print(key, len(trace), 'actions', len(backend.calls), 'actor calls', agent.stats, flush=True)
    return row


for rep in range(REPEATS):
    for idx, game_id in enumerate(GAMES):
        order = list(variants)
        if (rep + idx) % 2:
            order.reverse()
        for name in order:
            try:
                row = episode(game_id, name, rep, SECONDS)
            except Exception:
                row = dict(game=game_id, variant=name, rep=rep, failure=traceback.format_exc())
                print(row['failure'], flush=True)
            results.append(row)
            (output / 'gameplay.json').write_text(json.dumps(dict(gpu=gpu_name, seconds=SECONDS,
                checks=SESSION_CHECKS, runs=results), default=str))
            if len(results) >= 2 and all('failure' in r for r in results):
                raise RuntimeError('Both initial episodes failed')
            deadline = time.monotonic() + 30
            while not variants[name].BACKGROUND_COACH.available() and time.monotonic() < deadline:
                time.sleep(0.1)
print('Benchmark complete', flush=True)
