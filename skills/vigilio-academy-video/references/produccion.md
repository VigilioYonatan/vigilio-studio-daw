# Montaje y verificación

## Preparar

Guarda un directorio por clase con fuentes, guion, tomas, subtítulos y una salida versionada. Para cada plano registra tiempo, palabras exactas, audio, gesto, texto y resultado esperado. Conserva la pista seca de narración y cada ejemplo independiente.

1. Usa una voz propia o autorizada en español natural. Con Sound elige una voz ya disponible o pide permiso antes de guardar una nueva. Reutiliza la misma voz en la serie. No imites al presentador de referencia. Graba frases completas con pausas y cambios de intención. Escucha pronunciación de cifras y términos como BPM, MIDI, hook y brief.
2. Mide la voz final. Abre huecos limpios para escuchar las pruebas. Conserva ataques, respiraciones y colas naturales. No uses música de fondo que compita con el ejercicio. Empareja sonoridad percibida A/B con una ganancia global por toma, excepto cuando el volumen sea precisamente el tema. No normalices golpe por golpe.
3. Usa un reloj común para audio y video. Deriva el cursor, los pads y las teclas de los eventos del clip. Usa muestras del render para la onda, valores medidos para medidores y rotula todo esquema. Comprueba el primer y último ataque, latencia, posibles recortes y desfase acumulado.

## Diseño

- Para formato vertical, trabaja a 1080 × 1920 y 30 fps. Mantén textos esenciales lejos de los bordes y de las zonas tapadas por controles. Conserva las proporciones del DAW y amplía por regiones. Evita encoger la interfaz completa para que encaje.
- Usa fondo oscuro de rejilla sutil, títulos breves, tipo de alto contraste y un acento para la variable activa. Respeta colores del instrumento original. Refuerza diferencias con letras, etiquetas o contornos. Evita destellos, adornos continuos y cortes durante una comparación.
- Anima por significado. Una palabra entra cuando se pronuncia, la tecla se ilumina al sonar y una línea conecta causa y consecuencia. Deja leer antes de cambiar. Hasta dos líneas por subtítulo y frases cortadas por sentido. Revisa el tamaño en una pantalla pequeña. Si hay subtítulos incrustados, evita duplicarlos en el reproductor.
- Prueba los símbolos ♯, ♭ y ♮ en el render. Algunas fuentes muestran un recuadro en su lugar. Si el Piano Roll escribe sostenidos y la clase usa bemoles, coloca la equivalencia junto a la nota. Escucha todas las tomas juntas para detectar cambios de voz o palabras mal pronunciadas antes de exportar.
- La última imagen debe resolver el ejercicio. Deja decaer el último sonido y aplica un fundido breve solo si ayuda. Omite por completo la autopromoción.

## Entrega verificable

Exporta MP4 H.264, píxel yuv420p, audio AAC estéreo a 48 kHz y metadatos de reproducción al inicio. Conserva subtítulos UTF-8 y la mezcla sin pérdida. Como punto de partida para voz y pruebas breves usa de −16 a −14 LUFS integrados y deja margen de pico verdadero, por ejemplo −1,5 dBTP. Mide el resultado codificado y ajusta sin aplastar la dinámica de las pruebas.

```sh
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,sample_rate,channels,avg_frame_rate -of json clase.mp4
ffmpeg -v error -i clase.mp4 -f null -
ffmpeg -hide_banner -i clase.mp4 -af ebur128=peak=true -f null -
```

Reproduce el archivo final. Comprueba voz, ataque, cola, silencios, etiquetas y nitidez. Revisa al menos el inicio, el instante de cada cambio y el cierre en formato móvil. Verifica que los subtítulos coincidan y no anuncien la respuesta antes de la escucha. Prueba en mono si el ejemplo depende del estéreo. Corrige y repite las comprobaciones afectadas. Explica cualquier comprobación pendiente con precisión.

Si solicitan integración en Academy, asocia el recurso con el ID estable de la clase. Usa carga diferida, reproducción voluntaria, controles de teclado, subtítulos y alternativa textual. Al cambiar de clase detén y libera el audio. Comprueba temas, tamaño móvil y conservación del progreso, ejercicios y proyecto. No publiques ni modifiques el curso por el mero hecho de producir un video.
