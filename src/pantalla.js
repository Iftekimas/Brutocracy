const ANCHO_BASE = 480;
const ALTO_BASE = 270;
const ANCHO_MAXIMO = 640;
const MARGEN_MAXIMO = (ANCHO_MAXIMO - ANCHO_BASE) / 2;

function anchoParaVentana() {
    const proporcion = window.innerWidth / window.innerHeight;
    const ancho = Math.round((ALTO_BASE * proporcion) / 2) * 2;
    return Phaser.Math.Clamp(ancho, ANCHO_BASE, ANCHO_MAXIMO);
}

function crearLadoEspejo(escena, clave, fuente, desdeX, ancho, alto) {
    if (escena.textures.exists(clave)) {
        return;
    }
    const textura = escena.textures.createCanvas(clave, ancho, alto);
    const ctx = textura.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(ancho, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(escena.textures.get(fuente).getSourceImage(), desdeX, 0, ancho, alto, 0, 0, ancho, alto);
    textura.refresh();
}

function crearTexturasLados(escena) {
    crearLadoEspejo(escena, "pared_izq", "pared", 0, 84, 120);
    crearLadoEspejo(escena, "pared_der", "pared", 396, 84, 120);
    crearLadoEspejo(escena, "escritorio_izq", "escritorio", 4, 84, 150);
    crearLadoEspejo(escena, "escritorio_der", "escritorio", 392, 84, 150);
}

function ponerLados(escena, tinte) {
    const partes = [
        escena.add.image(-84, 0, "pared_izq"),
        escena.add.image(480, 0, "pared_der"),
        escena.add.image(-80, 120, "escritorio_izq"),
        escena.add.image(476, 120, "escritorio_der")
    ];
    for (const parte of partes) {
        parte.setOrigin(0);
        if (tinte) {
            parte.setTint(tinte);
        }
    }
}

function seguirPantalla(escena, alCambiar) {
    const ajustar = () => {
        escena.margen = (escena.scale.width - ANCHO_BASE) / 2;
        escena.cameras.main.setScroll(-escena.margen, 0);
        if (alCambiar) {
            alCambiar(escena.margen);
        }
    };
    ajustar();
    escena.scale.on("resize", ajustar);
    escena.events.once("shutdown", () => escena.scale.off("resize", ajustar));
}
