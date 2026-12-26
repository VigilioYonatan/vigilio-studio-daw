## Taller de recreación y producción · edición 236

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

### Revisar capas y editar una frase

1. En **Vista** elige Producción, Grabación, Mezcla o Instrumento según la tarea. Ajusta Densidad y Texto si falta espacio. **Más** despliega herramientas del Piano Roll y **Cadena completa** recupera los efectos al editar un instrumento.
2. Usa **Composición** para localizar el motivo, **Sound Design** para sus capas, **Mixing** para buses y envíos, **Vocals** para voces y **Performance** para preparación y medios. Son filtros visuales. Para oír una pista aislada usa Solo. Si falta una fila, vuelve a Todas y despliega los grupos superiores. Comprueba también los canales del Drum Rack. Auto, Principal, Capa y Voz orientan la vista durante la sesión.
3. En el inspector contrasta coincidencias parciales, notas solapadas, registro y saltos entre voces. Escucha las pistas por separado y juntas a nivel comparable. Si dos pistas tocan lo mismo, revisa timbre, octava, automatización y destino antes de borrar. Una misma interpretación puede alimentar dos instrumentos del rack. Conserva líneas separadas cuando difieran en fraseo o articulación.
4. En **Piano Roll → Frase** confirma el recuento de notas y clips. Selecciona solo el pasaje o los clips del mismo instrumento. Las notas vinculadas comparten edición. La rampa empieza de nuevo en cada clip. CC11 afecta al canal entero y sustituye los puntos del intervalo. Conserva una copia de la expresión anterior.
5. **Ejemplo de cuerdas.** Si el segundo violín duplica exactamente al primero, siléncialo en una copia. Prueba variar articulación y expresión en la pista principal. Si faltan respuestas independientes, recupera la segunda parte. Compara el ataque, la caída de cada nota y la unión con el siguiente compás en mono y estéreo.

| Parte | Qué comprobar antes de duplicar una pista |
| --- | --- |
| Sección de cuerdas | Con Divisi, comprueba el reparto entre notas simultáneas de un mismo clip. Escucha los cambios de arco y el legato al pasar de unísono a acorde. |
| Guitarra eléctrica | Comprueba cuerda, traste y nota anterior. Compara la púa con el ligado antes de subir la ganancia del amplificador. Revisa los bends con la guitarra sola y luego en mezcla. |
| Metales y maderas | Compara entrada y nota sostenida a igual altura. Contrasta presión, soplo y vibrato en el registro útil antes de añadir una segunda familia. |
| Voz y sampler | Compara el ataque y las vocales antes y después del estiramiento. Revisa la opción de formantes con la misma afinación de destino. Si pierde consonantes, conserva la toma original. |
| Batería | Revisa las capas de intensidad y la alternancia de tomas disponibles. Escucha el cierre del hat abierto con el cerrado y comprueba que una sola nota no dispare dos rutas equivalentes. |

### Rutas de modulación y medición de efectos

1. Usa **Alt + clic** sobre una perilla compatible o abre **Rutas** en la cadena. Comprueba pista y destino. Arrastra una fuente al control de esa pista. Compara Base y Modulado durante la frase, revisa Read y desactiva una conexión por vez. Si aparece «Esperando audio», comprueba primero la señal del seguidor. La lectura visual orienta el diagnóstico.
2. **Ejemplo de filtro.** Si el filtro llega al máximo en cada golpe, desactiva el LFO y escucha la macro sola. Revisa la curva de automatización y reduce el rango que satura el destino. Reactiva la ruta y compara en contexto. Antes de **Copiar rutas** guarda el destino y revisa las correspondencias. La operación puede reemplazar fuentes, macros, mezcladores, variaciones y automatización de macros.
3. Detén el transporte y abre **Medir FX**. Elige una instancia de pista o un efecto de fábrica y la frecuencia de la entrega. Usa primero los dos renders offline y repite con **Reloj en vivo** para comparar la captura interna con la exportación. Guarda la referencia y el informe JSON con versión, ajuste y frecuencia. Compara una variable por vez.
4. Selecciona una fila. Escucha **A · Seco** y **B · Igualado RMS**. Comprueba ganancia y fase por frecuencia, inicio del impulso, compensación declarada y diferencia entre rutas. La fase incluye el retardo. El cambio frente a la referencia en la tabla corresponde a 1 kHz. Distingue el inicio medido de la latencia física de la interfaz.
5. La señal de prueba dura 1,2 s. THD estima los armónicos 2 a 8 y Alias observa un solo armónico plegado. Repite con la frase musical y sus colas, especialmente para reverb, saturación y modulación. Un resultado ausente queda pendiente. El tiempo de la prueba incluye preparación y no representa el consumo sostenido de CPU.

### Sesiones grandes y sincronía del audio

1. En Arrangement elige el pasaje más denso. Anota versión, dispositivo, frecuencia, duración, pistas simultáneas, unison y efectos. Prueba en vivo sin caché de sintes, luego con preparación, y exporta el mismo tramo. Mantén idénticos patches, automatizaciones y mezcla. Comprueba que suenen todas las capas, incluidas las colas.
2. Detén el transporte, sitúa el cursor y usa **Estimar caché desde el cursor**. Elige el presupuesto según el tramo y la memoria disponible. La cifra cubre audio PCM preparado. Para ajustar un presupuesto bloqueado vacía antes la caché. **Preparar sintes desde el cursor** permite preparar manualmente. Tras una edición usa **Actualizar clips modificados** y revisa el pasaje afectado.
3. Elige entre **Preparar antes de Play** y **Alta carga · anticipo de sintes**. El umbral de 48 suma copias de osciladores activos por notas simultáneas. Con un oscilador de tres voces por nota, 16 notas simultáneas ya suman 48. En reproducción lineal compatible, el anticipo prepara el arranque de 8 s y trabaja por adelantado si hay margen. En bucle comprueba la vuelta completa. Los clips sin preparar siguen en vivo y una toma preparada fija sus variaciones aleatorias al repetir.
4. **Prueba de sincronía.** Verifica primer Play, repetición, salto y entrada de una frase posterior al arranque. Registra cortes, eventos tardíos, diferencia entre reloj de audio y tiempo transcurrido, caché y tiempo de preparación. Si el audio avanza 59,76 s en 60 s reales, informa 240 ms de atraso aunque el contador de cortes marque cero. El panel de preparación por plugin indica coste de creación. El tiempo DSP del máster cubre ese bloque concreto.
5. Si hay presión, prueba Freeze reversible solo en la cadena costosa y conserva MIDI, preset y medios. Evita recortar unison, efectos, sobremuestreo o frecuencia para mejorar una medición. Verifica el WAV por separado, porque la caché de ensayo no sustituye la síntesis de exportación. Si se pide estabilidad prolongada, comprueba 15, 30 y 60 minutos con el dispositivo de destino y documenta cada punto. Una prueba corta en navegador solo acredita ese intervalo y entorno.

### Bajo con movimiento y buses paralelos

**Objetivo.** Dar movimiento a los medios con una interpretación MIDI. Parte de INIT, guarda una copia y baja el monitor. Este fragmento contiene ajustes de una prueba de FM HD. Los campos se fusionan con el patch de prueba en una copia. Conserva las demás ramas de lab si trabajas sobre un preset existente.

```json
{"Aon":1,"Bon":0,"Con":0,"noiseOn":0,"subOn":0,"Amode":6,"Alevel":55,"Auni":3,"Adet":10,"AratioHD":4,"Aamount":38,"Aroute":1,"F1on":1,"F1cut":52,"F1res":8,"phaseAlign":1,"engineSeed":73,"lab":{"studio":{"precision":true,"A":{"warp":{"on":true,"stages":[{"type":2,"amount":24,"pivot":8}]}}},"bus":{"main":{"A":70},"lanes":[{"send":{"A":20},"chain":["DISTORTION"],"params":{"dist":24,"distMix":100}},{"send":{"A":10},"chain":["EQ"],"params":{"eqMidGain":2,"eqMidFreq":850}}]}}}
```

1. Sostén una nota MIDI 45 dos segundos. Escucha primero con una copia de A y los envíos a cero. Prueba la relación 4 y sube Amount desde 15 hasta 38. En MATRIX → Diseño compara Peine al 24 % con la operación desactivada. El dibujo de ejemplo usa una sierra. Comprueba tu señal con Análisis A/B.
2. En FX reparte A entre MAIN, BUS 1 y BUS 2 al 70, 20 y 10 %. Los envíos toman A antes del filtro de voz. Si el barrido de F1 apenas se nota, silencia los retornos y escucha MAIN. Las tres ramas pueden sumar más nivel del esperado.
3. Prueba LFO 1 sobre F1cut con profundidad 15 y ciclo de un pulso. A 120 BPM, un pulso de negra dura 500 ms. Para un movimiento de frase dibuja una curva lenta de corte y reduce el LFO si llega al límite. Usa el inspector de modulación para identificar qué controla la perilla.
4. Toca dos notas a la vez. Compara DISTORTION en Compartido y Por nota con el mismo nivel de escucha. El modo compartido procesa la suma. Si una nota enturbia la otra, prueba Por nota. En MIX revisa A y las tres copias de unison en vivo. Si el grave pierde fuerza en mono, reduce ancho y desafinación antes de añadir otra pista.

### Campana modal y texturas editables

**Objetivo.** Distinguir un ataque metálico, una resonancia afinada y un ruido de fondo. Escucha el ataque y la cola por separado. Un timbre brillante por sí solo no identifica el instrumento.

```json
{"Aon":0,"Bon":0,"Con":0,"noiseOn":0,"subOn":0,"F1on":0,"F2on":0,"attack":2,"sustain":100,"release":900,"engineSeed":73,"lab":{"studio":{"modal":{"on":true,"input":0,"count":7,"material":0,"decay":1450,"level":48,"width":30}}}}
```

1. En MATRIX → Diseño → Modal activa Resonador modal y elige Golpe. Prueba una nota MIDI 60 de medio segundo. Con siete modos y un decaimiento de 1450 ms, escucha el brillo inicial y cómo se apaga. ENV 1 también limita la cola. Si falta final, alarga Release antes de aumentar el nivel.
2. Si necesitas un sonido sostenido, activa A y elígelo como excitador. Ajusta el envío principal de A para distinguir el tono directo de la resonancia. Si el resultado queda mudo, revisa la fuente y su rango de notas. Para tonos inarmónicos estables prueba ADDITIVE → Frecuencia libre y ajusta un parcial antes de aplicar Prism a todo el grupo.
3. Para una textura de audio aportado, en SPECTRAL selecciona una región estable, fija la raíz y prepara el seguimiento temporal. Compara armónicos, ruido y ataques por separado, luego juntos. La separación es aproximada. Si cambias la región, repite el análisis. Conserva el archivo de origen.
4. Para una cola cambiante, prueba Granos con una muestra autorizada, evolución de dos pulsos, ventana Hann, reversa al 15 % y Grain Seed 73. Escucha el final después de soltar la tecla. Para una alternativa sin audio importado, Imagen convierte brillo en amplitud de parciales. Prueba una línea horizontal cerca de la base y recorre WT Pos. En Tabla FFT edita una copia y conserva el banco inicial.

### Red modular, variantes y biblioteca FX

**Objetivo.** Probar una rama procesada y recuperar sus ajustes sin sustituir la interpretación. Comienza con una red vacía en una copia. Este ejemplo usa una señal de prueba sencilla.

```json
{"Aon":1,"Bon":0,"Con":0,"noiseOn":0,"subOn":0,"Amode":0,"Awave":0,"AbasicExact":1,"Apos":0,"Auni":1,"Alevel":55,"F1on":0,"F2on":0,"phaseAlign":1,"engineSeed":73,"modPatch":{"on":true,"mix":100,"slots":[{"type":"shift","a":"IN","b":"IN","value":100},{"type":"drive","a":"1","b":"IN","value":20},{"type":"mix","a":"IN","b":"2","value":35}]}}
```

1. En MATRIX → Modular conecta IN a Shift SSB, su salida a Saturación y la señal procesada a B de Suma. Deja A de Suma en IN y B al 35 %. Pulsa la salida de origen y la entrada del destino posterior. Para controlar a frecuencia de audio, habilita CV y prueba una profundidad pequeña. Evita ciclos directos. Usa Retorno seguro para un eco filtrado, empezando con 90 ms y 25 % de retorno.
2. Con una senoide de 440 Hz, escucha el desplazamiento de +100 Hz hacia 540 Hz. La rama directa debe conservar 440 Hz. Al invertir el signo, comprueba 340 Hz. El desplazamiento es aditivo en Hz. Para transponer musicalmente usa semitonos.
3. En Inspector revisa módulos sin salida y niveles a cero. Fija la base, deja activa solo la variación de Timbre, prueba 8 % con semilla 42 y vuelve a la base. La variación modifica parámetros del oscilador seleccionado. Comprueba que esos parámetros afecten a su modo de síntesis.
4. En Biblioteca, Guardar cadena conserva la red por voz. Guardar FX conserva MAIN, distorsión multibanda y los dos buses. Hay hasta 32 entradas locales de cada tipo. Recuperar FX mantiene las fuentes, las rutas de modulación y el nivel general. Prueba Deshacer. Para trasladar el sonido a otro equipo, guarda también el proyecto con sus medios.

### Comparar sonido, sincronía y carga

**Objetivo.** Saber si una modificación mejora el sonido o solo lo hace más fuerte. Conserva una versión de control. Repite con el mismo MIDI, tempo, automatización, frecuencia y semillas.

1. En Diseño → Análisis A/B captura A, cambia un solo ajuste y captura B. Se compara C4 durante un segundo a 44,1 kHz. El nivel RMS y el espectro medio usan la nota sostenida. El mapa y el margen de pico incluyen la cola. Pulsa el mapa para escuchar desde un instante. Repite en contexto y en mono. Igual RMS puede dar distinta sonoridad percibida.
2. Para detectar un hueco de fase, compara señal directa, procesada y mezcla al 50 %. Activa la compensación de fase. En BODE con banda lateral única y Alinear SSB, la señal directa conserva 255 muestras incluso al 0 % de mezcla. A 48 kHz son 5,31 ms. Evita añadir ese retardo a mano. Prueba automatizar serum:bodeMix desde cero y serum:bodeShift en ambos sentidos.
3. Para comparar reproducción, congelado y exportación, usa el mismo inicio de clip y deja terminar la cola. Prueba Chorus con una nota sostenida y después Drive, Fold o Rectificar al 50 % de mezcla de red. Si hay discrepancias, comprueba primero tiempos, fase y latencia. Para una prueba de cancelación conserva la ganancia original de las dos señales.
4. Con una red activa, Medir módulos usa entradas de prueba fijas y cuatro voces durante un segundo a 48 kHz. Medir cadena incluye las ramas anteriores y los FX del preset. Ambas muestran la mediana de tres renders. Evita sumar tiempos acumulados o convertirlos en porcentaje de CPU en vivo.
5. En una sesión densa registra cortes, desfase del reloj, notas tardías, memoria y duración primero en vivo y después con preparación. Verifica que todas las pistas suenen. Un golpe modal idéntico puede compartir resonadores y mantener controles de pista separados. Comprueba con mute y con afinación independiente. Conserva unison y sobremuestreo. Si quedan cortes, prepara o congela las pistas más costosas y conserva el MIDI.

**Ejemplo de informe.** Indica tramo, preset y versión, único cambio, diferencia audible, medición, límite de la prueba y decisión de conservar o revertir. Si solo verificaste el archivo exportado, deja la reproducción en vivo como pendiente.
