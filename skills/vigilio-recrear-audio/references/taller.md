## Taller de recreación y producción · edición 209

Usa esta guía con un MP3, WAV, stems o un proyecto editable. Para producir una canción propia toma decisiones musicales originales. Para una réplica conserva la estructura y el sonido del tramo solicitado. Todos los valores siguientes son ejercicios y puntos de partida. Comprueba el resultado con el audio del encargo.

### Escuchar, localizar y transcribir

1. Guarda una copia del proyecto y un WAV de control. Anota archivo, versión, tiempos del original, posición en el DAW, BPM, compás y tramos aprobados. Trabaja en una sesión aislada si abres otra versión. Evita que la referencia llegue al máster o quede dentro del paquete por accidente.
2. Escucha la frase con un compás de contexto. En la primera pasada marca pulso, primer tiempo y silencios. En la segunda tararea bajo y melodía por separado. En la tercera distingue voz, golpes, instrumentos y colas. Contrasta al menos dos explicaciones para el sonido ambiguo. Si solo dispones de mediciones, indica qué falta escuchar.
3. Comprueba el pulso con varios ataques separados. En 4/4 a 120 BPM, un compás dura 2 s. Si el segundo 66 de la fuente coincide con el inicio del compás 1 del proyecto, 77 s corresponde a 11 s locales, compás 6, tiempo 3. Con cortes, cambios de tempo o anacrusa crea otro punto de sincronía y compruébalo al oído.
4. Compara las vueltas A y A′. Si las notas 57, 60, 64 pasan a 69, 72, 76 con los mismos intervalos y ataques, prueba el mismo motivo una octava arriba. Si hay dos interpretaciones simultáneas, escucha cada una antes de unir pistas. Cuando solo cambia el brillo conserva el motivo y prueba automatizar el filtro.
5. Confirma centro tonal, bajo de cada acorde, inversión y notas de paso con un piano seco. En La menor, La–Do–Mi sobre Do puede ser La menor en primera inversión. Busca el contexto de llegada y resolución. Conserva una nota externa cuando la fuente la justifique. Revisa un Piano Roll denso por instrumento antes de cuantizar.

### Separar voz, vocal chops e instrumentos

En **Producción → Separar stems**, elige un clip de audio de hasta 120 s. Si hace falta inicia `tools/start-vigilio-engine.ps1` desde el repositorio en Windows. Reinicia el motor después de actualizarlo. La primera descarga puede tardar. El audio se procesa localmente. Si solo tienes la web sin el motor, conserva la fuente y trabaja por oído o con stems aportados.

| Necesidad | Elección inicial | Qué comparar |
| --- | --- | --- |
| Voz contra instrumental | 2 fuentes, estándar y luego FT de voz | Consonantes, respiración, cola y restos de snare |
| Separar bajo y drums | 4 fuentes, estándar o FT especializado | Ataque del kick, nota sostenida del sub y pérdidas en Otros |
| Distinguir guitarra y piano | 6 fuentes con Demucs 6s | Articulación, rasgueo, resonancia y fugas entre ambas pistas |

FT de cuatro fuentes ejecuta cuatro modelos y puede tardar más. Guarda la variante que conserve mejor la frase a igual nivel. El último stem incluye el residuo. Que todos sumen el original indica reconstrucción de la mezcla, sin demostrar aislamiento perfecto. Vigilio silencia el clip original. Antes de comparar verifica faders, inserts y envíos porque la separación parte del clip previo a la mezcla de pista.

**Ejemplo de chop.** Si escuchas «ta» en los tiempos 1 y 3, compara el ataque en Voz, Drums y Otros a velocidad normal y lenta. Busca consonante seguida de vocal y una respiración o inflexión recurrente. Un filtro de formantes puede producir una vocal aparente. Si persiste la duda conserva dos hipótesis silenciables. Con permiso para usar la voz, recorta el gesto completo con fades cortos de entrada y salida, sin cortar la consonante. Si la segunda sílaba cambia, asígnale otro corte. Si es la misma, reutiliza el medio en dos posiciones y deja el silencio entre clips. Revisa que el segundo ataque no suene dos veces al activar los FX.

Mantén bajo, lead, guitarra y demás instrumentos tocables en MIDI. Si se autoriza un refuerzo y el gesto sigue faltando, extrae solo ese detalle, en una pista aparte. Anota origen, intervalo, procesamiento y función. Prueba la frase sin el último refuerzo y después sin todos los refuerzos. Si se pierde la melodía o el cuerpo principal, declara la dependencia y revisa el instrumento. Una voz extraída o una wavetable derivada de la fuente también tienen procedencia.

### Audio a MIDI, groove y edición por frase

- **Una altura o golpes.** Prueba Melodía local o Drums local sobre un clip de hasta 60 s. Comprueba el mapa del kit. Un golpe MIDI 36 puede ser kick, 38 snare y 42 closed hat según los pads cargados.
- **Acordes.** Con el motor local, abre Producción → Audio a MIDI → Acordes / polifonía. Analiza hasta 120 s. Empieza con confianza 50 %, cuantización Libre y el registro real de la parte. Compara con la fuente sin procesar. Un acorde con 220, 329,63 y 440 Hz tiene MIDI 57, 64 y 69. Un 45 extra requiere comprobar si existe un La de 110 Hz. Si realmente hay dos octavas conserva las dos. Comprueba también notas largas que cruzan ventanas y ataques repetidos.
- **Voz y bajo.** Los modos de línea dominante y registro grave limitan la interpretación. Para acordes o dobles vuelve a polifonía. Revisa la posición al crear la pista MIDI, que empieza silenciada. Para comparar alterna fuente y resultado. Al cuantizar polifonía, dos notas de la misma altura que caigan en el mismo inicio se combinan. Conserva una copia libre si son ataques intencionados.
- **Groove Pool.** Extrae dos compases de hats o audio consolidado. Aplica parte del desplazamiento a la percusión y compara con el kick sin mover. Revisa si el swing ya venía escrito. Fija las notas solo después de comparar.
- **Tomas y comping.** Guarda la toma MIDI actual. Para cuatro compases iguales, promueve el último 25 % de una alternativa y revisa la unión, el sustain y las expresiones del destino. En audio comprueba respiración, ataque y cola en ambos lados.
- **Multiclip y Generar MIDI.** Alinea bajo y piano por posición real, desmarca el piano y edita solo el bajo. Prueba un arpegio en una copia porque generar sustituye notas. Revisa saltos, dobles, tesitura y notas solapadas antes de aplicar.
- **Expresión MPE y Capture MIDI.** Dibuja bend, presión y CC74 en una sola nota de un acorde sobre un canal libre. Comprueba que el instrumento los reciba y que las otras notas no se desvíen. Tras improvisar, recupera los últimos 30 s con Capture MIDI si estaban en memoria. Recorta la frase y guarda el clip.
- **Curvas de clip y Follow Actions.** En dos compases de MIDI prueba un ciclo de panorama relativo de un compás, con centro en 50 %. En Session configura una vuelta con acción Siguiente al 100 % antes de probar alternativas ponderadas. Verifica la pista que cambia y qué se reproduce al regresar a Arrangement.

### Instrumentos, Drum Rack y grupos

Crea los grupos que necesites con rutas reales. Un ejemplo de orden es 01 DRUMS, 02 BASS, 03 LEADS, 04 MUSIC, 05 VOX y 06 FX. Dentro de BASS separa sub y cuerpo. En VOX distingue frase principal, respuestas y chops. En FX aísla los impactos y barridos que necesiten mezcla propia. Nombra las secciones por función y compases. Confirma que cada señal tenga una sola ruta principal al máster, además de sus envíos deliberados.

**Un compás de prueba.** En 4/4 usa Grid 1/16 y posiciones desde cero. En un solo Drum Rack programa kick en 0 y 8, snare en 4 y 12 y closed hat en 0, 2, 4, 6, 8, 10, 12 y 14. Alterna velocity de hats entre 90 y 60. Son 12 ataques en 4 pulsos. Abre Canales para mezclar cada pad, conserva Out → Pista y revisa choke al alternar open y closed hat. Comprueba Solo de pad, Solo del grupo y mute. Mantén los silencios del patrón aunque recortes los márgenes de un audio suelto.

| Si escuchas | Prueba nativa | Cómo decidir |
| --- | --- | --- |
| Rasgueo, púa o respuesta eléctrica | V-Guitar Pro y su pestaña Rasgueo, o V-Chicha Guitar para punteo | Alterna dirección y separa ataques entre cuerdas. Compara articulación en seco antes de Amp + Cab |
| Piano acústico o eléctrico | V-Piano | Toca un acorde suave y fuerte. Levanta CC64 al cambiar la armonía |
| Cuerda frotada | V-Orchestral Strings | Compara solista y sección con el mismo MIDI. Decide arco y legato por la frase |
| Trompeta o corneta | V-Brass | Prueba la misma altura de concierto con dos articulaciones y deja espacio para respirar |
| Saxo, clarinete o flauta traversa | V-Woodwinds | Comprueba ataque de aire, registro y vibrato tardío frente a la fuente |
| Quena, zampoña, charango o arpa | V-Andes Winds o V-Andes Strings | Compara soplo con ataque pulsado y separa las respuestas musicales |
| Tumbao, órgano o bajo tocado | V-Cumbia Keys o V-Latin Bass | Revisa contratiempos y duración antes de comprimir |
| Textura grabada o frase vocal | V-Sampler o clips de audio | Ajusta raíz, zona, inicio y cola. Una tecla disparadora puede no representar la altura cantada |

### Vigilio Synth, modulación y racks

**Ejemplo de bajo editable.** En una copia de INIT, activa OSC A, modo wavetable, Basic Shapes y Saw exacta. Mantén MIDI 45 durante dos tiempos y responde con 48 y 52 durante un tiempo cada una. Los siguientes campos modifican el patch existente. No son un archivo de proyecto ni una operación MCP.

```json
{"Aon":1,"Amode":0,"Awave":0,"AbasicExact":1,"Apos":67,"Auni":3,"Adet":14,"Aroute":1,"F1on":1,"F1cut":46,"F1res":8,"oscQuality":1,"analogDrift":2,"velocityCurve":100,"engineSeed":73}
```

- Con posiciones exactas, 0, 33, 67 y 100 corresponden a seno, triángulo, sierra y cuadrada. Prueba una sola voz sin warp antes de abrir unísono. En HQ las formas básicas exactas sin deformación usan sus series armónicas. F1cut 46 es un valor del control de 0 a 100. No equivale a 46 Hz.
- En Global compara DRIFT a 0 y a 2 cents. Su rango es 0–10. La variación lenta se comparte entre las voces de unísono del banco tonal. Mantén separado el sub. VEL CURVE admite 50–200. Prueba la misma nota con velocity 40, 80 y 120. A 100 la amplitud es lineal, a 75 suben las notas suaves y a 140 baja su nivel. Toca notas nuevas después de cambiar ambos controles.
- Para evaluar un ataque corto, escucha la nota en seco, modifica ataque y release y vuelve a tocarla. Prueba también un acorde sostenido. Si el sonido pierde definición en mono, reduce anchura o detune antes de añadir otra capa.
- Para un movimiento de dos compases, usa automatización en un destino compatible. Para ciclos repetidos prueba LFO a 1/8 con profundidad pequeña sobre filtro y otro destino. En Shaper dibuja un cierre al final del compás. Para reiniciar con cada kick elige Shaper MIDI, pista del rack y la nota real del pad en Arrangement. Revisa entrada original frente a después de MIDI FX.
- Con Envelope Follower usa la fuente adecuada antes de efectos y reduce el nivel del bajo en cada ataque. Si escucha todo el kit, prueba disparo MIDI del pad para separar el kick. Para el carácter de cada nota usa Envelope MIDI con ataque 15 ms, decay 200 ms, sustain 55 % y release 300 ms. Comprueba notas solapadas.
- Vincula Expression Control a CC1 y Key Tracker al registro 36–84. Crea 16 pasos de 1/16 en Step Sequencer. Multiplica la secuencia por Random con semilla en Mod Mixer. Un paso a cero debe cerrar esa contribución. Revisa en la matriz global las conexiones duplicadas y los límites.
- Crea una macro Apertura con filtro ascendente y nivel ligeramente descendente. Guarda dos Macro Variations, prueba el centro y escucha si un carril tiene prioridad. El control original y el valor modulado pueden diferir.
- Con Instrument Rack vincula un piano y una sección de cuerdas por zona de velocity. Con MIDI Effect Rack, prueba Velocity, Note Length, Random por octavas y Note Echo en una ruta de respuesta. Escucha primero una sola nota, luego el acorde. Evita Random de altura sobre pads salvo que quieras cambiar de sonido. En Audio Effect Rack compara una rama seca con otra procesada a nivel igualado. Comprueba fase, selectores, rutas y cola antes de imprimir.

### Mezcla, referencia y entrega

1. Haz un balance estático. Comprueba kick y sub solos, juntos y en mono. En Phase Alignment analiza un ataque compartido de dos capas relacionadas. Retarda la capa temprana solo cuando la medida sea inequívoca y al escuchar mejore el conjunto. No alinees por rutina instrumentos independientes.
2. Si una resonancia solo aparece en una sílaba, localízala con EQ Eight y prueba Dynamic EQ Pro con reducción acotada. Para destacar el ataque del snare compara Transient Shaper Pro en Diferencia. Si hay exceso intermitente de graves, aísla una banda de Multiband Dynamics y revisa los cruces. En Glue Compressor Pro de grupo empieza con 1–2 dB de reducción y compara el golpe a igual sonoridad.
3. En Mid/Side Rack escucha Mid, Side y la suma mono. En Reference Lab usa el mismo tramo de referencia A y mezcla B. Un exceso en B − A pide escuchar esa banda y revisar el arreglo antes de ecualizar. El análisis de diez bandas orienta el ajuste manual. Escribe una diferencia audible y cambia una causa por vez.
4. Comprueba el limitador True Peak del máster con detección 4× y revisa el informe del WAV. Un techo de −1 dBTP sirve como prueba, sujeto al destino. Si falta ataque, baja la entrada o revisa el bus antes de forzar el limitador. Conserva las colas y verifica comienzo, uniones, loop y final.
5. Para proyectos grandes, detén el transporte y coloca el cursor en el pasaje. En el monitor de rendimiento elige Caché de sintes y Preparar sintes desde el cursor. Empieza en 64 MiB y prueba 256 MiB si hay muchas pistas. También existen 128 y 512 MiB. Es un tope de audio preparado, no de RAM total. Repite desde el mismo punto. La caché fija variaciones aleatorias durante las repeticiones. Al cambiar notas o patch vuelve a preparar. La exportación parte del original.
6. Para mantener editables los últimos efectos usa Freeze hasta un insert compatible. En grupos o capas complejas usa Resampling, revisa el audio impreso en mute y evita duplicar la fuente. Guarda una versión antes de Flatten. Comprueba el primer Play, una repetición, un salto y un render. Si falla la reproducción en vivo, informa de los cortes por separado.
7. Reabre el .vdawpack en una sesión limpia. Comprueba medios, canales de pads, tomas, zonas, congelados y automatización. Exporta desde el DAW y compara con la referencia y la versión anterior al mismo nivel. Informa qué fue MIDI, qué se extrajo, dónde se escucha la diferencia y qué quedó sin verificar.

**Ejemplo de pedido para el asistente.** «Revisa del segundo 11 al 15 de mi proyecto frente al 77–81 de la fuente. Conserva lo anterior. Comprueba si la respuesta es voz o lead y si cambia la octava. Prueba primero MIDI y síntesis. Aísla solo las voces autorizadas. Devuélveme una copia editable, un A/B alineado y los tiempos que debo escuchar. Si no pudiste escuchar, indícalo».
