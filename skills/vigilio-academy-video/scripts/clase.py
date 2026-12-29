"""Plan JSON + WAV estéreo + subtítulos -> hoja de planos o clase vertical."""
import argparse
import json
import math
import os
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont

FPS, W, H = 30, 1080, 1920
WHITE, DIM, GREEN, GOLD = '#f6f5ea', '#a4b4c3', '#5df2c1', '#ffcf57'
FONTS = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts'


@lru_cache(100)
def font(face, size):
    return ImageFont.truetype(str(FONTS / (face + '.ttf')), size)


def text(im, msg, y, size, color=WHITE, x=540, face='seguibl', width=932):
    if any(g in msg for g in '♯♭♮'):
        face = 'seguisym'
    measure = font(face, size).getlength(msg)
    if measure > width:
        size = int(size * width / measure)
    if size < 25:
        raise ValueError('Acorta el rótulo ' + msg)
    ImageDraw.Draw(im).text((x, y), msg, font=font(face, size), anchor='mm', fill=color)


def background():
    y, x = np.ogrid[:H, :W]
    halo = np.exp(-((x-455)**2 + (y-779)**2)/580000)
    pixels = np.stack([8+8*halo, 13+16*halo, 21+21*halo], axis=2)
    pixels += np.random.default_rng(42).normal(0, 1.25, (H, W, 1))
    im = Image.fromarray(pixels.astype('uint8'))
    d = ImageDraw.Draw(im, 'RGBA')
    for a in range(0, H, 60):
        d.line((0, a, W, a), '#92a8be11', 2)
        d.line((a, 0, a, H), '#92a8be11', 2)
    for i, h in enumerate([21, 37, 53, 32, 18]):
        d.rounded_rectangle((71+i*11, 110-h/2, 77+i*11, 110+h/2), 3, GREEN)
    text(im, 'VIGILIO   /   ACADEMY', 110, 29, WHITE, 318, 'consolab', 365)
    d.line((74, 170, 1006, 170), '#354652', 3)
    return im


def stamp(seconds):
    ms = round(seconds * 1000)
    return f'00:{ms//60000:02}:{ms//1000%60:02},{ms%1000:03}'


def read_audio(path):
    peaks = []
    with sf.SoundFile(path) as wav:
        if wav.channels != 2 or wav.samplerate != 48000 or not wav.frames:
            raise ValueError('Prepara el WAV estéreo a 48 kHz')
        duration = wav.frames / 48000
        for block in wav.blocks(blocksize=48000, dtype='float32'):
            values = np.abs(block).max(axis=1)
            peaks.extend(np.maximum.reduceat(values, np.arange(0, len(values), 200)))
    levels = np.array(peaks)
    if not np.isfinite(levels).all() or not 0 < levels.max() < 1:
        raise ValueError('Revisa silencio, picos o valores no finitos')
    return duration, levels**.55


def caption(msg):
    if font('seguibl', 51).getlength(msg) <= 925:
        return [msg]
    words = msg.split()
    if len(words) < 2:
        return [msg]
    cut = min(range(1, len(words)), key=lambda i: abs(len(' '.join(words[:i])) - len(' '.join(words[i:]))))
    return [' '.join(words[:cut]), ' '.join(words[cut:])]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    parser.add_argument('out', type=Path, help='Hoja JPG o PNG, o exportación MP4')
    args = parser.parse_args()
    root, out = args.plan.parent, args.out
    plan = json.loads(args.plan.read_text(encoding='utf-8-sig'))
    audio = root / plan['audio']
    duration, peaks = read_audio(audio)
    scenes = plan['scenes']
    cues = json.loads((root / plan['subs']).read_text(encoding='utf-8-sig'))
    starts = [s['at'] for s in scenes] + [duration]
    if not scenes or starts[0] != 0 or any(not a < b for a, b in zip(starts, starts[1:])):
        raise ValueError('Ordena los planos desde cero hasta antes del fin del WAV')
    last = 0
    for a, b, msg in cues:
        if not last <= a < b <= duration + .001 or not msg.strip():
            raise ValueError(f'Revisa el subtítulo de {a} s')
        last = b
    if not cues:
        raise ValueError('Faltan subtítulos')
    final = out.suffix.lower() == '.mp4'
    srt = out.with_suffix('.srt')
    if out.exists() or (final and srt.exists()):
        raise FileExistsError('Elige un destino nuevo')
    if not 120 <= duration <= 180:
        print('Revisar duración frente al objetivo de 2–3 min.')
    bg = background()
    text(bg, plan['title'].upper(), 1780, 29, DIM, 403, 'consolab', 660)

    @lru_cache(1)
    def plate(i):
        s = scenes[i]
        accent = GOLD if s.get('gold') else GREEN
        im = bg.copy()
        text(im, s['section'].upper(), 110, 29, accent, 800, 'consolab', 410)
        text(im, s['top'].upper(), 342, 116, WHITE, face='impact')
        text(im, s['focus'].upper(), 504, 163, accent, face='impact')
        cursor = None
        if 'image' in s:
            with Image.open(root / s['image']) as source:
                pic = source.convert('RGBA')
            factor = min(932/pic.width, 635/pic.height)
            pic = pic.resize((round(pic.width*factor), round(pic.height*factor)), Image.Resampling.LANCZOS)
            x, y = (W-pic.width)//2, 980-pic.height//2
            im.paste(pic, (x, y), pic)
            if 'cursor' in s:
                left, right, start, end = s['cursor']
                if not (0 <= left < right <= 1 and 0 <= start < end <= duration+.001):
                    raise ValueError('Revisa la región y los tiempos del cursor')
                cursor = (x+left*pic.width, (right-left)*pic.width, y, pic.height, start, end)
        else:
            if 'cursor' in s or not 1 <= len(s['rows']) <= 3:
                raise ValueError('Usa de una a tres filas o una captura')
            for j, (key, value) in enumerate(s['rows']):
                y = 980 + (j-(len(s['rows'])-1)/2)*208
                ImageDraw.Draw(im).rounded_rectangle((76,y-82,1004,y+82),18,'#111f2c','#354652',2)
                text(im, key.upper(), y, 32, DIM, 250, 'consolab', 290)
                text(im, value, y, 58, accent, 690, width=535)
        return im, cursor, accent

    def frame(i, t):
        still, cursor, accent = plate(i)
        im = still.copy()
        d = ImageDraw.Draw(im)
        if cursor:
            x, w, y, h, a, b = cursor
            if a <= t < b:
                pos = x+w*(t-a)/(b-a)
                d.line((pos,y,pos,y+h),WHITE,4)
                d.polygon([(pos-12,y),(pos+12,y),(pos,y+18)],accent)
        d.line((74,170,74+932*t/duration,170),GREEN,4)
        text(im, f'{stamp(t)[3:8]}  /  {stamp(duration)[3:8]}', 1780, 29, DIM, 870, 'consolab', 270)
        for a, b, msg in cues:
            if a <= t < b:
                lines = caption(msg)
                for j, line in enumerate(lines):
                    text(im, line, 1475+(j-(len(lines)-1)/2)*72+round(10*max(0,1-(t-a)*6)**3),51)
                break
        for j in range(91):
            p = round(t*240)+(j-45)*2
            h = 3 + (int(peaks[p:p+2].max()*54) if 0 <= p < len(peaks) else 0)
            d.rounded_rectangle((88+10*j,1670-h,93+10*j,1670+h),2,GREEN if j<=45 else '#395064')
        if t > duration-.35:
            im = Image.blend(im, Image.new('RGB',(W,H)), min(1,(t-duration+.35)/.31))
        return im

    if not final:
        if out.suffix.lower() not in ('.jpg','.png'):
            raise ValueError('Elige JPG, PNG o MP4')
        board = Image.new('RGB', (240*min(4,len(scenes)),426*math.ceil(len(scenes)/4)))
        for i in range(len(scenes)):
            t = (starts[i]+starts[i+1])/2
            board.paste(frame(i,t).resize((240,426)),(240*(i%4),426*(i//4)))
        board.save(out, quality=94)
    else:
        cmd = ['ffmpeg','-v','error','-n','-f','rawvideo','-s','1080x1920','-pix_fmt','rgb24',
               '-framerate',str(FPS),'-i','-','-i',str(audio),'-c:v','libx264','-crf','16',
               '-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart',str(out)]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
            i = 0
            for n in range(math.ceil(duration*FPS)):
                t = n/FPS
                while i+1 < len(scenes) and t >= starts[i+1]:
                    i += 1
                proc.stdin.write(frame(i,t).tobytes())
        if proc.returncode:
            raise RuntimeError('Error de exportación')
        with srt.open('x', encoding='utf-8') as f:
            for j, (a, b, msg) in enumerate(cues, 1):
                f.write(f'{j}\n{stamp(a)} --> {stamp(b)}\n{msg}\n\n')
    print(f'{duration:.2f} s · {len(scenes)} planos · {len(cues)} subtítulos · {out.name}')


if __name__ == '__main__':
    main()
