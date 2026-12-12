const ANCHO_BASE = 480;
const ALTO_BASE = 270;
const ANCHO_MAXIMO = 640;
const MARGEN_MAXIMO = (ANCHO_MAXIMO - ANCHO_BASE) / 2;

function tamanoVentana() {
    const contenedor = document.getElementById("juego");
    if (contenedor && contenedor.clientWidth > 0) {
        return { ancho: contenedor.clientWidth, alto: contenedor.clientHeight };
    }
    return { ancho: window.innerWidth, alto: window.innerHeight };
}

function anchoParaVentana() {
    const tamano = tamanoVentana();
    const proporcion = tamano.ancho / Math.max(1, tamano.alto);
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

function esTactil(escena) {
    return !!escena.sys.game.device.input.touch;
}

function colocarIcono(escena, icono, puesto) {
    const tactil = esTactil(escena);
    const escala = tactil ? 1.6 : 1;
    const paso = tactil ? 31 : 17;
    icono.setScale(escala).setPosition(escena.scale.width - paso * puesto, tactil ? 4 : 3);
}

function esAppInstalada() {
    return window.matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || window.navigator.standalone === true;
}

function botonPantallaCompleta(escena) {
    if (esAppInstalada() && !escena.scale.fullscreen.available) {
        return;
    }
    const icono = escena.add.graphics().setScrollFactor(0).setDepth(6000);
    const dibujar = () => {
        const grande = escena.scale.isFullscreen;
        icono.clear();
        icono.fillStyle(0x1a1614, 0.6);
        icono.fillRect(0, 0, 14, 14);
        icono.lineStyle(1, 0xf2d27a, 0.9);
        const esquinas = [[3, 3, 1, 1], [11, 3, -1, 1], [3, 11, 1, -1], [11, 11, -1, -1]];
        for (const [x, y, dx, dy] of esquinas) {
            const cx = grande ? x + dx * 3 : x;
            const cy = grande ? y + dy * 3 : y;
            const sentido = grande ? -1 : 1;
            icono.strokePoints([{ x: cx + dx * 3 * sentido, y: cy }, { x: cx, y: cy }, { x: cx, y: cy + dy * 3 * sentido }], false);
        }
        colocarIcono(escena, icono, 1);
    };
    dibujar();
    icono.setInteractive(new Phaser.Geom.Rectangle(-4, -3, 22, 22), Phaser.Geom.Rectangle.Contains);
    let presionado = false;
    icono.on("pointerdown", () => {
        presionado = true;
    });
    icono.on("pointerout", () => {
        presionado = false;
    });
    icono.on("pointerup", () => {
        if (!presionado) {
            return;
        }
        presionado = false;
        if (escena.scale.fullscreen.available) {
            if (escena.scale.isFullscreen) {
                escena.scale.stopFullscreen();
            } else {
                escena.scale.startFullscreen();
                try {
                    screen.orientation.lock("landscape").catch(() => {});
                } catch (error) {
                    console.warn("No se pudo fijar la orientación");
                }
            }
        } else {
            avisoPantallaCompleta(escena);
        }
    });
    const alCambiar = () => dibujar();
    escena.scale.on("resize", alCambiar);
    escena.scale.on("enterfullscreen", alCambiar);
    escena.scale.on("leavefullscreen", alCambiar);
    escena.events.once("shutdown", () => {
        escena.scale.off("resize", alCambiar);
        escena.scale.off("enterfullscreen", alCambiar);
        escena.scale.off("leavefullscreen", alCambiar);
    });
}

function avisoPantallaCompleta(escena) {
    const texto = "Pantalla completa en iPhone: toca Compartir y luego \"Agregar a inicio\". Abre Brutocracy desde el ícono y se verá sin las barras de Safari.";
    const t = escena.add.text(0, 0, texto, { fontFamily: "Tiny5", fontSize: "8px", color: "#1A1614" }).setWordWrapWidth(170).setScrollFactor(0).setDepth(6002);
    const x = escena.scale.width - t.width - 12;
    t.setPosition(x + 4, 22);
    const fondo = escena.add.rectangle(x, 19, t.width + 8, t.height + 6, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x2e2620).setScrollFactor(0).setDepth(6001);
    escena.tweens.add({
        targets: [t, fondo],
        alpha: 0,
        delay: 6000,
        duration: 600,
        onComplete: () => {
            t.destroy();
            fondo.destroy();
        }
    });
}

function botonSonido(escena) {
    const icono = escena.add.graphics().setScrollFactor(0).setDepth(6000);
    const dibujar = () => {
        const activo = sonidoActivo();
        icono.clear();
        icono.fillStyle(0x1a1614, 0.6);
        icono.fillRect(0, 0, 14, 14);
        icono.fillStyle(0xf2d27a, 0.9);
        icono.fillRect(3, 5, 2, 4);
        icono.fillTriangle(5, 7, 8, 3, 8, 11);
        icono.lineStyle(1, 0xf2d27a, 0.9);
        if (activo) {
            icono.lineBetween(10, 5, 10, 9);
            icono.lineBetween(12, 4, 12, 10);
        } else {
            icono.lineBetween(9, 5, 12, 9);
            icono.lineBetween(12, 5, 9, 9);
        }
        colocarIcono(escena, icono, 2);
    };
    dibujar();
    icono.setInteractive(new Phaser.Geom.Rectangle(-3, -3, 20, 20), Phaser.Geom.Rectangle.Contains);
    let presionado = false;
    icono.on("pointerdown", () => {
        presionado = true;
    });
    icono.on("pointerout", () => {
        presionado = false;
    });
    icono.on("pointerup", () => {
        if (!presionado) {
            return;
        }
        presionado = false;
        const sonido = escena.sonido || new Sonido(escena);
        sonido.activar(!sonidoActivo());
        sonido.clic();
        dibujar();
    });
    escena.scale.on("resize", dibujar);
    escena.events.once("shutdown", () => escena.scale.off("resize", dibujar));
}
