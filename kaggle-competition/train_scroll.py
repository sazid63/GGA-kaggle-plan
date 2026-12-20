"""Fit an offline screen-translation confidence model on original procedural scenes."""
import json
from pathlib import Path
from time import perf_counter

import numpy as np
from PIL import Image, ImageDraw
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler


def scroll_features(before, now):
    # Ignore the top and bottom HUD strips. Estimate background displacement
    # on the same low-resolution grid for all viewport sizes.
    left, right = before[6:-6], now[6:-6]
    spectrum = np.fft.rfft2(right) * np.fft.rfft2(left).conj()
    spectrum[0, 0] = 0
    corr = np.fft.irfft2(spectrum / np.maximum(np.abs(spectrum), 1e-6), s=left.shape, axes=(0, 1))
    row, col = np.unravel_index(corr.argmax(), corr.shape)
    height, width = left.shape
    dx = int((col + width // 2) % width - width // 2)
    dy = int((row + height // 2) % height - height // 2)
    shifted = np.roll(left, (dy, dx), axis=(0, 1))
    region = np.s_[max(0, dy):height + min(0, dy), max(0, dx):width + min(0, dx)]
    prior = np.abs(left[region] - right[region])
    residual = np.abs(shifted[region] - right[region])
    gain = prior - residual
    peak = corr[row, col]
    runner_up = np.partition(corr.ravel(), -2)[-2]
    features = [peak, peak - runner_up, prior.mean(), residual.mean(),
                (gain > 8).mean(), (gain < -8).mean(), left.std(), right.std()]
    return dx, dy, np.asarray(features, dtype=float)


def scroll_grid(image):
    return np.asarray(image.convert('L').resize((96, 60), Image.Resampling.BILINEAR), dtype=np.float32)


def background(rng, family):
    world = Image.new('L', (128, 92), int(rng.integers(15, 80)))
    draw = ImageDraw.Draw(world)
    if family == 'tiles':
        for y in range(0, 92, 8):
            for x in range(0, 128, 8):
                draw.rectangle((x, y, x + 6, y + 6), fill=int(rng.integers(25, 180)))
    elif family == 'stars':
        for x, y, shade in rng.integers([0, 0, 80], [128, 92, 255], size=(100, 3)).tolist():
            draw.ellipse((x, y, x + 1, y + 1), fill=shade)
    else:
        for x, y, shade in rng.integers([0, 0, 50], [128, 92, 225], size=(38, 3)).tolist():
            draw.polygon([(x, y), (x + 9, y + 13), (x - 9, y + 13)], fill=shade)
    return world


def scenes(family, count, seed):
    rng = np.random.default_rng(seed)
    for index in range(count):
        world = background(rng, family)
        dx, dy = rng.integers(-9, 10, 2).tolist()
        if index % 4 == 0:
            dx = dy = 0
        cut = index % 4 == 1
        if index % 7 == 0:
            world = Image.new('L', world.size, 40)
            dx = dy = 0
        frames = []
        x, y = rng.integers([15, 16], [70, 40]).tolist()
        vx, vy = rng.integers(-10, 11, 2).tolist()
        size = int(rng.integers(4, 22))
        for t in (0, 1):
            if cut and t:
                world = background(rng, family)
            ox, oy = 16 - t * dx, 16 - t * dy
            image = world.crop((ox, oy, ox + 96, oy + 60))
            draw = ImageDraw.Draw(image)
            px, py = x + t * vx, y + t * vy
            draw.rectangle((px, py, px + size, py + size), fill=240, outline=5)
            draw.rectangle((0, 0, 52 + t, 5), fill=200)
            noisy = np.asarray(image, dtype=np.float32) + rng.normal(0, 3, (60, 96))
            frames.append(noisy.clip(0, 255).astype(np.float32))
        yield frames, None if cut else (dx, dy)


def measure(family, count, seed):
    rows, correct, moving, proposed, times = [], [], [], [], []
    for frames, truth in scenes(family, count, seed):
        start = perf_counter()
        dx, dy, features = scroll_features(*frames)
        times.append((perf_counter() - start) * 1000)
        rows.append(features)
        correct.append(truth == (dx, dy) and truth != (0, 0))
        moving.append(truth is not None and truth != (0, 0))
        proposed.append((dx, dy) != (0, 0))
    return np.stack(rows), np.array(correct), np.array(moving), np.array(proposed), times


def main():
    train = [measure('tiles', 5000, 171), measure('stars', 5000, 372)]
    x = np.vstack([part[0] for part in train])
    y = np.concatenate([part[1] for part in train])
    scaler = StandardScaler().fit(x)
    model = LogisticRegression(max_iter=500).fit(scaler.transform(x), y)
    weights = model.coef_[0] / scaler.scale_
    bias = float(model.intercept_[0] - weights @ scaler.mean_)
    # Fixed acceptance threshold of 0.98, specified before evaluating the third family.
    threshold = float(np.log(49))
    features, correct, moving, proposed, times = measure('mountains', 2000, 913)
    accepted = proposed & (features @ weights + bias >= threshold)
    report = {'train': {'tiles': 5000, 'stars': 5000}, 'test': {'mountains': 2000},
              'moving': int(moving.sum()), 'feature_ms_p95': float(np.percentile(times, 95))}
    for name, mask in [('raw', proposed), ('filtered', accepted)]:
        report[name] = {'correct': int((correct & mask).sum()), 'wrong': int((~correct & mask).sum()),
                        'abstained': int((~mask).sum())}
    result = {'weights': weights.tolist(), 'bias': bias, 'threshold': threshold, 'report': report}
    Path('scroll_model.json').write_text(json.dumps(result, indent=2), encoding='utf8')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
