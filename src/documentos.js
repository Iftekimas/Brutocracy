function crearDocumento(datos) {
    return {
        tipo: datos.tipo,
        hoja: datos.hoja,
        nombre: datos.nombre,
        titulo: datos.titulo,
        de: datos.de || "",
        texto: datos.texto || "",
        campos: datos.campos || null,
        bandeja: datos.bandeja || null,
        sello: datos.sello || null,
        firma: datos.firma || false,
        despachable: datos.despachable || false,
        puntua: datos.puntua !== false,
        alSellar: datos.alSellar || null,
        alArchivar: datos.alArchivar || null,
        alDespachar: datos.alDespachar || null,
        hora: "",
        estado: {
            sello: null,
            firmado: false,
            archivado: null,
            despacho: null
        }
    };
}

class FabricaDocumentos {
    constructor(escena) {
        this.escena = escena;
        this.dia = escena.dia;
    }

    circular() {
        return crearDocumento({
            tipo: "circular",
            hoja: "orden",
            nombre: "Circular",
            titulo: "CIRCULAR DEL DÍA",
            de: CORONEL,
            texto: "Escribiente: archiva cada papel en su bandeja. G1 Personal, G2 Inteligencia, G3 Operaciones, G4 Logística. Toca un papel para leerlo, sellarlo o firmarlo. Las órdenes firmadas se despachan: a la ranura (mensajero, lento) o al teletipo (rápido, pero el enemigo escucha).",
            puntua: false
        });
    }

    parte(corregido) {
        const p = this.dia.parte;
        const total = corregido ? p.real : p.escrito;
        let nota = "";
        if (corregido) {
            nota = p.conError ? "Corregido. Disculpe el error." : "El capitán insiste: las cifras estaban bien.";
        }
        return crearDocumento({
            tipo: "parte",
            hoja: "parte_matutino",
            nombre: corregido ? "Parte corregido" : "Parte Matutino",
            titulo: corregido ? "PARTE (CORREGIDO)" : "PARTE MATUTINO",
            de: p.capitan,
            texto: nota,
            campos: [
                ["Efectivos ayer", p.ayer],
                ["Bajas", p.bajas],
                ["Reemplazos", p.reemplazos],
                ["Total hoy", total]
            ],
            bandeja: "G1",
            sello: total === p.real ? "APROBADO" : "DENEGADO",
            alSellar: (doc) => {
                if (!corregido && doc.estado.sello === "DENEGADO") {
                    this.escena.programar(this.escena.minutos + azar(60, 120), () => {
                        this.escena.llegaPorRanura(this.parte(true), true);
                    });
                }
            }
        });
    }

    reporte(numero) {
        const d = this.dia;
        let texto;
        let lugar;
        let tanques;
        if (numero === 1) {
            lugar = d.lugar1;
            tanques = d.tanques1;
            texto = "COLUMNA ENEMIGA DE " + tanques + " TANQUES VISTA CERCA DEL " + lugar.toUpperCase() + ". RUMBO SUR.";
        } else {
            lugar = d.lugar2;
            tanques = d.tanques2;
            if (d.lugar2 === d.lugar1) {
                texto = "CORRIGE REPORTE ANTERIOR: SON " + tanques + " TANQUES, NO " + d.tanques1 + ". SIGUEN EN EL " + lugar.toUpperCase() + ".";
            } else {
                texto = "LA COLUMNA DE " + tanques + " TANQUES SE MOVIÓ AL " + lugar.toUpperCase() + ".";
            }
        }
        const doc = crearDocumento({
            tipo: "reporte",
            hoja: "tira_teletipo",
            nombre: "Teletipo",
            titulo: "TELETIPO",
            texto: texto,
            bandeja: "G2",
            alArchivar: (d2, clave) => {
                if (clave === "G2") {
                    this.escena.verEnemigo(lugar, tanques);
                }
            }
        });
        doc.tanques = tanques;
        return doc;
    }

    retirada(lugarNuevo) {
        return crearDocumento({
            tipo: "reporte",
            hoja: "tira_teletipo",
            nombre: "Teletipo",
            titulo: "TELETIPO",
            texto: "LA COLUMNA ENEMIGA ABANDONÓ SU POSICIÓN ANTES DE QUE LLEGÁRAMOS. PARECÍAN SABERLO. AHORA ESTÁ EN EL " + lugarNuevo.toUpperCase() + ".",
            bandeja: "G2",
            alArchivar: (doc, clave) => {
                if (clave === "G2") {
                    this.escena.verEnemigo(lugarNuevo, null);
                }
            }
        });
    }

    carta() {
        return crearDocumento({
            tipo: "carta",
            hoja: "carta",
            nombre: "Carta de " + this.dia.soldado,
            titulo: "CORREO DE CAMPAÑA",
            de: "Sdo. " + this.dia.soldado,
            texto: this.dia.carta,
            bandeja: "G1"
        });
    }

    combustible() {
        const d = this.dia;
        return crearDocumento({
            tipo: "combustible",
            hoja: "orden",
            nombre: "Pedido de combustible",
            titulo: "PEDIDO DE COMBUSTIBLE",
            de: "Teniente de la 2.ª Compañía",
            texto: "La 2.ª Compañía pide " + d.bidones + " bidones de gasolina. Sin ellos no podemos mover los camiones. Reserva del cuartel: " + d.reserva + " bidones.",
            bandeja: "G4",
            sello: "CUALQUIERA",
            alSellar: (doc) => {
                this.escena.mundo.combustible = doc.estado.sello === "APROBADO";
            }
        });
    }

    orden() {
        return crearDocumento({
            tipo: "orden",
            hoja: "orden",
            nombre: "Orden del coronel",
            titulo: "ORDEN DE OPERACIONES",
            de: CORONEL,
            texto: "Mover la 2.ª Compañía al " + this.dia.lugar1 + " para frenar la columna enemiga. Cumplir hoy mismo. Sellar, firmar y despachar.",
            sello: "APROBADO",
            firma: true,
            despachable: true,
            alDespachar: (doc, via) => this.escena.enviarOrden(doc, via)
        });
    }

    relleno(r) {
        return crearDocumento({
            tipo: "relleno",
            hoja: "orden",
            nombre: r.titulo.charAt(0) + r.titulo.slice(1).toLowerCase(),
            titulo: r.titulo,
            de: "Secretaría",
            texto: r.texto,
            bandeja: r.bandeja
        });
    }

    cifrado(info) {
        const doc = crearDocumento({
            tipo: "cifrado",
            hoja: "tira_teletipo",
            nombre: "Mensaje interceptado",
            titulo: "INTERCEPTADO",
            texto: desplazar(info.plano, this.dia.clave),
            bandeja: "G2",
            alArchivar: (d, clave) => {
                if (clave === "G2" && d.estado.descifrado) {
                    this.escena.usarInterceptado(info);
                }
            }
        });
        doc.plano = info.plano;
        return doc;
    }

    respuesta(texto, porTeletipo, alArchivar) {
        return crearDocumento({
            tipo: "informe",
            hoja: porTeletipo ? "tira_teletipo" : "orden",
            nombre: "Informe de la 2.ª Compañía",
            titulo: porTeletipo ? "TELETIPO" : "INFORME DE LA 2.ª COMPAÑÍA",
            de: "Teniente de la 2.ª Compañía",
            texto: porTeletipo ? texto.toUpperCase() : texto,
            bandeja: "G3",
            alArchivar: alArchivar
        });
    }
}
