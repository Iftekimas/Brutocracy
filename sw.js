const CACHE = "brutocracy-20261212-1331";

const ARCHIVOS = [
    "./",
    "index.html",
    "manifest.json",
    "lib/phaser.min.js",
    "src/datos.js",
    "src/dias.js",
    "src/documentos.js",
    "src/escenas/Carga.js",
    "src/escenas/Diario.js",
    "src/escenas/Escritorio.js",
    "src/escenas/Final.js",
    "src/escenas/Menu.js",
    "src/escenas/Pausa.js",
    "src/main.js",
    "src/musica.js",
    "src/pantalla.js",
    "src/partida.js",
    "src/sonido.js",
    "src/tutorial.js",
    "assets/fuentes/silkscreen.woff2",
    "assets/fuentes/tiny5.woff2",
    "assets/iconos/icono-180.png",
    "assets/iconos/icono-192.png",
    "assets/iconos/icono-512.png",
    "assets/img/bandeja.png",
    "assets/img/caja_fuerte.png",
    "assets/img/carpeta_clasificada.png",
    "assets/img/carpeta_clasificada_mesa.png",
    "assets/img/carta.png",
    "assets/img/carta_mesa.png",
    "assets/img/cartel_clima.png",
    "assets/img/chincheta_amarilla.png",
    "assets/img/chincheta_azul.png",
    "assets/img/chincheta_blanca.png",
    "assets/img/chincheta_roja.png",
    "assets/img/chincheta_verde.png",
    "assets/img/clima_lluvia.png",
    "assets/img/clima_niebla.png",
    "assets/img/clima_nieve.png",
    "assets/img/clima_sol.png",
    "assets/img/disco_cifrado.png",
    "assets/img/emblema.png",
    "assets/img/escritorio.png",
    "assets/img/ficha_artilleria.png",
    "assets/img/ficha_blindados.png",
    "assets/img/ficha_infanteria.png",
    "assets/img/ficha_suministros.png",
    "assets/img/jaula_palomas.png",
    "assets/img/jaula_vacia.png",
    "assets/img/lampara.png",
    "assets/img/lapiz.png",
    "assets/img/libro_claves.png",
    "assets/img/maquina_escribir.png",
    "assets/img/orden.png",
    "assets/img/orden_mesa.png",
    "assets/img/paloma_1.png",
    "assets/img/paloma_2.png",
    "assets/img/paloma_3.png",
    "assets/img/pared.png",
    "assets/img/parte_matutino.png",
    "assets/img/parte_matutino_mesa.png",
    "assets/img/pluma.png",
    "assets/img/portasellos.png",
    "assets/img/ranura_correo.png",
    "assets/img/reloj.png",
    "assets/img/retrato_comisario.png",
    "assets/img/retrato_mensajero.png",
    "assets/img/retrato_superior.png",
    "assets/img/rotulador.png",
    "assets/img/sello_flash.png",
    "assets/img/sello_negro.png",
    "assets/img/sello_redondo.png",
    "assets/img/sello_rojo.png",
    "assets/img/tablero_luces.png",
    "assets/img/tapa_rotulador.png",
    "assets/img/telefono.png",
    "assets/img/teletipo.png",
    "assets/img/tira_flash.png",
    "assets/img/tira_flash_mesa.png",
    "assets/img/tira_teletipo.png",
    "assets/img/tira_teletipo_mesa.png",
    "assets/img/tubo_mensaje.png",
    "assets/musica/diario.ogg",
    "assets/musica/escritorio.ogg",
    "assets/musica/escritorio2.ogg",
    "assets/musica/final_amonestacion.ogg",
    "assets/musica/final_ascenso.ogg",
    "assets/musica/final_castigo.ogg",
    "assets/musica/menu.ogg",
    "assets/musica/tension.ogg",
    "assets/musica/tension2.ogg",
    "assets/sonidos/artilleria.ogg",
    "assets/sonidos/bomba.ogg",
    "assets/sonidos/bomba_lejana.ogg",
    "assets/sonidos/campana.ogg",
    "assets/sonidos/cerrojo.ogg",
    "assets/sonidos/maquina.ogg",
    "assets/sonidos/paloma.ogg",
    "assets/sonidos/papel_1.ogg",
    "assets/sonidos/papel_2.ogg",
    "assets/sonidos/papel_3.ogg",
    "assets/sonidos/sello.ogg",
    "assets/sonidos/sirena.ogg",
    "assets/sonidos/telefono.ogg"
];

self.addEventListener("install", (evento) => {
    evento.waitUntil(
        caches.open(CACHE)
            .then((cache) => cache.addAll(ARCHIVOS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((nombres) => Promise.all(nombres.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (evento) => {
    const pedido = evento.request;
    if (pedido.method !== "GET" || new URL(pedido.url).origin !== self.location.origin) {
        return;
    }
    evento.respondWith(
        fetch(pedido.url, { cache: "no-cache" })
            .then((respuesta) => {
                if (respuesta.ok) {
                    const copia = respuesta.clone();
                    caches.open(CACHE).then((cache) => cache.put(pedido, copia));
                }
                return respuesta;
            })
            .catch(() => caches.match(pedido, { ignoreSearch: true }))
    );
});
