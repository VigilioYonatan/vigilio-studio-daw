import runpy
from pathlib import Path
import numpy as np
import json

engine = runpy.run_path(str(Path(__file__).with_name('vigilio-engine.py')))
t = np.arange(48000)/48000
x = sum(.15*np.sin(2*np.pi*f*t) for f in (220, 329.628, 440))
x = np.column_stack((x, x*.85)).astype('f')
notes = json.loads(engine['transcribe'](x, 48000))
print('MIDI', [n['p'] for n in notes], flush=True)
assert sorted(n['p'] for n in notes) == [57, 64, 69]
assert not json.loads(engine['transcribe'](np.zeros_like(x), 48000))
t = np.arange(4*48000)/48000
tone = .3*np.sin(2*np.pi*440*t)


def detect(y):
    # A stereo null should not erase audible content.
    stereo = np.column_stack((y, -y)).astype('f')
    return json.loads(engine['transcribe'](stereo, 48000))


held = detect(tone)
assert [n['p'] for n in held] == [69] and held[0]['end'] > 3.92
repeats = detect(tone*((t % 1) < .6))
assert len(repeats) == 4
assert all(n['p'] == 69 and abs(n['start']-i) < .045 for i, n in enumerate(repeats))
assert {n['p'] for n in detect(tone+.12*np.sin(2*np.pi*110*t))} == {45, 69}
print('Sustain, repeated attacks, real octaves and anti-phase OK', flush=True)
for n, hq in [(2, False), (4, False), (6, False), (2, True), (4, True)]:
    if hq:
        x[:, 1] = -x[:, 0]
    parts = engine['separate'](x, 48000, n, hq)
    assert len(parts) == n and all(p.shape == x.shape for p in parts)
    error = np.max(abs(sum(parts)-x))
    print(n, 'FT' if hq else 'standard', 'stems', error, flush=True)
    assert error < 1e-6
