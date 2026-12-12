function crearDocumento(datos) {
    return {
        tipo: datos.tipo,
        hoja: datos.hoja,
        nombre: datos.nombre,
        titulo: datos.titulo,
        de: datos.de || "",
        texto: datos.texto || "",
        campos: datos.campos || null,
        censura: datos.censura || false,
        hojaMesa: datos.hojaMesa || null,
        precedencia: datos.precedencia || null,
        limite: datos.limite || null,
        frases: datos.frases || null,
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
        let texto = "Escribiente: archiva cada papel en su bandeja. G1 Personal, G2 Inteligencia, G3 Operaciones, G4 Logística. Toca un papel para leerlo, sellarlo o firmarlo. Las órdenes firmadas se despachan: a la ranura (mensajero, lento) o al teletipo (rápido, pero el enemigo escucha).";
        if (this.dia.numero === 2) {
            texto = "Desde hoy se censura el correo de la tropa: tache lugares, cifras y planes; lo demás se deja; cartas a G1. Además, los teletipos del frente llegan cifrados: descífrelos con la tarjeta antes de archivarlos en G2.";
        } else if (this.dia.numero === 4) {
            texto = "Llegan documentos BIGOT. Solo para quien figura en la lista BIGOT de hoy, con su número de copia y el sello vigente. Correctos: APROBADO y a la caja fuerte. Dudosos: DENEGADO y a G2. Jamás deje un secreto sobre la mesa.";
        } else if (this.dia.numero >= 5) {
            texto = "Por orden del comisario, toda orden lleva su segunda firma antes de salir: pídasela desde el papel. Se esperan ataques aéreos sobre el cuartel. Siguen vigentes la lista BIGOT, la censura y el FLASH.";
        } else if (this.dia.numero >= 3) {
            texto = "Desde hoy los mensajes llevan precedencia: FLASH (atender ya) e INMEDIATO (dentro de la hora). Puede sellar FLASH una orden urgente: sale antes por teletipo. Quien abuse del FLASH satura la línea. Las palomas de la jaula llevan órdenes al frente aunque no haya línea.";
        }
        return crearDocumento({
            tipo: "circular",
            hoja: "orden",
            nombre: "Circular",
            titulo: "CIRCULAR DEL DÍA " + this.dia.numero,
            de: CORONEL,
            texto: texto,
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

    cifrarSlidex(doc, palabras) {
        const s = this.dia.slidex;
        if (!s) {
            return doc;
        }
        doc.slidex = palabras.map((palabra) => {
            const indice = SLIDEX_PALABRAS.indexOf(palabra);
            const fila = Math.floor(indice / SLIDEX_COLUMNAS);
            const columna = indice % SLIDEX_COLUMNAS;
            return { palabra: palabra, par: s.filas[fila] + s.columnas[columna] };
        });
        doc.textoPlano = textoSlidex(palabras);
        doc.texto = doc.slidex.map((p) => p.par).join(" ");
        return doc;
    }

    reporte(numero) {
        const d = this.dia;
        let texto;
        let lugar;
        let tanques;
        let palabras;
        if (numero === 1) {
            lugar = d.lugar1;
            tanques = d.tanques1;
            texto = "COLUMNA ENEMIGA DE " + tanques + " TANQUES VISTA CERCA DEL " + lugar.toUpperCase() + ". RUMBO SUR.";
            palabras = ["COLUMNA", "ENEMIGA", ...cifrasSlidex(tanques), "TANQUES", "VISTA EN", palabraLugar(lugar), "RUMBO SUR"];
        } else {
            lugar = d.lugar2;
            tanques = d.tanques2;
            if (d.numero >= 3) {
                texto = (d.lugar2 === d.lugar1 ? "LA COLUMNA DE " + tanques + " TANQUES SE PREPARA PARA ATACAR EN EL " : "LA COLUMNA DE " + tanques + " TANQUES AVANZA HACIA EL ") + lugar.toUpperCase() + ".";
                palabras = ["COLUMNA", "ENEMIGA", ...cifrasSlidex(tanques), "TANQUES", d.lugar2 === d.lugar1 ? "ATACARÁ" : "AVANZA HACIA", palabraLugar(lugar)];
            } else if (d.lugar2 === d.lugar1) {
                texto = "CORRIGE REPORTE ANTERIOR: SON " + tanques + " TANQUES, NO " + d.tanques1 + ". SIGUEN EN EL " + lugar.toUpperCase() + ".";
                palabras = ["CORRIGE", "SON", ...cifrasSlidex(tanques), "TANQUES", "NO", ...cifrasSlidex(d.tanques1), "SIGUE EN", palabraLugar(lugar)];
            } else {
                texto = "LA COLUMNA DE " + tanques + " TANQUES SE MOVIÓ AL " + lugar.toUpperCase() + ".";
                palabras = ["COLUMNA", "ENEMIGA", ...cifrasSlidex(tanques), "TANQUES", "SE MOVIÓ", palabraLugar(lugar)];
            }
        }
        const doc = crearDocumento({
            tipo: "reporte",
            hoja: d.numero >= 3 && numero === 2 ? "tira_flash" : "tira_teletipo",
            nombre: "Teletipo",
            titulo: "TELETIPO",
            texto: texto,
            bandeja: "G2",
            precedencia: d.numero >= 3 && numero === 2 ? "FLASH" : null,
            alArchivar: (d2, clave) => {
                if (clave === "G2") {
                    if (d2.slidex && !d2.estado.descifrado) {
                        this.escena.aviso("Sin descifrar: el mapa no cambia", 300, 200);
                    } else {
                        this.escena.verEnemigo(lugar, tanques);
                    }
                }
            }
        });
        doc.tanques = tanques;
        return this.cifrarSlidex(doc, palabras);
    }

    retirada(lugarNuevo) {
        const doc = crearDocumento({
            tipo: "reporte",
            hoja: "tira_teletipo",
            nombre: "Teletipo",
            titulo: "TELETIPO",
            texto: "LA COLUMNA ENEMIGA ABANDONÓ SU POSICIÓN ANTES DE QUE LLEGÁRAMOS. PARECÍAN SABERLO. AHORA ESTÁ EN EL " + lugarNuevo.toUpperCase() + ".",
            bandeja: "G2",
            alArchivar: (d2, clave) => {
                if (clave === "G2") {
                    if (d2.slidex && !d2.estado.descifrado) {
                        this.escena.aviso("Sin descifrar: el mapa no cambia", 300, 200);
                    } else {
                        this.escena.verEnemigo(lugarNuevo, null);
                    }
                }
            }
        });
        return this.cifrarSlidex(doc, ["COLUMNA", "ENEMIGA", "SE RETIRÓ", "LO SABÍAN", "AHORA EN", palabraLugar(lugarNuevo)]);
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
        const unidad = d.pedidoUnidad || d.orden.unidad;
        return crearDocumento({
            tipo: "combustible",
            precedencia: d.numero >= 3 ? "INMEDIATO" : null,
            hoja: "orden",
            nombre: "Pedido de combustible",
            titulo: "PEDIDO DE COMBUSTIBLE",
            de: "Teniente de la " + unidad + " Compañía",
            texto: "La " + unidad + " Compañía pide " + d.bidones + " bidones de gasolina. Sin ellos no podemos mover los camiones. Reserva del cuartel: " + d.reserva + " bidones.",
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
            texto: this.dia.orden.texto + (this.dia.orden.limite ? " Sellar, firmar y despachar YA." : " Cumplir hoy mismo. Sellar, firmar y despachar."),
            precedencia: this.dia.orden.limite ? "FLASH" : null,
            limite: this.dia.orden.limite || null,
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

    listaBigot() {
        const b = this.dia.bigot;
        const lineas = b.autorizados.map((a) => a.nombre + " ..... copia " + a.copia);
        return crearDocumento({
            tipo: "listaBigot",
            hoja: "orden",
            nombre: "Lista BIGOT",
            titulo: "LISTA BIGOT",
            de: "Comisario Vogt",
            texto: "Autorizados hoy:\n" + lineas.join("\n") + "\n\nSello vigente: " + b.sello,
            puntua: false
        });
    }

    carpeta(c) {
        const doc = crearDocumento({
            tipo: "carpeta",
            hoja: "carpeta_clasificada",
            nombre: "Carpeta BIGOT",
            titulo: "SECRETO · BIGOT",
            texto: c.contenido,
            sello: c.valida ? "APROBADO" : "DENEGADO",
            bandeja: c.valida ? "CAJA" : "G2"
        });
        doc.carpeta = c;
        return doc;
    }

    ordenRutina() {
        return crearDocumento({
            tipo: "ordenRutina",
            hoja: "orden",
            nombre: "Orden de rutina",
            titulo: "ORDEN DE RUTINA",
            de: CORONEL,
            texto: this.dia.ordenRutina.texto + " Sellar, firmar y despachar.",
            sello: "APROBADO",
            firma: true,
            despachable: true,
            alDespachar: (doc, via) => this.escena.enviarRutina(doc, via)
        });
    }

    emboscada() {
        const e = this.dia.emboscada;
        return crearDocumento({
            tipo: "emboscada",
            hoja: "tira_flash",
            nombre: "Aviso de emboscada",
            titulo: "FLASH",
            texto: "EMBOSCADA ANOCHE EN EL " + e.lugar.toUpperCase() + " CONTRA UNA PATRULLA DE LA 3.ª. " + e.bajas + " BAJAS. EL ENEMIGO SABÍA QUE ESTÁBAMOS AHÍ.",
            bandeja: "G3",
            precedencia: "FLASH"
        });
    }

    queja(q) {
        return crearDocumento({
            tipo: "queja",
            hoja: "carta",
            nombre: "Queja de " + q.de,
            titulo: "CORREO CIVIL",
            de: q.de,
            texto: q.texto,
            bandeja: "G1"
        });
    }

    cartaCensura(c) {
        return crearDocumento({
            tipo: "carta",
            hoja: "carta",
            nombre: "Carta de " + c.soldado,
            titulo: "CORREO DE CAMPAÑA",
            de: "Sdo. " + c.soldado,
            censura: true,
            frases: c.frases.map((f) => ({ texto: f.texto, prohibida: f.prohibida, motivo: f.motivo || null, lugar: f.lugar || null })),
            bandeja: "G1"
        });
    }

    noticia() {
        const n = this.dia.noticia;
        const unidad = n.unidad;
        let texto;
        if (n.resultado === "cumplida") {
            texto = n.tarde
                ? "La orden de ayer llegó al amanecer. La " + unidad + " Compañía ya está en el " + n.lugar + ". Sin novedad."
                : "La " + unidad + " Compañía pasó la noche en el " + n.lugar + ". Sin novedad.";
        } else if (n.resultado === "perdida") {
            texto = "La " + unidad + " Compañía nunca recibió la orden de ayer. El mensajero no apareció. Sigue en su posición.";
        } else if (n.resultado === "invalida") {
            texto = "Ayer la " + unidad + " Compañía rechazó una orden sin sello o sin firma. Que no se repita.";
        } else if (n.resultado === "tarde") {
            texto = "La orden de ayer llegó tarde. La " + unidad + " Compañía fue sorprendida antes de poder moverse.";
        } else if (n.resultado === "sinCombustible") {
            texto = "La " + unidad + " Compañía no pudo moverse: nunca le llegó la gasolina.";
        } else {
            texto = "La orden de ayer nunca salió de su mesa. El comisario ha sido informado.";
        }
        return crearDocumento({
            tipo: "noticia",
            hoja: "orden",
            nombre: "Informe de la noche",
            titulo: "INFORME DE LA NOCHE",
            de: CORONEL,
            texto: texto,
            bandeja: "G3",
            alArchivar: (doc, clave) => {
                if (clave === "G3" && n.resultado === "cumplida") {
                    const ficha = unidad === "2.ª" ? this.escena.ficha2 : this.escena.ficha3;
                    this.escena.moverFicha(ficha, LUGARES[n.lugar], unidad.replace(".", ""));
                }
            }
        });
    }

    parteDanos(b) {
        const partes = ["Bombardeo de las " + b.hora + "."];
        partes.push(b.apagada ? "El cuartel estaba a oscuras: las bombas cayeron en el patio y en los establos." : "El cuartel tenía luz: los aviones apuntaron bien. Impactos en el ala este y en el comedor.");
        partes.push("Bajas: " + b.bajas + (b.bajas === 1 ? " hombre." : " hombres."));
        if (b.quemados.length > 0) {
            partes.push("Papeles perdidos en el incendio: " + b.quemados.join(", ") + ".");
        }
        if (b.linea) {
            partes.push("La línea telefónica quedó cortada. Los zapadores ya la reparan.");
        }
        return crearDocumento({
            tipo: "danos",
            hoja: "orden",
            nombre: "Parte de daños",
            titulo: "PARTE DE DAÑOS",
            de: "Sargento de guardia",
            texto: partes.join(" "),
            bandeja: "G1",
            precedencia: "INMEDIATO"
        });
    }

    respuesta(texto, porTeletipo, alArchivar, porPaloma) {
        const unidad = this.dia.orden.unidad;
        const corto = porTeletipo || porPaloma;
        return crearDocumento({
            tipo: "informe",
            hoja: corto ? "tira_teletipo" : "orden",
            hojaMesa: porPaloma ? "tubo_mensaje" : null,
            nombre: "Informe de la " + unidad + " Compañía",
            titulo: porPaloma ? "PALOMA" : porTeletipo ? "TELETIPO" : "INFORME DE LA " + unidad + " COMPAÑÍA",
            de: "Teniente de la " + unidad + " Compañía",
            texto: corto ? texto.toUpperCase() : texto,
            bandeja: "G3",
            alArchivar: alArchivar
        });
    }
}
