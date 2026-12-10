function azar(min, max) {
    return Phaser.Math.Between(min, max);
}

function elegir(lista) {
    return Phaser.Utils.Array.GetRandom(lista);
}

function generarDia1() {
    const lugares = Object.keys(LUGARES);
    const dia = {};

    dia.clima = elegir(Object.keys(CLIMAS));

    const ayer = azar(128, 165);
    const bajas = azar(2, 9);
    const reemplazos = azar(0, 6);
    const real = ayer - bajas + reemplazos;
    const conError = Math.random() < 0.5;
    dia.parte = {
        ayer: ayer,
        bajas: bajas,
        reemplazos: reemplazos,
        real: real,
        conError: conError,
        escrito: conError ? real + elegir([-3, -2, -1, 1, 2, 3]) : real,
        capitan: elegir(CAPITANES)
    };

    dia.lugar1 = elegir(lugares);
    dia.tanques1 = azar(8, 24);
    dia.lugar2 = Math.random() < 0.5 ? dia.lugar1 : elegir(lugares.filter((l) => l !== dia.lugar1));
    dia.tanques2 = Math.round(dia.tanques1 * elegir([0.5, 1.6, 2]));

    dia.bidones = azar(10, 30);
    dia.reserva = azar(40, 70);
    dia.soldado = elegir(NOMBRES);
    dia.carta = elegir(CARTAS).replace("{lugar}", elegir(lugares));

    dia.horas = {
        circular: 360,
        parte: 362,
        reporte1: azar(450, 520),
        carta: azar(560, 640),
        combustible: azar(640, 720),
        orden: azar(760, 820),
        reporte2: azar(870, 960),
        llamada: azar(960, 1050)
    };

    dia.rellenos = Phaser.Utils.Array.Shuffle(RELLENOS.slice()).slice(0, 4).map((r) => ({
        titulo: r.titulo,
        bandeja: r.bandeja,
        texto: r.texto.replace("{nombre}", elegir(NOMBRES)).replace("{lugar}", elegir(lugares)),
        hora: azar(420, 1080)
    }));

    dia.lineaCortada = null;
    if (Math.random() < 0.6) {
        const inicio = azar(720, 900);
        dia.lineaCortada = { inicio: inicio, fin: inicio + azar(90, 150) };
    }

    dia.clave = azar(3, 22);
    dia.interceptados = [];
    dia.interceptados.push({
        hora: azar(560, 700),
        efecto: "destino",
        plano: sinAcentos("La columna de tanques ira hacia el " + dia.lugar2)
    });
    if (dia.lineaCortada) {
        dia.interceptados.push({
            hora: Math.max(430, dia.lineaCortada.inicio - azar(100, 160)),
            efecto: "sabotaje",
            plano: sinAcentos("Cortaremos su linea telefonica a las " + Math.floor(dia.lineaCortada.inicio / 60))
        });
    } else {
        dia.interceptados.push({
            hora: azar(720, 900),
            efecto: "gasolina",
            plano: sinAcentos("Nos queda poca gasolina esperamos camiones esta noche")
        });
    }

    return dia;
}
