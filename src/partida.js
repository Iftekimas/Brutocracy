const DIAS_ESCRITOS = 5;
const CLAVE_GUARDADO = "brutocracy_partida";

function nuevaPartida() {
    const claves = [];
    while (claves.length < 7) {
        const clave = azar(3, 23);
        if (!claves.includes(clave)) {
            claves.push(clave);
        }
    }
    return {
        dia: 1,
        efectivos: azar(128, 165),
        reserva: azar(40, 70),
        claves: claves,
        enemigo: null,
        ordenAyer: null,
        mapa: null,
        fugas: 0,
        moral: 0,
        filtraciones: [],
        tachonesAyer: 0,
        palomas: 3,
        secretosMal: 0,
        secretosMalAyer: 0,
        ordenesFallidas: 0,
        abusosFlash: 0,
        bajasBombardeo: 0,
        historial: []
    };
}

function partidaDePrueba(numero) {
    const p = nuevaPartida();
    p.dia = numero;
    p.prueba = true;
    if (numero > 1) {
        p.enemigo = { lugar: elegir(Object.keys(LUGARES)), tanques: azar(8, 30) };
        p.ordenAyer = {
            resultado: elegir(["cumplida", "perdida", "enCamino", "sinDespachar"]),
            unidad: "2.ª",
            lugar: elegir(Object.keys(LUGARES)),
            valida: true,
            combustible: true
        };
    }
    if (numero > 2) {
        p.filtraciones = [{ motivo: "lugar", lugar: elegir(Object.keys(LUGARES)) }];
        p.tachonesAyer = 2;
    }
    if (numero > 4) {
        p.secretosMalAyer = 1;
        p.secretosMal = 1;
    }
    return p;
}

function copiar(objeto) {
    return JSON.parse(JSON.stringify(objeto));
}

function guardarPartida(partida) {
    if (partida.prueba) {
        return;
    }
    try {
        localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(partida));
    } catch (error) {
        console.warn("No se pudo guardar la partida", error);
    }
}

function cargarPartida() {
    try {
        const texto = localStorage.getItem(CLAVE_GUARDADO);
        return texto ? JSON.parse(texto) : null;
    } catch (error) {
        return null;
    }
}

function borrarPartida() {
    try {
        localStorage.removeItem(CLAVE_GUARDADO);
    } catch (error) {
        console.warn("No se pudo borrar la partida", error);
    }
}
