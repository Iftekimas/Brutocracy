const MINUTOS_POR_SEGUNDO = new URLSearchParams(location.search).has("rapido") ? 14 : 1.6;
const ACELERACION_SIN_PENDIENTES = 4;
const HORA_INICIO = 360;
const HORA_FIN = 1200;

const LETRA = { fontFamily: "Tiny5", fontSize: "8px", color: "#1A1614" };
const LETRA_TITULO = { fontFamily: "Silkscreen", fontSize: "8px", color: "#1A1614" };

const ZONA_RANURA = new Phaser.Geom.Rectangle(4, 6, 60, 40);
const ZONA_TELETIPO = new Phaser.Geom.Rectangle(392, 120, 50, 62);
const ZONA_PALOMAS = new Phaser.Geom.Rectangle(418, 68, 55, 48);
const ZONA_CAJA = new Phaser.Geom.Rectangle(436, 214, 43, 48);
const MOTIVOS_BIGOT = {
    nombre: "el destinatario no está en la lista",
    copia: "el número de copia no coincide",
    sello: "el sello no es el vigente"
};
const MINUTOS_URGENCIA = { FLASH: 40, INMEDIATO: 90 };

class Escritorio extends Phaser.Scene {
    constructor() {
        super("Escritorio");
    }

    init(datos) {
        this.inicio = copiar(datos && datos.partida ? datos.partida : nuevaPartida());
    }

    create() {
        this.partida = copiar(this.inicio);
        guardarPartida(this.inicio);
        this.dia = generarDia(this.partida);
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
        this.enemigoVistoHoy = false;
        this.docAbierto = null;
        this.mundo = { combustible: null, orden: null };
        this.lineaProtegida = false;
        this.acelerado = false;
        this.palomas = this.partida.palomas === undefined ? 3 : this.partida.palomas;
        this.saturadoHasta = 0;
        this.alerta = null;
        this.apagon = null;
        this.linterna = null;
        this.pararSirena = null;
        this.grieta = null;
        this.relojMusica = 0;

        this.add.image(0, 0, "pared").setOrigin(0);
        this.add.image(0, 120, "escritorio").setOrigin(0);
        this.crearLados();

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
        this.mostrarTitulo("DÍA " + this.dia.numero, CLIMAS[this.dia.clima].nombre);
        this.iniciarAmbiente();
        Musica.tocarLista(this, "escritorio", LISTA_ESCRITORIO, 0.36);
        this.time.delayedCall(2500, () => this.tutorial.evento("inicio" + (this.dia.numero === 1 ? "" : this.dia.numero)));
    }

    iniciarAmbiente() {
        const clima = this.dia.clima;
        if (clima === "lluvia") {
            this.sonido.lluvia();
        } else if (clima === "nieve") {
            this.sonido.viento(0.05);
        } else if (clima === "niebla") {
            this.sonido.viento(0.025);
        }
        const artilleria = () => {
            this.sonido.canonazo(Math.random() < 0.15 * this.dia.numero);
            this.time.delayedCall(Phaser.Math.Between(14000, 40000) / (0.6 + this.dia.numero * 0.4), artilleria);
        };
        const maquina = () => {
            this.sonido.tecleo();
            this.time.delayedCall(Phaser.Math.Between(20000, 50000), maquina);
        };
        this.time.delayedCall(Phaser.Math.Between(6000, 15000), artilleria);
        this.time.delayedCall(Phaser.Math.Between(8000, 20000), maquina);
        this.events.once("shutdown", () => {
            this.sonido.detenerAmbiente();
            if (this.pararSirena) {
                this.pararSirena();
                this.pararSirena = null;
            }
        });
    }

    crearLados() {
        ponerLados(this);
        this.add.rectangle(480, 116, MARGEN_MAXIMO, 4, 0x4a3a2c).setOrigin(0);

        const calendario = [
            this.add.rectangle(0, 0, 28, 34, 0xf4eed8).setStrokeStyle(1, 0x6b5440),
            this.add.rectangle(0, -12, 28, 10, 0xc23b22),
            this.add.text(0, -16, "DÍA", LETRA).setOrigin(0.5, 0).setColor("#F4EED8"),
            this.add.text(0, -4, String(this.dia.numero), LETRA_TITULO).setOrigin(0.5, 0).setScale(2),
            this.add.image(0, -18, "chincheta_blanca")
        ];
        this.calendario = this.add.container(0, 36, calendario);

        const chuleta = [this.add.image(0, 2, "chincheta_roja")];
        const filas = [];
        const datos = [["G1", 0xc23b22], ["G2", 0xd9a441], ["G3", 0x6b7585], ["G4", 0x8a9a5b]];
        let y = 14;
        for (const [clave, color] of datos) {
            filas.push(this.add.rectangle(-21, y, 15, 8, color).setOrigin(0));
            filas.push(this.add.text(-19, y, clave, LETRA));
            filas.push(this.add.text(-21, y + 9, BANDEJAS[clave], LETRA));
            y += 19;
        }
        const fondo = this.add.rectangle(0, 0, 48, y + 2, 0xe8d9a0).setOrigin(0.5, 0).setStrokeStyle(1, 0x8c7a5b);
        const titulo = this.add.text(0, 5, "CHULETA", LETRA).setOrigin(0.5, 0).setColor("#6B5440");
        this.chuleta = this.add.container(0, 8, [fondo, ...chuleta, titulo, ...filas]);

        this.notaCensura = null;
        if (this.dia.numero >= 2) {
            const lineas = ["CENSURA", "Tachar:", "· lugares", "· cifras", "· planes"];
            const partes = [this.add.rectangle(0, 0, 48, 58, 0xf4eed8).setOrigin(0.5, 0).setStrokeStyle(1, 0x8c7a5b), this.add.image(0, 2, "chincheta_azul")];
            lineas.forEach((texto, i) => {
                partes.push(this.add.text(-21, 6 + i * 10, texto, LETRA).setColor(i === 0 ? "#8B1E1E" : "#1A1614"));
            });
            this.notaCensura = this.add.container(0, 128, partes);
        }

        seguirPantalla(this, (margen) => this.colocarLados(margen));
        botonPantallaCompleta(this);
        botonSonido(this);
        botonPausa(this, true);
    }

    colocarLados(margen) {
        this.calendario.setPosition(Math.round(-margen / 2), 36).setVisible(margen >= 30);
        this.chuleta.setPosition(Math.round(480 + margen / 2), esTactil(this) ? 32 : 22).setVisible(margen >= 50);
        if (this.notaCensura) {
            this.notaCensura.setPosition(Math.round(480 + margen / 2), 128).setVisible(margen >= 50);
        }
        for (const doc of this.documentos) {
            if (doc.sprite && doc.sprite.active && !doc.estado.archivado && !doc.estado.despacho) {
                doc.sprite.x = Phaser.Math.Clamp(doc.sprite.x, 10 - margen, 470 + margen);
                this.moverMarcas(doc);
            }
        }
    }

    crearPared() {
        this.add.image(14, 16, "ranura_correo").setOrigin(0);
        this.emblema = this.add.image(84, 18, "emblema").setOrigin(0.5, 0.08);
        this.add.image(122, 22, "cartel_clima").setOrigin(0);
        this.add.image(140, 38, CLIMAS[this.dia.clima].icono).setBlendMode(Phaser.BlendModes.ADD);
        this.add.image(312, 16, "reloj").setOrigin(0);
        this.tablero = this.add.image(360, 16, "tablero_luces").setOrigin(0);
        this.add.rectangle(412, 116, 68, 4, 0x4a3a2c).setOrigin(0);
        this.jaula = this.add.image(418, 68, "jaula_palomas").setOrigin(0);
        this.etiquetaPalomas = null;
        if (this.dia.numero >= 3) {
            this.add.rectangle(452, 70, 20, 10, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440).setDepth(4);
            this.etiquetaPalomas = this.add.text(462, 71, "", LETRA).setOrigin(0.5, 0).setDepth(5);
            this.escribirPalomas();
        }
    }

    escribirPalomas() {
        if (this.etiquetaPalomas) {
            this.etiquetaPalomas.setText("x" + this.palomas).setColor(this.palomas > 0 ? "#1A1614" : "#C23B22");
            this.jaula.setTexture(this.palomas > 0 ? "jaula_palomas" : "jaula_vacia");
        }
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
        grupo.destino = { x: x, y: y };
        ficha.setTint(COLORES_EDAD[this.sectorHora()]);
        return grupo;
    }

    acomodarFichas(animar) {
        const lugares = {};
        for (const grupo of this.fichas) {
            if (!grupo.visible) {
                continue;
            }
            const clave = grupo.destino.x + "," + grupo.destino.y;
            if (!lugares[clave]) {
                lugares[clave] = [];
            }
            lugares[clave].push(grupo);
        }
        for (const clave in lugares) {
            const lista = lugares[clave];
            lista.forEach((grupo, i) => {
                const x = grupo.destino.x;
                const y = Math.round(grupo.destino.y + (i - (lista.length - 1) / 2) * 13);
                if (grupo.x === x && grupo.y === y) {
                    return;
                }
                this.tweens.killTweensOf(grupo);
                if (animar) {
                    this.tweens.add({ targets: grupo, x: x, y: y, duration: 600, ease: "Cubic.InOut" });
                } else {
                    grupo.setPosition(x, y);
                }
            });
        }
    }

    crearMapa() {
        this.ficha3 = this.crearFicha(238, 88, "ficha_infanteria", "chincheta_azul", "3ª");
        this.ficha2 = this.crearFicha(198, 86, "ficha_infanteria", "chincheta_azul", "2ª");
        this.fichaEnemigo = this.crearFicha(0, 0, "ficha_blindados", "chincheta_roja", "");
        this.fichaEnemigo.setVisible(false);
        this.fichaPrevista = this.crearFicha(0, 0, "ficha_blindados", "chincheta_amarilla", "?");
        this.fichaPrevista.setAlpha(0.6).setVisible(false);
        this.fichas = [this.ficha3, this.ficha2, this.fichaEnemigo, this.fichaPrevista];

        const mapa = this.partida.mapa;
        if (mapa) {
            for (const nombre of ["ficha3", "ficha2", "fichaEnemigo"]) {
                const dato = mapa[nombre];
                const grupo = this[nombre];
                grupo.destino = { x: dato.x, y: dato.y };
                grupo.setPosition(dato.x, dato.y).setVisible(dato.visible);
                grupo.texto.setText(dato.etiqueta);
                grupo.viejo = true;
                grupo.horaDato = this.minutos - 999;
                grupo.ficha.setTint(COLOR_VIEJO);
            }
            this.enemigoVisto = mapa.fichaEnemigo.visible;
            this.acomodarFichas(false);
        }
    }

    guardarMapa() {
        const mapa = {};
        for (const nombre of ["ficha3", "ficha2", "fichaEnemigo"]) {
            const grupo = this[nombre];
            mapa[nombre] = { x: grupo.destino.x, y: grupo.destino.y, etiqueta: grupo.texto.text, visible: grupo.visible };
        }
        return mapa;
    }

    crearMesa() {
        const libro = this.add.image(8, 220, "libro_claves").setOrigin(0).setInteractive({ useHandCursor: true });
        libro.on("pointerup", () => this.abrirLibro());
        const disco = this.add.image(42, 230, "disco_cifrado").setOrigin(0).setInteractive({ useHandCursor: true });
        disco.on("pointerup", () => this.mostrarNota("Abre un mensaje interceptado para usar el disco", 6, 214));
        this.lampara = this.add.image(102, 122, "lampara").setOrigin(0).setDepth(50);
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
        this.luzLampara = luz;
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
        if (this.dia.noticia) {
            this.programar(h.noticia, () => this.llegaPorRanura(f.noticia(), true));
        }
        this.programar(h.reporte1, () => this.llegaPorTeletipo(f.reporte(1)));
        if (this.dia.carta) {
            this.programar(h.carta, () => this.llegaPorRanura(f.carta(), false));
        }
        for (const c of this.dia.cartas) {
            this.programar(c.hora, () => this.llegaPorRanura(f.cartaCensura(c), false));
        }
        if (this.dia.emboscada) {
            this.programar(this.dia.emboscada.hora, () => this.llegaPorTeletipo(f.emboscada()));
        }
        for (const q of this.dia.quejas || []) {
            this.programar(q.hora, () => this.llegaPorRanura(f.queja(q), true));
        }
        if (this.dia.ordenRutina) {
            this.programar(this.dia.ordenRutina.hora, () => this.llegaPorRanura(f.ordenRutina(), false));
        }
        if (this.dia.bigot) {
            this.programar(361, () => this.llegaPorRanura(f.listaBigot(), false));
            for (const c of this.dia.carpetas) {
                this.programar(c.hora, () => this.llegaPorRanura(f.carpeta(c), true));
            }
        }
        if (this.dia.investigacion) {
            this.programar(this.dia.investigacion.hora, () => this.investigacion());
        }
        if (this.dia.bombardeo) {
            this.programar(this.dia.bombardeo.hora, () => this.bombardeo());
        }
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
        if (this.alerta) {
            this.avanzarAlerta(delta);
        }
        if (this.apagon) {
            this.dibujarApagon();
        }
        this.relojMusica += delta;
        if (this.relojMusica > 1000) {
            this.relojMusica = 0;
            Musica.tension(this.nivelTension());
        }
        this.acelerado = !this.alerta && !this.hayPendientes();
        if (this.acelerado && this.minutos > 420) {
            this.tutorial.evento("rapido");
        }
        const factor = this.acelerado ? ACELERACION_SIN_PENDIENTES : 1;
        this.minutos += (delta / 1000) * MINUTOS_POR_SEGUNDO * factor;
        this.dibujarReloj();

        while (this.agenda.length > 0 && this.agenda[0].hora <= this.minutos) {
            this.agenda.shift().accion();
        }

        this.actualizarUrgencias();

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
        if (!doc.hora) {
            doc.hora = textoHora(this.minutos);
        }
        if (!this.documentos.includes(doc)) {
            this.documentos.push(doc);
        }
        if (doc.tanques) {
            this.ultimosTanques = doc.tanques;
        }
        const sprite = this.add.image(x, y, doc.hojaMesa || doc.hoja + "_mesa").setDepth(this.profundidad++);
        sprite.setInteractive({ draggable: true, useHandCursor: true });
        doc.sprite = sprite;
        doc.marcaSello = this.add.rectangle(0, 0, 6, 3, 0xc23b22).setVisible(false);
        doc.marcaFirma = this.add.rectangle(0, 0, 8, 1, 0x2e2620).setVisible(false);
        doc.marcaUrgencia = null;
        if (doc.precedencia) {
            if (!doc.limite) {
                doc.limite = this.minutos + MINUTOS_URGENCIA[doc.precedencia];
            }
            const color = doc.precedencia === "FLASH" ? 0xc23b22 : 0xd9a441;
            const fondo = this.add.rectangle(0, 0, 40, 9, color).setOrigin(0);
            const texto = this.add.text(2, 0, "", LETRA).setColor(doc.precedencia === "FLASH" ? "#F4EED8" : "#1A1614");
            doc.marcaUrgencia = this.add.container(0, 0, [fondo, texto]);
            doc.marcaUrgencia.fondo = fondo;
            doc.marcaUrgencia.texto = texto;
            doc.ultimoResto = null;
            this.escribirUrgencia(doc);
            if (doc.precedencia === "FLASH") {
                this.tutorial.evento("flash");
            }
        }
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

    escribirUrgencia(doc) {
        const m = doc.marcaUrgencia;
        const resto = Math.ceil(doc.limite - this.minutos);
        if (resto === doc.ultimoResto) {
            return;
        }
        doc.ultimoResto = resto;
        const nombre = doc.precedencia === "FLASH" ? "FLASH" : "INMED.";
        m.texto.setText(resto > 0 ? nombre + " " + resto + "'" : nombre + " TARDE");
        m.fondo.width = m.texto.width + 4;
        if (resto <= 0) {
            m.fondo.setFillStyle(0x4a3a2c);
            m.texto.setColor("#F4EED8");
        }
    }

    actualizarUrgencias() {
        for (const doc of this.documentos) {
            if (!doc.marcaUrgencia || !doc.marcaUrgencia.active) {
                continue;
            }
            this.escribirUrgencia(doc);
            const resto = doc.limite - this.minutos;
            doc.marcaUrgencia.setAlpha(resto > 0 && resto < 10 && Math.floor(this.time.now / 300) % 2 === 0 ? 0.35 : 1);
        }
    }

    moverMarcas(doc) {
        const s = doc.sprite;
        doc.marcaSello.setPosition(Math.round(s.x + s.width / 2 - 6), Math.round(s.y - s.height / 2 + 5)).setDepth(s.depth + 0.5);
        doc.marcaFirma.setPosition(Math.round(s.x - s.width / 2 + 8), Math.round(s.y + s.height / 2 - 5)).setDepth(s.depth + 0.5);
        if (doc.marcaUrgencia) {
            doc.marcaUrgencia.setPosition(Math.round(s.x - s.width / 2), Math.round(s.y - s.height / 2 - 8)).setDepth(s.depth + 0.6);
        }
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
            if (this.dia.numero >= 3) {
                this.tutorial.evento("palomas");
            }
        }
        if (doc.censura) {
            this.tutorial.evento("censura");
        }
        if (doc.tipo === "carpeta") {
            this.tutorial.evento("bigot");
        }
        if (doc.tipo === "orden" && this.dia.numero >= 5 && !doc.estado.firmaComisario) {
            this.tutorial.evento("firmaVogt");
        }
    }

    llegaPorTeletipo(doc) {
        if (doc.precedencia !== "FLASH" && this.minutos < this.saturadoHasta) {
            this.programar(this.saturadoHasta, () => this.llegaPorTeletipo(doc));
            return;
        }
        if (this.lineaCortada || this.teletipoOcupado) {
            if (doc.precedencia === "FLASH") {
                this.colaTeletipo.unshift(doc);
            } else {
                this.colaTeletipo.push(doc);
            }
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
            if (doc.slidex) {
                this.tutorial.evento("slidex");
            }
            if (!this.lineaCortada && this.colaTeletipo.length > 0) {
                this.llegaPorTeletipo(this.colaTeletipo.shift());
            }
        });
    }

    mostrarMensajero(imagen, texto) {
        const retrato = this.add.image(-this.margen - 40, 66, imagen || "retrato_mensajero").setDepth(900);
        const nube = this.globo(48, 26, texto || "¡Del frente!");
        nube.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: retrato, x: 32, duration: 300, ease: "Cubic.Out" });
        this.tweens.add({ targets: nube, alpha: 1, delay: 250, duration: 150 });
        this.time.delayedCall(1700, () => {
            this.tweens.add({
                targets: [retrato, ...nube],
                x: "-=" + (80 + this.margen),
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
        partes[0].setDepth(4950);
        partes[1].setDepth(4951);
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
        if (ZONA_CAJA.contains(s.x, s.y)) {
            if (doc.tipo === "carpeta") {
                this.guardarEnCaja(doc);
            } else {
                this.aviso("La caja fuerte es solo para secretos", 330, 200);
                this.devolver(doc);
            }
            return;
        }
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
        if (ZONA_PALOMAS.contains(s.x, s.y)) {
            if (!doc.despachable) {
                this.aviso("Las palomas solo llevan órdenes", 380, 60);
                this.devolver(doc);
            } else if (this.dia.numero < 3) {
                this.aviso("Aún no hay palomas asignadas", 380, 60);
                this.devolver(doc);
            } else if (this.palomas <= 0) {
                this.aviso("No quedan palomas", 400, 60);
                this.devolver(doc);
            } else if (!this.tutorial.revisar(doc, "paloma")) {
                this.devolver(doc);
            } else {
                this.despachar(doc, "paloma");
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
        s.x = Phaser.Math.Clamp(s.x, 10 - this.margen, 470 + this.margen);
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
        if (doc.marcaUrgencia) {
            doc.marcaUrgencia.destroy();
        }
    }

    guardarEnCaja(doc) {
        doc.estado.archivado = "CAJA";
        doc.estado.minutoFin = this.minutos;
        this.quitarDeMesa(doc, 457, 238);
        this.sonido.cerrojo();
        this.aviso("Guardado en la caja fuerte", 360, 200);
    }

    investigacion() {
        this.mundo.investigacion = true;
        this.mostrarMensajero("retrato_comisario", "Investigación");
        this.minutos += 30;
        this.aviso("El comisario revisa tu mesa: -30 min", 120, 112);
    }

    nivelTension() {
        if (this.alerta) {
            return 1;
        }
        let nivel = this.llamada.sonando ? 0.5 : 0;
        for (const doc of this.documentos) {
            if (doc.precedencia === "FLASH" && doc.sprite && doc.sprite.active && !doc.estado.archivado && !doc.estado.despacho) {
                nivel = Math.max(nivel, 0.8);
            }
        }
        const o = this.dia.orden;
        if (o.limite && !this.mundo.orden && this.minutos > o.limite - 60) {
            const orden = this.documentos.find((d) => d.tipo === "orden");
            if (!orden || !orden.estado.despacho) {
                nivel = 1;
            }
        }
        return nivel;
    }

    bombardeo() {
        if (this.alerta || this.mundo.bombardeo) {
            return;
        }
        this.mundo.bombardeo = true;
        if (this.vista) {
            this.cerrarDocumento();
        }
        this.pararSirena = this.sonido.sirenaAerea();
        Musica.tension(1);
        const oscuridad = this.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0x05070c).setOrigin(0).setDepth(2400).setAlpha(0);
        this.tweens.add({ targets: oscuridad, alpha: 0.2, duration: 1500 });
        const fondo = this.add.rectangle(262, 104, 216, 32, 0x1a1614, 0.92).setStrokeStyle(1, 0xc23b22).setDepth(4000);
        const titulo = this.add.text(262, 96, "¡ALERTA AÉREA!", LETRA_TITULO).setOrigin(0.5).setScale(2).setColor("#C23B22").setDepth(4001);
        const aviso = this.add.text(262, 110, "Apaga la lámpara antes de que lleguen", LETRA).setOrigin(0.5).setColor("#F2D27A").setDepth(4001);
        const barra = this.add.rectangle(156, 118, 212, 2, 0xc23b22).setOrigin(0, 0.5).setDepth(4001);
        this.tweens.add({ targets: titulo, alpha: 0.35, duration: 380, yoyo: true, repeat: -1 });
        const marco = this.add.rectangle(100, 120, 44, 44).setOrigin(0).setStrokeStyle(1, 0xf2d27a).setDepth(2601);
        this.tweens.add({ targets: marco, alpha: 0.15, duration: 300, yoyo: true, repeat: -1 });
        const zona = this.add.zone(100, 120, 44, 44).setOrigin(0).setDepth(2602).setInteractive({ useHandCursor: true });
        zona.on("pointerup", () => this.apagarLuzMesa());
        this.alerta = {
            fase: "aviso",
            total: 9000,
            restante: 9000,
            apagada: false,
            revuelto: false,
            quemados: [],
            oscuridad: oscuridad,
            fondo: fondo,
            titulo: titulo,
            aviso: aviso,
            barra: barra,
            marco: marco,
            zona: zona
        };
        this.tutorial.evento("alerta");
    }

    avanzarAlerta(delta) {
        const a = this.alerta;
        if (a.fase !== "aviso") {
            return;
        }
        a.restante -= delta;
        a.barra.width = 212 * Math.max(0, a.restante) / a.total;
        if (a.restante <= 0) {
            this.empezarImpactos();
        }
    }

    apagarLuzMesa() {
        const a = this.alerta;
        if (!a || a.apagada || a.fase !== "aviso") {
            return;
        }
        a.apagada = true;
        this.sonido.clic();
        this.sonido.tono(70, 0.08, "square", 0.08);
        this.lampara.setTint(0x4a4a4a);
        this.luzLampara.setVisible(false);
        this.tweens.add({ targets: a.oscuridad, alpha: 0.62, duration: 200 });
        a.aviso.setText("Luz apagada. ¡Todos al refugio!");
        a.marco.destroy();
        a.zona.destroy();
        a.restante = Math.min(a.restante, 2500);
    }

    empezarImpactos() {
        const a = this.alerta;
        a.fase = "impactos";
        if (a.marco.active) {
            a.marco.destroy();
        }
        if (a.zona.active) {
            a.zona.destroy();
        }
        if (!a.apagada) {
            a.aviso.setText("¡La luz delata el cuartel!");
        }
        this.tweens.add({ targets: [a.fondo, a.titulo, a.aviso, a.barra], alpha: 0, delay: 1400, duration: 500 });
        if (this.pararSirena) {
            this.pararSirena();
            this.pararSirena = null;
        }
        Musica.callar(true, 1500);
        const ligero = !!this.dia.bombardeo.ligero;
        const cantidad = ligero ? (a.apagada ? 2 : 4) : (a.apagada ? 4 : 7);
        const probabilidadCerca = a.apagada ? 0.2 : 0.75;
        let momento = 700;
        let ultimo = 0;
        for (let i = 0; i < cantidad; i++) {
            const cerca = (i === 1 && !a.apagada) || Math.random() < probabilidadCerca;
            this.time.delayedCall(momento, () => this.sonido.bomba(cerca));
            this.time.delayedCall(momento + 2000, () => this.impacto(cerca));
            ultimo = momento + 2000;
            momento += Phaser.Math.Between(900, 1700);
        }
        this.time.delayedCall(ultimo + 2800, () => this.finBombardeo());
    }

    impacto(cerca) {
        const a = this.alerta;
        this.cameras.main.shake(cerca ? 650 : 350, cerca ? 0.02 : 0.006);
        this.destello(cerca ? 0.6 : 0.16);
        this.polvo(cerca ? 30 : 8);
        if (!cerca) {
            return;
        }
        if (!this.grieta) {
            this.crearGrieta();
        }
        const avisado = this.mundo.bombardeoAvisado === true;
        if (!avisado && !a.revuelto) {
            a.revuelto = true;
            this.revolverMesa();
        } else if (!avisado && !a.apagada && a.quemados.length < 2) {
            this.quemarPapel();
        }
    }

    destello(fuerza) {
        const luz = this.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0xfff2d0, fuerza).setOrigin(0).setDepth(2500);
        this.tweens.add({ targets: luz, alpha: 0, duration: 260, ease: "Quad.Out", onComplete: () => luz.destroy() });
    }

    polvo(cantidad) {
        const colores = [0xc2b280, 0x8c7a5b, 0xe8dcb5];
        for (let i = 0; i < cantidad; i++) {
            const x = Phaser.Math.Between(-this.margen, 480 + this.margen);
            const mota = this.add.rectangle(x, Phaser.Math.Between(-4, 24), Phaser.Math.Between(1, 2), 1, colores[i % 3], 0.9).setDepth(2450);
            this.tweens.add({
                targets: mota,
                y: "+=" + Phaser.Math.Between(60, 220),
                x: "+=" + Phaser.Math.Between(-10, 10),
                alpha: 0,
                duration: Phaser.Math.Between(1200, 2800),
                ease: "Quad.In",
                onComplete: () => mota.destroy()
            });
        }
    }

    crearGrieta() {
        const g = this.add.graphics().setDepth(3);
        const puntos = [[172, 0]];
        let x = 172;
        for (let y = 9; y <= 104; y += Phaser.Math.Between(7, 12)) {
            x = Phaser.Math.Clamp(x + Phaser.Math.Between(-4, 4), 162, 178);
            puntos.push([x, y]);
        }
        const trazar = (lista, color, dx) => {
            g.lineStyle(1, color, 1);
            g.beginPath();
            g.moveTo(lista[0][0] + dx, lista[0][1]);
            for (const p of lista.slice(1)) {
                g.lineTo(p[0] + dx, p[1]);
            }
            g.strokePath();
        };
        trazar(puntos, 0x6b5440, 1);
        trazar(puntos, 0x120e0c, 0);
        for (const i of [2, 5]) {
            if (puntos[i]) {
                const rama = [puntos[i], [puntos[i][0] + Phaser.Math.Between(-7, 7), puntos[i][1] + 6], [puntos[i][0] + Phaser.Math.Between(-9, 9), puntos[i][1] + 13]];
                rama[1][0] = Phaser.Math.Clamp(rama[1][0], 160, 179);
                rama[2][0] = Phaser.Math.Clamp(rama[2][0], 160, 179);
                trazar(rama, 0x120e0c, 0);
            }
        }
        this.grieta = g;
        this.tweens.add({ targets: this.emblema, angle: Phaser.Math.RND.pick([-8, 7]), duration: 700, ease: "Bounce.Out" });
    }

    revolverMesa() {
        for (const doc of this.documentos) {
            if (doc.sprite && doc.sprite.active && !doc.estado.archivado && !doc.estado.despacho) {
                this.tweens.add({
                    targets: doc.sprite,
                    x: Phaser.Math.Between(20 - this.margen, 460 + this.margen),
                    y: Phaser.Math.Between(140, 255),
                    duration: 500,
                    ease: "Cubic.Out",
                    onUpdate: () => this.moverMarcas(doc)
                });
            }
        }
    }

    quemarPapel() {
        const candidatos = this.documentos.filter((d) => d.sprite && d.sprite.active && !d.estado.archivado && !d.estado.despacho && d.puntua && !d.despachable && d.tipo !== "carpeta");
        if (candidatos.length === 0) {
            return;
        }
        const doc = Phaser.Utils.Array.GetRandom(candidatos);
        const s = doc.sprite;
        doc.estado.quemado = true;
        doc.estado.archivado = "QUEMADO";
        doc.estado.minutoFin = this.minutos;
        this.alerta.quemados.push(doc.nombre);
        s.disableInteractive();
        const caja = s.getBounds();
        s.setTint(0xd9a441);
        this.time.delayedCall(350, () => s.active && s.setTint(0x8a4a20));
        this.time.delayedCall(750, () => s.active && s.setTint(0x3a2a20));
        for (let i = 0; i < 22; i++) {
            this.time.delayedCall(i * 55, () => {
                const fuego = i % 3 === 2;
                const x = Phaser.Math.Between(Math.round(caja.left), Math.round(caja.right));
                const y = Phaser.Math.Between(Math.round(caja.top + 4), Math.round(caja.bottom));
                const llama = this.add.rectangle(x, y, fuego ? 2 : 1, fuego ? 3 : 2, fuego ? 0x5a5048 : Phaser.Math.RND.pick([0xd9a441, 0xc23b22, 0xf2d27a]), 0.95).setDepth(2460);
                this.tweens.add({ targets: llama, y: "-=" + Phaser.Math.Between(10, 30), alpha: 0, duration: fuego ? 1400 : 600, onComplete: () => llama.destroy() });
            });
        }
        this.time.delayedCall(1100, () => this.quitarDeMesa(doc, caja.centerX, caja.centerY - 6));
        this.aviso("¡Se quema: " + doc.nombre + "!", Phaser.Math.Clamp(caja.centerX - 40, 20, 380), Math.max(120, caja.top - 14));
    }

    cortarLuz(minutos) {
        if (!this.textures.exists("linterna")) {
            const tamano = 128;
            const textura = this.textures.createCanvas("linterna", tamano, tamano);
            const ctx = textura.getContext();
            const gradiente = ctx.createRadialGradient(tamano / 2, tamano / 2, 0, tamano / 2, tamano / 2, tamano / 2);
            gradiente.addColorStop(0, "rgba(255, 255, 255, 1)");
            gradiente.addColorStop(0.45, "rgba(255, 255, 255, 0.95)");
            gradiente.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = gradiente;
            ctx.fillRect(0, 0, tamano, tamano);
            textura.refresh();
        }
        const capa = this.add.renderTexture(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270).setOrigin(0).setDepth(4900);
        const tactil = esTactil(this);
        this.apagon = { capa: capa, x: 240, y: 190, tactil: tactil, escala: tactil ? 1.25 : 1 };
        this.mundo.minutosApagon = minutos;
        const mover = (puntero) => {
            if (!this.apagon) {
                return;
            }
            this.apagon.x = puntero.worldX;
            this.apagon.y = puntero.worldY - (this.apagon.tactil ? 28 : 0);
        };
        this.input.on("pointermove", mover);
        this.input.on("pointerdown", mover);
        this.apagon.mover = mover;
        this.dibujarApagon();
        this.lampara.setTint(0x4a4a4a);
        this.luzLampara.setVisible(false);
        this.aviso("Se fue la luz", 200, 120);
        this.programar(this.minutos + minutos, () => this.volverLuz());
    }

    dibujarApagon() {
        const a = this.apagon;
        if (!this.linterna) {
            this.linterna = this.make.image({ key: "linterna", add: false }).setOrigin(0.5);
        }
        this.linterna.setScale(a.escala * (0.97 + Math.random() * 0.03));
        a.capa.clear();
        a.capa.fill(0x05070c, 0.94);
        a.capa.erase(this.linterna, a.x + MARGEN_MAXIMO, a.y);
    }

    volverLuz() {
        const a = this.apagon;
        if (!a) {
            return;
        }
        this.input.off("pointermove", a.mover);
        this.input.off("pointerdown", a.mover);
        this.tweens.add({ targets: a.capa, alpha: 0, duration: 400, onComplete: () => a.capa.destroy() });
        this.apagon = null;
        this.lampara.clearTint();
        this.luzLampara.setVisible(true);
        this.sonido.clic();
        this.sonido.tono(120, 0.4, "sawtooth", 0.02);
        this.aviso("Volvió la luz", 200, 120);
    }

    finBombardeo() {
        const a = this.alerta;
        const b = this.dia.bombardeo;
        const avisado = this.mundo.bombardeoAvisado === true;
        let bajas = a.apagada ? Phaser.Math.Between(1, 3) : Phaser.Math.Between(5, 10);
        if (b.ligero) {
            bajas = Math.ceil(bajas / 2);
        }
        this.mundo.bajasBombardeo = (this.mundo.bajasBombardeo || 0) + bajas;
        this.mundo.lamparaApagada = a.apagada;
        this.mundo.quemados = a.quemados;
        this.mundo.mesaRevuelta = a.revuelto;

        let linea = false;
        if (!b.ligero && !(a.apagada && avisado) && !this.lineaCortada && !this.lineaProtegida) {
            linea = true;
            const duracion = Phaser.Math.Between(90, 120);
            this.mundo.lineaBombardeo = duracion;
            this.cortarLinea();
            this.programar(this.minutos + duracion, () => this.restaurarLinea());
        }
        if (!a.apagada && this.palomas > 0 && Math.random() < 0.5) {
            this.palomas--;
            this.escribirPalomas();
            this.mundo.palomaBombardeo = true;
            this.aviso("Murió una paloma", 400, 112);
        }

        const refugio = a.apagada ? 20 : 40;
        this.minutos += refugio;
        this.aviso("Refugio: -" + refugio + " min", 262, 96);
        for (const o of [a.fondo, a.titulo, a.aviso, a.barra]) {
            o.destroy();
        }
        this.tweens.add({ targets: a.oscuridad, alpha: 0, duration: 1500, onComplete: () => a.oscuridad.destroy() });
        let apagon = a.apagada ? Phaser.Math.Between(45, 60) : Phaser.Math.Between(75, 100);
        if (b.ligero) {
            apagon = Phaser.Math.Between(30, 45);
        }
        this.cortarLuz(apagon);
        this.alerta = null;
        Musica.callar(false, 3000);
        Musica.tension(0);

        const datos = { hora: textoHora(b.hora), bajas: bajas, apagada: a.apagada, quemados: a.quemados, linea: linea };
        this.programar(this.minutos + 10, () => this.llegaPorRanura(this.fabrica.parteDanos(datos), true));
        this.time.delayedCall(1500, () => {
            this.tutorial.evento("bombardeo");
            this.tutorial.mostrarSiguiente();
        });
    }

    pedirFirmaVogt(doc) {
        if (doc.estado.sello !== "APROBADO" || !doc.estado.firmado) {
            this.aviso("Vogt: primero séllela y fírmela usted", 200, 196);
            return;
        }
        this.cerrarDocumento();
        doc.estado.firmaComisario = "pendiente";
        this.quitarDeMesa(doc, 34, 24);
        this.mostrarMensajero("retrato_comisario", "Ya la firmaré");
        this.programar(this.minutos + Phaser.Math.Between(20, 40), () => {
            doc.estado.firmaComisario = true;
            this.llegaPorRanura(doc, false);
            this.aviso("Vogt devolvió la orden firmada", 14, 44);
        });
    }

    archivar(doc, bandeja) {
        doc.estado.archivado = bandeja.clave;
        doc.estado.minutoFin = this.minutos;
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
        doc.estado.minutoFin = this.minutos;
        if (via === "mensajero") {
            this.sonido.papel();
            this.quitarDeMesa(doc, 34, 24);
            this.aviso("Sale con el mensajero", 14, 44);
        } else if (via === "paloma") {
            this.palomas--;
            this.escribirPalomas();
            this.quitarDeMesa(doc, 445, 92);
            this.soltarPaloma();
            this.aviso("Sale la paloma", 400, 60);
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

    soltarPaloma() {
        const paloma = this.add.sprite(445, 88, "paloma_1").setDepth(950).play("aletear");
        this.sonido.aleteo();
        this.tweens.add({
            targets: paloma,
            x: 480 + this.margen + 20,
            y: -16,
            duration: 1800,
            ease: "Sine.In",
            onComplete: () => paloma.destroy()
        });
    }

    llegaPorPaloma(doc) {
        const paloma = this.add.sprite(480 + this.margen + 20, -16, "paloma_1").setDepth(950).setFlipX(true).play("aletear");
        this.tweens.add({
            targets: paloma,
            x: 445,
            y: 86,
            duration: 1800,
            ease: "Sine.Out",
            onComplete: () => {
                paloma.destroy();
                this.sonido.aleteo();
                this.aviso("Llegó una paloma", 400, 60);
                const sprite = this.ponerEnMesa(doc, 445, 100);
                this.tweens.add({
                    targets: sprite,
                    x: Phaser.Math.Between(300, 340),
                    y: Phaser.Math.Between(150, 200),
                    duration: 500,
                    ease: "Back.Out",
                    onUpdate: () => this.moverMarcas(doc)
                });
            }
        });
    }

    revisarFlash(doc, via) {
        if (!doc.estado.flash) {
            return false;
        }
        if (doc.precedencia !== "FLASH") {
            this.mundo.abusoFlash = true;
            if (via === "teletipo") {
                this.saturadoHasta = this.minutos + 60;
                this.aviso("Teletipo saturado de FLASH", 360, 112);
            }
        }
        return true;
    }

    enviarRutina(doc, via) {
        this.revisarFlash(doc, via);
    }

    enviarOrden(doc, via) {
        const valida = doc.estado.sello === "APROBADO" && doc.estado.firmado && (this.dia.numero < 5 || doc.estado.firmaComisario === true);
        const clima = CLIMAS[this.dia.clima];
        const flash = this.revisarFlash(doc, via);
        if (via === "mensajero") {
            const luz = this.encenderLampara(0, 0xf2d27a);
            if (Math.random() < 0.15 + clima.perdida) {
                this.mundo.orden = "perdida";
                return;
            }
            const ida = Phaser.Math.Between(90, 150) * clima.lentitud * (flash ? 0.8 : 1);
            this.programar(this.minutos + ida, () => this.ejecutarOrden(valida, false, via, luz));
        } else if (via === "paloma") {
            const luz = this.encenderLampara(0, 0xf2f2f2);
            if (Math.random() < 0.1 + clima.perdida) {
                this.mundo.orden = "perdida";
                this.mundo.palomaPerdida = true;
                return;
            }
            const vuelo = Phaser.Math.Between(40, 70) * clima.lentitud;
            this.programar(this.minutos + vuelo, () => this.ejecutarOrden(valida, false, via, luz));
        } else {
            const luz = this.encenderLampara(1, 0xf2d27a);
            const interceptada = Math.random() < 0.35;
            const transmision = flash ? Phaser.Math.Between(5, 10) : Phaser.Math.Between(15, 30);
            this.programar(this.minutos + transmision, () => this.ejecutarOrden(valida, interceptada, via, luz));
        }
    }

    ejecutarOrden(valida, interceptada, via, luz) {
        this.apagarLampara(luz);
        const lugar = this.dia.orden.lugar;
        const unidad = this.dia.orden.unidad;
        let texto;
        let cumplida = false;
        const conLimite = !!this.dia.orden.limite;
        if (!valida) {
            texto = this.dia.numero >= 5 ? "Recibimos una orden sin sello, sin firma o sin la firma del comisario. No podemos cumplirla." : "Recibimos una orden sin sello de aprobación o sin firma. No podemos cumplirla.";
            this.mundo.orden = "invalida";
        } else if (conLimite && this.minutos > this.dia.orden.limite) {
            texto = this.dia.orden.textoTarde.replace("{hora}", textoHora(this.minutos));
            this.mundo.orden = "tarde";
        } else if (conLimite) {
            texto = this.dia.orden.textoExito.replace("{hora}", textoHora(this.minutos));
            this.mundo.orden = "cumplida";
            cumplida = true;
        } else if (this.mundo.combustible !== true) {
            texto = "No podemos movernos: nunca nos llegó el combustible.";
            this.mundo.orden = "sinCombustible";
        } else {
            texto = "La " + unidad + " Compañía llegó al " + lugar + ". Posición tomada.";
            this.mundo.orden = "cumplida";
            cumplida = true;
        }

        if (cumplida && interceptada) {
            this.mundo.interceptada = true;
            const otros = Object.keys(LUGARES).filter((l) => l !== lugar);
            const nuevo = Phaser.Utils.Array.GetRandom(otros);
            this.mundo.enemigoReal = nuevo;
            this.programar(this.minutos + Phaser.Math.Between(60, 120), () => this.llegaPorTeletipo(this.fabrica.retirada(nuevo)));
        }

        const alArchivar = (doc, clave) => {
            if (clave === "G3" && cumplida) {
                this.moverFicha(unidad === "2.ª" ? this.ficha2 : this.ficha3, LUGARES[lugar], unidad.replace(".", ""));
            }
        };

        const clima = CLIMAS[this.dia.clima];
        if (via === "teletipo" && !this.lineaCortada) {
            this.programar(this.minutos + Phaser.Math.Between(20, 40), () => {
                this.llegaPorTeletipo(this.fabrica.respuesta(texto, true, alArchivar));
            });
        } else if (via === "paloma") {
            if (Math.random() < 0.1 + clima.perdida) {
                this.mundo.respuestaPerdida = true;
                return;
            }
            this.programar(this.minutos + Phaser.Math.Between(40, 70) * clima.lentitud, () => {
                this.llegaPorPaloma(this.fabrica.respuesta(texto, false, alArchivar, true));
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
        grupo.destino = { x: punto.x, y: punto.y };
        this.acomodarFichas(true);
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
        this.enemigoVistoHoy = true;
        this.moverFicha(this.fichaEnemigo, LUGARES[lugar], etiqueta);
        if (lugar === this.dia.lugar2 && this.fichaPrevista.visible) {
            this.fichaPrevista.setVisible(false);
            this.acomodarFichas(true);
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
        } else if (info.efecto === "refuerzos") {
            this.mundo.refuerzosConocidos = true;
        } else if (info.efecto === "espia") {
            this.mundo.espiaConocido = true;
        } else if (info.efecto === "bombardeo") {
            if (this.minutos < this.dia.bombardeo.hora) {
                this.mundo.bombardeoAvisado = true;
                this.aviso("Aviso de bombardeo: papeles al refugio", 120, 112);
            }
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
        this.sonido.alarma();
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
        this.llamada.timbre = this.time.addEvent({ delay: this.sonido.intervaloTimbre(), loop: true, callback: () => this.sonido.timbre() });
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
            texto: "¿Cuántos bidones de gasolina pidió la " + this.dia.orden.unidad + " Compañía?",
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
        this.sonido.callarTimbre();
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
        const fondo = this.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0x000000, 0.7).setOrigin(0).setInteractive();
        fondo.on("pointerup", () => this.cerrarDocumento());
        objetos.push(fondo);

        const escala = doc.hoja.startsWith("tira") ? 2 : 1;
        const centroY = doc.tipo === "cifrado" || doc.slidex ? 62 : 135;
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
        if (doc.sello || doc.firma || doc.censura) {
            objetos.push(this.add.rectangle(244, 50, 72, doc.firma ? 140 : 96, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        }
        if (doc.censura) {
            pistas.push("Arrastra el rotulador sobre una frase");
        }
        if (doc.tipo === "cifrado") {
            pistas.push("Pon la clave del día y pulsa PROBAR");
        }
        if (doc.slidex && !doc.estado.descifrado && !doc.estado.arruinado) {
            pistas.push("Toca en la tarjeta la casilla de cada par");
        }
        if (doc.sello) {
            pistas.push("Arrastra un sello sobre el papel");
        }
        if (doc.firma) {
            pistas.push("Firma con la pluma sobre la línea");
        }
        if (doc.tipo === "carpeta") {
            pistas.push("Compárala con la lista BIGOT");
            pistas.push("Aprobada: caja fuerte · Denegada: G2");
        } else if (doc.despachable) {
            pistas.push(this.dia.numero >= 3 ? "Despáchala: ranura, teletipo o paloma" : "Despáchalo: a la ranura o al teletipo");
        } else {
            pistas.push("Arrástralo a una bandeja para archivar");
        }
        if (doc.despachable && this.dia.numero >= 5) {
            if (doc.estado.firmaComisario === true) {
                objetos.push(this.add.text(246, 196, "Firmada por Vogt", LETRA).setColor("#5C6B3A"));
            } else {
                const boton = this.add.rectangle(244, 193, 72, 15, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x8b1e1e).setInteractive({ useHandCursor: true });
                boton.on("pointerup", () => this.pedirFirmaVogt(doc));
                objetos.push(boton, this.add.text(280, 197, "PEDIR FIRMA VOGT", LETRA).setOrigin(0.5, 0).setColor("#8B1E1E"));
            }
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
        if (doc.estado.flash) {
            this.dibujarFlash(doc, izq, arr, objetos, false);
        }
        if (doc.estado.firmaComisario === true) {
            const vb = this.add.text(izq + 88, arr + 176, "V.º B.º Com. Vogt", LETRA).setColor("#8B1E1E").setAngle(-4).setDepth(1490);
            objetos.push(vb);
        }
        if (doc.precedencia) {
            const color = doc.precedencia === "FLASH" ? 0xc23b22 : 0xd9a441;
            const encima = doc.hoja.startsWith("tira");
            const cx = encima ? izq : izq + 8;
            const cy = encima ? arr - 16 : arr + 4;
            const texto = this.add.text(cx + 3, cy + 2, doc.precedencia + " · antes de las " + textoHora(doc.limite), LETRA_TITULO).setColor(doc.precedencia === "FLASH" ? "#F4EED8" : "#1A1614").setDepth(1402);
            const fondo = this.add.rectangle(cx, cy, texto.width + 6, 12, color).setOrigin(0).setDepth(1401);
            objetos.push(fondo, texto);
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
        if (doc.slidex) {
            this.crearTarjetaSlidex(doc, objetos);
        }
        if (doc.censura) {
            this.crearRotulador(doc, objetos);
        }
    }

    abrirLibro() {
        if (this.vista) {
            return;
        }
        this.sonido.papel();
        this.docAbierto = null;
        const objetos = [];
        const fondo = this.add.rectangle(-MARGEN_MAXIMO, 0, ANCHO_MAXIMO, 270, 0x000000, 0.7).setOrigin(0).setInteractive();
        fondo.on("pointerup", () => this.cerrarDocumento());
        objetos.push(fondo);
        objetos.push(this.add.rectangle(148, 38, 184, 194, 0x8b1e1e).setOrigin(0));
        objetos.push(this.add.rectangle(154, 42, 172, 186, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        objetos.push(this.add.text(240, 50, "LIBRO DE CLAVES", LETRA_TITULO).setOrigin(0.5, 0));
        objetos.push(this.add.text(240, 62, "Semana 1 · Secreto", LETRA).setOrigin(0.5, 0).setColor("#6B5440"));
        this.partida.claves.forEach((clave, i) => {
            const y = 80 + i * 18;
            objetos.push(this.add.rectangle(164, y - 3, 152, 15, i % 2 === 0 ? 0xe8dcb5 : 0xf4eed8).setOrigin(0));
            objetos.push(this.add.text(172, y, "Día " + (i + 1), LETRA));
            objetos.push(this.add.text(308, y, "A = " + ALFABETO[clave], LETRA_TITULO).setOrigin(1, 0).setColor("#8B1E1E"));
        });
        objetos.push(this.add.text(240, 210, "Toca para cerrar", LETRA).setOrigin(0.5, 0).setColor("#8C7A5B"));
        objetos.forEach((o, i) => o.setDepth(1000 + i));
        this.vista = objetos;
    }

    escribirFrases(doc, izq, arr, objetos) {
        if (!doc.estado.tachadas) {
            doc.estado.tachadas = doc.frases.map(() => false);
        }
        this.frasesVista = [];
        let y = arr + 56;
        doc.frases.forEach((frase, i) => {
            const medida = this.add.text(0, 0, frase.texto, LETRA).setWordWrapWidth(116);
            const lineas = medida.getWrappedText();
            medida.destroy();
            const textos = [];
            for (const linea of lineas) {
                const t = this.add.text(izq + 12, y, linea, LETRA);
                objetos.push(t);
                textos.push(t);
                y += 9;
            }
            y += 3;
            this.frasesVista.push({ indice: i, textos: textos });
        });
    }

    crearRotulador(doc, objetos) {
        const zonas = this.frasesVista;
        const tachar = (zona, animar) => {
            for (const t of zona.textos) {
                const barra = this.add.rectangle(t.x - 1, t.y, t.width + 2, 8, 0x1a1614).setOrigin(0).setDepth(1190);
                objetos.push(barra);
                if (animar) {
                    barra.scaleX = 0;
                    this.tweens.add({ targets: barra, scaleX: 1, duration: 140 });
                }
            }
        };
        for (const zona of zonas) {
            if (doc.estado.tachadas[zona.indice]) {
                tachar(zona, false);
            }
        }

        const casaX = 262;
        const casaY = 124;
        const rotulador = this.add.image(casaX, casaY, "rotulador").setOrigin(0.5, 1).setDepth(1200);
        const etiqueta = this.add.text(272, casaY - 18, "TACHAR", LETRA).setDepth(1200);
        objetos.push(rotulador, etiqueta);
        rotulador.setInteractive({
            draggable: true,
            useHandCursor: true,
            hitArea: new Phaser.Geom.Rectangle(-10, -4, 26, 36),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains
        });

        const zonaEn = (x, y) => zonas.find((z) => z.textos.some((t) => x >= t.x - 2 && x <= t.x + t.width + 2 && y >= t.y - 2 && y <= t.y + 10));
        let actual = null;
        let recorrido = 0;
        let ultimoX = 0;
        rotulador.on("dragstart", () => {
            rotulador.setDepth(1700);
            actual = null;
            this.sonido.clic();
        });
        rotulador.on("drag", (puntero) => {
            const x = Math.round(puntero.worldX);
            const y = Math.round(puntero.worldY);
            rotulador.setPosition(x, y);
            const zona = zonaEn(x, y);
            if (!zona || doc.estado.tachadas[zona.indice]) {
                actual = null;
                return;
            }
            if (zona !== actual) {
                actual = zona;
                recorrido = 0;
                ultimoX = x;
                return;
            }
            recorrido += Math.abs(x - ultimoX);
            ultimoX = x;
            if (recorrido >= 14) {
                doc.estado.tachadas[zona.indice] = true;
                tachar(zona, true);
                this.sonido.ruido(0.2, 0.15, 900);
                actual = null;
            }
        });
        rotulador.on("dragend", () => {
            this.tweens.add({
                targets: rotulador,
                x: casaX,
                y: casaY,
                duration: 250,
                ease: "Cubic.Out",
                onComplete: () => rotulador.setDepth(1200)
            });
        });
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

        const filaCifra = [];
        for (let i = 0; i < 26; i++) {
            poner(this.add.text(x0 + i * celda, 110, ALFABETO[i], LETRA).setColor("#4A3A2C"));
            filaCifra.push(poner(this.add.text(x0 + i * celda, 121, "", LETRA).setColor("#8B1E1E")));
        }
        poner(this.add.rectangle(x0 - 2, 119, 26 * celda + 2, 11).setOrigin(0).setStrokeStyle(1, 0x8b1e1e, 0.6));

        const igual = poner(this.add.text(150, 137, "", LETRA_TITULO).setOrigin(0.5, 0));
        const vista = poner(this.add.text(30, 172, "", LETRA).setWordWrapWidth(240));
        const estado = poner(this.add.text(30, 198, "", LETRA));

        const e = doc.estado;
        if (e.giro === undefined) {
            e.giro = 0;
            e.fallos = 0;
        }
        const terminado = () => e.descifrado || e.arruinado;

        const actualizar = () => {
            for (let i = 0; i < 26; i++) {
                filaCifra[i].setText(ALFABETO[(i + e.giro) % 26]);
            }
            igual.setText("A = " + ALFABETO[e.giro]);
            if (e.descifrado) {
                vista.setText("Texto: " + doc.plano).setColor("#1A1614");
                estado.setText("DESCIFRADO · archívalo en G2 para usarlo").setColor("#5C6B3A");
            } else if (e.arruinado) {
                vista.setText("Texto: " + e.ultimoIntento).setColor("#8C7A5B");
                estado.setText("ARRUINADO: demasiadas claves equivocadas").setColor("#C23B22");
            } else {
                vista.setText("Texto: " + (e.ultimoIntento || "???")).setColor("#8C7A5B");
                estado.setText("Te quedan " + (3 - e.fallos) + " de 3 intentos · cada error cuesta 20 min").setColor(e.fallos > 0 ? "#C23B22" : "#6B5440");
            }
        };

        const boton = (x, y, ancho, texto, accion) => {
            const caja = poner(this.add.rectangle(x, y, ancho, 15, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440));
            poner(this.add.text(x + ancho / 2, y + 4, texto, LETRA_TITULO).setOrigin(0.5, 0));
            caja.setInteractive({ useHandCursor: true });
            caja.on("pointerup", () => {
                if (!terminado()) {
                    accion();
                    actualizar();
                }
            });
        };
        const girar = (paso) => {
            e.giro = (e.giro + paso + 26) % 26;
            this.sonido.clic();
        };
        boton(34, 134, 46, "<", () => girar(-1));
        boton(222, 134, 46, ">", () => girar(1));
        boton(116, 152, 68, "PROBAR", () => this.probarClave(doc));
        actualizar();
    }

    crearTarjetaSlidex(doc, objetos) {
        const s = this.dia.slidex;
        const e = doc.estado;
        const poner = (o) => {
            o.setDepth(1300);
            objetos.push(o);
            return o;
        };
        if (!e.respuestas) {
            e.respuestas = doc.slidex.map(() => null);
            e.fallos = 0;
            e.activa = 0;
        }
        const terminado = () => e.descifrado || e.arruinado;

        const gx = 296;
        const gy = 42;
        const ancho = 35;
        const alto = 17;
        poner(this.add.rectangle(281, 18, 194, 206, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        poner(this.add.text(284, 21, "TARJETA DE CIFRADO", LETRA_TITULO));
        poner(this.add.text(472, 22, "tiras del día " + this.dia.numero, LETRA).setOrigin(1, 0).setColor("#6B5440"));
        s.columnas.forEach((letra, c) => {
            poner(this.add.text(gx + c * ancho + ancho / 2, gy - 9, letra, LETRA_TITULO).setOrigin(0.5, 0).setColor("#8B1E1E"));
        });
        const celdas = [];
        for (let f = 0; f < SLIDEX_FILAS; f++) {
            poner(this.add.text(286, gy + f * alto + 4, s.filas[f], LETRA_TITULO).setColor("#8B1E1E"));
            for (let c = 0; c < SLIDEX_COLUMNAS; c++) {
                const palabra = SLIDEX_PALABRAS[f * SLIDEX_COLUMNAS + c];
                const caja = poner(this.add.rectangle(gx + c * ancho, gy + f * alto, ancho - 1, alto - 1, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0xc2b280));
                const texto = poner(this.add.text(gx + c * ancho + ancho / 2, gy + f * alto + alto / 2, palabra, LETRA).setOrigin(0.5).setAlign("center").setWordWrapWidth(ancho - 3).setLineSpacing(-1));
                caja.setInteractive({ useHandCursor: true });
                caja.on("pointerdown", () => caja.setFillStyle(0xf2d27a));
                caja.on("pointerout", () => caja.setFillStyle(0xf4eed8));
                caja.on("pointerup", () => {
                    caja.setFillStyle(0xf4eed8);
                    if (terminado()) {
                        return;
                    }
                    e.respuestas[e.activa] = palabra;
                    e.malas = (e.malas || []).filter((i) => i !== e.activa);
                    this.sonido.clic();
                    const libre = e.respuestas.findIndex((r, i) => r === null && i > e.activa);
                    const cualquiera = e.respuestas.findIndex((r) => r === null);
                    e.activa = libre >= 0 ? libre : cualquiera >= 0 ? cualquiera : e.activa;
                    actualizar();
                });
                celdas.push(caja);
            }
        }

        poner(this.add.rectangle(22, 92, 256, 134, 0xe8dcb5).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        poner(this.add.text(28, 95, "MENSAJE DE NUESTRAS TROPAS", LETRA_TITULO));
        const huecos = doc.slidex.map((p, i) => {
            const col = i < 5 ? 0 : 1;
            const fila = i % 5;
            const x = 28 + col * 124;
            const y = 108 + fila * 15;
            const marco = poner(this.add.rectangle(x + 16, y, 102, 13, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x8c7a5b));
            poner(this.add.text(x, y + 3, p.par, LETRA_TITULO).setColor("#8B1E1E"));
            const texto = poner(this.add.text(x + 19, y + 3, "", LETRA));
            marco.setInteractive({ useHandCursor: true });
            marco.on("pointerup", () => {
                if (!terminado()) {
                    e.activa = i;
                    actualizar();
                }
            });
            return { marco: marco, texto: texto };
        });
        const vista = poner(this.add.text(28, 186, "", LETRA).setWordWrapWidth(244));
        const estado = poner(this.add.text(28, 212, "", LETRA));

        const actualizar = () => {
            huecos.forEach((h, i) => {
                const mala = (e.malas || []).includes(i);
                h.texto.setText(e.respuestas[i] || "").setColor(mala ? "#C23B22" : "#1A1614");
                h.marco.setStrokeStyle(i === e.activa && !terminado() ? 2 : 1, i === e.activa && !terminado() ? 0x8b1e1e : mala ? 0xc23b22 : 0x8c7a5b);
            });
            if (e.descifrado) {
                vista.setText(doc.textoPlano).setColor("#1A1614");
                estado.setText("DESCIFRADO · archívalo en G2").setColor("#5C6B3A");
            } else if (e.arruinado) {
                vista.setText("").setColor("#8C7A5B");
                estado.setText("ARRUINADO: demasiados errores").setColor("#C23B22");
            } else {
                vista.setText("");
                estado.setText("Intentos: " + (3 - e.fallos) + " de 3 · cada error cuesta 20 min").setColor(e.fallos > 0 ? "#C23B22" : "#6B5440");
            }
        };

        const caja = poner(this.add.rectangle(196, 186, 76, 15, 0xf4eed8).setOrigin(0).setStrokeStyle(1, 0x6b5440));
        const etiqueta = poner(this.add.text(234, 190, "PROBAR", LETRA_TITULO).setOrigin(0.5, 0));
        caja.setInteractive({ useHandCursor: true });
        caja.on("pointerup", () => {
            if (terminado()) {
                return;
            }
            if (e.respuestas.some((r) => r === null)) {
                this.aviso("Faltan pares por buscar", 120, 176);
                return;
            }
            this.probarSlidex(doc);
            if (e.descifrado) {
                this.cerrarDocumento();
                this.abrirDocumento(doc);
                return;
            }
            actualizar();
        });
        if (terminado()) {
            caja.setVisible(false);
            etiqueta.setVisible(false);
        }
        actualizar();
    }

    probarSlidex(doc) {
        const e = doc.estado;
        e.malas = [];
        doc.slidex.forEach((p, i) => {
            if (e.respuestas[i] !== p.palabra) {
                e.malas.push(i);
            }
        });
        if (e.malas.length === 0) {
            e.descifrado = true;
            doc.texto = doc.textoPlano;
            this.sonido.sello();
            this.aviso("¡Descifrado!", 120, 176);
            return;
        }
        e.fallos++;
        this.minutos += 20;
        this.sonido.tono(110, 0.3, "square", 0.05);
        this.cameras.main.shake(120, 0.004);
        if (e.fallos >= 3) {
            e.arruinado = true;
            this.aviso("Mensaje arruinado", 110, 176);
        } else {
            e.activa = e.malas[0];
            this.aviso(e.malas.length + (e.malas.length === 1 ? " par mal buscado" : " pares mal buscados") + ": -20 min", 96, 176);
        }
    }

    probarClave(doc) {
        const e = doc.estado;
        if (e.giro === this.dia.clave) {
            e.descifrado = true;
            this.sonido.sello();
            this.aviso("¡Descifrado!", 120, 186);
            return;
        }
        e.fallos++;
        e.ultimoIntento = desplazar(doc.texto, -e.giro);
        this.minutos += 20;
        this.sonido.tono(110, 0.3, "square", 0.05);
        this.cameras.main.shake(120, 0.004);
        if (e.fallos >= 3) {
            e.arruinado = true;
            this.aviso("Mensaje arruinado", 110, 186);
        } else {
            this.aviso("Clave equivocada: -20 min", 96, 186);
        }
    }

    crearHerramientas() {
        if (!this.anims.exists("aletear")) {
            this.anims.create({
                key: "aletear",
                frames: [{ key: "paloma_1" }, { key: "paloma_2" }, { key: "paloma_3" }, { key: "paloma_2" }],
                frameRate: 14,
                repeat: -1
            });
        }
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
        if (doc.despachable && this.dia.numero >= 3) {
            nombres.push("FLASH");
        }
        const separacion = nombres.length === 3 ? 32 : 42;
        const herramientas = [];
        nombres.forEach((nombre, i) => {
            const casaX = 258;
            const casaY = (nombres.length === 3 ? 80 : 88) + i * separacion;
            const textura = nombre === "DENEGADO" ? "sello_mano_DENEGADO" : "sello_mano_APROBADO";
            const sello = this.add.image(casaX, casaY, textura).setOrigin(0.5, 1).setDepth(1200);
            const etiqueta = this.add.text(270, casaY - 16, nombre, LETRA).setColor(nombre === "DENEGADO" ? "#1A1614" : "#C23B22").setDepth(1200);
            objetos.push(sello, etiqueta);
            const herramienta = { sello: sello, etiqueta: etiqueta, flash: nombre === "FLASH" };
            herramientas.push(herramienta);

            const usado = herramienta.flash ? doc.estado.flash : doc.estado.sello;
            if (usado) {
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
                sello.setPosition(Math.round(puntero.worldX), Math.round(puntero.worldY));
            });
            sello.on("dragend", () => {
                const punto = { x: sello.x, y: sello.y };
                const encima = hoja.getBounds().contains(punto.x, punto.y);
                if (encima && herramienta.flash && !doc.estado.flash) {
                    this.estamparFlash(doc, punto, izq, arr, objetos, herramienta);
                    this.tweens.add({ targets: sello, scaleY: 0.8, duration: 60, yoyo: true });
                } else if (encima && !herramienta.flash && !doc.estado.sello) {
                    this.estampar(doc, nombre, punto, izq, arr, objetos, herramientas.filter((h) => !h.flash));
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

    estamparFlash(doc, punto, izq, arr, objetos, herramienta) {
        doc.estado.flash = true;
        doc.estado.flashPos = { x: punto.x - izq, y: punto.y - 4 - arr };
        this.dibujarFlash(doc, izq, arr, objetos, true);
        herramienta.sello.disableInteractive();
        this.tweens.add({ targets: [herramienta.sello, herramienta.etiqueta], alpha: 0.35, delay: 300, duration: 200 });
    }

    dibujarFlash(doc, izq, arr, objetos, animar) {
        const x = izq + doc.estado.flashPos.x;
        const y = arr + doc.estado.flashPos.y;
        const marco = this.add.image(x, y, "sello_flash").setDepth(1500);
        const texto = this.add.text(x, y, "FLASH", LETRA_TITULO).setOrigin(0.5).setColor("#C23B22").setDepth(1501).setAngle(-9);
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
            const x = Math.round(puntero.worldX);
            const y = Math.round(puntero.worldY);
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
        } else if (doc.hoja === "carpeta_clasificada") {
            const c = doc.carpeta;
            poner(izq + 43, arr + 37, doc.titulo).setColor("#8B1E1E");
            poner(izq + 43, arr + 47, "A: " + c.destinatario);
            poner(izq + 43, arr + 57, "Copia " + c.copia + " de 5");
            poner(izq + 8, arr + 112, "Contenido:", LETRA);
            poner(izq + 8, arr + 122, c.contenido, LETRA, 62);
            const cx = izq + 36;
            const cy = arr + 176;
            objetos.push(this.add.circle(cx, cy, 11, COLORES_SELLO[c.sello]).setStrokeStyle(2, 0x1a1614));
            objetos.push(this.add.circle(cx, cy, 6).setStrokeStyle(1, 0xf4eed8));
            poner(izq + 8, arr + 154, "Sello:", LETRA);
        } else if (doc.hoja === "carta") {
            poner(izq + 12, arr + 32, doc.titulo + " · " + doc.hora);
            poner(izq + 12, arr + 42, "De: " + doc.de);
            if (doc.censura) {
                this.escribirFrases(doc, izq, arr, objetos);
            } else {
                poner(izq + 12, arr + 56, doc.texto, LETRA, 116);
            }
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
        const siguiente = this.cerrarPartida(resumen);
        this.cameras.main.fadeOut(800, 0, 0, 0);
        this.cameras.main.once("camerafadeoutcomplete", () => {
            this.scene.start("Diario", { resumen: resumen, inicio: this.inicio, siguiente: siguiente });
        });
    }

    cerrarPartida(resumen) {
        const p = copiar(this.inicio);
        const orden = this.documentos.find((d) => d.tipo === "orden");
        let resultado = this.mundo.orden;
        if (!resultado) {
            resultado = orden && orden.estado.despacho ? "enCamino" : "sinDespachar";
            if (resultado === "enCamino" && this.dia.orden.limite) {
                resultado = "tarde";
            }
        }
        const bajas = this.mundo.bajasBombardeo || 0;
        p.efectivos = this.dia.parte.real - bajas;
        p.bajasBombardeo = (p.bajasBombardeo || 0) + bajas;
        p.reserva = this.dia.reserva - (this.mundo.combustible === true ? this.dia.bidones : 0);
        p.enemigo = { lugar: this.mundo.enemigoReal || this.dia.lugar2, tanques: this.dia.tanques2 + (this.dia.refuerzos || 0) };
        p.ordenAyer = {
            resultado: resultado,
            unidad: this.dia.orden.unidad,
            lugar: this.dia.orden.lugar,
            valida: !!orden && orden.estado.sello === "APROBADO" && orden.estado.firmado,
            combustible: this.mundo.combustible
        };
        p.mapa = this.guardarMapa();
        p.fugas += resumen.fugas;
        p.moral -= resumen.tachonesDeMas;
        p.filtraciones = resumen.filtraciones;
        p.tachonesAyer = resumen.tachonesDeMas;
        p.palomas = this.palomas;
        p.secretosMal = (p.secretosMal || 0) + resumen.secretosMal;
        p.secretosMalAyer = resumen.secretosMal;
        p.ordenesFallidas = (p.ordenesFallidas || 0) + (resultado === "cumplida" ? 0 : 1);
        p.abusosFlash = (p.abusosFlash || 0) + (this.mundo.abusoFlash ? 1 : 0);
        p.historial.push({ dia: this.dia.numero, bien: resumen.bien, total: resumen.total, orden: resultado, fugas: resumen.fugas, secretos: resumen.secretosMal, bajas: bajas });
        p.dia += 1;
        return p;
    }

    evaluar() {
        const lineas = [];
        let bien = 0;
        let total = 0;
        let fugas = 0;
        let tachonesDeMas = 0;
        let arruinados = 0;
        const filtraciones = [];
        const unidad = this.dia.orden.unidad;
        const conLimite = !!this.dia.orden.limite;
        let secretosMal = 0;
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
            if (doc.estado.quemado) {
                marcar(false, nombre + ": ardió en el bombardeo.");
                continue;
            }
            if (doc.tipo === "carpeta") {
                const c = doc.carpeta;
                const e = doc.estado;
                const quien = nombre + " para " + c.destinatario;
                if (!e.archivado) {
                    secretosMal++;
                    marcar(false, quien + ": un secreto quedó sobre la mesa.");
                } else if (c.valida && e.archivado === "CAJA" && e.sello === "APROBADO") {
                    marcar(true, quien + ": verificada y guardada en la caja fuerte.");
                } else if (c.valida && e.archivado === "CAJA") {
                    marcar(false, quien + ": guardada sin el sello de aprobación.");
                } else if (c.valida) {
                    if (e.archivado !== "G2") {
                        secretosMal++;
                    }
                    marcar(false, quien + ": era legítima y no fue a la caja fuerte.");
                } else if (e.archivado === "CAJA") {
                    secretosMal++;
                    marcar(false, quien + ": era falsa (" + MOTIVOS_BIGOT[c.error] + ") y la guardaste como buena.");
                } else if (e.archivado === "G2" && e.sello === "DENEGADO") {
                    marcar(true, quien + ": detectaste que era falsa (" + MOTIVOS_BIGOT[c.error] + ").");
                } else {
                    marcar(false, quien + ": era falsa (" + MOTIVOS_BIGOT[c.error] + ") y no la denunciaste en G2.");
                }
                continue;
            }
            if (doc.despachable) {
                const d = doc.estado.despacho;
                if (d) {
                    marcar(true, nombre + ": despachada por " + d.via + " a las " + d.hora + ".");
                    if (doc.estado.sello !== "APROBADO" || !doc.estado.firmado) {
                        marcar(false, "La orden salió sin sello de aprobación o sin firma.");
                    }
                    if (this.dia.numero >= 5 && doc.estado.firmaComisario !== true) {
                        marcar(false, nombre + ": salió sin la firma del comisario.");
                    }
                    if (doc.tipo === "orden" && conLimite) {
                        if (this.mundo.orden === "cumplida") {
                            marcar(true, "La orden FLASH llegó antes del ataque.");
                        } else {
                            marcar(false, "La orden FLASH no llegó a tiempo.");
                        }
                    }
                    if (doc.estado.flash && doc.precedencia !== "FLASH") {
                        marcar(false, nombre + ": le pusiste FLASH a algo de rutina.");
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

            if (doc.precedencia && doc.estado.minutoFin !== undefined) {
                if (doc.estado.minutoFin > doc.limite) {
                    marcar(false, nombre + ": " + doc.precedencia + " atendido tarde (" + textoHora(doc.estado.minutoFin) + "; límite " + textoHora(doc.limite) + ").");
                } else {
                    marcar(true, nombre + ": " + doc.precedencia + " atendido a tiempo.");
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

            if (doc.censura && doc.estado.archivado) {
                const tachadas = doc.estado.tachadas || [];
                const pasaron = doc.frases.filter((f, i) => f.prohibida && !tachadas[i]);
                const deMas = doc.frases.filter((f, i) => !f.prohibida && tachadas[i]).length;
                fugas += pasaron.length;
                tachonesDeMas += deMas;
                for (const f of pasaron) {
                    filtraciones.push({ motivo: f.motivo, lugar: f.lugar || null });
                }
                if (pasaron.length === 0 && deMas === 0) {
                    marcar(true, nombre + ": bien censurada.");
                }
                for (const f of pasaron) {
                    marcar(false, nombre + ": dejaste pasar \"" + f.texto + "\"");
                }
                if (deMas > 0) {
                    marcar(false, nombre + ": tachaste " + deMas + (deMas === 1 ? " frase inofensiva." : " frases inofensivas."));
                }
            }

            if (doc.slidex) {
                const e = doc.estado;
                const fallos = e.fallos || 0;
                if (e.descifrado) {
                    marcar(true, "Descifraste un teletipo del frente con la tarjeta.");
                } else if (e.arruinado) {
                    marcar(false, "Arruinaste un teletipo del frente buscando mal en la tarjeta.");
                } else {
                    marcar(false, "Un teletipo del frente quedó sin descifrar.");
                }
                if (fallos > 0 && !e.arruinado) {
                    marcar(false, "Buscaste mal en la tarjeta " + fallos + (fallos === 1 ? " vez" : " veces") + ": perdiste " + fallos * 20 + " minutos.");
                }
            }

            if (doc.tipo === "cifrado") {
                const e = doc.estado;
                const fallos = e.fallos || 0;
                if (e.descifrado) {
                    marcar(true, "Descifraste un mensaje enemigo" + (fallos > 0 ? " al intento " + (fallos + 1) + "." : " al primer intento."));
                }
                if (e.arruinado) {
                    arruinados++;
                    marcar(false, "Arruinaste un mensaje interceptado probando claves.");
                } else if (fallos > 0) {
                    marcar(false, "Probaste " + fallos + (fallos === 1 ? " clave equivocada" : " claves equivocadas") + ": perdiste " + fallos * 20 + " minutos.");
                }
            }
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
        const lugar = this.dia.orden.lugar;
        const o = this.mundo.orden;
        if (o === "cumplida") {
            consecuencias.push("La " + unidad + " Compañía llegó al " + lugar + ".");
        } else if (o === "sinCombustible") {
            consecuencias.push("La " + unidad + " Compañía no se movió: no tenía combustible.");
        } else if (o === "invalida") {
            consecuencias.push("La " + unidad + " Compañía rechazó una orden sin sello o sin firma.");
        } else if (o === "perdida") {
            consecuencias.push(this.mundo.palomaPerdida ? "La paloma con la orden nunca llegó a su palomar." : "El mensajero con la orden nunca llegó. Nadie lo sabe aún.");
        } else if (o === "tarde") {
            consecuencias.push(this.dia.orden.resumenTarde);
        } else if (!o) {
            const orden = this.documentos.find((d) => d.tipo === "orden");
            if (conLimite && orden && orden.estado.despacho) {
                consecuencias.push(this.dia.orden.resumenTarde);
            } else if (conLimite) {
                consecuencias.push("Nadie avisó a la 2.ª a tiempo: el ataque en el " + this.dia.orden.lugarAtaque + " la tomó desprevenida.");
            } else if (orden && orden.estado.despacho) {
                consecuencias.push("La orden sigue en camino. Se sabrá mañana.");
            }
        }
        if (this.dia.emboscada) {
            consecuencias.push("Las cartas de ayer costaron caro: emboscada en el " + this.dia.emboscada.lugar + ".");
        }
        if (this.dia.quejas && this.dia.quejas.length > 0) {
            consecuencias.push("Las familias se quejan de las cartas tachadas.");
        }
        if (this.mundo.abusoFlash) {
            consecuencias.push("El comisario anotó tu abuso del FLASH.");
        }
        if (secretosMal > 0) {
            consecuencias.push("Un secreto quedó mal guardado: el comisario abrirá una investigación.");
        }
        if (this.mundo.espiaConocido) {
            consecuencias.push("Sabías que el enemigo mandaría una carpeta falsa.");
        }
        if (this.mundo.investigacion) {
            consecuencias.push("El comisario te interrogó 30 minutos por el secreto de ayer.");
        }
        if (this.mundo.bombardeo) {
            const bajas = this.mundo.bajasBombardeo || 0;
            consecuencias.push((this.mundo.lamparaApagada ? "Apagaste la luz a tiempo: las bombas cayeron lejos. " : "El cuartel seguía iluminado: las bombas cayeron encima. ") + bajas + (bajas === 1 ? " baja." : " bajas."));
            if (this.mundo.bombardeoAvisado) {
                consecuencias.push("Te avisaron del bombardeo: los papeles estaban en el refugio.");
            } else if (this.mundo.mesaRevuelta) {
                consecuencias.push("Nadie te avisó del bombardeo: tu mesa quedó revuelta.");
            }
            if (this.mundo.quemados && this.mundo.quemados.length > 0) {
                consecuencias.push("Ardieron en el bombardeo: " + this.mundo.quemados.join(", ") + ".");
            }
            if (this.mundo.lineaBombardeo) {
                consecuencias.push("Las bombas cortaron la línea " + this.mundo.lineaBombardeo + " minutos.");
            }
            if (this.mundo.minutosApagon) {
                consecuencias.push("Trabajaste " + this.mundo.minutosApagon + " minutos a oscuras.");
            }
        }
        if (this.mundo.palomaBombardeo) {
            consecuencias.push("Una paloma murió en el bombardeo.");
        }
        if (this.dia.numero >= 3) {
            consecuencias.push("Quedan " + this.palomas + (this.palomas === 1 ? " paloma" : " palomas") + " en la jaula.");
        }
        if (this.mundo.interceptada) {
            consecuencias.push("El enemigo escuchó tu orden por teletipo y movió la columna.");
        }
        if (this.mundo.respuestaPerdida) {
            consecuencias.push("La respuesta de la " + unidad + " Compañía se perdió por el camino.");
        }
        if (!this.enemigoVistoHoy) {
            consecuencias.push("El mapa no se actualizó con la columna enemiga: ningún reporte llegó a G2.");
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
        if (this.mundo.refuerzosConocidos) {
            consecuencias.push("Sabes que mañana el enemigo recibe " + this.dia.refuerzos + " tanques más.");
        }
        if (this.mundo.combustible === true) {
            consecuencias.push("Entregaste " + this.dia.bidones + " bidones; quedan " + (this.dia.reserva - this.dia.bidones) + " en reserva.");
        }
        if (fugas > 0) {
            consecuencias.push("Salieron " + fugas + (fugas === 1 ? " dato prohibido" : " datos prohibidos") + " en el correo. El enemigo también lee cartas.");
        }
        if (tachonesDeMas > 0) {
            consecuencias.push("La tropa se queja: sus cartas llegan llenas de tachones.");
        }
        if (arruinados > 0) {
            consecuencias.push("El comisario anotó que no sabes usar el libro de claves.");
        }

        return {
            numero: this.dia.numero,
            lineas: lineas,
            bien: bien,
            total: total,
            consecuencias: consecuencias,
            clima: CLIMAS[this.dia.clima].nombre,
            tutorial: this.tutorial.activo,
            fugas: fugas,
            tachonesDeMas: tachonesDeMas,
            filtraciones: filtraciones,
            secretosMal: secretosMal
        };
    }
}
