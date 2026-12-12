const NOMBRE_BANDEJA = {
    G1: "G1 · Personal",
    G2: "G2 · Inteligencia",
    G3: "G3 · Operaciones",
    G4: "G4 · Logística"
};

const RAZON_BANDEJA = {
    G1: "trata de personas",
    G2: "habla del enemigo",
    G3: "habla de nuestras tropas",
    G4: "trata de suministros"
};

const POR_QUE_RELLENO = {
    G1: "Trata de personas: soldados, traslados, bajas. Todo eso es Personal.",
    G2: "Es información sobre el enemigo. Todo lo que sabemos de él va a Inteligencia.",
    G3: "Son planes y movimientos de nuestras tropas. Eso es Operaciones.",
    G4: "Habla de suministros: gasolina, comida, munición. Eso es Logística."
};

const NOTAS = {
    circular: {
        va: "Se queda en la mesa",
        porque: "Es la guía del día. Léela cuando quieras; no cuenta para tu nota."
    },
    parte: {
        va: NOMBRE_BANDEJA.G1,
        porque: "Cuenta a los soldados de la compañía. Revisa: ayer − bajas + reemplazos debe dar el total de hoy. Si cuadra, APROBADO. Si no, DENEGADO y el capitán mandará uno corregido."
    },
    reporte: {
        va: NOMBRE_BANDEJA.G2,
        porque: "Dice dónde está el enemigo. Solo lo que archivas en G2 aparece en el mapa de la pared. Si no lo archivas, para el cuartel el enemigo no existe."
    },
    carta: {
        va: NOMBRE_BANDEJA.G1,
        porque: "Es correo de un soldado. Todo lo que trata de personas va a G1. Mañana tendrás que censurar estas cartas."
    },
    combustible: {
        va: NOMBRE_BANDEJA.G4,
        porque: "Gasolina, comida y munición van a G4. Aquí decides tú: si apruebas, la 2.ª Compañía puede moverse pero gastas reserva. Si niegas, no podrá cumplir órdenes."
    },
    orden: {
        va: "No se archiva: se despacha",
        porque: "Séllala APROBADO y fírmala, o la tropa la rechazará. Luego arrástrala a la ranura (mensajero: lento y se puede perder) o al teletipo (rápido, pero el enemigo puede escuchar)."
    },
    informe: {
        va: NOMBRE_BANDEJA.G3,
        porque: "Cuenta lo que hicieron nuestras tropas. Al archivarlo en G3, el mapa mueve sus fichas."
    },
    cifrado: {
        va: NOMBRE_BANDEJA.G2,
        porque: "Es un mensaje del enemigo. En el libro rojo busca la fila del día de hoy, gira el disco hasta esa letra y pulsa PROBAR. Cada clave equivocada cuesta 20 minutos; a la tercera, el mensaje se arruina."
    },
    ordenFlash: {
        va: "No se archiva: se despacha",
        porque: "Orden FLASH: tiene que LLEGAR antes del ataque. El mensajero tarda más de una hora; el teletipo es rápido si hay línea; la paloma vuela aunque la corten. Con el sello FLASH sale antes por teletipo."
    },
    ordenRutina: {
        va: "No se archiva: se despacha",
        porque: "Es rutina: no tiene prisa, cualquier canal sirve. No le pongas FLASH: satura el teletipo y el comisario lo anota."
    },
    carpeta: {
        va: "Caja fuerte o G2",
        porque: "Compárala con la lista BIGOT de hoy: el nombre exacto, el número de copia y el color del sello. Si todo coincide: APROBADO y a la caja fuerte. Si algo falla: DENEGADO y a G2. Nunca la dejes sobre la mesa."
    },
    ordenVogt: {
        va: "No se archiva: se despacha",
        porque: "Desde hoy necesita dos firmas: la tuya y la mía. Séllala, fírmala y pulsa PEDIR FIRMA VOGT. Me la llevo y la devuelvo en 20 a 40 minutos. Calcula el tiempo: es FLASH."
    },
    censura: {
        va: NOMBRE_BANDEJA.G1,
        porque: "Tacha con el rotulador: nombres de lugares, cifras de hombres, tanques, armas o bajas, y planes de movimiento. Deja el resto: si tachas de más, la tropa pierde la moral. La tinta no se borra."
    }
};

const EVENTOS = {
    inicio: {
        texto: "Soy el comisario Vogt. Hoy te enseño el oficio. Todo lo que pasa en el frente llega a esta mesa en papel. Toca un papel para leerlo: te dejaré una nota con dónde va y por qué.",
        zona: [150, 126, 186, 134]
    },
    bandeja: {
        texto: "Ahora arrastra el papel a su bandeja, aquí a la izquierda. Mientras lo arrastras, la bandeja correcta brilla. G1 Personal, G2 Inteligencia, G3 Operaciones, G4 Logística.",
        zona: [4, 124, 94, 90]
    },
    teletipo: {
        texto: "El teletipo imprime mensajes de otras unidades. Es rápido, pero depende de la línea telefónica: si la cortan, se queda mudo.",
        zona: [394, 120, 46, 60]
    },
    cifrado: {
        texto: "Interceptamos un mensaje enemigo en clave. La clave cambia cada día: toca el libro rojo y busca la fila de hoy. Luego abre el mensaje, gira el disco y pulsa PROBAR. Cada error cuesta 20 minutos.",
        zona: [6, 218, 32, 44]
    },
    mapa: {
        texto: "El mapa solo muestra lo que tú archivaste. El color de la ficha dice a qué hora llegó el dato. Si se pone gris, el dato tiene más de 3 horas y puede ser falso.",
        zona: [178, 16, 124, 86]
    },
    telefono: {
        texto: "¡El teléfono! Es el coronel. Tócalo y respóndele con las cifras de tus papeles. Si tardas, cuelga y lo anota.",
        zona: [340, 124, 52, 42]
    },
    linea: {
        texto: "Cortaron la línea. Sin teléfono ni teletipo hasta que la reparen. Mientras tanto, las órdenes solo pueden salir con el mensajero, por la ranura.",
        zona: [358, 14, 57, 44]
    },
    orden: {
        texto: "Llegó una orden del coronel. Es lo más importante del día: ábrela, séllala, fírmala y envíala.",
        zona: [150, 126, 186, 134]
    },
    despacho: {
        texto: "La orden salió. No sabrás si llegó hasta que vuelva la respuesta... si es que vuelve. Así es la guerra en papel.",
        zona: null
    },
    inicio2: {
        texto: "Día 2. Ya conoces la mesa: hoy no te llevo de la mano. Solo te enseñaré dos cosas nuevas: la censura del correo y la tarjeta de cifrado.",
        zona: null
    },
    censura: {
        texto: "Carta de un soldado. Antes de que salga, ábrela y tacha con el rotulador todo lo que ayude al enemigo: lugares, cifras y planes. Después, a G1.",
        zona: [150, 126, 186, 134]
    },
    inicio3: {
        texto: "Día 3. Hoy los papeles traen urgencia: FLASH es ya, INMEDIATO es dentro de la hora. Y si cortan la línea, tienes palomas. Lo que dejaste pasar ayer en las cartas, hoy se paga.",
        zona: null
    },
    flash: {
        texto: "Un FLASH. Mira la etiqueta roja sobre el papel: son los minutos que te quedan. Atiéndelo antes que cualquier otra cosa.",
        zona: [150, 126, 186, 134]
    },
    palomas: {
        texto: "La jaula de palomas: arrastra hasta ella una orden sellada y firmada. La paloma la lleva al frente aunque no haya línea. Tienes pocas, y no todas llegan.",
        zona: [416, 66, 59, 52]
    },
    inicio4: {
        texto: "Día 4. Hoy llegan secretos: carpetas BIGOT. Solo pueden recibirlas quienes están en la lista de hoy. Un secreto mal guardado es asunto mío, y lo investigo.",
        zona: null
    },
    bigot: {
        texto: "Una carpeta BIGOT. Ábrela y compárala con la lista: nombre, copia y sello. Las buenas, selladas, van a la caja fuerte de la esquina. Las falsas, denegadas, a G2.",
        zona: [434, 212, 47, 52]
    },
    inicio5: {
        texto: "Día 5, el último de tu prueba. Desde hoy ninguna orden sale sin mi firma. Y dicen que hoy bombardean el cuartel. Al final del día, el alto mando decide qué hacer contigo.",
        zona: null
    },
    firmaVogt: {
        texto: "Esta orden necesita mi firma además de la tuya. Séllala, fírmala y pulsa PEDIR FIRMA VOGT. Tardo lo que tardo: no la dejes para el final.",
        zona: [150, 126, 186, 134]
    },
    slidex: {
        texto: "Llegó un teletipo de nuestras tropas, cifrado. Ábrelo: cada par de letras es fila y columna de la tarjeta. Toca las casillas en orden y pulsa PROBAR. Sin descifrar, G2 no puede tocar el mapa.",
        zona: null
    },
    alerta: {
        texto: "¡Alerta aérea! Apaga la lámpara antes de que lleguen los aviones: un cuartel a oscuras es un blanco difícil. Tócala ya. Cada luz encendida cuesta vidas.",
        zona: [100, 120, 44, 44]
    },
    bombardeo: {
        texto: "Ya pasó, pero las bombas cortaron la luz. Mueve el ratón o el dedo: es tu linterna. Llegará el parte de daños: va con el personal. El papeleo no espera a nadie.",
        zona: null
    },
    rapido: {
        texto: "Cuando no tienes nada pendiente, el reloj corre más rápido: fíjate en el » junto a la hora. Cuando llegue algo, vuelve a la normalidad.",
        zona: [310, 14, 44, 54]
    }
};

class Tutorial {
    constructor(escena) {
        this.escena = escena;
        const sinTutorial = escena.registry.get("sinTutorial");
        if (sinTutorial === undefined) {
            this.activo = !new URLSearchParams(location.search).has("sintutorial");
        } else {
            this.activo = !sinTutorial;
        }
        escena.registry.set("sinTutorial", !this.activo);
        this.completo = escena.dia.numero === 1;
        this.vistos = {};
        this.cola = [];
        this.abierto = null;
        this.marcas = [];
        this.correccion = null;
    }

    evento(clave) {
        if (!this.activo || this.vistos[clave]) {
            return;
        }
        const permitidos = { 2: ["inicio2", "censura", "slidex"], 3: ["inicio3", "flash", "palomas"], 4: ["inicio4", "bigot", "alerta", "bombardeo"], 5: ["inicio5", "firmaVogt", "alerta", "bombardeo"] };
        if (!this.completo && !(permitidos[this.escena.dia.numero] || []).includes(clave)) {
            return;
        }
        this.vistos[clave] = true;
        this.cola.push(EVENTOS[clave]);
        this.mostrarSiguiente();
    }

    mostrarSiguiente() {
        const e = this.escena;
        if (!this.activo || this.abierto || this.cola.length === 0 || e.vista || e.llamada.enPanel || e.terminado) {
            return;
        }
        if (e.alerta && this.cola[0] !== EVENTOS.alerta) {
            return;
        }
        this.mostrarTarjeta(this.cola.shift());
    }

    mostrarTarjeta(evento) {
        const e = this.escena;
        e.time.paused = true;
        const objetos = [];
        objetos.push(e.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0x000000, 0.3).setOrigin(0).setInteractive());

        if (evento.zona) {
            const z = evento.zona;
            const marco = e.add.rectangle(z[0], z[1], z[2], z[3]).setOrigin(0).setStrokeStyle(2, 0xf2d27a);
            e.tweens.add({ targets: marco, alpha: 0.3, duration: 400, yoyo: true, repeat: -1 });
            objetos.push(marco);
        }

        const x = 100;
        const y = evento.zona && evento.zona[1] > 110 ? 4 : 182;
        objetos.push(e.add.rectangle(x, y, 280, 84, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x2e2620));
        objetos.push(e.add.image(x + 4, y + 6, "retrato_comisario").setOrigin(0).setCrop(0, 0, 60, 72));
        objetos.push(e.add.text(x + 70, y + 6, "COMISARIO VOGT", LETRA_TITULO).setColor("#8B1E1E"));
        objetos.push(e.add.text(x + 70, y + 18, evento.texto, LETRA).setWordWrapWidth(204));

        const saltar = e.add.text(x + 70, y + 72, "Saltar tutorial", LETRA).setColor("#8C7A5B").setInteractive({ useHandCursor: true });
        saltar.on("pointerup", () => this.saltar());
        objetos.push(saltar);

        const boton = e.add.rectangle(x + 210, y + 66, 64, 14, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
        boton.on("pointerup", () => this.cerrarTarjeta());
        objetos.push(boton);
        objetos.push(e.add.text(x + 242, y + 69, "ENTENDIDO", LETRA_TITULO).setOrigin(0.5, 0));

        objetos.forEach((o, i) => o.setDepth(5000 + i));
        e.sonido.papel();
        this.abierto = objetos;
    }

    cerrarTarjeta() {
        if (!this.abierto) {
            return;
        }
        this.abierto.forEach((o) => o.destroy());
        this.abierto = null;
        this.escena.time.paused = false;
        this.escena.sonido.clic();
        this.mostrarSiguiente();
    }

    saltar() {
        this.activo = false;
        this.cola = [];
        this.escena.registry.set("sinTutorial", true);
        this.quitarMarcas();
        this.cerrarTarjeta();
    }

    notaDocumento(doc, objetos) {
        if (!this.activo) {
            return;
        }
        const numero = this.escena.dia.numero;
        const ordenDia3 = numero === 3 && (doc.tipo === "orden" || doc.tipo === "ordenRutina");
        const ordenDia5 = numero >= 5 && doc.tipo === "orden";
        const carpetaNueva = numero === 4 && doc.tipo === "carpeta";
        if (!this.completo && !(doc.censura && numero === 2) && !ordenDia3 && !ordenDia5 && !carpetaNueva) {
            return;
        }
        let nota = NOTAS[doc.tipo];
        if (doc.censura) {
            nota = NOTAS.censura;
        } else if (ordenDia5) {
            nota = NOTAS.ordenVogt;
        } else if (ordenDia3) {
            nota = doc.tipo === "orden" ? NOTAS.ordenFlash : NOTAS.ordenRutina;
        } else if (doc.tipo === "relleno") {
            nota = { va: NOMBRE_BANDEJA[doc.bandeja], porque: POR_QUE_RELLENO[doc.bandeja] };
        }
        if (!nota) {
            return;
        }
        const e = this.escena;
        const x = 322;
        const y = 46;
        const va = e.add.text(x + 6, y + 18, "Va en: " + nota.va, LETRA).setColor("#8B1E1E").setWordWrapWidth(140);
        const porque = e.add.text(x + 6, va.y + va.height + 4, nota.porque, LETRA).setWordWrapWidth(140);
        const alto = porque.y + porque.height + 6 - y;
        const fondo = e.add.rectangle(x, y, 152, alto, 0xe8d9a0).setOrigin(0).setStrokeStyle(1, 0x8c7a5b);
        const pin = e.add.image(x + 76, y + 3, "chincheta_roja");
        const titulo = e.add.text(x + 6, y + 6, "NOTA DE VOGT", LETRA_TITULO).setColor("#6B5440");
        [fondo, pin, titulo, va, porque].forEach((o, i) => {
            o.setDepth(1250 + i);
            objetos.push(o);
        });
    }

    alArrastrar(doc) {
        if (!this.activo || !this.completo) {
            return;
        }
        this.quitarMarcas();
        const e = this.escena;
        const zonas = [];
        if (doc.despachable && !doc.estado.despacho) {
            zonas.push(ZONA_RANURA);
            if (!e.lineaCortada) {
                zonas.push(ZONA_TELETIPO);
            }
        } else if (doc.bandeja && !doc.estado.archivado) {
            const bandeja = e.bandejas.find((b) => b.clave === doc.bandeja);
            zonas.push(bandeja.getBounds());
        }
        for (const z of zonas) {
            const marco = e.add.rectangle(z.x, z.y, z.width, z.height).setOrigin(0).setStrokeStyle(2, 0xf2d27a).setDepth(2500);
            e.tweens.add({ targets: marco, alpha: 0.3, duration: 300, yoyo: true, repeat: -1 });
            this.marcas.push(marco);
        }
    }

    quitarMarcas() {
        this.marcas.forEach((m) => m.destroy());
        this.marcas = [];
    }

    revisar(doc, destino, clave) {
        this.quitarMarcas();
        if (!this.activo || !this.completo) {
            return true;
        }
        if (destino === "bandeja") {
            if (doc.despachable) {
                return this.corregir("Las órdenes no se archivan: arrástrala a la ranura o al teletipo para enviarla.", doc);
            }
            if (doc.bandeja && clave !== doc.bandeja) {
                return this.corregir("No va en " + clave + ": este papel " + RAZON_BANDEJA[doc.bandeja] + ", así que va en " + doc.bandeja + ".", doc);
            }
            if (doc.sello && !doc.estado.sello) {
                return this.corregir("Primero séllalo: tócalo y arrastra un sello sobre el papel.", doc);
            }
        } else if (doc.estado.sello !== "APROBADO" || !doc.estado.firmado) {
            return this.corregir("Antes de enviarla necesita el sello APROBADO y tu firma. Sin eso la tropa la rechaza.", doc);
        }
        return true;
    }

    corregir(texto, doc) {
        const e = this.escena;
        if (this.correccion) {
            this.correccion.forEach((o) => o.destroy());
        }
        const x = Phaser.Math.Clamp(Math.round(doc.sprite.x) - 20, 4, 320);
        const y = Phaser.Math.Clamp(Math.round(doc.sprite.y) - 30, 4, 230);
        const t = e.add.text(x + 4, y + 3, "Vogt: " + texto, LETRA).setWordWrapWidth(148).setDepth(2601);
        const fondo = e.add.rectangle(x, y, 156, t.height + 6, 0xe8d9a0).setOrigin(0).setStrokeStyle(1, 0x8b1e1e).setDepth(2600);
        const partes = [fondo, t];
        this.correccion = partes;
        e.sonido.clic();
        e.tweens.add({
            targets: partes,
            alpha: 0,
            delay: 3200,
            duration: 500,
            onComplete: () => {
                partes.forEach((o) => o.destroy());
                if (this.correccion === partes) {
                    this.correccion = null;
                }
            }
        });
        return false;
    }
}
