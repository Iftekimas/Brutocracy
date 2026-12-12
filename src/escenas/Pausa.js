const CREDITOS = [
    "SONIDOS",
    "Silbidos de bombas: craigsmith (Freesound 479924), CC0",
    "Explosión: EvanBoyerman, \"Explosion Outdoors (Medium)\" (Freesound 753843), CC BY 4.0",
    "Explosión: cydon, \"Explosion_001\" (Freesound 268557), CC BY-NC 4.0",
    "Sirena, teléfono, máquina de escribir, campana y paloma: Joseph Sardin, BigSoundBank.com, CC0",
    "Papel, sello y cerrojo: Kenney, pack RPG Audio (kenney.nl), CC0",
    "",
    "MÚSICA Y EFECTOS SINTÉTICOS",
    "Hechos con código para Brutocracy",
    "",
    "FUENTES",
    "Tiny5 y Silkscreen, licencia OFL"
];

class Pausa extends Phaser.Scene {
    constructor() {
        super("Pausa");
    }

    init(datos) {
        this.origen = datos.origen;
        this.completo = !!datos.completo;
        this.modo = datos.modo || "pausa";
    }

    create() {
        seguirPantalla(this);
        this.sonido = new Sonido(this);
        this.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0x000000, 0.6).setOrigin(0).setInteractive();
        this.listo = false;
        this.time.delayedCall(200, () => {
            this.listo = true;
        });
        const cerrar = () => {
            if (this.listo) {
                this.continuar();
            }
        };
        if (this.input.keyboard) {
            this.input.keyboard.on("keydown-ESC", cerrar);
            this.input.keyboard.on("keydown-P", cerrar);
        }

        if (this.modo === "creditos") {
            this.crearCreditos();
            return;
        }

        const alto = this.completo ? 160 : 116;
        const arriba = 135 - alto / 2;
        this.add.rectangle(240, 135, 236, alto, 0xf4eed8).setStrokeStyle(1, 0x6b5440);
        this.add.text(240, arriba + 8, this.completo ? "PAUSA" : "SONIDO", LETRA_TITULO).setOrigin(0.5, 0).setScale(2);

        const volumen = leerVolumen();
        this.musica = volumen.musica;
        this.efectos = volumen.efectos;
        this.barraVolumen(arriba + 38, "MÚSICA", () => this.musica, (nivel) => {
            this.musica = nivel;
            this.guardar();
            Musica.ajustar(this);
        });
        this.barraVolumen(arriba + 58, "EFECTOS", () => this.efectos, (nivel) => {
            this.efectos = nivel;
            this.guardar();
            this.sonido.ajustarVolumen();
            this.sonido.sello();
        });

        let y = arriba + 84;
        this.boton(y, "CONTINUAR", () => this.continuar());
        if (this.completo) {
            y += 22;
            this.botonConfirmado(y, "REINICIAR DÍA", "¿SEGURO? SE PIERDE LO DE HOY", () => this.reiniciar());
            y += 22;
            this.botonConfirmado(y, "SALIR AL MENÚ", "¿SEGURO? SE PIERDE LO DE HOY", () => this.salir());
        }
        this.add.text(240, arriba + alto - 13, "Esc o P: volver", LETRA).setOrigin(0.5, 0).setColor("#8C7A5B");
    }

    crearCreditos() {
        this.add.rectangle(240, 135, 440, 230, 0xf4eed8).setStrokeStyle(1, 0x6b5440);
        this.add.text(240, 28, "CRÉDITOS", LETRA_TITULO).setOrigin(0.5, 0).setScale(2);
        let y = 50;
        for (const linea of CREDITOS) {
            const titulo = linea === linea.toUpperCase() && linea.length > 0;
            this.add.text(32, y, linea, titulo ? LETRA_TITULO : LETRA).setColor(titulo ? "#6B5440" : "#2E2620").setWordWrapWidth(416);
            y += titulo ? 13 : 11;
        }
        this.boton(232, "VOLVER", () => this.continuar());
    }

    barraVolumen(y, etiqueta, leer, cambiar) {
        this.add.text(136, y - 4, etiqueta, LETRA_TITULO).setColor("#6B5440");
        const bloques = [];
        const valor = this.add.text(316, y - 4, "", LETRA_TITULO);
        const dibujar = () => {
            const nivel = leer();
            bloques.forEach((b, i) => b.setFillStyle(i < nivel ? 0x8b1e1e : 0xd8ccaa));
            valor.setText(nivel === 0 ? "NO" : nivel * 10 + "%");
        };
        const menos = this.add.text(201, y, "-", LETRA_TITULO).setOrigin(0.5).setScale(1.5).setInteractive({ useHandCursor: true });
        menos.on("pointerup", () => {
            cambiar(Math.max(0, leer() - 1));
            dibujar();
        });
        for (let i = 0; i < NIVEL_MAXIMO; i++) {
            const bloque = this.add.rectangle(210 + i * 9, y, 7, 9, 0xd8ccaa).setOrigin(0, 0.5).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
            bloque.on("pointerup", () => {
                cambiar(leer() === i + 1 && i === 0 ? 0 : i + 1);
                dibujar();
            });
            bloques.push(bloque);
        }
        const mas = this.add.text(306, y, "+", LETRA_TITULO).setOrigin(0.5).setScale(1.5).setInteractive({ useHandCursor: true });
        mas.on("pointerup", () => {
            cambiar(Math.min(NIVEL_MAXIMO, leer() + 1));
            dibujar();
        });
        dibujar();
    }

    guardar() {
        guardarVolumen(this.musica, this.efectos);
    }

    boton(y, texto, accion) {
        const caja = this.add.rectangle(240, y, 160, 17, 0xe8dcb5).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
        const etiqueta = this.add.text(240, y - 4, texto, LETRA_TITULO).setOrigin(0.5, 0);
        caja.on("pointerup", () => {
            this.sonido.clic();
            accion();
        });
        return etiqueta;
    }

    botonConfirmado(y, texto, pregunta, accion) {
        let confirmar = false;
        const etiqueta = this.boton(y, texto, () => {
            if (!confirmar) {
                confirmar = true;
                etiqueta.setText(pregunta).setColor("#8B1E1E");
                return;
            }
            accion();
        });
    }

    continuar() {
        ultimoCierrePausa = performance.now();
        this.scene.resume(this.origen);
        this.scene.stop();
    }

    reiniciar() {
        const partida = this.scene.get(this.origen).inicio;
        this.scene.stop(this.origen);
        this.scene.start("Escritorio", { partida: partida });
    }

    salir() {
        this.scene.stop(this.origen);
        this.scene.start("Menu");
    }
}

let ultimoCierrePausa = 0;

function abrirPausa(escena, completo, modo) {
    if (escena.terminado || escena.scene.isActive("Pausa") || escena.scene.isPaused() || performance.now() - ultimoCierrePausa < 300) {
        return;
    }
    escena.scene.launch("Pausa", { origen: escena.scene.key, completo: completo, modo: modo });
    escena.scene.pause();
}

function botonPausa(escena, completo) {
    const icono = escena.add.graphics().setScrollFactor(0).setDepth(6000);
    const dibujar = () => {
        icono.clear();
        icono.fillStyle(0x1a1614, 0.6);
        icono.fillRect(0, 0, 14, 14);
        icono.fillStyle(0xf2d27a, 0.9);
        icono.fillRect(4, 3, 2, 8);
        icono.fillRect(8, 3, 2, 8);
        icono.setPosition(escena.scale.width - 51, 3);
    };
    dibujar();
    icono.setInteractive(new Phaser.Geom.Rectangle(-3, -3, 20, 20), Phaser.Geom.Rectangle.Contains);
    icono.on("pointerup", () => abrirPausa(escena, completo));
    if (escena.input.keyboard) {
        escena.input.keyboard.on("keydown-ESC", () => abrirPausa(escena, completo));
        escena.input.keyboard.on("keydown-P", () => abrirPausa(escena, completo));
    }
    escena.scale.on("resize", dibujar);
    escena.events.once("shutdown", () => escena.scale.off("resize", dibujar));
}
