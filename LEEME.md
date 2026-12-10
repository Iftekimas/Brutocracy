# Brutocracy

Juego de escritorio en pixel art hecho con Phaser 3.

## Cómo abrirlo

El navegador no carga las imágenes si abres `index.html` con doble clic. Hay que abrirlo con un servidor local:

- **VS Code:** instala la extensión Live Server, abre esta carpeta, clic derecho en `index.html` y elige "Open with Live Server".
- **Python:** en esta carpeta ejecuta `python -m http.server 8000` y abre http://localhost:8000

## Qué hace por ahora

- Pantalla de 480×270 escalada a cualquier tamaño, en PC y en celular (en horizontal).
- Reloj de pared que avanza de 06:00 a 20:00 en unos 10 minutos reales.
- Mapa con 4 fichas que cambian de color cada vez que llega un reporte (color del sector de 5 minutos del reloj).
- Documentos que se arrastran por el escritorio, se amplían al tocarlos y se archivan al soltarlos en una bandeja.
- Al llegar las 20:00 sale "Fin del día 1".

## Carpetas

- `index.html`: página del juego.
- `lib/phaser.min.js`: Phaser 3.90, incluido para que funcione sin internet.
- `src/main.js`: configuración del juego.
- `src/escenas/Carga.js`: carga todas las imágenes.
- `src/escenas/Escritorio.js`: la escena principal.
- `assets/img/`: los assets limpios en PNG. Los documentos tienen dos versiones: la grande (al ampliar) y `_mesa` (sobre el escritorio).
- `herramientas/limpiar_assets.py`: el script que convirtió las imágenes de Gemini en estos PNG.

## Volver a limpiar assets

Necesita Python con `pip install opencv-python pillow scipy numpy`:

```
python herramientas/limpiar_assets.py ../Assets assets/img 16
```

El último número es cuántos colores usa cada asset. Para añadir un asset nuevo, agrega una línea en la función `main` del script con la clave del archivo de Gemini, el nombre final y el tamaño máximo.
