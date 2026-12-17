"""Recortar frases de un stem o comparar dos o tres pasajes alineados con FFmpeg."""
import argparse
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile


def locate_ffmpeg():
    path = shutil.which("ffmpeg")
    if path:
        return path
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except (ImportError, RuntimeError, OSError) as exc:
        raise ValueError("No se encontró FFmpeg en PATH ni en imageio-ffmpeg") from exc


def run(*args):
    r = subprocess.run([locate_ffmpeg(), "-nostdin", "-hide_banner", "-nostats", "-n", *map(str, args)],
                       stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                       encoding="utf8", errors="replace")
    if r.returncode:
        raise ValueError(r.stderr[-800:])
    return r.stderr


def positive(x):
    n = float(x)
    if not math.isfinite(n) or n < 0:
        raise argparse.ArgumentTypeError("Tiempo negativo o no finito")
    return n


def measure(path):
    report = run("-i", path, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").split("Summary:")[-1]
    i = re.search(r"I:\s*(-?[\d.]+) LUFS", report)
    peak = re.search(r"Peak:\s*(-?[\d.]+) dBFS", report)
    if not i or not peak or float(i[1]) <= -69.9:
        raise ValueError("Sin medida de sonoridad fiable. Usa más contexto y comprueba la señal.")
    return float(i[1]), float(peak[1])


def extract(src, start, duration, dest):
    if not src.is_file():
        raise ValueError(f"Fuente local no encontrada · {src}")
    run("-ss", start, "-i", src.resolve(), "-map", "0:a:0", "-t", duration, "-ar", 48000,
        "-ac", 2, "-c:a", "pcm_f32le", "-f", "f32le", dest)
    if abs(dest.stat().st_size//8 - round(duration*48000)) > 2:
        raise ValueError("Intervalo incompleto. Revisa el inicio y final del audio.")


def pcm(source):
    return ["-f", "f32le", "-ar", "48000", "-ac", "2", "-i", source]


def process(a, tmp):
    final = tmp / "salida.wav"
    if a.modo == "cortar":
        length = a.fin - a.inicio
        attack, release = a.entrada_ms/1000, a.salida_ms/1000
        if length <= 0 or attack + release > length:
            raise ValueError("Duración o fundidos incompatibles")
        raw = tmp / "corte.f32"
        extract(a.fuente, a.inicio, length, raw)
        filters = []
        if attack:
            filters.append(f"afade=t=in:st=0:d={attack}")
        if release:
            filters.append(f"afade=t=out:st={length-release}:d={release}")
        run(*pcm(raw), "-af", ",".join(filters) or "anull", "-c:a", "pcm_s24le", final)
        print(f"Frase · inicio de fuente {a.inicio:.6f} s, duración {length:.6f} s")
    else:
        if a.duracion < .4:
            raise ValueError("Usa al menos 400 ms, preferiblemente una frase completa.")
        parts = []
        inputs = [(a.referencia, a.inicio_ref, "referencia")]
        if a.anterior:
            start = a.inicio_mix if a.inicio_anterior is None else a.inicio_anterior
            inputs.append((a.anterior, start, "anterior"))
        inputs.append((a.mezcla, a.inicio_mix, "recreación"))
        for i, (path, start, _) in enumerate(inputs):
            raw, part = tmp / f"{i}.f32", tmp / f"{i}.wav"
            extract(path, start, a.duracion, raw)
            mono = ["-af", "pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0+0.5*c1"] if a.mono else []
            run(*pcm(raw), *mono, "-c:a", "pcm_f32le", part)
            parts.append(part)
        levels = [measure(part) for part in parts]
        target = min(min(l, l-peak-1.2) for l,peak in levels)
        for i,(l,peak) in enumerate(levels):
            print(f"{'ABC'[i]} {inputs[i][2]} · empieza en {i*(a.duracion+.5):.3f} s · "
                  f"{l:.1f} LUFS, {peak:.1f} dBTP, ajuste {target-l:+.1f} dB")
        filters = "".join(f"[{i}:a]volume={target-l:.5f}dB:precision=double[p{i}];"
                          for i,(l,_) in enumerate(levels))
        sequence = "[p0]"
        for i in range(1, len(parts)):
            filters += f"anullsrc=r=48000:cl=stereo:d=0.5[gap{i}];"
            sequence += f"[gap{i}][p{i}]"
        filters += sequence + f"concat=n={len(parts)*2-1}:v=0:a=1[out]"
        run(*(arg for part in parts for arg in ("-i", part)), "-filter_complex", filters,
            "-map", "[out]", "-c:a", "pcm_s24le", final)
        print(f"Objetivo {target:.1f} LUFS · {'mono duplicado' if a.mono else 'estéreo'}")
    with final.open("rb") as src, a.salida.open("xb") as dst:
        shutil.copyfileobj(src, dst)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="modo", required=True)
    meter = sub.add_parser("medir", help="Medir archivos completos, sin normalizar ni escribir audio")
    meter.add_argument("archivos", type=Path, nargs="+")
    cut = sub.add_parser("cortar", help="Cortar una frase, sin separar fuentes")
    cut.add_argument("fuente", type=Path)
    cut.add_argument("inicio", type=positive)
    cut.add_argument("fin", type=positive)
    cut.add_argument("salida", type=Path)
    cut.add_argument("--entrada-ms", type=positive, default=0)
    cut.add_argument("--salida-ms", type=positive, default=0)
    ab = sub.add_parser("comparar", help="Crear un WAV con referencia, pausa y mezcla")
    ab.add_argument("referencia", type=Path)
    ab.add_argument("mezcla", type=Path)
    ab.add_argument("salida", type=Path)
    ab.add_argument("--inicio-ref", type=positive, default=0)
    ab.add_argument("--inicio-mix", type=positive, default=0)
    ab.add_argument("--duracion", type=positive, required=True)
    ab.add_argument("--anterior", type=Path, help="Insertar la versión previa entre referencia y mezcla")
    ab.add_argument("--inicio-anterior", type=positive, help="Por defecto se usa --inicio-mix")
    ab.add_argument("--mono", action="store_true", help="Escuchar el promedio L/R antes de nivelar")
    a = p.parse_args()
    if a.modo == "medir":
        for path in a.archivos:
            if not path.is_file():
                raise ValueError(f"Fuente local no encontrada · {path}")
            loudness, peak = measure(path.resolve())
            print(f"{path.name} · archivo completo · {loudness:.1f} LUFS integrados · {peak:.1f} dBTP")
        return
    if a.modo == "comparar" and a.inicio_anterior is not None and not a.anterior:
        p.error("--inicio-anterior requiere --anterior")
    if a.salida.suffix.lower() != ".wav" or a.salida.exists():
        p.error("Elige un archivo WAV de salida nuevo")
    with tempfile.TemporaryDirectory() as work:
        process(a, Path(work))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as exc:
        sys.exit(str(exc))
