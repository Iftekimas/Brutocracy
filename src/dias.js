function azar(min, max) {
    return Phaser.Math.Between(min, max);
}

function elegir(lista) {
    return Phaser.Utils.Array.GetRandom(lista);
}

function mezclar(lista) {
    return Phaser.Utils.Array.Shuffle(lista.slice());
}

function generarDia(p) {
    const lugares = Object.keys(LUGARES);
    const numero = p.dia;
    const dia = { numero: numero };

    dia.clima = elegir(Object.keys(CLIMAS));
    dia.clave = p.claves[(numero - 1) % p.claves.length];

    const ayer = p.efectivos;
    const bajas = azar(2, numero === 1 ? 9 : 12);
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

    if (p.enemigo) {
        dia.lugar1 = p.enemigo.lugar;
        dia.tanques1 = p.enemigo.tanques;
    } else {
        dia.lugar1 = elegir(lugares);
        dia.tanques1 = azar(8, 24);
    }
    dia.lugar2 = Math.random() < 0.5 ? dia.lugar1 : elegir(lugares.filter((l) => l !== dia.lugar1));
    dia.tanques2 = Math.round(dia.tanques1 * elegir([0.5, 1.6, 2]));

    dia.reserva = p.reserva;
    dia.bidones = Math.min(azar(10, 30), Math.max(4, p.reserva - 5));

    dia.noticia = null;
    let segundaEnPosicion = false;
    if (p.ordenAyer) {
        const o = p.ordenAyer;
        let resultado = o.resultado;
        if (resultado === "enCamino") {
            if (!o.valida) {
                resultado = "invalida";
            } else if (o.combustible !== true) {
                resultado = "sinCombustible";
            } else {
                resultado = Math.random() < 0.75 ? "cumplida" : "perdida";
            }
        }
        dia.noticia = { resultado: resultado, unidad: o.unidad, lugar: o.lugar, tarde: o.resultado === "enCamino" };
        segundaEnPosicion = resultado === "cumplida" && o.unidad === "2.ª";
    }

    if (segundaEnPosicion) {
        dia.orden = { unidad: "3.ª", lugar: dia.lugar1, texto: "Mover la 3.ª Compañía al " + dia.lugar1 + " para apoyar a la 2.ª y frenar la columna enemiga." };
    } else if (numero === 1) {
        dia.orden = { unidad: "2.ª", lugar: dia.lugar1, texto: "Mover la 2.ª Compañía al " + dia.lugar1 + " para frenar la columna enemiga." };
    } else {
        dia.orden = { unidad: "2.ª", lugar: dia.lugar1, texto: "Repito la orden de ayer, que no se cumplió: mover la 2.ª Compañía al " + dia.lugar1 + "." };
    }

    if (numero === 1) {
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
        dia.soldado = elegir(NOMBRES);
        dia.carta = elegir(CARTAS).replace("{lugar}", elegir(lugares));
        dia.cartas = [];
    } else {
        dia.horas = {
            circular: 360,
            parte: 362,
            noticia: 378,
            reporte1: azar(430, 500),
            combustible: azar(600, 680),
            orden: azar(680, 760),
            reporte2: azar(840, 930),
            llamada: azar(930, 1030)
        };
        dia.carta = null;
        const horasCartas = numero === 2 ? [azar(400, 470), azar(520, 620), azar(700, 800), azar(880, 1000)] : [azar(420, 520), azar(780, 900)];
        dia.cartas = horasCartas.map((hora) => generarCartaCensura(dia, hora));
    }

    dia.rellenos = mezclar(RELLENOS).slice(0, 4).map((r) => ({
        titulo: r.titulo,
        bandeja: r.bandeja,
        texto: r.texto.replace("{nombre}", elegir(NOMBRES)).replace("{lugar}", elegir(lugares)),
        hora: azar(420, 1080)
    }));

    dia.lineaCortada = null;
    if (Math.random() < (numero === 1 ? 0.6 : 0.7)) {
        const inicio = azar(720, 900);
        dia.lineaCortada = { inicio: inicio, fin: inicio + azar(90, 150) };
    }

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
    if (numero > 1) {
        dia.refuerzos = azar(4, 10);
        dia.interceptados.push({
            hora: azar(950, 1050),
            efecto: "refuerzos",
            plano: sinAcentos("Manana llegan " + dia.refuerzos + " tanques de refuerzo")
        });
    }

    if (numero >= 3) {
        prepararDia3(dia, p);
    }

    return dia;
}

function prepararDia3(dia, p) {
    const lugares = Object.keys(LUGARES);

    dia.emboscada = null;
    const filtraciones = p.filtraciones || [];
    if (filtraciones.length > 0) {
        const conLugar = filtraciones.find((f) => f.lugar);
        const bajas = Math.min(12, 3 + filtraciones.length * 2);
        dia.emboscada = { lugar: conLugar ? conLugar.lugar : elegir(lugares), bajas: bajas, hora: azar(400, 440) };
        const parte = dia.parte;
        parte.bajas += bajas;
        parte.real = parte.ayer - parte.bajas + parte.reemplazos;
        parte.escrito = parte.conError ? parte.real + elegir([-3, -2, -1, 1, 2, 3]) : parte.real;
    }

    dia.quejas = [];
    const cuantasQuejas = Math.min(3, p.tachonesAyer || 0);
    for (let i = 0; i < cuantasQuejas; i++) {
        dia.quejas.push({ hora: azar(450, 950), texto: QUEJAS[i % QUEJAS.length], de: elegir(APELLIDOS_CIVILES) });
    }

    let donde2 = null;
    if (dia.noticia && dia.noticia.resultado === "cumplida" && dia.noticia.unidad === "2.ª") {
        donde2 = dia.noticia.lugar;
    } else if (p.mapa) {
        donde2 = lugares.find((l) => LUGARES[l].x === p.mapa.ficha2.x && LUGARES[l].y === p.mapa.ficha2.y) || null;
    }
    const lugarAtaque = donde2 || elegir(lugares.filter((l) => l !== dia.lugar1));
    dia.lugar2 = lugarAtaque;
    const lugarSeguro = elegir(lugares.filter((l) => l !== lugarAtaque && l !== dia.lugar1));

    const horaOrden = azar(620, 680);
    const horaAtaque = horaOrden + azar(80, 110);
    dia.horas.orden = horaOrden;
    dia.horas.reporte2 = horaOrden - azar(20, 40);
    dia.orden = {
        unidad: "2.ª",
        tipo: "retirada",
        lugar: lugarSeguro,
        lugarAtaque: lugarAtaque,
        limite: horaAtaque,
        texto: "La columna enemiga atacará el " + lugarAtaque + " a las " + textoHora(horaAtaque) + ". Retirar la 2.ª Compañía al " + lugarSeguro + " antes de esa hora."
    };
    dia.pedidoUnidad = "3.ª";
    dia.ordenRutina = {
        hora: azar(860, 960),
        texto: "Mañana la 3.ª Compañía irá por víveres al depósito del " + elegir(lugares) + ". Sin prisa: es rutina."
    };

    dia.lineaCortada = null;
    if (Math.random() < 0.75) {
        const inicio = horaOrden + azar(-20, 10);
        dia.lineaCortada = { inicio: inicio, fin: inicio + azar(120, 180) };
    }
    dia.interceptados = dia.interceptados.filter((i) => i.efecto !== "sabotaje" && i.efecto !== "gasolina" && i.efecto !== "destino");
    dia.interceptados.push({
        hora: azar(520, horaOrden - 60),
        efecto: "destino",
        plano: sinAcentos("Atacaremos el " + lugarAtaque + " a las " + Math.floor(horaAtaque / 60))
    });
    if (dia.lineaCortada) {
        dia.interceptados.push({
            hora: Math.max(430, dia.lineaCortada.inicio - azar(100, 160)),
            efecto: "sabotaje",
            plano: sinAcentos("Cortaremos su linea telefonica a las " + Math.floor(dia.lineaCortada.inicio / 60))
        });
    }
}

function rellenarFrase(texto, dia, lugar) {
    return texto
        .replace("{lugar}", lugar || elegir(Object.keys(LUGARES)))
        .replace("{efectivos}", dia.parte.real)
        .replace("{bajas}", dia.parte.bajas)
        .replace("{tanques}", dia.tanques1)
        .replace("{nombre}", elegir(NOMBRES).split(" ")[0])
        .replace("{edad}", azar(18, 23));
}

function generarCartaCensura(dia, hora) {
    const soldado = elegir(NOMBRES);
    const cuantas = elegir([0, 1, 1, 2, 2, 3]);
    const cuerpo = [];
    for (const f of mezclar(FRASES_PROHIBIDAS).slice(0, cuantas)) {
        const lugar = f.texto.includes("{lugar}") ? elegir(Object.keys(LUGARES)) : null;
        cuerpo.push({ texto: rellenarFrase(f.texto, dia, lugar), prohibida: true, motivo: f.motivo, lugar: lugar });
    }
    for (const texto of mezclar(FRASES_PERMITIDAS).slice(0, 4 - cuantas)) {
        cuerpo.push({ texto: rellenarFrase(texto, dia), prohibida: false });
    }
    const frases = [{ texto: elegir(SALUDOS), prohibida: false }];
    frases.push(...mezclar(cuerpo));
    frases.push({ texto: elegir(DESPEDIDAS).replace("{soldado}", soldado.split(" ")[0]), prohibida: false });
    return { soldado: soldado, frases: frases, hora: hora };
}
