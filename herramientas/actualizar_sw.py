"""Reescribe la lista de archivos de sw.js con todo lo que usa el juego.

Uso (desde la carpeta del juego):
    python herramientas/actualizar_sw.py

Hay que correrlo cada vez que se agregan o quitan imágenes, sonidos, fuentes o scripts.
Los .mp3 no se guardan por adelantado: el navegador que los use los guarda al cargarlos.
"""
import datetime
import pathlib
import re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CARPETAS = ["lib", "src", "assets"]
SUELTOS = ["index.html", "manifest.json"]
EXTENSIONES = {".js", ".png", ".woff2", ".html", ".json", ".ogg"}

archivos = ["./"] + SUELTOS
for carpeta in CARPETAS:
    for ruta in sorted((RAIZ / carpeta).rglob("*")):
        if ruta.is_file() and ruta.suffix in EXTENSIONES:
            archivos.append(ruta.relative_to(RAIZ).as_posix())

lista = ",\n".join('    "' + a + '"' for a in archivos)
version = datetime.datetime.now().strftime("%Y%m%d-%H%M")

sw = (RAIZ / "sw.js").read_text(encoding="utf-8")
sw = re.sub(r'const CACHE = "[^"]*";', 'const CACHE = "brutocracy-' + version + '";', sw)
sw = re.sub(r"const ARCHIVOS = \[[^\]]*\];", "const ARCHIVOS = [\n" + lista + "\n];", sw, flags=re.S)
(RAIZ / "sw.js").write_text(sw, encoding="utf-8")
print("sw.js actualizado:", len(archivos), "archivos, versión", version)
