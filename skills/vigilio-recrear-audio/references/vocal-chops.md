# Vocal chops, pulsos y texturas ambiguas

Un **vocal chop** es un fragmento de voz recortado que se usa como material rítmico o melódico. Una vocal sostenida también puede abrirse y cerrarse con una compuerta, oírse a través de un vocoder o parecer un synth. Un filtro de formantes puede dar esa impresión a una señal instrumental. Decide por separado qué se oye, qué se conoce de la fuente y cómo lo vas a reconstruir.

## 1. Localiza la frase antes de elegir instrumento

- Escucha al menos una llamada, su respuesta y la entrada siguiente. Marca el tiempo del MP3, la posición del render y el compás del DAW. Una captura identifica una pista de la recreación. Su nombre describe un intento anterior.
- Escucha a velocidad normal, después despacio conservando la altura y de nuevo a velocidad normal. Si solo cambias la velocidad de reproducción también cambia el tono. Usa esa segunda prueba para reconocer ataques, no para decidir la nota original.
- Compara centro, laterales, estéreo y mono. Revisa otras vueltas con menos batería. Escucha un posible comienzo de consonante antes del golpe y la salida de la vocal después. Comprueba si el bajo cambia de nota mientras la textura mantiene el mismo contorno.
- Prueba que estás siguiendo el sonido correcto. Silencia la pista dudosa y luego sus refuerzos y retornos. Si el gesto sigue ahí, localiza qué otra capa lo reproduce. No sustituyas el sub o una respuesta ya aprobada por error.

| Lo que parece oírse | Prueba para distinguirlo | Primera reconstrucción que probar |
|---|---|---|
| Una vocal larga que baja o se corta | Escucha la continuidad del vibrato, la respiración y los armónicos a través del cambio. Revisa si baja el tono, el nivel o el brillo. | Un tramo continuo con la curva correspondiente. Prueba automatizar amplitud antes de partirlo. |
| Sílabas con ataques propios | Busca consonantes y finales independientes. Comprueba si reaparece el mismo ataque y si la cola cambia en el remate. | Cortes por articulación. Conserva la entrada original y dispara solo los ataques que se oyen. |
| Un «uah» rítmico sincronizado | Compara una nota larga con filtro y compuerta, varios reataques y un fragmento aislado. Busca qué conserva mejor el inicio y el cierre. | A/B de synth y textura en el mismo hueco. Decide con batería y sin ella. |
| Repetición cada vez más tenue | Comprueba el intervalo, la pérdida de agudos y la continuidad de la fuente seca. | Prueba primero un delay y escucha el retorno aislado. |
| Alturas nuevas en un chop | Compara duración, altura y formantes. Al acelerar una muestra sin estirar se acorta y sube de tono. | Contrasta cambio de velocidad, cambio de tono con tiempo fijo y dos tomas reales. |
| Dos voces, una doble o armonía | Comprueba ataques y respiraciones independientes. Compara mono y lados. | Pistas separadas si requieren mezcla propia. Una copia con retardo no demuestra una segunda toma. |

**Cómo informar.** Con una mezcla estéreo, una consonante identificable apoya la hipótesis de voz. La repetición exacta apoya la reutilización de audio. Ni un detector, ni un separador, ni un espectro de formantes identifican por sí solos el instrumento original. Si la fuente sigue ambigua escribe «timbre vocal, origen incierto». Si lo has sampleado, dilo aunque se reproduzca por MIDI. Reserva «voz aislada» para una separación que hayas escuchado y describe las filtraciones.

## 2. Separar solo el gesto necesario

1. Aplica [preparación y separación local](sonido.md#voces-y-muestras). Escucha mezcla, estimación de voz y resto instrumental sincronizados. Una voz procesada puede quedar en el instrumental. Una cuerda o un synth pueden acabar en la salida vocal. Comprueba en qué salida se conserva el gesto. Conserva el original sin procesar.
2. Busca repeticiones del mismo timbre. Separa llamada, respuesta, variación y cierre. Alinea por el ataque del gesto o por una banda donde destaque. Verifica el centro y el final. Una correlación fuerte dominada por kick o snare puede alinear el instrumento equivocado.
3. Si la extracción simple falla, prueba la repetición más despejada. Solo con vueltas compatibles, compara una combinación alineada con cada toma individual. En análisis espectral prioriza parciales persistentes y reduce transitorios ajenos. Escucha lo retirado. Si se pierde una consonante, el cuerpo, la afinación o la anchura útil, reduce el proceso o recupera la toma. Si las fases divergen evita promediar la onda a ciegas.
4. Revisa el sub y la batería que puedan venir impresos. Escucha el corte sin el kit y después con él. Busca dobles ataques, colas metálicas, pérdida de pegada y graves duplicados. Atenúa únicamente donde estorben. Si no se puede separar, declara «textura mixta» y conserva la alternativa sintetizada cuando sea viable. No cubras el pasaje con el máster.
5. Recorta a nivel de muestra con contexto antes y después. Conserva la consonante, la entrada suave y el final audible. Prueba fundidos cortos solo si hay clic. En una vocal continua, escucha los empalmes dentro del loop. No apliques fades a todos los cortes si provocan un hueco periódico. Preserva los silencios entre frases en el Arrangement.
6. Registra por muestra el ID, archivo de origen, intervalos usados, procesamiento, zona, pista y posible contaminación. Si combinaste varias vueltas, enumera sus ventanas. Diferencia el momento del que extrajiste el audio del punto donde lo disparas.

## 3. Elegir audio, V-Sampler o síntesis

- **Audio en VOX.** Frases libres, respiraciones y respuestas con su propio tiempo. Usa archivos y clips independientes por frase distinta. Reutiliza el medio si se repite exactamente. Una subida o bajada continua puede necesitar un solo clip.
- **V-Sampler.** Para una familia de cortes tocables, crea una zona por variante y nómbrala por su función. Comprueba archivo, tecla raíz, rango, Velocity, recorte, ganancia, ataque y release. Para estudiar un patrón determinista desactiva loop de muestra y round robin salvo que formen parte del gesto. Evita la sustitución automática por la zona más próxima. Si usas zonas estrictas comprueba los límites al reabrir.
- **MIDI de disparo.** Una tecla puede elegir una muestra. Antes de deducir melodía, revisa raíz, transposición, afinación fina, pitch bend y transformación MIDI. Dos teclas distintas pueden reproducir dos cortes a velocidad original. Determina la altura musical escuchando el contenido de cada corte contra el sub y los acordes. No ajustes los disparadores a la escala.
- **MIDI tonal.** Para interpretar un mismo corte a distintas alturas, define la raíz real y comprueba cómo cambia su longitud. Si se pierde el final, corrige el modo de reproducción o prepara otra variante. Separa los disparos de selección de las notas que sí llevan la melodía.
- **Síntesis o híbrido.** Mantén sub, armonía y líneas principales editables según el encargo. Una muestra de apoyo puede ir en el bus de su función si se silencia de forma independiente. Separa voces, respuestas y FX con procesamientos distintos. Si el usuario exige síntesis pura, usa la extracción solo para análisis autorizado y deja el render y el paquete libres del audio de referencia.

En una comparación, prepara A y B sobre el mismo pasaje y con una ruta equivalente. Guarda la opción elegida activa y la otra silenciada. Comprueba cuatro escuchas, A sola, B sola, base sin ambas y mezcla elegida. Revisa envíos y mute del bus padre. Si B conserva tres capas, comprueba las tres y evita que el propio bus añadido cambie su dinámica. Las letras de las pistas pueden diferir del orden de un WAV comparativo. Escribe ambos órdenes.

## 4. Tiempo y control de disparadores

En el formato lineal probado de Vigilio, a 4/4 constante, cada compás tiene 16 pasos internos y dura `240 / BPM` segundos. La referencia de la fórmula es el segundo del MP3 que corresponde al inicio del loop. Solo sirve para una región continua sin saltos de montaje.

```text
compás interno del ataque = clip.start + nota.s / 16
compás visible = compás interno + 1
segundo MP3 = origen + (compás interno − loopStart) × 240 / BPM
intervalo de dos negras = 8 pasos = 0,5 compás
```

Verifica el primer ataque de cada clip, el intervalo entre disparos, el último note-off y la cola real del sampler. Si la primera entrada coincide pero las siguientes se adelantan, revisa unidades, tempo y origen. Con cambios de tempo, compás, warp o montaje discontinuo, usa el mapa real por tramo. Evita redondear cada salto y acumular deriva.

Para cortes monofónicos, sin transposición y a velocidad original, ejecuta desde la carpeta de la skill, sustituyendo datos y ruta. Ejemplo del estudio Lost Metropolis V7.

```text
python scripts/arreglo.py "tema.vdawpack" --resumen --chops lm-pulse7 --origen 43 --entradas 66.021 71.507 76.992 79.735 --tolerancia-ms 10
```

`--chops` recibe el ID de pista, verifica medios, notas, zonas y solapamientos. `--entradas` espera el primer ataque MIDI de cada clip en orden temporal, en segundos absolutos del original. El margen ajustable compara posiciones escritas. No mide el ataque acústico ni cuantiza el groove. Evita derivar las expectativas de los mismos clips a comprobar. Si aún no tienes tiempos independientes omite `--entradas` y usa la lista para escuchar. El modo estricto puede rechazar proyectos válidos con articulaciones, capas, edición especial, polifonía, loops, round robin o transposición intencional. En ellos audita manualmente y renderiza las variantes. Nunca simplifiques la música para pasar el control.

## 5. Aprobar por escucha

- Usa [comparaciones de audio](sonido.md#utilidad-de-escucha-y-recorte) con la misma ventana, compensando la latencia observada. Alinea un ataque interior además del inicial. Escucha también sin normalizar para detectar cambios de dinámica.
- Compara estéreo y mono con el mismo ajuste de ganancia para notar pérdidas. Después nivela el mono si quieres estudiar el timbre. Escucha el sampler aislado y en contexto. Una señal lateral intensa puede atenuarse mucho al sumar L y R. Revisa la referencia antes de estrechar o reforzar el centro. Evita invertir fase o añadir un duplicado por rutina.
- Prueba la pausa entre las dos frases, el último disparo recortado y la vuelta al inicio. Dos vueltas de transporte acreditan continuidad de reproducción. Comprueba aparte el empalme musical. Un extracto de una canción puede terminar en plena frase. No lo anuncies como loop sin costuras.
- Entrega una observación auditiva, una diferencia pendiente y las verificaciones realizadas. Distingue disparadores, archivos y voces. Una mejor coincidencia espectral no es un porcentaje de fidelidad.

Consulta los [casos observados en Lost Metropolis V7](practicas.md#casos-observados-en-lost-metropolis-v7) para ver cómo se detectaron los desfases de entrada y cómo interpretar la pérdida en mono.

**Ejemplo localizado.** En Lost Metropolis V7 el pulso ocupa los compases 18, 22, 26 y 28. Hay cuatro variantes en las raíces 39–42 y cuatro disparos por clip. Los dos primeros remates se acortan para dejar espacio. La pista de respuestas contiene ocho cortes de audio independientes y la caída sostenida tiene otra pista. La forma de vocal del pulso quedó como hipótesis de origen. Estos números pertenecen a esa reconstrucción, no son una plantilla para otras canciones.
