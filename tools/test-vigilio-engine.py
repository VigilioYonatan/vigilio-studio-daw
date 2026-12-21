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
assert {57, 64} <= {n['p'] for n in notes}
for n in (2, 4, 6):
    parts = engine['separate'](x, 48000, n)
    assert len(parts) == n and all(p.shape == x.shape for p in parts)
    error = np.max(abs(sum(parts)-x))
    print(n, 'stems', error, flush=True)
    assert error < 1e-6
