class Menu extends Phaser.Scene {
    constructor() {
        super("Menu");
    }

    create() {
        this.add.image(0, 0, "pared").setOrigin(0).setTint(0x444444);
        this.add.image(0, 120, "escritorio").setOrigin(0).setTint(0x444444);
        ponerLados(this, 0x444444);
        this.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0x000000, 0.55).setOrigin(0);
        seguirPantalla(this);
        botonPantallaCompleta(this);
        botonSonido(this);
        botonPausa(this, false);
        this.add.image(240, 52, "emblema");
        this.add.text(240, 84, "BRUTOCRACY", LETRA_TITULO).setOrigin(0.5, 0).setScale(3).setColor("#F2D27A");
        this.add.text(240, 114, "Gobiernas el pasado.", LETRA).setOrigin(0.5, 0).setColor("#C2B280");

        const guardada = cargarPartida();
        let y = 140;
        if (guardada && guardada.terminada) {
            this.boton(y, "VER RESOLUCIÓN", () => this.scene.start("Final", { partida: guardada }));
            y += 26;
        } else if (guardada) {
            this.boton(y, "CONTINUAR · DÍA " + Math.min(guardada.dia, DIAS_ESCRITOS), () => {
                this.scene.start("Escritorio", { partida: guardada });
            });
            y += 26;
        }

        let confirmar = false;
        const nueva = this.boton(y, "NUEVA PARTIDA", () => {
            if (guardada && !confirmar) {
                confirmar = true;
                nueva.setText("¿BORRAR LA PARTIDA? TOCA OTRA VEZ");
                return;
            }
            borrarPartida();
            this.scene.start("Escritorio", { partida: nuevaPartida() });
        });
        y += 30;

        let conTutorial = !this.registry.get("sinTutorial");
        const texto = this.add.text(240, y, "", LETRA).setOrigin(0.5, 0).setColor("#C2B280").setInteractive({ useHandCursor: true });
        const escribir = () => texto.setText("Tutorial del comisario: " + (conTutorial ? "SÍ" : "NO") + " (cambiar)");
        escribir();
        texto.on("pointerup", () => {
            conTutorial = !conTutorial;
            this.registry.set("sinTutorial", !conTutorial);
            escribir();
        });

        const opciones = this.add.text(240, y + 14, "Sonido y música (Esc)", LETRA).setOrigin(0.5, 0).setColor("#C2B280").setInteractive({ useHandCursor: true });
        opciones.on("pointerup", () => abrirPausa(this, false));
        const creditos = this.add.text(240, y + 28, "Créditos", LETRA).setOrigin(0.5, 0).setColor("#C2B280").setInteractive({ useHandCursor: true });
        creditos.on("pointerup", () => abrirPausa(this, false, "creditos"));
        Musica.tocar(this, "menu", 0.5);

        this.add.text(240, 256, "Días disponibles: " + DIAS_ESCRITOS, LETRA).setOrigin(0.5, 0).setColor("#6B5440");
        this.cameras.main.fadeIn(400, 0, 0, 0);
    }

    boton(y, texto, accion) {
        const caja = this.add.rectangle(240, y, 170, 20, 0xe8dcb5).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
        const etiqueta = this.add.text(240, y - 4, texto, LETRA_TITULO).setOrigin(0.5, 0);
        caja.on("pointerup", accion);
        return etiqueta;
    }
}
