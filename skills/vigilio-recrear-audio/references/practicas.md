# Buenas y malas prácticas en Vigilio Studio

Escoge la fila que describe el problema oído o visto. Elige una frase corta con entrada y salida. Guarda una copia, cambia una variable y compara a igual sonoridad. Si el resultado no mejora o daña otra sección, conserva la toma anterior. Si el objetivo es un remix, diferencia la variación intencional de un error de reconstrucción.

**Criterio de decisión**

- **Corregir** cuando se pierde una nota, aparece un doble disparo accidental, cambia una parte aprobada o se rompe una ruta. Comprueba la reparación en el archivo reabierto.
- **Comparar** cuando dos lecturas son musicales. Por ejemplo, una síncopa, un ataque doble, un bajo ancho o una nota ajena a la escala pueden ser intencionales. Conserva la opción que explica mejor el pasaje.
- **Dejar abierto** cuando faltan pruebas. Indica el segundo, la duda y qué ayudaría a resolverla. El nombre de una pista, la salida de un separador o el aspecto del Piano Roll no identifican la técnica del artista.

## Teoría musical y Piano Roll

| Mala práctica | Buena práctica | Cómo comprobarla |
|---|---|---|
| Colocar el primer sonido en el UNO por costumbre. | Busca la anacrusa y el apoyo principal. Conserva el silencio previo en la línea de tiempo. | Cuenta sobre la entrada, el centro y el final. Si todo se desplaza igual, revisa el inicio. Si el error crece, revisa BPM o cambios de tempo. |
| Dibujar una nota por cada pico del espectro. | Canta la línea principal. Distingue armónicos, vibrato, glide y cambios de filtro. | Toca solo el contorno en seco. Añade la nota dudosa y comprueba si se oye un ataque o una voz independiente en el original. |
| Forzar cada tecla resaltada a la escala o asumir un acorde nuevo por cada cambio de bajo. | Escucha apoyatura, nota de paso, inversión, pedal y resolución. | Compara la nota anterior, la dudosa y la siguiente con el bajo y la voz superior. Conserva la tensión respaldada por la referencia. |
| Cuantizar, humanizar o aplicar legato a todo el proyecto. | Ajusta solo la selección que falla. Distingue inicio, duración, intensidad y reataque. | Compara los contratiempos y los huecos antes y después. Prueba una repetición con el instrumento real para detectar cambios de envolvente. |

Consulta [teoría y auditoría del Piano Roll](teoria.md) para decidir entre varias transcripciones.

## Arreglo y Drum Rack

| Mala práctica | Buena práctica | Cómo comprobarla |
|---|---|---|
| Reescribir todo el riff porque cambia el sonido en la segunda vuelta. | Compara ataques, intervalos y silencios. Reutiliza la frase coincidente y conserva solo la diferencia de interpretación, automatización o remate. | Alinea las vueltas sin batería. Si son A y A′, silencia la variación para identificar exactamente qué cambia. |
| Alternar voz, lead y FX independientes en una misma pista, o crear otra pista por cada repetición idéntica. | Separa por función y necesidad de edición. Mantén las variantes de una misma interpretación juntas si comparten procesamiento. | Baja el lead durante una respuesta. Si también baja la voz de forma indeseada, revisa sus pistas, envíos y bus. |
| Dejar clips enormes con bordes vacíos o recortar todos hasta que visualmente queden iguales. | Recorta frases por sus límites audibles y conserva anacrusas, pausas y colas útiles. Respeta el ciclo completo de un patrón de batería. | Compara tiempos absolutos del primer y último ataque, fundidos y reinicio del LFO. Escucha desde el compás anterior. |
| Crear un rack completo por golpe o duplicar el MIDI en los canales de pad. | Usa un rack por kit compartido, un pad por sonido y canales independientes para mezclar. Un refuerzo intencional puede tener su propio pad. | Silencia Kick cuerpo y escucha qué queda. Verifica cada capa, el cierre del Open Hat y que los canales de mezcla no vuelvan a disparar el patrón. |
| Reordenar pistas por estética sin reconstruir sus asociaciones. | Conserva el ID de pista de cada clip y vuelve a resolver los índices. Revisa destinos, automatizaciones, sidechain y canales de pad. | Reabre el paquete. Si aparece «Bus inexistente», verifica el lector y el mapa de pads antes de cambiar rutas a Master. |

Consulta [arreglo y recorte](arreglo.md), [repeticiones](repeticiones.md) y [ruteo del Drum Rack](drum-rack.md).

## Diseño sonoro, voces y V-Sampler

| Mala práctica | Buena práctica | Cómo comprobarla |
|---|---|---|
| Dar por hecho que todo sonido agresivo se consigue manteniendo una tecla del synth. | Prueba una nota modulada, reataques, un instrumento tocado o cortes según la articulación. | Compara el ataque, la evolución y el final. Si parece guitarra, escucha la púa y el apagado en V-Chicha Guitar y en un pluck sobre el mismo ritmo. |
| Confundir una vocal continua que desciende con muchas sílabas. | Separa altura, intensidad y brillo. Prueba una sola emisión con curva antes de trocear. | Escucha si la respiración y el vibrato atraviesan los cambios. Un reataque inventado suele interrumpir esa continuidad. |
| Llamar «voz limpia» a todo lo que devuelve un separador, o «Reese» a cualquier textura vocal. | Contrasta voz estimada, residual, mezcla y otra vuelta. Declara la procedencia de la recreación y la incertidumbre sobre el original. | Escucha sin drums ni sub. Si persisten golpes ajenos, reduce la filtración o describe el resultado como textura mixta. |
| Pegar un trozo del máster bajo la recreación para ocultar diferencias. | Si se permite muestreo, extrae únicamente el gesto necesario y hazlo silenciable. Conserva el diseño editable. En síntesis pura excluye del paquete las muestras de la referencia. | Silencia el refuerzo. Deben quedar identificables las partes reconstruidas. Informa si la identidad de un sonido depende del sample. |
| Leer una escalera de teclas del sampler como melodía. | Comprueba zona, raíz, Velocity, afinación, articulación y velocidad de reproducción. Distingue una selección de corte de una transposición musical. | Dispara cada tecla por separado. Contrasta el nombre del medio y la altura audible con la frase y el sub. Una zona vecina puede sonar por sustitución. |
| Copiar el último disparo a duración completa aunque tape la respuesta. | Comprueba el note-off, el release y el modo de reproducción. Conserva una variante si cambia la sílaba. | Reproduce desde dos golpes antes hasta la entrada siguiente. Si acortar MIDI no acorta el audio, verifica el comportamiento del sampler o edita una copia del corte. |
| Apilar FM, unísono y saturación para arreglar un ritmo impreciso. | Define primero la articulación. Cambia una fuente o un destino de modulación por prueba. | Con volumen compensado, alterna seco y procesado en varias notas. Descarta la etapa que solo haga sonar más fuerte o borre el ataque. |

Consulta [diseño sonoro](produccion.md#diseño-sonoro-en-vigilio-synth-e-instrumentos-nativos) y [vocal chops y disparadores](vocal-chops.md).

## Mezcla y automatización

| Mala práctica | Buena práctica | Cómo comprobarla |
|---|---|---|
| Corregir una nota equivocada, una cola larga o una mala octava con EQ. | Ajusta primero nota, registro, duración y balance. Usa EQ Eight para un conflicto de frecuencia que siga presente. | Compara con bypass al mismo nivel. Comprueba si la fundamental necesaria sigue ahí y si mejora la mezcla completa. |
| Aplicar sidechain o invertir la polaridad por receta. | Escucha kick y sub solos y juntos. Prueba envolvente, coincidencia temporal y fase en golpes de distintas alturas. | Comprueba el peso del kick y el retorno del sub entre golpes. Descarta ajustes que arreglan una nota y debilitan las siguientes. |
| Abrir o cerrar todo el estéreo por una sola cifra de correlación. | Contrasta el instrumento aislado, el bus y la mezcla. Primero suma a mono con la misma ganancia, luego iguala niveles para comparar timbre. | En Master · Utility & SPAN escucha Mid, Side y altavoz pequeño. Comprueba si el motivo se entiende. Vuelve a estéreo antes de guardar. |
| Automatizar un parámetro compartido sin comprobar qué ocurre fuera del clip. | Revisa macros y matriz. Conserva el valor previo y añade el retorno donde corresponda. Aísla el procesamiento si afecta otra frase. | Reproduce desde antes, desde el centro y después del pasaje. Comprueba la siguiente vuelta y escucha también los retornos. |
| Elegir una versión más fuerte o escuchar las dos alternativas a la vez. | Deja una opción activa y la otra silenciada. Compensa volumen. Comprueba primero la base con ambas apagadas. | Alterna A y B sin sumar sus retornos. Si no puedes explicar qué mejora a igual volumen, conserva la versión previa. |

## Mastering, rendimiento y entrega

| Mala práctica | Buena práctica | Cómo comprobarla |
|---|---|---|
| Perseguir los LUFS del MP3 o tratar el techo elegido como pico real medido. | Compara premáster y máster al mismo nivel. Revisa transitorios, bombeo y reducción. Mide el WAV final. | Usa el mismo rango. Distingue dBFS, dBTP y LUFS integrados. Repite la escucha sin compensar para revisar dinámica y nivel de entrega. |
| Normalizar o limitar cada stem cuando se pretende reconstruir el balance. | Conserva origen, longitud, ganancia y retornos compatibles. Documenta el procesamiento compartido. | Suma los stems frente a un render equivalente antes del procesamiento no lineal del máster. Comprueba que el retorno común se añade una sola vez. |
| Bajar calidad de oscilador, sample rate u oversampling para ocultar cortes de reproducción. | Localiza primero el canal costoso. Reutiliza medios o congela una copia reversible cuando proceda. | Compara transitorios y colas con la misma configuración de calidad. Prueba reproducción en tiempo real y exportación offline por separado. |
| Suponer que dos vueltas de transporte garantizan un loop musical continuo. | Distingue un fragmento con límites exactos de un loop para repetir. Conserva los tiempos solicitados. | Escucha final e inicio concatenados. Si se pidió un loop, resuelve el empalme en una copia y vuelve a comprobar el primer ataque. |
| Dar por válido el paquete porque el ZIP abre o la biblioteca muestra el archivo. | Verifica medios, IDs y rutas. Reabre en un perfil limpio y usa el motor de Vigilio. | Prueba el pasaje, un canal aislado, el cierre y la reexportación. Indica si se probó una copia local o la sesión MCP. |

Consulta [mastering y entrega](produccion.md#mastering-y-entrega-en-vigilio) y [pruebas del proyecto](vigilio.md#verificación-final).

## Casos observados en Lost Metropolis V7

Estas observaciones pertenecen a ese extracto. No son objetivos de mezcla ni ajustes predeterminados.

- **Entradas adelantadas.** Durante la preparación se confundió el índice de grupos de dos negras con el de otra división. En 4/4, dos negras avanzan medio compás. La copia corregida entra en los compases 18, 22, 26 y 28. Para otro tema calcula el mapa desde su propio origen y verifica varias entradas, no solo la primera.
- **Identidad del sonido.** El sampler del pulso usa las raíces 39–42 para cuatro variantes y 16 disparos. Los ocho cortes de respuesta y la vocal sostenida están en otras pistas. La hipótesis de que el pulso original provenga de una voz sigue abierta.
- **Mono.** En los pasajes revisados el RMS del pulso aislado bajó unos 5,17 dB al promediar L y R. En la mezcla bajó 0,18 dB y en la referencia 0,20 dB. Revisa la inteligibilidad de la capa antes de tocar el ancho global. Una cifra del máster puede ocultar lo que sucede en una sola pista.
- **Final del extracto.** El salto del drop al ambiente al volver de 01:22 a 00:43 se oye aunque el transporte continúe. Respeta el corte pedido e informa del salto si se pretende repetirlo.

## Decisiones de una revisión de bass y lead

En una recreación a 172 BPM se compararon varias vueltas del mismo motivo. Estos casos muestran cómo decidir, sin trasladar sus notas, posiciones ni ajustes a otra canción.

| Primera impresión | Qué se comprobó | Decisión |
|---|---|---|
| «Falta motor» entre 0:55 y 0:59. | La energía media podía ser alta aunque los acentos variaran poco. La pista de armónicos de otras vueltas no tenía clip en ese giro. | Recuperar la frase editable, revisar la curva de tono y retirar medios donde se acumulaban. Después comparar el raspado aislado. |
| «El kick necesita más fuerza». | Subirlo hizo trabajar más al limitador. El acento agudo aparecía también en posiciones sin kick. | Descartar el kick extra. Aislar el acento por separado y comprobar sus dos articulaciones en V-Sampler. |
| «El refuerzo debería ir en todas las vueltas». | El nuevo color tapaba el ataque en la primera. En otra vuelta el ajuste apenas ayudó. | Conservar esos tramos y limitar los cambios a las entradas que mejoraron al escucharlas. |
| «Solo añadimos siete sonidos». | La comparación entre R19 y R20 encontró 83 contenidos heredados y siete nuevos. Dos de los nuevos alimentaban 14 disparos MIDI. | Revisar las capas de versiones anteriores en conjunto. El recuento por sí solo no demuestra que la síntesis siga llevando el motivo. |

Consulta [qué silenciar y cómo comparar](muestreo.md) para comprobarlo en otra sesión.

## Cómo documentar una corrección

Anota **tiempo y pista → problema observado → prueba → cambio conservado o descartado → límite pendiente**. Si solo es una posibilidad, identifícala como hipótesis. Si una prueba no se realizó, indícalo. No conviertas las advertencias de esta lista en defectos atribuidos al proyecto.
