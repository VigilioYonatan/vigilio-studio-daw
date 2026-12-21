"""Audita Vigilio v2. Recorta solamente MIDI lineal expresamente elegido."""
import argparse
from collections import Counter, defaultdict
import hashlib
import copy
import json
import math
import shutil
import sys
import zipfile
from pathlib import Path


def check_routes(project, manifest=None, legacy=False):
    tracks = project["tracks"]
    by_id = {t["id"]: t for t in tracks}
    if len(by_id) != len(tracks):
        raise ValueError("Hay ID de pista repetidos")
    racks = project.get("drumRacks") or {}
    # Preserve project.json as stored. Validate the legacy and restored graphs
    # without materializing a second copy of the project or the media.
    channels = {}
    slots = {}
    links = (manifest or {}).get("drumPadChannels", [])
    if links is None:
        links = []
    if not isinstance(links, list) or len(links) > len(tracks):
        raise ValueError("Mapa de canales de pad inválido")

    def register(owner, slot, child, portable):
        if not isinstance(owner, str) or not isinstance(child, str):
            raise ValueError("ID de canal o rack inválido")
        tr = by_id.get(child, {})
        rack = racks.get(owner)
        if (by_id.get(owner, {}).get("kind") != "drum" or tr.get("kind") != "bus"
                or type(slot) is not int or not 0 <= slot < 16
                or not isinstance(rack, list) or slot >= len(rack)
                or not isinstance(rack[slot], dict)):
            raise ValueError(f"Canal sin rack o pad válido · {child} → {owner} · índice {slot}")
        if child in channels or (owner, slot) in slots:
            raise ValueError(f"Canal o pad duplicado · {child} · {owner} pad {slot+1}")
        out = rack[slot].get("outTarget") or "track"
        if portable:
            if tr.get("busId") != by_id[owner].get("busId") or out != "bus:" + child:
                raise ValueError(f"Salida compatible incoherente · {child} · {owner} pad {slot+1}")
        elif out != "track":
            print(f"Revisar · pad {slot+1} de {owner} omite su canal {child} por salida {out}")
        channels[child] = owner
        slots[owner, slot] = child

    for t in tracks:
        if t.get("padSlot") is not None:
            register(t.get("busId"), t["padSlot"], t["id"], False)
    native = len(channels)
    portable_channels = set()
    for link in links:
        if not isinstance(link, list) or not (len(link) == 3 or (len(link) == 4 and link[3] == "implicit")):
            raise ValueError("Enlace de pad compatible inválido")
        register(*link[:3], True)
        portable_channels.add(link[2])
    if native:
        print(f"Canales nativos · {native} · v173 rechaza su enlace al rack")
    if links:
        print(f"Canales con salidas compatibles · {len(links)} · comprobar al reabrir")
    for i, t in enumerate(tracks):
        parent = t.get("busId")
        if t["id"] in channels:
            parent = by_id[channels[t["id"]]].get("busId")
        seen = {t["id"]}
        while parent is not None:
            if parent in seen or parent in channels or by_id.get(parent, {}).get("kind") != "bus":
                raise ValueError(f"Ruta inválida o cíclica · {t['id']} → {parent}")
            seen.add(parent)
            parent = by_id[parent].get("busId")
        if t["kind"] != "bus" and t.get("busId") is None:
            print(f"Directo a Master, revisar si corresponde agrupar · {i+1} {t['name']}")
    for owner, rack in racks.items():
        for slot, pad in enumerate(rack):
            target = pad.get("outTarget") or "track"
            if target in ("track", "master"):
                continue
            if not isinstance(target, str):
                raise ValueError(f"Salida de pad inválida · {owner} pad {slot+1}")
            bus = target.removeprefix("bus:")
            declared = bus in portable_channels and slots.get((owner, slot)) == bus
            if (not target.startswith("bus:") or by_id.get(bus, {}).get("kind") != "bus"
                    or (bus in channels and not declared)):
                raise ValueError(f"Destino inválido · {owner} pad {slot+1} → {target}")
    for key in ("revOut", "dlOut"):
        target = (project.get("master") or {}).get(key)
        if target and target != "master" and (target in channels or by_id.get(target, {}).get("kind") != "bus"):
            raise ValueError(f"Retorno inválido · {key} → {target}")
    if len(set(c["id"] for c in project["clips"])) != len(project["clips"]):
        raise ValueError("Hay ID de clip repetidos")
    owners = set(channels.values())
    events = {owner: Counter() for owner in owners}
    patterns = Counter()
    for c in project["clips"]:
        if type(c["track"]) is not int or not 0 <= c["track"] < len(tracks):
            raise ValueError(f"Pista inexistente en {c['id']}")
        tid = tracks[c["track"]]["id"]
        if tid in channels:
            raise ValueError(f"Clip en canal de mezcla · {c['id']} · revisa el rack {channels[tid]}")
        if tid in owners and c.get("kind") == "midi":
            patterns[tid] += 1
            events[tid].update(n["p"] for n in c.get("notes", []))
    for owner in sorted(owners):
        counts = events[owner]
        print(f"{by_id[owner]['name']} · {patterns[owner]} clips · {sum(counts.values())} eventos MIDI escritos")
        notes = set()
        for index, pad in enumerate(racks[owner]):
            note = pad.get("note")
            if note is None:
                print(f"  Pad {index+1} sin nota explícita · comprueba el mapa del kit")
                continue
            if note in notes:
                raise ValueError(f"Nota MIDI repetida · {owner} · {note}")
            notes.add(note)
            child = slots.get((owner, index))
            if child:
                print(f"  Pad {index+1} · {by_id[child]['name']} · MIDI {note} · {counts[note]} eventos")
        if counts.keys() - notes:
            print("  Revisar notas sin pad explícito", sorted(counts.keys() - notes))
    if legacy and native:
        raise ValueError("Ruteo incompatible con v173. Exporta una copia compatible o usa el lector nativo.")
    return owners


def verify_media(z, manifest):
    hashes = {}
    verified = 0
    if manifest.get("missingOnExport"):
        raise ValueError("El manifiesto declara medios faltantes")
    paths = set(z.namelist())
    for record in manifest.get("files", []):
        name = record["path"]
        if name in hashes or name not in paths:
            raise ValueError(f"Medio duplicado o ausente · {name}")
        if record.get("size") is not None and record["size"] != z.getinfo(name).file_size:
            raise ValueError(f"Tamaño de medio incorrecto · {name}")
        digest = hashlib.sha256()
        with z.open(name) as stream:
            for data in iter(lambda: stream.read(1024 * 1024), b""):
                digest.update(data)
        hashes[name] = digest.hexdigest()
        if record.get("sha256"):
            if record["sha256"].lower() != hashes[name]:
                raise ValueError(f"SHA-256 incorrecto · {name}")
            verified += 1
    for aid, asset in manifest.get("assets", {}).items():
        digest = hashes.get(asset.get("path"))
        if not digest or asset.get("sha256") and asset["sha256"].lower() != digest:
            raise ValueError(f"Referencia de medio inválida · {aid}")
    print(f"Medios del manifiesto · {len(hashes)} archivos · {verified} SHA-256 comprobados")
    return hashes


def read_manifest(z):
    if len(z.namelist()) != len(set(z.namelist())) or z.testzip():
        raise ValueError("Paquete con entradas duplicadas o dañadas")
    manifest = json.loads(z.read("manifest.json"))
    if (manifest.get("format"), manifest.get("packageVersion"),
        manifest.get("projectVersion"), manifest.get("projectFile")) != (
            "vigilio-vdawpack", 1, 2, "project.json"):
        raise ValueError("Versión desconocida. Usa el editor de Vigilio")
    return manifest


def media_inventory(project, manifest, hashes):
    """Group declared links by actual file bytes, independently of names or IDs."""
    assets = manifest.get("assets", {})
    inventory = {digest: Counter() for digest in hashes.values()}

    def link(aid, track, role):
        if aid:
            if aid not in assets:
                raise ValueError(f"Medio sin declarar · {track} · {role} · {aid}")
            digest = hashes[assets[aid]["path"]]
            inventory[digest][track, role] += 1

    tracks = project["tracks"]
    for c in project["clips"]:
        index = c["track"]
        if type(index) is not int or not 0 <= index < len(tracks):
            raise ValueError(f"Pista inexistente en {c['id']}")
        tid = tracks[index]["id"]
        if c["kind"] == "audio":
            link(c.get("assetId"), tid, "clip")
        for take in c.get("takes") or []:
            link(take.get("assetId"), tid, "toma")
    for t in tracks:
        tid = t["id"]
        for zone in (t.get("pluginParams") or {}).get("zones") or []:
            link(zone.get("assetId"), tid, "zona")
        for frozen in t.get("frozenAssetIds") or []:
            link(frozen.get("assetId"), tid, "Freeze")
        for pad in (project.get("drumRacks") or {}).get(tid, []):
            link(pad.get("wavAssetId"), tid, "pad")
            for layer in pad.get("layers") or []:
                link(layer.get("wavAssetId"), tid, "capa de pad")
        patch = (project.get("serumStates") or {}).get(tid, {}).get("patch", {})
        for osc in "ABCN":
            for zone in ((patch.get("lab") or {}).get(osc + "zones") or [])[:48]:
                if isinstance(zone, dict):
                    link(zone.get("assetId"), tid, osc + " · Multi")
            for key in ("smpId", "wtId"):
                link(patch.get(osc + key), tid, osc + " · " + key)
    return inventory


def report_media(project, manifest, hashes, previous):
    current = media_inventory(project, manifest, hashes)
    old = {}
    if previous:
        print("Paquete anterior")
        with zipfile.ZipFile(previous) as z:
            prior = read_manifest(z)
            old = media_inventory(json.loads(z.read("project.json")), prior, verify_media(z, prior))
    names = {t["id"]: t["name"] for t in project["tracks"]}
    aliases = defaultdict(list)
    for aid, asset in manifest.get("assets", {}).items():
        aliases[hashes[asset["path"]]].append(aid)
    print(f"Actual · {len(current)} contenidos únicos · {len(hashes)} archivos")
    if previous:
        print(f"Nuevos · {len(current.keys()-old.keys())} · heredados · {len(current.keys() & old.keys())}"
              f" · retirados · {len(old.keys()-current.keys())}")
    for digest, links in current.items():
        if previous and digest in old and old[digest] == links:
            continue
        status = "Actual" if not previous else "Uso distinto" if digest in old else "Nuevo"
        detail = ", ".join(f"{names[tid]} ({tid}) · {role} ×{n}" for (tid, role), n in links.items())
        print(status, digest[:12], ", ".join(aliases[digest]), "·", detail or "sin vínculo reconocido")
    print("Cuenta archivos y vínculos declarados. Comprueba disparos, origen y dependencia de oído.")


def inspect_clip(project, c):
    keys = {"id", "kind", "name", "track", "start", "len", "notes", "color", "muted"}
    if any(k not in keys for k in c):
        raise ValueError("clip con campos adicionales, revisar en el editor")
    if c.get("kind") != "midi" or not c.get("notes"):
        raise ValueError("no es un clip MIDI con notas")
    if (project.get("tsNum"), project.get("tsDen")) != (4, 4):
        raise ValueError("solo se recorta automáticamente en 4/4")
    tempo = project.get("tempoMap") or []
    if len(tempo) > 1 or any(e.get("bar") != 0 or e.get("tsNum",4) != 4 or
                             e.get("tsDen",4) != 4 for e in tempo):
        raise ValueError("mapa variable")
    if any(c["id"] in json.dumps(project.get(k), ensure_ascii=False)
           for k in ("scenes", "takes", "comp")):
        raise ValueError("posible vínculo de sesión o toma")
    tr = project["tracks"][c["track"]]
    if any(v for k,v in tr.items() if "freez" in k.lower() or "frozen" in k.lower()):
        raise ValueError("revisar congelado")
    if not math.isfinite(c["start"]) or c["start"] < 0 or not 0 < c["len"] < math.inf:
        raise ValueError("rango inválido")
    spans = []
    for n in c["notes"]:
        if set(n) - {"s", "d", "p", "v"}:
            raise ValueError("la nota usa expresión o metadatos adicionales")
        s, d = n["s"], n["d"]
        if not (s >= 0 and d > 0 and s+d <= c["len"]*16 + 1e-8):
            raise ValueError("nota fuera de la región")
        spans.append((s, s+d))
    spans.sort()
    end = spans[0][1]
    for s, finish in spans[1:]:
        if s-end >= 16:
            print(f"  Pausa interna de {(s-end)/16:.3f} compases desde {c['start']+end/16:.4f}, escuchar")
        end = max(end, finish)
    return math.floor(spans[0][0]), min(math.ceil(end), c["len"]*16)


def trim(c, left, right):
    old = copy.deepcopy(c)
    c["start"] += left/16
    c["len"] = (right-left)/16
    for n, prior in zip(c["notes"], old["notes"]):
        n["s"] -= left
        for delta in (0, n["d"]):
            x = old["start"] + (prior["s"] + delta)/16
            y = c["start"] + (n["s"] + delta)/16
            if not math.isclose(x, y, abs_tol=1e-10, rel_tol=0):
                raise ValueError("Cambió la posición de una nota")


def check_chops(project, manifest, track_id, origin=None, expected=None, tolerance_ms=10):
    """Modo estricto para disparos monofónicos a velocidad de reproducción original."""
    idx = next((i for i, t in enumerate(project["tracks"]) if t["id"] == track_id), None)
    if idx is None or project["tracks"][idx].get("pluginId") != "vsampler":
        raise ValueError(f"Indica el ID de una pista V-Sampler · {track_id}")
    track = project["tracks"][idx]
    params = track["pluginParams"]
    zones = params.get("zones") or []
    if not zones or any(params.get(k) for k in ("useStarter", "loopOn", "rrMode", "transpose", "fineCents")):
        raise ValueError("Se esperan zonas propias sin loop, round robin ni transposición. Revisión manual.")
    for zone in zones:
        aid = zone.get("assetId")
        if not aid or aid not in manifest.get("assets", {}):
            raise ValueError(f"Zona sin medio en el paquete · {aid}")
        if zone.get("articulation") or zone.get("bounceSlice"):
            raise ValueError("Articulación o slice especial. Revisa el disparo en Vigilio.")
        if not (0 <= zone.get("loKey", 0) <= zone["rootMidi"] <= zone.get("hiKey", 127) <= 127
                and 0 <= zone.get("velLo", 0) <= zone.get("velHi", 127) <= 127
                and 0 <= zone.get("trimStartPct", 0) < zone.get("trimEndPct", 1) <= 1):
            raise ValueError(f"Rango o recorte inválido · {aid}")
    bpm, tempo = project["bpm"], project.get("tempoMap") or []
    if ((project["tsNum"], project["tsDen"]) != (4, 4) or not 0 < bpm < math.inf
            or len(tempo) > 1 or any(e.get("bar") != 0 or e.get("bpm", bpm) != bpm
            or (e.get("tsNum", 4), e.get("tsDen", 4)) != (4, 4) for e in tempo)):
        raise ValueError("La conversión automática requiere 4/4 y BPM constantes.")
    if origin is not None and not 0 <= origin < math.inf:
        raise ValueError("Origen de fuente inválido")
    if not 0 <= tolerance_ms < math.inf:
        raise ValueError("Tolerancia inválida")
    clips = sorted((c for c in project["clips"] if c["track"] == idx), key=lambda c: c["start"])
    if not clips or (expected is not None and len(clips) != len(expected)):
        raise ValueError(f"Comprueba el número de clips de {track_id} · encontrados {len(clips)}")
    end = 0
    total = 0
    for i, c in enumerate(clips):
        cid = c["id"]
        inspect_clip(project, {k: v for k, v in c.items() if k not in ("scaleRoot", "scaleMode")})
        if c.get("muted"):
            raise ValueError(f"Clip silenciado · {cid}")
        if c["start"] < end - 1e-8:
            raise ValueError(f"Clips solapados en modo monofónico · {cid}")
        end = c["start"] + c["len"]
        attacks = sorted(c["notes"], key=lambda n: n["s"])
        previous = 0
        used = Counter()
        for n in attacks:
            key, vel = n["p"], n["v"]
            if not (0 <= key <= 127 and 1 <= vel <= 127) or n["s"] < previous - 1e-8:
                raise ValueError(f"Nota inválida o disparos solapados · {cid}")
            previous = n["s"] + n["d"]
            matches = [z for z in zones if z.get("loKey", 0) <= key <= z.get("hiKey", 127)
                       and z.get("velLo", 0) <= vel <= z.get("velHi", 127)]
            if len(matches) != 1 or matches[0]["rootMidi"] != key:
                raise ValueError(f"{cid} · MIDI {key}, VE {vel} · {len(matches)} zonas, se requiere una única zona en su raíz")
            used[matches[0]["assetId"]] += 1
            total += 1
        first = c["start"] + attacks[0]["s"]/16
        pos = f"{cid} · primer ataque en compás {first+1:.6f}"
        if origin is not None:
            seconds = origin + (first - project["loopStart"]) * 240/bpm
            pos += f" · fuente {seconds:.6f} s"
            if expected is not None:
                delta = (seconds - expected[i])*1000
                if not 0 <= expected[i] < math.inf or abs(delta) > tolerance_ms + 1e-7:
                    raise ValueError(f"{pos} · desfase {delta:+.3f} ms")
        print(pos, "·", dict(used))
    print(f"{track['name']} · {len(clips)} clips · {total} disparos escritos · comprobar mute, FX y sonido real en Vigilio")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("archivo", type=Path)
    ap.add_argument("--clip", action="append", default=[], help="ID exacto, repetible")
    ap.add_argument("--salida", type=Path, help="Nuevo .vdawpack sin sobrescribir")
    ap.add_argument("--resumen", action="store_true", help="Omitir el listado y recorte individual de clips")
    ap.add_argument("--medios", action="store_true", help="Comprobar archivos del manifiesto y SHA-256 disponibles")
    ap.add_argument("--muestras", action="store_true", help="Inventariar medios por contenido y vínculos por pista")
    ap.add_argument("--anterior", type=Path, help="Con --muestras, comparar con otro .vdawpack")
    ap.add_argument("--v173", action="store_true", help="Rechazar canales nativos que el lector v173 no admite")
    ap.add_argument("--chops", metavar="ID", help="Auditar una pista V-Sampler monofónica sin transposición")
    ap.add_argument("--origen", type=float, help="Segundo del original que corresponde a loopStart")
    ap.add_argument("--entradas", type=float, nargs="+", help="Primer ataque esperado de cada clip en la fuente, en segundos")
    ap.add_argument("--tolerancia-ms", type=float, default=10, help="Margen para --entradas, en ms")
    args = ap.parse_args()
    if args.anterior and not args.muestras:
        ap.error("--anterior requiere --muestras")
    if args.muestras and (args.clip or args.salida):
        ap.error("--muestras solo permite lectura")
    if args.chops and (args.clip or args.salida):
        ap.error("--chops solo permite lectura")
    if args.origen is not None and not args.chops or args.entradas and args.origen is None:
        ap.error("Usa --origen con --chops, y --entradas con ambos")
    if args.resumen and (args.clip or args.salida):
        ap.error("--resumen es solo de lectura")
    if bool(args.clip) != bool(args.salida):
        ap.error("Para recortar indica tanto --clip como --salida")
    if args.salida and args.salida.suffix.lower() != ".vdawpack":
        ap.error("La salida debe ser .vdawpack")
    with zipfile.ZipFile(args.archivo) as z:
        manifest = read_manifest(z)
        project = json.loads(z.read("project.json"))
        shared = check_routes(project, manifest, args.v173)
        if args.medios or args.chops or args.muestras:
            hashes = verify_media(z, manifest)
            if args.muestras:
                report_media(project, manifest, hashes, args.anterior)
            else:
                media_inventory(project, manifest, hashes)
        if args.chops:
            check_chops(project, manifest, args.chops, args.origen, args.entradas, args.tolerancia_ms)
        print(f"Estructura revisada · {len(project['tracks'])} pistas · {len(project['clips'])} clips · falta comprobar la escucha en el DAW")
        if args.resumen or args.muestras:
            return
        pending = set(args.clip)
        for c in project["clips"]:
            chosen = c["id"] in pending
            if c["kind"] != "midi" and not chosen:
                continue
            print(f"{c['id']} · {c.get('name','')}")
            try:
                if project["tracks"][c["track"]]["id"] in shared:
                    raise ValueError("Patrón compartido. Conserva los silencios del ciclo y edita en el rack.")
                left, right = inspect_clip(project, c)
            except ValueError as exc:
                if chosen:
                    raise
                print("  Revisión manual ·", exc)
                continue
            print(f"  Márgenes completos en pasos · inicio {left}, final {c['len']*16-right:g}")
            if chosen:
                trim(c, left, right)
                pending.remove(c["id"])
                print(f"  Propuesta · inicio {c['start']:.6f}, duración {c['len']:.6f} compases")
        if pending:
            raise ValueError(f"ID inexistentes {sorted(pending)}")
        if not args.salida:
            return
        data = json.dumps(project, ensure_ascii=False, allow_nan=False).encode("utf8")
        with zipfile.ZipFile(args.salida, "x", compression=zipfile.ZIP_DEFLATED, allowZip64=True) as out:
            for member in z.namelist():
                if member == "project.json":
                    out.writestr(member, data)
                else:
                    with z.open(member) as src, out.open(member, "w", force_zip64=z.getinfo(member).file_size >= 2**31) as dst:
                        shutil.copyfileobj(src, dst)
    print("Copia creada. Reabrir y comprobar LFO, colas y automatizaciones.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, AttributeError, zipfile.BadZipFile) as exc:
        sys.exit(f"No se pudo completar la operación · {exc}")
