"""Measure harmonic residual, not an estimate of aliasing in isolation."""
import argparse
import json
from pathlib import Path
import numpy as np


def residual(signal, sr, n):
    y = np.asarray(signal, dtype=float)
    assert len(y) == round(.3 * sr) and np.isfinite(y).all()
    f = round(440 * 2 ** ((n - 69) / 12) * .3)
    power = abs(np.fft.rfft((y - y.mean()) * np.hanning(len(y)))) ** 2
    assert power.sum() > 0
    bins = np.arange(len(power))
    mask = (bins > 2) & (bins % f > 2) & (bins % f < f - 2)
    return round(10 * np.log10(max(1e-18, power[mask].sum() / power.sum())), 2), power.argmax() / .3


def serum(folder, plugin):
    import pedalboard as pb
    synth = pb.load_plugin(str(plugin), plugin_name="Serum 2")
    for sr in (44100, 48000, 96000):
        for n in (57, 69, 81, 93):
            pcm = synth([(bytes([144, n, 108]), 0.), (bytes([128, n, 0]), .45)],
                        duration=.55, sample_rate=sr, reset=True)
            np.save(folder / f'serum{sr}_{n}.npy', pcm)


def report(folder, plugin):
    if plugin:
        serum(folder, plugin)
    after = json.loads((folder / 'after.json').read_text())
    before = folder / 'before.json'
    old = json.loads(before.read_text()) if before.exists() else None
    if old:
        for key in ('bench', 'measurements'):
            assert len(old[key]) == len(after[key])
            print(key, 'max |delta|', max(np.max(abs(np.array(a['pcm']) - b['pcm']))
                                            for a, b in zip(after[key], old[key])))
    for count in (32, 64, 128):
        for title, run in [('before', old), ('after', after)]:
            if run:
                group = [x for x in run['bench'] if x['count'] == count]
                print(count, title, group[0]['nodes'], 'nodes', round(np.median([x['total'] for x in group]), 2), 'ms')
    for sr in (44100, 48000, 96000):
        for mode in (0, 6, 7, 'serum'):
            row = []
            for n in (57, 69, 81, 93, 105):
                if mode == 'serum':
                    file = folder / f'serum{sr}_{n}.npy'
                    if not file.exists():
                        continue
                    y = np.load(file)[0, round(sr*.1):round(sr*.4)]
                else:
                    y = next(r['pcm'] for r in after['measurements'] if (r['sr'], r['n'], r['mode']) == (sr, n, mode))
                db, peak = residual(y, sr, n)
                if mode in (0, 'serum'):
                    assert abs(peak - 440 * 2 ** ((n - 69)/12)) < 1, (sr, n, mode, peak)
                if mode != "serum" and db > -80:
                    raise ValueError((sr, n, mode, db))
                row.append(float(db))
            print(sr, mode, row)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('folder', type=Path)
    parser.add_argument('--serum', type=Path, help='Local licensed Serum 2 VST3 binary')
    args = parser.parse_args()
    report(args.folder, args.serum)
