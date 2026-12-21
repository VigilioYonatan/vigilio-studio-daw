"""Local PCM analysis for Vigilio Studio. No file paths accepted over HTTP."""
import json
import os
import threading
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import numpy as np
from scipy.signal import resample_poly

PORT = 18742
busy = threading.Lock()


@lru_cache(1)
def separator(model):
    import torch
    from demucs_infer.api import Separator
    torch.set_num_threads(max(1, min(6, (os.cpu_count() or 2) // 2)))
    return Separator(model=model, device='cpu', shifts=0)


def separate(x, sr, count):
    import torch
    engine = separator('htdemucs_6s' if count == 6 else 'htdemucs')
    if x.mean(axis=1).std() < 1e-7:
        raise ValueError('Se necesita señal en el canal central.')
    rate = engine.samplerate
    data = resample_poly(x, rate, sr, axis=0) if sr != rate else x.copy()
    with torch.inference_mode():
        _, sources = engine.separate_tensor(torch.from_numpy(data.T.copy()), sr=rate)
    names = ['vocals'] if count == 2 else ['vocals', 'drums', 'bass']
    if count == 6:
        names += ['guitar', 'piano']
    residual = x.copy()
    parts = []
    for name in names:
        y = sources[name].cpu().numpy().T
        if sr != rate:
            y = resample_poly(y, sr, rate, axis=0)
        y = np.ascontiguousarray(y[:len(x)], dtype='<f4')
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
    model = pitch_model()
    length = len(x) / sr
    signal = resample_poly(x.mean(axis=1), 22050, sr)
    signal /= max(0.01, np.max(abs(signal)))
    audio = np.pad(signal, (15 * 256, 43844))
    chunks = []
    for start in range(0, len(signal), 43844 - 30 * 256):
        notes, attacks = model.run(['StatefulPartitionedCall:1', 'StatefulPartitionedCall:2'],
                                   {model.get_inputs()[0].name: audio[None, start:start+43844, None]})
        chunks.append(np.stack((notes[0, 15:-15], attacks[0, 15:-15])))
    notes, attacks = np.concatenate(chunks, axis=1)
    dt = (43844 - 30 * 256) / (142 * 22050)
    result = []
    for key, col in enumerate(notes.T):
        boundaries = np.flatnonzero(np.diff(np.r_[False, col >= .24, False]))
        on = attacks[:, key]
        strikes = np.flatnonzero((on > .5) & (on > np.roll(on, 1)) & (on >= np.roll(on, -1)))
        for a, b in boundaries.reshape(-1, 2):
            cuts = [a, *strikes[(strikes > a+3) & (strikes < b-3)], b]
            for first, last in zip(cuts, cuts[1:]):
                start, end = float(first * dt), min(length, float(last * dt))
                if end-start >= .045:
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
            mode, rate = self.path.strip('/').split('/')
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
                self.reply(200, separate(data, sr, int(mode)), 'application/octet-stream')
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
