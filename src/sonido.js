class Sonido {
    constructor(escena) {
        this.ctx = escena.sound.context || null;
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
        osc.connect(ganancia).connect(this.ctx.destination);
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
        fuente.connect(filtro).connect(ganancia).connect(this.ctx.destination);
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

    sirena() {
        this.tono(220, 0.6, "sawtooth", 0.03);
        this.tono(180, 0.6, "sawtooth", 0.03, 0.6);
    }
}
