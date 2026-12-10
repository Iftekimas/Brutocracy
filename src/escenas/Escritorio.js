const COLORES_EDAD = [0xc23b22, 0xd9a441, 0x4f6fa0];
const MINUTOS_POR_SEGUNDO = 1.4;
const HORA_INICIO = 6 * 60;
const HORA_FIN = 20 * 60;

class Escritorio extends Phaser.Scene {
    constructor() {
        super("Escritorio");
    }

    create() {
        this.minutos = HORA_INICIO;
        this.profundidad = 100;
        this.zoomAbierto = null;

        this.add.image(0, 0, "pared").setOrigin(0);
        this.add.image(0, 120, "escritorio").setOrigin(0);

        this.crearPared();
        this.crearMapa();
        this.crearMesa();
        this.crearBandejas();
        this.crearDocumentos();
        this.crearLuzLampara();

        this.manecillas = this.add.graphics().setDepth(5);
        this.dibujarReloj();

        this.time.addEvent({
            delay: 4000,
            loop: true,
            callback: () => this.llegaReporte()
        });
    }

    crearPared() {
        this.add.image(14, 16, "ranura_correo").setOrigin(0);
        this.add.image(60, 14, "emblema").setOrigin(0);
        this.add.image(122, 22, "cartel_clima").setOrigin(0);
        this.add.image(140, 38, "clima_lluvia").setBlendMode(Phaser.BlendModes.ADD);
        this.add.image(312, 16, "reloj").setOrigin(0);
        this.add.image(360, 16, "tablero_luces").setOrigin(0);
        this.add.rectangle(412, 116, 68, 4, 0x4a3a2c).setOrigin(0);
        this.add.image(418, 68, "jaula_palomas").setOrigin(0);
    }

    crearMapa() {
        const datos = [
            { x: 205, y: 42, ficha: "ficha_infanteria" },
            { x: 252, y: 56, ficha: "ficha_blindados" },
            { x: 228, y: 78, ficha: "ficha_artilleria" },
            { x: 276, y: 38, ficha: "ficha_suministros" }
        ];

        this.fichas = [];
        for (const dato of datos) {
            const ficha = this.add.image(dato.x, dato.y, dato.ficha).setDepth(2);
            ficha.setTint(Phaser.Utils.Array.GetRandom(COLORES_EDAD));
            this.add.image(dato.x, dato.y - 7, "chincheta_blanca").setDepth(3);
            this.fichas.push(ficha);
        }
    }

    crearMesa() {
        this.add.image(8, 220, "libro_claves").setOrigin(0);
        this.add.image(42, 230, "disco_cifrado").setOrigin(0);
        this.add.image(102, 122, "lampara").setOrigin(0).setDepth(50);
        this.add.image(100, 206, "maquina_escribir").setOrigin(0);
        this.add.image(342, 126, "telefono").setOrigin(0);
        this.add.image(396, 122, "teletipo").setOrigin(0);
        this.add.image(436, 214, "caja_fuerte").setOrigin(0);
        this.add.image(342, 222, "portasellos").setOrigin(0);
        this.add.image(400, 190, "pluma").setOrigin(0);
        this.add.image(410, 192, "rotulador").setOrigin(0);
        this.add.image(419, 186, "tapa_rotulador").setOrigin(0);
        this.add.image(430, 192, "lapiz").setOrigin(0);
    }

    crearBandejas() {
        const datos = [
            { x: 6, y: 126, color: 0xc23b22 },
            { x: 52, y: 126, color: 0xd9a441 },
            { x: 6, y: 170, color: 0x6b7585 },
            { x: 52, y: 170, color: 0x8a9a5b }
        ];

        this.bandejas = [];
        for (const dato of datos) {
            const bandeja = this.add.image(dato.x, dato.y, "bandeja").setOrigin(0);
            this.add.rectangle(dato.x + 16, dato.y + 33, 11, 4, dato.color).setOrigin(0);
            bandeja.papeles = 0;
            this.bandejas.push(bandeja);
        }
    }

    crearDocumentos() {
        const datos = [
            { x: 182, y: 172, nombre: "parte_matutino" },
            { x: 228, y: 206, nombre: "orden" },
            { x: 282, y: 176, nombre: "carta" },
            { x: 300, y: 228, nombre: "carpeta_clasificada" },
            { x: 416, y: 184, nombre: "tira_teletipo" }
        ];

        for (const dato of datos) {
            const doc = this.add.image(dato.x, dato.y, dato.nombre + "_mesa");
            doc.nombreGrande = dato.nombre;
            doc.setDepth(this.profundidad++);
            doc.setInteractive({ draggable: true, useHandCursor: true });

            doc.on("dragstart", () => {
                doc.setDepth(this.profundidad++);
                doc.inicioX = doc.x;
                doc.inicioY = doc.y;
            });

            doc.on("drag", (puntero, x, y) => {
                doc.x = Math.round(x);
                doc.y = Math.round(y);
            });

            doc.on("dragend", () => this.soltarDocumento(doc));

            doc.on("pointerup", (puntero) => {
                const movido = Phaser.Math.Distance.Between(puntero.downX, puntero.downY, puntero.upX, puntero.upY);
                if (movido < 4) {
                    this.abrirZoom(doc.nombreGrande);
                }
            });
        }
    }

    soltarDocumento(doc) {
        for (const bandeja of this.bandejas) {
            if (bandeja.getBounds().contains(doc.x, doc.y)) {
                this.archivar(doc, bandeja);
                return;
            }
        }
        doc.x = Phaser.Math.Clamp(doc.x, 0, 480);
        doc.y = Phaser.Math.Clamp(doc.y, 124, 270);
    }

    archivar(doc, bandeja) {
        doc.disableInteractive();
        this.tweens.add({
            targets: doc,
            x: bandeja.x + 21,
            y: bandeja.y + 18,
            alpha: 0,
            duration: 200,
            onComplete: () => {
                doc.destroy();
                const desplazamiento = Math.min(bandeja.papeles, 4);
                this.add.rectangle(bandeja.x + 9, bandeja.y + 10 - desplazamiento, 25, 18, 0xe8dcb5)
                    .setOrigin(0)
                    .setStrokeStyle(1, 0x8c7a5b);
                bandeja.papeles++;
            }
        });
    }

    abrirZoom(nombre) {
        if (this.zoomAbierto) {
            return;
        }
        const fondo = this.add.rectangle(0, 0, 480, 270, 0x000000, 0.65).setOrigin(0).setDepth(1000);
        const hoja = this.add.image(240, 135, nombre).setDepth(1001);
        fondo.setInteractive();
        fondo.on("pointerup", () => this.cerrarZoom());
        this.zoomAbierto = [fondo, hoja];
    }

    cerrarZoom() {
        for (const objeto of this.zoomAbierto) {
            objeto.destroy();
        }
        this.zoomAbierto = null;
    }

    crearLuzLampara() {
        const tamano = 220;
        const textura = this.textures.createCanvas("luz", tamano, tamano);
        const ctx = textura.getContext();
        const gradiente = ctx.createRadialGradient(tamano / 2, tamano / 2, 0, tamano / 2, tamano / 2, tamano / 2);
        gradiente.addColorStop(0, "rgba(242, 210, 122, 0.35)");
        gradiente.addColorStop(1, "rgba(242, 210, 122, 0)");
        ctx.fillStyle = gradiente;
        ctx.fillRect(0, 0, tamano, tamano);
        textura.refresh();

        this.add.image(150, 160, "luz").setBlendMode(Phaser.BlendModes.ADD).setDepth(60);
    }

    llegaReporte() {
        if (this.minutos >= HORA_FIN) {
            return;
        }
        const ficha = Phaser.Utils.Array.GetRandom(this.fichas);
        const sector = Math.floor(this.minutos / 5) % 3;
        ficha.setTint(COLORES_EDAD[sector]);
        this.tweens.add({
            targets: ficha,
            alpha: 0.2,
            duration: 150,
            yoyo: true,
            repeat: 2
        });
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
    }

    update(tiempo, delta) {
        if (this.minutos >= HORA_FIN) {
            return;
        }
        this.minutos += (delta / 1000) * MINUTOS_POR_SEGUNDO;
        this.dibujarReloj();

        if (this.minutos >= HORA_FIN) {
            this.finDelDia();
        }
    }

    finDelDia() {
        this.add.rectangle(0, 0, 480, 270, 0x000000, 0.75).setOrigin(0).setDepth(2000);
        this.add.text(240, 125, "FIN DEL DIA 1", {
            fontFamily: "monospace",
            fontSize: "16px",
            color: "#F2D27A"
        }).setOrigin(0.5).setDepth(2001);
        this.add.text(240, 148, "20:00", {
            fontFamily: "monospace",
            fontSize: "10px",
            color: "#C2B280"
        }).setOrigin(0.5).setDepth(2001);
    }
}
