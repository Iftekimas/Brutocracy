class Diario extends Phaser.Scene {
    constructor() {
        super("Diario");
    }

    create(resumen) {
        this.add.image(0, 0, "pared").setOrigin(0).setTint(0x555555);
        this.add.image(0, 120, "escritorio").setOrigin(0).setTint(0x555555);
        this.add.rectangle(20, 10, 440, 250, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440);

        this.add.text(32, 18, "DIARIO DE GUERRA · DÍA 1", LETRA_TITULO);
        this.add.text(32, 30, "3.ª Compañía · Clima: " + resumen.clima + " · Aciertos: " + resumen.bien + " de " + resumen.total, LETRA).setColor("#4A3A2C");
        this.add.rectangle(32, 41, 416, 1, 0x8c7a5b).setOrigin(0);

        this.add.text(32, 46, "DECISIONES", LETRA_TITULO).setColor("#6B5440");
        let y = 58;
        const maximo = 17;
        resumen.lineas.slice(0, maximo).forEach((linea) => {
            const color = linea.ok ? "#5C6B3A" : "#C23B22";
            this.add.text(32, y, linea.ok ? "+" : "x", LETRA).setColor(color);
            const t = this.add.text(40, y, linea.texto, LETRA).setWordWrapWidth(205);
            y += t.height + 2;
        });
        if (resumen.lineas.length > maximo) {
            this.add.text(40, y, "y " + (resumen.lineas.length - maximo) + " más...", LETRA).setColor("#8C7A5B");
        }

        this.add.text(258, 46, "CONSECUENCIAS", LETRA_TITULO).setColor("#6B5440");
        y = 58;
        for (const texto of resumen.consecuencias) {
            const t = this.add.text(258, y, "· " + texto, LETRA).setWordWrapWidth(190);
            y += t.height + 3;
        }

        const porcentaje = resumen.total > 0 ? resumen.bien / resumen.total : 0;
        let veredicto = "El coronel está satisfecho.";
        if (porcentaje < 0.5) {
            veredicto = "El comisario ha pedido una copia de este diario.";
        } else if (porcentaje < 0.8) {
            veredicto = "El coronel espera más de usted mañana.";
        }
        this.add.text(258, y + 6, veredicto, LETRA).setColor("#8B1E1E").setWordWrapWidth(190);
        this.add.text(258, y + 22, "Mañana: llega la censura de cartas.", LETRA).setColor("#6B5440").setWordWrapWidth(190);
        if (resumen.tutorial) {
            this.add.text(258, y + 38, "Vogt: \"Fin de la lección. Mañana ya no estaré a tu lado... pero sí leeré tu diario.\"", LETRA).setColor("#4A3A2C").setWordWrapWidth(190);
        }

        let conTutorial = !this.registry.get("sinTutorial");
        const textoTutorial = this.add.text(330, 220, "", LETRA).setColor("#6B5440").setInteractive({ useHandCursor: true });
        const escribirTutorial = () => textoTutorial.setText("Tutorial: " + (conTutorial ? "SÍ" : "NO") + " (cambiar)");
        escribirTutorial();
        textoTutorial.on("pointerup", () => {
            conTutorial = !conTutorial;
            this.registry.set("sinTutorial", !conTutorial);
            escribirTutorial();
        });

        const boton = this.add.rectangle(330, 232, 112, 18, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
        this.add.text(386, 241, "OTRO DÍA 1", LETRA_TITULO).setOrigin(0.5);
        boton.on("pointerup", () => this.scene.start("Escritorio"));

        this.cameras.main.fadeIn(600, 0, 0, 0);
    }
}
