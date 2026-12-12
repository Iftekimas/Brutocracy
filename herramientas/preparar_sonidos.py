"""Convierte una grabación descargada en un efecto del juego.

Uso (desde la carpeta del juego):
    python herramientas/preparar_sonidos.py <archivo> <clave> [inicio] [duracion]

Ejemplo:
    python herramientas/preparar_sonidos.py Sonidos/telefono.wav telefono 0.2 1.1

Recorta desde <inicio> (segundos) durante <duracion>, quita el silencio del principio,
pone un desvanecido corto al final, normaliza el volumen y guarda
assets/sonidos/<clave>.ogg y .mp3. Después añade la clave a SONIDOS_GRABADOS en src/sonido.js.

Claves que el juego ya sabe usar: sirena (en bucle), bomba, bomba_lejana (impacto a los 2 s),
artilleria, telefono (un timbrazo de ~1 s), maquina, campana, paloma, papel, sello.
"""
import os
import subprocess
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def preparar(archivo, clave, inicio=0.0, duracion=None):
    salida = os.path.join(RAIZ, "assets", "sonidos")
    os.makedirs(salida, exist_ok=True)
    recorte = ["-ss", str(inicio)] + (["-t", str(duracion)] if duracion else [])
    filtros = "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-16:TP=-1.5:LRA=11"
    if duracion:
        filtros += ",afade=t=out:st=%.2f:d=0.15" % max(0.0, float(duracion) - 0.15)
    for ext, codec in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("mp3", ["-c:a", "libmp3lame", "-b:a", "128k"])):
        destino = os.path.join(salida, clave + "." + ext)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *recorte, "-i", archivo, "-af", filtros, "-ar", "44100", *codec, destino], check=True)
    print("Listo:", clave)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    preparar(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 0.0, float(sys.argv[4]) if len(sys.argv) > 4 else None)
