# Brutocracy

Juego de escritorio en pixel art hecho con Phaser 3. Eres el escribiente de la 3.ª Compañía en una guerra ficticia inspirada en la WW2: todo te llega en papel, tarde, y a veces no llega.

Jugar: https://iftekimas.github.io/Brutocracy/

## Cómo se juega el Día 1

- Los papeles llegan por la ranura de la pared y por el teletipo a lo largo del día (06:00 a 20:00, unos 10 minutos reales).
- Toca un papel para leerlo. Ahí arrastra un sello (APROBADO o DENEGADO) y suéltalo sobre el papel; si es una orden, arrastra la pluma y firma a mano sobre la línea. Los sellos y la tinta no se borran.
- Arrastra cada papel a su bandeja: G1 Personal, G2 Inteligencia, G3 Operaciones, G4 Logística.
- Las órdenes firmadas se despachan arrastrándolas a la ranura (mensajero: lento y se puede perder) o al teletipo (rápido, pero el enemigo puede escucharlo).
- El mapa solo muestra lo que archivaste en G2 o G3. Cada ficha toma el color de la hora en que llegó su dato y se pone gris cuando el dato tiene más de 3 horas.
- El teléfono suena: contesta y responde con la cifra correcta. Si la línea está cortada, el teléfono y el teletipo no funcionan.
- A las 20:00 el diario de guerra muestra aciertos, errores y consecuencias.

Cada partida cambia: cifras, errores del parte, reportes, horas, clima, cortes de línea y lo que pasa con cada orden.

## Cómo abrirlo en tu PC

El navegador no carga las imágenes si abres `index.html` con doble clic. Hay que abrirlo con un servidor local:

- **VS Code:** extensión Live Server, clic derecho en `index.html` y "Open with Live Server".
- **Python:** en esta carpeta ejecuta `python -m http.server 8000` y abre http://localhost:8000

Para probar rápido, agrega `?rapido` a la dirección: el día pasa diez veces más rápido.

## Carpetas

- `index.html`: página del juego.
- `lib/phaser.min.js`: Phaser 3.90.
- `src/main.js`: configuración del juego.
- `src/datos.js`: lugares, nombres, clima y textos.
- `src/dia1.js`: genera un Día 1 distinto en cada partida.
- `src/documentos.js`: cómo es cada papel y qué pasa cuando lo sellas, archivas o despachas.
- `src/sonido.js`: sonidos hechos con código (sello, papel, teletipo, timbre, sirena).
- `src/escenas/Carga.js`: carga imágenes y fuentes.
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
