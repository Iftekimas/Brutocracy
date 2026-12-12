const COLORES_EDAD = [0xc23b22, 0xd9a441, 0x4f6fa0];
const COLOR_VIEJO = 0x8c7a5b;

const LUGARES = {
    "río Vel": { x: 205, y: 70 },
    "puente de Karst": { x: 243, y: 52 },
    "cruce de Osk": { x: 273, y: 78 },
    "bosque de Lem": { x: 214, y: 36 },
    "cerro 204": { x: 284, y: 40 }
};

const BANDEJAS = {
    G1: "Personal",
    G2: "Inteligencia",
    G3: "Operaciones",
    G4: "Logística"
};

const NOMBRES = [
    "Abel Rocha", "Bruno Lenz", "Ciro Vasko", "Darío Moll", "Emil Sarto",
    "Félix Brandt", "Gaspar Ilin", "Hugo Kessel", "Iván Doru", "Julio Marek"
];

const CAPITANES = ["Cap. Vorn", "Cap. Ilescu", "Cap. Ostrov", "Cap. Mirel"];

const CORONEL = "Coronel Strauch";

const CLIMAS = {
    sol: { icono: "clima_sol", nombre: "Despejado", lentitud: 1, perdida: 0 },
    lluvia: { icono: "clima_lluvia", nombre: "Lluvia", lentitud: 1.3, perdida: 0.05 },
    niebla: { icono: "clima_niebla", nombre: "Niebla", lentitud: 1.2, perdida: 0.1 },
    nieve: { icono: "clima_nieve", nombre: "Nieve", lentitud: 1.6, perdida: 0.1 }
};

const CARTAS = [
    "Querida madre: aquí todo bien. Comemos poco pero estamos juntos. Dicen que pronto nos mueven al {lugar}. No te preocupes por mí.",
    "Hermano: cuida a papá y no le cuentes que estoy cerca del frente. Ayer vimos humo por el {lugar}. Guárdame tabaco.",
    "Querida Ana: pienso en ti cada noche. El sargento dice que el {lugar} es tranquilo. Te mando un beso y esta flor seca."
];

const RELLENOS = [
    { titulo: "SOLICITUD DE PERMISO", bandeja: "G1", texto: "El cabo {nombre} solicita dos días de permiso por el nacimiento de su hijo." },
    { titulo: "INVENTARIO DE MUNICIÓN", bandeja: "G4", texto: "Depósito norte: 40 cajas de fusil, 12 de ametralladora, 3 de morteros. Faltan 2 cajas respecto a ayer." },
    { titulo: "AVISO DE SIMULACRO", bandeja: "G3", texto: "Mañana a las 05:00 simulacro de apagón en todo el cuartel. Ningún vehículo con luces." },
    { titulo: "INFORME DE PRISIONERO", bandeja: "G2", texto: "Capturado un explorador enemigo cerca del {lugar}. Dice que su unidad tiene hambre y poca gasolina." },
    { titulo: "QUEJA DEL RANCHO", bandeja: "G4", texto: "La 3.ª Compañía informa que el pan llega mohoso desde hace tres días." },
    { titulo: "TRASLADO", bandeja: "G1", texto: "El sargento {nombre} pasa de la 3.ª a la 2.ª Compañía a partir de mañana." },
    { titulo: "FOTOGRAFÍA AÉREA", bandeja: "G2", texto: "El avión de reconocimiento vio humo y movimiento de camiones cerca del {lugar}." },
    { titulo: "PLAN DE PATRULLAS", bandeja: "G3", texto: "Esta noche patrulla de 8 hombres hacia el {lugar}. Salida a las 22:00." },
    { titulo: "VALE DE GASOLINA", bandeja: "G4", texto: "Taller mecánico: se usaron 3 bidones para el camión del correo." }
];

function textoHora(minutos) {
    const h = Math.floor(minutos / 60);
    const m = Math.floor(minutos % 60);
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function sinAcentos(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
}

function desplazar(texto, cantidad) {
    let resultado = "";
    for (const letra of texto) {
        const i = ALFABETO.indexOf(letra);
        if (i === -1) {
            resultado += letra;
        } else {
            resultado += ALFABETO[(i + cantidad + 26) % 26];
        }
    }
    return resultado;
}

const SALUDOS = ["Querida mamá:", "Querida Ana:", "Querido hermano:", "Querida abuela:", "Querida Lucía:", "Querido papá:"];

const DESPEDIDAS = ["Te quiere, {soldado}.", "Un abrazo fuerte, {soldado}.", "Con cariño, {soldado}."];

const FRASES_PERMITIDAS = [
    "Estoy bien, no te preocupes por mí.",
    "La comida es mala, pero hay bastante.",
    "Te extraño todos los días.",
    "Dile a papá que cuide la huerta.",
    "Aquí llueve casi todos los días.",
    "Ayer cumplí {edad} años y me dieron un cigarro.",
    "Guárdame sopa para cuando vuelva.",
    "Mis botas ya tienen un hueco.",
    "Rezo por ustedes cada noche.",
    "Pasamos por un río muy bonito.",
    "Escríbeme pronto, por favor.",
    "Tengo un amigo nuevo, se llama {nombre}.",
    "El sargento ronca como un oso.",
    "Ya aprendí a coser mis botones."
];

const FRASES_PROHIBIDAS = [
    { texto: "Estamos acampados cerca del {lugar}.", motivo: "lugar" },
    { texto: "Desde el {lugar} se ve el humo del frente.", motivo: "lugar" },
    { texto: "El sargento dice que el {lugar} es tranquilo.", motivo: "lugar" },
    { texto: "En la compañía ya solo quedamos {efectivos}.", motivo: "cifra" },
    { texto: "Ayer perdimos {bajas} hombres.", motivo: "cifra" },
    { texto: "Dicen que el enemigo trae {tanques} tanques.", motivo: "cifra" },
    { texto: "Nos dieron solo 20 balas a cada uno.", motivo: "cifra" },
    { texto: "Mañana nos mueven hacia el {lugar}.", motivo: "plan" },
    { texto: "Dicen que atacaremos al amanecer.", motivo: "plan" },
    { texto: "El teniente dice que nos retiramos el jueves.", motivo: "plan" }
];

const QUEJAS = [
    "¿Por qué la carta de mi hijo llegó llena de tachones? Solo hablaba de la comida y de su perro. Exijo saber si está bien.",
    "Recibí una carta de mi esposo con la mitad tachada en negro. ¿Qué me están ocultando? No duermo desde entonces.",
    "Mi nieto me escribió y no se entiende nada: todo negro. Una abuela tiene derecho a leer a su nieto."
];

const APELLIDOS_CIVILES = ["Sra. Rocha", "Sra. Lenz", "Sra. Vasko", "Sra. Moll", "Sra. Brandt", "Sra. Kessel"];

const OFICIALES = [
    "Cap. Vorn", "Cap. Ilescu", "Cap. Ostrov", "Cap. Mirel", "Tte. Varga",
    "May. Holt", "Tte. Lenz", "May. Dreyer", "Cap. Ivanko", "Tte. Sorel"
];

const COLORES_SELLO = { VERDE: 0x5c6b3a, AZUL: 0x4f6fa0, ROJO: 0xc23b22 };

const CONTENIDOS_BIGOT = [
    "Planos de la Operación Hierro",
    "Horarios del tren de suministros",
    "Mapa de los campos minados",
    "Claves de la próxima semana",
    "Agentes en la retaguardia enemiga"
];

const SLIDEX_FILAS = 10;
const SLIDEX_COLUMNAS = 5;
const SLIDEX_PALABRAS = [
    "COLUMNA", "ENEMIGA", "TANQUES", "VISTA EN", "RUMBO SUR",
    "RUMBO NORTE", "AVANZA HACIA", "SE MOVIÓ", "ATACARÁ", "EN",
    "CORRIGE", "SON", "NO", "SIGUE EN", "SE RETIRÓ",
    "AHORA EN", "LO SABÍAN", "STOP", "REPITO", "URGENTE",
    "0", "1", "2", "3", "4",
    "5", "6", "7", "8", "9",
    "RÍO VEL", "PUENTE KARST", "CRUCE DE OSK", "BOSQUE DE LEM", "CERRO 204",
    "TROPA", "CAÑONES", "CAMIÓN", "APOYO", "BIDONES",
    "2.ª CÍA.", "3.ª CÍA.", "BAJAS", "BALAS", "SIN NOVEDAD",
    "AL ALBA", "DE NOCHE", "NORTE", "SUR", "ESTE"
];

function palabraLugar(lugar) {
    return lugar.toUpperCase().replace("PUENTE DE ", "PUENTE ");
}

function cifrasSlidex(numero) {
    return String(numero).split("");
}

function textoSlidex(palabras) {
    let texto = "";
    palabras.forEach((p, i) => {
        const pegada = /^[0-9]$/.test(p) && i > 0 && /^[0-9]$/.test(palabras[i - 1]);
        texto += (i === 0 || pegada ? "" : " ") + p;
    });
    return texto + ".";
}
