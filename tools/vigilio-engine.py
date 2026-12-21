"""Local PCM analysis for Vigilio Studio. No file paths accepted over HTTP."""
import json
import os
import threading
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import numpy as np
from math import gcd
from scipy.signal import firwin, resample_poly

PORT = 18742
busy = threading.Lock()


@lru_cache(1)
def separator(model):
    import torch
    from demucs_infer.api import Separator
    torch.set_num_threads(max(1, min(6, (os.cpu_count() or 2) // 2)))
    return Separator(model=model, device='cpu', shifts=0)


@lru_cache(12)
def converter(up, down):
    # Wider transition guard for the very top of the audible band.
    scale = max(up, down)
    return firwin(64 * scale + 1, 1 / scale, window=('kaiser', 9.)).astype('f')


def convert(x, src, dst, hq):
    if src == dst:
        return x
    divisor = gcd(src, dst)
    up, down = dst // divisor, src // divisor
    window = converter(up, down) if hq else ('kaiser', 5.)
    return resample_poly(x, up, down, axis=0, window=window)


def center_and_polarity(x):
    mid = (x[:, 0] + x[:, 1]) * .5
    side = (x[:, 0] - x[:, 1]) * .5
    # Demucs normalizes by the mid channel. Avoid near-null normalization.
    if mid.std() < .1 * side.std():
        return side, -1
    return mid, 1


def separate(x, sr, count, hq=False):
    import torch
    center, sign = center_and_polarity(x)
    if len(x) < 2 or center.std() < 1e-7:
        return [np.zeros_like(x) for _ in range(count-1)] + [x.copy()]
    # With demucs-infer 4.4 the last FT model is dedicated to vocals.
    # Skip the other three passes when only the vocal pair is requested.
    if count == 6 and hq:
        raise ValueError('Especializado disponible para 2 o 4 fuentes.')
    model = 'htdemucs_6s' if count == 6 else 'htdemucs'
    if hq:
        model = '04573f0d' if count == 2 else 'htdemucs_ft'
    engine = separator(model)
    rate = engine.samplerate
    data = convert(x, sr, rate, hq)
    names = ['vocals'] if count == 2 else ['vocals', 'drums', 'bass']
    if count == 6:
        names += ['guitar', 'piano']
    stereo = data.T.copy()
    stereo[1] *= sign
    if len(data) < 2 or stereo.mean(axis=0).std() < 1e-8:
        raise ValueError('Se necesita más señal para separar.')
    with torch.inference_mode():
        _, sources = engine.separate_tensor(torch.from_numpy(stereo), sr=rate)
    parts = []
    residual = x.copy()
    for name in names:
        y = sources[name].cpu().numpy().T
        if sign == -1:
            y = y.copy()
            y[:, 1] *= -1
        y = np.ascontiguousarray(convert(y, rate, sr, hq)[:len(x)], dtype='<f4')
        if not np.isfinite(y).all():
            raise ValueError('Salida no finita.')
        residual -= y
        parts.append(y)
    return parts + [residual]


@lru_cache(1)
def pitch_model():
    from importlib.metadata import distribution
    import onnxruntime as ort
    model = distribution('basic-pitch').locate_file('basic_pitch/saved_models/icassp_2022/nmp.onnx')
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    return ort.InferenceSession(str(model), opts, providers=['CPUExecutionProvider'])


def transcribe(x, sr):
    mono, _ = center_and_polarity(x)
    if mono.std() < 1e-7:
        return b'[]'
    model = pitch_model()
    length = len(x) / sr
    signal = convert(mono, sr, 22050, True)
    signal /= max(0.01, np.max(abs(signal)))
    audio = np.pad(signal, (15 * 256, 43844))
    chunks = []
    # 172 output frames minus 15 on each edge. Advance in whole hops
    # so a held note crosses windows without a repeated partial frame.
    hop = 256
    for start in range(0, len(signal), 142 * hop):
        notes, attacks = model.run(['StatefulPartitionedCall:1', 'StatefulPartitionedCall:2'],
                                   {model.get_inputs()[0].name: audio[None, start:start+43844, None]})
        chunks.append(np.stack((notes[0, 15:-15], attacks[0, 15:-15])))
    notes, attacks = np.concatenate(chunks, axis=1)
    dt = hop / 22050
    window = np.hanning(4096)

    def unsupported_octave(key, a, b):
        # Only reject a weak sub-octave when a stronger note coincides
        # and neither the fundamental nor its third harmonic is audible.
        if key + 12 >= notes.shape[1]:
            return False
        lower = notes[a:b, key]
        if lower.max() >= .65 or np.mean(notes[a:b, key+12] > lower) < .65:
            return False
        center = (a + int(lower.argmax())) * hop
        center = max(2048, min(len(signal)-2048, center))
        if len(signal) < len(window):
            return False
        spectrum = np.abs(np.fft.rfft(signal[center-2048:center+2048] * window))
        fundamental = 440 * 2 ** ((key - 48) / 12) * len(window) / 22050

        def peak(k):
            pos = round(fundamental * k)
            return spectrum[max(0, pos-1):pos+2].max(initial=0)

        # Another key a twelfth up can account for harmonic 3.
        third = 0 if key + 19 < notes.shape[1] and notes[a:b, key+19].mean() > .3 else peak(3)
        return max(peak(1), third) < peak(2) * .035
    result = []
    for key, col in enumerate(notes.T):
        active = col >= .24
        active[1:-1] |= active[:-2] & active[2:] & (col[1:-1] >= .12)
        boundaries = np.flatnonzero(np.diff(np.r_[False, active, False]))
        on = attacks[:, key]
        strikes = np.flatnonzero((on > .5) & (on > np.roll(on, 1)) & (on >= np.roll(on, -1)))
        for a, b in boundaries.reshape(-1, 2):
            cuts = [a, *strikes[(strikes > a+3) & (strikes < b-3)], b]
            for first, last in zip(cuts, cuts[1:]):
                start, end = float(first * dt), min(length, float(last * dt))
                if end-start >= .045 and not unsupported_octave(key, first, last):
                    result.append(dict(p=key+21, start=start, end=end,
                                       score=float(col[first:last].max()),
                                       v=int(np.clip(col[first:last].mean()*140, 20, 127))))
    return json.dumps(sorted(result, key=lambda r: r['start'])).encode()


class Handler(BaseHTTPRequestHandler):
    def allowed(self):
        origin = self.headers.get('Origin', '')
        if self.headers.get('Host') != f'127.0.0.1:{PORT}':
            return False
        url = urlsplit(origin)
        return (origin == 'https://vigilioyonatan.github.io' or
                (url.scheme in ('http', 'https') and url.hostname in ('localhost', '127.0.0.1')
                 and not url.path and not url.username))

    def reply(self, status, parts, mime='text/plain; charset=utf-8'):
        self.send_response(status)
        self.send_header('Access-Control-Allow-Origin', self.headers['Origin'])
        self.send_header('Access-Control-Allow-Headers', 'X-Vigilio, Content-Type')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Type', mime)
        if mime == 'application/octet-stream':
            self.send_header('X-Vigilio-Layout', 'planar-f32le')
            self.send_header('Access-Control-Expose-Headers', 'X-Vigilio-Layout')
        self.send_header('Content-Length', str(sum(memoryview(p).nbytes for p in parts)))
        self.end_headers()
        for part in parts:
            if mime == 'application/octet-stream':
                for channel in part.T:
                    self.wfile.write(np.ascontiguousarray(channel, dtype='<f4'))
            else:
                self.wfile.write(part)

    def do_OPTIONS(self):
        if self.allowed():
            self.reply(204, [])
        else:
            self.send_error(403)

    def do_POST(self):
        if not self.allowed() or self.headers.get('X-Vigilio') != 'pcm32':
            return self.send_error(403)
        if not busy.acquire(False):
            return self.reply(409, [b'Motor ocupado.'])
        try:
            self.connection.settimeout(60)
            mode, rate, *quality = self.path.strip('/').split('/')
            if quality and (quality != ['hq'] or mode not in ('2', '4')):
                raise ValueError('Calidad incompatible.')
            sr, size = int(rate), int(self.headers['Content-Length'])
            if mode not in ('2', '4', '6', 'notes') or sr not in (22050, 32000, 44100, 48000, 88200, 96000):
                raise ValueError('Modo o frecuencia incompatible.')
            if not 8 <= size <= sr*8*120 or size % 8:
                raise ValueError('Selecciona hasta 120 s.')
            body = self.rfile.read(size)
            data = np.frombuffer(body, '<f4').reshape(-1, 2)
            if len(body) != size or not np.isfinite(data).all():
                raise ValueError('PCM no válido.')
            if mode == 'notes':
                self.reply(200, [transcribe(data, sr)], 'application/json')
            else:
                self.reply(200, separate(data, sr, int(mode), bool(quality)), 'application/octet-stream')
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as exc:
            print(exc, flush=True)
            self.reply(422, [str(exc)[:200].encode()])
        finally:
            busy.release()


if __name__ == '__main__':
    print(f'Vigilio Audio · 127.0.0.1:{PORT} · Ctrl+C para salir', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
