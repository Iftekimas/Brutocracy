# Brutocracy

Juego de escritorio en pixel art hecho con Phaser 3. Eres el escribiente de la 3.ª Compañía en una guerra ficticia inspirada en la WW2: todo te llega en papel, tarde, y a veces no llega.

Jugar: https://iftekimas.github.io/Brutocracy/

## Partida

Al abrir el juego aparece el menú: **Nueva partida** o **Continuar**. La partida se guarda en el navegador al empezar cada día y al terminarlo. Lo que pasa un día sigue al siguiente: los soldados, la gasolina de reserva, dónde quedó el enemigo, lo que sabías en el mapa (llega en gris porque ya es viejo) y qué pasó con tu orden, que te cuenta el "Informe de la noche". En el diario de guerra puedes pasar al día siguiente o repetir el día.

La demo tiene 5 días y un final: al terminar el Día 5, el alto mando revisa tu hoja de servicio y decide si te asciende, te amonesta, te manda al frente o te arresta.

## Día 3: FLASH y palomas

- Lo de ayer se paga: si en el Día 2 dejaste pasar datos en las cartas, llega un FLASH de emboscada y el parte trae más bajas. Si tachaste de más, llegan quejas de las familias.
- Los papeles urgentes llevan una etiqueta encima con los minutos que quedan: **FLASH** (40 min) e **INMEDIATO** (90 min). Si los archivas tarde, cuenta como error.
- La orden del día es una **retirada FLASH**: tiene que llegar a la 2.ª Compañía antes de la hora del ataque. El mensajero tarda más de una hora, el teletipo es rápido si hay línea y la paloma vuela aunque la corten.
- Las órdenes tienen un tercer sello, **FLASH**: por teletipo salen en 5-10 min en vez de 15-30. Si se lo pones a la orden de rutina, saturas el teletipo una hora y el comisario lo anota.
- **Palomas**: arrastra una orden sellada y firmada a la jaula. Hay 3 por partida (la etiqueta de la jaula dice cuántas quedan) y algunas se pierden con mal clima.

## Día 4: secretos BIGOT

- Por la mañana llega la **lista BIGOT**: quién puede recibir secretos hoy, con qué número de copia, y el color del sello vigente.
- Llegan **carpetas clasificadas**. Ábrelas y compara: el nombre exacto (cuidado con los nombres casi iguales), el número de copia y el color del sello.
- Si todo coincide: sello APROBADO y arrástrala a la **caja fuerte** (esquina inferior derecha). Si algo falla: DENEGADO y a G2.
- Un secreto sobre la mesa al final del día, una carpeta buena fuera de la caja o una falsa guardada como buena cuentan como secreto mal guardado: al día siguiente el comisario te interroga 30 minutos.
- Un mensaje interceptado avisa a nombre de quién llega la carpeta falsa.
- La mitad de las veces hay un **bombardeo ligero** (ver abajo): menos bombas, menos bajas y no corta la línea.

## Día 5: firma del comisario y bombardeo

- Toda orden necesita la **segunda firma de Vogt**. Sella y firma la orden, ábrela y pulsa PEDIR FIRMA VOGT: se la lleva y la devuelve entre 20 y 40 minutos después. Sin su firma, la tropa la rechaza.
- La orden del día es FLASH: defender un lugar antes de la hora del ataque, así que el tiempo de Vogt cuenta.
- A media jornada hay un **bombardeo** (ver abajo).

## Bombardeos

1. **Alerta aérea.** Suena la sirena, aparece el aviso y la lámpara de la mesa parpadea con un marco. Tienes unos 9 segundos para **tocar la lámpara** y apagar la luz. El reloj no corre mientras habla el comisario.
2. **Impactos.** Silbido de cada bomba, explosión, destello, temblor y polvo que cae del techo. Al primer impacto cercano se raja la pared y el emblema queda torcido para el resto del día.
3. **Daños.**
   - Con la luz apagada: 4 bombas, casi todas lejos, 1 a 3 bajas y 20 minutos en el refugio.
   - Con la luz encendida: 7 bombas, casi todas encima, 5 a 10 bajas, 40 minutos en el refugio. Si nadie te avisó, se queman 1 o 2 papeles de la mesa (cuentan como error) y puede morir una paloma.
   - Si nadie te avisó (no descifraste el mensaje interceptado), los papeles se revuelven por la mesa. Si te avisaron, estaban en el refugio.
   - La línea queda cortada 90 a 120 minutos, salvo que tuvieras el aviso y apagaras la luz.
4. **Apagón:** las bombas cortan la luz. Todo queda a oscuras y el ratón (o el dedo, con la luz un poco por encima para que no la tape) es una linterna pequeña: hay que buscar y leer los papeles con ella. Dura 45 a 60 minutos si apagaste la lámpara, 75 a 100 si no, y 30 a 45 en el bombardeo ligero. Más adelante se podrá ir al panel eléctrico a arreglarla.
5. Poco después llega el **parte de daños** (INMEDIATO, va a G1) con las bajas y lo que se perdió.

Las bajas se restan de los efectivos del día siguiente, salen en el diario y cuentan en la resolución final (un punto menos por baja).

## Final

Después del diario del Día 5 aparece la **resolución del alto mando** con tu hoja de servicio: aciertos de cada día, datos filtrados, secretos mal guardados, órdenes que no se cumplieron, abusos del FLASH y bajas en bombardeos. Suena un remate distinto para ascenso, amonestación o castigo. Desde el menú puedes volver a verla o empezar una partida nueva.

## Música

- Hecha con `herramientas/componer_musica.py` (Python con numpy y scipy, más ffmpeg). Escribe `assets/musica/*.ogg` y `.mp3`.
- **Menú y resolución final:** marcha militar en re menor. **Escritorio:** música de oficina con reloj, pizzicato y piano, con una **capa de tensión** (cuerdas y timbales) de la misma duración que se mezcla encima cuando hay un FLASH pendiente, suena el teléfono, se acaba el plazo de la orden o hay alerta aérea. Durante las bombas la música se calla. **Diario (resumen del día):** vals en re menor con armonio. **Final:** remate de ascenso, amonestación o castigo y luego la marcha.
- El botón del parlante silencia todo. El volumen se ajusta en la pausa.

## Pausa

- **Esc** o **P** en el computador, o el botón **II** arriba a la derecha (en pantallas táctiles los tres botones de la esquina son más grandes). En pantalla completa, el primer Esc lo usa el navegador para salir de pantalla completa; ahí usa P.
- Volumen de la música y de los efectos (10 niveles, 0 = apagado; se guarda), continuar, reiniciar el día y salir al menú. Reiniciar o salir piden un segundo toque, porque se pierde lo hecho en el día.
- En el menú, el diario y la resolución la pausa solo trae el volumen. El menú también tiene "Créditos".

## Sonido y sin internet

- Ambiente: lluvia, viento con niebla o nieve, artillería lejana (más seguida cada día) y una máquina de escribir en la otra sala. El botón del parlante, arriba a la derecha, lo silencia y se recuerda.
- Todos los efectos principales son grabaciones (`assets/sonidos/`), armadas con `herramientas/componer_sonidos.py` desde los recortes de `fuentes/sonidos/`: sirena en bucle, bombas (silbido + dos explosiones), artillería, teléfono, máquina de escribir, teletipo con campana, palomas, papel, sello y cerrojo. Autores y licencias en `CREDITOS.md`. La lluvia, el viento y los clics siguen hechos con código.
- Para agregar una grabación nueva: guardarla en `fuentes/sonidos/`, correr `python herramientas/preparar_sonidos.py fuentes/sonidos/archivo.wav clave inicio duracion` y agregar la clave a `SONIDOS_GRABADOS` en `src/sonido.js`. Claves que el juego ya usa si existen: sirena, bomba, bomba_lejana, artilleria, telefono, maquina, campana, paloma, papel_1 a papel_3, sello, cerrojo. Si un archivo no está, se usa el sonido hecho con código.
- El sonido sigue aunque la ventana pierda el foco (por ejemplo, al escribir en otro panel); se detiene cuando la pestaña queda oculta.
- `sw.js` guarda el juego en el teléfono: después de abrirlo una vez con internet, funciona sin conexión. Si agregas o quitas archivos, corre `python herramientas/actualizar_sw.py` para actualizar la lista.

## Pantallas anchas

En celulares y pantallas más anchas que 16:9 no quedan franjas negras: la pared y el escritorio se alargan hacia los lados. En ese espacio puedes dejar papeles, y si cabe aparecen un calendario con el día, una chuleta de las bandejas y, desde el Día 2, la nota de censura.

## Pantalla completa y celular

- Botón de pantalla completa arriba a la derecha (PC, Android y iPad).
- En iPhone Safari no deja poner pantalla completa a una página. Para jugar sin las barras: botón Compartir → "Agregar a inicio" y abrir Brutocracy desde ese ícono. Se abre como app, apaisado y sin barras.
- `manifest.json` y `assets/iconos/` hacen que se pueda instalar como app.

## Cómo se juega el Día 1

El Día 1 es un tutorial: el comisario Vogt explica cada cosa la primera vez que aparece (el reloj se detiene mientras habla), cada papel trae una nota con dónde va y por qué, la bandeja correcta brilla mientras arrastras, y si lo sueltas en el lugar equivocado te lo devuelve explicando el error. Se puede saltar con "Saltar tutorial" y volver a activar en el diario de guerra.

- Los papeles llegan por la ranura de la pared y por el teletipo a lo largo del día (06:00 a 20:00). Si no tienes nada pendiente en la mesa, el reloj corre 4 veces más rápido (verás » junto a la hora).
- Toca un papel para leerlo. Ahí arrastra un sello (APROBADO o DENEGADO) y suéltalo sobre el papel; si es una orden, arrastra la pluma y firma a mano sobre la línea. Los sellos y la tinta no se borran.
- Arrastra cada papel a su bandeja: G1 Personal, G2 Inteligencia, G3 Operaciones, G4 Logística.
- Las órdenes firmadas se despachan arrastrándolas a la ranura (mensajero: lento y se puede perder) o al teletipo (rápido, pero el enemigo puede escucharlo).
- El mapa solo muestra lo que archivaste en G2 o G3. Cada ficha toma el color de la hora en que llegó su dato y se pone gris cuando el dato tiene más de 3 horas.
- Llegan mensajes enemigos interceptados por el teletipo. El libro de claves (abajo a la izquierda) tiene una clave por cada día de la semana: busca la de hoy, abre el mensaje, gira el disco con < y > hasta esa letra y pulsa PROBAR. Cada clave equivocada cuesta 20 minutos y a la tercera el mensaje se arruina. Si lo descifras y lo archivas en G2 te adelantas al enemigo: ves hacia dónde va su columna o frustras el sabotaje de la línea.
- El teléfono suena: contesta y responde con la cifra correcta. Si la línea está cortada, el teléfono y el teletipo no funcionan.
- A las 20:00 el diario de guerra muestra aciertos, errores y consecuencias.

Cada partida cambia: cifras, errores del parte, reportes, horas, clima, cortes de línea y lo que pasa con cada orden.

## Tarjeta de cifrado (desde el Día 2)

- Los teletipos de nuestras tropas (reportes del frente y la retirada) llegan cifrados en pares de letras, como la tarjeta Slidex del ejército británico.
- Al abrir uno aparece la tarjeta: 10 filas × 5 columnas de palabras fijas. Las letras de filas y columnas (las "tiras del día") cambian cada día.
- Cada par es fila + columna: toca en orden la casilla de cada par (o toca un hueco para corregirlo) y pulsa PROBAR. Cada error cuesta 20 minutos y marca en rojo los pares mal buscados; al tercer error el mensaje queda arruinado.
- Descifrado y archivado en G2, mueve el mapa. Sin descifrar, G2 lo archiva pero el mapa no cambia. El diario cuenta cada teletipo descifrado o no.

## Día 2: censura de cartas

Llegan cartas de soldados. Ábrelas y arrastra el rotulador a lo largo de una frase para tacharla. Se tacha: nombres de lugares, cifras de hombres, tanques, armas o bajas, y planes de movimiento. El resto se deja (si tachas de más, baja la moral). La tinta no se borra. Después archiva la carta en G1. Lo que dejes pasar sale en el correo y el enemigo lo lee.

## Cómo abrirlo en tu PC

El navegador no carga las imágenes si abres `index.html` con doble clic. Hay que abrirlo con un servidor local:

- **VS Code:** extensión Live Server, clic derecho en `index.html` y "Open with Live Server".
- **Python:** en esta carpeta ejecuta `python -m http.server 8000` y abre http://localhost:8000

Para probar rápido, agrega `?rapido` a la dirección: el día pasa diez veces más rápido. Con `?sintutorial` se apaga el tutorial y con `?dia=2` saltas directo a un día (partida de prueba, no se guarda). Con `?dia=4&bombardeo` el Día 4 siempre trae bombardeo. Se pueden juntar: `?rapido&dia=2`.

## Carpetas

- `index.html`: página del juego.
- `lib/phaser.min.js`: Phaser 3.90.
- `src/main.js`: configuración del juego.
- `src/datos.js`: lugares, nombres, clima, textos y el cifrado César del disco.
- `src/pantalla.js`: ajusta el ancho a la pantalla (480 a 640) y dibuja los lados extra de pared y mesa.
- `src/dias.js`: genera cada día a partir de la partida (y las cartas a censurar).
- `src/partida.js`: partida nueva, guardar y cargar en el navegador.
- `src/documentos.js`: cómo es cada papel y qué pasa cuando lo sellas, archivas o despachas.
- `src/sonido.js`: efectos (grabaciones de `assets/sonidos/` y, si faltan, sonidos hechos con código).
- `src/musica.js`: música con capa de tensión, lista de piezas del escritorio y fundidos.
- `src/escenas/Pausa.js`: pausa, volumen y créditos.
- `src/tutorial.js`: el tutorial del comisario Vogt (textos, notas de cada papel y correcciones).
- `src/escenas/Carga.js`: carga imágenes, música, efectos y fuentes.
- `src/escenas/Menu.js`: menú de inicio.
- `src/escenas/Final.js`: resolución del alto mando al terminar el Día 5.
- `src/escenas/Escritorio.js`: la escena principal.
- `src/escenas/Diario.js`: el diario de guerra al final del día.
- `assets/img/`: los assets en PNG. Los documentos tienen versión grande y `_mesa`.
- `assets/fuentes/`: fuentes pixel Tiny5 y Silkscreen (licencia OFL, incluida).
- `assets/musica/` y `assets/sonidos/`: música y efectos en OGG y MP3.
- `herramientas/componer_musica.py`, `componer_sonidos.py` y `preparar_sonidos.py`: fabrican la música, los efectos y convierten grabaciones.
- `fuentes/sonidos/`: grabaciones originales (no las carga el juego). `CREDITOS.md`: de dónde salió cada sonido.
- `herramientas/limpiar_assets.py`: el script que convirtió las imágenes de Gemini en estos PNG.
- `herramientas/actualizar_sw.py`: actualiza la lista de archivos que se guardan para jugar sin internet.

## Volver a limpiar assets

Necesita Python con `pip install opencv-python pillow scipy numpy`:

```
python herramientas/limpiar_assets.py ../Assets assets/img 16
```
