# Exportación y control de calidad

## Preset vertical

Usa Python 3.10+ con FFmpeg y FFprobe en PATH. Los ejemplos parten de la carpeta que contiene SKILL.md. Ejecuta el programa sin cargar su código en el contexto. Pon las fuentes y las salidas en una carpeta de trabajo privada.

```sh
python -X utf8 scripts/video.py plan 172 --meter 4/4 --bars 2 --blocks 8
python -X utf8 scripts/video.py export "montaje.mov" "mezcla.wav" "entrega-v2" --fade
python -X utf8 scripts/video.py check "entrega-v2/Mobile.mp4" --same-audio "entrega-v2/Master.mp4" --fade
```

- **plan** calcula tiempo, primer cuadro y muestra de cada corte desde el origen. BPM en negras. Sirve para una introducción a tempo fijo. La última fila indica dónde empieza la canción. En el ejemplo, cuadro 1340 y muestra 1071628.
- **export** toma un montaje ya terminado de 1080 × 1920 a 60 fps, preferiblemente sin pérdida, y un audio estéreo alineado a 48 kHz. Ambos deben partir del mismo cero con la duración prevista. Usa la primera pista de video de la primera fuente y el primer audio de la segunda. Incluye gestos, portada, textos, karaoke, mezcla de demostraciones y fundidos antes del comando. Puedes pasar un MP4 con el audio aprobado como segunda fuente para reutilizar su AAC intacto.
- Genera Master.mp4 y Mobile.mp4 en paralelo desde el mismo montaje. Usa H.264, yuv420p, BT.709 para un montaje SDR preparado en ese espacio, inicio rápido y AAC. Conserva los originales sin pérdida. La salida Master es un máster de distribución comprimido. Con CPU usa libx264 CRF 16 y 20. Con NVIDIA compatible añade `--nvenc` para CQ 16 y 21. Comprueba compatibilidad con una prueba corta. Si falla, corrige la causa antes de repetir y usa otra carpeta. Evita sobrescribir resultados.
- **check** lee los tiempos de todos los cuadros, cuenta cuadros, valida formato, decodifica el audio y comprueba la diferencia de inicio y duración contra un cuadro. `--same-audio` compara bytes comprimidos, útil para AAC copiado. No compara sonoridad ni exige que WAV y AAC coincidan bit a bit. `--fade` comprueba el último cuadro reducido y el último milisegundo de audio. No crea el fundido ni acredita que sea gradual.

## Qué verificar viendo y escuchando el resultado

| Comprobación | Prueba y corrección |
| --- | --- |
| Portada | Extrae la apertura, primer plugin y voz. Título antes de la imagen, miniatura limpia y margen suficiente. Revisa también el teléfono a tamaño real. |
| Arrangement | Sigue una frase entera a velocidad normal. Compara cursor con el inicio de clip y la salida audible. Si salta, revisa tiempos de captura, scroll y frames repetidos. |
| Plugin | Contrasta la instancia, nota y parámetro con el proyecto. Escucha si el gesto tiene efecto. Si no, revisa bypass, rutas y automatización. |
| Guitarra o viento | Verifica una nota y un acorde o respuesta. Los indicadores deben seguir esa pista. Si la posición no se conoce, muestra altura y omite la digitación dudosa. |
| Piano Roll | Contrasta las notas visibles, sus ataques, duración, Velocity y los límites del clip. Incluye ambas mitades de un cambio de página. |
| Audio | Escucha la apertura, cada unión, primer y último golpe, voz, drop y cola en el MP4. Mide picos después del AAC. Si hay saturación, corrige la fuente y exporta de nuevo. |
| Final | Revisa varios cuadros del último compás y escucha la curva. Todo debe desvanecerse, incluidos indicadores y textos. No añadas un logo de despedida. |

Para comprobar sonoridad y pico real estimado puedes usar `ffmpeg -hide_banner -i "entrega-v2/Mobile.mp4" -vn -af ebur128=peak=true -f null -` y leer el resumen. No normalices automáticamente una mezcla aprobada. Si el audio cambia tras la compresión, compara fragmentos alineados compensando el retardo del códec. Distingue recortes, desfases y diferencias de nivel.

Para una muestra visual, `ffmpeg -n -ss 00:00:35 -i "entrega-v2/Mobile.mp4" -frames:v 1 -vf scale=405:720 "muestra.png"`. Sustituye el tiempo por una toma representativa. Selecciona portada, instrumento y voz para la vista previa. No envíes una captura de otro render.

Entrega enlaces a los archivos de la versión correcta, duración, formato y comprobaciones realizadas. Señala cualquier limitación de escucha, letra, captura o sincronía. Un hash correcto no valida la interpretación musical. Los umbrales técnicos tampoco demuestran por sí solos que se vea natural.
