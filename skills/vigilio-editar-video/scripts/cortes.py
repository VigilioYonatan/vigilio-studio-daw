"""Calcula el montaje de una revisión a 60 fps y 48 kHz sin abrir ni editar medios."""
import argparse
import math
import re
from fractions import Fraction


def clock(value):
    """Segundos, MM:SS o HH:MM:SS con fracciones decimales."""
    if not re.fullmatch(r"(?:\d+:){0,2}\d+(?:[.,]\d+)?", value):
        raise ValueError(f"Tiempo inválido {value!r}")
    t = Fraction(0)
    for i, field in enumerate(value.replace(",", ".").split(":")):
        n = Fraction(field)
        if i and n >= 60:
            raise ValueError(f"Unidad fuera de rango en {value!r}")
        t = t * 60 + n
    return t


def intervals(values, duration):
    spans = []
    for value in values:
        start, _, end = value.partition("-")
        a, b = clock(start), clock(end)
        if not 0 <= a < b <= duration:
            raise ValueError(f"Revisa el intervalo {value} y la duración de la versión")
        spans.append((a, b))
    merged = []
    for a, b in sorted(spans):
        if merged and a <= merged[-1][1]:
            first, last = merged[-1]
            merged[-1] = first, max(last, b)
        else:
            merged.append((a, b))
    return merged


def stamp(t):
    minutes, ms = divmod(round(t * 1000), 60000)
    return f"{minutes:02d}:{ms // 1000:02d}.{ms % 1000:03d}"


def plan(duration, cuts, protected):
    old = new = Fraction(0)
    rows = []
    for start, end in cuts + [(duration, duration)]:
        for a, b in protected:
            if start < b and end > a:
                raise ValueError(f"Corte {stamp(start)}–{stamp(end)} toca el tramo protegido "
                                 f"{stamp(a)}–{stamp(b)}")
        if old < start:
            stop = new + start - old
            rows.append((old, start, new, stop))
            new = stop
        old = end
    if not rows:
        raise ValueError("No queda material reproducible")
    return rows


def project_spans(rows, spans):
    """Proyecta ventanas del origen al montaje sin atravesar cortes eliminados."""
    for a, b, c, _ in rows:
        for start, end in spans:
            left, right = max(a, start), min(b, end)
            if left < right:
                yield left, right, c + left - a, c + right - a


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("duracion", help="Duración de la versión vista por el usuario")
    for key in ("quitar", "proteger", "aviso"):
        parser.add_argument("--" + key, action="append", default=[], metavar="INICIO-FIN",
                            help="Se puede repetir. Todos los tiempos son de la misma versión")
    parser.add_argument("--mostrar", action="append", default=[], metavar="INICIO-FIN",
                        help="Traslada ventanas del videoclip al nuevo reloj. Repetible")
    args = parser.parse_args()
    try:
        duration = clock(args.duracion)
        cuts, protected, flags = (intervals(v, duration)
                                  for v in (args.quitar, args.proteger, args.aviso))
        rows = plan(duration, cuts, protected)
        windows = intervals(args.mostrar, duration)
    except ValueError as exc:
        parser.error(str(exc))
    print("origen\tdestino\tcuadro destino (60 fps)\tmuestra destino (48 kHz)")
    for a, b, c, d in rows:
        print(f"{stamp(a)}–{stamp(b)}\t{stamp(c)}–{stamp(d)}\t{math.ceil(c*60)}\t{round(c*48000)}")
    print("Duración final", stamp(rows[-1][-1]))
    if windows:
        print("Videoclip: origen conservado y destino")
        visible = list(project_spans(rows, windows))
        if not visible:
            print("Ninguna ventana visible tras los cortes.")
        for a, b, c, d in visible:
            print(f"{stamp(a)}–{stamp(b)}\t{stamp(c)}–{stamp(d)}")
    if flags:
        print("Tiempo señalado sin solapes en la versión de origen",
              stamp(sum(b-a for a, b in flags)))
        print("No predice el dictamen de la plataforma.")


if __name__ == "__main__":
    main()
