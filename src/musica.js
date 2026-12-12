const PISTAS_MUSICA = ["menu", "escritorio", "tension", "escritorio2", "tension2", "diario", "final_ascenso", "final_amonestacion", "final_castigo"];

const LISTA_ESCRITORIO = [["escritorio", "tension"], ["escritorio2", "tension2"]];

function musicaActiva() {
    return leerVolumen().musica > 0;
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
    pares: [],
    lista: null,
    indice: 0,
    clave: null,
    deseo: null,
    volumen: 0,
    nivel: 0,
    callado: false,
    escena: null,

    tocar(escena, clave, volumen) {
        this.empezar(escena, clave, [[clave, null]], volumen);
    },

    tocarLista(escena, clave, lista, volumen) {
        this.empezar(escena, clave, lista, volumen);
    },

    empezar(escena, clave, lista, volumen) {
        this.deseo = { clave: clave, lista: lista, volumen: volumen };
        this.volumen = volumen;
        this.escena = escena;
        if (this.clave === clave && this.pares.length > 0) {
            this.callado = false;
            this.aplicar(800);
            return;
        }
        this.detener(700);
        this.nivel = 0;
        this.callado = false;
        if (!musicaActiva() || !lista.every((p) => escena.cache.audio.exists("musica_" + p[0]))) {
            return;
        }
        this.clave = clave;
        this.lista = lista;
        this.indice = 0;
        const sonidos = escena.sound;
        const arrancar = () => {
            if (this.clave !== clave || this.pares.length > 0) {
                return;
            }
            this.programarPar(0, 0);
            if (lista.length > 1) {
                this.programarPar(1, this.pares[0].base.duration);
            }
            this.aplicar(1500);
        };
        if (sonidos.locked) {
            sonidos.once("unlocked", arrancar);
        } else {
            arrancar();
        }
    },

    programarPar(indice, retraso) {
        const sonidos = this.escena.sound;
        const claves = this.lista[indice % this.lista.length];
        const enBucle = this.lista.length === 1;
        const par = {
            base: sonidos.add("musica_" + claves[0], { loop: enBucle, volume: 0 }),
            capa: claves[1] && this.escena.cache.audio.exists("musica_" + claves[1]) ? sonidos.add("musica_" + claves[1], { loop: enBucle, volume: 0 }) : null,
            empieza: sonidos.context ? sonidos.context.currentTime + retraso : 0,
            indice: indice
        };
        par.base.play({ delay: retraso });
        if (par.capa) {
            par.capa.play({ delay: retraso });
        }
        if (!enBucle) {
            par.base.once("complete", () => this.terminoPar(par));
        }
        this.pares.push(par);
        const suena = musicaActiva() && !this.callado;
        par.base.setVolume(suena ? this.volumenBase() : 0);
        if (par.capa) {
            par.capa.setVolume(suena ? this.volumenTension() : 0);
        }
        return par;
    },

    terminoPar(par) {
        if (!this.pares.includes(par)) {
            return;
        }
        this.pares = this.pares.filter((p) => p !== par);
        par.base.destroy();
        if (par.capa) {
            par.capa.destroy();
        }
        const siguiente = this.pares[this.pares.length - 1];
        if (!siguiente) {
            return;
        }
        const ahora = this.escena.sound.context ? this.escena.sound.context.currentTime : 0;
        const retraso = Math.max(0, siguiente.empieza + siguiente.base.duration - ahora);
        this.programarPar(siguiente.indice + 1, retraso);
    },

    volumenBase() {
        return this.volumen * factorMusica() * (1 - 0.4 * this.nivel);
    },

    volumenTension() {
        return this.volumen * factorMusica() * 1.2 * this.nivel;
    },

    aplicar(ms) {
        const suena = musicaActiva() && !this.callado;
        for (const par of this.pares) {
            fundirSonido(par.base, suena ? this.volumenBase() : 0, ms);
            fundirSonido(par.capa, suena ? this.volumenTension() : 0, ms);
        }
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
        for (const par of this.pares) {
            for (const sonido of [par.base, par.capa]) {
                if (sonido) {
                    sonido.removeAllListeners("complete");
                    fundirSonido(sonido, 0, ms || 0, () => sonido.destroy());
                }
            }
        }
        this.pares = [];
        this.clave = null;
    },

    remate(escena, clave, volumen) {
        this.detener(300);
        this.deseo = null;
        if (musicaActiva() && escena.cache.audio.exists("musica_final_" + clave)) {
            escena.sound.play("musica_final_" + clave, { volume: volumen * factorMusica() });
        }
    },

    ajustar(escena) {
        if (musicaActiva() && this.pares.length === 0 && this.deseo) {
            const d = this.deseo;
            this.empezar(escena, d.clave, d.lista, d.volumen);
        } else {
            this.aplicar(200);
        }
    }
};
