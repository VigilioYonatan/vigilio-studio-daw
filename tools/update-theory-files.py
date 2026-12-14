"""Install the self-contained path beside the three narrated HTML editions."""
import argparse
from datetime import datetime
from pathlib import Path
import shutil
import tempfile

ROUTE = "01_TEORIA_MUSICAL_SENIOR.html"
FILES = {
    "01_TEORIA_MUSICAL_BASICA_V4.html": "base",
    "01-TEORIA_MUSICAL_INTERMEDIA_V2_TDAH_SENIOR.html": "inter",
    "01_TEORIA_MUSICAL_AVANZADA_TDAH_SENIOR.html": "avanzado",
}
MISSIONS = {
    "Carga B. Añade una novena al segundo acorde sin duplicar la raíz.":
        "Carga B en Fa. En Acordes retira solo la nota más alta del segundo acorde (Do, la novena). Escucha qué color se pierde.",
    "Carga B. Haz que el sub del tercer compás sea Gb y revisa que F cierre la frase.":
        "Carga B en Fa. En el tercer compás sube el bajo de Sol bemol a Do (6 semitonos). En Acordes quita Sol bemol y Re bemol, conserva Si bemol y Mi. Compara el regreso a Fa con el de B.",
    "Carga B. Mantén C en un registro constante y prueba otras disposiciones.":
        "Carga B en Fa. En Acordes sube el Do del segundo compás una octava. Compara con el Do fijo de B.",
}
CHECK = """
function missionReady(){
 if(![2,6,10].includes(idx))return true;
 if(!edited||tonic()!==53)return false;
 const expected=makeExample(lessons[idx],true).e.filter(e=>{
  if(idx===2&&e.track===1&&e.s===16&&e.n===84)return false;
  if(idx===6&&e.track===1&&e.s===32&&[66,73].includes(e.n))return false;
  return true;
 });
 for(const e of expected){
  if(idx===6&&e.track===0&&e.s===32)e.n+=6;
  if(idx===10&&e.track===1&&e.s===16&&e.n===72)e.n+=12;
 }
 const signature=xs=>xs.filter(e=>e.track<2).map(e=>[e.track,e.s,e.n].join('/')).sort().join(',');
 return signature(events)===signature(expected);
}
"""


def patch(source, level):
    if 'id="vigilio-theory-route"' in source:
        return source.replace("Ampliar teoría · 140 clases", "Ampliar teoría · 156 clases", 1)
    if "</h1>" not in source:
        raise ValueError(f"Missing title in {level}")
    link = (f'<p id="vigilio-theory-route"><a href="./{ROUTE}#{level}-1" '
            'target="_blank" rel="noopener" style="display:inline-block;padding:10px 15px;'
            'background:#80efc6;color:#10212c;font-weight:700;border-radius:9px">'
            'Ampliar teoría · 156 clases y retos de oído ↗</a></p>')
    source = source.replace("</h1>", "</h1>" + link, 1)
    if level == "base":
        source = source.replace("El tempo conecta piano roll, LFO, delay y drums.",
                                "El tempo permite coordinar los golpes y las notas con el mismo reloj.")
    if level == "avanzado":
        changes = dict(MISSIONS)
        changes.update({
            "Bb sostenido": "Si bemol mantenido",
            "function updateMaster(){": CHECK+"function updateMaster(){",
            "listen.every(Boolean)&&edited&&answered": "listen.every(Boolean)&&edited&&answered&&missionReady()",
            "if(mark)remember();let ex=makeExample": "if(mark)remember();edited=false;let ex=makeExample",
            "r.practice=$('g12Self').checked;save12()":
                "if($('g12Self').checked&&!missionReady()){$('g12Self').checked=false;"
                "$('missionHint').textContent='Revisa la misión, las alturas y el compás en Fa. Usa B como punto de partida.';return}"
                "$('missionHint').textContent='';r.practice=$('g12Self').checked;save12()",
            '<input id="g12Self"': '<span id="missionHint" role="status"></span><input id="g12Self"',
        })
        for old, new in changes.items():
            if old not in source:
                raise ValueError(f"Unrecognized advanced edition near {old[:40]}")
            source = source.replace(old, new)
    return source


def install(folder):
    route = Path(__file__).resolve().parents[1] / "theory.html"
    target = folder / ROUTE
    if target.exists() and not target.read_bytes().startswith(b"<!-- Academy v"):
        raise ValueError("Existing unrelated senior course. Rename it before installing.")
    changes = {}
    for name, level in FILES.items():
        path = folder / name
        original = path.read_bytes()
        updated = patch(original.decode("utf8"), level).encode("utf8")
        if original != updated:
            changes[path] = updated
    if not target.exists() or target.read_bytes() != route.read_bytes():
        changes[target] = route.read_bytes()
    if not changes:
        print("Already installed")
        return
    backup = folder.parent / datetime.now().strftime("respaldo_teoria_%Y%m%d_%H%M%S_%f")
    backup.mkdir()
    print("Backup", backup)
    for path in changes:
        if path.exists():
            shutil.copy2(path, backup / path.name)
    with tempfile.TemporaryDirectory(dir=folder) as temp:
        for path, data in changes.items():
            (Path(temp) / path.name).write_bytes(data)
        for path in changes:
            (Path(temp) / path.name).replace(path)
            print("Updated", path.name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    install(parser.parse_args().folder.resolve(strict=True))
