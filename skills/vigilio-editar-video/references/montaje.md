# Montaje vertical, cuadrado y portada

## Orden visual aprobado

**Apertura.** Fondo del arreglo real con contraste reducido, desenfoque leve y ángulo discreto solo aquí. Arriba el símbolo V si corresponde, después el título grande en dos líneas, una línea segmentada de progreso y la portada cuadrada centrada **debajo del título**. Abajo BPM, género y analizador del audio que está sonando. Si usas el símbolo de este repositorio, comprueba `assets/brand/logo-dark.png` en la raíz. Mantén el símbolo fuera de la foto y omite el texto de marca. Respeta el título exacto, apóstrofos y versión. No añadas artista, VIP, remix ni créditos inventados.

**Una sola portada por cuadro.** Al entrar el transporte, retira la imagen central y deja únicamente la miniatura superior derecha. Si animas el cambio de posición, mueve una sola instancia. Aplica la misma regla en 9:16 y 1:1. Si hay una foto y un videoclip del mismo motivo, elige una fuente para esa posición. No añadas una segunda ventana de video, un reflejo o una copia de la portada junto a los medidores.

## Demo continua

Trabaja hacia atrás desde la frase que debe seguir sonando. Escucha unos compases antes y después de la unión. Si el usuario fija el tiempo final, identifica si habla del archivo de salida o de la canción. En una toma continua a velocidad normal, con origen musical `O`, usa `t_proyecto = O + t_video` desde la portada. Cambiar de instrumento o de mezcla deja intacto este reloj. Si la portada lleva otro gancho, calcula el origen desde el primer punto continuo.

Ejemplo de una edición a 109 BPM. Las marcas se adaptan a los ataques de cada tema.

| Video | Proyecto | Imagen y audio |
| --- | --- | --- |
| 00:00–00:03 | 00:10,66–00:13,66 | Portada y gancho |
| 00:03–00:05,24 | 00:13,66–00:15,90 | Batería aislada y patrón real |
| 00:05,24–00:07,42 | 00:15,90–00:18,08 | Suma bajo y después guitarra a contratiempo |
| 00:07,42–00:13 | 00:18,08–00:23,66 | Respuesta de viento, mezcla completa y punteo. La demo visual todavía puede seguir |
| 00:13–01:18,34 | 00:23,66–01:29 | Continúa la misma interpretación sin repetir el inicio |

- **Prepara capas alineadas.** Anota el origen real de cada WAV. Para cada instante calcula `muestra = round((t_proyecto − inicio_WAV) × Hz)`. Verifica anacrusa, compensación de latencia y colas. Si el archivo empieza tarde, vuelve a exportar con margen. Evita índices negativos que lean el final por accidente.
- **Deja entrar la mezcla antes del relevo visual.** En el ejemplo, la mezcla limpia ya está sola en 00:11,69. Para pasar de las capas alineadas al máster usa ganancias complementarias `1−u` y `u`, con `u` de 0 a 1 mediante medio coseno. Comprueba fase y volumen. Si hay cancelación, realinea o cambia de punto. Evita duplicar batería, añadir eco o fundir a negro para tapar un reinicio.
- **Comprueba continuidad.** Escucha la unión sin mirar la imagen. Revisa el golpe anterior, la nota sostenida, el siguiente tiempo fuerte y el cursor. Compara la mezcla ya sola con el mismo pasaje de la fuente. Si la instrucción es «que siga limpio», elimina primero saltos y capas sobrantes.
- **Calcula la duración.** Aquí `89 − 10,66 = 78,34 s`. La apertura y la demo ya consumen tiempo musical. Si se piden 89 s de video, calcula el final desde el origen y comprueba que haya material aprobado. Solo suma la demo aparte si precede a un tramo independiente. Si duración y compases son incompatibles, pide la prioridad antes de recortar.

## Resultado y cierre

**Resultado.** Deja correr el tramo aprobado a velocidad real. Mantén Arrangement arriba con la [batería fija bajo la regla](captura.md#batería-fija-durante-la-mezcla) y cambia principalmente el panel inferior. Selecciona plugins por frase según [instrumentos](instrumentos.md). Conserva la guitarra en los pasajes de punteo y rasgueo. Introduce el Piano Roll después de que se reconozca el instrumento. No interrumpas la música para insertar un tutorial.

**Final.** En los dos últimos compases o en la cola elegida, usa una caída suave a negro y a silencio, sin placa final. Para avance u entre 0 y 1 usa `g = (1 + cos(πu)) / 2` como ganancia lineal por muestra y factor visual por cuadro. Aplícalo después de componer todas las capas, incluida miniatura. Si ya existe un fundido aprobado, reutilízalo. Revisa el último cuadro y la cola decodificada.

## Versión corta con dos drops

Elige momentos que expliquen el sonido. En una edición de unos 75 s puedes reservar 3 s para el gancho, otros 15 s para las demostraciones y el resto para dos frases musicales unidas por una transición. Ajusta el reparto a la canción y a lo que ya aprobó el usuario. Estos tiempos son una decisión de montaje, no una regla de publicación.

- **Gancho y respuesta.** Si el usuario aporta un videoclip de introducción, respeta el encuadre y el tramo de sonido solicitado. Colócalo bajo el título en lugar de la portada. Deja que termine la sílaba antes de mostrar el mismo motivo en el DAW. No afirmes que el productor sampleó ese video solo por su parecido.
- **Demostración.** Empieza por unos golpes del Drum Rack cerrado. Alterna el instrumento protagonista y la [voz real y sus cortes](voz.md#vocal-chops). Si es synth, muestra el cambio audible de filtro, afinación o tabla con su nombre exacto. Usa brevemente el Piano Roll para explicar el motivo. Si el beat continúa debajo, evita el rótulo «solo».
- **Teoría al oído.** Elige una idea por frase. Marca la nota activa de un lead, un acorde comprobado o los pulsos de un patrón. Lee la altura efectiva después de transponer y usa la convención de octavas del proyecto. Si se desconoce la armonía, muestra los ataques sin inventar tonalidad. Mantén espacio para Play, compás y voz.
- **Transición.** Alinea el último gesto con la entrada del resultado. Conserva la anacrusa y deja respirar las respuestas vocales. Si unes secciones distantes, muestra el salto real de compases y mantén fija la batería. Evita repetir la entrada del drop o insertar silencio para cuadrar el contador. Consulta [revisiones](revisiones.md) para cortes exactos.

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

Fondo carbón, título condensado fuerte ligeramente inclinado, etiquetas cortas en inglés, números monoespaciados. Usa el color de la pista para orientar la mirada, menta para la palabra cantada y el color aprobado para el pulso, los BPM y la señal. En All You Need usa rojo. Mantén contraste y tamaños estables. Revisa letras largas y evita colisiones con la miniatura o el contador. Si falta espacio quita un dato secundario. Reserva los efectos para entradas y salidas. Evita destellos continuos, plantillas genéricas y movimiento decorativo sobre la interfaz.

En vertical, aprovecha el ancho inferior para la onda de la mezcla, el tiempo y el analizador. En cuadrado, redistribuye las zonas sin estirar la interfaz. Si sobra espacio junto al instrumento puedes mostrar los niveles izquierdo y derecho calculados de la mezcla sincronizada. Evita rótulos redundantes. Mantén la proporción de las perillas y el margen de lectura.

## Tratamiento de imágenes

- Usa la portada elegida por el usuario. Si todavía no la ha enviado, avanza con las capturas y un hueco de prueba. Distingue una propuesta de la foto aprobada.
- Inspecciona el original a escala completa. Guarda una copia limpia aparte. Cuando se pida, elimina los márgenes, franja de créditos, códigos o logos con recorte o edición autorizada. Conserva el motivo, horizonte y reflejo. Evita generar otra escena cuando basta con reencuadrar.
- Prepara una sola composición cuadrada de alta resolución sin estirar. Comprueba sus cuatro bordes y su lectura reducida. Deriva de ella tanto la imagen grande como la miniatura. Si el original es vertical, elige el centro óptico del motivo, no una coordenada fija heredada de otro video.
- Comprueba por separado portada, primer plugin, entrada vocal y final. En revisiones cambia solo la capa solicitada, conservando orden, tipografía y sincronización.
- Cuando se pida movimiento, anima solo el interior de la miniatura. Mantén el marco fijo y usa desplazamientos diagonales lentos con cambios suaves de dirección a lo largo de varios compases. Si el zoom responde al audio, suaviza la envolvente para evitar saltos. Comprueba los extremos del recorrido para que no asomen bordes ni desaparezca el motivo. El arreglo conserva su escala.
