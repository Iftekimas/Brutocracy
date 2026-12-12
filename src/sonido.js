const CLAVE_SONIDO = "brutocracy_sonido";

const SONIDOS_GRABADOS = ["sirena", "bomba", "bomba_lejana", "artilleria", "papel_1", "papel_2", "papel_3", "sello", "cerrojo",
    "telefono", "maquina", "campana", "paloma"];

const CLAVE_VOLUMEN = "brutocracy_volumen";
const NIVEL_NORMAL = 8;
const NIVEL_MAXIMO = 10;
let volumenGuardado = null;

function leerVolumen() {
    if (volumenGuardado) {
        return volumenGuardado;
    }
    let musica = NIVEL_NORMAL;
    let efectos = NIVEL_NORMAL;
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_VOLUMEN) || "null");
        if (guardado && typeof guardado.musica === "number" && typeof guardado.efectos === "number") {
            musica = guardado.musica;
            efectos = guardado.efectos;
        } else if (localStorage.getItem("brutocracy_musica") === "no") {
            musica = 0;
        }
    } catch (error) {
        console.warn("No se pudo leer el volumen");
    }
    volumenGuardado = { musica: musica, efectos: efectos };
    return volumenGuardado;
}

function guardarVolumen(musica, efectos) {
    volumenGuardado = {
        musica: Phaser.Math.Clamp(musica, 0, NIVEL_MAXIMO),
        efectos: Phaser.Math.Clamp(efectos, 0, NIVEL_MAXIMO)
    };
    try {
        localStorage.setItem(CLAVE_VOLUMEN, JSON.stringify(volumenGuardado));
    } catch (error) {
        console.warn("No se pudo guardar el volumen");
    }
}

function factorEfectos() {
    return leerVolumen().efectos / NIVEL_NORMAL;
}

function factorMusica() {
    return leerVolumen().musica / NIVEL_NORMAL;
}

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
        this.escena = escena;
        escena.sound.mute = !sonidoActivo();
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
            this.salida.gain.value = sonidoActivo() ? factorEfectos() : 0;
        }
    }

    ajustarVolumen() {
        if (this.salida) {
            this.salida.gain.value = sonidoActivo() ? factorEfectos() : 0;
        }
    }

    activar(activo) {
        guardarSonido(activo);
        this.escena.sound.mute = !activo;
        if (this.salida) {
            this.salida.gain.value = activo ? factorEfectos() : 0;
        }
    }

    muestra(clave, volumen, ajuste, enBucle) {
        const llave = "sfx_" + clave;
        if (!this.escena.cache.audio.exists(llave)) {
            return null;
        }
        const sonido = this.escena.sound.add(llave, { volume: volumen * factorEfectos(), detune: ajuste || 0, loop: !!enBucle });
        sonido.once("complete", () => sonido.destroy());
        sonido.play();
        return sonido;
    }

    sirenaAerea() {
        const grabada = this.muestra("sirena", 0, 0, true);
        if (grabada) {
            const fuerza = 0.5 * factorEfectos();
            fundirSonido(grabada, fuerza, 1800);
            return () => {
                const comienzo = performance.now();
                const bajar = () => {
                    if (grabada.pendingRemove) {
                        return;
                    }
                    const k = Math.min(1, (performance.now() - comienzo) / 2500);
                    grabada.setDetune(-1500 * k * k);
                    grabada.setVolume(fuerza * (1 - k));
                    if (k < 1) {
                        setTimeout(bajar, 30);
                    } else {
                        grabada.destroy();
                    }
                };
                grabada.fundido = null;
                bajar();
            };
        }
        if (!this.listo()) {
            return () => {};
        }
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const profundidad = this.ctx.createGain();
        const filtro = this.ctx.createBiquadFilter();
        const ganancia = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.linearRampToValueAtTime(400, t + 2.5);
        lfo.frequency.value = 0.25;
        profundidad.gain.setValueAtTime(0, t);
        profundidad.gain.linearRampToValueAtTime(110, t + 3);
        filtro.type = "lowpass";
        filtro.frequency.value = 1500;
        ganancia.gain.setValueAtTime(0.0001, t);
        ganancia.gain.exponentialRampToValueAtTime(0.05, t + 2);
        lfo.connect(profundidad).connect(osc.frequency);
        osc.connect(filtro).connect(ganancia).connect(this.salida);
        osc.start(t);
        lfo.start(t);
        return () => {
            const ahora = this.ctx.currentTime;
            osc.frequency.cancelScheduledValues(ahora);
            osc.frequency.setValueAtTime(osc.frequency.value, ahora);
            osc.frequency.linearRampToValueAtTime(90, ahora + 2.5);
            ganancia.gain.cancelScheduledValues(ahora);
            ganancia.gain.setValueAtTime(ganancia.gain.value, ahora);
            ganancia.gain.exponentialRampToValueAtTime(0.0001, ahora + 2.5);
            osc.stop(ahora + 2.6);
            lfo.stop(ahora + 2.6);
        };
    }

    bomba(cerca) {
        if (this.muestra(cerca ? "bomba" : "bomba_lejana", cerca ? 0.9 : 0.7)) {
            return;
        }
        if (!this.listo()) {
            return;
        }
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const ganancia = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1700, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 2);
        ganancia.gain.setValueAtTime(0.004, t);
        ganancia.gain.exponentialRampToValueAtTime(cerca ? 0.05 : 0.02, t + 1.95);
        ganancia.gain.linearRampToValueAtTime(0, t + 2);
        osc.connect(ganancia).connect(this.salida);
        osc.start(t);
        osc.stop(t + 2.01);
        const fuerza = cerca ? 0.45 : 0.2;
        this.ruido(1.6, fuerza, cerca ? 600 : 160, 2);
        this.tono(45, 1.3, "sine", fuerza, 2);
        this.ruido(0.9, fuerza * 0.4, 90, 2.3);
    }

    alarma() {
        this.tono(220, 0.6, "sawtooth", 0.03);
        this.tono(180, 0.6, "sawtooth", 0.03, 0.6);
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
        if (this.muestra("artilleria", cerca ? 0.75 : 0.4, Phaser.Math.Between(-300, 150))) {
            return;
        }
        const fuerza = cerca ? 0.35 : 0.18;
        this.ruido(1.1, fuerza, 140);
        this.tono(48, 1.0, "sine", fuerza);
        this.ruido(0.6, fuerza * 0.4, 90, 0.25);
    }

    tecleo() {
        if (this.muestra("maquina", 0.22, Phaser.Math.Between(-100, 100))) {
            return;
        }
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
        if (this.muestra("sello", 0.8)) {
            this.tono(70, 0.14, "sine", 0.25);
            return;
        }
        this.ruido(0.09, 0.5, 700);
        this.tono(80, 0.12, "sine", 0.35);
    }

    papel() {
        if (this.muestra("papel_" + Phaser.Math.Between(1, 3), 0.4, Phaser.Math.Between(-150, 150))) {
            return;
        }
        this.ruido(0.18, 0.12, 2500);
    }

    cerrojo() {
        if (this.muestra("cerrojo", 0.6)) {
            return;
        }
        this.tono(90, 0.25, "square", 0.06);
        this.clic();
    }

    clic() {
        this.tono(1400, 0.03, "square", 0.03);
    }

    intervaloTimbre() {
        return this.escena.cache.audio.exists("sfx_telefono") ? 2600 : 1200;
    }

    timbre() {
        this.ultimoTimbre = this.muestra("telefono", 0.45);
        if (this.ultimoTimbre) {
            return;
        }
        for (let i = 0; i < 8; i++) {
            this.tono(i % 2 === 0 ? 440 : 480, 0.05, "square", 0.04, i * 0.05);
        }
    }

    callarTimbre() {
        const timbre = this.ultimoTimbre;
        if (timbre && !timbre.pendingRemove) {
            fundirSonido(timbre, 0, 120, () => timbre.destroy());
        }
    }

    teletipo(segundos) {
        const grabado = this.muestra("maquina", 0.3, 350);
        if (grabado) {
            setTimeout(() => {
                if (!grabado.pendingRemove) {
                    grabado.destroy();
                    this.muestra("campana", 0.3);
                }
            }, segundos * 1000);
            return;
        }
        const golpes = Math.floor(segundos / 0.07);
        for (let i = 0; i < golpes; i++) {
            this.ruido(0.025, 0.15, 3500, i * 0.07 + Math.random() * 0.02);
        }
    }

    aleteo() {
        if (this.muestra("paloma", 0.45)) {
            return;
        }
        for (let i = 0; i < 6; i++) {
            this.ruido(0.05, 0.12, 900, i * 0.09);
        }
    }

}
