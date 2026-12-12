class Carga extends Phaser.Scene {
    constructor() {
        super("Carga");
    }

    preload() {
        const imagenes = [
            "pared", "escritorio", "reloj", "tablero_luces", "cartel_clima", "ranura_correo", "emblema",
            "jaula_palomas", "bandeja", "telefono", "teletipo", "maquina_escribir", "lampara",
            "portasellos", "caja_fuerte", "libro_claves", "disco_cifrado", "pluma", "rotulador",
            "tapa_rotulador", "lapiz",
            "parte_matutino", "parte_matutino_mesa", "orden", "orden_mesa", "carta", "carta_mesa",
            "carpeta_clasificada", "carpeta_clasificada_mesa", "tira_teletipo", "tira_teletipo_mesa",
            "sello_rojo", "sello_redondo", "sello_negro",
            "ficha_infanteria", "ficha_blindados", "ficha_artilleria", "ficha_suministros",
            "chincheta_roja", "chincheta_amarilla", "chincheta_azul", "chincheta_verde", "chincheta_blanca",
            "clima_sol", "clima_lluvia", "clima_niebla", "clima_nieve",
            "retrato_comisario", "retrato_mensajero", "retrato_superior",
            "tira_flash", "tira_flash_mesa", "sello_flash", "paloma_1", "paloma_2", "paloma_3",
            "tubo_mensaje", "jaula_vacia"
        ];

        this.cameras.main.setScroll(-(this.scale.width - ANCHO_BASE) / 2, 0);
        const barra = this.add.rectangle(140, 135, 0, 6, 0xd9a441).setOrigin(0, 0.5);
        this.add.rectangle(240, 135, 202, 10).setStrokeStyle(1, 0x6b5440);
        this.load.on("progress", (valor) => {
            barra.width = 200 * valor;
        });

        for (const nombre of imagenes) {
            this.load.image(nombre, "assets/img/" + nombre + ".png");
        }
        for (const nombre of PISTAS_MUSICA) {
            this.load.audio("musica_" + nombre, ["assets/musica/" + nombre + ".ogg", "assets/musica/" + nombre + ".mp3"]);
        }
        for (const nombre of SONIDOS_GRABADOS) {
            this.load.audio("sfx_" + nombre, ["assets/sonidos/" + nombre + ".ogg", "assets/sonidos/" + nombre + ".mp3"]);
        }
    }

    create() {
        this.sound.mute = !sonidoActivo();
        this.sound.pauseOnBlur = false;
        const contexto = this.sound.context;
        if (contexto) {
            this.game.events.on("hidden", () => contexto.suspend());
            this.game.events.on("visible", () => contexto.resume());
        }
        crearTexturasLados(this);
        Promise.all([
            document.fonts.load("8px Tiny5"),
            document.fonts.load("8px Silkscreen")
        ]).then(() => {
            const dia = parseInt(new URLSearchParams(location.search).get("dia"), 10);
            if (dia >= 1 && dia <= DIAS_ESCRITOS) {
                this.scene.start("Escritorio", { partida: partidaDePrueba(dia) });
            } else {
                this.scene.start("Menu");
            }
        });
    }
}
