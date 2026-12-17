# Montaje vertical y portada

## Orden visual aprobado

**Apertura.** Fondo del arreglo real con contraste reducido, desenfoque leve y ángulo discreto solo aquí. Arriba el símbolo V si corresponde, después el título grande en dos líneas, una línea segmentada de progreso y la portada cuadrada centrada **debajo del título**. Abajo BPM, género y analizador del audio que está sonando. Si usas el símbolo de este repositorio, comprueba `assets/brand/logo-dark.png` en la raíz. Mantén el símbolo fuera de la foto y omite el texto de marca. Respeta el título exacto, apóstrofos y versión. No añadas artista, VIP, remix ni créditos inventados.

**Demostración.** Cuenta cómo se construyó con frases breves. Ejemplo de ocho bloques de dos compases con audio de la sesión:

| Bloque | En pantalla | Qué escuchar |
| --- | --- | --- |
| 0 | Portada y título | Gancho de la mezcla |
| 1 | Guitarra con editor breve, o instrumento protagonista | Motivo reconocible |
| 2 | Lead, viento o sintetizador | Cambio de articulación o color |
| 3 | Bajo | Acción de la perilla que se muestra |
| 4 | Beat con rack cerrado | Relación Kick, Snare, Hats |
| 5 | Voz o respuesta instrumental | Frase recortada y su respuesta |
| 6 | FX | Transición real |
| 7 | Capas y mezcla | Cómo encajan antes del tema |

A 172 BPM en 4/4 son 22,326 segundos de introducción incluyendo la apertura. Es un ejemplo, no una duración fija. Si faltan voces o synth usa otra fuente de la canción o acorta la introducción. Si solo hay 30 s de video, elige un par de gestos y reserva tiempo para el resultado. Corta en ataques o finales de frase sin partir una palabra. Ajusta ganancias entre solos a oído y con medición de picos. Aplica microfundidos donde haya clics.

**Resultado.** Deja correr el tramo aprobado a velocidad real. Mantén Arrangement arriba y cambia principalmente el panel inferior. Selecciona plugins por frase según [instrumentos](instrumentos.md). Conserva la guitarra en los pasajes de punteo y rasgueo. Introduce el Piano Roll después de que se reconozca el instrumento. No interrumpas la música para insertar un tutorial.

**Final.** En los dos últimos compases o en la cola elegida, usa una caída suave a negro y a silencio, sin placa final. Para avance u entre 0 y 1 usa `g = (1 + cos(πu)) / 2` como ganancia lineal por muestra y factor visual por cuadro. Aplícalo después de componer todas las capas, incluida miniatura. Si ya existe un fundido aprobado, reutilízalo. Revisa el último cuadro y la cola decodificada.

## Plantilla del video de referencia

Coordenadas para 1080 × 1920. Escala proporcionalmente. Usa una prueba de teléfono y ajusta márgenes para los controles de la plataforma de destino.

| Área | Posición orientativa en píxeles |
| --- | --- |
| Apertura | V centrada y 112, título y 265–687, indicador y 744, arte 640 × 640 en x 220, y 808, BPM y 1528, analizador hasta y 1705 |
| Encabezado | V en x 67, BPM y género con espacio a la derecha, arte 114 × 114 en x 904, y 80 |
| Título permanente | Blanco, x 60, y 215–337. Ajusta el tamaño al título completo, sin deformar caracteres |
| Información | Sección a la izquierda, subtítulo centrado y compás a la derecha, y 349–404 |
| Transporte y arreglo | Play, pausa, BPM y compás entre y 406–485. Arrangement entre y 486–1061 |
| Instrumento | Etiqueta y 1062–1119, plugin o editor y 1120–1523 |
| Apoyo | Teclado, notación o señal y 1524–1797, margen inferior libre |

Fondo carbón, título condensado fuerte ligeramente inclinado, etiquetas cortas en inglés, números monoespaciados. Usa el color de la pista para orientar la mirada, menta para la palabra cantada y lima para el pulso de la apertura. Mantén contraste y tamaños estables. Revisa letras largas y evita colisiones con la miniatura o el contador. Si falta espacio quita un dato secundario. Reserva los efectos para entradas y salidas. Evita destellos continuos, plantillas genéricas y movimiento decorativo sobre la interfaz.

## Tratamiento de imágenes

- Usa la portada elegida por el usuario. Si todavía no la ha enviado, avanza con las capturas y un hueco de prueba. Distingue una propuesta de la foto aprobada.
- Inspecciona el original a escala completa. Guarda una copia limpia aparte. Cuando se pida, elimina los márgenes, franja de créditos, códigos o logos con recorte o edición autorizada. Conserva el motivo, horizonte y reflejo. Evita generar otra escena cuando basta con reencuadrar.
- Prepara una sola composición cuadrada de alta resolución sin estirar. Comprueba sus cuatro bordes y su lectura reducida. Deriva de ella tanto la imagen grande como la miniatura. Si el original es vertical, elige el centro óptico del motivo, no una coordenada fija heredada de otro video.
- Comprueba por separado portada, primer plugin, entrada vocal y final. En revisiones cambia solo la capa solicitada, conservando orden, tipografía y sincronización.
