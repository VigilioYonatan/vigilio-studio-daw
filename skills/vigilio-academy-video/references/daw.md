# Ejemplos con el DAW HTML

## Piano Roll y audio del mismo clip

Desde la carpeta de Vigilio Studio que contiene `index.html` y `tools/studio-test-page.cjs` usa Node con Playwright y Chromium instalados. El entorno de prueba acepta `VD_PW` como ruta al módulo Playwright si está fuera de las dependencias del proyecto. Verifica que el navegador abre y los recursos se sirven localmente. El helper aísla la sesión en una página temporal, bloquea los service workers y sirve los archivos del repositorio. Nunca ejecutes el generador en la pestaña de trabajo del usuario.

Guarda estos dos ejemplos en `mayor.json` y `menor.json` respectivamente.

```json
{"title":"Do mayor","bpm":96,"bars":1,"root":0,"scale":"major","instrument":"vpiano","notes":[[0,8,60,72],[0,8,64,72],[0,8,67,72]]}
```

```json
{"title":"Do menor","bpm":96,"bars":1,"root":0,"scale":"minor","instrument":"vpiano","notes":[[0,8,60,72],[0,8,63,72],[0,8,67,72]]}
```

```sh
node skills/vigilio-academy-video/scripts/piano.cjs mayor.json toma-A
node skills/vigilio-academy-video/scripts/piano.cjs menor.json toma-B
```

Si usas la copia instalada, sustituye la ruta del script por su ruta absoluta. Cada destino debe ser una carpeta nueva dentro de un directorio existente. Las salidas son `piano.png`, `audio.wav` a 48 kHz y `clip.json` con la configuración y los eventos. Son recursos para el montaje. El JSON no es un proyecto importable.

- Elige `serum` para Vigilio Synth por defecto o `vpiano` para el piano de concierto. En una comparación de timbre cambia solo el instrumento y equipara la sonoridad de reproducción.
- Usa entre 1 y 8 compases de 4/4 a tempo constante de 40 a 240 BPM. La raíz va de 0 (Do) a 11 (Si). Consulta `#vdPrScale` para los valores de escala de la versión activa. La escala guía el resaltado. Verifica las notas por separado.
- Cada una de las 1 a 256 notas lleva `[inicio, duración, altura MIDI, velocidad]`. Inicio y duración usan semicorcheas desde cero. En 4/4 hay 16 por compás. Do4 corresponde a 60. Velocidades de 1 a 127. Deja margen al final para el decaimiento, ya que el render corta al final del loop.
- Verifica el encuadre tras el ajuste de zoom. Si hay demasiadas octavas o compases, divide en planos y conserva las marcas de tiempo. La altura de cada fila y la posición del primer pulso se miden en la captura. Excluye el teclado y los márgenes al animar el cursor. Cada paso dura `15 / BPM` segundos si la unidad es la negra. Usa el mapa real del DAW si hay cambios de tempo o de compás.
- Comprueba nombre de instrumento, posiciones y duración con el JSON. Escucha el WAV. Si el ejercicio pide el preset de una clase, usa su preset y comprueba el resultado antes de atribuirlo al curso.

## Otras herramientas

Abre el HTML actual y confirma los selectores antes de automatizar. En una copia aislada, abre Academy desde `#vdAcademy`, localiza el panel `#vdLearn` y su raíz de sombra. Para teoría revisa también el marco `vdTheoryInline`. Usa los ejemplos del curso si el objetivo es explicar su práctica exacta. Documenta adaptaciones de tempo o instrumento.

- Para la vista de arreglo incluye `#vdArrRuler`, `#vdTrackHeads` y `#vdArrCanvas`. La pista y el compás deben poder localizarse en móvil.
- Para el Piano Roll revisa `#vdPrScroll`, `#vdRollKeys`, `#vdRollCanvas`, `#vdRollRuler` y `#vdRollVelCanvas`. La captura fija no graba gestos. Para enseñar un movimiento, registra el control real o identifica claramente la ilustración.
- Para Drum Rack, instrumentos o dinámica, reutiliza los gestos de las pruebas `tools/test-drum-channels.cjs` y `tools/test-dynamics-pro.cjs` cuando proceda. Selecciona la pista correcta y espera a que se dibujen controles y medidores antes de capturar.
- Si abres una copia de un proyecto, comprueba que se resolvieron las muestras y que el transporte, el loop y los efectos corresponden al fragmento. No guardes sobre el original. Cierra la sesión de prueba al terminar. No incluyas nombres de carpetas, datos del usuario o ventanas privadas.
