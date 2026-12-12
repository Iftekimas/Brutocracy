"""Compone y exporta la música de Brutocracy.

Uso (desde la carpeta del juego):
    python herramientas/componer_musica.py

Necesita numpy, scipy y ffmpeg. Escribe assets/musica/<pieza>.ogg y .mp3.
Cada pieza de "bucle" se mezcla de forma circular para que al repetirse no se note el corte.
"""
import os
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "assets", "musica")
azar = np.random.default_rng(1944)

SEMITONOS = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
             "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def frecuencia(nombre):
    letra = nombre[:-1]
    octava = int(nombre[-1])
    midi = 12 * (octava + 1) + SEMITONOS[letra]
    return 440.0 * 2 ** ((midi - 69) / 12)


def tiempo(n):
    return np.arange(n) / SR


def envolvente(n, ataque, relajo):
    e = np.ones(n)
    a = min(n, int(ataque * SR))
    r = min(n - a, int(relajo * SR))
    if a > 0:
        e[:a] = np.linspace(0, 1, a)
    if r > 0:
        e[n - r:] *= np.linspace(1, 0, r)
    return e


def pasa_bajos(x, corte, orden=2):
    corte = min(corte, SR * 0.45)
    return sosfilt(butter(orden, corte / (SR / 2), "low", output="sos"), x)


def pasa_banda(x, bajo, alto):
    return sosfilt(butter(2, [bajo / (SR / 2), min(alto, SR * 0.45) / (SR / 2)], "band", output="sos"), x)


def sierra(f, n, vibrato=0.0, velocidad=5.5):
    t = tiempo(n)
    inst = f * (1 + vibrato * np.sin(2 * np.pi * velocidad * t + azar.random() * 6))
    fase = np.cumsum(inst) / SR + azar.random()
    return 2 * (fase % 1) - 1


# ---------------- instrumentos ----------------

def cuerdas(f, dur):
    n = int((dur + 0.8) * SR)
    x = sum(sierra(f * d, n, 0.004) for d in (0.996, 0.999, 1.0, 1.003, 1.006)) / 5
    x = pasa_bajos(x, min(2600, f * 6))
    return x * envolvente(n, 0.35, 0.8)


def metales(f, dur):
    n = int((dur + 0.4) * SR)
    t = tiempo(n)
    x = (sierra(f, n, 0.003 * np.clip(t * 2, 0, 1)) + sierra(f * 1.004, n, 0.003)) / 2
    brillo = np.exp(-t / 0.18)
    x = pasa_bajos(x, f * 9) * (0.35 + 0.65 * brillo) + pasa_bajos(x, f * 3) * (1 - brillo) * 0.8
    return x * envolvente(n, 0.03, 0.25)


def piano(f, dur):
    n = int((dur + 1.8) * SR)
    t = tiempo(n)
    x = np.zeros(n)
    for k in range(1, 9):
        fk = k * f * np.sqrt(1 + 0.00025 * k * k)
        if fk > SR * 0.45:
            break
        caida = 2.8 / (k ** 0.7) * (220 / max(f, 110)) ** 0.3
        x += np.sin(2 * np.pi * fk * t) * np.exp(-t / caida) / (k ** 1.4)
    golpe = pasa_banda(azar.standard_normal(n), 1500, 6000) * np.exp(-t / 0.008) * 0.15
    apagado = np.ones(n)
    fin = int(dur * SR)
    if fin < n:
        apagado[fin:] = np.exp(-tiempo(n - fin) / 0.25)
    return (x + golpe) * apagado * envolvente(n, 0.002, 0.05)


def pizzicato(f, dur):
    n = int(0.9 * SR)
    t = tiempo(n)
    x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 4 * k)) / k for k in range(1, 6))
    return x * envolvente(n, 0.003, 0.05)


def bajo(f, dur):
    n = int((dur + 0.2) * SR)
    t = tiempo(n)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return x * np.exp(-t / 1.2) * envolvente(n, 0.008, 0.15)


def celesta(f, dur):
    n = int(2.0 * SR)
    t = tiempo(n)
    x = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) * a for r, d, a in ((1, 0.9, 1), (2.76, 0.4, 0.4), (5.4, 0.2, 0.2)))
    return x * envolvente(n, 0.002, 0.1)


def harmonio(f, dur):
    n = int((dur + 0.5) * SR)
    t = tiempo(n)
    x = 0.6 * sierra(f, n, 0.005, 5.2) + 0.4 * (np.sign(sierra(f * 1.002, n, 0.004, 4.8)))
    x = pasa_bajos(x, min(3200, f * 5))
    fuelle = 1 + 0.04 * np.sin(2 * np.pi * 3.1 * t)
    return x * fuelle * envolvente(n, 0.07, 0.45)


def redoblante(fuerza=1.0):
    n = int(0.35 * SR)
    t = tiempo(n)
    ruido = azar.standard_normal(n)
    cuerpo = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.04) * 0.6
    cuero = pasa_banda(ruido, 1200, 7000) * np.exp(-t / 0.09)
    bordon = pasa_banda(ruido, 3500, 9000) * np.exp(-t / 0.16) * 0.5
    return (cuerpo + cuero + bordon) * fuerza


def bombo(fuerza=1.0):
    n = int(0.5 * SR)
    t = tiempo(n)
    f = 48 + 70 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28) * fuerza


def timbal(f, fuerza=1.0, dur=1.6):
    n = int(dur * SR)
    t = tiempo(n)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.3) + 0.25 * np.sin(2 * np.pi * f * 1.99 * t)
    golpe = pasa_banda(azar.standard_normal(n), 80, 900) * np.exp(-t / 0.05) * 0.5
    return (x * np.exp(-t / 0.7) + golpe) * fuerza


def tictac(alto=True):
    n = int(0.06 * SR)
    t = tiempo(n)
    x = pasa_banda(azar.standard_normal(n), 2500 if alto else 1500, 7000 if alto else 4000) * np.exp(-t / 0.006)
    return x + np.sin(2 * np.pi * (1800 if alto else 1200) * t) * np.exp(-t / 0.004) * 0.4


# ---------------- mezcla ----------------

class Pista:
    def __init__(self, segundos, cola=3.0):
        self.largo = int(segundos * SR)
        self.datos = np.zeros((self.largo + int(cola * SR), 2))

    def poner(self, sonido, segundo, volumen, paneo=0.0):
        inicio = int(segundo * SR)
        fin = min(len(self.datos), inicio + len(sonido))
        trozo = sonido[: fin - inicio] * volumen
        izq = np.cos((paneo + 1) * np.pi / 4)
        der = np.sin((paneo + 1) * np.pi / 4)
        self.datos[inicio:fin, 0] += trozo * izq
        self.datos[inicio:fin, 1] += trozo * der

    def terminar(self, sala=0.25, bucle=True):
        n = int(2.4 * SR)
        t = tiempo(n)
        respuesta = []
        for _ in range(2):
            ir = pasa_bajos(azar.standard_normal(n) * np.exp(-t / 0.45), 4500)
            respuesta.append(ir / np.sqrt(np.sum(ir ** 2)))
        mojado = np.stack([fftconvolve(self.datos[:, c], respuesta[c])[: len(self.datos)] for c in range(2)], axis=1)
        mezcla = self.datos + mojado * sala
        if bucle:
            final = mezcla[: self.largo].copy()
            cola = mezcla[self.largo:]
            final[: len(cola)] += cola[: len(final)]
        else:
            final = mezcla
        return final / (np.max(np.abs(final)) + 1e-9) * 0.8


def exportar_en(carpeta, nombre, audio):
    os.makedirs(carpeta, exist_ok=True)
    wav = os.path.join(carpeta, nombre + ".wav")
    wavfile.write(wav, SR, (audio * 32767).astype(np.int16))
    for ext, opciones in (("ogg", ["-c:a", "libvorbis", "-q:a", "3"]), ("mp3", ["-c:a", "libmp3lame", "-b:a", "96k"])):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, *opciones, os.path.join(carpeta, nombre + "." + ext)], check=True)
    os.remove(wav)
    print(nombre, round(len(audio) / SR, 1), "s")


def exportar(nombre, audio):
    exportar_en(SALIDA, nombre, audio)


def acordes_bajo(pista, acordes, pulso, compas=4, vol_cuerdas=0.12, vol_bajo=0.32, octava_cuerdas=3, estilo="marcha"):
    for i, acorde in enumerate(acordes):
        inicio = i * compas * pulso
        notas = acorde.split()
        for j, nota in enumerate(notas):
            f = frecuencia(nota[:-1] + str(int(nota[-1]) + octava_cuerdas - 3))
            pista.poner(cuerdas(f, compas * pulso), inicio, vol_cuerdas, paneo=-0.4 + 0.4 * j)
        raiz = frecuencia(notas[0][:-1] + "2")
        quinta = frecuencia(notas[2][:-1] + "2") if len(notas) > 2 else raiz
        if estilo == "marcha":
            pista.poner(bajo(raiz, pulso * 0.9), inicio, vol_bajo)
            pista.poner(bajo(quinta, pulso * 0.9), inicio + 2 * pulso, vol_bajo * 0.8)
        else:
            pista.poner(pizzicato(raiz, pulso), inicio, vol_bajo)
            pista.poner(pizzicato(quinta, pulso), inicio + 2 * pulso, vol_bajo * 0.7)


def melodia(pista, notas, pulso, instrumento, volumen, desplazamiento=0.0, paneo=0.1):
    for tiempo_nota, nota, duracion in notas:
        pista.poner(instrumento(frecuencia(nota), duracion * pulso), desplazamiento + tiempo_nota * pulso, volumen, paneo)


# ---------------- piezas ----------------

def marcha_menu():
    pulso = 60 / 104
    acordes = ["D3 F3 A3", "Bb2 D3 F3", "G2 Bb2 D3", "A2 C#3 E3",
               "D3 F3 A3", "Bb2 D3 F3", "G2 Bb2 D3", "D3 F3 A3",
               "F2 A2 C3", "C3 E3 G3", "D3 F3 A3", "A2 C#3 E3",
               "D3 F3 A3", "Bb2 D3 F3", "G2 Bb2 D3", "D3 F3 A3"]
    pista = Pista(16 * 4 * pulso)
    acordes_bajo(pista, acordes, pulso)
    frase_a = [(0, "D4", 1), (1, "F4", 1), (2, "A4", 1.5), (3.5, "G4", 0.5), (4, "F4", 1), (5, "D4", 1), (6, "Bb3", 2),
               (8, "G4", 1), (9, "A4", 0.5), (9.5, "Bb4", 0.5), (10, "A4", 1), (11, "G4", 1), (12, "E4", 1), (13, "C#4", 1), (14, "A3", 2)]
    frase_a2 = frase_a[:7] + [(8, "G4", 1), (9, "Bb4", 1), (10, "A4", 1), (11, "G4", 0.5), (11.5, "E4", 0.5), (12, "D4", 3), (15, "A3", 1)]
    frase_b = [(0, "C5", 1.5), (1.5, "A4", 0.5), (2, "F4", 1), (3, "A4", 1), (4, "G4", 1.5), (5.5, "E4", 0.5), (6, "C4", 2),
               (8, "D4", 1), (9, "F4", 1), (10, "A4", 1), (11, "D5", 1), (12, "C#5", 2), (14, "A4", 2)]
    for numero, frase in enumerate([frase_a, frase_a2, frase_b, frase_a2]):
        melodia(pista, frase, pulso, metales, 0.2, numero * 16 * pulso, 0.15)
        if numero >= 2:
            melodia(pista, [(t, n[:-1] + str(int(n[-1]) - 1), d) for t, n, d in frase], pulso, metales, 0.1, numero * 16 * pulso, -0.3)
    patron = [1, 0, 0, 0.5, 0.8, 0, 0.5, 0, 1, 0, 0, 0.5, 0.7, 0.4, 0.5, 0.6]
    for compas in range(16):
        for k, fuerza in enumerate(patron):
            if fuerza:
                pista.poner(redoblante(fuerza), (compas * 4 + k / 4) * pulso, 0.11, 0.2)
        pista.poner(bombo(), compas * 4 * pulso, 0.3)
        pista.poner(bombo(0.7), (compas * 4 + 2) * pulso, 0.3)
        if compas % 4 == 0:
            pista.poner(timbal(frecuencia("D2")), compas * 4 * pulso, 0.35)
        if compas % 4 == 3:
            pista.poner(timbal(frecuencia("A1")), (compas * 4 + 3) * pulso, 0.3)
    return pista.terminar(0.22)


def oficina():
    pulso = 60 / 76
    acordes = ["A2 C3 E3", "A2 C3 E3", "F2 A2 C3", "F2 A2 C3", "D2 F2 A2", "D2 F2 A2", "E2 G#2 B2", "E2 G#2 B2",
               "A2 C3 E3", "A2 C3 E3", "F2 A2 C3", "G2 B2 D3", "D2 F2 A2", "E2 G#2 B2", "A2 C3 E3", "E2 G#2 B2"]
    pista = Pista(16 * 4 * pulso)
    acordes_bajo(pista, acordes, pulso, vol_cuerdas=0.07, vol_bajo=0.38, octava_cuerdas=3, estilo="pizz")
    tema = [(0, "A4", 1.5), (1.5, "C5", 0.5), (2, "B4", 1), (3, "G4", 1), (4, "A4", 3),
            (8, "F4", 1), (9, "A4", 1), (10, "C5", 1.5), (11.5, "B4", 0.5), (12, "A4", 2), (14, "G4", 2),
            (16, "F4", 1.5), (17.5, "E4", 0.5), (18, "D4", 2), (20, "F4", 1), (21, "A4", 1), (22, "D5", 2),
            (24, "C5", 1), (25, "B4", 1), (26, "G#4", 2), (28, "E4", 4)]
    melodia(pista, tema, pulso, piano, 0.22, 0, 0.15)
    segunda = [(t, n, d) for t, n, d in tema[:12]] + [(24, "D5", 1), (25, "C5", 1), (26, "B4", 1), (27, "G#4", 1), (28, "B4", 4)]
    melodia(pista, segunda, pulso, piano, 0.2, 32 * pulso, 0.15)
    melodia(pista, [(t, n[:-1] + str(int(n[-1]) + 1), d) for t, n, d in segunda[::2]], pulso, celesta, 0.06, 32 * pulso, -0.4)
    for golpe in range(16 * 4):
        pista.poner(tictac(True), golpe * pulso, 0.05, 0.5)
        pista.poner(tictac(False), (golpe + 0.5) * pulso, 0.035, 0.5)
    return pista.terminar(0.3)


def tension():
    pulso = 60 / 76
    raices = ["A1", "A1", "F1", "F1", "D2", "D2", "E1", "E1", "A1", "A1", "F1", "G1", "D2", "E1", "A1", "E1"]
    pista = Pista(16 * 4 * pulso)
    for compas, raiz in enumerate(raices):
        f = frecuencia(raiz)
        for corchea in range(8):
            mult = 2 if corchea in (3, 7) else 1
            pista.poner(cuerdas(f * 2 * mult, pulso * 0.35) * 1.4, (compas * 4 + corchea / 2) * pulso, 0.16, -0.2)
        pista.poner(timbal(f * 2, 0.9), compas * 4 * pulso, 0.32)
        if compas % 4 == 3:
            for k in range(16):
                pista.poner(redoblante(0.25 + k / 20), (compas * 4 + 2 + k / 8) * pulso, 0.09, 0.3)
        if compas % 2 == 0:
            for nota in ("E5", "F5"):
                pista.poner(cuerdas(frecuencia(nota), 8 * pulso) * 0.5, compas * 4 * pulso, 0.05, 0.5)
    return pista.terminar(0.2)


ACORDES_VALS = ["D3 F3 A3", "D3 F3 A3", "G2 Bb2 D3", "G2 Bb2 D3", "C3 E3 G3", "C3 E3 G3", "F2 A2 C3", "A2 C#3 E3",
                "D3 F3 A3", "D3 F3 A3", "Bb2 D3 F3", "Bb2 D3 F3", "G2 Bb2 D3", "A2 C#3 E3", "D3 F3 A3", "A2 C#3 E3",
                "Bb2 D3 F3", "C3 E3 G3", "F2 A2 C3", "D3 F3 A3", "G2 Bb2 D3", "A2 C#3 E3", "D3 F3 A3", "D3 F3 A3"]
PULSO_VALS = 60 / 92


def vals_oficina():
    pulso = PULSO_VALS
    pista = Pista(len(ACORDES_VALS) * 3 * pulso)
    for i, acorde in enumerate(ACORDES_VALS):
        notas = acorde.split()
        inicio = i * 3 * pulso
        pista.poner(pizzicato(frecuencia(notas[0][:-1] + "2"), pulso), inicio, 0.42)
        for golpe in (1, 2):
            for j, nota in enumerate(notas[1:]):
                pista.poner(pizzicato(frecuencia(nota[:-1] + "4"), pulso) * 0.6, inicio + golpe * pulso, 0.14, -0.3 + 0.6 * j)
        pista.poner(cuerdas(frecuencia(notas[0][:-1] + "3"), 3 * pulso), inicio, 0.05, -0.2)
        pista.poner(tictac(True), inicio, 0.05, 0.5)
        for golpe in (1, 2):
            pista.poner(tictac(False), inicio + golpe * pulso, 0.03, 0.5)
    tema = [
        (0, "A4", 2), (2, "D5", 1), (3, "F5", 2), (5, "E5", 1), (6, "D5", 1), (7, "Bb4", 1), (8, "G4", 1), (9, "Bb4", 3),
        (12, "C5", 2), (14, "E5", 1), (15, "G5", 2), (17, "F5", 1), (18, "E5", 1), (19, "F5", 1), (20, "A5", 1), (21, "E5", 1), (22, "C#5", 2),
        (24, "D5", 2), (26, "F5", 1), (27, "A5", 2), (29, "G5", 1), (30, "F5", 1), (31, "D5", 1), (32, "Bb4", 1), (33, "D5", 3),
        (36, "Bb4", 1), (37, "D5", 1), (38, "G5", 1), (39, "E5", 2), (41, "C#5", 1), (42, "D5", 3), (45, "C#5", 1), (46, "E5", 1), (47, "A4", 1),
        (48, "D5", 2), (50, "F5", 1), (51, "E5", 2), (53, "G5", 1), (54, "F5", 1), (55, "A5", 1), (56, "C6", 1), (57, "A5", 2), (59, "F5", 1),
        (60, "G5", 1), (61, "Bb5", 1), (62, "G5", 1), (63, "E5", 2), (65, "C#5", 1), (66, "D5", 3), (69, "A4", 2), (71, "C#5", 1),
    ]
    melodia(pista, tema, pulso, harmonio, 0.16, 0, 0.15)
    segunda = [(t, n[:-1] + str(int(n[-1]) - 1), d) for t, n, d in tema if 24 <= t < 48]
    melodia(pista, segunda, pulso, piano, 0.12, 0, -0.35)
    melodia(pista, [(t, n[:-1] + str(int(n[-1]) + 1), d) for t, n, d in tema if t >= 48 and t % 3 == 0], pulso, celesta, 0.05, 0, 0.4)
    return pista.terminar(0.3)


def vals_tension():
    pulso = PULSO_VALS
    pista = Pista(len(ACORDES_VALS) * 3 * pulso)
    for i, acorde in enumerate(ACORDES_VALS):
        notas = acorde.split()
        inicio = i * 3 * pulso
        raiz = frecuencia(notas[0][:-1] + "3")
        quinta = frecuencia(notas[2][:-1] + "3")
        for f, paneo in ((raiz, -0.3), (quinta, 0.3)):
            sonido = cuerdas(f, 3 * pulso)
            temblor = 0.55 + 0.45 * np.sin(2 * np.pi * 9 * tiempo(len(sonido)))
            pista.poner(sonido * temblor, inicio, 0.12, paneo)
        pista.poner(timbal(frecuencia(notas[0][:-1] + "2"), 1.0 if i % 4 == 0 else 0.6), inicio, 0.32)
        if i % 8 == 7:
            for k in range(18):
                pista.poner(redoblante(0.2 + k / 22), inicio + (1 + k / 9) * pulso, 0.09, 0.3)
        if i % 4 == 0:
            for nota in ("A5", "Bb5"):
                pista.poner(cuerdas(frecuencia(nota), 12 * pulso) * 0.5, inicio, 0.04, 0.5)
    return pista.terminar(0.2)


def diario():
    pulso = 60 / 60
    acordes = ["D3 F3 A3", "G2 Bb2 D3", "Bb2 D3 F3", "A2 C#3 E3", "D3 F3 A3", "G2 Bb2 D3", "A2 C#3 E3", "D3 F3 A3"]
    pista = Pista(8 * 4 * pulso)
    for i, acorde in enumerate(acordes):
        notas = acorde.split()
        arpegio = [notas[0], notas[2], notas[1], notas[2]] * 2
        for k, nota in enumerate(arpegio):
            pista.poner(piano(frecuencia(nota), pulso * 0.5), (i * 4 + k * 0.5) * pulso, 0.1, -0.2)
        pista.poner(cuerdas(frecuencia(notas[0]), 4 * pulso), i * 4 * pulso, 0.06)
        pista.poner(bajo(frecuencia(notas[0][:-1] + "2"), 3.5 * pulso), i * 4 * pulso, 0.2)
    tema = [(0, "F5", 2), (2, "E5", 1), (3, "D5", 1), (4, "D5", 2), (6, "Bb4", 2), (8, "D5", 1.5), (9.5, "C5", 0.5),
            (10, "Bb4", 2), (12, "A4", 4), (16, "F5", 2), (18, "G5", 1), (19, "A5", 1), (20, "Bb5", 2), (22, "G5", 2),
            (24, "E5", 2), (26, "C#5", 2), (28, "D5", 4)]
    melodia(pista, tema, pulso, piano, 0.2, 0, 0.2)
    return pista.terminar(0.35)


def remate(clave):
    pulso = 60 / 100
    pista = Pista(7.0, cola=0.0)
    if clave == "ascenso":
        for k in range(12):
            pista.poner(redoblante(0.3 + k / 16), k * pulso / 4, 0.12)
        fanfarria = [(1, "D4", 0.5), (1.5, "F#4", 0.5), (2, "A4", 0.5), (2.5, "D5", 3.5)]
        melodia(pista, fanfarria, pulso, metales, 0.3)
        melodia(pista, [(t, n[:-1] + str(int(n[-1]) - 1), d) for t, n, d in fanfarria], pulso, metales, 0.18, 0, -0.3)
        for nota in ("D3", "F#3", "A3", "D4"):
            pista.poner(cuerdas(frecuencia(nota), 4 * pulso), 2.5 * pulso, 0.12)
        pista.poner(timbal(frecuencia("D2")), 2.5 * pulso, 0.5)
        pista.poner(bombo(), 2.5 * pulso, 0.4)
    elif clave == "amonestacion":
        for nota in ("D3", "F3", "A3", "E4"):
            pista.poner(cuerdas(frecuencia(nota), 5), 0.2, 0.1)
        melodia(pista, [(0.5, "D5", 1), (1.5, "F5", 1), (2.5, "E5", 4)], pulso, piano, 0.28)
        pista.poner(timbal(frecuencia("D2"), 0.6), 0.2, 0.35)
    else:
        for k in range(24):
            pista.poner(timbal(frecuencia("D2"), 0.2 + k / 30, 0.4), k * 0.08, 0.25)
        for nota in ("D2", "Ab2", "D3", "Eb3"):
            pista.poner(metales(frecuencia(nota), 3.2), 2.0, 0.16)
            pista.poner(cuerdas(frecuencia(nota), 3.5), 2.0, 0.1)
        pista.poner(redoblante(1.2), 2.0, 0.3)
        pista.poner(bombo(1.2), 2.0, 0.6)
    return pista.terminar(0.3, bucle=False)


if __name__ == "__main__":
    exportar("menu", marcha_menu())
    exportar("escritorio", oficina())
    exportar("tension", tension())
    exportar("diario", diario())
    for clave in ("ascenso", "amonestacion", "castigo"):
        exportar("final_" + clave, remate(clave))
    exportar("escritorio2", vals_oficina())
    exportar("tension2", vals_tension())
