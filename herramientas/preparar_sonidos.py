"""Convierte una grabación descargada en un efecto del juego.

Uso (desde la carpeta del juego):
    python herramientas/preparar_sonidos.py <archivo> <clave> [inicio] [duracion]

Ejemplo:
    python herramientas/preparar_sonidos.py fuentes/sonidos/telefono.wav telefono 0.2 1.1

Recorta desde <inicio> (segundos) durante <duracion>, quita el silencio del principio,
pone un desvanecido corto al final, normaliza el pico y guarda
assets/sonidos/<clave>.ogg y .mp3. Después añade la clave a SONIDOS_GRABADOS en src/sonido.js.

Claves que el juego ya sabe usar: sirena (en bucle), bomba, bomba_lejana (impacto a los 2 s),
artilleria, telefono (un timbrazo de ~1 s), maquina, campana, paloma, papel_1 a papel_3,
sello, cerrojo.
"""
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from componer_musica import SR, exportar_en  # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "assets", "sonidos")


def cargar(archivo, inicio=0.0, duracion=None):
    recorte = ["-ss", str(inicio)] + (["-t", str(duracion)] if duracion else [])
    crudo = subprocess.run(["ffmpeg", "-loglevel", "error", *recorte, "-i", archivo, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.int16).astype(np.float32) / 32768


def limpiar(x, umbral=0.02, desvanecido=0.08, pico=0.9):
    x = x - np.mean(x)
    fuerte = np.nonzero(np.abs(x) > umbral * np.max(np.abs(x)))[0]
    if len(fuerte):
        x = x[max(0, fuerte[0] - int(0.004 * SR)): fuerte[-1] + int(0.05 * SR)]
    n = min(len(x), int(desvanecido * SR))
    if n > 0:
        x[-n:] *= np.linspace(1, 0, n)
    return x / (np.max(np.abs(x)) + 1e-9) * pico


def preparar(archivo, clave, inicio=0.0, duracion=None):
    x = limpiar(cargar(archivo, inicio, duracion))
    exportar_en(SALIDA, clave, np.stack([x, x], axis=1))


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    preparar(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.0, float(sys.argv[4]) if len(sys.argv) > 4 else None)
