const MANANA = {
    1: "Mañana: la censura de cartas y los teletipos cifrados con la tarjeta.",
    2: "Mañana: mensajes FLASH y palomas mensajeras.",
    3: "Mañana: documentos secretos BIGOT.",
    4: "Mañana: el comisario firma tus órdenes. Último día de la prueba.",
    5: "Tu prueba terminó. El alto mando decide."
};

class Diario extends Phaser.Scene {
    constructor() {
        super("Diario");
    }

    create(datos) {
        const resumen = datos.resumen;
        const numero = resumen.numero;
        const hayManana = numero < DIAS_ESCRITOS;
        const esFinal = numero >= DIAS_ESCRITOS;
        if (hayManana) {
            guardarPartida(datos.siguiente);
        } else if (esFinal) {
            guardarPartida(Object.assign({}, datos.siguiente, { terminada: true }));
        }

        this.add.image(0, 0, "pared").setOrigin(0).setTint(0x555555);
        this.add.image(0, 120, "escritorio").setOrigin(0).setTint(0x555555);
        ponerLados(this, 0x555555);
        seguirPantalla(this);
        botonPantallaCompleta(this);
        botonSonido(this);
        botonPausa(this, false);
        Musica.tocar(this, "escritorio2", 0.42);
        this.add.rectangle(20, 10, 440, 250, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440);

        this.add.text(32, 18, "DIARIO DE GUERRA · DÍA " + numero, LETRA_TITULO);
        this.add.text(32, 30, "3.ª Compañía · Clima: " + resumen.clima + " · Aciertos: " + resumen.bien + " de " + resumen.total, LETRA).setColor("#4A3A2C");
        this.add.rectangle(32, 41, 416, 1, 0x8c7a5b).setOrigin(0);

        this.add.text(32, 46, "DECISIONES", LETRA_TITULO).setColor("#6B5440");
        const errores = resumen.lineas.filter((l) => !l.ok);
        const aciertos = resumen.lineas.filter((l) => l.ok);
        const ordenadas = errores.concat(aciertos);
        let y = 58;
        let mostradas = 0;
        for (const linea of ordenadas) {
            if (y > 236) {
                break;
            }
            const color = linea.ok ? "#5C6B3A" : "#C23B22";
            this.add.text(32, y, linea.ok ? "+" : "x", LETRA).setColor(color);
            const t = this.add.text(40, y, linea.texto, LETRA).setWordWrapWidth(205);
            y += t.height + 2;
            mostradas++;
        }
        if (ordenadas.length > mostradas) {
            this.add.text(40, y, "y " + (ordenadas.length - mostradas) + " más...", LETRA).setColor("#8C7A5B");
        }

        this.add.text(258, 46, "CONSECUENCIAS", LETRA_TITULO).setColor("#6B5440");
        y = 58;
        for (let i = 0; i < resumen.consecuencias.length; i++) {
            if (y > 140) {
                this.add.text(258, y, "· y " + (resumen.consecuencias.length - i) + " más...", LETRA).setColor("#8C7A5B");
                y += 12;
                break;
            }
            const t = this.add.text(258, y, "· " + resumen.consecuencias[i], LETRA).setWordWrapWidth(190);
            y += t.height + 3;
        }

        const porcentaje = resumen.total > 0 ? resumen.bien / resumen.total : 0;
        let veredicto = "El coronel está satisfecho.";
        if (porcentaje < 0.5) {
            veredicto = "El comisario ha pedido una copia de este diario.";
        } else if (porcentaje < 0.8) {
            veredicto = "El coronel espera más de usted mañana.";
        }
        const tVeredicto = this.add.text(258, y + 4, veredicto, LETRA).setColor("#8B1E1E").setWordWrapWidth(190);
        y = tVeredicto.y + tVeredicto.height + 4;
        const tManana = this.add.text(258, y, MANANA[numero] || "", LETRA).setColor("#6B5440").setWordWrapWidth(190);
        y = tManana.y + tManana.height + 4;
        if (resumen.tutorial && numero === 1) {
            this.add.text(258, y, "Vogt: \"Mañana te enseño la censura. Es asunto mío.\"", LETRA).setColor("#4A3A2C").setWordWrapWidth(190);
        }

        let conTutorial = !this.registry.get("sinTutorial");
        const textoTutorial = this.add.text(330, 196, "", LETRA).setColor("#6B5440").setInteractive({ useHandCursor: true });
        const escribirTutorial = () => textoTutorial.setText("Tutorial: " + (conTutorial ? "SÍ" : "NO") + " (cambiar)");
        escribirTutorial();
        textoTutorial.on("pointerup", () => {
            conTutorial = !conTutorial;
            this.registry.set("sinTutorial", !conTutorial);
            escribirTutorial();
        });

        if (hayManana) {
            this.boton(330, 208, "DÍA " + (numero + 1) + " >", () => this.scene.start("Escritorio", { partida: datos.siguiente }));
        } else if (esFinal) {
            this.boton(330, 208, "RESOLUCIÓN >", () => this.scene.start("Final", { partida: datos.siguiente }));
        } else {
            this.boton(330, 208, "MENÚ", () => this.scene.start("Menu"));
        }
        this.boton(330, 230, "REPETIR DÍA " + numero, () => this.scene.start("Escritorio", { partida: datos.inicio }));
        if (hayManana) {
            const menu = this.add.text(300, 247, "Menú", LETRA).setColor("#6B5440").setInteractive({ useHandCursor: true });
            menu.on("pointerup", () => this.scene.start("Menu"));
        }

        this.cameras.main.fadeIn(600, 0, 0, 0);
    }

    boton(x, y, texto, accion) {
        const caja = this.add.rectangle(x, y, 112, 18, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
        this.add.text(x + 56, y + 5, texto, LETRA_TITULO).setOrigin(0.5, 0);
        caja.on("pointerup", accion);
    }
}
