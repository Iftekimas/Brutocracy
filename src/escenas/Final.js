const VEREDICTOS = {
    ascenso: {
        titulo: "ASCENDIDO",
        sello: "ASCENSO",
        color: "#5C6B3A",
        texto: "El alto mando lo asciende a Oficial del Centro de Mensajes. Su nueva mesa tiene dos teléfonos y el doble de papel.",
        vogt: "No se confíe. Los ascendidos también caen."
    },
    amonestacion: {
        titulo: "AMONESTADO",
        sello: "AMONESTADO",
        color: "#9A7420",
        texto: "Memorando de amonestación en su hoja de servicio. Sigue de escribiente y se le descuenta el sueldo de la semana.",
        vogt: "Lo estaré mirando. Más de cerca que antes."
    },
    frente: {
        titulo: "AL FRENTE",
        sello: "TRASLADO",
        color: "#C23B22",
        texto: "Su puesto pasa a otro escribiente. Mañana se presenta en la 2.ª Compañía, con fusil y sin mesa.",
        vogt: "Allá sabrá lo que vale un papel que llega tarde."
    },
    arresto: {
        titulo: "ARRESTADO",
        sello: "ARRESTO",
        color: "#8B1E1E",
        texto: "Demasiados secretos y datos fuera de lugar. El comisario lo acompaña a los calabozos del Comisariado.",
        vogt: "Siéntese. Tenemos mucho de qué hablar."
    }
};

const NOMBRE_RESULTADO = {
    cumplida: "cumplida",
    perdida: "perdida",
    tarde: "llegó tarde",
    invalida: "rechazada",
    sinCombustible: "sin gasolina",
    enCamino: "en camino",
    sinDespachar: "sin enviar"
};

function calcularResolucion(p) {
    let bien = 0;
    let total = 0;
    for (const h of p.historial) {
        bien += h.bien;
        total += h.total;
    }
    const porcentaje = total > 0 ? Math.round((bien / total) * 100) : 0;
    const puntos = porcentaje - (p.fugas || 0) * 2 - (p.secretosMal || 0) * 8 - (p.abusosFlash || 0) * 4 - (p.ordenesFallidas || 0) * 5 - (p.bajasBombardeo || 0);
    let clave = "frente";
    if (puntos >= 70) {
        clave = "ascenso";
    } else if (puntos >= 50) {
        clave = "amonestacion";
    } else if (puntos < 25) {
        clave = "arresto";
    }
    if ((p.secretosMal || 0) >= 3 || (p.fugas || 0) >= 12) {
        clave = "arresto";
    }
    return { porcentaje: porcentaje, puntos: puntos, clave: clave };
}

class Final extends Phaser.Scene {
    constructor() {
        super("Final");
    }

    create(datos) {
        const p = datos.partida;
        const resolucion = calcularResolucion(p);
        const v = VEREDICTOS[resolucion.clave];
        p.terminada = true;
        p.resolucion = resolucion.clave;
        guardarPartida(p);

        this.add.image(0, 0, "pared").setOrigin(0).setTint(0x444444);
        this.add.image(0, 120, "escritorio").setOrigin(0).setTint(0x444444);
        ponerLados(this, 0x444444);
        seguirPantalla(this);
        botonPantallaCompleta(this);
        botonSonido(this);
        botonPausa(this, false);
        this.sonido = new Sonido(this);
        Musica.remate(this, resolucion.clave === "ascenso" || resolucion.clave === "amonestacion" ? resolucion.clave : "castigo", 0.6);
        this.time.delayedCall(6500, () => Musica.tocar(this, "menu", 0.4));

        this.add.rectangle(20, 10, 440, 250, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440);
        this.add.text(32, 18, "RESOLUCIÓN DEL ALTO MANDO", LETRA_TITULO);
        this.add.text(32, 30, "Escribiente de la 3.ª Compañía · Prueba de " + p.historial.length + (p.historial.length === 1 ? " día" : " días"), LETRA).setColor("#4A3A2C");
        this.add.rectangle(32, 41, 416, 1, 0x8c7a5b).setOrigin(0);

        this.add.text(32, 46, "HOJA DE SERVICIO", LETRA_TITULO).setColor("#6B5440");
        let y = 58;
        for (const h of p.historial) {
            const orden = h.orden ? " · orden " + (NOMBRE_RESULTADO[h.orden] || h.orden) : "";
            this.add.text(32, y, "Día " + h.dia + ": " + h.bien + " de " + h.total + orden, LETRA);
            y += 11;
        }
        y += 6;
        const totales = [
            "Aciertos: " + resolucion.porcentaje + " %",
            "Datos filtrados en cartas: " + (p.fugas || 0),
            "Secretos mal guardados: " + (p.secretosMal || 0),
            "Órdenes que no se cumplieron: " + (p.ordenesFallidas || 0),
            "Abusos del FLASH: " + (p.abusosFlash || 0),
            "Bajas en bombardeos: " + (p.bajasBombardeo || 0),
            "Palomas en la jaula: " + (p.palomas === undefined ? 3 : p.palomas)
        ];
        for (const linea of totales) {
            this.add.text(32, y, linea, LETRA).setColor("#4A3A2C");
            y += 11;
        }
        this.add.text(32, y + 4, "Puntaje final: " + resolucion.puntos, LETRA_TITULO).setColor("#6B5440");

        this.add.text(258, 46, "VEREDICTO", LETRA_TITULO).setColor("#6B5440");
        this.add.text(258, 60, v.titulo, LETRA_TITULO).setScale(2).setColor(v.color);
        this.add.text(258, 84, v.texto, LETRA).setWordWrapWidth(190);

        this.add.image(288, 196, "retrato_comisario");
        const cita = this.add.text(326, 166, "Vogt: \"" + v.vogt + "\"", LETRA).setWordWrapWidth(124).setColor("#4A3A2C");
        this.add.rectangle(322, 162, 132, cita.height + 8).setOrigin(0).setStrokeStyle(1, 0x8c7a5b);

        const marco = this.add.image(396, 136, "sello_rojo").setScale(2).setAngle(-8).setAlpha(0);
        const textoSello = this.add.text(396, 136, v.sello, LETRA_TITULO).setOrigin(0.5).setAngle(-8).setColor(v.color).setAlpha(0);
        this.time.delayedCall(900, () => {
            marco.setAlpha(1);
            textoSello.setAlpha(1);
            this.sonido.sello();
            this.cameras.main.shake(120, 0.008);
        });

        this.boton(258, 236, "NUEVA PARTIDA", () => {
            borrarPartida();
            this.scene.start("Escritorio", { partida: nuevaPartida() });
        });
        this.boton(374, 236, "MENÚ", () => this.scene.start("Menu"));
        this.cameras.main.fadeIn(800, 0, 0, 0);
    }

    boton(x, y, texto, accion) {
        const caja = this.add.rectangle(x, y, 108, 18, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
        this.add.text(x + 54, y + 5, texto, LETRA_TITULO).setOrigin(0.5, 0);
        caja.on("pointerup", accion);
    }
}
