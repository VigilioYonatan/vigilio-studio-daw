# Exportación y control de calidad

## Preset vertical

Usa Python 3.10+ con FFmpeg y FFprobe en PATH. Los ejemplos parten de la carpeta que contiene SKILL.md. Ejecuta el programa sin cargar su código en el contexto. Pon las fuentes y las salidas en una carpeta de trabajo privada. Antes del render estima el espacio de ambas salidas y los temporales. Si queda poco, usa una sola pasada con dos salidas o transmite los cuadros al codificador. Conserva calidad, sesiones y entregas previas.

```sh
python -X utf8 scripts/video.py plan 172 --meter 4/4 --bars 2 --blocks 8
python -X utf8 scripts/video.py export "montaje.mov" "mezcla.wav" "entrega-v2" --fade
python -X utf8 scripts/video.py check "entrega-v2/Mobile.mp4" --same-audio "entrega-v2/Master.mp4" --fade
```

- **plan** calcula tiempo, primer cuadro y muestra de cada corte desde el origen. BPM en negras. Sirve para una introducción a tempo fijo. La última fila indica dónde empieza la canción. En el ejemplo, cuadro 1340 y muestra 1071628.
- **export** toma un montaje ya terminado de 1080 × 1920 a 60 fps, preferiblemente sin pérdida, y un audio estéreo alineado a 48 kHz. Ambos deben partir del mismo cero con la duración prevista. Usa la primera pista de video de la primera fuente y el primer audio de la segunda. Incluye gestos, portada, textos, karaoke, mezcla de demostraciones y fundidos antes del comando. Puedes pasar un MP4 con el audio aprobado como segunda fuente para reutilizar su AAC intacto.
- Genera Master.mp4 y Mobile.mp4 en paralelo desde el mismo montaje. Usa H.264, yuv420p, BT.709 para un montaje SDR preparado en ese espacio, inicio rápido y AAC. Conserva los originales sin pérdida. La salida Master es un máster de distribución comprimido. Con CPU usa libx264 CRF 16 y 20. Con NVIDIA compatible añade `--nvenc` para CQ 16 y 21. Comprueba compatibilidad con una prueba corta. Si falla, corrige la causa antes de repetir y usa otra carpeta. Evita sobrescribir resultados.
- **check** lee los tiempos de todos los cuadros, cuenta cuadros, valida formato, decodifica el audio y comprueba la diferencia de inicio y duración contra un cuadro. `--same-audio` compara bytes comprimidos, útil para AAC copiado. No compara sonoridad ni exige que WAV y AAC coincidan bit a bit. `--fade` comprueba el último cuadro reducido y el último milisegundo de audio. No crea el fundido ni acredita que sea gradual.

El perfil de `video.py` es vertical. Para un cuadrado prepara un encuadre propio, por ejemplo 1440 × 1440, y comprueba sus dimensiones por separado. No fuerces un archivo cuadrado por el validador vertical. Si usas otro método por falta de FFprobe, informa de las comprobaciones que realmente ejecutaste.

## Qué verificar viendo y escuchando el resultado

| Comprobación | Prueba y corrección |
| --- | --- |
| Portada | Revisa la apertura, el paso al DAW, el primer plugin, la voz y el cierre en cada formato a tamaño de teléfono. En la apertura hay una imagen debajo del título. Después solo queda la miniatura superior derecha. Descarta portadas repetidas. Una ventana de actuación solicitada puede compartir la fila del mástil. |
| Arrangement | Sigue una frase y un cambio de grupo. Verifica que la batería aparezca una sola vez, fija bajo la regla. Comprueba que sus golpes y los clips inferiores compartan cursor y reloj. En los extremos comprueba el avance del cursor aunque la cuadrícula se detenga. |
| Plugin | Contrasta la instancia, nota y parámetro con el proyecto. Escucha si el gesto tiene efecto. Si no, revisa bypass, rutas y automatización. |
| Vigilio Synth | En el MP4 a tamaño de teléfono, primero sin audio, identifica por el rótulo qué control cambió y comprueba cursor, curva y valor. Después escucha la misma frase y confirma que cada gesto rotulado tiene un efecto audible. Corrige textos cortados o que tapen perillas, notas o subtítulos. |
| Guitarra o viento | Verifica una nota y un acorde o respuesta. Los indicadores deben seguir esa pista. En guitarra compara varios cuadros del ataque y el reposo. Distingue digitación registrada, inferida y desconocida. |
| Piano Roll | Contrasta las notas visibles, sus ataques, duración, Velocity y los límites del clip. Incluye ambas mitades de un cambio de página. |
| Demo continua | Comprueba en el MP4 dos compases a cada lado del relevo. El cursor continúa y la mezcla limpia coincide con la misma frase del WAV. Comprueba que no se superpongan demos, ecos o ataques al cambiar de vista. |
| Teoría | Contrasta una nota, un acorde o un intervalo y una pausa con el MIDI audible. Comprueba el contratiempo si lo rotulas. |
| Videoclip | Comprueba entrada, respiración, cambio de línea y salida. En los instrumentales vuelve al DAW. Si la actuación difiere, revisa varias anclas y explica la precisión alcanzada. |
| Audio | Escucha la apertura, cada unión, primer y último golpe, voz, drop y cola en el MP4. Mide picos después del AAC. Si hay saturación, corrige la fuente y exporta de nuevo. |
| Revisión | Compara la voz con la toma aprobada. Verifica los cortes con el [mapa de tiempos](revisiones.md) y escucha varios segundos a cada lado. Revisa el primer golpe posterior y una frase lejana para descartar deriva. |
| Final | Revisa varios cuadros del último compás y escucha la curva. Todo debe desvanecerse, incluidos indicadores y textos. No añadas un logo de despedida. |

Para comprobar sonoridad y pico real estimado puedes usar `ffmpeg -hide_banner -i "entrega-v2/Mobile.mp4" -vn -af ebur128=peak=true -f null -` y leer el resumen. No normalices automáticamente una mezcla aprobada. Si el audio cambia tras la compresión, compara fragmentos alineados compensando el retardo del códec. Distingue recortes, desfases y diferencias de nivel.

## Revisiones del archivo final

- **Picos tras codificar.** Un pico de muestra inferior a 0 dBFS puede coexistir con un pico real estimado superior a 0 dBTP. Si hace falta margen, ajusta la ganancia desde la fuente sin pérdida y vuelve a medir el AAC decodificado. Si solo cambia el nivel y los gráficos siguen siendo válidos, copia el video sin recomprimir y sustituye únicamente el audio. Si hay medidores absolutos afectados, actualízalos. Verifica el resultado en cada formato.
- **Fundidos y cursor.** Si una comprobación por brillo marca un fallo durante una transición, contrasta la posición prevista con los cuadros vecinos y la curva de opacidad aplicada. Distingue un cursor atenuado de uno desplazado. No descartes la transición completa ni rebajes el umbral global para aprobarla. Un cuadro negro no demuestra sincronía.
- **Alcance de la prueba.** Separa recuento de cuadros, control automático de posición, revisión visual y escucha. Indica qué tramos se inspeccionaron. No describas una comparación de archivos, un recuento de cuadros o una correlación como escucha completa o validación de derechos.
- **Entrega.** Para un cambio localizado, incluye una vista previa con contexto del MP4 definitivo. Comprueba que los enlaces apuntan a la edición correcta y que la copia final conserva el contenido del archivo validado. No sustituyas la versión anterior ni publiques en la plataforma sin autorización.

Para una muestra visual, `ffmpeg -n -ss 00:00:35 -i "entrega-v2/Mobile.mp4" -frames:v 1 -vf scale=405:720 "muestra.png"`. Sustituye el tiempo por una toma representativa. Selecciona portada, instrumento y voz para la vista previa. No envíes una captura de otro render.

Entrega enlaces a los archivos de la versión correcta, duración, formato y comprobaciones realizadas. Señala cualquier limitación de escucha, letra, captura o sincronía. Un hash correcto no valida la interpretación musical. Los umbrales técnicos tampoco demuestran por sí solos que se vea natural.
