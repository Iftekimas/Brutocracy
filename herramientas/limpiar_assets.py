import sys
import os
import glob
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage

PALETA = [
    "1A1614", "2E2620", "4A3A2C", "6B5440", "8C7A5B", "C2B280", "E8DCB5", "F4EED8",
    "3D4A2E", "5C6B3A", "8A9A5B", "3B4250", "6B7585", "A8B0B8", "8B1E1E", "C23B22",
    "D9A441", "F2D27A",
]


def cargar(ruta):
    return np.array(Image.open(ruta).convert("RGB")).astype(np.int16)


def quitar_tinte(img):
    limpio = img.copy()
    tinte = np.clip(np.minimum(img[..., 0], img[..., 2]) - img[..., 1], 0, None)
    limpio[..., 0] -= tinte
    limpio[..., 2] -= tinte
    return limpio


def mascara_objeto(img):
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    magenta = (np.minimum(r, b) - g > 60) & (np.abs(r - b) < 70)
    objeto = ~magenta
    objeto = ndimage.binary_opening(objeto, iterations=2)
    return objeto


def piezas(mascara, area_minima, union):
    unida = mascara
    if union > 0:
        unida = cv2.dilate(mascara.astype(np.uint8), np.ones((5, 5), np.uint8), iterations=union) > 0
    etiquetas, n = ndimage.label(unida)
    etiquetas = etiquetas * mascara
    cajas = ndimage.find_objects(etiquetas)
    lista = []
    for i, caja in enumerate(cajas):
        area = (etiquetas[caja] == i + 1).sum()
        if area >= area_minima:
            lista.append((caja, i + 1))
    return etiquetas, lista


def reducir(img, mascara, ancho, alto):
    color = quitar_tinte(img).astype(np.float32)
    m = mascara.astype(np.float32)
    pre = color * m[..., None]
    pre_peq = cv2.resize(pre, (ancho, alto), interpolation=cv2.INTER_AREA)
    m_peq = cv2.resize(m, (ancho, alto), interpolation=cv2.INTER_AREA)
    color_peq = pre_peq / np.maximum(m_peq[..., None], 1e-6)
    alfa = (m_peq > 0.5).astype(np.uint8) * 255
    return np.clip(color_peq, 0, 255).astype(np.uint8), alfa


def ajustar_tamano(ancho_obj, alto_obj, ancho_max, alto_max):
    escala = min(ancho_max / ancho_obj, alto_max / alto_obj)
    return max(1, round(ancho_obj * escala)), max(1, round(alto_obj * escala))


def limitar_colores(color, alfa, colores):
    img = Image.fromarray(color, "RGB")
    if colores == "paleta":
        pal = Image.new("P", (1, 1))
        valores = []
        for h in PALETA:
            valores += [int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)]
        valores += valores[-3:] * (256 - len(PALETA))
        pal.putpalette(valores)
        img = img.quantize(palette=pal, dither=Image.Dither.NONE)
    else:
        img = img.quantize(colors=colores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgba = np.array(img.convert("RGBA"))
    rgba[..., 3] = alfa
    rgba[alfa == 0, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def guardar(color, alfa, ruta, colores):
    limitar_colores(color, alfa, colores).save(ruta)


def objeto_suelto(ruta, salida, ancho_max, alto_max, colores=16):
    img = cargar(ruta)
    m = mascara_objeto(img)
    filas = np.where(m.any(axis=1))[0]
    cols = np.where(m.any(axis=0))[0]
    y0, y1, x0, x1 = filas[0], filas[-1] + 1, cols[0], cols[-1] + 1
    ancho, alto = ajustar_tamano(x1 - x0, y1 - y0, ancho_max, alto_max)
    color, alfa = reducir(img[y0:y1, x0:x1], m[y0:y1, x0:x1], ancho, alto)
    guardar(color, alfa, salida, colores)


def hoja(ruta, salidas, ancho_max, alto_max, colores=16, misma_escala=False, filas=1, union=15):
    img = cargar(ruta)
    m = mascara_objeto(img)
    etiquetas, lista = piezas(m, m.sum() * 0.01, union)
    alto_img = img.shape[0]
    lista.sort(key=lambda p: (int((p[0][0].start + p[0][0].stop) / 2 / (alto_img / filas)), p[0][1].start))
    if len(lista) != len(salidas):
        print("  aviso:", os.path.basename(ruta), "tiene", len(lista), "piezas, se esperaban", len(salidas))
    escala_comun = None
    if misma_escala:
        escala_comun = min(min(ancho_max / (c[1].stop - c[1].start), alto_max / (c[0].stop - c[0].start)) for c, _ in lista)
    for (caja, n), salida in zip(lista, salidas):
        sub = img[caja]
        sm = etiquetas[caja] == n
        h, w = sm.shape
        if escala_comun:
            ancho, alto = max(1, round(w * escala_comun)), max(1, round(h * escala_comun))
        else:
            ancho, alto = ajustar_tamano(w, h, ancho_max, alto_max)
        color, alfa = reducir(sub, sm, ancho, alto)
        guardar(color, alfa, salida, colores)


def fondo_completo(ruta, salida, ancho, alto, colores=24):
    img = cargar(ruta).astype(np.uint8)
    h, w = img.shape[:2]
    escala = max(ancho / w, alto / h)
    nuevo = cv2.resize(img, (round(w * escala), round(h * escala)), interpolation=cv2.INTER_AREA)
    y = (nuevo.shape[0] - alto) // 2
    x = (nuevo.shape[1] - ancho) // 2
    recorte = nuevo[y:y + alto, x:x + ancho]
    guardar(recorte, np.full((alto, ancho), 255, np.uint8), salida, colores)


def pared(ruta, salida, ancho, alto, colores=24):
    img = cargar(ruta).astype(np.uint8)
    h, w = img.shape[:2]
    escala = alto / h
    nuevo = cv2.resize(img, (round(w * escala), alto), interpolation=cv2.INTER_AREA)
    lienzo = np.zeros((alto, ancho, 3), np.uint8)
    franja = nuevo[:, :nuevo.shape[1] // 5]
    x = 0
    while x < ancho:
        paso = min(franja.shape[1], ancho - x)
        lienzo[:, x:x + paso] = franja[:, :paso]
        x += paso
    inicio = (ancho - nuevo.shape[1]) // 2
    lienzo[:, inicio:inicio + nuevo.shape[1]] = nuevo
    guardar(lienzo, np.full((alto, ancho), 255, np.uint8), salida, colores)


def buscar(carpeta, clave):
    return glob.glob(os.path.join(carpeta, "*" + clave + "*"))[0]


def main(carpeta, destino, colores):
    os.makedirs(destino, exist_ok=True)
    s = lambda nombre: os.path.join(destino, nombre + ".png")
    b = lambda clave: buscar(carpeta, clave)

    pared(b("q5ket5"), s("pared"), 480, 120)
    fondo_completo(b("e93s88"), s("escritorio"), 480, 150)

    objeto_suelto(b("jolp51"), s("reloj"), 40, 40, colores)
    objeto_suelto(b("i3o6zy"), s("tablero_luces"), 64, 40, colores)
    objeto_suelto(b("3r4pb0"), s("cartel_clima"), 48, 32, colores)
    objeto_suelto(b("asdaas"), s("ranura_correo"), 40, 20, colores)
    objeto_suelto(b("m9zlsu"), s("bandeja"), 64, 40, colores)
    objeto_suelto(b("rbmb8v"), s("telefono"), 48, 40, colores)
    objeto_suelto(b("cm3xlk"), s("teletipo"), 72, 56, colores)
    objeto_suelto(b("ego7tm"), s("maquina_escribir"), 72, 56, colores)
    objeto_suelto(b("21l7f1"), s("lampara"), 56, 56, colores)
    objeto_suelto(b("7z861k"), s("portasellos"), 56, 40, colores)
    objeto_suelto(b("it7j21"), s("caja_fuerte"), 56, 48, colores)
    objeto_suelto(b("ekyiaa"), s("jaula_palomas"), 56, 48, colores)
    objeto_suelto(b("eiegie"), s("emblema"), 48, 48, colores)

    documentos = [
        ("g48vhm", "tira_teletipo", 120, 60),
        ("ub8r77", "parte_matutino", 160, 220),
        ("sslnd4", "orden", 160, 220),
        ("aeijdr", "carta", 160, 200),
        ("jbv2il", "carpeta_clasificada", 160, 220),
    ]
    for clave, nombre, ancho, alto in documentos:
        objeto_suelto(b(clave), s(nombre), ancho, alto, colores)
        objeto_suelto(b(clave), s(nombre + "_mesa"), ancho // 3, alto // 3, colores)

    objeto_suelto(b("wjso7w"), s("retrato_superior"), 60, 80, colores)
    objeto_suelto(b("mkp2dc"), s("retrato_mensajero"), 60, 80, colores)
    objeto_suelto(b("qitig1"), s("retrato_comisario"), 60, 80, colores)

    hoja(b("aoo4p1"), [s("clima_sol"), s("clima_lluvia"), s("clima_niebla"), s("clima_nieve")], 12, 12, colores, filas=2)
    hoja(b("vy2oju"), [s("ficha_infanteria"), s("ficha_blindados"), s("ficha_artilleria"), s("ficha_suministros")], 12, 12, colores, filas=2)
    hoja(b("nxg3vo"), [s("chincheta_roja"), s("chincheta_amarilla"), s("chincheta_azul"), s("chincheta_verde"), s("chincheta_blanca")], 6, 6, colores)
    hoja(b("q5bjpf"), [s("sello_rojo"), s("sello_redondo"), s("sello_negro")], 48, 24, colores)
    hoja(b("6zb6zb"), [s("pluma"), s("rotulador"), s("tapa_rotulador"), s("lapiz")], 64, 32, colores, misma_escala=True)
    hoja(b("i6qaol"), [s("libro_claves"), s("disco_cifrado")], 48, 40, colores, misma_escala=True, union=0)

    objeto_suelto(b("b02ekq"), s("tira_flash"), 120, 60, colores)
    objeto_suelto(b("b02ekq"), s("tira_flash_mesa"), 40, 20, colores)
    objeto_suelto(b("9g9x4e"), s("sello_flash"), 52, 32, colores)
    hoja(b("d53osd"), [s("paloma_1"), s("paloma_2"), s("paloma_3")], 18, 16, colores, misma_escala=True)
    objeto_suelto(b("oz46o0"), s("tubo_mensaje"), 24, 10, colores)
    objeto_suelto(b("1z083w"), s("jaula_vacia"), 56, 48, colores)


if __name__ == "__main__":
    colores = sys.argv[3] if len(sys.argv) > 3 else "16"
    colores = colores if colores == "paleta" else int(colores)
    main(sys.argv[1], sys.argv[2], colores)
