"""Vigilio vertical preset. Python 3.10+, ffmpeg and ffprobe on PATH."""
import argparse
import array
import json
import math
import subprocess
import sys
from fractions import Fraction
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def run(*args):
    return subprocess.check_output([str(x) for x in args], stdin=subprocess.DEVNULL)


def audio_hash(path):
    return run("ffmpeg", "-v", "error", "-i", path, "-map", "0:a:0", "-c", "copy",
               "-f", "hash", "-hash", "sha256", "-").decode().strip()


def stream(path, kind):
    data = json.loads(run("ffprobe", "-v", "error", "-select_streams", kind + ":0",
                          "-show_streams", "-of", "json", path))
    require(data["streams"], f"Falta pista {kind} en {path}")
    return data["streams"][0]


def plan(args):
    n, d = map(int, args.meter.split("/"))
    require(n > 0 and d > 0 and args.bpm > 0 and args.bars > 0 and args.blocks > 0,
            "El tempo, compás y número de bloques deben ser positivos")
    unit = Fraction(240 * n * args.bars, d) / args.bpm
    print("inicio_bloque\tsegundo\tcuadro_60fps\tmuestra_48k")
    for k in range(args.blocks + 1):
        t = k * unit
        name = str(k) if k < args.blocks else "tema"
        print(f"{name}\t{float(t):.6f}\t{math.ceil(t * 60)}\t{round(t * 48000)}")


def verify(path, same=None, fade=False):
    v, a = stream(path, "v"), stream(path, "a")
    require((v["width"], v["height"]) == (1080, 1920), "Se esperaba 1080 × 1920")
    require(v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p", "Revisar formato de video")
    require(Fraction(v["avg_frame_rate"]) == 60, "Revisar tasa de cuadros")
    require((a["codec_name"], int(a["sample_rate"]), a["channels"]) == ("aac", 48000, 2),
            "Se esperaba AAC estéreo a 48 kHz")
    duration = float(v["duration"])
    diff = abs(duration - float(a["duration"]))
    require(diff <= 1/60 + 1e-6, f"Duraciones difieren {diff:.4f} s")
    require(abs(float(v["start_time"]) - float(a["start_time"])) <= 1/60, "Inicios desfasados")
    digest = audio_hash(path)
    if same:
        require(digest == audio_hash(same), "El audio comprimido difiere de la referencia")
    # Read every frame's presentation timestamp, not just the declared rate.
    stamps = run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                 "frame=best_effort_timestamp_time", "-of", "csv=p=0", path).decode()
    times = [float(line.split(",")[0]) for line in stamps.splitlines() if line.strip()]
    require(times and abs(len(times) - duration * 60) < 0.1, "Revisar recuento de cuadros")
    require(all(abs(t-times[0]-i/60) < 0.001 for i, t in enumerate(times)),
            "Intervalo de cuadros irregular")
    # Decode the full audio stream, retaining only its last few milliseconds.
    with subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", str(path),
                           "-map", "0:a:0", "-f", "f32le", "-"], stdout=subprocess.PIPE) as proc:
        tail = b""
        while chunk := proc.stdout.read(65536):
            tail = (tail + chunk)[-384:]
        require(proc.wait() == 0 and tail, "Fallo de decodificación de audio")
    if fade:
        values = array.array("f", tail)
        if sys.byteorder != "little":
            values.byteswap()
        require(all(abs(x) < .001 for x in values), "El final de audio supera −60 dBFS")
        frame = run("ffmpeg", "-v", "error", "-sseof", "-1", "-i", path, "-an",
                    "-vf", "scale=180:320,format=gray", "-fps_mode", "passthrough",
                    "-f", "rawvideo", "-")
        require(len(frame) >= 180*320 and max(frame[-180*320:]) < 12, "Revisar cierre a negro")
    print(f"{path} | {duration:.3f} s | {len(times)} cuadros | Δ {diff:.4f} s | {digest}")


def export(args):
    v, a = stream(args.video, "v"), stream(args.audio, "a")
    require((v["width"], v["height"]) == (1080, 1920) and Fraction(v["avg_frame_rate"]) == 60,
            "Prepara primero el montaje a 1080 × 1920 y 60 fps")
    require(a["channels"] == 2 and int(a["sample_rate"]) == 48000,
            "Prepara primero el audio estéreo a 48 kHz")
    require(abs(float(v["duration"]) - float(a["duration"])) <= 1/60 + 1e-6,
            "Alinea las duraciones de las fuentes antes de exportar")
    output = [args.folder / name for name in ("Master.mp4", "Mobile.mp4")]
    require(not any(path.exists() for path in output), "Elige otra carpeta para preservar las versiones")
    args.folder.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-nostdin", "-n", "-v", "error", "-i", args.video, "-i", args.audio,
           "-filter_complex", "[0:v:0]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,split=2[m][p]"]
    for i, path in enumerate(output):
        cmd += ["-map", ("[m]", "[p]")[i], "-map", "1:a:0", "-map_metadata", "-1",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                "-g", "120", "-movflags", "+faststart"]
        if args.nvenc:
            cmd += ["-c:v", "h264_nvenc", "-preset", ("p4", "p6")[i], "-rc", "vbr",
                    "-cq", ("16", "21")[i], "-b:v", ("0", "12M")[i]]
            if i:
                cmd += ["-maxrate", "17M", "-bufsize", "22M", "-spatial-aq", "1", "-aq-strength", "6"]
        else:
            cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", ("16", "20")[i]]
        cmd += ["-c:a", "copy"] if a["codec_name"] == "aac" else ["-c:a", "aac", "-b:a", "320k"]
        cmd.append(path)
    subprocess.run(cmd, check=True)
    for path in output:
        verify(path, args.audio if a["codec_name"] == "aac" else output[0], args.fade)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True)
    timing = commands.add_parser("plan", help="Cortes por compás a tempo constante")
    timing.add_argument("bpm", type=Fraction)
    timing.add_argument("--meter", default="4/4")
    timing.add_argument("--bars", type=int, default=2)
    timing.add_argument("--blocks", type=int, default=8)
    timing.set_defaults(fn=plan)
    check = commands.add_parser("check", help="Comprueba el perfil vertical")
    check.add_argument("video", type=Path)
    check.add_argument("--same-audio", type=Path)
    check.set_defaults(fn=lambda a: verify(a.video, a.same_audio, a.fade))
    encode = commands.add_parser("export", help="Empaqueta un montaje ya sincronizado")
    encode.add_argument("video", type=Path)
    encode.add_argument("audio", type=Path)
    encode.add_argument("folder", type=Path)
    encode.add_argument("--nvenc", action="store_true")
    encode.set_defaults(fn=export)
    for sub in (check, encode):
        sub.add_argument("--fade", action="store_true", help="Exige negro y silencio al final")
    args = parser.parse_args()
    try:
        args.fn(args)
    except (ValueError, OSError, KeyError, ZeroDivisionError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Error: {error}\n")


if __name__ == "__main__":
    main()
