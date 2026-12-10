const CLAVE_SONIDO = "brutocracy_sonido";

function sonidoActivo() {
    try {
        return localStorage.getItem(CLAVE_SONIDO) !== "no";
    } catch (error) {
        return true;
    }
}

function guardarSonido(activo) {
    try {
        localStorage.setItem(CLAVE_SONIDO, activo ? "si" : "no");
    } catch (error) {
        console.warn("No se pudo guardar el sonido");
    }
}

class Sonido {
    constructor(escena) {
        this.ctx = escena.sound.context || null;
        this.salida = null;
        this.fuentes = [];
        if (this.ctx) {
            if (!this.ctx.salidaBrutocracy) {
                const ganancia = this.ctx.createGain();
                ganancia.connect(this.ctx.destination);
                this.ctx.salidaBrutocracy = ganancia;
            }
            this.salida = this.ctx.salidaBrutocracy;
            this.salida.gain.value = sonidoActivo() ? 1 : 0;
        }
    }

    activar(activo) {
        guardarSonido(activo);
        if (this.salida) {
            this.salida.gain.value = activo ? 1 : 0;
        }
    }

    bucleDeRuido(segundos) {
        const muestras = Math.floor(this.ctx.sampleRate * segundos);
        const buffer = this.ctx.createBuffer(1, muestras, this.ctx.sampleRate);
        const datos = buffer.getChannelData(0);
        for (let i = 0; i < muestras; i++) {
            datos[i] = Math.random() * 2 - 1;
        }
        const fuente = this.ctx.createBufferSource();
        fuente.buffer = buffer;
        fuente.loop = true;
        return fuente;
    }

    fondo(tipoFiltro, frecuencia, volumen) {
        if (!this.listo()) {
            return;
        }
        const fuente = this.bucleDeRuido(2);
        const filtro = this.ctx.createBiquadFilter();
        filtro.type = tipoFiltro;
        filtro.frequency.value = frecuencia;
        const ganancia = this.ctx.createGain();
        ganancia.gain.value = volumen;
        fuente.connect(filtro).connect(ganancia).connect(this.salida);
        fuente.start();
        this.fuentes.push(fuente);
    }

    lluvia() {
        this.fondo("bandpass", 1400, 0.05);
        this.fondo("lowpass", 300, 0.04);
    }

    viento(volumen) {
        this.fondo("lowpass", 380, volumen);
    }

    canonazo(cerca) {
        const fuerza = cerca ? 0.35 : 0.18;
        this.ruido(1.1, fuerza, 140);
        this.tono(48, 1.0, "sine", fuerza);
        this.ruido(0.6, fuerza * 0.4, 90, 0.25);
    }

    tecleo() {
        const golpes = 6 + Math.floor(Math.random() * 10);
        let t = 0;
        for (let i = 0; i < golpes; i++) {
            this.ruido(0.02, 0.06, 3200, t);
            t += 0.08 + Math.random() * 0.08;
        }
        if (Math.random() < 0.5) {
            this.tono(2200, 0.4, "sine", 0.02, t + 0.1);
        }
    }

    detenerAmbiente() {
        for (const fuente of this.fuentes) {
            try {
                fuente.stop();
            } catch (error) {
                console.warn("Fuente ya detenida");
            }
        }
        this.fuentes = [];
    }

    listo() {
        if (!this.ctx) {
            return false;
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume();
        }
        return true;
    }

    tono(frecuencia, duracion, forma, volumen, retraso) {
        if (!this.listo()) {
            return;
        }
        const inicio = this.ctx.currentTime + (retraso || 0);
        const osc = this.ctx.createOscillator();
        const ganancia = this.ctx.createGain();
        osc.type = forma;
        osc.frequency.value = frecuencia;
        ganancia.gain.setValueAtTime(volumen, inicio);
        ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        osc.connect(ganancia).connect(this.salida);
        osc.start(inicio);
        osc.stop(inicio + duracion);
    }

    ruido(duracion, volumen, frecuencia, retraso) {
        if (!this.listo()) {
            return;
        }
        const inicio = this.ctx.currentTime + (retraso || 0);
        const muestras = Math.floor(this.ctx.sampleRate * duracion);
        const buffer = this.ctx.createBuffer(1, muestras, this.ctx.sampleRate);
        const datos = buffer.getChannelData(0);
        for (let i = 0; i < muestras; i++) {
            datos[i] = Math.random() * 2 - 1;
        }
        const fuente = this.ctx.createBufferSource();
        fuente.buffer = buffer;
        const filtro = this.ctx.createBiquadFilter();
        filtro.type = "lowpass";
        filtro.frequency.value = frecuencia;
        const ganancia = this.ctx.createGain();
        ganancia.gain.setValueAtTime(volumen, inicio);
        ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        fuente.connect(filtro).connect(ganancia).connect(this.salida);
        fuente.start(inicio);
    }

    sello() {
        this.ruido(0.09, 0.5, 700);
        this.tono(80, 0.12, "sine", 0.35);
    }

    papel() {
        this.ruido(0.18, 0.12, 2500);
    }

    clic() {
        this.tono(1400, 0.03, "square", 0.03);
    }

    timbre() {
        for (let i = 0; i < 8; i++) {
            this.tono(i % 2 === 0 ? 440 : 480, 0.05, "square", 0.04, i * 0.05);
        }
    }

    teletipo(segundos) {
        const golpes = Math.floor(segundos / 0.07);
        for (let i = 0; i < golpes; i++) {
            this.ruido(0.025, 0.15, 3500, i * 0.07 + Math.random() * 0.02);
        }
    }

    aleteo() {
        for (let i = 0; i < 6; i++) {
            this.ruido(0.05, 0.12, 900, i * 0.09);
        }
    }

    sirena() {
        this.tono(220, 0.6, "sawtooth", 0.03);
        this.tono(180, 0.6, "sawtooth", 0.03, 0.6);
    }
}
