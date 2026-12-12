const CLAVE_MUSICA = "brutocracy_musica";

const PISTAS_MUSICA = ["menu", "escritorio", "tension", "diario", "final_ascenso", "final_amonestacion", "final_castigo"];

function musicaActiva() {
    try {
        return localStorage.getItem(CLAVE_MUSICA) !== "no";
    } catch (error) {
        return true;
    }
}

function guardarMusica(activa) {
    try {
        localStorage.setItem(CLAVE_MUSICA, activa ? "si" : "no");
    } catch (error) {
        console.warn("No se pudo guardar la música");
    }
}

function fundirSonido(sonido, destino, ms, alTerminar) {
    if (!sonido || sonido.pendingRemove) {
        return;
    }
    const marca = {};
    sonido.fundido = marca;
    const inicio = sonido.volume;
    const comienzo = performance.now();
    const paso = () => {
        if (sonido.fundido !== marca || sonido.pendingRemove) {
            return;
        }
        const k = ms > 0 ? Math.min(1, (performance.now() - comienzo) / ms) : 1;
        sonido.setVolume(inicio + (destino - inicio) * k);
        if (k < 1) {
            setTimeout(paso, 30);
        } else if (alTerminar) {
            alTerminar();
        }
    };
    paso();
}

const Musica = {
    pista: null,
    capa: null,
    clave: null,
    deseo: null,
    volumen: 0,
    nivel: 0,
    callado: false,

    tocar(escena, clave, volumen, capa) {
        this.deseo = { clave: clave, volumen: volumen, capa: capa || null };
        this.volumen = volumen;
        if (this.clave === clave && this.pista && !this.pista.pendingRemove) {
            this.callado = false;
            this.aplicar(800);
            return;
        }
        this.detener(700);
        this.nivel = 0;
        this.callado = false;
        if (!musicaActiva() || !escena.cache.audio.exists("musica_" + clave)) {
            return;
        }
        const sonidos = escena.sound;
        this.clave = clave;
        this.pista = sonidos.add("musica_" + clave, { loop: true, volume: 0 });
        if (capa && escena.cache.audio.exists("musica_" + capa)) {
            this.capa = sonidos.add("musica_" + capa, { loop: true, volume: 0 });
        }
        const pista = this.pista;
        const empezar = () => {
            if (pista !== this.pista || pista.isPlaying) {
                return;
            }
            pista.play();
            if (this.capa) {
                this.capa.play();
            }
            this.aplicar(1500);
        };
        if (sonidos.locked) {
            sonidos.once("unlocked", empezar);
        } else {
            empezar();
        }
    },

    aplicar(ms) {
        const suena = musicaActiva() && !this.callado;
        const base = suena ? this.volumen * (1 - 0.4 * this.nivel) : 0;
        const tension = suena ? this.volumen * 1.2 * this.nivel : 0;
        fundirSonido(this.pista, base, ms);
        fundirSonido(this.capa, tension, ms);
    },

    tension(nivel) {
        if (Math.abs(nivel - this.nivel) < 0.05) {
            return;
        }
        this.nivel = nivel;
        this.aplicar(nivel > 0.9 ? 600 : 2000);
    },

    callar(callado, ms) {
        this.callado = callado;
        this.aplicar(ms || 400);
    },

    detener(ms) {
        for (const sonido of [this.pista, this.capa]) {
            if (sonido) {
                fundirSonido(sonido, 0, ms || 0, () => sonido.destroy());
            }
        }
        this.pista = null;
        this.capa = null;
        this.clave = null;
    },

    remate(escena, clave, volumen) {
        this.detener(300);
        this.deseo = null;
        if (musicaActiva() && escena.cache.audio.exists("musica_final_" + clave)) {
            escena.sound.play("musica_final_" + clave, { volume: volumen });
        }
    },

    alternar(escena) {
        guardarMusica(!musicaActiva());
        if (musicaActiva() && !this.pista && this.deseo) {
            const d = this.deseo;
            this.tocar(escena, d.clave, d.volumen, d.capa);
        } else {
            this.aplicar(400);
        }
    }
};
