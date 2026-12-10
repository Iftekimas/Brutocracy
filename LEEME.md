# Brutocracy

Juego de escritorio en pixel art hecho con Phaser 3. Eres el escribiente de la 3.ª Compañía en una guerra ficticia inspirada en la WW2: todo te llega en papel, tarde, y a veces no llega.

Jugar: https://iftekimas.github.io/Brutocracy/

## Partida

Al abrir el juego aparece el menú: **Nueva partida** o **Continuar**. La partida se guarda en el navegador al empezar cada día y al terminarlo. Lo que pasa un día sigue al siguiente: los soldados, la gasolina de reserva, dónde quedó el enemigo, lo que sabías en el mapa (llega en gris porque ya es viejo) y qué pasó con tu orden, que te cuenta el "Informe de la noche". En el diario de guerra puedes pasar al día siguiente o repetir el día.

Por ahora hay 2 días escritos.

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

## Día 2: censura de cartas

Llegan cartas de soldados. Ábrelas y arrastra el rotulador a lo largo de una frase para tacharla. Se tacha: nombres de lugares, cifras de hombres, tanques, armas o bajas, y planes de movimiento. El resto se deja (si tachas de más, baja la moral). La tinta no se borra. Después archiva la carta en G1. Lo que dejes pasar sale en el correo y el enemigo lo lee.

## Cómo abrirlo en tu PC

El navegador no carga las imágenes si abres `index.html` con doble clic. Hay que abrirlo con un servidor local:

- **VS Code:** extensión Live Server, clic derecho en `index.html` y "Open with Live Server".
- **Python:** en esta carpeta ejecuta `python -m http.server 8000` y abre http://localhost:8000

Para probar rápido, agrega `?rapido` a la dirección: el día pasa diez veces más rápido. Con `?sintutorial` se apaga el tutorial y con `?dia=2` saltas directo a un día (partida de prueba, no se guarda). Se pueden juntar: `?rapido&dia=2`.

## Carpetas

- `index.html`: página del juego.
- `lib/phaser.min.js`: Phaser 3.90.
- `src/main.js`: configuración del juego.
- `src/datos.js`: lugares, nombres, clima, textos y el cifrado César del disco.
- `src/pantalla.js`: ajusta el ancho a la pantalla (480 a 640) y dibuja los lados extra de pared y mesa.
- `src/dias.js`: genera cada día a partir de la partida (y las cartas a censurar).
- `src/partida.js`: partida nueva, guardar y cargar en el navegador.
- `src/documentos.js`: cómo es cada papel y qué pasa cuando lo sellas, archivas o despachas.
- `src/sonido.js`: sonidos hechos con código (sello, papel, teletipo, timbre, sirena).
- `src/tutorial.js`: el tutorial del comisario Vogt (textos, notas de cada papel y correcciones).
- `src/escenas/Carga.js`: carga imágenes y fuentes.
- `src/escenas/Menu.js`: menú de inicio.
- `src/escenas/Escritorio.js`: la escena principal.
- `src/escenas/Diario.js`: el diario de guerra al final del día.
- `assets/img/`: los assets en PNG. Los documentos tienen versión grande y `_mesa`.
- `assets/fuentes/`: fuentes pixel Tiny5 y Silkscreen (licencia OFL, incluida).
- `herramientas/limpiar_assets.py`: el script que convirtió las imágenes de Gemini en estos PNG.

## Volver a limpiar assets

Necesita Python con `pip install opencv-python pillow scipy numpy`:

```
python herramientas/limpiar_assets.py ../Assets assets/img 16
```
