const MINUTOS_POR_SEGUNDO = new URLSearchParams(location.search).has("rapido") ? 14 : 1.6;
const ACELERACION_SIN_PENDIENTES = 4;
const HORA_INICIO = 360;
const HORA_FIN = 1200;

const LETRA = { fontFamily: "Tiny5", fontSize: "8px", color: "#1A1614" };
const LETRA_TITULO = { fontFamily: "Silkscreen", fontSize: "8px", color: "#1A1614" };

const ZONA_RANURA = new Phaser.Geom.Rectangle(4, 6, 60, 40);
const ZONA_TELETIPO = new Phaser.Geom.Rectangle(392, 120, 50, 62);

class Escritorio extends Phaser.Scene {
    constructor() {
        super("Escritorio");
    }

    create() {
        this.dia = generarDia1();
        this.fabrica = new FabricaDocumentos(this);
        this.sonido = new Sonido(this);
        this.minutos = HORA_INICIO;
        this.terminado = false;
        this.profundidad = 100;
        this.vista = null;
        this.agenda = [];
        this.documentos = [];
        this.registro = [];
        this.lineaCortada = false;
        this.colaTeletipo = [];
        this.teletipoOcupado = false;
        this.llamadaPendiente = false;
        this.llamada = { resultado: null };
        this.ultimosTanques = null;
        this.enemigoVisto = false;
        this.mundo = { combustible: null, orden: null };
        this.lineaProtegida = false;
        this.acelerado = false;

        this.add.image(0, 0, "pared").setOrigin(0);
        this.add.image(0, 120, "escritorio").setOrigin(0);

        this.crearPared();
        this.crearMapa();
        this.crearMesa();
        this.crearBandejas();
        this.crearLuces();
        this.crearLuzLampara();
        this.crearHerramientas();

        this.manecillas = this.add.graphics().setDepth(5);
        this.textoHora = this.add.text(320, 57, "06:00", LETRA).setColor("#C2B280").setDepth(5);
        this.dibujarReloj();

        this.tutorial = new Tutorial(this);
        this.programarDia();
        this.mostrarTitulo("DÍA 1", CLIMAS[this.dia.clima].nombre);
        this.time.delayedCall(2500, () => this.tutorial.evento("inicio"));
    }

    crearPared() {
        this.add.image(14, 16, "ranura_correo").setOrigin(0);
        this.add.image(60, 14, "emblema").setOrigin(0);
        this.add.image(122, 22, "cartel_clima").setOrigin(0);
        this.add.image(140, 38, CLIMAS[this.dia.clima].icono).setBlendMode(Phaser.BlendModes.ADD);
        this.add.image(312, 16, "reloj").setOrigin(0);
        this.tablero = this.add.image(360, 16, "tablero_luces").setOrigin(0);
        this.add.rectangle(412, 116, 68, 4, 0x4a3a2c).setOrigin(0);
        this.add.image(418, 68, "jaula_palomas").setOrigin(0);
    }

    crearFicha(x, y, clave, chincheta, etiqueta) {
        const ficha = this.add.image(0, 0, clave);
        const pin = this.add.image(0, -7, chincheta);
        const texto = this.add.text(7, -4, etiqueta, LETRA).setColor("#2E2620");
        const grupo = this.add.container(x, y, [ficha, pin, texto]).setDepth(3);
        grupo.ficha = ficha;
        grupo.texto = texto;
        grupo.horaDato = this.minutos;
        grupo.viejo = false;
        ficha.setTint(COLORES_EDAD[this.sectorHora()]);
        return grupo;
    }

    crearMapa() {
        this.ficha3 = this.crearFicha(238, 88, "ficha_infanteria", "chincheta_azul", "3ª");
        this.ficha2 = this.crearFicha(198, 86, "ficha_infanteria", "chincheta_azul", "2ª");
        this.fichaEnemigo = this.crearFicha(0, 0, "ficha_blindados", "chincheta_roja", "");
        this.fichaEnemigo.setVisible(false);
        this.fichaPrevista = this.crearFicha(0, 0, "ficha_blindados", "chincheta_amarilla", "?");
        this.fichaPrevista.setAlpha(0.6).setVisible(false);
        this.fichas = [this.ficha3, this.ficha2, this.fichaEnemigo, this.fichaPrevista];
    }

    crearMesa() {
        const libro = this.add.image(8, 220, "libro_claves").setOrigin(0).setInteractive({ useHandCursor: true });
        libro.on("pointerup", () => this.mostrarNota("Libro de claves · Día 1: A = " + ALFABETO[this.dia.clave], 6, 204));
        const disco = this.add.image(42, 230, "disco_cifrado").setOrigin(0).setInteractive({ useHandCursor: true });
        disco.on("pointerup", () => this.mostrarNota("Abre un mensaje interceptado para usar el disco", 6, 214));
        this.add.image(102, 122, "lampara").setOrigin(0).setDepth(50);
        this.add.image(100, 206, "maquina_escribir").setOrigin(0);
        this.add.image(436, 214, "caja_fuerte").setOrigin(0);
        this.add.image(342, 222, "portasellos").setOrigin(0);
        this.add.image(400, 190, "pluma").setOrigin(0);
        this.add.image(410, 192, "rotulador").setOrigin(0);
        this.add.image(419, 186, "tapa_rotulador").setOrigin(0);
        this.add.image(430, 192, "lapiz").setOrigin(0);
        this.teletipo = this.add.image(396, 122, "teletipo").setOrigin(0);

        this.telefono = this.add.image(366, 144, "telefono").setInteractive({ useHandCursor: true });
        this.telefono.on("pointerup", () => this.contestar());
        this.sinLinea = this.add.text(347, 160, "SIN LÍNEA", LETRA).setColor("#C23B22").setDepth(60).setVisible(false);
    }

    crearBandejas() {
        const datos = [
            { clave: "G1", x: 6, y: 126, color: 0xc23b22 },
            { clave: "G2", x: 52, y: 126, color: 0xd9a441 },
            { clave: "G3", x: 6, y: 170, color: 0x6b7585 },
            { clave: "G4", x: 52, y: 170, color: 0x8a9a5b }
        ];
        this.bandejas = [];
        for (const dato of datos) {
            const bandeja = this.add.image(dato.x, dato.y, "bandeja").setOrigin(0);
            this.add.rectangle(dato.x + 14, dato.y + 31, 15, 8, dato.color).setOrigin(0);
            this.add.text(dato.x + 16, dato.y + 31, dato.clave, LETRA);
            bandeja.clave = dato.clave;
            bandeja.papeles = 0;
            this.bandejas.push(bandeja);
        }
    }

    crearLuces() {
        const columnas = [15, 23, 31, 39, 46];
        const filas = [7, 15, 24, 32];
        this.lamparas = [];
        for (let f = 0; f < filas.length; f++) {
            const fila = [];
            for (let c = 0; c < columnas.length; c++) {
                const luz = this.add.rectangle(360 + columnas[c], 16 + filas[f], 3, 3, 0xf2d27a).setVisible(false).setDepth(4);
                luz.ocupada = false;
                fila.push(luz);
            }
            this.lamparas.push(fila);
        }
        this.lamparas[2][0].setFillStyle(0x8a9a5b).setVisible(true);
        this.lamparas[2][0].ocupada = true;
    }

    encenderLampara(fila, color) {
        const luz = this.lamparas[fila].find((l) => !l.ocupada);
        if (!luz) {
            return null;
        }
        luz.ocupada = true;
        luz.setFillStyle(color).setVisible(true).setAlpha(1);
        luz.parpadeo = this.tweens.add({ targets: luz, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });
        return luz;
    }

    apagarLampara(luz) {
        if (!luz) {
            return;
        }
        if (luz.parpadeo) {
            luz.parpadeo.stop();
        }
        luz.ocupada = false;
        luz.setVisible(false);
    }

    crearLuzLampara() {
        const tamano = 220;
        const textura = this.textures.exists("luz") ? this.textures.get("luz") : this.textures.createCanvas("luz", tamano, tamano);
        const ctx = textura.getContext();
        ctx.clearRect(0, 0, tamano, tamano);
        const gradiente = ctx.createRadialGradient(tamano / 2, tamano / 2, 0, tamano / 2, tamano / 2, tamano / 2);
        gradiente.addColorStop(0, "rgba(242, 210, 122, 0.35)");
        gradiente.addColorStop(1, "rgba(242, 210, 122, 0)");
        ctx.fillStyle = gradiente;
        ctx.fillRect(0, 0, tamano, tamano);
        textura.refresh();

        const luz = this.add.image(150, 160, "luz").setBlendMode(Phaser.BlendModes.ADD).setDepth(60);
        this.time.addEvent({
            delay: 700,
            loop: true,
            callback: () => luz.setAlpha(0.85 + Math.random() * 0.15)
        });
    }

    mostrarTitulo(titulo, subtitulo) {
        const fondo = this.add.rectangle(240, 135, 200, 44, 0x1a1614, 0.85).setDepth(4000);
        const t1 = this.add.text(240, 126, titulo, LETRA_TITULO).setOrigin(0.5).setColor("#F2D27A").setScale(2).setDepth(4001);
        const t2 = this.add.text(240, 146, subtitulo, LETRA).setOrigin(0.5).setColor("#C2B280").setDepth(4001);
        this.tweens.add({
            targets: [fondo, t1, t2],
            alpha: 0,
            delay: 1800,
            duration: 600,
            onComplete: () => {
                fondo.destroy();
                t1.destroy();
                t2.destroy();
            }
        });
    }

    programar(hora, accion) {
        this.agenda.push({ hora: hora, accion: accion });
        this.agenda.sort((a, b) => a.hora - b.hora);
    }

    programarDia() {
        const h = this.dia.horas;
        const f = this.fabrica;
        this.programar(h.circular, () => this.llegaPorRanura(f.circular(), false));
        this.programar(h.parte, () => this.llegaPorRanura(f.parte(false), true));
        this.programar(h.reporte1, () => this.llegaPorTeletipo(f.reporte(1)));
        this.programar(h.carta, () => this.llegaPorRanura(f.carta(), false));
        this.programar(h.combustible, () => this.llegaPorRanura(f.combustible(), true));
        this.programar(h.orden, () => this.llegaPorRanura(f.orden(), false));
        this.programar(h.reporte2, () => this.llegaPorTeletipo(f.reporte(2)));
        this.programar(h.llamada, () => this.intentarLlamada());
        for (const info of this.dia.interceptados) {
            this.programar(info.hora, () => this.llegaPorTeletipo(f.cifrado(info)));
        }
        for (const r of this.dia.rellenos) {
            this.programar(r.hora, () => this.llegaPorRanura(f.relleno(r), false));
        }
        if (this.dia.lineaCortada) {
            this.programar(this.dia.lineaCortada.inicio, () => this.cortarLinea());
            this.programar(this.dia.lineaCortada.fin, () => this.restaurarLinea());
        }
    }

    sectorHora() {
        return Math.floor(this.minutos / 60) % 3;
    }

    update(tiempo, delta) {
        if (this.terminado || this.tutorial.abierto) {
            return;
        }
        this.acelerado = !this.hayPendientes();
        if (this.acelerado && this.minutos > 420) {
            this.tutorial.evento("rapido");
        }
        const factor = this.acelerado ? ACELERACION_SIN_PENDIENTES : 1;
        this.minutos += (delta / 1000) * MINUTOS_POR_SEGUNDO * factor;
        this.dibujarReloj();

        while (this.agenda.length > 0 && this.agenda[0].hora <= this.minutos) {
            this.agenda.shift().accion();
        }

        for (const grupo of this.fichas) {
            if (!grupo.viejo && this.minutos - grupo.horaDato > 180) {
                grupo.viejo = true;
                grupo.ficha.setTint(COLOR_VIEJO);
            }
        }

        if (this.minutos >= HORA_FIN) {
            this.finDelDia();
        }
    }

    dibujarReloj() {
        const cx = 332;
        const cy = 36;
        const horas = (this.minutos / 60) % 12;
        const minutos = this.minutos % 60;
        const anguloHora = Phaser.Math.DegToRad(horas * 30 - 90);
        const anguloMinuto = Phaser.Math.DegToRad(minutos * 6 - 90);

        this.manecillas.clear();
        this.manecillas.lineStyle(2, 0x1a1614);
        this.manecillas.lineBetween(cx, cy, cx + Math.cos(anguloHora) * 7, cy + Math.sin(anguloHora) * 7);
        this.manecillas.lineStyle(1, 0x1a1614);
        this.manecillas.lineBetween(cx, cy, cx + Math.cos(anguloMinuto) * 12, cy + Math.sin(anguloMinuto) * 12);
        this.textoHora.setText(textoHora(Math.min(this.minutos, HORA_FIN)) + (this.acelerado ? " »" : ""));
    }

    ponerEnMesa(doc, x, y) {
        doc.hora = textoHora(this.minutos);
        this.documentos.push(doc);
        if (doc.tanques) {
            this.ultimosTanques = doc.tanques;
        }
        const sprite = this.add.image(x, y, doc.hoja + "_mesa").setDepth(this.profundidad++);
        sprite.setInteractive({ draggable: true, useHandCursor: true });
        doc.sprite = sprite;
        doc.marcaSello = this.add.rectangle(0, 0, 6, 3, 0xc23b22).setVisible(false);
        doc.marcaFirma = this.add.rectangle(0, 0, 8, 1, 0x2e2620).setVisible(false);
        this.moverMarcas(doc);

        sprite.on("dragstart", () => {
            sprite.setDepth(this.profundidad++);
            this.moverMarcas(doc);
            sprite.inicioX = sprite.x;
            sprite.inicioY = sprite.y;
            this.tutorial.alArrastrar(doc);
        });
        sprite.on("drag", (puntero, nx, ny) => {
            sprite.x = Math.round(nx);
            sprite.y = Math.round(ny);
            this.moverMarcas(doc);
        });
        sprite.on("dragend", () => this.soltarDocumento(doc));
        sprite.on("pointerup", (puntero) => {
            const movido = Phaser.Math.Distance.Between(puntero.downX, puntero.downY, puntero.upX, puntero.upY);
            if (movido < 4) {
                this.abrirDocumento(doc);
            }
        });
        return sprite;
    }

    moverMarcas(doc) {
        const s = doc.sprite;
        doc.marcaSello.setPosition(Math.round(s.x + s.width / 2 - 6), Math.round(s.y - s.height / 2 + 5)).setDepth(s.depth + 0.5);
        doc.marcaFirma.setPosition(Math.round(s.x - s.width / 2 + 8), Math.round(s.y + s.height / 2 - 5)).setDepth(s.depth + 0.5);
    }

    llegaPorRanura(doc, conMensajero) {
        const x = Phaser.Math.Between(170, 312);
        const y = Phaser.Math.Between(150, 245);
        const sprite = this.ponerEnMesa(doc, 34, 30);
        this.sonido.papel();
        this.tweens.add({
            targets: sprite,
            x: x,
            y: y,
            duration: 500,
            ease: "Back.Out",
            onUpdate: () => this.moverMarcas(doc)
        });
        if (conMensajero) {
            this.mostrarMensajero();
        }
        if (doc.tipo === "orden") {
            this.tutorial.evento("orden");
        }
    }

    llegaPorTeletipo(doc) {
        if (this.lineaCortada || this.teletipoOcupado) {
            this.colaTeletipo.push(doc);
            return;
        }
        this.teletipoOcupado = true;
        const luz = this.encenderLampara(1, 0xf2d27a);
        this.sonido.teletipo(1.4);
        this.tweens.add({ targets: this.teletipo, x: 397, duration: 50, yoyo: true, repeat: 13 });
        this.time.delayedCall(1400, () => {
            this.teletipo.x = 396;
            this.apagarLampara(luz);
            const sprite = this.ponerEnMesa(doc, 416, 182);
            this.tweens.add({
                targets: sprite,
                x: Phaser.Math.Between(280, 318),
                y: Phaser.Math.Between(150, 240),
                duration: 400,
                ease: "Cubic.Out",
                onUpdate: () => this.moverMarcas(doc)
            });
            this.teletipoOcupado = false;
            this.tutorial.evento("teletipo");
            if (doc.tipo === "cifrado") {
                this.tutorial.evento("cifrado");
            }
            if (!this.lineaCortada && this.colaTeletipo.length > 0) {
                this.llegaPorTeletipo(this.colaTeletipo.shift());
            }
        });
    }

    mostrarMensajero() {
        const retrato = this.add.image(-40, 66, "retrato_mensajero").setDepth(900);
        const nube = this.globo(48, 26, "¡Del frente!");
        nube.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: retrato, x: 32, duration: 300, ease: "Cubic.Out" });
        this.tweens.add({ targets: nube, alpha: 1, delay: 250, duration: 150 });
        this.time.delayedCall(1700, () => {
            this.tweens.add({
                targets: [retrato, ...nube],
                x: "-=80",
                alpha: 0,
                duration: 300,
                onComplete: () => {
                    retrato.destroy();
                    nube.forEach((o) => o.destroy());
                }
            });
        });
    }

    globo(x, y, texto) {
        const t = this.add.text(x + 3, y + 2, texto, LETRA).setDepth(951);
        const fondo = this.add.rectangle(x, y, t.width + 6, t.height + 3, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x2e2620).setDepth(950);
        return [fondo, t];
    }

    aviso(texto, x, y) {
        const partes = this.globo(Math.round(x), Math.round(y), texto);
        this.tweens.add({
            targets: partes,
            y: "-=8",
            alpha: 0,
            delay: 900,
            duration: 700,
            onComplete: () => partes.forEach((o) => o.destroy())
        });
    }

    soltarDocumento(doc) {
        const s = doc.sprite;
        if (ZONA_RANURA.contains(s.x, s.y)) {
            if (doc.despachable) {
                if (!this.tutorial.revisar(doc, "ranura")) {
                    this.devolver(doc);
                    return;
                }
                this.despachar(doc, "mensajero");
            } else {
                this.aviso("Por la ranura solo salen órdenes", 20, 44);
                this.devolver(doc);
            }
            return;
        }
        if (doc.despachable && ZONA_TELETIPO.contains(s.x, s.y)) {
            if (this.lineaCortada) {
                this.aviso("Línea cortada", 380, 112);
                this.devolver(doc);
            } else if (!this.tutorial.revisar(doc, "teletipo")) {
                this.devolver(doc);
            } else {
                this.despachar(doc, "teletipo");
            }
            return;
        }
        for (const bandeja of this.bandejas) {
            if (bandeja.getBounds().contains(s.x, s.y)) {
                if (this.tutorial.revisar(doc, "bandeja", bandeja.clave)) {
                    this.archivar(doc, bandeja);
                } else {
                    this.devolver(doc);
                }
                return;
            }
        }
        this.tutorial.quitarMarcas();
        s.x = Phaser.Math.Clamp(s.x, 10, 470);
        s.y = Phaser.Math.Clamp(s.y, 130, 262);
        this.moverMarcas(doc);
    }

    devolver(doc) {
        const s = doc.sprite;
        this.tweens.add({
            targets: s,
            x: s.inicioX,
            y: s.inicioY,
            duration: 250,
            onUpdate: () => this.moverMarcas(doc)
        });
    }

    quitarDeMesa(doc, x, y) {
        const s = doc.sprite;
        s.disableInteractive();
        this.tweens.add({
            targets: [s, doc.marcaSello, doc.marcaFirma],
            x: x,
            y: y,
            alpha: 0,
            duration: 220,
            onComplete: () => {
                s.destroy();
                doc.marcaSello.destroy();
                doc.marcaFirma.destroy();
            }
        });
    }

    archivar(doc, bandeja) {
        doc.estado.archivado = bandeja.clave;
        this.sonido.papel();
        this.quitarDeMesa(doc, bandeja.x + 21, bandeja.y + 18);
        this.time.delayedCall(220, () => {
            const subir = Math.min(bandeja.papeles, 4);
            this.add.rectangle(bandeja.x + 9, bandeja.y + 10 - subir, 25, 18, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x8c7a5b);
            bandeja.papeles++;
        });
        this.aviso("Archivado en " + bandeja.clave, bandeja.x + 4, bandeja.y + 2);
        if (doc.alArchivar) {
            doc.alArchivar(doc, bandeja.clave);
        }
    }

    despachar(doc, via) {
        doc.estado.despacho = { via: via, hora: textoHora(this.minutos) };
        if (via === "mensajero") {
            this.sonido.papel();
            this.quitarDeMesa(doc, 34, 24);
            this.aviso("Sale con el mensajero", 14, 44);
        } else {
            this.sonido.teletipo(1);
            this.tweens.add({ targets: this.teletipo, x: 397, duration: 50, yoyo: true, repeat: 9 });
            this.quitarDeMesa(doc, 416, 140);
            this.aviso("Transmitido", 380, 112);
        }
        if (doc.alDespachar) {
            doc.alDespachar(doc, via);
        }
        this.tutorial.evento("despacho");
    }

    enviarOrden(doc, via) {
        const valida = doc.estado.sello === "APROBADO" && doc.estado.firmado;
        const clima = CLIMAS[this.dia.clima];
        if (via === "mensajero") {
            const luz = this.encenderLampara(0, 0xf2d27a);
            if (Math.random() < 0.15 + clima.perdida) {
                this.mundo.orden = "perdida";
                return;
            }
            const ida = Phaser.Math.Between(90, 150) * clima.lentitud;
            this.programar(this.minutos + ida, () => this.ejecutarOrden(valida, false, via, luz));
        } else {
            const luz = this.encenderLampara(1, 0xf2d27a);
            const interceptada = Math.random() < 0.35;
            this.programar(this.minutos + Phaser.Math.Between(15, 30), () => this.ejecutarOrden(valida, interceptada, via, luz));
        }
    }

    ejecutarOrden(valida, interceptada, via, luz) {
        this.apagarLampara(luz);
        const lugar = this.dia.lugar1;
        let texto;
        let cumplida = false;
        if (!valida) {
            texto = "Recibimos una orden sin sello de aprobación o sin firma. No podemos cumplirla.";
            this.mundo.orden = "invalida";
        } else if (this.mundo.combustible !== true) {
            texto = "No podemos movernos: nunca nos llegó el combustible.";
            this.mundo.orden = "sinCombustible";
        } else {
            texto = "La 2.ª Compañía llegó al " + lugar + ". Posición tomada.";
            this.mundo.orden = "cumplida";
            cumplida = true;
        }

        if (cumplida && interceptada) {
            this.mundo.interceptada = true;
            const otros = Object.keys(LUGARES).filter((l) => l !== lugar);
            const nuevo = Phaser.Utils.Array.GetRandom(otros);
            this.programar(this.minutos + Phaser.Math.Between(60, 120), () => this.llegaPorTeletipo(this.fabrica.retirada(nuevo)));
        }

        const alArchivar = (doc, clave) => {
            if (clave === "G3" && cumplida) {
                this.moverFicha(this.ficha2, LUGARES[lugar], "2ª");
            }
        };

        const clima = CLIMAS[this.dia.clima];
        if (via === "teletipo" && !this.lineaCortada) {
            this.programar(this.minutos + Phaser.Math.Between(20, 40), () => {
                this.llegaPorTeletipo(this.fabrica.respuesta(texto, true, alArchivar));
            });
        } else {
            const luzVuelta = this.encenderLampara(0, 0xf2d27a);
            if (Math.random() < 0.1 + clima.perdida) {
                this.mundo.respuestaPerdida = true;
                return;
            }
            this.programar(this.minutos + Phaser.Math.Between(60, 120) * clima.lentitud, () => {
                this.apagarLampara(luzVuelta);
                this.llegaPorRanura(this.fabrica.respuesta(texto, false, alArchivar), true);
            });
        }
    }

    moverFicha(grupo, punto, etiqueta) {
        grupo.setVisible(true);
        grupo.texto.setText(etiqueta);
        grupo.horaDato = this.minutos;
        grupo.viejo = false;
        grupo.ficha.setTint(COLORES_EDAD[this.sectorHora()]);
        this.tweens.add({ targets: grupo, x: punto.x, y: punto.y, duration: 600, ease: "Cubic.InOut" });
        this.tweens.add({ targets: grupo.ficha, alpha: 0.2, duration: 150, yoyo: true, repeat: 3 });
        this.sonido.clic();
        this.tutorial.evento("mapa");
    }

    verEnemigo(lugar, tanques) {
        const etiqueta = tanques ? "~" + tanques : this.fichaEnemigo.texto.text;
        if (!this.enemigoVisto) {
            this.fichaEnemigo.setPosition(LUGARES[lugar].x, LUGARES[lugar].y);
        }
        this.enemigoVisto = true;
        this.moverFicha(this.fichaEnemigo, LUGARES[lugar], etiqueta);
        if (lugar === this.dia.lugar2) {
            this.fichaPrevista.setVisible(false);
        }
    }

    hayPendientes() {
        if (this.vista || this.llamada.sonando || this.llamada.enPanel || this.teletipoOcupado) {
            return true;
        }
        return this.documentos.some((d) => d.tipo !== "circular" && d.sprite && d.sprite.active && !d.estado.archivado && !d.estado.despacho);
    }

    mostrarNota(texto, x, y) {
        if (this.nota) {
            this.nota.forEach((o) => o.destroy());
        }
        this.sonido.clic();
        this.nota = this.globo(x, y, texto);
        this.nota.forEach((o) => o.setDepth(o.depth + 100));
        const nota = this.nota;
        this.time.delayedCall(3500, () => {
            nota.forEach((o) => o.destroy());
            if (this.nota === nota) {
                this.nota = null;
            }
        });
    }

    usarInterceptado(info) {
        if (info.efecto === "destino") {
            this.mundo.destinoConocido = true;
            if (!this.enemigoVisto || this.fichaEnemigo.x !== LUGARES[this.dia.lugar2].x || this.fichaEnemigo.y !== LUGARES[this.dia.lugar2].y) {
                this.moverFicha(this.fichaPrevista, LUGARES[this.dia.lugar2], "?");
                this.fichaPrevista.setAlpha(0.6);
            }
        } else if (info.efecto === "sabotaje") {
            if (this.minutos < this.dia.lineaCortada.inicio) {
                this.lineaProtegida = true;
                this.aviso("Guardias enviados a la línea", 330, 112);
            }
        } else if (info.efecto === "gasolina") {
            this.mundo.gasolinaEnemiga = true;
        }
    }

    cortarLinea() {
        if (this.lineaProtegida) {
            this.mundo.sabotajeFrustrado = true;
            this.aviso("Sabotaje frustrado en la línea", 320, 112);
            this.sonido.clic();
            return;
        }
        this.lineaCortada = true;
        this.sinLinea.setVisible(true);
        this.sonido.sirena();
        this.cameras.main.shake(300, 0.004);
        this.aviso("¡Línea cortada!", 330, 112);
        this.tutorial.evento("linea");
        this.lamparas[2][0].setVisible(false);
        for (const luz of this.lamparas[2]) {
            luz.ocupada = false;
            this.encenderLampara(2, 0xc23b22);
        }
    }

    restaurarLinea() {
        if (this.mundo.sabotajeFrustrado) {
            return;
        }
        this.lineaCortada = false;
        this.sinLinea.setVisible(false);
        for (const luz of this.lamparas[2]) {
            this.apagarLampara(luz);
        }
        this.lamparas[2][0].setFillStyle(0x8a9a5b).setVisible(true).setAlpha(1);
        this.lamparas[2][0].ocupada = true;
        this.aviso("Línea restablecida", 330, 112);
        if (this.colaTeletipo.length > 0 && !this.teletipoOcupado) {
            this.llegaPorTeletipo(this.colaTeletipo.shift());
        }
        if (this.llamadaPendiente) {
            this.llamadaPendiente = false;
            this.programar(this.minutos + 10, () => this.intentarLlamada());
        }
    }

    intentarLlamada() {
        if (this.lineaCortada) {
            this.llamadaPendiente = true;
            return;
        }
        this.llamada.pregunta = this.armarPregunta();
        this.llamada.sonando = true;
        this.llamada.luz = this.encenderLampara(3, 0xc23b22);
        this.llamada.temblor = this.tweens.add({ targets: this.telefono, x: 367, duration: 40, yoyo: true, repeat: -1 });
        this.sonido.timbre();
        this.llamada.timbre = this.time.addEvent({ delay: 1200, loop: true, callback: () => this.sonido.timbre() });
        this.llamada.limite = this.time.delayedCall(25000, () => {
            if (this.llamada.sonando) {
                this.pararTimbre();
                this.llamada.resultado = "ignorada";
            }
        });
        this.tutorial.evento("telefono");
    }

    armarPregunta() {
        const p = this.dia.parte;
        const opciones = [];
        opciones.push({
            texto: "Rápido: ¿cuántos hombres tiene hoy la 3.ª Compañía?",
            correcta: p.real,
            otras: [p.conError ? p.escrito : p.real + azar(2, 4), p.real - azar(2, 5)]
        });
        if (this.ultimosTanques) {
            opciones.push({
                texto: "¿Cuántos tanques tiene la columna enemiga según el último reporte?",
                correcta: this.ultimosTanques,
                otras: [this.ultimosTanques === this.dia.tanques1 ? this.dia.tanques2 : this.dia.tanques1, this.ultimosTanques + azar(3, 6)]
            });
        }
        opciones.push({
            texto: "¿Cuántos bidones de gasolina pidió la 2.ª Compañía?",
            correcta: this.dia.bidones,
            otras: [this.dia.bidones + azar(3, 8), Math.max(1, this.dia.bidones - azar(3, 8))]
        });
        const elegida = Phaser.Utils.Array.GetRandom(opciones);
        const valores = [elegida.correcta];
        for (const v of elegida.otras) {
            if (!valores.includes(v)) {
                valores.push(v);
            }
        }
        while (valores.length < 3) {
            valores.push(elegida.correcta + valores.length * 5);
        }
        elegida.valores = Phaser.Utils.Array.Shuffle(valores);
        return elegida;
    }

    pararTimbre() {
        this.llamada.sonando = false;
        this.llamada.temblor.stop();
        this.telefono.x = 366;
        this.llamada.timbre.remove();
        this.apagarLampara(this.llamada.luz);
    }

    contestar() {
        if (!this.llamada.sonando) {
            return;
        }
        this.pararTimbre();
        this.llamada.limite.remove();
        this.llamada.enPanel = true;
        const pregunta = this.llamada.pregunta;
        const objetos = [];
        const x = 318;
        const y = 4;
        objetos.push(this.add.rectangle(x, y, 158, 120, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x2e2620));
        objetos.push(this.add.image(x + 4, y + 4, "retrato_superior").setOrigin(0));
        objetos.push(this.add.text(x + 68, y + 6, "CORONEL", LETRA_TITULO));
        objetos.push(this.add.text(x + 68, y + 18, pregunta.texto, LETRA).setWordWrapWidth(86));
        const barra = this.add.rectangle(x + 4, y + 114, 150, 3, 0xc23b22).setOrigin(0);
        objetos.push(barra);

        const responder = (valor) => {
            if (this.llamada.resultado) {
                return;
            }
            this.llamada.cuenta.stop();
            this.llamada.dada = valor;
            this.llamada.correcta = pregunta.correcta;
            this.llamada.resultado = valor === null ? "colgada" : (valor === pregunta.correcta ? "correcta" : "incorrecta");
            this.sonido.clic();
            const respuesta = this.llamada.resultado === "correcta" ? "Bien. Siga así." : "Hmm. Lo comprobaré.";
            objetos.push(this.add.rectangle(x + 4, y + 80, 150, 30, 0xf4eed8).setOrigin(0).setDepth(3100));
            objetos.push(this.add.text(x + 8, y + 88, respuesta, LETRA).setDepth(3101));
            this.time.delayedCall(1500, () => {
                objetos.forEach((o) => o.destroy());
                this.llamada.enPanel = false;
                this.tutorial.mostrarSiguiente();
            });
        };

        pregunta.valores.forEach((valor, i) => {
            const bx = x + 6 + i * 50;
            const boton = this.add.rectangle(bx, y + 84, 44, 16, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440).setInteractive({ useHandCursor: true });
            const texto = this.add.text(bx + 22, y + 88, String(valor), LETRA_TITULO).setOrigin(0.5, 0);
            boton.on("pointerup", () => responder(valor));
            objetos.push(boton, texto);
        });

        objetos.forEach((o, i) => o.setDepth(3000 + i));
        this.llamada.cuenta = this.tweens.add({
            targets: barra,
            width: 0,
            duration: 20000,
            onComplete: () => responder(null)
        });
    }

    abrirDocumento(doc) {
        if (this.vista) {
            return;
        }
        this.sonido.papel();
        const objetos = [];
        const fondo = this.add.rectangle(0, 0, 480, 270, 0x000000, 0.7).setOrigin(0).setInteractive();
        fondo.on("pointerup", () => this.cerrarDocumento());
        objetos.push(fondo);

        const escala = doc.hoja === "tira_teletipo" ? 2 : 1;
        const centroY = doc.tipo === "cifrado" ? 62 : 135;
        const hoja = this.add.image(150, centroY, doc.hoja).setScale(escala).setInteractive();
        objetos.push(hoja);
        const izq = Math.round(150 - (hoja.width * escala) / 2);
        const arr = Math.round(centroY - (hoja.height * escala) / 2);
        this.escribirDocumento(doc, izq, arr, objetos);

        const tinta = this.add.graphics();
        objetos.push(tinta);
        this.dibujarTrazos(tinta, doc, izq, arr);

        this.docAbierto = doc;
        this.tutorial.notaDocumento(doc, objetos);
        const pistas = [];
        if (doc.sello || doc.firma) {
            objetos.push(this.add.rectangle(244, 50, 72, doc.firma ? 140 : 96, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        }
        if (doc.tipo === "cifrado") {
            pistas.push("Gira el disco con la clave del día");
        }
        if (doc.sello) {
            pistas.push("Arrastra un sello sobre el papel");
        }
        if (doc.firma) {
            pistas.push("Firma con la pluma sobre la línea");
        }
        if (doc.despachable) {
            pistas.push("Despáchalo: a la ranura o al teletipo");
        } else {
            pistas.push("Arrástralo a una bandeja para archivar");
        }
        pistas.push("Toca fuera del papel para volver");
        const inicioPistas = 258 - pistas.length * 10;
        pistas.forEach((p, i) => {
            objetos.push(this.add.text(240, inicioPistas + i * 10, p, LETRA).setColor(i === pistas.length - 1 ? "#8C7A5B" : "#C2B280"));
        });

        objetos.forEach((o, i) => o.setDepth(Math.max(o.depth, 1000 + i)));
        if (doc.estado.sello) {
            this.dibujarSello(doc, izq, arr, objetos, false);
        }
        this.vista = objetos;

        if (doc.sello) {
            this.crearSellos(doc, hoja, izq, arr, objetos);
        }
        if (doc.firma) {
            this.crearPluma(doc, hoja, tinta, izq, arr, objetos);
        }
        if (doc.tipo === "cifrado") {
            this.crearDescifrador(doc, objetos);
        }
    }

    crearDescifrador(doc, objetos) {
        const x0 = 34;
        const celda = 9;
        const poner = (o) => {
            o.setDepth(1300);
            objetos.push(o);
            return o;
        };
        poner(this.add.rectangle(24, 92, 252, 118, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        poner(this.add.text(30, 96, "DISCO DE CIFRADO", LETRA_TITULO));
        poner(this.add.text(150, 97, "Clave en el libro de claves", LETRA).setColor("#6B5440"));

        const filaPlano = [];
        const filaCifra = [];
        for (let i = 0; i < 26; i++) {
            filaPlano.push(poner(this.add.text(x0 + i * celda, 110, ALFABETO[i], LETRA).setColor("#4A3A2C")));
            filaCifra.push(poner(this.add.text(x0 + i * celda, 121, "", LETRA).setColor("#8B1E1E")));
        }
        poner(this.add.rectangle(x0 - 2, 119, 26 * celda + 2, 11).setOrigin(0).setStrokeStyle(1, 0x8b1e1e, 0.6));

        const igual = poner(this.add.text(150, 140, "", LETRA_TITULO).setOrigin(0.5, 0));
        const vista = poner(this.add.text(30, 156, "", LETRA).setWordWrapWidth(240));
        const estado = poner(this.add.text(30, 196, "", LETRA));

        if (doc.estado.giro === undefined) {
            doc.estado.giro = 0;
        }

        const actualizar = () => {
            const g = doc.estado.giro;
            for (let i = 0; i < 26; i++) {
                filaCifra[i].setText(ALFABETO[(i + g) % 26]);
            }
            igual.setText("A = " + ALFABETO[g]);
            vista.setText("Texto: " + desplazar(doc.texto, -g));
            if (g === this.dia.clave && !doc.estado.descifrado) {
                doc.estado.descifrado = true;
                this.sonido.sello();
                this.aviso("¡Descifrado!", 120, 180);
            }
            if (doc.estado.descifrado) {
                estado.setText("DESCIFRADO · archívalo en G2 para usarlo").setColor("#5C6B3A");
                vista.setColor("#1A1614");
            } else {
                estado.setText("Sin descifrar").setColor("#8C7A5B");
                vista.setColor("#8C7A5B");
            }
        };

        const flecha = (x, texto, paso) => {
            const boton = poner(this.add.rectangle(x, 134, 46, 16, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440));
            poner(this.add.text(x + 23, 138, texto, LETRA_TITULO).setOrigin(0.5, 0));
            boton.setInteractive({ useHandCursor: true });
            boton.on("pointerup", () => {
                if (doc.estado.descifrado) {
                    return;
                }
                doc.estado.giro = (doc.estado.giro + paso + 26) % 26;
                this.sonido.clic();
                actualizar();
            });
        };
        flecha(34, "<", -1);
        flecha(222, ">", 1);
        actualizar();
    }

    crearHerramientas() {
        const sellos = { APROBADO: 0xc23b22, DENEGADO: 0x1a1614 };
        for (const nombre in sellos) {
            const clave = "sello_mano_" + nombre;
            if (this.textures.exists(clave)) {
                continue;
            }
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x1a1614);
            g.fillRect(4, 0, 10, 7);
            g.fillStyle(0x6b5440);
            g.fillRect(5, 1, 8, 5);
            g.fillStyle(0x8c7a5b);
            g.fillRect(6, 1, 3, 2);
            g.fillStyle(0x1a1614);
            g.fillRect(7, 7, 4, 8);
            g.fillStyle(0x4a3a2c);
            g.fillRect(8, 7, 2, 8);
            g.fillStyle(0x1a1614);
            g.fillRect(0, 14, 18, 8);
            g.fillStyle(0x6b5440);
            g.fillRect(1, 15, 16, 6);
            g.fillStyle(0x8c7a5b);
            g.fillRect(1, 15, 16, 1);
            g.fillStyle(sellos[nombre]);
            g.fillRect(1, 22, 16, 4);
            g.fillStyle(0x1a1614);
            g.fillRect(0, 22, 1, 4);
            g.fillRect(17, 22, 1, 4);
            g.generateTexture(clave, 18, 26);
            g.destroy();
        }
    }

    crearSellos(doc, hoja, izq, arr, objetos) {
        const nombres = ["APROBADO", "DENEGADO"];
        const herramientas = [];
        nombres.forEach((nombre, i) => {
            const casaX = 258;
            const casaY = 88 + i * 42;
            const sello = this.add.image(casaX, casaY, "sello_mano_" + nombre).setOrigin(0.5, 1).setDepth(1200);
            const etiqueta = this.add.text(270, casaY - 16, nombre, LETRA).setColor(nombre === "APROBADO" ? "#C23B22" : "#1A1614").setDepth(1200);
            objetos.push(sello, etiqueta);
            herramientas.push({ sello: sello, etiqueta: etiqueta });

            if (doc.estado.sello) {
                sello.setAlpha(0.35);
                etiqueta.setAlpha(0.35);
                return;
            }
            sello.setInteractive({
                draggable: true,
                useHandCursor: true,
                hitArea: new Phaser.Geom.Rectangle(-8, -6, 34, 38),
                hitAreaCallback: Phaser.Geom.Rectangle.Contains
            });
            sello.on("dragstart", () => {
                sello.setDepth(1700);
                this.sonido.clic();
            });
            sello.on("drag", (puntero) => {
                sello.setPosition(Math.round(puntero.x), Math.round(puntero.y));
            });
            sello.on("dragend", () => {
                const punto = { x: sello.x, y: sello.y };
                const encima = hoja.getBounds().contains(punto.x, punto.y);
                if (encima && !doc.estado.sello) {
                    this.estampar(doc, nombre, punto, izq, arr, objetos, herramientas);
                    this.tweens.add({ targets: sello, scaleY: 0.8, duration: 60, yoyo: true });
                }
                this.tweens.add({
                    targets: sello,
                    x: casaX,
                    y: casaY,
                    delay: encima ? 160 : 0,
                    duration: 250,
                    ease: "Cubic.Out",
                    onComplete: () => sello.setDepth(1200)
                });
            });
        });
    }

    estampar(doc, nombre, punto, izq, arr, objetos, herramientas) {
        doc.estado.sello = nombre;
        doc.estado.selloPos = { x: punto.x - izq, y: punto.y - 4 - arr };
        doc.marcaSello.setFillStyle(nombre === "APROBADO" ? 0xc23b22 : 0x1a1614).setVisible(true);
        this.dibujarSello(doc, izq, arr, objetos, true);
        for (const h of herramientas) {
            h.sello.disableInteractive();
            this.tweens.add({ targets: [h.sello, h.etiqueta], alpha: 0.35, delay: 300, duration: 200 });
        }
        if (doc.alSellar) {
            doc.alSellar(doc);
        }
    }

    crearPluma(doc, hoja, tinta, izq, arr, objetos) {
        const casaX = 258;
        const casaY = 182;
        const pluma = this.add.image(casaX, casaY, "pluma").setOrigin(0.5, 1).setDepth(1200);
        const etiqueta = this.add.text(270, casaY - 20, "FIRMA", LETRA).setColor("#2E2620").setDepth(1200);
        const zona = new Phaser.Geom.Rectangle(izq + 10, arr + 178, 62, 24);
        const guia = this.add.rectangle(zona.x, zona.y, zona.width, zona.height).setOrigin(0).setStrokeStyle(1, 0xc23b22, 0.7).setDepth(1150).setVisible(false);
        objetos.push(pluma, etiqueta, guia);

        if (doc.estado.firmado) {
            pluma.setAlpha(0.35);
            etiqueta.setAlpha(0.35);
            return;
        }
        if (!doc.estado.trazos) {
            doc.estado.trazos = [];
        }
        if (!doc.estado.largoFirma) {
            doc.estado.largoFirma = 0;
        }
        let trazo = null;

        pluma.setInteractive({
            draggable: true,
            useHandCursor: true,
            hitArea: new Phaser.Geom.Rectangle(-10, -4, 25, 40),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains
        });
        pluma.on("dragstart", () => {
            pluma.setDepth(1700);
            guia.setVisible(true);
            trazo = null;
        });
        pluma.on("drag", (puntero) => {
            const x = Math.round(puntero.x);
            const y = Math.round(puntero.y);
            pluma.setPosition(x, y);
            if (!zona.contains(x, y)) {
                trazo = null;
                return;
            }
            if (!trazo) {
                trazo = [];
                doc.estado.trazos.push(trazo);
            }
            const anterior = trazo[trazo.length - 1];
            trazo.push([x - izq, y - arr]);
            if (anterior) {
                const ax = anterior[0] + izq;
                const ay = anterior[1] + arr;
                tinta.lineStyle(1, 0x2e2620, 1);
                tinta.lineBetween(ax, ay, x, y);
                doc.estado.largoFirma += Phaser.Math.Distance.Between(ax, ay, x, y);
            }
        });
        pluma.on("dragend", () => {
            guia.setVisible(false);
            this.tweens.add({
                targets: pluma,
                x: casaX,
                y: casaY,
                duration: 250,
                ease: "Cubic.Out",
                onComplete: () => pluma.setDepth(1200)
            });
            if (doc.estado.firmado) {
                return;
            }
            if (doc.estado.largoFirma >= 30) {
                doc.estado.firmado = true;
                doc.marcaFirma.setVisible(true);
                this.sonido.papel();
                pluma.disableInteractive();
                this.tweens.add({ targets: [pluma, etiqueta], alpha: 0.35, delay: 250, duration: 200 });
                this.aviso("Firmado", zona.x + 4, zona.y - 12);
            } else if (doc.estado.trazos.length > 0) {
                this.aviso("Firma sobre la línea", zona.x, zona.y - 12);
            }
        });
    }

    dibujarTrazos(tinta, doc, izq, arr) {
        if (!doc.estado.trazos) {
            return;
        }
        tinta.lineStyle(1, 0x2e2620, 1);
        for (const trazo of doc.estado.trazos) {
            for (let i = 1; i < trazo.length; i++) {
                tinta.lineBetween(trazo[i - 1][0] + izq, trazo[i - 1][1] + arr, trazo[i][0] + izq, trazo[i][1] + arr);
            }
        }
    }

    escribirDocumento(doc, izq, arr, objetos) {
        const poner = (x, y, texto, estilo, ancho) => {
            const t = this.add.text(Math.round(x), Math.round(y), texto, estilo || LETRA);
            if (ancho) {
                t.setWordWrapWidth(ancho);
            }
            t.setLineSpacing(1);
            objetos.push(t);
            return t;
        };

        if (doc.hoja === "parte_matutino") {
            poner(izq + 38, arr + 14, doc.titulo, LETRA_TITULO);
            poner(izq + 38, arr + 26, "3.ª Compañía · " + doc.hora);
            const filas = [43, 50, 57, 64];
            doc.campos.forEach((campo, i) => {
                poner(izq + 28, arr + filas[i], campo[0]);
                poner(izq + 118, arr + filas[i], String(campo[1]));
            });
            if (doc.texto) {
                poner(izq + 14, arr + 182, doc.texto, LETRA, 126);
            }
            poner(izq + 92, arr + 190, doc.de);
        } else if (doc.hoja === "orden") {
            poner(izq + 40, arr + 18, doc.titulo, LETRA_TITULO, 105);
            poner(izq + 14, arr + 42, "De: " + doc.de, LETRA, 125);
            poner(izq + 14, arr + 51, "Hora: " + doc.hora).setColor("#6B5440");
            poner(izq + 14, arr + 64, doc.texto, LETRA, 125);
            if (doc.firma) {
                poner(izq + 92, arr + 189, "Cor. Strauch");
            }
        } else if (doc.hoja === "carta") {
            poner(izq + 12, arr + 32, doc.titulo + " · " + doc.hora);
            poner(izq + 12, arr + 42, "De: " + doc.de);
            poner(izq + 12, arr + 56, doc.texto, LETRA, 116);
        } else {
            poner(izq + 8, arr + 6, doc.titulo + " " + doc.hora + " — " + doc.texto, LETRA, 224);
        }
    }

    dibujarSello(doc, izq, arr, objetos, animar) {
        const aprobado = doc.estado.sello === "APROBADO";
        let x = izq + 112;
        let y = arr + 165;
        if (doc.estado.selloPos) {
            x = izq + doc.estado.selloPos.x;
            y = arr + doc.estado.selloPos.y;
        }
        const marco = this.add.image(x, y, aprobado ? "sello_rojo" : "sello_negro").setDepth(1500);
        const texto = this.add.text(x, y, doc.estado.sello, LETRA).setOrigin(0.5).setColor(aprobado ? "#C23B22" : "#1A1614").setDepth(1501);
        objetos.push(marco, texto);
        if (animar) {
            marco.setAlpha(0);
            texto.setAlpha(0);
            this.time.delayedCall(60, () => {
                marco.setAlpha(1);
                texto.setAlpha(1);
                this.sonido.sello();
                this.cameras.main.shake(90, 0.006);
            });
        }
    }

    cerrarDocumento() {
        if (!this.vista) {
            return;
        }
        this.vista.forEach((o) => o.destroy());
        this.vista = null;
        const doc = this.docAbierto;
        if (doc && doc.bandeja && !doc.estado.archivado) {
            this.tutorial.evento("bandeja");
        }
        this.tutorial.mostrarSiguiente();
    }

    finDelDia() {
        this.terminado = true;
        this.tutorial.cerrarTarjeta();
        this.cerrarDocumento();
        if (this.llamada.sonando) {
            this.pararTimbre();
            this.llamada.resultado = "ignorada";
        }
        const resumen = this.evaluar();
        this.cameras.main.fadeOut(800, 0, 0, 0);
        this.cameras.main.once("camerafadeoutcomplete", () => {
            this.scene.start("Diario", resumen);
        });
    }

    evaluar() {
        const lineas = [];
        let bien = 0;
        let total = 0;
        const marcar = (ok, texto) => {
            total++;
            if (ok) {
                bien++;
            }
            lineas.push({ ok: ok, texto: texto });
        };

        for (const doc of this.documentos) {
            if (!doc.puntua) {
                continue;
            }
            const nombre = doc.nombre;
            if (doc.despachable) {
                const d = doc.estado.despacho;
                if (d) {
                    marcar(true, nombre + ": despachada por " + d.via + " a las " + d.hora + ".");
                    if (doc.estado.sello !== "APROBADO" || !doc.estado.firmado) {
                        marcar(false, "La orden salió sin sello de aprobación o sin firma.");
                    }
                } else {
                    marcar(false, nombre + ": quedó sin despachar.");
                }
                continue;
            }

            if (doc.bandeja) {
                const a = doc.estado.archivado;
                if (a === doc.bandeja) {
                    marcar(true, nombre + " archivado en " + a + ".");
                } else if (a) {
                    marcar(false, nombre + " en " + a + "; iba en " + doc.bandeja + ".");
                } else {
                    marcar(false, nombre + " quedó sobre la mesa.");
                }
            }

            if (doc.sello === "APROBADO" || doc.sello === "DENEGADO") {
                const s = doc.estado.sello;
                if (!s) {
                    marcar(false, nombre + " quedó sin sellar.");
                } else if (s === doc.sello) {
                    marcar(true, nombre + ": sello correcto.");
                } else if (doc.tipo === "parte" && s === "APROBADO") {
                    marcar(false, "Aprobaste un parte con cifras erróneas (decía " + this.dia.parte.escrito + ", eran " + this.dia.parte.real + ").");
                } else if (doc.tipo === "parte") {
                    marcar(false, "Denegaste un parte que estaba bien.");
                } else {
                    marcar(false, nombre + ": sello equivocado.");
                }
            } else if (doc.sello === "CUALQUIERA" && !doc.estado.sello) {
                marcar(false, nombre + " quedó sin respuesta.");
            }
        }

        const descifrados = this.documentos.filter((d) => d.tipo === "cifrado" && d.estado.descifrado).length;
        for (let i = 0; i < descifrados; i++) {
            marcar(true, "Descifraste un mensaje enemigo.");
        }

        const r = this.llamada.resultado;
        if (r === "correcta") {
            marcar(true, "Le diste al coronel la cifra correcta.");
        } else if (r === "incorrecta") {
            marcar(false, "Le diste al coronel una cifra errónea (" + this.llamada.dada + "; era " + this.llamada.correcta + ").");
        } else if (r === "ignorada" || r === "colgada") {
            marcar(false, "El coronel llamó y no le respondiste.");
        }

        const consecuencias = [];
        const lugar = this.dia.lugar1;
        const o = this.mundo.orden;
        if (o === "cumplida") {
            consecuencias.push("La 2.ª Compañía llegó al " + lugar + ".");
        } else if (o === "sinCombustible") {
            consecuencias.push("La 2.ª Compañía no se movió: no tenía combustible.");
        } else if (o === "invalida") {
            consecuencias.push("La 2.ª Compañía rechazó una orden sin sello o sin firma.");
        } else if (o === "perdida") {
            consecuencias.push("El mensajero con la orden nunca llegó. Nadie lo sabe aún.");
        } else if (!o) {
            const orden = this.documentos.find((d) => d.tipo === "orden");
            if (orden && orden.estado.despacho) {
                consecuencias.push("La orden sigue en camino. Se sabrá mañana.");
            }
        }
        if (this.mundo.interceptada) {
            consecuencias.push("El enemigo escuchó tu orden por teletipo y movió la columna.");
        }
        if (this.mundo.respuestaPerdida) {
            consecuencias.push("La respuesta de la 2.ª Compañía se perdió por el camino.");
        }
        if (!this.enemigoVisto) {
            consecuencias.push("El mapa nunca mostró la columna enemiga: ningún reporte llegó a G2.");
        }
        if (this.dia.lineaCortada && !this.mundo.sabotajeFrustrado) {
            consecuencias.push("La línea estuvo cortada de " + textoHora(this.dia.lineaCortada.inicio) + " a " + textoHora(this.dia.lineaCortada.fin) + ".");
        }
        if (this.mundo.sabotajeFrustrado) {
            consecuencias.push("Descifraste el aviso de sabotaje: la línea nunca se cortó.");
        }
        if (this.mundo.destinoConocido) {
            consecuencias.push("Supiste antes que nadie hacia dónde iba la columna enemiga.");
        }
        if (this.mundo.gasolinaEnemiga) {
            consecuencias.push("Sabes que al enemigo le falta gasolina.");
        }
        if (this.mundo.combustible === true) {
            consecuencias.push("Entregaste " + this.dia.bidones + " bidones; quedan " + (this.dia.reserva - this.dia.bidones) + " en reserva.");
        }

        return {
            lineas: lineas,
            bien: bien,
            total: total,
            consecuencias: consecuencias,
            clima: CLIMAS[this.dia.clima].nombre,
            tutorial: this.tutorial.activo
        };
    }
}
