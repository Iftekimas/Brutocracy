"""Fabrica los efectos de sonido del bombardeo y la artillería.

Uso (desde la carpeta del juego):
    python herramientas/componer_sonidos.py

Escribe assets/sonidos/<clave>.ogg y .mp3. Si más adelante pones una grabación real
con el mismo nombre (con preparar_sonidos.py), el juego usará la grabación.
"""
import os
import numpy as np
from componer_musica import SR, azar, tiempo, pasa_bajos, pasa_banda, exportar_en

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "assets", "sonidos")


def sala(x, segundos=1.6, mezcla=0.3, corte=3500):
    n = int(segundos * SR)
    t = tiempo(n)
    ir = pasa_bajos(azar.standard_normal(n) * np.exp(-t / (segundos / 6)), corte)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + fft_conv(x, ir) * mezcla


def fft_conv(x, ir):
    from scipy.signal import fftconvolve
    return fftconvolve(x, ir)[: len(x)]


def estereo(izq, der):
    return np.stack([izq, der], axis=1)


def normalizar(x, pico=0.89):
    return x / (np.max(np.abs(x)) + 1e-9) * pico


def explosion(cerca=True, segundos=4.0):
    n = int(segundos * SR)
    t = tiempo(n)
    ruido = azar.standard_normal(n)
    golpe = pasa_bajos(ruido, 9000) * np.exp(-t / 0.012) * (1.0 if cerca else 0.25)
    f = 30 + 55 * np.exp(-t / 0.08)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9) * 1.2
    retumbo = pasa_bajos(ruido, 220 if cerca else 140, 4) * np.exp(-t / (1.1 if cerca else 1.6)) * 6
    cuerpo = pasa_banda(ruido, 150, 1400) * np.exp(-t / 0.25) * (0.9 if cerca else 0.3)
    escombros = np.zeros(n)
    if cerca:
        for _ in range(180):
            inicio = int(SR * (0.15 + azar.exponential(0.7)))
            if inicio >= n - 2000:
                continue
            largo = int(SR * azar.uniform(0.004, 0.03))
            trozo = pasa_banda(azar.standard_normal(largo), azar.uniform(800, 2500), 7000) * np.exp(-tiempo(largo) / (largo / SR / 3))
            escombros[inicio: inicio + largo] += trozo * azar.uniform(0.05, 0.3) * np.exp(-inicio / SR / 1.2)
    x = golpe + sub + retumbo + cuerpo + escombros
    if not cerca:
        x = pasa_bajos(x, 900, 2)
    x = np.tanh(x * 1.6) / 1.6
    ataque = np.clip(t / 0.002, 0, 1)
    return x * ataque


def silbido(segundos=2.0, cerca=True):
    n = int(segundos * SR)
    t = tiempo(n)
    k = t / segundos
    f = 1700 * (1 - k) ** 0.8 + 420 * k
    tono = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 7 * t))) / SR)
    aire = pasa_banda(azar.standard_normal(n), 900, 4000) * 0.25
    vol = (0.15 + 0.85 * k ** 1.6) * (1 if cerca else 0.45)
    x = (tono * 0.7 + aire * (0.6 + k)) * vol
    if not cerca:
        x = pasa_bajos(x, 2500)
    return x


def bomba(cerca=True):
    s = silbido(2.0, cerca)
    e = explosion(cerca, 4.5)
    x = np.concatenate([s, np.zeros(len(e))])
    x[len(s) - int(0.004 * SR): len(s) - int(0.004 * SR) + len(e)] += e * (1.0 if cerca else 0.6)
    x = sala(x, 1.8, 0.25 if cerca else 0.45)
    izq = x
    der = np.roll(x, int(0.0006 * SR) * (1 if cerca else 3))
    return normalizar(estereo(izq, der), 0.89 if cerca else 0.6)


def artilleria():
    e = explosion(False, 4.5)
    eco = np.zeros_like(e)
    retraso = int(0.55 * SR)
    eco[retraso:] = pasa_bajos(e[:-retraso], 500) * 0.35
    x = e + eco
    x = x + pasa_banda(x, 120, 700) * 2.5
    x = sala(x, 2.4, 0.6, 1800)
    return normalizar(estereo(x, np.roll(x, 40)), 0.8)


def sirena(segundos=8.0):
    n = int(segundos * SR)
    t = tiempo(n)

    def unidad(base, ancho, periodo, fase, brillo):
        f = base + ancho * np.sin(2 * np.pi * t / periodo + fase)
        ph = 2 * np.pi * (base * t - ancho * periodo / (2 * np.pi) * np.cos(2 * np.pi * t / periodo + fase))
        x = np.zeros(n)
        for armonico, peso in ((1, 1.0), (2, 0.55), (3, 0.42), (4, 0.2), (5, 0.16), (6, 0.08), (7, 0.06)):
            x += np.sin(armonico * ph) * peso
        x = pasa_bajos(np.concatenate([x, x]), brillo)[n:]
        return x * (0.85 + 0.15 * np.sin(2 * np.pi * t / periodo + fase - 0.4))

    cerca = unidad(400, 110, segundos / 2, 0.0, 2600)
    lejos = unidad(375, 90, segundos / 3, 1.7, 1300)
    viento = pasa_banda(np.tile(azar.standard_normal(n), 2), 300, 1800)[n:] * 0.05
    izq = cerca * 0.8 + lejos * 0.35 + viento
    der = cerca * 0.6 + np.roll(lejos, 900) * 0.5 + np.roll(viento, 500)
    doble = [sala(np.concatenate([canal, canal]), 2.0, 0.35, 2500)[n:] for canal in (izq, der)]
    return normalizar(estereo(*doble), 0.8)


if __name__ == "__main__":
    exportar_en(SALIDA, "sirena", sirena())
    exportar_en(SALIDA, "bomba", bomba(True))
    exportar_en(SALIDA, "bomba_lejana", bomba(False))
    exportar_en(SALIDA, "artilleria", artilleria())
