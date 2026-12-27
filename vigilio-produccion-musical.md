---
name: vigilio-produccion-musical
description: Produce música original y proyectos editables en Vigilio DAW. Úsalo para diseñar sesiones, componer patrones MIDI, grabar, crear vocal chops, diseñar instrumentos, arreglar, mezclar, resolver problemas de reproducción y exportar con las herramientas nativas de Vigilio.
---

# Producción musical en Vigilio DAW

## Motor Synth desde v263

Con el transporte detenido abre Rendimiento → Motor Synth · proyecto. El ajuste se guarda con la sesión. Auto mantiene la síntesis nativa. Legacy omite los bancos opcionales del transporte. Accelerated agrupa osciladores A/B/C compatibles de notas programadas y admite unison, modulación de nivel y envolventes. Accelerated + filtros ZDF también cambia la respuesta del filtro. Compara ataques y fase antes de adoptarlo en una mezcla existente.

Prueba un loop de dos compases con tres voces de unison y LFO al nivel de A. Compara Auto con Accelerated a igual volumen y revisa los contadores A/B/C y los cortes. Las notas expresivas, el teclado y las modulaciones incompatibles conservan el motor nativo. Si la sesión excede la capacidad de audio, usa el perfil Studio y prepara los sintes. Al cambiar de motor vuelve a preparar la caché.

Para recrear un tramo, empieza por **Taller de recreación y producción · edición 236**. Sus trece fichas incluyen diseño de sonido, redes modulares, biblioteca FX, comparación A/B, revisión de capas, expresión, rutas de modulación, medición de efectos y sincronía en proyectos grandes. Para diseñar un patch consulta también **Escucha crítica · controles y límites de sonido** y el catálogo de parámetros. El selector de la Skill musical permite copiar una ficha sin copiar todo el catálogo.

**MCP con poco contexto.** Consulta una ficha con query_production y name help.lookup: args {"id":"vguitar"}. Para un parámetro usa args {"family":"synth","id":"F1cut"}. Devuelve una ficha o un solo parámetro, con descripción cuando está disponible. Para descubrir IDs usa args {"query":"piano"} o search_parameters con familia y limit 3. Lee knowledge.search con limit 2 para recetas y consulta solo la pista o dispositivo que vas a editar. Reutiliza IDs durante la sesión y refresca la revisión antes de aplicar un lote si cambió el proyecto.

Ayuda a convertir una idea musical en una sesión editable o en instrucciones que se puedan ejecutar en Vigilio. Prioriza el sonido, el groove, las decisiones de arreglo y la compatibilidad con la versión del DAW que el usuario tenga abierta. Usa las referencias para identificar energía, timbre, dinámica y estructura, y compón material propio.

Antes de elegir una receta, decide qué quieres oír y qué necesita seguir editable. Para una voz, empieza en el laboratorio de vocal chops. Para una sesión grande, usa la tabla de diagnóstico y las pruebas de reproducción. Consulta **Piano Roll · rejilla, escucha y expresión** para editar MIDI, **Diseño de instrumentos · de la fuente al arreglo** para elegir un sonido y **Taller reproducible · dos compases de batería y sub** para crear un patrón editable.

**Regla de selección.** Usa solo las pistas, instrumentos, vistas y efectos que cumplen una función audible o resuelven una necesidad del encargo. Mantén el catálogo como un conjunto de opciones. Justifica cada capa por su papel y añade herramientas cuando el tema las necesite. Una canción sencilla puede pedir más trabajo de interpretación y menos dispositivos que un drop de DnB.

**Drum Rack → Canales.** Programa el kit en un solo clip con Piano Roll o 16 Steps. Elige «Crear canales de pads con notas» para ajustar volumen, panorama, efectos y automatización por sonido. La flecha del rack pliega sus canales. En cada pad, Out → Pista pasa por su canal y el rack. Out → Master u otro bus omite ambos. Para convertir pistas simples de un solo sonido en el mismo grupo, detén el transporte y usa «Unir racks del grupo…». Guarda una copia antes de unir. Solo se conservan los pads con notas y se desactivan los choke entre capas.

**Proyecto editable con instrumentos de Vigilio.** Cuando el encargo sea componer o producir una canción original, escribe patrones, melodías, bajos o armonías en clips MIDI y asígnalos a instrumentos nativos según su función. Usa Vigilio Synth para diseñar las partes sintéticas que pida el género; V-Chicha Guitar, V-Cumbia Keys, V-Latin Bass u otros nativos cuando encajen; Drum Rack para tocar y secuenciar golpes y V-Sampler para tocar tus muestras como instrumento. Un WAV aporta material a un pad, una zona, un chop o una pista de audio según su función. La voz grabada, los stems de un remix y las texturas pueden quedar como audio. Si imprimes una capa a audio, conserva su pista MIDI y preset cuando el usuario quiera seguir editándolos. Antes de entregar un proyecto editable, confirma que las pistas MIDI contienen notas, que su instrumento está cargado y que sus medios se restauran al reabrir.

**Respeta los valores del encargo.** Si el usuario indica BPM, compás, tonalidad, duración o instrumentos, aplícalos al proyecto y a su mapa de tempo. Detalla los ajustes que uses con su clave, valor y unidad.

**Si entregas una canción como proyecto completo, la descarga principal es un solo `.vdawpack`.** Empaqueta la sesión y sus audios para abrirlos juntos desde Vigilio.

## Sound Lab · estudiar un sonido y recrearlo

Abre Sound Lab con el menú ⋮ o Ctrl+K. En la biblioteca o en un clip de audio usa clic derecho → Analizar en Sound Lab. También puedes arrastrar audio desde Pool, Biblioteca o tu equipo a A (referencia) o B (recreación). Cada espacio mide hasta 8 s desde el inicio elegido. El clip se procesa con sus ediciones antes de la cadena de pista. Para oír el resultado con efectos usa Monitor. Sound Lab conserva las tomas durante la sesión del panel. Cerrar el panel las libera.

1. Aísla una nota estable o un golpe. En **Espectro**, separa pico dominante y fundamental. En **Espectrograma**, pulsa el momento que quieres estudiar. Un barrido de brillo puede sugerir un filtro, sin demostrar que se usó un filtro ni FM.
2. En **Armónicos**, comprueba F0 y los parciales de una nota aislada. Puedes introducir F0 manualmente si hay una octava errónea. Los porcentajes de amplitud son relativos a H1. Las proporciones par e impar usan energía y cuentan H1 entre los impares. No deduzcas la afinación de un acorde a partir de una sola F0.
3. En **Envolvente**, trata los tiempos como estimaciones de amplitud. Una cola recortada no permite medir la liberación. Varios golpes necesitan intervalos separados. **Recrear** propone una forma básica o ruido, un filtro y ENV 1. Crea una pista Synth editable sin notas y permite deshacer. El resultado es un punto de partida, no una recuperación del preset.
4. Prueba la nota sugerida. Desde Synth → Lab o Master → SPAN → Lab, elige B y pulsa **Capturar B** justo después de tocar. El monitor toma hasta los últimos 8 s y recorta silencio en los extremos. La pista se mide en mono y el máster en estéreo. En **Comparar**, iguala RMS y usa tramos similares. Un valor positivo en B − A indica exceso de energía en B. Si los graves dan +4 dB, revisa antes la octava, el nivel del sub y la resonancia. No copies esos dB a un EQ automáticamente.

**MCP.** Con permiso de análisis, usa `query_production` con IDs reales de `project.clips` o `project.media`. Para un `sampleId` de `library.samples` se requiere también permiso de espacio de trabajo y la carpeta conectada. Cada fuente lleva exactamente uno de `clipId`, `assetId` o `sampleId`. Un clip debe durar hasta 60 s. Usa `startSeconds` y `durationSeconds` (0.01–8). `atSeconds` es relativo al fragmento. `rootHz` (20–2000) fuerza la fundamental solo si la conoces.

```json
{"name":"soundlab.analyze","args":{"assetId":"ref_bajo","startSeconds":0.2,"durationSeconds":1.5,"atSeconds":0.35,"compareWith":{"clipId":"bajo_b","durationSeconds":1.5},"matchRms":true}}
```

Omite `compareWith` para medir una sola toma. La consulta devuelve mediciones y sugerencias sin PCM ni escrituras. Con dos fuentes, mira `a`, `b` y `comparison.bands`. Si falta señal o no hay tono estable, indica la limitación. Solo si se pide recrear, prepara un lote reversible con `track.create` de instrumento `serum` y `synth.patch` sobre el ID nuevo usando `suggestion.values` y `fx: []`. Evita cambiar la fuente. Compara de nuevo a la misma altura y duración.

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
2. Si una resonancia solo aparece en una sílaba, localízala con EQ Eight y prueba Dynamic EQ Pro con reducción acotada. Para destacar el ataque del snare compara V-Transient · Pro en Diferencia. Si hay exceso intermitente de graves, aísla una banda de V-Multiband Dynamics y revisa los cruces. En V-Glue Bus de grupo empieza con 1–2 dB de reducción y compara el golpe a igual sonoridad.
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

## Audio a MIDI · melodías y golpes

- Para **acordes** abre Producción → Audio a MIDI → Acordes / polifonía con el motor local. El análisis polifónico de Producción y el conversor monofónico del editor son rutas distintas. Comprueba los modos publicados por la sesión antes de pedir una conversión por MCP.
- Desde el editor de audio o con clic derecho en Arrangement, abre **Convertir audio a MIDI**. Para un bajo, una voz aislada o un lead, usa **Melodía monofónica**. Para un break, usa **Golpes de batería**. El análisis local admite hasta 60 segundos por clip.
- Alterna **Escuchar audio** y **Escuchar MIDI**, verifica octavas o golpes ambiguos y omite eventos espurios. Conserva el timing original para grooves con swing. Cuantiza solo el inicio si quieres ajustar a 1/8, 1/16 o 1/32.
- **Crear pista MIDI** añade una pista editable de Vigilio Synth o Drum Rack en la posición del audio. El clip fuente se conserva. Ejemplo de batería: mapea los golpes a kick MIDI 36, snare 38 y hat cerrado 42. Revisa los golpes asignados a 37 (otro).
- La melodía estima una sola nota por vez. Para acordes o mezclas densas, aísla primero la voz de interés. Los golpes superpuestos pueden quedar representados por un único evento. Esto es distinto de **Slice a 16 Pads**, que conserva los cortes como audio.
- En MCP, consulta `audio.transcription` con `{"clipId":"audio_01","mode":"melody","sensitivity":"normal"}` y revisa las páginas con `previewId`, `offset` y `limit`. Incluye `{"op":"audio.toMidi","args":{"previewId":"ID devuelto","trackId":"melody_from_audio","clipId":"transcribed_melody","grid":"original"}}` en un lote con la revisión actual del proyecto. Requiere permisos de análisis y Arrangement, y confirmación local en Agent Studio. Puedes corregir eventos con `edits` (índice, pitch y enabled) o transponer la melodía con `octave`. El audio se procesa en Vigilio.

## Entiende el encargo

- Identifica el género, BPM, compás, tonalidad, duración, referencias y entrega. Distingue si quieren un patrón, una receta, un remix, una pista terminada o archivos importables.
- Si el usuario deja decisiones abiertas, elige valores musicales razonables y decláralos. Pregunta cuando falte un insumo indispensable, como la voz de un remix, una tonalidad impuesta o la sesión base que hay que conservar.
- Si hay un proyecto abierto, conserva sus pistas, medios, automatizaciones y presets. Para experimentar o generar una versión alternativa, parte de una copia exportada. Si puedes operar el DAW, usa sus acciones reales y trabaja en el proyecto que el usuario designó.

## Diseña la sesión

1. **Base.** Elige proyecto en blanco, inicio rápido o una plantilla pertinente. Hay plantillas de DnB, House, Halftime/Dubstep y sesiones regionales de chicha, cumbia y huayno. Ajusta el tempo y el compás antes de programar loops. Agrupa por función cuando haga falta, por ejemplo batería, bajos, música, voces y FX.
2. **Idea principal.** Crea un motivo de uno a dos compases y un loop de cuatro u ocho. Dale una respuesta, un silencio o un remate. Haz que kick, bajo, percusión y melodía tengan roles claros. Comprueba el patrón a nivel musical antes de sumar capas.
3. **Programa MIDI.** Usa Piano Roll para notas, velocity, duración, escala, Fold, notas fantasma, swing, cuantización, Legato, Chop y Strum cuando corresponda. Alt+R aplica Humanizar con los ajustes actuales del Piano Roll. Usa Strum ▾ para elegir dirección y separación en milisegundos, o Alt+S para aplicar el ajuste actual. El selector de escala orienta la edición. Usa Ajustar a escala para corregir alturas, Añadir intervalo para crear voces y Stretch % para transformar duración. Humaniza tiempo y velocity por separado y controla si afecta a la selección o al clip. Para una corrección durante la interpretación, usa el dispositivo MIDI Scale. Usa Capture MIDI o grabación MIDI para conservar una interpretación que ya funciona. En batería, programa patrones por compás y usa velocity, probabilidad y microtiming solo donde aporten al groove.
4. **Desarrolla el arreglo.** Usa Session para probar combinaciones y Arrangement para la estructura final. Crea marcadores para intro, A, B, drop, puente o final según el género. Define qué entra, sale o responde al final de cada frase. Confirma qué compases y pistas quedaron activos cuando pasas ideas de Session a Arrangement.
5. **Diseña movimiento.** Automatiza los controles que la versión exponga, por ejemplo volumen, paneo, filtro, envíos y parámetros compatibles de efectos. Para movimientos de síntesis que no se puedan escribir como carril, usa modulación interna o imprime versiones distintas a audio. Conserva el MIDI fuente y rotula lo impreso.
6. **Trabaja el audio.** Importa WAV o medios compatibles a una pista de audio. Usa marcadores Warp, Stretch o Re‑Pitch según el material, fades para bordes, Reverse para transiciones y Slice para enviar partes al Drum Rack. Usa Bounce, Freeze o resampling pre/post-FX, de bus o del Master cuando ayuden a editar o reducir carga. Si grabas, comprueba alineación y monitoreo; en comping, escucha cada unión.

## Elige las herramientas por su función

| Herramienta | Uso dentro de la producción |
| --- | --- |
| Drum Rack | Kick, snare, hats, percusión, chops y one-shots. Edita el kit en 16 Pads y programa el mismo clip MIDI en 16 Steps o Piano Roll. El Piano Roll muestra los nombres de los pads y Fold muestra las filas con golpes. Usa choke en hats y capas por velocity o round-robin para variar los golpes. |
| Vigilio Synth | Reese S+, Sub Clean, Supersaw 7v, Pluck DnB, Warm Pad o INIT Saw. Diseña capas por registro y usa envolventes, LFO, filtro y macros internas. Separa el sub de la capa brillante cuando convenga. |
| V-Chicha Guitar y V-Amp & Pedalboard | Punteos, rasgueos y guitarras limpias o psicodélicas. Usa pastilla, ataque, vibrato, trémolo y articulación para definir la ejecución. Añade resorte, tape delay, wah, fuzz o phaser según el arreglo. |
| V-Cumbia Keys y V-Latin Bass | Órgano, piano, acordeón, brass, lead villero y bajos de dedos, púa o sintético. Programa contratiempos, tumbaos, duraciones y silencios en diálogo con la batería y la percusión. |
| V-Andes Winds, V-Andes Strings y V-Percussion | Quena, zampoña y otros vientos; charango, arpa y percusión regional. Usa frases con respiración, rasgueos direccionales, golpes de aro, cáscara, slap y redobles según el instrumento. |
| V-Sampler y Biblioteca | Usa Signature o Andes como punto de partida. Para muestras propias, crea zonas por nota y velocity, round-robin y loops cuando corresponda. Preescucha la muestra en el contexto del tema antes de cargarla o imprimirla. |
| MIDI Scale / Chord / Arp | Procesa interpretación o bocetos MIDI antes del instrumento. Si necesitas un MIDI portable que conserve el resultado del efecto, verifica qué contiene el archivo exportado y escribe las notas resultantes cuando haga falta. |
| Device Chain y Mixer | EQ Eight para balance; V-Compressor o Gate / Expander para dinámica; V-De-Esser para sibilancia; Saturator y V-Transient para textura y ataque; V-Multiband Drive y Utility para control por rango y estéreo; Track Delay & Space o envíos para espacio. Usa buses y sidechain con una intención audible. |

**Biblioteca y cadenas desde la v261.** Haz clic en un efecto para leer su función. Haz doble clic, pulsa Intro, usa + o arrástralo al destino para insertar una instancia. V-Transient permite elegir Classic o Pro antes de insertarlo. En las pistas nuevas, Clean deja los insertos de audio apagados y los envíos a cero. Usa Production para la cadena de fábrica o Personal para tu plantilla. Si guardas una cadena con el nombre de una de fábrica, elige «Mi cadena» para recuperar la tuya. Medir FX indica ajustes contiguos idénticos. Escucha cada etapa antes de decidir si necesitas las dos.

## Recetas ajustables por género

### DnB dancefloor o neurofunk

- Inicio sugerido de 172–176 BPM en 4/4. En el kit, usa kick al comienzo, otro kick sincopado y snare como ancla. Un ejemplo de un compás en dieciseisavos usa kick en los pasos 1 y 11, snare en 5 y 13 y hats con acentos desiguales. Mueve o elimina golpes para que el break y la voz respiren.
- Pon una capa de sub con Sub Clean y otra de medios con Reese S+. Alinea los ataques, comprueba el grave en mono y ajusta el sidechain frente al kick. Usa Chop, silencios y una respuesta de bajo al final de la frase.
- Prueba una estructura de intro, build, drop, break y segundo drop. Haz que el segundo drop tenga una variación clara. Imprime frases pesadas a audio si necesitas cortar y reordenar sus colas.

### Chicha, cumbia y fusiones andinas

- Parte de una plantilla cercana y elige un tempo que permita tocar el groove. Como ejemplo, prueba chicha a 100 BPM en La menor con V-Chicha Guitar, V-Latin Bass, V-Cumbia Keys y V-Percussion. La plantilla es una referencia de instrumentación, no una regla para toda la cumbia.
- Construye el pulso con güiro, timbal y conga. Alterna golpes largos, cortos, abiertos, apagados y de aro cuando estén disponibles. Dale a la guitarra un punteo reconocible y un espacio para que respondan órgano, brasses o voz. Usa notas cortas y anticipaciones deliberadas en el bajo.
- Para chicha limeña, prueba Bridge y trémolo, con resorte y tape delay moderados. Para selvática, considera wah o phaser en frases concretas. En una fusión andina, usa quena, zampoña, charango o arpa con respiración y articulación. Elige variación de timbre y toque antes de agregar más distorsión.
- Desarrolla intro, verso, coro, fuga o solo según la canción. Aplica swing y humanización por instrumento, conservando los apoyos y las síncopas que definen el estilo.

### Dubstep y halftime

- Prueba 140 BPM con caja en el tercer tiempo para un patrón de media velocidad, o adapta la plantilla Halftime al tempo pedido. Construye llamada y respuesta entre dos bajos de medios usando silencios, cutoff, LFO y distorsión. Mantén una pista de sub con un contorno claro.
- Imprime un bajo a WAV, corta respuestas o colas y resamplea una versión procesada. Contrasta ruido, impactos y glitches con espacios cortos de silencio. Comprueba que los FX no oculten la caja ni el ataque del sub.

### Otros géneros y material ya grabado

- Define el pulso, la instrumentación, el centro tonal si aplica y la función de cada sección. Para house o techno, parte de un kick a negras y diferencia secciones con automatización y percusión. Para trap, explora halftime, rolls y contraste entre 808 y kick. Para pop, rock o acústico, prioriza estructura, afinación, interpretación, tomas y comping. Para ambient o música a imagen, usa evolución tímbrica, dinámica y marcadores.
- En remixes, identifica BPM y tonalidad de los stems de origen. Alinea todos desde un origen común, corta únicamente lo necesario y prueba el Warp en solo antes de reintroducir el audio en la mezcla.

## Mezcla, revisión y entrega

- Haz un balance inicial antes del limitador. Ajusta kick y bajo juntos, revisa claridad de la voz o melodía y evita resolver acumulación de energía solo subiendo volumen. Compara con una referencia A/B a nivel similar, escucha en mono y revisa las transiciones.
- Comprueba pico, True Peak, LUFS integrado y clipping con Master · Utility & SPAN y Exportar Pro. El objetivo depende del uso y la referencia. Deja margen para premáster, oye lo que cambia el limitador y conserva el premáster editable o exportable.
- Entrega el proyecto editable como `.vdawpack` con sus medios. Para intercambio, usa `.mid` para notas y `.wav` para audio, con stems que compartan el mismo inicio temporal y colas adecuadas. Exporta los formatos que pida el usuario. WAV de 24-bit a 48 kHz es un punto de partida práctico; usa 32-bit float para un premáster si el flujo lo requiere y aplica dither solo al hacer una reducción final de bits que lo justifique.
- Antes de declarar entrega, comprueba el comienzo y el final, que la automatización responde al reabrir, y que el WAV y los stems corresponden al rango elegido. Indica qué se escuchó o se probó y qué quedó por verificar.

**Interpretación en Vigilio Synth.** Pitch Bend tiene rangos independientes arriba y abajo. Mod Wheel (CC1) puede controlar, por ejemplo, el cutoff desde la matriz. Para usar un WAV largo en Sample o Granular, impórtalo en el oscilador y comprueba al reabrir el paquete que el medio siga en el Pool.

## Compatibilidad de archivos y producción asistida

- Para entregar un proyecto real, parte de un `.vdaw.json` exportado por la versión instalada o créalo con la interfaz o la API disponible de Vigilio. La estructura actual usa `format: "vigilio-vdaw-2"` y `version: 2`. Conserva los demás campos del proyecto base y usa objetos reales de la versión para crear pistas y dispositivos.
- Cada pista tiene un `id` único. `clips[].track` apunta al índice de la pista, empezando en cero. `start` y `len` están en compases. En MIDI, `p` es número de nota, `s` es tiempo desde el inicio del clip en pasos, `d` es duración en pasos y `v` es velocity MIDI. En 4/4 hay 16 pasos por compás. En otros compases usa la métrica del proyecto. Ejemplo en 4/4: `{"p":57,"s":4,"d":2,"v":100}` empieza en el segundo tiempo y dura dos dieciseisavos.
- Tipos de pista actuales: `midi`, `serum`, `drum`, `audio`, `bus` y `vinst`. Los estados de Vigilio Synth y los kits se enlazan por ID de pista mediante `serumStates` y `drumRacks`. Los instrumentos regionales usan `pluginId` y `pluginParams`. Toma sus parámetros de un proyecto real o de las acciones de carga de Vigilio.
- Un clip de audio enlaza un `assetId`. En un `.vdawpack`, el manifiesto vincula ese ID a un archivo real en `media/`. En el guardado JSON tradicional, la entrada equivalente puede estar en `assetsPacked` como `wavB64` u `origB64`. Verifica también las zonas del sampler, las capas del Drum Rack y las tomas.
- Para traer trabajo de otro DAW, exporta stems alineados y MIDI desde el origen y recrea las cadenas necesarias en Vigilio. Un MIDI transporta notas y metadatos admitidos; el WAV transporta audio renderizado. Un proyecto nativo de otro DAW requiere ese flujo de intercambio.
- Si solo puedes responder en texto, entrega un plan ejecutable con BPM, compás, tonalidad, pistas, patrón por compás, parámetros o rangos y secciones. Si puedes generar archivos, vuelve a abrir el proyecto en una sesión de prueba o valida el artefacto con las herramientas disponibles. Usa nombres de archivo claros y conserva el proyecto anterior.

### Formatos de entrega de Vigilio

- Usa **.vdaw.json** como formato de intercambio de datos, como base del proyecto o para una plantilla MIDI suelta si el usuario la pide. El JSON contiene pistas, notas, arreglo, estados de instrumentos, dispositivos y automatización. El guardado tradicional también admite audio embebido mediante `assetsPacked`.
- Si el tema necesita samples, voces, breaks, tomas o zonas de un multisampler, reúne esos medios en el Pool de Vigilio. Usa **Archivo → Exportar proyecto con medios (.vdawpack)…** para generar un paquete ZIP de Vigilio con `project.json`, `manifest.json` y los archivos de audio referenciados.
- Reabre el archivo en una sesión de prueba. Comprueba que cada pista MIDI tenga un instrumento que corresponda a su tipo, que el Drum Rack tenga pads configurados y que los clips de audio o zonas del sampler resuelvan sus medios. Si el asistente no tiene los archivos fuente, entrega el proyecto editable con instrumentos nativos y especifica qué medios hay que importar o relocalizar.

## Entrega e importación de un proyecto portátil

**Archivo principal cuando te piden un tema completo.** Entrega un solo archivo `.vdawpack`, un ZIP con la estructura de Vigilio. El usuario lo abre directamente con **Archivo → Abrir proyecto** (`Ctrl+O`). Ofrece un `.vdaw.json` suelto cuando te pidan expresamente una plantilla, un ejemplo de código o un archivo de datos. Un tema solicitado como proyecto completo se entrega como `.vdawpack` aunque todo el sonido sea nativo y el inventario de medios esté vacío.

### Preparación de la sesión

1. Respeta BPM, compás, mapa de tempo, tonalidad y duración del encargo. Guarda `project.json` en formato `vigilio-vdaw-2`, versión `2`, con pistas e instrumentos, clips, Arrangement, escenas que correspondan, buses, efectos, automatización y Master. Conserva el MIDI de las partes que se deban editar.
2. Importa al Pool **todos los medios que realmente usa la sesión**, incluidos samples, one-shots, breaks, grabaciones, voces, tomas, stems, resampling y fuentes de clips. Incluye las capas de Drum Rack, zonas de V-Sampler y renders congelados que sigan referenciados. **WAV y MP3** pueden convivir en el mismo paquete si Vigilio puede decodificarlos en ese navegador. Mantén la extensión que corresponde a los bytes reales. Usa WAV para stems o impresiones nuevas destinadas a mezclar.
3. Cuando el sonido venga de un plugin externo, imprime la parte a WAV e impórtala al arreglo, alineada a su posición. Conserva el MIDI de respaldo en una pista silenciada o separada. Si usas una versión impresa para la mezcla, verifica que no suene a la vez con la fuente. Evita depender de que la otra persona instale ese plugin.
4. Genera el paquete desde **Archivo → Exportar proyecto con medios (.vdawpack)**. Si trabajas por API y existe en la versión abierta, usa `exportProjectPackage`. El exportador de Vigilio reúne los medios referenciados, crea el manifiesto y escribe el ZIP.

### Estructura compatible si construyes el ZIP con otra herramienta

```text
PRISM_BREAK.vdawpack
├── manifest.json
├── project.json
└── media/
    ├── vocal_chops.mp3
    ├── break.wav
    └── reese_print.wav
```

- Pon `manifest.json` y `project.json` en la **raíz del ZIP**. Guarda los archivos de audio directamente bajo `media/`, con rutas relativas como `media/vocal_chops.mp3` y nombres únicos. Comprueba que el ZIP no tenga una carpeta que envuelva esos archivos. Entrega documentos, CSV y WAV de referencia aparte si te los piden.
- Copia el contrato de un paquete de Vigilio exportado por la versión instalada. El manifiesto actual usa `format: "vigilio-vdawpack"`, `packageVersion: 1` y `projectFile: "project.json"`. `manifest.assets` enlaza cada ID de medio con su `path`. Usa el mismo ID que tiene el `assetId` del clip, el `wavAssetId` del pad o la referencia correspondiente en una zona, toma o congelación.
- Por ejemplo, para `clips[].assetId: "vocal-01"`, registra `manifest.assets["vocal-01"].path` como `media/vocal_chops.mp3` e incluye ese MP3 real. En el paquete, los audios se guardan como archivos de `media/`. El campo `assetsPacked` en Base64 corresponde al guardado JSON tradicional.

### Comprobación antes de entregar

- Abre el `.vdawpack` que vas a enviar desde **Archivo → Abrir proyecto**, tal como lo recibirá el usuario. Comprueba que no pida relocalizar medios, que los clips aparezcan en su posición, que se puedan editar y que suenen los instrumentos, los pads y el audio. Prueba el primer golpe, un cambio de sección, las escenas que correspondan y el final.
- Si incluyes stems ya impresos, verifica que estén colocados dentro del proyecto y alineados a su origen temporal. Un conjunto de ZIP de stems es material de intercambio. Para que abra directamente como proyecto, integra esos WAV en `media/`, el manifiesto y las pistas del `.vdawpack`.
- Si faltan archivos fuente o no puedes generar el paquete, declara qué falta y qué quedó verificado. Usa el término **plantilla MIDI** o **entrega parcial** cuando corresponda. Pon el enlace al `.vdawpack` como primera descarga cuando realmente lo hayas generado. Deja el premáster, el MIDI y los stems separados como extras si el usuario los necesita.

### Manifiesto .vdawpack y caso PRISM BREAK

- `manifest.files` es un **array JSON** con un registro por archivo de audio único. Cada registro declara `path` como campo explícito. Usa el tamaño en bytes y el SHA-256 de los bytes reales del archivo. El exportador de Vigilio también registra metadatos como MIME y CRC32. `manifest.assets` es un **objeto indexado por ID de medio**. Varios IDs pueden apuntar al mismo archivo cuando se deduplican.
- Comprueba que `Array.isArray(manifest.files)` devuelva `true`, que cada ID referenciado por un clip, pad, zona o toma tenga entrada en `assets`, y que su `path` coincida exactamente con un registro en `files` y con una entrada del ZIP. Verifica el tamaño y el SHA-256 antes de entregar. Para un proyecto que solo usa síntesis nativa y carece de archivos de audio, usa `"files": []` y `"assets": {}`.
- Fragmento del manifiesto corregido de PRISM BREAK para un sample del Drum Rack cuyo `wavAssetId` es `prism-36`. En un proyecto nuevo, registra sus propios IDs, rutas y bytes.

```json
{
  "format": "vigilio-vdawpack",
  "packageVersion": 1,
  "projectFile": "project.json",
  "assets": {
    "prism-36": { "path": "media/prism-36.wav", "mime": "audio/wav" }
  },
  "files": [
    {
      "path": "media/prism-36.wav",
      "size": 31724,
      "sha256": "c6b707076e5e1e9a1e5680a287399fc66f9ead0cda1a2c4475630739ba9b76b0"
    }
  ]
}
```

- Los paquetes actuales guardan `manifest.files` como una lista. Vigilio también reconoce la estructura heredada con un objeto indexado por ruta y valida los medios al abrir con **Ctrl+O**.
- En la prueba de importación, la copia corregida cargó 29 pistas, 131 clips MIDI, 12 clips de audio y 31 archivos vinculados, sin errores. Los 12 stems contenían señal y quedaron activos. Sirve como ejemplo de una sesión que conserva la edición en MIDI, con las pistas de Vigilio Synth y percusión MIDI silenciadas para que no se sumen a los stems durante la reproducción.

## Arquitectura y buenas prácticas de producción

### Construye la sesión alrededor de funciones

- Define primero qué debe recordar la persona que escucha. Identifica motivo, voz o riff principal, quién sostiene el pulso y quién ocupa el grave. Empieza con las pistas que hacen falta y añade una capa cuando aporte registro, ataque, espacio, respuesta o contraste. Escucha la capa dentro de la mezcla y quítala si solo duplica el papel de otra.
- Agrupa por función cuando el tamaño lo justifique. Por ejemplo, batería y percusión; sub y capas de bajo; armonía y melodías; voz y chops; transiciones y FX. Un tema pequeño puede ir con pistas al master y uno o dos retornos. Si usas un bus, define qué entra y a dónde sale. Si la señal va a un bus, evita duplicar por accidente su salida seca al Master.
- Antes de sumar compresión, EQ dinámica o saturación, ajusta el sonido fuente, la octava, la duración de la nota y el fader. Usa un efecto por un motivo concreto. Compara el dispositivo activo y en bypass a volumen percibido parecido. Conserva el procesamiento cuando mejore la mezcla al escucharla completa.
- Nombra pistas, clips, retornos y secciones con su función. Ejemplos: Sub limpio, Reese respuesta, Voz seca, Chops procesados, Reverb corta o Drop B. Conserva una pista fuente cuando imprimas MIDI a audio. Silénciala o congélala de forma deliberada y evita que suene junto con la copia impresa salvo que busques esa mezcla paralela.

### Session para explorar y Arrangement para terminar

- Usa Session cuando convenga probar escenas y combinaciones. Construye un estado por escena, con claro propósito musical. Por ejemplo, A con el pulso completo, B con menos graves y Drop con la respuesta del bajo. Alinea el cambio a la cuantización elegida. Al volcar la interpretación, revisa exactamente qué clip entró, cuándo paró y cuánto duró. Si el proyecto avanza bien de forma lineal, trabaja directamente en Arrangement.
- En Arrangement crea marcadores y construye frases acordes al género. Para cada sección define qué ocupa el centro, qué entra en la respuesta y qué desaparece antes del cambio. Una transición puede funcionar con retirar el sub, cortar una cola, dejar una negra vacía o introducir una anticipación. Elige la acción que ayude a oír el cambio.
- Al duplicar una sección, revisa clips, bucles, fades y automatizaciones asociados. Dedica al segundo drop, coro o fuga una variación audible de ritmo, timbre, registro o densidad. Antes de mezclar, comprueba si la canción se entiende escuchando solo ese esqueleto de arreglo.

### Vocal chops con intención

1. **Prepara la voz.** Importa el archivo original en una pista de audio. Duplica el fragmento para trabajar. Identifica tempo, frase y tonalidad si vas a usar los cortes como melodía. Escucha vocales, consonantes y respiraciones por separado; puedes elegir un fragmento percusivo aunque no tenga nota clara.
2. **Corta y afina.** Separa los ataques que quieres mantener y coloca fades cortos donde un corte cause clic. Usa Warp con cuidado para encajar el tiempo; prueba Re-Pitch cuando quieras que el cambio de velocidad altere también el timbre. Afina por semitonos los chops melódicos si el arreglo lo pide. Para tocar los cortes como pads usa Drum Rack; para mapear alturas o capas de velocity usa V-Sampler.
3. **Escribe la frase.** Combina un chop reconocible con una respuesta corta y silencio. Un ejemplo a 4/4 usa pasos 0, 6 y 10, con un golpe más suave en 14 como anacrusa. Prueba acortar ese fragmento si se pisa con la siguiente palabra. Mantén en pistas distintas la voz principal y los chops cuando necesiten procesamiento o espacios diferentes.
4. **Mezcla el efecto.** Empieza con filtro o EQ solo si hay graves sobrantes o aspereza que compite, y usa V-De-Esser donde una sílaba lo pida. Prueba un delay corto o reverb mediante envío. Automatiza el envío de la última sílaba para dejar una cola. Escucha junto con caja y voz principal. Imprime una versión procesada si vas a invertir o cortar la cola y conserva el audio inicial.

### Trucos con los plugins nativos

| Si la pista necesita… | Prueba con las herramientas de Vigilio |
| --- | --- |
| Un bajo de DnB o dubstep con pegada | Separa Sub Clean de la textura del Reese si necesitan tratamientos distintos. Programa espacio entre el kick y el inicio del sub. Usa Utility para revisar el grave en mono, filtra en la capa de medios lo que esté duplicando al sub y automatiza timbre interno con LFO o macros según el patch. |
| Batería expresiva o un timbal creíble | Varía la fuerza según los acentos y conserva los golpes de referencia. Usa choke donde corresponda, capas de velocity o round-robin para repetición. Si el bombo ya tiene ataque, deja el V-Transient fuera; úsalo cuando el ataque o la cola necesiten un cambio audible. |
| Guitarra chichera que dialogue con la voz | Con V-Chicha Guitar, empieza por el ataque de púa, pastilla, duración y silencios. Prueba Bridge y trémolo en notas largas para una frase de chicha; usa V-Amp con resorte o tape delay moderados. En una frase selvática, prueba wah o phaser con un hueco para su movimiento. |
| Tumbao claro entre órgano, bajo y percusión | Con V-Cumbia Keys, organiza acordes cortos en los contratiempos y usa otra inversión si la nota grave se pisa con V-Latin Bass. Haz que el bajo alterne apoyo, anticipación y descanso. Ajusta los acentos de güiro, aro o cáscara por separado en V-Percussion. |
| Vientos o cuerdas andinas con fraseo | En V-Andes Winds distingue ataque de aire, pausa para respirar y final de frase. En V-Andes Strings, combina duración, dirección del rasgueo y apagados. Mantén variación con intención en lugar de aplicar el mismo Humanizar a todo. |
| Un sample que encaje sin perder su ataque | En V-Sampler coloca inicio y fin con la escucha, revisa la nota raíz y preescucha el loop con crossfade si necesita sustain. Ajusta la afinación dentro de la mezcla y define si el sample funcionará como disparo, nota sostenida o textura. |
| Una voz clara o una mezcla con espacio | En EQ Eight corrige solo las zonas que entorpecen la mezcla. Usa V-De-Esser cuando las eses destaquen, V-Compressor cuando necesites controlar dinámica y Track Delay & Space o un retorno cuando el efecto ayude a colocar la fuente. Aísla temporalmente qué efecto está difuminando la articulación. |

### Mezcla y masterización con comprobaciones

1. **Balance y margen.** Escucha a un nivel de monitoreo estable. Ajusta primero batería, sub, voz o motivo principal. Revisa picos por pista y por bus antes de ajustar el master. Si hay saturación involuntaria en una cadena, corrige la ganancia antes del procesador que la recibe. Guarda una referencia del premáster con margen y revisa los compases más densos.
2. **Separación y traducción.** Comprueba kick y bajo juntos, inteligibilidad de la voz y estabilidad del grave en mono. Escucha qué desaparece a volumen bajo. Compara el tema con una referencia de estilo a sonoridad parecida y en una sección con energía comparable. Ajusta primero arreglo y faders cuando el problema sea una lucha por el mismo espacio.
3. **Master con propósito.** Usa Master · Utility & SPAN y el análisis de Exportar Pro para comprobar pico, True Peak, LUFS integrado y clipping. Elige techo, margen y sonoridad según el destino y la dinámica que requiere el tema. Aplica EQ, compresión, saturación o limitación en el master solo cuando la mezcla lo pida. Haz A/B con ganancia compensada; escucha si el limitador está quitando el ataque o produciendo bombeo indeseado.
4. **Entregables alineados.** Guarda el proyecto editable, un premáster si se necesita y el master con su procesamiento identificado. Los stems deben compartir origen, rango y frecuencia de muestreo; incluye colas acordadas. Explica si los retornos van separados y qué incluye cada bus. Usa dither solamente al hacer la reducción final de resolución pertinente.
5. **Cierre real.** Reabre una copia del proyecto y escucha el arranque, la transición más difícil, el tramo más denso y el final del WAV. Reimporta stems en una prueba y comprueba alineación y fuentes faltantes. Explica al usuario las pruebas que llegaron a ejecutarse y las que requieren escucha o hardware.

### Instrumentos nativos, samples y ruteo por función

- **Produce el núcleo del tema en Vigilio.** Para una composición original, programa el pulso, el bajo, la armonía y el motivo en clips MIDI cuando esas partes se puedan tocar con herramientas nativas. Usa Drum Rack o V-Percussion para el ritmo, Vigilio Synth para síntesis y los instrumentos de chicha, cumbia o Andes donde encajen. Usa Piano Roll, el secuenciador y la automatización para darle movimiento. Trabaja los efectos con Device Chain, los buses y los retornos según la necesidad de cada pista.
- **Usa audio externo cuando cumpla una función audible.** Puedes incorporar samples, loops, WAV, MP3 compatibles, grabaciones, voces y stems autorizados. Elige primero una fuente por función y agrega otra cuando aporte ataque, cuerpo, textura o interpretación que realmente se distinga en la mezcla. Para grooves, escucha la biblioteca de Vigilio antes de buscar más material. Usa el MP3 original si es la fuente disponible y Vigilio lo decodifica. Si también tienes el WAV original, elígelo para edición intensiva. Usa WAV para los nuevos bounces, stems y másteres.
- **Haz editable el material que importe.** Carga golpes, chops y partes de breaks en Drum Rack o V-Sampler si necesitas volver a tocarlos, variar su ritmo o afinarlos. Coloca voces largas, tomas, ambientes y stems de remix como clips de audio. Ajusta fades, Warp o Re-Pitch según el caso. Elimina del arreglo las capas que duplican un papel sin una mejora audible. Cuando un resampling sustituya a su instrumento, conserva el MIDI y el preset y deja activa una sola versión. En un remix, usa la voz o los stems entregados como base cuando el encargo lo pida y crea con Vigilio las partes nuevas que correspondan.
- **Agrupa por señal compartida.** Crea los buses que el arreglo necesite, por ejemplo **DRUMS**, **BASS**, **MUSIC**, **VOCALS** y **FX**. Asigna la salida de cada pista al bus que le corresponde y comprueba que llegue una sola vez al Master. Usa retornos para efectos compartidos cuando lo pida la mezcla. Desde Vigilio v45 puedes enviar subgrupos a un bus común. Para versiones anteriores, usa un nivel de buses. En Session arma escenas con los clips de las pistas miembro. En Arrangement revisa el orden y el plegado, y en Mixer prueba Solo, Mute y los envíos durante Play.
- **Revisa y entrega lo que usa el tema.** Escucha el compás más cargado y prueba quitar cada capa externa de apoyo. Conserva las que tengan una función clara. Verifica que los clips MIDI disparen el instrumento nativo de su pista, que cada bus tenga señal y que cada medio referenciado se abra dentro del `.vdawpack`. En el resumen de entrega identifica por pista el instrumento o medio, el bus y el papel musical.

| Encargo | Producción nativa y uso del audio | Grupos sugeridos |
| --- | --- | --- |
| DnB, neurofunk o dubstep | Programa el kit en Drum Rack y el sub y los bajos de respuesta en Vigilio Synth. Usa un break troceado si añade movimiento y un chop vocal si cumple la función de hook. Imprime la frase de bajo únicamente si necesitas editar el audio o reducir carga. | DRUMS, BASS, MUSIC y, cuando tengan material propio, VOCALS o FX. |
| Chicha o cumbia | Programa punteo en V-Chicha Guitar, tumbao en V-Latin Bass, contratiempos en V-Cumbia Keys y acentos en V-Percussion. Incorpora una voz, un güiro o una toma de timbal real si aporta interpretación al arreglo. | PERCUSIÓN, BAJO, GUITARRAS, TECLAS y VOCES según el tamaño del tema. |
| Remix vocal | Conserva la voz original como clip de audio y corta solo los fragmentos que vayas a volver a tocar. Crea el ritmo, la armonía y las respuestas con Drum Rack, Vigilio Synth o los instrumentos de Vigilio adecuados al género. | DRUMS, BASS, MUSIC y VOCALS. Mantén voz principal y chops en pistas distintas si necesitan tratamientos distintos. |

### Rendimiento en proyectos grandes y exportación

- Para ensayar una sesión densa, detén el transporte, elige el inicio del loop y abre el monitor de rendimiento. Usa Estimar caché desde el cursor, selecciona un presupuesto de Caché de sintes y pulsa Preparar sintes desde el cursor. Comprueba cuántos clips se prepararon, los cortes y la respuesta al saltar a otro compás. Si editas una nota o un patch, usa Actualizar clips modificados. El motor conserva los clips compatibles del mismo tramo y frecuencia de muestreo. Vacía la caché para cambiar el presupuesto.
- Preparar antes de Play es opcional. Puede retrasar el inicio de Arrangement y las variaciones aleatorias quedan fijas mientras se reutilice la toma. Los clips que no caben siguen en vivo. La exportación usa la síntesis original.
- Abre Preparación por plugin para localizar qué efectos tardan en crearse y qué pistas tardan en programar notas. Los milisegundos y el número de operaciones se acumulan durante la reproducción. El medidor no mide la CPU interna del procesador de audio. El presupuesto de búferes agrupa cachés temporales y excluye los archivos editables del Pool.

- **Usa una fuente por función musical.** Programa ritmo, bajo, armonía y motivo con los instrumentos nativos de Vigilio cuando se puedan editar en MIDI. Usa WAV, MP3, tomas, breaks y chops cuando aporten una interpretación o textura concreta. Evita duplicar por costumbre el arreglo completo en stems y MIDI a la vez.
- **Reutiliza los medios.** Si repites un sample, toma o chop, usa el mismo `assetId` y cambia el corte, afinación, offset o envolvente del clip. Conserva las fuentes que usan pads, zonas, tomas, wavetables y pistas congeladas. Empaqueta los medios referenciados y guarda las referencias de escucha y versiones descartadas fuera de la entrega si el proyecto no las usa.
- **Congela o imprime solo cuando aporte.** Si una pista con muchas voces o FX retrasa la reproducción, compara la carga de esa sección y usa Freeze o Bounce según lo que necesites editar. Conserva la pista MIDI, el preset, la automatización y los medios que permitan volver atrás. Si la versión impresa sustituye a la fuente, deja una sola activa y comprueba su alineación y sus colas.
- **Agrupa por función y evita rutas duplicadas.** Usa buses de batería, bajos, música, voces o FX según la sesión. Reutiliza retornos para reverbs y delays compartidos cuando encajen. Comprueba que cada pista llegue al Master una sola vez por su ruta principal y que Solo, Mute y sidechain funcionen en la parte más cargada.
- **Controla el peso sin recortar calidad por defecto.** Conserva los originales necesarios y evita incluir versiones repetidas del mismo audio. Para una impresión nueva destinada a mezcla, WAV de 24 bits a 48 kHz es un punto de partida si encaja con la entrega. Comprueba qué pesa más: duración de los medios, cantidad de stems activos, voces de unison o efectos. El peso del ZIP y el tamaño del JSON por sí solos no indican cuánta memoria ocupará la sesión.
- **Entrega un `.vdawpack` completo y verifica la descarga.** Si Vigilio ofrece guardar directamente en disco, selecciona un destino y confirma que quedó el archivo. Si usa la descarga del navegador, comprueba que exista el `.vdawpack` y que la descarga haya terminado. Reabre esa copia con **Ctrl+O** y revisa los medios, buses y clips. Si incluyes el master o stems separados, identifica esos archivos como entregables adicionales.
- **Prueba el proyecto como se usará.** Verifica primer Play después de abrir, segundo Play, salto al tramo más denso y Solo/Mute durante la reproducción. Si hay escenas, prueba un cambio de escena. Distingue si se atrasa el audio, se traba la interfaz o tarda la exportación. Indica qué comprobaste y qué quedó pendiente.

**Ejemplo.** En un DnB grande, deja Drum Rack, sub y hook editables. Si un growl con mucho unison y efectos carga el drop, imprime solo esa frase, alinea el WAV con el MIDI y conserva el preset para retocarlo. En una chicha, reutiliza los golpes del mismo kit y deja el punteo, el tumbao y el órgano editables. Aplica Freeze solo a la pista que lo necesite.

### Diseño sonoro avanzado con Vigilio Synth y efectos de Vigilio

**Diseño de sonido · v236**

En Vigilio Synth abre MATRIX → Diseño. Elige A, B o C cuando el panel muestre los tres osciladores. Activa la función que quieras escuchar y vuelve a tocar la nota después de cambiar la estructura de la voz. Compara a un volumen similar y comprueba la mezcla en mono.

- **Spectral Warp** encadena dos operaciones sobre los armónicos de una tabla periódica. Prueba Peine en la primera etapa y Estirar en la segunda. Con Seguir Morph Amt, una misma ruta de MATRIX controla la intensidad de las dos. El gráfico compara una sierra de prueba con el resultado. La dispersión de fase conserva la magnitud. Funciona con WT, FM HD, PM HD y parciales clásicos. Las muestras, los granos y los parciales libres tienen motores propios.
- **Tabla FFT** permite borrar, aislar, cambiar ganancia, poner la fase a cero, rotarla o escribir parciales. Selecciona un ciclo y un rango de armónicos. Comprueba el espectro y la forma de onda antes de pulsar Aplicar a copia. Todos los ciclos aplica el mismo cambio al banco entero. Las formas internas se convierten en 16 ciclos. El original sigue disponible al deshacer.
- **Modal** permite excitar hasta 12 resonancias con un golpe o la señal de A, B o C. Para una campana, prueba Golpe con 7 modos y alarga el release de ENV 1 para oír la cola. Personalizado abre la razón de frecuencia y el peso de cada modo. Los modos que exceden el 46 % de la frecuencia de muestreo se omiten.
- **Granos** permite cargar audio y activar granular. Dibuja nueve puntos de posición, densidad, tamaño, afinación o panorama. Las curvas se suman al ajuste de base o lo multiplican según el parámetro. Activa Sync para medir la duración en pulsos y Loop para repetirla. Prueba Hann, un poco de Jitter y Reversa al 15 %. Fija Grain Seed a un valor distinto de cero para repetir la variación.
- **Unison** comparte hasta 16 copias por generador, distribución, desafinación, ancho y mezcla. Desvincula B para recuperar sus ajustes locales. En granular controla la nube con densidad y dispersión. Revisa el coste de las copias con acordes y notas largas.
- **Estéreo** aplica movimiento independiente a izquierda y derecha por oscilador antes de los envíos. Prueba amplitud al 20 % y 1 Hz en L, copia a R y gira la fase de R a 180°. También puedes modular el corte de un paso bajo o dejar un lado sin procesar.
- En **MATRIX → Timbre → Formantes** activa la ruta del filtro y 5 bandas. Ajusta los dos formantes adicionales, el desplazamiento en semitonos, la escala y la inclinación. Doble pendiente aumenta la selectividad. En **Distorsión → Conexión → Tres bandas** ajusta los dos cruces y escucha cada banda en Solo antes de ajustar su curva, intensidad y mezcla. Pulsa Activar cadena para usar el sobremuestreo 4× y la compensación.
- En **MATRIX → Modular → + Módulo** prueba Shift SSB a +100 Hz. Una entrada de 440 Hz se desplaza a 540 Hz. Cada etapa introduce 255 muestras de retardo, compensadas en las ramas paralelas. En **Parciales → SPECTRAL → Seguimiento temporal** puedes desplazar los picos entre dos valores de Hz y ajustar la pendiente espectral. Prepara el análisis de nuevo al editar.
- **Retorno seguro** en Modular permite ajustar retardo, filtros, saturación y mezcla. Empieza con 90 ms y 25 % de retorno. El signo negativo invierte la polaridad de cada vuelta. El circuito limita el retorno a ±94 % y satura dentro del bucle. Vigila la suma de voces en la salida. El nivel total puede superar el margen disponible aun con un retorno estable.

- **Análisis A/B** guarda dos capturas temporales de C4. Cambia de preset entre capturas. Los botones Oír comparan al menor RMS estéreo, con margen compartido. Es una comparación de energía. A igual RMS dos timbres pueden percibirse con distinto volumen. El mapa permite leer tiempo, frecuencia y nivel, y escuchar desde un punto. Los bloques de 1024 muestras usan ventana Hann y SIMD cuando está disponible.
- **Precisión extra** calcula FM HD y PM HD con 16 384 muestras por ciclo y usa 4× en Saturación modular. El coste puede aumentar. La caché comparte hasta 64 espectros base de formas internas sin guardar nodos de otro contexto. Medir módulos compara cada etapa aislada con señal estéreo fija, cuatro voces y un segundo a 48 kHz. Medir cadena cronometra tres renders por salida de la red y muestra su mediana. Cada salida incluye las ramas que la alimentan y los efectos generales. Los tiempos de construcción JS y de render son distintos del porcentaje de CPU de audio.
- **Imagen** interpreta el brillo como nivel de armónicos y genera una tabla local de 64 ciclos. **Parciales** permite interpolar, invertir el orden o borrar un rango de niveles o fases. En **Biblioteca** guarda hasta 32 redes modulares locales con nombre o busca un módulo. Guardar FX conserva por separado el orden y los controles de MAIN, la distorsión multibanda y ambos buses. Recuperar FX mantiene los osciladores, el nivel general y las rutas de modulación. Usa Deshacer para revertir la carga. Desde MATRIX → Modular pulsa un módulo de origen y después A, B o CV de un destino posterior. Activa la entrada CV desde el selector para verla en el diagrama.
- **Inspector** muestra fuentes, red por voz, cadena principal y envíos activos. Comprueba avisos como una fuente sin muestra o un módulo sin salida. Prueba Variación al 10 % con semilla fija. Conserva la afinación y el nivel. Fijar base conserva los valores de partida mientras esté abierto el panel.

**Comparar y automatizar · v236**

Con BODE activo en banda lateral única (SSB) y Alinear SSB habilitado, la rama directa conserva 255 muestras de retardo incluso con la mezcla a cero. Así puedes automatizar serum:bodeMix y serum:bodeShift desde el inicio sin desalinear las ramas. Para comparar presets, A/B iguala el nivel RMS durante el mismo segundo de nota sostenida. Comprueba también los picos y las colas. Si el proyecto exige muchas voces, prepara las pistas antes de reproducir y revisa el medidor de cortes.

**Señal y parciales · v236**

- En FX → BUS 1 y BUS 2, ajusta MAIN y los dos envíos de cada oscilador A, B y C. Los envíos toman la suma estéreo antes de los filtros de voz y siguen ENV 1. Cada retorno tiene panorama, nivel y hasta ocho efectos reordenables propios. Los retornos se suman después de la cadena MAIN y antes de la salida general. Conserva la alineación de fase activada. SUB y NOISE mantienen su ruteo habitual.
- Para una prueba paralela, deja A al 70 % en MAIN y envía 30 % a BUS 1. Añade DISTORTION. En BUS 2, prueba B al 25 % con DELAY. Vigila la suma y ajusta los retornos. Compartido procesa juntas las notas del bus. Pulsa ese botón para cambiar a Por nota y comparar un acorde con saturación independiente en cada voz. Cada instancia adicional aumenta el uso de CPU.
- MIX mide la mayor RMS entre los canales izquierdo y derecho antes de ENV 1, incluyendo la suma de unison. Usa el selector Unison para ver cada copia de A, B o C, sumada por índice entre notas simultáneas. Consulta el valor en dBFS al pasar por la barra. Para medir cada oscilador reproduce el sintetizador en vivo. Un render de pista ya contiene la mezcla de las fuentes.
- En MATRIX → Timbre → Parciales → ADDITIVE, activa Frecuencia libre. Dibuja niveles y fases de hasta 32 parciales. Selecciona el parcial, ajusta Desvío ct y prueba Prism progresivo, par / impar o disperso. Con Estirar al 150 % y Desplazar a cero, H2 pasa de 2 a 2,5 veces la fundamental. Cada parcial activo suma trabajo por voz y por copia de unison.
- En SPECTRAL, activa Seguimiento temporal, carga audio, ajusta la raíz y elige una región de hasta 8 s desde Inicio. Pulsa Preparar análisis antes de tocar y repite tras editar. El mapa muestra los picos dominantes en el tiempo y los ataques en ámbar. Se siguen hasta 256 picos por ventana. Armónicos, Ruido y Ataques ajustan tres estimaciones complementarias. Para comparar, déjalas al 100 % con afinación neutra y Hasta H en 256. Transponer cambia también la duración.

**Timbre · v236**

En Vigilio Synth entra por Forma → Timbre o por MATRIX → Timbre. Desde Bases, elige un diseño, pulsa Aplicar en A y prueba una nota. Deshacer recupera los ajustes, las rutas y el orden de efectos. Las bases modifican OSC A y Distortion. Growl vocal y Neuro también ajustan F1. Empieza con un preset inicial si quieres oír la base sin las demás capas.

- En Formantes, activa Ruta A → F1. Elige U como inicio y A como final. Cut recorre las frecuencias en escala logarítmica, Res multiplica las Q y Teclado ajusta el seguimiento desde C4. Prueba LFO o ENV2 y afina la profundidad en MATRIX. Son resonancias de filtro. Una voz grabada requiere una pista aparte.
- En FM, elige Relación o Frecuencia fija para Warp FM. Relación sigue la afinación central del banco. Elige FM HD o PM HD para combinar dos moduladores armónicos. En Doble HD, WT Pos recorre la mezcla y Amount regula la profundidad. En PM, Cascada lleva el segundo modulador a la fase del primero. Para agudos exigentes compara con HD, ya que la FM en vivo puede plegar frecuencias.
- En Distorsión, Activar cadena habilita el efecto, la calidad HD y la compensación de fase. Las dos etapas con sobremuestreo 4× siguen al procesador principal. Serie encadena ambas, Paralelo las mezcla, Graves / Agudos usa un cruce complementario y Centro / Lados procesa las componentes M/S. Mix actúa sobre toda la rama. Compara a igual volumen y revisa en mono. Las etapas extra añaden latencia de procesamiento incluso con compensación.
- En Parciales → Spectral, carga una toma propia, calibra la raíz y activa Evolución espectral. Los nueve puntos interpolan entre el ajuste base y los destinos de Morph, Textura, Estirar y Desplazar según la posición del audio. Desactiva Freeze y ajusta Recorrer en ms para oír el cambio. Freeze conserva la posición elegida. Para comprobar el recorrido, sostén una tecla más tiempo que el valor de Recorrer. Funciona también sin rutas en MATRIX y al tocar desde otra pista.
- Los controles estructurales se guardan en el preset. Vuelve a disparar la nota tras editarlos. Automatiza Cut, Res, WT Pos, Amount y Mix mediante los destinos existentes. Los campos propios de Timbre se editan en Synth Lab.

**Synth Lab · v167**

Abre Lab junto a Banco. Probar renderiza una nota aislada. Confirma el resultado con el mixer y con acordes en la tesitura real. Deshacer recupera el estado anterior del Synth.

- Stepper controla niveles por paso. Performer añade formas y curvas dibujables. En Matrix arrastra STEP o PERF a una perilla. Prueba `["PERF","F1cut",35]` con A pasando por F1 activo, corte a 40, patrón de ocho pasos y división 1/8. Los bancos A y B pueden alternarse. La probabilidad se calcula al construir el ciclo y se repite con la misma semilla.
- En Operadores, la fila modula a la columna. Empieza con Op 2 → 1, ratio 2 y FM 30. Compara con PM sobre seno y con RM. Usa salidas individuales bajas, vigila picos y deja suficiente cola en ENV 1. Cada ciclo incluye retardo filtrado.
- En Parciales selecciona ADDITIVE para dibujar amplitudes y fases de H1 a H32. En SPECTRAL usa audio con raíz conocida y desactiva Freeze para recorrerlo. Textura es una estimación por niveles vecinos. Warp 2 se aplica a WT después del primer procesamiento.
- En MULTI ordena zonas de nota y velocidad MIDI. Gana la primera que coincide. Guarda audio y proyecto en .vdawpack. El banco de presets sueltos no transporta esas muestras.
- MCP admite `{"name":"synth.lab","args":{"trackId":"ID_REAL","section":"PERF","values":{"rate":3,"count":4,"steps":[[{"value":80,"shape":2}]]}}}`. Asigna después con synth.route. Las divisiones 0–5 son blanca, negra, corchea, semicorchea, fusa y tresillo de corcheas. Las secciones STEP, PERF, ops, A, B, C aceptan cambios parciales. Azones, Bzones y Czones sustituyen la lista completa con assetId, root, low, high, vmin y vmax. Usa synth.patch para activar el motor correspondiente. Conserva patch.lab y patch.modPatch al editar.
- En Piano Roll la línea de la tónica se repite por octava. Resaltar controla el fondo de escala y Fold oculta filas. Los pads mantienen sus nombres.

**Textura, modulación y EQ · v167**

- En Synth → Matrix → Modular puedes encadenar hasta 32 módulos por voz. La entrada CV permite modular a frecuencia de audio el destino indicado por cada módulo (frecuencia, corte, amplitud, panorama o tiempo). Prueba una senoide en el primer módulo y úsala como CV de un filtro del segundo. Comienza con poca profundidad. IN contiene la mezcla antes de ENV 1. A, B, C, SUB y NOISE toman señal antes de los filtros. F1 y F2 toman las salidas de filtros activos. Solo se admiten conexiones hacia delante. El último módulo es la salida. Usa «Probar FM paralela» en un rack vacío y compara ON/OFF con notas nuevas. Los envíos directos del sub y el ruido siguen independientes.
- GLOBAL → Matrix → Audio · voz (matrixDetail 2) genera señales por voz para LFO y ENV en controles continuos compatibles. Cuesta más CPU en algunos sonidos. Usa 1 para bloques densos o con automatización externa. Los cambios de forma de onda, el movimiento entre frames y los efectos globales mantienen su propia resolución. Comprueba siempre notas nuevas tras cambiar las rutas.
- V-Rider → Historial → automatización convierte hasta 8 segundos de la última pasada continua de Arrangement en puntos editables. Lectura 100 % sustituye la ganancia automática por Curva en ese tramo. Mantén Lectura a 0 % para seguir el detector. No superpongas capturas. Una captura se deshace con Ctrl+Z.
- V-Tape añade memoria magnética y pérdidas del cabezal mediante un modelo simplificado. Prueba drive 4, memory 30, ips 15, mix 50. Para proteger los ataques compara a igual volumen con mix 0. Ningún preset necesita este efecto por defecto.

- Para granos en A abre Forma en Granular. AgrnStereo 25 reparte los granos y AgrnSnap 45 aproxima el inicio a un ataque local del canal izquierdo. Para repetir resultados, fija grainSeed y conserva las demás fuentes aleatorias bajo control.
- Para resíntesis en A carga un audio tonal en Spectral, elige su nota raíz y ajusta POS. AspectralFreeze 1 mantiene la posición ante la modulación. AformantShift desplaza una aproximación de la envolvente armónica sin transponer la nota. AspectralFocus atenúa parciales débiles, no separa stems. Usa B o C como prefijo para los otros osciladores.
- Tape Knee (modo 8 del Saturator y Multiband) es una curva de saturación suave, sin modelado físico de cinta. Comienza con drive 3 y compara a volumen similar. En V-Rider la gráfica muestra correcciones recientes durante la reproducción. Evita realzar respiraciones ajustando el piso.

- En OSC abre Noise ▾ junto a SUB. Para una textura de lluvia activa noiseOn 1, noiseType 1, noiseLevel 12, noiseColor 74, noiseSeed 173, noiseRandom 100 y noiseWidth 35. Prueba una nota larga antes de mezclar. Con seed fija se repite el inicio por altura. El valor 0 recupera el ruido aleatorio. El ancho usa una señal lateral en bucle, comprueba también en mono.
- Con noiseType 8 carga audio en el panel y guarda un .vdawpack. Sin archivo no hay señal de esa capa. Para un ataque usa Loop apagado, Start y Rand a cero. Keytrack toma C4 (MIDI 60) como centro. Direct evita la ruta de filtros y FX del synth. Cambia la fuente antes de tocar.
- En Matrix asigna M4 a noiseLevel y LFO1 a noiseColor con profundidad baja. Un macro libre no cambia el audio. Usa ENV3 o ENV4 con sustain 0 para un barrido que vuelva a la base. Prueba grainSeed 51 para repetir la dispersión granular.
- B→A admite AM (3) y PM (4). C→A admite FM (5), RM (6), AM (7) y PM (8). La fuente de modulación usa la tabla del oscilador, independiente de su nivel de salida. Para PM selecciona A en WT, B dos octavas arriba, B Level 0 y bModADepth 15. La portadora de PM es una senoide. El modo Warp 5 sincroniza el ciclo interno. Define los modos antes de disparar las notas.
- COMB 5 mantiene su suma directa. COMB FB + y − (7 y 8) añaden realimentación amortiguada limitada. Empieza con RES 15 y cutoff 25. La frecuencia de realimentación se limita al inverso de un bloque de audio.
- EQ Eight presenta la respuesta estática de bandas, separada en Mid continuo y Side discontinuo. La curva no incluye corrección dinámica ni Auto Gain. Ajusta con el oído y compara a volumen parecido.

Usa las referencias de sound design para definir el resultado y verifica qué controles expone tu versión de Vigilio. Construye la sesión con presets, automatización y rutas nativas que puedas reabrir.

| Función comprobada | Cómo usarla |
| --- | --- |
| **Vigilio Synth · wavetable y modulación** | En OSC, elige A, B o C. Usa el modo WT y `+ WAV` para importar un archivo con ciclos completos. Elige 256, 512, 1024 o 2048 muestras por ciclo según el WAV. El selector empieza en 2048. Ajusta WT POS. En una tabla propia puedes probar invertir, reversa, fold o brillo. Conserva esa variante en el Pool. En MATRIX asigna LFO, envolvente o macro, define la cantidad y ajusta la curva de cada ruta. Una macro con nombre funcional, por ejemplo **Movimiento**, puede coordinar varias perillas. |
| **Vigilio Synth · SPECTRAL y B→A** | SPECTRAL genera una serie armónica o reconstruye un timbre de la posición elegida de un sample cargado. Usa posición y cantidad para dar carácter a una capa según el motor. Prueba B→A FM si quieres enriquecer los armónicos o RM si buscas un acento metálico. Ajusta una fuente por vez para reconocer su aporte antes de subir unison o saturación. |
| **Saturator, V-Multiband Drive y Parallel Rack** | Para color prueba Asym Grit, Even Bias o Warm Diode. En V-Multiband Drive ajusta cruces, drive y mezcla por banda. Prueba los presets **Reese · Sub Limpio** y **Neuro Grit 3B**. En Device Chain, **+ Parallel Rack** combina cadenas con niveles, paneo, filtros y macros propios. Úsalo cuando quieras sumar una textura procesada conservando el ataque de la fuente. |
| **Sidechain dibujable** | En el panel Sidechain elige la pista fuente y, si usas Drum Rack, filtra por kick o por el pad concreto. Activa **Curva ON** y ajusta duración, profundidad y velocity mínima. La curva controla la ganancia de la pista objetivo. Si solo quieres que bombee el bajo medio, pon esa capa en su propia pista. |

**Arrastre en el Synth.** Pulsa la pestaña LFO 1–6, ENV 2–4, VELO, NOTE, la etiqueta MW o el nombre de una macro. En VELO y NOTE también tienes AT (presión) y CC74 (timbre) para clips con expresión MIDI. Arrastra hasta una perilla con aro ámbar. El aro naranja continuo indica dónde soltar. Esc cancela. ENV 1 controla el volumen. Una ruta nueva empieza en +45 %. Repetir el arrastre conserva la cantidad y la curva y reactiva la ruta. Revisa en MATRIX el signo y la profundidad. Activa el módulo y comprueba su ruteo para oír el cambio. Los indicadores de ENV y LFO siguen las notas. Al soltarlas puede quedar una cola de efectos.

**Datos para un proyecto editable.** Parte de un proyecto exportado por Vigilio y conserva sus parámetros. En `serumStates[trackId].routes`, coloca rutas como `["LFO1","Apos",12]` para mover WT POS de OSC A y `["ENV2","F1cut",20]` para modular el cutoff. Usa el ID real de la pista. Evita duplicar un par fuente y destino. Para LFO 1 a `1/4`, usa `lfoSync: 1`, `lfoRate: 4`, `lfoTrip: 0` y `lfoDot: 0` en el patch. Para oír el filtro, activa F1 y envía el oscilador a él. Para una wavetable importada, conserva su ID y el medio vinculado en el `.vdawpack`.

**Ejemplo 1 · DnB a 174 BPM con Sub Clean y Reese de respuesta**

1. Crea un MIDI de dos compases en la pista de sub mono y otro en una pista Reese. Si el tema está en Fa menor, MIDI 29 (Fa) sirve como punto de partida para el sub. Deja espacio alrededor del bombo y escribe una respuesta del Reese en la segunda mitad de la frase.
2. En el Reese, parte de Harmonic Morph o una wavetable propia en OSC A. Arrastra LFO 1 a WT POS, deja la división en 1/4 y prueba cantidad 12 en MATRIX. Para el segundo compás, modula F1 Cutoff con ENV 2 o prueba un poco de B→A FM. Escoge la variación que se distinga con la batería.
3. Pon V-Multiband Drive en la pista Reese y prueba **Reese · Sub Limpio**. Escucha los medios por separado y después suma todas las bandas y el sub. Iguala el nivel antes de comparar con bypass. En la pista Sub Clean, elige el kick como fuente del sidechain y prueba 25–35 % de profundidad. Ajusta su recuperación con el kick y el bajo juntos.

**Ejemplo 2 · Dubstep con una respuesta metálica.** Haz una llamada en WT y una respuesta con otro patch en SPECTRAL o con B→A RM. Prueba el módulo BODE al final de la frase y compara a nivel parecido. Si necesitas cortar, invertir o reordenar ese efecto, imprime solo la respuesta. Conserva el MIDI y el preset. Deja activa la versión que debe oírse y comprueba la cola en el bus BASS.

**Ejemplo 3 · Chicha o remix vocal.** Para chicha, toca el punteo en V-Chicha Guitar y el tumbao de órgano en V-Cumbia Keys. En una guitarra que deba conservar su ataque, prueba Parallel Rack con una rama directa y otra con drive moderado y filtro. En un remix, conserva la voz autorizada como clip y mapea en Drum Rack o V-Sampler los cortes que quieras volver a tocar. Ajusta la rama procesada con el grupo sonando.

**Comprueba alcance y rendimiento.** Granular admite un WAV cargado y permite ajustar posición, densidad, tamaño y dispersión. SPECTRAL puede generar una serie armónica o reconstruir los armónicos de una muestra cargada. Para editar audio largo, usa clips de audio o V-Sampler según el trabajo. Para bend existe el carril que aparece como **Serum Pitch Bend (±12st)** en esta versión de la interfaz. La rueda Mod Wheel, OSC Mapping por nota y velocity y Shaper 3B están disponibles en esta versión. Los proyectos guardan las claves internas `serum` y `serumStates` por compatibilidad. Verifica primer y segundo Play, el tramo más exigente y la reapertura del paquete con presets, rutas y medios. Si una capa necesita Freeze o Bounce, conserva su fuente editable.

#### Referencias de diseño sonoro y equivalencias en Vigilio

| Referencia | Cómo aplicar esa idea con las herramientas nativas |
| --- | --- |
| **Vital** | Diseña en Vigilio Synth con wavetables WAV, posición, LFO dibujables, Matrix, remapeo y macros. Para la capa espectral usa el generador SPECTRAL de Vigilio. El morph armónico de wavetable incluye Tilt, Odd/Even, Shift y Formant. |
| **Phase Plant** | Combina los osciladores A/B/C, Sub y Noise, el ruteo F1/F2/Main, la conexión B→A FM/RM y el Parallel Rack de Vigilio según lo que pida el patch. El ruteo libre entre generadores y las cadenas por voz quedan como mejoras pendientes. |
| **Rift** | Busca carácter asimétrico con Saturator, color por banda con V-Multiband Drive y un acento metálico con BODE de Vigilio Synth cuando aporte. Activa Tuned Feedback para resonancia afinada y modo bipolar para separar las curvas de cada polaridad. |
| **ShaperBox** | En Shaper 3B, elige banda y destino por instancia. Usa Transport para repetición, MIDI para disparar con hits y Signal Follower para seguir la envolvente. Prueba volumen sobre medios del Reese y conserva el sub en su propia ruta. |

Estas referencias describen técnicas. En la sesión y en el JSON usa los nombres y los parámetros reales de los dispositivos nativos, sin requerir instalar los plugins citados.

## Groove, subbass y estructura del tema

Construye el groove a partir de apoyos claros, acentos secundarios, notas fantasma y silencios. Elige cuáles hacen falta para el tema. Empieza con un compás que funcione y escribe una respuesta en el segundo. Después decide cómo evoluciona al final de cada frase. Una batería con pocas notas bien colocadas puede sostener todo un drop.

**En Vigilio, programa el groove como notas y conserva las capas editables.** Los golpes pueden usar samples en Drum Rack, pero crea el patrón en MIDI. Escribe el bajo con Vigilio Synth o V-Latin Bass según el estilo y agrega los instrumentos regionales o sintéticos que aporten al arreglo. Usa clips de audio para voces, tomas, efectos o resampling intencional. Si imprimes una frase sintética, guarda el MIDI fuente y el preset cuando la edición deba seguir abierta.

### Interpretación, expresión y revisión de sesión

- **Ventanas flotantes.** El navegador restaura posición, tamaño, orden, foco y estado de las ventanas que pertenecen a la última sesión local. Las ventanas minimizadas o enrolladas que se recuperan cargan su interfaz al volver a abrirse.
- **QWERTY en instrumentos.** Haz clic en la ventana de Winds, Strings u otro instrumento y toca D/F/G/H. Si hay indicación de QWERTY pero no se oye, comprueba Mute, fader y bus. Solo en otra pista permite tocar el instrumento enfocado. Verifica que el foco no esté en un campo de texto.
- **Carriles MIDI.** En Piano Roll selecciona BEND, CC1, CC64, PRESS o CC74. Dibuja puntos sobre la rejilla y usa Alt+clic para quitarlos. Los puntos envían cambios MIDI discretos en el canal de la nota seleccionada, o el canal de la primera nota. Para un lead del Synth, dibuja Pitch Bend al final de una frase y vuelve al centro antes de la siguiente. En Matrix asigna Mod Wheel, presión o timbre al parámetro que quieres controlar. Sustain alarga las notas compatibles. En instrumentos regionales, verifica los destinos por instrumento antes de depender de un carril.
- **Ratchets.** Programa un golpe, cambia a Repetición y cicla hasta cuatro golpes. Ajusta el grupo con Micro y usa una segunda celda como control para confirmar que los golpes vecinos siguen en su sitio. El indicador Micro muestra milisegundos según el tempo.
- **MIDI Scale.** Los proyectos conservan el registro clásico. Activa MIDI completo (0–127) si la línea atraviesa octavas, y verifica antes de volcar Scale/Chord/Arp a notas.

- **Sampler y teclas.** Con varias tomas de la misma nota, activa Round-Robin y RR por grupo de zonas si quieres alternar cada grupo de forma independiente. El visor avisa cuando la transposición solicitada rebasa ±24 semitonos. En V-Cumbia Keys, activa Usar Attack en Piano/Organ para modelar la entrada con esa perilla.

### Programación precisa en Drum Rack y Piano Roll

- **Comprueba el sonido y su contexto.** Selecciona un clip MIDI o de audio y usa **Play Clip** (Alt+P) para aislarlo con sus efectos, incluso si la pista está silenciada. Detén la escucha y usa **Mayús + Play Clip** para comparar el mismo tramo con la mezcla. La repetición junto a Play Clip es independiente del loop del proyecto. Al detener, recuperas la posición anterior.

- Usa **Drum Rack → Pasos** para colocar los golpes por pad y compás. Ajusta **Vel**, **Prob** y **Micro** por celda cuando se necesite. Abre el **Piano Roll** para ajustar duración, editar grupos de notas y comprobar ataques simultáneos y posiciones con decimales. Usa **Chop** para redobles controlados. Usa un banco o pad que realmente responda al MIDI elegido.
- Mantén una referencia de rejilla clara. En un clip de 4/4, los pasos internos van de 0 a 15 por compás; los tiempos fuertes de cada negra están en 0, 4, 8 y 12. La interfaz puede presentar pasos numerados del 1 al 16. Para un clip de varios compases, suma al índice local los pasos de los compases anteriores. Con otros compases adapta la rejilla. Separa clips en los límites donde cambia el compás y verifica su alineación. Un 6/8 tiene 12 pasos de dieciseisavo y se puede acentuar como 3+3 corcheas, con apoyos en 0 y 6.
- Para proponer microtiming en milisegundos, conviértelo a la unidad real del proyecto. En 4/4, un paso dura 60000 dividido entre BPM y entre 4. A 174 BPM son unos 86,2 ms por paso y un retraso de 4 ms equivale a unos 0,046 pasos. En datos MIDI de Vigilio, modifica `s` con esta fracción. Empieza con unos pocos milisegundos cuando el estilo lo pida y ajusta por escucha. Evita sumar swing, cuantización con desplazamiento y humanización sin comprobar su efecto junto.
- Deja los golpes que anclan el ritmo en una posición y nivel reconocibles. Varía notas secundarias antes de mover el backbeat. Reserva probabilidad para detalles prescindibles, como un hat secundario. Si el arreglo o el stem debe repetir a la perfección, imprime una toma de la variación aprobada o convierte los golpes importantes en eventos explícitos.

### Ghost snares y ghost hi-hats

- **Ghost snare.** Es un golpe de caja de apoyo, típicamente más suave y breve. Prueba valores MIDI de 28–55 para él, frente a 95–118 en la caja principal, ajustando al kit. Colócalo entre los acentos fuertes o como anticipación, y comprueba que no suene a flam por accidente. Usa el mismo Snare Punch con menos velocity, una capa suave o el pad Perc Ghost. En el banco de fábrica que empieza en MIDI 36, Snare Punch es 38 y Perc Ghost es 43. Asegúrate de usar las notas del banco activo.
- **Ghost hi-hat.** Pon golpes cerrados de apoyo entre los hats que marcan el pulso. Por ejemplo, hats base con velocity 65–85 y algunos intermedios de 30–55. Acorta su duración o su cola y alterna la fuerza. Un hat abierto ocasional crea contraste; haz que un cerrado lo corte mediante un grupo choke cuando ese efecto sirva al groove. Deja fuera golpes que solo acumulan agudos o compiten con voz, güiro o shaker.
- **Prueba sin mirar el editor.** Escucha dos pasadas con el mismo nivel y compara con las notas fantasma desactivadas. Deberías sentir continuidad o empuje y seguir reconociendo el backbeat. Baja su velocity o elimina algunas si cambian el acento principal. Para humanizar, aplica Tiempo y Velocity a la selección que lo necesita, dejando los golpes principales fuera cuando su estabilidad sea parte del estilo.

### Ejemplo ejecutable de groove DnB a 174 BPM

Usa 4/4 y el banco predeterminado del Drum Rack que empieza en 36. El kick es 36, la caja 38, el hat cerrado 42 y el abierto 46. Crea un clip de un compás en Drum Rack y coloca `drumNotes` como su lista `notes`. Crea otro clip en una pista Vigilio Synth con **Sub Clean** y usa `subNotes`. Este bloque contiene las notas de dos clips; para un archivo de proyecto completo ponlas en su pista y clip respectivos. Fa1 es MIDI 29; conserva ese valor aunque la convención de octavas de la interfaz muestre otro nombre.

```json
{
  "drumNotes": [
    {"p":36,"s":0,"d":0.85,"v":115},
    {"p":36,"s":10,"d":0.85,"v":105},
    {"p":38,"s":4,"d":0.9,"v":112},
    {"p":38,"s":12,"d":0.9,"v":116},
    {"p":38,"s":6.04,"d":0.4,"v":42},
    {"p":38,"s":11.65,"d":0.36,"v":36},
    {"p":42,"s":2,"d":0.38,"v":73},
    {"p":42,"s":5.04,"d":0.26,"v":42},
    {"p":42,"s":6,"d":0.38,"v":78},
    {"p":42,"s":8.98,"d":0.26,"v":38},
    {"p":42,"s":10,"d":0.38,"v":71},
    {"p":46,"s":14,"d":0.85,"v":77},
    {"p":42,"s":15.48,"d":0.3,"v":43}
  ],
  "subNotes": [
    {"p":29,"s":0.5,"d":7,"v":102},
    {"p":29,"s":10.6,"d":4.9,"v":95}
  ]
}
```

En el segundo compás, prueba variar el segundo kick del paso local 10 al 9 y quitar el ghost snare que precede a la segunda caja. Si los dos compases van en el mismo clip, todos los eventos del segundo comienzan a partir de `s:16`. Antes de fijar el bajo, escucha el kick nuevo y ajusta el inicio o la envolvente del sub. Termina una frase de cuatro u ocho compases variando un golpe, un remate o un silencio.

### Subbass y relación con el bombo

- Define qué pista proporciona el fundamental por frase. Usa **Sub Clean** para una base controlada cuando sirva y conserva una capa audible de medios solo si le aporta identidad. La parte de arriba puede saturarse o abrirse en estéreo; comprueba que su grave no esté duplicando al sub de forma inconsistente. Escucha juntas las capas antes de ecualizarlas.
- Empieza con notas estables, duraciones que dejen huecos y una salida corta donde el bajo se corta. Comprueba al cambiar notas que el sub no rebote de volumen y que la longitud de la cola del bombo no tape el arranque del bajo. Ajusta ritmo, envolvente o longitud antes de añadir compresión. Si aún compiten, elige el kick como fuente de sidechain y ajusta profundidad y recuperación escuchando el groove.
- Revisa en **Utility / Master** con mono o escucha de graves cuando sirva. Mide y escucha el kick, el sub y la suma. Usa un tono de sub que se traduzca en los sistemas de destino. Mantén la pista superior reconocible en altavoces pequeños sin subir el sub para compensar lo que esos altavoces no pueden reproducir.

### Traslada la lógica del groove a otros géneros

| Estilo | Apoyo, notas de paso y grave |
| --- | --- |
| Dubstep / halftime | Prueba caja fuerte en 8, hats de distintas fuerzas y un golpe fantasma antes del acento solo si mejora la anticipación. Deja huecos entre bajos de llamada y respuesta y haz que el sub siga las notas realmente necesarias. |
| Chicha / cumbia | Usa el pulso, la síncopa y el fraseo que pida el estilo. El güiro corto, la cáscara de timbal y los golpes suaves de conga pueden hacer el papel de notas fantasma. Da a V-Latin Bass notas cortas o anticipaciones en diálogo con la percusión; usa sub sintético únicamente si la producción pide esa capa. |
| House / techno | Mantén kick en 0, 4, 8 y 12 si usas cuatro a negras. Prueba hats abiertos en contratiempo y hats cerrados suaves en subdivisiones seleccionadas. Ajusta el bajo para que cada kick conserve el pulso en mono. |
| Trap / rap / drill | Agrupa hats fuertes con notas débiles y usa Chop solo en finales o respuestas. La caja y el kick definen el peso. Alinea el 808 con el ritmo vocal y emplea glide cuando el patch y la frase lo requieran. |
| Pop, rock, acústico o instrumental | Parte de la interpretación, el compás y el acompañamiento. Usa ghost notes cuando imiten un toque real. Deja silencios entre frases y usa el bajo que mejor traduzca el arreglo; no presupongas que necesita otra capa de sub. |

### Semilla para una chicha en Vigilio

Ejemplo original a 100 BPM en 4/4. En **V-Percussion** prueba bombo en 0, 4, 8 y 12, con menos fuerza en 4 y 12. Pon güiro largo en esos apoyos y dos cortos, por ejemplo en 2 y 3 o en 6 y 7. Agrega conga abierta en 3 y 11 y cáscara de timbal en algunos contratiempos. Activa solo los golpes de apoyo que hagan avanzar el patrón y confirma la articulación con el mapa de V-Percussion.

En **V-Latin Bass**, sobre Am, prueba La2 (MIDI 45) en 0 y 7 y Mi2 (40) en 10, con notas cortas y un hueco antes del siguiente compás. Deja que el punteo de **V-Chicha Guitar** ocupe ese hueco y alterna una respuesta de **V-Cumbia Keys**. Antes de sumar hats o sub sintético, escucha si el güiro ya cubre la subdivisión y si el bajo ya sostiene el grave.

### Forma de canción · define el papel de cada sección

- **Intro.** Presenta la identidad con un motivo, atmósfera o groove parcial. Elige qué elementos queda por revelar. Si es música para DJ, puede convenir una intro mezclable. En una canción vocal, la entrada de la voz y el mensaje pueden ser la prioridad.
- **Build / transición.** Aumenta expectativa mediante densidad, registro, aperturas de filtro, redoble, dirección del efecto o retirada momentánea de un elemento. Haz una o dos acciones claras. Una pausa justo antes de entrar puede generar más contraste que sumar otra capa de ruido.
- **Drop / coro.** Entrega la idea que prometiste. Resuelve el peso del grave y el ataque inicial. Separa una llamada, una respuesta y un hueco. Repite suficiente para que se reconozca y cambia un final de frase, articulación o registro donde se oiga. En cumbia u otros géneros, usa el coro, la fuga o el solo con el carácter que le corresponde.
- **Break, segundo punto fuerte y outro.** Reduce densidad o reencuadra el motivo. El segundo punto fuerte debe aportar una variación musical, rítmica o tímbrica. La salida puede dejar que respiren la voz, el loop o las colas. Usa marcadores de Arrangement y escucha cada límite de sección.
- **Mapa de muestra en 64 compases de DnB.** 1–8 Intro · 9–16 Build · 17–32 Drop A · 33–40 Break · 41–44 Build corto · 45–60 Drop B con respuesta distinta · 61–64 Outro. Es una guía de estructura, adaptable al estilo y a la duración. Para un proyecto entregable, escribe los marcadores y el rango final real en lugar de aplicar una longitud fija.

### Grupos, escenas y control antes de exportar

Si el tamaño lo justifica, crea en el Mixer los grupos **Batería**, **Bajos**, **Música**, **Voces** y **FX**. El ruteo de ejemplo es **kick, caja y hats → Batería → Master** y **Sub Clean, Reese A y Reese B → Bajos → Master**. Envía a retornos o a un bus de FX lo que deba compartir ambiente. Si necesitas que el sub recorte contra el bombo, elige como fuente de sidechain una señal que responda al kick y comprueba cuándo actúa. Separa el kick del resto del kit si eso da una fuente más precisa y tu flujo lo permite.

En Session, guarda variantes de groove por escena si eso facilita probar entradas y salidas. Cuando pases a Arrangement, confirma posición, duración y final de cada clip y de cada automatización. Antes de exportar, escucha en bucle el último compás del build con el primero del drop, el punto donde un ghost snare casi coincide con una caja fuerte, y las notas de sub que coinciden con kicks. Verifica stems con un origen común, colas acordadas y nombres de grupo claros. Informa qué quedó comprobado en el proyecto en lugar de asumir que todos los ruteos se oyen igual al exportar.

## Patrones editables con Producción programable

Abre **Menú → Ayuda → Producción programable** o busca **Producción programable** en la paleta. Activa **Cargar ejemplo** para preparar un patrón Drum Rack editable. Puedes pegar un lote o importar un archivo .vcommand.json. Selecciona **Previsualizar lote** y revisa los cambios antes de **Aplicar lote**. El historial agrupa todo el lote en un paso. Detén la reproducción o grabación antes de editar el proyecto. Prueba transport.play, transport.stop o session.launch de forma individual para controlar el transporte con confirmación y el scheduler del DAW.

El formato local es {"version":1,"operations":[{"op":"project.tempo","args":{"bpm":174}}]}. Define IDs de pista, dispositivo y clip únicos. La posición de Arrangement parte del compás 0. Para notas usa {p,s,d,v}, con s y d en pasos nativos del clip. Usa midi.pattern para repetir un patrón sin transmitir nota por nota. En el panel, **Capacidades** lista las operaciones publicadas. **Parámetros** admite una consulta como **synth Apos**, **vwinds vibrato** o **sat wet**. **Consultar** admite **track.inspect ID**, **device.inspect ID_PISTA ID_EFECTO**, **session.scenes**, **project.media**, **knowledge.search neurofunk** y **master.analyze 2**.

**Inicio limpio.** Una pista nueva de Vigilio Synth parte de `INIT Saw` salvo que el usuario haya guardado otro valor por defecto. Para reiniciar el sintetizador con MCP, usa `synth.preset` con `preset: "init"`. Solo suena OSC A, con `Apos: 67`, `Auni: 1`, sin rutas de Matrix ni módulos en la cadena interna. El valor base de WT POS del registro es 0 y corresponde a la posición senoidal. Añade los módulos que quieras oír con `synth.patch` y `fx` en el orden de señal. Una lista vacía deja la cadena interna seca. INIT conserva el MIDI y la cadena externa de la pista.

**Piano Roll.** Crea un clip vacío en la pista con instrumento y añade notas. Doble clic o Draw también permiten empezar en una rejilla vacía. En pistas melódicas, Fold conserva las notas escritas fuera de escala y Resaltar controla el color por separado. MIDI FX comienza en cromática, con `scale: "off"`. Activa una escala en MIDI FX únicamente si quieres que cambie el tono que suena. En el Drum Rack, Fold muestra los pads usados cuando ya hay golpes.

Para un Reese editable, crea la pista con track.create e instrumento serum, carga synth.preset con reese, modifica WT POS con synth.patch y usa synth.route para asignar LFO1 a Apos. Genera el riff con midi.pattern, añade Saturator y Shaper con effect.add y ajusta según los parámetros publicados. Para un huayno, crea pistas vwinds y vstrings, elige quena y charango con instrument.configure e intercala la melodía con rasgueos. Comprueba el arreglo en Arrangement y asigna variaciones a escenas si las vas a lanzar en Session.

### Bancos de instrumentos, ritmos y efectos

En Banco prueba Escuchar y A/B con la misma frase o usa Mi MIDI si hay un clip compatible. La preescucha ajusta su propio nivel. Vuelve a comprobar volumen, dinámica y mono en la mezcla. Solo sonido conserva el arreglo. Solo demo MIDI conserva el timbre. Sonido + demo MIDI inserta un compás. Usa un espacio libre y adapta la frase al tema.

- Para huayno prueba quena en V-Andes Winds, una respuesta de charango en V-Andes Strings y bajo en V-Latin Bass. Deja huecos para respirar. En sikuri alterna dos motivos de zampoña. Para chicha contrapón punteos de V-Chicha Guitar y órgano de V-Cumbia Keys. Usa V-Percussion para acentuar las respuestas.
- Para neurofunk compara Groove A y B del mismo Drum Rack. Conserva el kick y mueve los fantasmas antes de cambiar el kit. Revisa los pads con muestras propias y las zonas del V-Sampler. Los conjuntos añaden pistas y un bus al tempo del proyecto.
- Consulta MCP con {"name":"native.bank","args":{"family":"vwinds","genre":"hu","limit":3}}. Pide detalle con {"name":"native.bank","args":{"id":"vwinds.hu.1"}}. Para drum.neuro.1 pide take 0 o 1. Consulta un solo detalle por elección.
- En un plan usa {"op":"instrument.preset","args":{"trackId":"ID_VIENTOS","preset":"vwinds.hu.1","variation":25,"seed":7}}. Si proteges parámetros usa lock con claves del detalle. Para EQ Eight usa {"op":"effect.preset","args":{"trackId":"ID_PISTA","deviceId":"ID_EQ","preset":"eq8.fx.1"}}. Sustituye los ID por los de la sesión y comprueba el tipo de destino.
- Esas operaciones cambian ajustes. Para insertar la frase crea el clip con clip.create y añade las notas con midi.add. Escala s y d por pasosPorCompás / 16 y verifica la correspondencia de notas con los pads. Revisa el plan y respeta los permisos.

### Banco de Vigilio Synth

Abre **Banco** en una pista de Vigilio Synth. Hay 174 sonidos de fábrica con frases MIDI editables entre DnB, Dancefloor, Jump Up, Liquid, Neurofunk, Halftime, Dubstep, Riddim, Colour Bass y Reggaetón. Son diseños propios y la carga de CPU indicada es orientativa.

- Filtra por estilo, función y técnica. Prueba dos o tres candidatos sobre la misma frase. **Espacio** inicia o detiene la escucha, **F** marca un favorito y **Esc** cierra el banco. **A** escucha la pista actual y **B** la selección. Con **Mi MIDI** usa las primeras 24 notas activas dentro de 32 pasos. Escucha luego la pista en la mezcla para comprobar los efectos externos y los buses.
- Escoge una variación de 10 o 25 % y protege sub, afinación y nivel. Usa una semilla distinta para explorar otro color. Conserva el ID, la semilla, los bloqueos y las macros del resultado elegido. Cambia también el registro, el ritmo de respuesta y la articulación entre secciones.
- En **Neuro Reese** prueba M1 a 30 con una respuesta corta y huecos para la caja. En **Prism Bass**, prueba una guía menor con Colour Resonator y deja el sub en otra pista. Comprueba la fase en mono y compara a nivel similar antes de aceptar.
- **Cargar en pista** aplica el sonido. En los presets de fábrica puedes pedir por separado la demo MIDI y un efecto de pista. En Colour Bass el efecto añade una pista de guía. Revisa dónde quedó el material y deshaz la operación si compite con una parte existente. **Mi banco** guarda sonidos personales en el navegador. Exporta el JSON para moverlos de equipo. Mantén los sonidos con archivos externos en un proyecto portátil.
- Para ahorrar contexto, usa `query_production` con `{"name":"synth.bank","args":{"genre":"neuro","limit":3}}` y pide el detalle con `{"name":"synth.bank","args":{"id":"neuro.reactor.01"}}`. En la transacción usa `synth.preset` con argumentos como `{"trackId":"ID_REAL","preset":"neuro.reactor.01","variation":25,"seed":7,"lock":["sub","pitch","volume"],"macros":{"M1":30}}`. Sustituye el ID de pista por el del Synth. Las intensidades válidas son 0, 10, 25, 50 y 80. Las macros M1–M8 usan enteros de 0 a 100 y su destino depende del preset. Los bloqueos disponibles son `sub`, `pitch`, `volume`, `osc`, `envelope`, `mod` y `fx`. La orden carga el sonido. Programa los clips y efectos de pista por separado.

### Controles para crear un sonido editable

- **Vigilio Synth.** Consulta la familia **synth** para obtener rangos y opciones de OSC A/B/C, filtros, envolventes, LFO, macros, salida y FX internos. Usa synth.curve para escribir los 17 puntos de un LFO o de velocity y nota. Usa synth.oscMap para rangos, synth.route para cantidad, mute y remapeo, y synth.wavetable para asignar un medio con ciclos completos. Para modulación reproducible, guarda la curva en el patch de la pista.
- **Drum Rack y V-Sampler.** Consulta drum.models para ver rangos de los cuatro generadores. Usa drum.design, drum.layer, drum.padFx, sampler.zone y sampler.zoneEdit para ajustes editables. En un pad de kick, prueba 53 Hz, barrido 140 Hz y click 20 %. Para una zona, conserva ID del medio y valida que recorte y loop quepan en la fuente.
- **Efectos y mezcla.** Descubre parámetros por familia, por ejemplo **amp springDecay** o **sat bias**. Usa effect.detector con un ID de pista para Glue o Shaper. Con rack.branch, rack.insert y rack.macro puedes armar una rama seca y otra procesada y mover una macro del rack. Consulta master.effects para ver qué parámetros admite la cadena del Master.
- **Edición.** midi.notes devuelve notas y expresión por páginas. midi.transform ajusta transposición, velocity o cuantización. audio.warp configura modos y marcadores. workspace.clip abre el editor apropiado, y export.dialog abre el diálogo para que elijas el formato y confirmes la exportación local.

## Comprobación de audio, envíos y automatización

### Remix Lab · v236

**Ajuste y cortes.** Warp sigue los cambios de tempo de la rejilla del proyecto. Activa Anclar al acento para tomar el pulso local desde el primer tiempo estimado. Si ya hay anclas activas, edítalas directamente o consolida una copia antes de volver a alinear. Para montar hasta 16 cortes en el Drum Rack usa Pads + MIDI. Cada pad parte de la afinación y el estéreo del fragmento. Divide en el cambio de compás si necesitas generar MIDI sobre métricas distintas.

Con el transporte detenido, abre **Remix Lab** desde el editor o el menú de un clip de audio de hasta 120 segundos. Selecciona una región en la onda o escribe sus límites. **Original** reproduce el audio del clip con sus ediciones previas, antes de la cadena de mezcla.

- **Análisis**. Recorre el tiempo con el deslizador. Busca continuidad de la fundamental, cambios del grave, acordes probables, nivel, balance y brillo. El tempo global se contrasta con ventanas de cuatro segundos. Las estimaciones de voz, instrumento y FX dependen de rasgos acústicos. Comprueba en solo cualquier identificación dudosa, especialmente los cortes vocales.
- **Warp**. Para corregir una batería, usa Ataques, elige la rejilla, ajusta la fuerza y arrastra los destinos de los transitorios. Para una mezcla estéreo prueba Fase estéreo HQ. Re-Pitch cambia velocidad y tono a la vez. Si varios clips completos tienen igual duración, selecciónalos en el arreglo y vincula las anclas al 100 % de duración. Mover, añadir o borrar anclas en el editor de audio modifica el grupo. Desvincular conserva el mapa actual.
- **Cortes**. Divide por transitorios, pulso o pausas. Ajusta el mínimo y los cruces por cero antes de enviar a clips, pads o pads con MIDI. El máximo por rack es 16. Con una frase irregular, verifica que las notas conserven las posiciones de los ataques.
- **Edición**. Prueba una curva de afinación de 0 a −2 semitonos con preservación de formantes, o atenúa una franja espectral dentro de la región. El cruce de loop superpone los extremos y acorta el resultado. Preescucha antes de consolidar. Se conserva el original. Una región parcial genera una pista silenciada, mientras que procesar el clip completo silencia el original.
- **Fuentes**. Inicia el motor local para Demucs. Dos, cuatro o seis fuentes dependen del modelo. El desglose opcional extrae señal vocal lateral, percusión aguda y ambiente lateral cuando existe la fuente correspondiente. Son estimaciones por estéreo y dinámica. Una segunda voz centrada puede quedar en la voz principal. Comprueba el residual de suma, el ataque y la pareja más correlacionada antes de insertar. Que la suma coincida no demuestra que los stems estén aislados.

### Interpretación, grabación y mezcla · v269–273

- **Grabación.** Antes de abrir el audio, activa Baja latencia global en la entrada o en Recursos. Se solicita un búfer interactivo y se escucha la entrada sin insertos. AUTO, IN y OFF siguen decidiendo si se escucha. La selección de efectos se recupera al desactivar el modo. La preferencia dura en la pestaña. Si el contexto ya usaba otro búfer, guarda y vuelve a abrir en la misma pestaña. La latencia física requiere medir con cable.
- **Interpretación.** Elige Al iniciar la nota, Continua (128 Hz) o Continua HQ (512 Hz). HQ aumenta el trabajo de programación. Reserva esa opción para gestos rápidos. Se incluyen los puntos de la curva y se respeta la prioridad MIDI. Prueba Calidez y Mordida con arco avanzado en una nota sostenida. En metales y maderas prueba Crecimiento y Entrada vib. con vibrato audible. Shake conserva su entrada propia.
- **Vientos.** Con movimiento, detalle acústico e interpretación natural, el legato busca la voz libre más cercana del acorde anterior en su canal. El orden de llegada decide los empates.
- **Vigilio Synth.** Espectro · detalle fino suaviza el límite superior de las tablas de alta fidelidad y admite pasos más finos de FM/PM HD, incluso al mover la posición y la cantidad con una nota sostenida. ZDF · resonancia suave usa amortiguación dependiente del nivel en el motor ZDF compatible. Ambas opciones son voluntarias. Compara a igual nivel y verifica el registro alto.
- **Mezcla.** EQ Eight estéreo estático activa filtros planos al necesitarlos. La compensación de precisión calcula los tiempos en muestras por etapa y ruta. También se activa al usar auxiliares de la matriz. El retardo creativo y la latencia de la interfaz se miden aparte.
- **Carga.** Para arreglos densos usa Preparar sintes y revisa el presupuesto de memoria. Compara cortes y diferencia entre el reloj de audio y el real. El número total de pistas del arreglo no indica cuántas suenan a la vez.

### Talleres 05 Mixing y 06 Mastering · v284

Abre Academy con Alt+U. Puedes entrar por los accesos a talleres de mezcla o mastering, o desde Talleres guiados en cada laboratorio. Cada ruta tiene doce prácticas con progreso independiente de las cincuenta clases del curso. Las metas son ejemplos para el ejercicio y pueden resultar inadecuadas para otros archivos.

1. En 05 ajusta el balance sobre ocho pistas de ejemplo, tres buses y dos retornos. Compara el ataque, corrige polaridad y prueba el detector de bombo. En una práctica de ganancia elige Conservar diferencia de nivel para oír cuánto cambia el volumen. Igualar LUFS facilita comparar timbre. Diferencia reproduce B menos A con protección de escucha.
2. Pasa al proyecto de premáster y compara B en mono. Verifica el WAV y responde la pregunta. Pasar B a 06 transfiere la salida estéreo sin ganancia de monitor, sin crear pistas. El audio temporal se descarta al cerrar. Descarga una copia si quieres recuperarlo.
3. En 06 usa los ejemplos o abre audio local mono o estéreo de hasta 24 MB. Se procesan los primeros doce segundos. Usar ejemplo quita la referencia local. Comprueba LUFS, picos, correlación y reducción de ganancia. La dinámica y la limitación se miden por separado.
4. En el proyecto final pulsa Verificar WAV de B. Se decodifica el archivo PCM de 48 kHz y 24 bits antes de ofrecer la descarga y el informe JSON. Los dos proyectos finales requieren un máximo de −1 dBTP y cero muestras recortadas. Cualquier edición invalida la verificación anterior.

La ventana Mezcla preparada se cierra con Volver a edición o con Esc. El cierre interrumpe la preparación y libera la escucha temporal.

### Talleres de diseño sonoro y vocal · v282

En Alt+U → Aprender por herramienta → Vigilio Synth, selecciona la ruta de 03.5. Hay 23 ejercicios de fundamentos, 34 diseños de sonido y 20 ejercicios vocales. La evaluación requiere comparar A/B, ajustar los parámetros y responder la pregunta.

- Talleres 31–39. En Construcción desde Init revisa la preparación del patch y las conexiones. Por ejemplo, en Wobble mueve el corte con LFO 1 y prueba 4 Hz a 120 BPM. Después crea una variación a 3 Hz. Usa WAV de B para exportar la escucha igualada a 44,1 kHz y 24 bits. Insertar B crea una pista nueva con el patch y su ejemplo MIDI. Es una acción explícita sobre el proyecto.
- Proyecto 40. Nombra y guarda una variación de tres familias diferentes. Exporta el banco de Academy y vuelve a importarlo en Mi banco de presets. El JSON guarda controles de las recetas nativas, hasta 128 entradas. No contiene grabaciones.
- Ruta 41–60. Usa la vocal sintética, abre audio local de hasta 12 MB o pulsa Grabar voz. Se usan hasta 8 segundos. Arrastra sobre la forma de onda para seleccionar. Las tomas se mantienen en memoria y se descartan al cerrar. Solo la inserción explícita del ejercicio 46 copia la muestra al proyecto.
- En 45 compara el tono y los formantes por separado. En 46 la tecla MIDI 60 es la raíz asignada a la muestra. En 52 elige una vocal estable y exporta un ciclo de 2048 muestras en WAV flotante. En 55 el vocoder usa 16 bandas y Boca aproxima por software el color de un talkbox.
- En 56 imprime B como nueva fuente. En 59 dibuja el recorrido con los valores inicial y final de formantes. En 60 conserva la generación, ajusta la cadena, escucha A y B y exporta B antes de evaluar. Toma inicial recupera el audio de partida.

### Laboratorio de diseño sonoro · v280

Abre Academy con Alt+U y elige Aprender por herramienta. También puedes usar el birrete de la cabecera del dispositivo. La biblioteca reúne 920 clases y 150 temas instrumentales. El filtro por herramienta sugiere títulos relacionados. Selecciona Todas las clases para quitarlo.

En Vigilio Synth, abre 03.5 y selecciona un ejercicio. Escucha A, ajusta el control resaltado y escucha B. En Recorrido de la señal mueve Corte de 24 a 82 %. Compara el brillo, responde la pregunta y pulsa Evaluar. Arrastra la perilla en vertical, usa Shift para ajustes finos o escribe el valor. La clase vinculada abre la lección original de Academy. Cada ejercicio renderiza una nota en un estado separado, sin insertar pistas. Detén el transporte si quieres escuchar la práctica sola. La comparación aplica ganancia a la escucha con un objetivo común de hasta −18 LUFS y margen de pico de 2 dB. El tiempo de render depende del equipo.

El laboratorio guarda ajustes, último ejercicio, intentos y aprobados en este navegador. Reiniciar ajuste conserva los aprobados. Los resultados miden la ejecución de las consignas, no certifican percepción auditiva. El progreso de las clases anteriores se mantiene por separado.

### Escuchar mezcla preparada con efectos · v278

En el panel de rendimiento, elige **Escuchar mezcla preparada con efectos**. Selecciona Loop, Selección o Arreglo completo, deja hasta ocho segundos de cola y pulsa Preparar. Cuando aparezcan las mediciones de sonoridad y pico, pulsa Reproducir. Puedes pausar, buscar y repetir el fragmento completo con su cola. Elige una cola suficiente para que las reverberaciones terminen. Una cola de cero corta al final del rango.

Se utiliza el render del máster a la frecuencia del motor en 32 bits flotantes, sin normalización adicional ni dither. El audio se reproduce por Control Room. No se crea un archivo ni se reemplazan clips. Cerrar descarta la escucha. Tras editar, vuelve a preparar. Si el tramo supera el límite de memoria, elige una selección más corta.

Ejemplo. Para revisar un estribillo con 128 sintetizadores y muchos efectos, selecciona esos compases, prueba dos segundos de cola y escucha el resultado preparado. Para tocar o mezclar en vivo vuelve a edición. La preparación de sintes por separado permite cambiar los insertos durante la reproducción y conserva su coste de CPU.

### Polifonía y mezcla · v275–277

- Para arreglos con muchos sintes simultáneos, usa Preparar sintes antes de reproducir. La preparación conserva las colas y guarda audio estéreo antes de los efectos del canal. Los insertos siguen procesando durante la mezcla.
- Con el motor acelerado o ZDF se pueden preparar hasta cuatro clips compatibles por contexto. Durante la reproducción lineal con preparación anticipada activa, el motor reduce la concurrencia y pausa nuevas tareas cuando detecta presión de audio. Si llega tarde, la pista sigue usando síntesis en vivo.
- Ejemplo de comprobación. Prepara un bucle, cambia una nota y vuelve a prepararlo. Los clips sin cambios pueden reutilizar su audio. Un cambio en un efecto de canal se aplica después de la preparación.
- EQ Eight reserva los analizadores cuando se consultan. Saturator omite los filtros neutros compatibles y activa las etapas al necesitarlas. Las rutas antiguas con filtros de fase conservan su comportamiento.
- La entrada MIDI improvisada depende del rendimiento en vivo. Preparar clips consume memoria y no anticipa las notas que aún no has tocado.

### Armonía, muestras y escucha · v273–274

- **Pista de acordes.** Busca «Chord Track» en comandos. Escribe un cambio por línea, por ejemplo `1 Cm7` y en la línea siguiente `2.5 F`. El acorde se mantiene hasta el siguiente cambio. En el generador MIDI elige progresión, bajo o arpegio y activa Usar pista global. La raíz fija la octava. Al aplicar se imprimen las notas en el clip. Para reflejar cambios posteriores, vuelve a generar el clip.
- **V-Sampler.** En Mapa de un sampler vacío crea Concert o Finger. Cada banco usa 72 muestras estéreo sintéticas de dos segundos a 48 kHz, unos 53 MiB de PCM. Las dos variantes por capa usan velocidades distintas. Para grabaciones propias usa nombres como `Piano_C4_staccato_v64-95_rr2.wav`. Admite las articulaciones del sampler y RR de 1 a 16. La asignación automática de teclas calcula los límites de cada articulación por separado. Revisa la convención de octava y los límites de velocidad antes de tocar.
- **V-Convolver.** Importa un WAV de hasta 12 segundos y 32 MiB. En cuatro canales usa LL, LR, RL, RR (entrada → salida). Guarda el paquete con las dos mitades estéreo. Los controles de recorte, inversión, fundido y normalización se aplican a la matriz completa.
- **Mastering Lab.** Con la reproducción activa, selecciona Escucha en vivo para probar un ajuste de techo, margen, release o multibanda. Aplicar al máster guarda la edición. Descartar, cerrar o detener el transporte revierte la escucha pendiente. Al detener, los controles conservan la propuesta sin guardarla. Detén el transporte para cambiar la anticipación, el perfil, el encendido del limitador y la latencia de multibanda. El análisis requiere detener el transporte.

### Composición asistida · v267

En **Producción → Generar MIDI**, usa un clip de cuatro compases y prueba **Progresión por grados** con raíz MIDI 60, escala mayor, grados 1 4 5 1 y un compás por acorde. Activa Conducir voces y escucha la propuesta antes de insertarla. Usa los mismos grados en otro clip para crear Bajo armónico o Arpegio armónico. La semilla conserva las variaciones de intensidad y dirección aleatoria.

**Armonizar melodía** conserva las notas y busca acordes por registro, duración e intensidad dentro de la escala seleccionada. Trabaja sobre una copia si quieres probar varias versiones. Volver a armonizar el mismo resultado incluiría las voces añadidas en el análisis. Los demás generadores sustituyen las notas.

### Entrega de audio · v268

**Exportar** permite descargar WAV, FLAC de 16 o 24 bits y MP3 a 44,1 o 48 kHz. Para conservar un premáster flotante usa WAV de 32 bits. Los stems continúan en WAV. El análisis posterior de FLAC y MP3 mide el archivo decodificado localmente. Si el MP3 supera el techo previsto, deja más margen y vuelve a medir.

En **Mastering Lab**, analiza un rango, elige un objetivo de sonoridad para consultar el ajuste estimado y compara el resultado con el margen de pico disponible. La sugerencia no modifica la ganancia. Exporta la misma prueba en distintos formatos y descarga Informe JSON para conservar las mediciones de la última entrega.

### Mastering Lab · v236

Con el transporte detenido, abre **Mastering Lab** y selecciona proyecto, loop o selección. Ajusta la frecuencia, la resolución y la cola. **Analizar sin guardar** procesa el máster sin crear un archivo. **Exportar prueba WAV** guarda esa misma toma. Las mediciones corresponden al audio previo al dither. Vuelve a medir el archivo final en **Códec** para verificar los picos después de cuantizar o de codificar en otra aplicación. Usa el mismo rango y la misma cola para comparar.

- **Limitador**. True Peak conserva la configuración anterior. Compara Adaptativo 8×, Transparent, Punch, Aggressive, Low Latency y Soft Clip sobre la misma selección. La reducción máxima aislada merece una escucha en contexto. Contrástala con la media y el historial.
- **Multibanda**. Está apagada inicialmente. Selecciona estéreo o centro y laterales, ajusta los cruces y edita graves, medios, agudos o la suma. Arrastra los puntos o usa las flechas. Por ejemplo, baja la salida de −6 a −9 dB para comprimir esa región. Auto compensa la curva en −18 dB, sin igualar LUFS. El cruce complementario reconstruye la entrada con las curvas planas. LR4 cambia la fase. El sobremuestreo 2× o 4× se aplica a la saturación. Desactiva Solo antes de entregar.
- **Verificación**. Aplica los ajustes al máster y repite la prueba. Comprueba los avisos de silencio interior, correlación negativa, picos y reducción. Revisa la mezcla en mono y compárala en Reference Lab. Los avisos localizan momentos que conviene escuchar. Un silencio puede ser intencional.


### Consola de mezcla · v236

En Mixer abre **Consola de mezcla ↗**. Arrastra el título para moverla y la esquina para cambiar el tamaño. Los proyectos conservan el cálculo clásico hasta activar **PDC de rutas** o aplicar una ruta en la consola.

- **Canales.** Fija con la estrella, filtra por buses o material y selecciona varios canales. El ajuste colectivo suma dB relativos con el límite de cada fader. Un VCA aplica ganancia adicional sin sobrescribir las curvas. Cada canal admite un grupo. Un envío pre-fader se mantiene independiente del VCA. Montaje mide tiempo acumulado al construir nodos, no CPU sostenida.
- **Matriz.** Cada fila envía a la columna elegida. Para enviar una caja al 18 % a un bus paralelo selecciona Auxiliar, Post-fader y 18 %. Para sustituir su salida cambia a Salida principal. A y B tienen retornos de Reverb y Delay. Ø invierte la polaridad. Pre-FX toma antes de la EQ del canal, Post-FX al terminar los insertos, Pre-fader después del ducking y Post-fader después del panorama. Las rutas circulares están protegidas.
- **Compensación.** Se calcula en muestras para la frecuencia del contexto y los retardos declarados por el motor. La demora musical de un eco, las rotaciones de fase de un filtro o la latencia de hardware quedan fuera de esa cuenta. Para comparar rutas usa la misma toma y el mismo filtro. Un impulso idéntico y su inverso deben cancelarse. Revisa también la exportación de buses por separado.
### Producción vocal en pistas

1. **Preparar.** Conserva la toma seca. Usa Audio FX de la pista y escucha en contexto. La edición tonal necesita una fuente monofónica. Una mezcla completa, un coro o un soplo pueden producir detecciones incorrectas.
2. **Limpiar.** Prueba `vocalclean` antes de afinar. Trata soplos, clics cortos y graves explosivos de forma independiente. Ajusta `denoise` con una pausa de la toma, por ejemplo `threshold: -54` y `depth: 6`. Usa `dereverb` solo si hay cola, empieza con `rt60: 700` ms y `depth: 4` dB. Delta permite detectar pérdidas de consonantes. Estas estimaciones no reconstruyen una toma seca perfecta.
3. **Afinar.** En `tune` prueba `root: 0`, `scale: 1` (Do mayor), `speed: 45` ms e intensidad `strength: 75`. Usa escala 0 para cromática. Reproduce en Arrangement y pulsa Fijar. La línea naranja indica altura detectada y la verde la corrección prevista. Arrastra verticalmente un tramo o usa flechas izquierda/derecha para elegirlo y arriba/abajo para ajustarlo en 10 cents, con Mayús en 1 cent. La captura visual es temporal. Los cambios se guardan en la automatización `trimCt` y admiten Deshacer. Para bloques vinculados usa el editor de automatización. La escucha opcional de V-Tune funciona solo durante la grabación de micrófono en esa pista. Usa auriculares. La toma se graba seca.
4. **Alinear.** Inserta `vocalalign` en la segunda toma y asigna la principal con `effect.detector` y `input: "audio"`. Elige dos interpretaciones de la misma frase. Corrige primero a mano diferencias mayores de 120 ms. La correlación sigue cambios de energía y puede equivocarse con sílabas repetidas. Comprueba respiraciones y consonantes. Añade 160 ms de latencia, úsalo para mezclar.
5. **Armonizar.** `harmony` trabaja con escala (`sourceMode: 0`), acorde (`1`) o notas MIDI de Arrangement (`2`). Para una tercera en Do mayor usa `scale: 1`, `degree: 2` y `voices: 1`. En modo acorde prueba `chord: 1` para menor. En MIDI usa `effect.detector` con `input: "midi"` y una pista con notas dentro de una octava de la voz. Se interpretan hasta tres alturas simultáneas. Con una entrada sin tono fiable se conserva la señal directa. V-Tune y V-Harmony añaden 22 ms cada uno.
6. **Doblar.** Prueba `doubler` con `mix: 25`, `delayMs: 17` y `width: 80`. Reduce la mezcla si se pierde presencia en mono. Es un efecto de dobles virtuales. Evita duplicar el clip para lograr el mismo fin.

- **Sidechain.** En cada destino con detector compatible elige una fuente pre-FX sin bus. Repite en otro destino para compartir una fuente sin duplicar clips. Ajusta por separado mono, nivel y polaridad. El detector externo necesita AudioWorklet. El vocoder sin fuente externa queda inactivo.
- **Ganancia.** Selecciona una pista durante la reproducción. Compara pico de muestra, RMS y reducción disponible. Reinicia la medición y deja pasar un fragmento estable. Con el transporte detenido, **Medir cadena** cronometra un segundo de impulsos estéreo procesado sin salida audible, con ajustes fijos y sin entradas externas. Igualar ajusta la salida del inserto hasta ±18 dB a partir de ventanas estéreo ponderadas. Es una estimación para comparar con Bypass, no una medición integrada de LUFS ni un limitador.
- **Fase y espectro.** Compara dos señales después del panorama, revisa L/R de los canales fijados y escucha en mono. Una barra alta indica coincidencia de energía en la banda. Comprueba si realmente enmascara antes de ecualizar.
- **Estados.** Guarda A, edita la mezcla y guarda B. Recuperar restaura la configuración de mezcla del proyecto con insertos, rutas, VCA y automatización de pista. Conserva clips e instrumentos. Requiere los mismos canales en el mismo orden. La recuperación puede reiniciar el transporte.
- **Control Room.** Prueba mono, laterales, inversión L/R, un canal, Dim o Mute sobre la escucha local. La exportación no pasa por esta matriz. Cerrar devuelve la escucha a estéreo y 0 dB.


### Editor de automatización · v236

Abre el menú contextual de una perilla compatible o de su carril y elige **Editor de automatización**. Los compases visibles empiezan en 1 y el final queda excluido. Ajusta el rango antes de aplicar. Deshacer recupera los puntos anteriores.

- **Puntos.** Prueba un error máximo del 0,2 % para reducir curvas densas. La tolerancia se mide en el recorrido normalizado del parámetro. El campo vacío mantiene la densidad. El algoritmo respeta saltos, segmentos curvos y bordes protegidos. Escucha los ataques y revisa las rampas a igual volumen. Escala y desplazamiento modifican los valores deliberadamente. Bézier ajusta dos alturas relativas en un tercio y dos tercios del segmento.
- **Clips y loops.** Una selección de dos compases puede repetirse cada 0,75 compases en cuatro instancias vinculadas. Se escriben tres compases en el destino. Elige un tramo libre para conservar la fuente. El mismo carril e inicio reemplazan el tramo. La vinculación se aplica a las instancias del carril de destino. Elige edición independiente para variantes. Copiar entre instancias de efectos requiere el mismo tipo, parámetro, unidad y rango.
- **Biblioteca.** Guarda un movimiento por nombre en este navegador. Reemplazar ajusta su duración al tramo elegido. Los puntos aplicados viajan en el proyecto. Los favoritos guardados se quedan en el navegador.
- **Lectura.** En relativa, un punto al 50 % conserva el valor base. Los extremos se limitan al intervalo normalizado. El desfase manual admite ±2000 ms. La compensación opcional usa la latencia declarada hasta el control del mezclador o inserto directo. Los moduladores conservan su reloj. Suspender afecta a la curva de ese parámetro en reproducción y exportación.
- **Instrumentos.** Activa Continua en presión de V-Orchestral Strings, V-Brass o V-Woodwinds. Dibuja una bajada a mitad de una nota larga y compara con Al iniciar la nota. Se da prioridad a expresión MIDI existente. La interpretación continua usa una rejilla de control de 128 Hz y los puntos exactos. Otros destinos conservan su modo de lectura.
- **Inspección.** Alt + clic muestra base, curva, aportes normalizados y resultado calculado en el cursor. Revisa las fuentes opuestas y los límites. En un destino por nota, la voz sostenida puede conservar el valor del ataque. El seguidor requiere audio en reproducción.
- **Escritura en el arreglo.** Usa carriles absolutos activos. Touch escribe al mover, Latch mantiene al soltar hasta detener o alcanzar un bloque. Para Write arma parámetros desde su menú antes de reproducir. Requiere nuevo armado en la siguiente pasada. Preview permite escuchar un valor de mezclador o efecto y escribir un punto al confirmar. Cerrar descarta la prueba. Usa Reactivar solo este parámetro para volver a leer una curva intervenida manualmente.


- **Null Test.** Abre la paleta de comandos y busca Null Test. Carga dos WAV del mismo rango, elige su frecuencia de muestreo y compara primero con desplazamiento manual en cero. Si conoces el desfase, indica las muestras que B lleva de retraso. La búsqueda automática cubre ±50 ms. Para evaluar un residual revisa por separado L/R, la cobertura del tramo común y el pico fuera del solapamiento.
- **Envíos Pre / Post.** Desde Mixer, alterna A y B por canal. Pre toma la señal después de los efectos de pista y antes de fader y paneo. Post usa la salida de fader y paneo. Pre permite mantener una cola compartida mientras bajas el fader y Mute silencia ambas rutas. Prueba la mezcla y el stem del bus para verificar la contribución.
- **Curvas en Arrangement.** Clic derecho en el tramo de un carril para escoger lineal, S suave, Bézier, escalón, exponencial o logarítmica. El modo parte del punto anterior al clic. Prueba reproducir desde antes del cambio y desde el punto siguiente.
- **Espacios de trabajo.** En Ver, Arrangement Focus y Mixer Focus dan más espacio al panel central. Sound Design Focus abre Device Chain y MIDI Focus muestra el Piano Roll. La disposición se guarda con las preferencias de la vista.
- **Banco de efectos.** En Comparar efecto elige Original, Procesada o Δ Diferencia. Δ incluye cambios de fase, tiempo y nivel. La preescucha usa una frase aislada, sin sidechain externo. Para conservar la mezcla al aplicar un preset nativo usa effect.preset con keepMix en true. Verifica el resultado en contexto.
- **Decide por oído.** Compara el mismo pasaje a volumen percibido similar con el efecto activado y desactivado. Conserva el procesamiento solo si resuelve un problema concreto.
- **Subgrave poco audible en altavoces pequeños.** Prueba bassharm con frequency 95, amount 15 y even 65. Escucha listen 1 para identificar los armónicos y vuelve a 0 antes de mezclar. Compara en mono y comprueba el pico del máster.
- **Gate / Expander.** En modo Adaptativo, parte de −36 dB, histéresis de 6 dB, Hold de 45 ms y anticipación de 3 ms. El detector abre a −36 dB y empieza la espera de cierre bajo −42 dB. Mantén SC para comprobar el detector filtrado. Para suavizar la caída prueba Expansión al 100 % y ratio 2 a 1. La anticipación cambia la latencia y se compensa al reconstruir la ruta.
- **V-De-Esser.** Empieza por banda selectiva con centro en 6200 Hz, Seguimiento al 75 % y Límite de 5 dB. Mantén Banda para encontrar la sibilancia y Delta para oír lo retirado. Si se pierden vocales reduce Cantidad. En modo adaptativo la escucha temporal termina al soltar y queda fuera de la exportación. El parámetro listen corresponde al modo clásico. Las sesiones anteriores mantienen el motor clásico en Gate y V-De-Esser hasta elegir Adaptativo.
- **Referencia de voz.** En V-Rider prueba Frase al 60 %, Pausa de 300 ms y Proteger aire al 70 %. La protección usa nivel y energía aguda para estimar soplos. Comprueba las eses por separado. Elige una pista instrumental y ajusta Base instr. a su nivel RMS habitual. Referencia al 50 % sigue la mitad de la desviación, con un máximo de ±4 dB antes de los topes de subida y recorte. Con Lectura al 100 % se usa la curva escrita.
- **Limitación adaptativa.** En Mastering Lab elige Adaptativo 8× para medir también las fases intermedias de octavo de muestra. Usa al menos 4 ms de anticipación y prolonga la recuperación con reducción sostenida. El detector y la comprobación de salida de ese perfil usan 8×. La medición general del informe sigue a 4×.
- **Frases de voz desiguales.** Prueba rider con targetDb −20, rise 3, cut 5 y response 220 ms. Ajusta floorDb por encima del ruido de fondo. Si suben las respiraciones, reduce rise.
- **Medir FX.** Detén el transporte. En la cadena, abre Medir FX y elige una instancia de la pista o los ajustes de fábrica. Mide a la frecuencia de la sesión. La prueba rápida compara dos rutas offline. Reloj en vivo captura internamente la salida del procesador en un contexto independiente y la compara con la exportación. Elige la fila para ver las cinco frecuencias y escucha A y B a nivel RMS igualado. Guarda una referencia de fábrica y repite con el mismo modo y frecuencia. Informe JSON conserva las mediciones de la última ejecución sin el audio.
- **Cómo interpretar la medición.** Inicio señala la primera muestra sobre −100 dBFS tras el impulso. Puede diferir del retardo declarado por un filtro o un compresor. La fase incluye ese retardo. THD observa los armónicos 2 a 8 del tono de 1 kHz. El indicador de alias examina un solo producto plegado. Colas, ruido y modulación cambian estas cifras. No extrapoles una prueba de 1,2 s a cualquier configuración. La duración de render incluye trabajo del navegador. El medidor de bloque del máster solo aparece con reloj compatible.
- **Rutas.** Usa Alt + clic en una perilla compatible o abre Rutas en la cadena. Arrastra una fuente al control de la misma pista, o pulsa la fuente tras elegir destino. Compara base y valor modulado durante la reproducción. Prueba a silenciar una conexión si varias fuentes controlan el mismo parámetro. Para copiar, revisa la pista de destino y sus dispositivos. La copia reemplaza las rutas y las curvas de macros correspondientes. Si falta un destino compatible, cancela el cambio. Deshacer recupera el estado anterior.
- **Frase e inspector.** En Piano Roll selecciona notas o clips MIDI del mismo instrumento y abre Frase. Prueba primero una rampa de velocidad, sin cambiar articulación. CC11 activa la expresión y reemplaza los puntos de ese controlador entre los ataques de cada canal seleccionado. En clips vinculados, las notas se editan juntas. Revisa el registro, los cruces de duración y los gestos. Los avisos de conducción y de coincidencia parcial son orientativos. Comprueba el timbre, la digitación y la intención antes de consolidar.
- **Vista.** Elige Producción, Grabación, Mezcla o Instrumento. Ajusta densidad y texto, y despliega Más en Piano Roll o Cadena completa en el instrumento. Los filtros de arreglo no silencian pistas. El selector Auto permite corregir una clasificación durante la sesión. En Performance el tiempo de preparación por pista es acumulado y no representa el porcentaje de CPU.
- **Anticipo de sintes.** Con el transporte detenido, abre el panel de recursos y pulsa Estimar caché desde el cursor. La estimación usa la frecuencia del contexto abierto o 48 kHz como referencia. Incluye hasta cuatro segundos de cola por clip y excluye los búferes de trabajo. Elige el presupuesto según la RAM disponible. Activa Alta carga para disparar la preparación al detectar 48 voces de oscilador simultáneas estimadas. Con cuatro o más hilos disponibles y sin bucle, se priorizan los primeros ocho segundos y se anticipan los siguientes clips elegibles. Si el caché no alcanza, se usa el motor en vivo. Preparar puede fijar decisiones aleatorias. Para tocar o grabar, comprueba el perfil y la latencia. Vigila por separado los cortes de salida, los eventos tardíos y la diferencia entre el reloj de audio y el tiempo real.
- **T90.** Con el detector T90 y RMS en 0, Attack y Release indican el tiempo para recorrer el 90 % del cambio pedido en dB. Prueba 10 ms de ataque y 100 ms de recuperación. Con RMS por encima de cero se integra la energía de ambos canales antes de medir el cambio. Esto añade suavizado.
- **Dinámica y espacio.** En comp compara vca para batería y optical para voz. Son respuestas de detector, sin pretensión de emular un circuito concreto. En trackfx prueba room plate, revMix 12 y duck 35 para despejar las palabras. Escucha también el final de cada frase.
- **DSP Lab.** La prueba de Saturator compara dos componentes de aliasing en una señal de 7 kHz a 48 kHz. Usa esta prueba para comprobar esa configuración. Para una canción confirma también el balance, los transitorios y la carga de CPU al elegir 4×.

## Técnicas para pads, muestras y síntesis

- **V-Sampler.** Selecciona una zona WAV en Rápida. Usa **Detectar raíz** con un recorte tonal estable y verifica contra la afinación de la sesión. Usa Zoom para editar Start, End y Loop. En vocal chops con consonantes o varias notas, usa el oído y el ajuste manual de raíz. **Escuchar zona** reproduce el recorte de esa muestra.
- **Drum Rack.** Elige Kick, Snare, Hi-Hat o Tom / Perc en un pad sintetizado. Para un kick a 48 Hz, empieza con poco click y un barrido corto. Ajusta decay con el sub sonando. **Original del kit** vuelve al modelo anterior.
- **Synth.** Formant, Comb y Dual Res están en F1 y F2. Para un Reese, prueba Formant con modulación leve de cutoff y compara a nivel semejante. En Global, **Matrix Adaptativa** sirve para movimientos rápidos. Comprueba la carga en el tramo más denso.
- **Guitarra y bajo.** Afinación precisa activa la cuerda de retardo fraccional y Pick Snap. Cromático MIDI conserva la octava escrita en el bajo. Comprueba afinación antes de aplicar drive.
- **LFO universal.** En la cadena de la pista, abre **Modulación** o haz clic derecho en una perilla compatible. Usa **+ Vincular** para mover varios destinos con un mismo ciclo y **+ LFO** para ritmos independientes. Cada pista admite 24 moduladores en total, con hasta 32 destinos por modulador. Elige una división o Hz, ajusta profundidad, fase y rango, y pulsa **Aplicar y seguir** para escuchar los cambios. El botón **MOD** del carril abre ese destino. Sigue disponible el menú anterior con Mayús y clic derecho.
- **Ejemplo de bajo.** Activa la banda 3 de EQ Eight y mueve su frecuencia entre 220 y 1200 Hz a 1/8. Vincula la ganancia de otra banda de pico de +2 a −2 dB. Baja Depth si el cambio tapa las notas. La línea turquesa muestra la combinación del carril y los moduladores. La curva original sigue editable. Para comprobarlo compara con el LFO desactivado al mismo nivel.
- **Macros configurables.** Haz clic derecho sobre el primer control y elige **Vincular macro**. Dale un nombre, busca la segunda perilla y pulsa **+ Vincular**. Ajusta Desde y Hasta en las unidades de cada destino. Invierte un recorrido con ⇄. Para abrir el filtro sin subir demasiado el nivel, prueba Cutoff de 400 a 6000 Hz y Volumen de 75 a 60 %. Comprueba los extremos y el centro. Los controles originales conservan sus valores de base.
- **Interpretación.** Pulsa **Aplicar** para ver las macros en la cadena. Arrastra el deslizador de una macro manual. Los parámetros continuos estáticos compatibles responden durante el gesto. Las rutas programadas y los instrumentos se actualizan al soltar. **Carril** guarda los cambios y abre la automatización de la macro. Si aparece MOD, ajusta el carril o el modulador que la controla. Duplicar crea otra macro independiente con los mismos destinos. Los desplazamientos se suman y se limitan al rango de cada destino.
- **Shaper universal.** En **Shaper** elige una forma inicial y una duración, por ejemplo Gate a 1 compás. Añade o mueve puntos, ajusta el nivel y la curva del tramo siguiente o marca **Escalón**. Mayús libera la rejilla y el clic derecho elimina puntos interiores. Puedes trabajar con hasta 65 puntos por ciclo, deshacer cambios de forma, invertir niveles o reproducir la curva al revés. Ajusta Smooth para suavizar cortes. Vincula el resultado al destino o a una macro de la misma pista. Los LFO también pueden mover macros. Para evitar ciclos, una macro solo controla parámetros finales.
- **Envelope Follower.** En Modulación → Follower selecciona una fuente previa a los efectos, en la misma pista o en otra pista de instrumento o audio. Usa Pico para ataques o RMS para cuerpo. Filtra el detector y ajusta sensibilidad, ataque, hold y release. Para bajar el bajo con cada kick, elige la pista del kick y vincula Volumen de 75 a 35 %. La gráfica ilustra un pulso de prueba. El detector usa AudioWorklet y actúa directamente sobre destinos continuos de mezcla y efectos. Para un instrumento o pad usa Imprimir en un carril. Esta acción analiza la selección o el loop de hasta 120 segundos y guarda una copia editable. No sustituye puntos existentes. Si cambias la fuente, vuelve a imprimir en un tramo libre.
- **Envelope MIDI.** Cada nota inicia el ataque y el decaimiento hasta el nivel de sustain. Al soltarla, release vuelve al valor de base desde el nivel alcanzado. Los tiempos están en milisegundos. Prueba 15 ms, 200 ms, 55 % y 300 ms sobre un filtro. Con legato las notas superpuestas comparten la envolvente. La sensibilidad ajusta cuánto influye la velocity.
- **Expression Control.** Asigna velocity de entrada o salida, aftertouch de canal o de nota, pitch bend, rueda de modulación (CC 1), soplo (CC 2), expresión (CC 11), timbre (CC 74) u otro CC. Elige el canal y ajusta los límites y el suavizado. Para grabar, selecciona la pista MIDI que estás grabando y mueve el controlador. Los CC reservados por MIDI Learn tienen su propia ruta.
- **Key Tracker.** Abre el filtro al subir de registro. Prueba MIDI 36 a 84 y elige la última nota, la más aguda o la más grave para acordes. Al soltarla, una nota que siga pulsada puede recuperar el control. Invierte Desde y Hasta para oscurecer los agudos.
- **Fuente MIDI.** En reproducción elige la pista y las notas antes o después de los MIDI FX. El selector del propio rack lee la entrada para evitar ciclos. En Session se leen los clips lanzados. Para tocar en directo usa la propia pista. La modulación del mezclador es compartida y algunos instrumentos leen parámetros solo al iniciar cada nota.
- **Step Sequencer.** Dibuja de 1 a 32 niveles o empieza con un patrón. La división indica cuánto dura un paso. Con 16 pasos a 1/16 completas un compás de 4/4. Cambia el sentido, ajusta swing, acorta el tramo activo con gate o enlaza niveles con slide. En la gráfica usa ← y → para elegir el paso y ↑ y ↓ para editarlo. Vincula uno o varios destinos compatibles y pulsa **Aplicar y seguir**.
- **Shaper MIDI.** Cambia Transporte a Shaper MIDI, elige la pista del arreglo y filtra por número MIDI y velocity mínima. Con una curva de 1/4, cada nota válida vuelve al principio de la forma. Al terminar vuelve al valor base o repite si activas Repetir. Puedes elegir Notas del clip o Después de MIDI FX y capas. Para evitar ciclos, un Shaper MIDI que mueve el selector de notas toma el disparo de las notas originales para ese destino. El disparo del Shaper usa Arrangement y no recibe directamente el teclado externo mientras tocas.
- **EQ Eight.** Selecciona una banda, congela el analizador y pulsa un pico para situar la frecuencia. Ajusta la ganancia de oído. La resolución FFT cambia el análisis visual. Mantén `phaseMode: "minimum"` para grabar, usar dinámica o escuchar una banda sola. Para mezclar en paralelo prueba `"linear"` con bandas estáticas y compara los ataques. El filtro de fase lineal tiene longitud finita, puede producir un eco previo y aproxima peor las curvas muy estrechas en graves.
- **V-Resonance.** Prueba una voz con `lowHz: 1500`, `highHz: 6000` y `depth: 3`. Escucha Delta durante la reproducción. Si retira consonantes, sube la protección de ataques. La reducción se aplica por igual a izquierda y derecha. Tanto V-Resonance como EQ Eight lineal requieren AudioWorklet y añaden cada uno 2048 muestras a 48 kHz (42,67 ms) o 4096 a 96 kHz, compensadas en la exportación.
- **Dynamic EQ Pro.** Para dar presencia a frases suaves, activa B2, prueba `b1under: -36`, `b1liftDb: 3`, `b1lowRatio: 2` y `b1noiseFloor: -70`. Deja el umbral inferior por debajo del superior. Usa rango inferior negativo para expandir. Con `b1keyHz` y `b1keyQ` en cero el detector sigue la banda. Puedes fijarlos por separado para disparar el cambio con otra zona de la señal.
- **Vistas de dispositivo.** Compact prioriza el trabajo en cadena. Console da más espacio a los controles. Expert muestra la latencia declarada, la ruta de la pista y el acceso a modulación. Usa «Ir al control» para enfocar un mando. La vista es local a la instancia abierta y no modifica el preset ni el audio. El menú de tres puntos muestra las acciones de orden y eliminación.
- **Consola de V-Glue Bus.** Umbral y Makeup permanecen junto a la aguja GR. En Principal ajusta Ratio, Attack, Release y Mix. En Dinámica están Knee, Límite, Auto release, Memoria y Retorno rápido. En Detector elige el sidechain y comprueba la señal. En Color ajusta Circuito, Drive, Calidez, Asimetría y Salida. En Expert, IN y OUT muestran picos de muestra estéreo en dBFS durante reproducción monitorizada. La aguja de reducción usa dB y no equivale al nivel de entrada ni a una medida de true peak.
- **Perillas.** El anillo exterior muestra intervalos de modulación asignados. El indicador ∿ identifica una curva escrita. Abre Modulación para inspeccionar su efecto y sus fuentes.
- **Tiempo, fase y señal.** En Track Delay & Space arrastra L para el tiempo y R para la proporción de los ecos. La vista calcula repeticiones sin filtrado ni ducking. Phase Alignment muestra la fase del filtro All-pass y el retardo en muestras por separado. Utility mide la salida estéreo y su correlación durante la reproducción. V-Amp muestra los picos de entrada y salida sumados a mono en ventanas de 1024 muestras. No son mediciones de True Peak.
- **Interpretación.** Prueba una tecla en MIDI Scale / Chord / Arp para ver cuatro pulsos sin escribir notas. En ambas guitarras y en V-Orchestral Strings usa las secciones para editar grupos de perillas o Todo para abrirlas juntas. V-Sampler muestra la respuesta nominal del filtro cuando se usa el banco sintetizado y la onda del audio al cargar un WAV.
- **Mezcla y revisión.** En el mezclador principal, el máster muestra el pico de salida en dBTP con True Peak activo y en dBFS cuando mide muestras. El pico retenido por canal usa la señal sumada a mono del analizador. Para comprobar niveles estéreo abre Consola → Canales y consulta las filas visibles. En Matriz toca la conexión para leer la compensación del plan en muestras. Puedes escribir porcentajes decimales. Cambiar la polaridad conserva el envío. La barra del envío representa su porcentaje. En Ganancia compara pico y RMS antes y después de cada inserto durante un pasaje estable. Las lecturas son ventanas de 4096 muestras, por lo que un transitorio entre lecturas puede pasar inadvertido. Confirma los máximos con Analizar sin guardar en Mastering Lab.
- **Inspección.** En el historial usa ← y → para avanzar por décimas de segundo o Mayús para segundos completos. El limitador muestra el techo y el margen configurados. En Reference Lab arrastra sobre A/B para comparar los picos de cada intervalo con las ganancias de escucha. El cursor de inspección es independiente de la reproducción.
- **Instrumentos y racks.** En V-Brass y V-Woodwinds abre Todo para comparar las cuatro secciones. En Instrument Rack y MIDI Effect Rack las tres franjas indican nota, velocidad y selector de cada ruta. En Parallel FX y Mid/Side haz clic en una ruta para ir a su cadena. El porcentaje del selector describe el peso de su zona y excluye el volumen de la rama. En la matriz revisa el sentido de los rangos y en Macros compara los valores guardados de A y B antes de interpolar.
- **Ecualización y color.** En EQ Eight arrastra una banda y consulta la frecuencia y la ganancia. En Dynamic EQ Pro mueve un punto en horizontal para ajustar frecuencia y en vertical para cambiar el rango. La barra de cada banda indica el cambio medido. En V-Resonance arrastra los extremos del detector, en V-Bass Harmonics el corte y en Comb Feedback la afinación o la amortiguación. Los espectros en vivo son mono. Cuando se muestran dos curvas, la entrada es gris y la salida usa el acento del tema. En Comb Feedback, Respuesta calcula la curva estática. En V-Tape, Cabezal muestra únicamente la respuesta lineal del cabezal y excluye la saturación y la mezcla. En Expert puedes localizar un parámetro de otra banda o abrir su sección desde el selector.
- **Producción vocal.** V-Tune distingue la entrada del objetivo. V-Harmony indica notas de salida, V-Doubler los desfases y V-Vocal Align el desplazamiento. En V-Denoise y V-DeReverb las 32 barras muestran muestras de la atenuación espectral aplicada. V-Vocal Clean muestra las correcciones y el vocoder la envolvente del modulador. En V-Rider puedes elegir una referencia y seguir el historial de ganancia. Las lecturas en vivo necesitan reproducción y señal en la ruta correspondiente.
- **Paneles de dinámica.** En Console, arrastra el punto de umbral de V-Compressor, las líneas de apertura y cierre de Gate adaptativo, el centro del V-De-Esser adaptativo o la forma orientativa de Transient Classic. El teclado ajusta las mismas perillas. En Shaper Pro multibanda y V-Multiband Dynamics, pulsa una franja del espectro para elegir banda o arrastra los cruces. Expert añade cuatro segundos de historial de ganancia con la banda activa resaltada. En V-Multiband Drive arrastra los cruces y usa Solo para aislar. El espectro de entrada y los picos IN/OUT de transitorios son lecturas mono de monitorización, no mediciones de pico real. El historial comienza al mostrar el panel durante la reproducción y se reinicia al detenerla.
- **Dinámica avanzada.** En Device Chain añade Dynamic EQ Pro (dyneq), V-Transient · Pro (transient), V-Multiband Dynamics (multidyn) o V-Glue Bus (gluebus). Se pueden insertar también en ramas o en Master FX. Requieren AudioWorklet. Conserva los efectos anteriores para reproducir mezclas antiguas. En pista, mantén los botones de escucha durante la reproducción. Se sueltan al dejar de pulsar y quedan fuera del render. Los indicadores muestran el cambio dinámico de la banda antes de Mix y ganancia de salida.
- **Detector.** En pista elige una fuente interna o usa una pista externa en EQ, Transient y Glue. En el EQ activa B1–B4 por separado. Usa Filtro solo para localizar el problema. El rango con signo limita la corrección sobre el umbral. RMS al 0 % detecta pico y al 100 % usa potencia media. Compara Attack y Sustain con Diferencia para separar el golpe de la cola. En Glue empieza con una reducción de 1 a 2 dB y compara a igual nivel.
- **Multibanda.** Solo banda aísla una de 2 a 6 bandas. Los cruces interiores se acotan entre los extremos para impedir inversiones. Las pestañas indican los cortes efectivos en Hz. Ratio controla la compresión superior y Bajos niveles actúa bajo el umbral inferior, que queda acotado al superior. Usa valores positivos para recuperar detalle y negativos para expandir. Cantidad interpola sobre las ramas con fase compensada. La suma plana conserva la magnitud pero gira la fase. Para comparar con la ruta original usa bypass.
- **V-Compressor.** Clean, VCA, FET, Optical, Vari-Mu y T90 admiten Lookahead de 0 a 20 ms y Hold hasta 500 ms. Classic conserva la respuesta anterior. En un bajo prueba Clean con HPF del detector a 30 Hz, Hold de 12 ms y Lookahead de 3 ms. Mantén Oír SC para comprobar el detector con la mezcla al 100 % y Makeup a cero. Cada una de las seis campanas se omite con ganancia cero.
- **Estéreo.** Enlace al 100 % aplica la misma reducción a ambos canales. Al 0 % cada canal usa su propia envolvente. Solo Mid y Solo Side procesan el componente elegido conservando el otro. Auto Gain sigue la energía con tope de +12 dB antes de Makeup. Verifica picos a la salida.
- **V-Glue Bus.** Prueba Circuito al 20 %, Drive a 6 dB y Asimetría a cero. Memoria ajusta cómo Auto release responde al material sostenido. Retorno rápido acelera la recuperación tras picos aislados. Compáralo con Circuito a cero.
- **Curva por banda.** En V-Multiband Dynamics abre Curva de transferencia y arrastra uno de los cinco puntos. Con Ratio a 1, Bajos niveles a 0 y Límite a 6 dB, prueba +2 dB a −48 dB y −2 dB a −12 dB. La corrección se suma a la dinámica de esa banda antes del límite. Directo suma a fase original con ganancias unitarias y pendientes suaves.
- **V-Transient · Pro.** Elige Global o de dos a seis bandas. Para caja prueba Attack y Sustain globales a cero, Δ ataque de +25 % en medios y Rearme a 35 ms. Mezcla RMS para reducir la sensibilidad a picos. Δ modifica los valores globales de cada banda. Classic conserva su motor de banda única.
- **Cambios estructurales.** Lookahead, modo de canales y cantidad de bandas se configuran fuera de las curvas de automatización. Al cambiar el número de bandas se conservan los ajustes por índice. Revisa las frecuencias resultantes antes de exportar.
- **Mid/Side Rack.** Añádelo al final de Device Chain. Mid y Side parten de (L + R) / 2 y (L − R) / 2. Añade efectos a cada rama, aísla con S y revisa en mono. Las ramas vuelven a mono antes de decodificar. El canal Side desaparece en la suma mono. Si mezclas señales filtradas en paralelo revisa la fase.
- **True Peak.** En Master el detector 4× enlaza ambos canales. Lookahead (1–10 ms) añade latencia, ajústalo antes de reproducir. Auto release adapta la recuperación a la reducción sostenida. El margen (0–2 dB) baja el objetivo respecto al techo. La exportación con limitador mide de nuevo y aplica seguridad si hace falta. Revisa el informe final. El clipper de respaldo no controla picos entre muestras.
- **Reference Matching.** En Reference Lab carga A y prepara A/B. Compara diez bandas de energía estéreo con sonoridad igualada. B − A positivo señala un exceso relativo en la mezcla. Elige tramos equivalentes, comprueba el oído y ajusta el EQ manualmente. La referencia no se imprime.
- **Phase Alignment.** Selecciona un ataque común a dos capas en Arrangement y abre Comparar dos capas en el efecto. Se analizan hasta cuatro segundos de pistas individuales sin retornos. Solo se ofrece insertar una corrección editable cuando hay correlación suficiente sin ambigüedad. Retarda la capa que llega antes, comprueba Ø y revisa en mono. All-pass rota la fase alrededor de una frecuencia sin corregir por sí solo un desfase temporal. El retardo elegido es intencional y queda fuera de la compensación automática.
- **Producción.** Abre el panel desde el menú, el editor de clips o Ctrl+K. Selecciona el clip en la barra superior. Escuchar previsualiza el clip de enfoque. Aplicar permite deshacer los cambios.
- **Groove Pool.** Extrae los ataques de hasta ocho compases de MIDI o audio consolidado. Ajusta tiempo, intensidad, duración MIDI y variación con semilla. Aplicar deja editable la plantilla en el clip. Fijar escribe las notas. El audio aporta tiempos e intensidad estimada.
- **Multiclip y Generar MIDI.** Selecciona varios clips en el arreglo. Desmarca los que quieras ver sin editar. Compara por inicio de clip o por posición real. Consolida los loops antes de modificar el contenido. Generar sustituye las notas del clip de enfoque. Prueba motivo, ritmo euclidiano, acordes o arpegio. Revisa registro, silencios y articulaciones antes de aplicar.
- **Tomas y comping.** Promueve un porcentaje de una toma de audio o de otro clip MIDI de igual longitud y compás. Guarda una toma MIDI antes de hacer cambios. La grabación MIDI en modo Reemplazo conserva las notas anteriores hasta 32 tomas. Las expresiones del clip de destino se mantienen.
- **Expresión y captura.** Selecciona una nota para dibujar una intensidad común de bend, presión y CC74 sobre un canal libre. En el Piano Roll puedes retocar cada control. Comprueba el rango de bend y las rutas del instrumento. Capture MIDI guarda las últimas notas y controles en memoria durante 15, 30, 60 o 120 segundos. Ctrl+Shift+C recupera en el arreglo. El panel también permite elegir una ranura vacía de Session.
- **Follow Actions.** En Session pulsa ↪ en el clip. Define dos acciones, probabilidad, vueltas y semilla. Saltar a escena afecta a la ranura de esa pista. Las órdenes manuales tienen prioridad.
- **Curvas de clip.** Edita volumen, panorama, filtro, envíos o un parámetro de insert compatible. Absoluta reemplaza, relativa suma desde el 50 % y multiplicar escala el valor de la pista. Desmarca Seguir longitud para repetir con un ciclo independiente.
- **Audio a MIDI y stems.** Melodía y drums locales analizan hasta 60 segundos. Para polifonía, voz, bajo o separación inicia tools/start-vigilio-engine.ps1 desde el repositorio y acepta la conexión local. El motor procesa hasta 120 segundos por clip. Ajusta la confianza y revisa notas adicionales, octavas y fugas entre stems. El original se silencia al separar. La transcripción se inserta en mute.
- **Resampling y Freeze.** La cadena ofrece Resampling / Freeze. Imprime la selección, loop o arreglo desde una pista, grupo, insert, premaster o master. La nueva pista se crea silenciada. En pistas individuales compatibles, congela hasta un insert, conserva los siguientes activos y abre Freeze para descongelar o convertir con Flatten. Revisa las colas y guarda una copia antes de convertir.
- **Matriz global.** Desde la cadena de dispositivos abre Matriz global para revisar las conexiones del panel Modulación en todas las pistas. Busca por nombre, pista, fuente o estado. Revisar localiza orígenes o destinos ausentes. Pulsa una fuente para abrir el editor de esa pista. Los extremos aquí son porcentajes del recorrido. En el editor se indican las unidades del parámetro. Activar y Pausar afectan a todos los resultados filtrados, incluidas otras páginas. Aplicar agrupa los cambios en una acción de deshacer. Los LFO internos de un sintetizador se editan dentro del instrumento.
- **Macro Variations.** Captura hasta 16 combinaciones de valores manuales por pista. Puedes renombrar, actualizar o quitar cada variación. Recuperar en el editor modifica el borrador. Pulsa Aplicar para escuchar o usa Recuperar directamente en la cadena. Mezclar con interpola entre dos variaciones. Fijar al recuperar excluye esa macro de la recuperación y de la mezcla. Los carriles de automatización conservan la prioridad.
- **Random.** Genera variaciones en Hz o sincronizadas al tempo. Elige distribución uniforme, hacia el centro o hacia los extremos. Suavidad a 0 % produce saltos y a 100 % enlaza cada punto con el siguiente. Repetir cada N define un patrón de 1 a 128 puntos. En 0 no hay un ciclo corto. La semilla permite volver a la misma posición del proyecto sin cambiar la secuencia. Prueba una variación pequeña sobre Cutoff a 1/8.
- **Mod Mixer.** Crea primero las fuentes de la pista, por ejemplo Random y Step Sequencer. Puedes dejarlas sin un destino directo. En Mod Mixer selecciona las entradas A y B, elige Producto y vincula la salida a Cutoff. Cuando un paso vale cero, el producto vale cero. Si quieres oír solo la combinación, evita vincular también las fuentes por separado al mismo control.
- **Operaciones.** Se procesan de A a D hasta cuatro señales. Cada una permite inversión (1 − x) y nivel. Se aplica también la profundidad de la fuente. Las entradas sin señal se omiten. Sin ninguna señal se conserva el valor base. La media divide la suma por el número de señales presentes. También hay suma, resta, producto, mínimo, máximo y diferencia absoluta. Desplazar suma un valor antes de limitar el resultado a 0–100 %. La profundidad final determina cuánto cambia el destino.
- **Rutas del mezclador.** Acepta LFO, Random, Shaper, Step Sequencer, macros y las tres fuentes de expresión o notas MIDI. Los seguidores de audio tienen su propia ruta. Los mezcladores se vinculan a parámetros físicos compatibles, sin realimentación entre mezcladores ni retorno a macros. La gráfica muestra el arreglo antes de la profundidad de salida.
- **V-Sampler · Sonido.** Importa dos tomas con la misma raíz, teclas y articulación. Asigna velocidades 1–64 y 65–127. Prueba 60, 64, 65 y 69 con Cruce WAV a 0 y luego a 8. El cruce de potencia constante usa hasta dos muestras y se acorta en capas estrechas. Comprueba el nivel en mono si ambas tomas se parecen mucho. Los huecos de velocidad, las zonas Bounce y los bancos de inicio quedan fuera del cruce.
- **Drum Rack.** En el pad de Snare elige RR por capa si hay varias tomas suaves y fuertes. Alterna velocidades 45 y 110 para comprobar que cada grupo cambia de toma. RR global conserva el contador compartido. Prueba Mono para cortes, Poly 2 para golpes cortos y Poly 8 o 16 para platos con colas largas. Poly 4 sigue siendo el valor inicial. Más voces simultáneas consumen más recursos.
- **V-Piano.** En Espacio, Registro equilibra los extremos alrededor de Do4. Con +3 dB, Do2 baja 3 dB y Do6 sube 3 dB. En Muestras, Cruce WAV suaviza el cambio entre capas importadas. Las muestras de salida se mantienen independientes y C5 Stereo conserva su propio cruce.
- **V-Latin Bass.** Activa Cuerpo de cuerda en Finger o Pick para separar el ruido del ataque de los armónicos sostenidos. Viene activo en las pistas nuevas. En Pick compara Pick Atk al 20 % y al 80 % a la misma velocidad. Prueba el Si0 de la quinta cuerda con Afinación precisa y Sub · Nivel al 0 %. Vuelve a subirlo y alterna velocidades 45 y 115. Vel → Sub al 0 % mantiene la base estable y al 100 % hace que siga la interpretación. Slide actúa solo en notas con esa técnica. En Auto usa 72 ms para cuerda y 68 ms para Synth. Las pistas antiguas sin ajuste de precisión conservan su modelo de cuerda.
- **Raíz en Vigilio Synth.** En SPECTRAL activa el audio del oscilador y carga una nota aislada. Abre Parciales, sitúa Inicio en el tramo estable y pulsa Detectar raíz. Un La a 445 Hz debe rondar MIDI 69 y +20 ct. Confirma la octava antes de Aplicar raíz HQ. El ajuste en cents corrige el análisis. Para preservar la imagen estéreo selecciona HQ · estéreo con fase y Conservar fase L/R. Revisa en mono. El detector entre 32 y 1400 Hz puede confundir armónicos y acordes.
- **Resíntesis local.** En Producción → Stems selecciona un clip de hasta 30 s y elige Resíntesis. Obtendrás armónicos, ruido y ataques como audio estéreo alineado a 48 kHz. Para un bajo de nota fija activa Desglosar bajo. En La1 prueba 55 Hz y ajusta el segundo centro a una resonancia que hayas medido. Automatiza la resonancia y satura solo los armónicos. Compara a igual ganancia antes de procesar. La suma corresponde a la señal del clip antes de los efectos de pista. Comprueba volumen, envíos y buses al sustituir el original. Una resonancia aislada por frecuencia puede contener varios sonidos.
- **V-Sampler.** Tramo WAV lee solo el intervalo del archivo elegido en PCM estándar. El tramo permanece en RAM. HQ · ataques mantiene una referencia de fase común en estéreo. HQ · formantes aproxima la envolvente espectral al transponer. Prueba un chop de 0,5 s a +5 st con Duración 100 %. Para procesar en HQ limita la entrada y la salida a 6 s y usa un factor combinado de ¼ a 4. El motor vuelve a Classic fuera de rango. Para medir el coste prueba una segunda reproducción con caché.
- **Drum Rack.** Ordena seis golpes de suave a fuerte, selecciona dos tomas por nivel y pulsa Distribuir 1–127. Barajar por capa recorre las tomas de cada nivel sin repetir la frontera. Usa ida y vuelta para un redoble regular. Un hat cerrado en el mismo grupo del abierto puede cortarlo en 35 ms. Aplicar al grupo copia alternancia, polifonía y duración de cierre, sin sustituir sonidos ni niveles.
- **Vientos y guitarra.** Con detalle acústico prueba Columna de aire y compara un ataque suave con uno acentuado sobre la misma nota. En V-Guitar Pro activa interpretación avanzada y Cuerda viva. Prueba hammer-on y pull-off en la misma cuerda y verifica los avisos de digitación. Para tomas propias usa Muestras y nombres como Emily_E2_v1_rr1.flac, con intensidades v1 a v4 y alternancias rr1 a rr3.
- **Mezcla.** EQ Eight muestra la fase de la curva base en la banda seleccionada y el desplazamiento dinámico con el seguidor activo. Para V-Glue Bus compara una ventana RMS de 8 y 30 ms y añade Calidez con moderación. En V-Multiband Dynamics, Suma directa conserva la fase con ganancias unitarias y cruces suaves. Conserva LR 24 para aislar bandas con más pendiente. En Saturator combina Peso con A/B para estimar la compensación y comprueba el nivel real después. En Cámara · Cinta ajusta el tiempo de eco durante una cola para escuchar la transición.
- **Reference Lab por tiempo y banda.** Compara la misma frase en A y B. Elige una celda del mapa para revisar el momento y la banda. Para buscar enmascaramiento elige dos pistas del proyecto que suenen juntas, por ejemplo bajo y bombo. Se analizan sus señales sin retornos y a su nivel de mezcla. La coincidencia espectral es una pista para la escucha, también puede ser intencional. Comprueba el resultado en contexto antes de recortar.
- **Reference Lab.** El gráfico de Δ RMS permite elegir una ventana y comparar B respecto a A. Alinea la misma frase de 0,5 a 120 s, prepara A/B y escucha el tramo completo. Pulsa la banda de 60–120 Hz para comparar el bajo y vuelve a pulsarla para oír todo el espectro. Comparar tramo mantiene la ganancia de la frase. La cresta mide pico respecto al RMS y la correlación L/R ayuda a anticipar cancelaciones en mono. Ambas medidas usan el tramo a banda completa. La alineación analiza la sección con energía común, incluso después de un silencio. Si el resultado es ambiguo se conserva la posición. Revisa la polaridad antes de interpretar Δ.
- **V-Brass y V-Woodwinds.** Abre Gestos. Prueba dos notas legato en el mismo canal con Enlace en 30 ms y Crecimiento en +25 %. Ajusta Soplo inicial para el ataque y Entrada vib. para desarrollar el vibrato después del retardo. Mientras sostienes la tecla puedes cambiar Crecimiento y la entrada del vibrato. Caída regula Fall y Doit al soltarla. Enlace y Soplo inicial actúan en el ataque siguiente. Usa canales separados para voces independientes y mantén el orden de las voces de cada acorde.
- **Semilla de reproducción y exportación.** Junto a Reference Lab, prueba 73 y guarda el proyecto. Estabiliza las fuentes aleatorias de Vigilio Synth en Arrangement y Session y el dither de los WAV enteros de máster, stems, pads y clips editados. En los clips MIDI, una semilla fija conserva el orden de las tomas de Drum Rack, V-Sampler y V-Piano y la variación de la cuerda de V-Latin Bass. Prueba tres golpes seguidos, toca el pad y vuelve a reproducir desde el segundo golpe. Las tomas se siguen alternando dentro del clip. Se respetan las semillas explícitas. Cero conserva el comportamiento anterior. Repite el mismo rango, frecuencia y ajustes. El cuadro de exportación puede reutilizar el PCM mientras quepa en caché y no edites el proyecto. Comprueba renders independientes con Null Test. Pueden quedar diferencias numéricas y las pistas congeladas conservan el audio previo.
- **Arco vivo** (`bowMotion`) usa Arco avanzado y Detalle acústico. Mantén Mi4 cuatro segundos y liga Fa4, después Si4. Escucha el cambio de dirección y el tiempo de enlace según el salto. Natural permite variación de afinación y vibrato. En pizzicato, col legno, armónicos y violín eléctrico no se aplica el modelo de fricción.
- **Divisi** reparte una sección entre las notas de un mismo clip y canal. Con seis violinistas y un acorde de tres notas simultáneas se asignan dos por nota. Con más notas que plazas se preservan todas compartiendo plazas. Desactívalo para doblar cada nota con la sección entera.
- **Grabaciones** se importan en Interpretación para el instrumento y articulación seleccionados. Usa por ejemplo C4_v1_rr1.wav y C4_v1_rr2.wav, o FLAC. C4 es MIDI 60. Las capas v1, v2 se ordenan por intensidad y rr por toma. Hasta 256 zonas por pista. La primera carga con mezcla a cero activa un 35 % de grabación. Ajusta `takeMix` antes del siguiente ataque. El sonido nativo vuelve al agotarse la toma y cubre las notas a más de cuatro semitonos de la raíz. Guarda en .vdawpack para incluir el audio.
- **Arco avanzado.** En V-Orchestral Strings activa Arco avanzado y prueba Cámara o Rock sobre la misma frase. Elige un modelo de sección para ajustar Intérpretes e independencia en Ensemble. Cero conserva el tamaño del modelo. En un solista usa legato y ajusta el enlace entre notas contiguas.
- **V-Guitar Pro.** En Técnica activa Interpretación avanzada. Ajusta dureza y ángulo de púa, prueba el freno con palm mute y compara un bend con una nota sostenida. El armónico crece en notas eléctricas largas. Los proyectos anteriores conservan el modo clásico hasta que lo actives.
- **Un Piano Roll, dos interpretaciones.** En Instrument Rack deja la primera ruta neutra y prueba Doble suave en la segunda. El retraso se mide en porcentaje de una semicorchea. Con Solo notas evitas enviar la expresión del clip a esa capa. La duración afecta a las notas programadas. En directo suelta la tecla para terminar.
- **Inspector musical · MIDI.** Abre Inspector MIDI en Device Chain o analiza todo el arreglo desde el menú. Detén la reproducción para comparar hasta cuatro segundos por escucha. Revisa la digitación, los solapes y las coincidencias entre capas. Unificar en rack se ofrece solo para parejas compatibles. Mantiene ambos instrumentos y guarda las diferencias de duración e intensidad respecto al patrón común. Ctrl+Z deshace la operación. El inspector analiza las notas escritas antes de efectos MIDI y omite clips en loop, con recorte o con groove.
- **Instrument Rack.** En Device Chain abre Instrument Rack, junto a Modulación. Desde una pista de piano, crea V-Orchestral Strings o vincula una pista existente. Usa Capas para oírlas juntas o Dividir por fuerza para tocar piano con velocity 1–80 y cuerdas con 81–127. El corte en MIDI 60 (C3 o C4 según tus preferencias) envía 0–59 a la primera ruta y 60–127 a la segunda. Prueba MIDI indica el destino de una nota a la entrada del rack. Pulsa Aplicar y toca el teclado o reproduce el clip.
- **Mezcla de capas.** Hay hasta ocho destinos distintos por rack, contando el propio instrumento. Cada pista conserva mezclador, efectos, automatización y clips. Los controles Solo y Silenciar dentro del rack afectan únicamente al envío de notas. Al retirar el rack se conservan las pistas. Por defecto cada capa aplica sus MIDI FX y toca su instrumento. En una pista MIDI vacía se propone un Synth nuevo al aplicar. Puedes elegir otra pista antes de guardar.
- **Capas anidadas.** Marca Seguir el Instrument Rack del destino para continuar por sus rutas. Por ejemplo, un piano puede disparar un rack de cuerdas que reparte graves y agudos entre cello y violín. Cada nivel aplica sus MIDI FX y después su zona de teclado, velocity y selector. Para oír también el instrumento intermedio incluye su propia pista entre los destinos. Se admiten cuatro niveles de envío y hasta 32 conexiones por origen. Las rutas circulares se rechazan al aplicar.
- **Teclado MIDI.** Elige la entrada en el DAW y abre el rack de la pista seleccionada. Toca suave y fuerte para revisar puerto, canal, nota, velocity y pedal. La prueba visual usa el borrador a la entrada del rack. El sonido sigue los ajustes aplicados. En V-Piano también se reciben sustain (CC64), sostenuto (CC66) y soft (CC67) en las capas. Al soltar un pedal, el mensaje llega a los pianos que lo recibieron aunque hayas seleccionado otra pista.
- **Freeze de capas.** En Arrangement, pulsa Congelar sobre la pista Synth o instrumento nativo que recibe las notas. Se genera una toma continua a 48 kHz antes del mezclador, con hasta 180 segundos incluida la cola. Congela cada instrumento por separado. Las demás pistas siguen recibiendo MIDI. Si cambia el material de origen se vuelve al MIDI. Descongela y vuelve a congelar para actualizar la toma. El pedal de piano se conserva entre clips del arreglo. Session conserva el MIDI. Las pistas MIDI vacías y Drum Rack quedan fuera de este tipo de Freeze.
- **MIDI Effect Rack.** Los MIDI FX en serie procesan primero la entrada. Después pasan las notas por hasta ocho rutas paralelas antes del Instrument Rack. Cada ruta admite zona de teclado y velocity, transposición, fuerza de salida, escala, acorde y arpegio. Prueba una ruta directa y otra a +12 con arpegio ascendente de 1/8. Sin escala, la tríada del rack es mayor. Se omiten las notas del acorde que superan MIDI 127. Al arpegiar en varias octavas, cada altura aparece una vez en la subida. Activa Unir ataques coincidentes para conservar la mayor velocity y duración si dos rutas disparan la misma nota a la vez. Volcar MIDI escribe las notas en el clip y desactiva el procesamiento MIDI de la pista. Exportar MIDI con efectos incluye las capas. La exportación sin procesar conserva la interpretación original.
- **Cuatro efectos por ruta.** En MIDI Effect Rack, elige una ruta, abre la pestaña del efecto, marca Activar y pulsa Aplicar. El punto verde indica que está activo. Restablecer efecto afecta solo a esa pestaña. La prueba dibuja la salida de las rutas para una negra, con el brillo según la intensidad. Escuchar prueba envía esas notas al instrumento y sus capas sin modificar el clip. La prueba omite los MIDI FX en serie de la pista de origen. El teclado sigue usando la última configuración aplicada.
- **Velocity y Random.** Tras el filtro de entrada, la transposición y el ajuste porcentual, Velocity transforma la intensidad mediante una curva entre dos valores de 1 a 127. Prueba ambas salidas a 90 para nivelar golpes. Random cambia la altura antes de Escala, Acorde y Arpegio. Con paso de 12 y dos intervalos puede mover una o dos octavas en la dirección elegida. La semilla repite el resultado para la misma nota y posición del clip. Al tocar en directo varía con cada pulsación. En Drum Rack cambiar la altura puede disparar otro pad.
- **Note Length y Note Echo.** Tras el arpegio, Note Length aplica un porcentaje a la duración original o a una división del tempo. En directo usa una negra como referencia relativa para la tecla sostenida. Note Echo añade hasta ocho ataques con transposición y fuerza acumulativas. Con 1/8 y 50 % de fuerza, una nota de intensidad 100 genera ecos a 50, 25 y 13. Gate regula cuánto dura cada eco respecto al intervalo. T indica tresillo y el punto indica puntillo. Solo ecos omite el ataque inicial. Si el eco repite la altura, la nota inicial termina como máximo al primer eco. La transposición de los ecos es cromática, posterior a la escala.
- **Límites y directo.** Los ecos terminan al borde del clip. Alarga el clip para oír la cola. En el teclado, los efectos de duración y los ecos de la tecla directa pueden seguir tras soltarla. El arpegio depende de mantenerla pulsada. Pánico cancela las notas pendientes. Con Note Length o Note Echo activos se limita la expansión a 65 536 eventos por rack y clip, o 4096 por ventana de entrada en vivo. En patrones densos reduce las repeticiones o divide el clip.
- **Selectores.** En cada rack usa Aplicar + carril o busca Selector en Modulación. El selector de 0 a 127 elige las zonas de las rutas en cada ataque. El fundido reduce la velocity fuera de la zona. En el arreglo se leen el carril, las macros, el LFO y el Shaper. En directo con el transporte en marcha y la lectura activa, cada ataque consulta el selector en su posición musical. Con el transporte detenido o la lectura desactivada se usa el valor guardado. El arpegio manual mantiene el tempo al pulsar la tecla. Las notas sostenidas se liberan en su destino original aunque cambies de capa. Revisa el nivel de salida cuando varias capas coincidan.
- **Parallel FX Rack.** Puedes crear hasta 8 cadenas con 8 efectos compatibles en serie por cadena. Abre Parámetros para ajustar el efecto, usa las flechas para cambiar el orden y ON para comparar. Copiar añade una rama silenciada con identificadores nuevos. Para fundir dos cadenas activa Chain Selector. Prueba De 0 a 32 en la primera y De 96 a 127 en la segunda, con Fade 64 en ambas. Automatiza el selector de 0 a 127. Vigila el nivel cuando se sumen varias ramas.
- **Alcance.** Por nota y Por golpe se evalúan al ataque de los eventos del arreglo. Las rutas continuas actúan sobre el procesador habilitado, según el modo, la banda y el modelo. La columna Modulable de las tablas describe la matriz de Vigilio Synth. Para el LFO universal usa los destinos de la pista, incluidos los de cada banda del EQ. Escucha el proyecto en Read. Off suspende la lectura en reproducción. La exportación conserva la automatización del proyecto.
- **Automatización.** describeTrackAutomation(indice) expone destinos conectados al DSP. Guarda v entre 0 y 1 en los puntos y consulta el rango físico y la escala en el registro. Usa el ID estable del efecto. Prueba el valor al iniciar en mitad de un carril.
- **V-Amp.** Usa Salida para igualar el volumen de comparación. **DSP alineado** activa bypass directo de Wah, Fuzz 4× y mezcla compensada de Phaser.

## Grupos y subgrupos en Arrangement, Session y Mixer

### Crea una estructura que sirva a la música

- Antes de escribir el JSON, define qué pistas necesitan compartir volumen, efectos, edición o exportación. Usa solo los grupos que aporten control. Un tema corto puede resolverse con Batería, Bajos y Música. Un arreglo grande puede tener voces, ambiente, transiciones y pistas impresas.
- Para DnB, un mapa ampliable es **DRUMS** (Drum Core con kick, caja principal y capas, Breaks con Amen y ghost notes, y Tops con hats, ride y percusión), **BASS** (Sub Clean, Reese, Growl y Bass Resample), **MUSIC / HARMONY** (acordes, pads, arpegio), **LEADS / HOOKS**, **VOCALS**, **ATMOS / TEXTURES**, **FX / TRANSITIONS** y **RESAMPLING / PRINT**. Agrupa por función y usa instrumentos de Vigilio para las partes que se deban editar.
- Para chicha o cumbia, un mapa inicial puede ser **Percusión** (güiro, timbal, congas), **Bajo**, **Guitarras** (punteo, rasgueo y dobles), **Teclas**, **Voces** y **FX**. Mantén separados los elementos que necesiten automatización, envíos o tratamiento distinto. Pasa una pista a audio cuando tenga sentido guardar una toma o fijar un procesamiento.

### Entrega compatible con la versión instalada

- Desde **v45** puedes usar buses anidados. Envía kick y caja a DRUMS, Reese y sub a BASS, DRUMS y BASS a MUSIC y MUSIC al Master. El ruteo circular se rechaza. Crea un canal con `kind: "bus"` e `id` único y asigna `busId` a cada pista miembro. Conserva el `kind`, el instrumento y los clips de cada pista. Usa `busId: null` para una salida a Master. Guarda `busFolded` como estado de plegado del bus en Arrangement.
- Fija el orden final de `tracks` antes de escribir `clips[].track`, que usa el índice de pista desde cero. Escribe los slots de `scenes[].slotClips` con el ID de la pista y el ID de su clip. Si reorganizas listados, actualiza también los índices de fuentes de sidechain y verifica sus IDs, los slots y las automatizaciones al reabrir.
- Arrangement pliega miembros directos. Session conserva el ruteo de audio y muestra las pistas en columnas; para dispararlas juntas, usa una escena con los slots correspondientes. Guarda clips de audio y notas en las pistas miembro. El bus actual es un canal de mezcla.
- El Mixer permite conectar un bus a otro. Trátalo como ruteo avanzado que requiere revisión. Para imprimir un proyecto compatible, evita buses encadenados si se necesita Solo jerárquico, plegado recursivo o lanzamiento por grupo. En la versión actual, Solo en el bus padre puede dejar fuera a los nietos. Si el encargo pide **Drum Core, Breaks y Tops**, créalos como tres buses independientes o mantén **DRUMS** como un único bus y usa nombres de pista que identifiquen cada sección.

### Conserva el balance, el groove y la capacidad de exportar

- Ajusta primero los canales individuales. Usa el fader del bus para el balance general y automatízalo solo cuando todo el grupo necesite el mismo movimiento. Define puestos claros para kick y sub; revisa mono, fase y margen de picos al sumar capas. Usa el kick como fuente de sidechain si quieres que el sub responda a cada golpe del bombo.
- Usa procesamiento de bus con un objetivo que puedas escuchar. Por ejemplo, comprime ligeramente Drum Core para unir las capas de caja y conserva los ataques. Si el break debe tener carácter propio, dale una cadena independiente. Iguala el nivel al comparar antes y después, y decide si un envío al retorno es compartido o específico de una pista.
- Crea escenas con nombres del arreglo, como **Intro**, **Build**, **Drop A**, **Break** y **Drop B**. Verifica entradas y paradas al cambiar de escena y revisa el paso a Arrangement. Comprueba qué contiene cada bus antes de exportar. Para stems, fija origen, rango, frecuencia de muestreo, colas y tratamiento de retornos comunes. Una pista impresa debe reproducirse como alternativa a su fuente para evitar duplicarla.

- **Comprueba los WAV agrupados.** Un stem de pista queda antes del bus padre. Activa la opción de incluir buses para imprimir sus descendientes con procesamiento compartido. Si sumas stems, representa el mismo material una sola vez.

### Ejemplo JSON importable · bus de instrumentos en chicha

Guarda este ejemplo como `chicha-bus-prueba.vdaw.json`. Las pistas de guitarra y bajo van al bus `banda`; ambos clips aparecen en la escena Tumbao. El ejemplo usa instrumentos nativos y el Pool puede quedar vacío. Amplíalo sobre un proyecto exportado real para agregar dispositivos, instrumentos o medios.

```json
{
  "format": "vigilio-vdaw-2", "version": 2, "name": "Chicha · prueba de grupos",
  "bpm": 100, "tsNum": 4, "tsDen": 4, "bars": 2, "loopOn": false,
  "loopStart": 0, "loopEnd": 2, "snap": 0.25, "zoom": 72, "trackH": 64,
  "tracks": [
    {"id":"banda","kind":"bus","name":"01 · BANDA","color":"#219FB8","vol":0.78,"pan":0,"busId":null,"busFolded":false,"devices":[]},
    {"id":"guitarra","kind":"vinst","pluginId":"vguitar","name":"Punteo","color":"#24A775","vol":0.38,"pan":0,"busId":"banda","devices":[]},
    {"id":"bajo","kind":"vinst","pluginId":"vbass","name":"Bajo con púa","color":"#338CC7","vol":0.42,"pan":0,"busId":"banda","pluginParams":{"model":"pick"},"devices":[]}
  ],
  "clips": [
    {"id":"punteo-a","track":1,"kind":"midi","name":"Punteo A","start":0,"len":2,"notes":[{"p":69,"s":0,"d":2,"v":95},{"p":72,"s":5,"d":2,"v":82},{"p":76,"s":10,"d":2,"v":92},{"p":72,"s":18,"d":2,"v":84},{"p":69,"s":25,"d":3,"v":90}]},
    {"id":"bajo-a","track":2,"kind":"midi","name":"Tumbao A","start":0,"len":2,"notes":[{"p":45,"s":0,"d":3,"v":101},{"p":52,"s":6,"d":2,"v":91},{"p":43,"s":12,"d":3,"v":85},{"p":45,"s":16,"d":3,"v":100},{"p":52,"s":22,"d":2,"v":89},{"p":40,"s":28,"d":3,"v":92}]}
  ],
  "scenes": [{"name":"Tumbao","slotClips":{"guitarra":"punteo-a","bajo":"bajo-a"}}],
  "locators": [{"bar":0,"name":"Tumbao"}],
  "serumStates": {}, "drumRacks": {}, "assetsPacked": {}
}
```

### Ejemplo JSON completo · DnB editable con buses a 174 BPM

Guarda el bloque como `Vigilio_DnB_Grupos_Editable.vdaw.json` y ábrelo desde Archivo. Tiene 12 compases, tres escenas y tres buses de un nivel. Los patrones de ambos drops llevan kicks, caja principal, ghost snares, ghost hi-hats y una respuesta diferente del Reese en Drop B. Incluye una pista PRINT lista para resampling o para importar un vocal chop. La pista vacía se puede usar después de importar o grabar material.

| Personalización | Campos del proyecto |
|---|---|
| Tempo, compás, loop, zoom y altura del arreglo | `bpm`, `tsNum`, `tsDen`, `tempoMap`, `loopOn`, `loopStart`, `loopEnd`, `snap`, `zoom`, `trackH` |
| Instrumento, color, grupo y mezcla por pista | `tracks[].kind`, `pluginId` y `pluginParams` cuando corresponda, `color`, `busId`, `busFolded`, `vol`, `pan`, `mute`, `solo`, `sendA`, `sendB` |
| Dispositivos, automatización y sidechain | `tracks[].devices`, `automation`, `autoLanes`, `scSourceId`, `scSource`, `scDepth`. En proyectos nuevos usa el ID real de la pista disparadora y conserva su índice para compatibilidad. En el ejemplo anterior `scSource: 1` apunta a la segunda pista. |
| Notas, duración, groove y forma del tema | `clips`, `notes` con `p`, `s`, `d`, `v`, `loopClip`, `loopLen`, `locators`, `scenes[].slotClips`. Ajusta posiciones fraccionales de las notas para cambiar el groove. |
| Sonido de los instrumentos y master | `serumStates` con `patch`, `routes` y `fxChain`, `drumRacks` con pads y notas asignadas, `master` con los retornos y la configuración final |
| Audios y tomas | Para añadirlos, importa archivos a la pista PRINT o a una pista de audio nueva. Vigilio crea el clip y su `assetId`. Guarda los bytes en `assetsPacked` al guardar como JSON o exporta `.vdawpack` para compartir las fuentes. |

Ajusta estos valores desde los controles del DAW o en una copia del JSON. Conserva los IDs que enlazan pistas, clips, escenas y dispositivos. Para incorporar instrumentos nuevos, toma el `pluginId`, el preset y el estado de un proyecto guardado por tu versión de Vigilio.

```json
{
  "format": "vigilio-vdaw-2",
  "version": 2,
  "name": "Vigilio · DnB por grupos",
  "bpm": 174,
  "tsNum": 4,
  "tsDen": 4,
  "bars": 12,
  "loopOn": false,
  "loopStart": 4,
  "loopEnd": 8,
  "snap": 0.25,
  "zoom": 72,
  "trackH": 64,
  "tempoMap": [
    {
      "bar": 0,
      "bpm": 174,
      "tsNum": 4,
      "tsDen": 4
    }
  ],
  "master": {
    "gainDb": -2,
    "width": 100,
    "bassMono": true,
    "bassHz": 115,
    "mono": false,
    "satMode": "soft",
    "satDrive": 0,
    "ceilDb": -1,
    "revMix": 0.12,
    "dlMix": 0.1,
    "revOut": "master",
    "dlOut": "master"
  },
  "locators": [
    {
      "bar": 0,
      "name": "Intro"
    },
    {
      "bar": 4,
      "name": "Drop A"
    },
    {
      "bar": 8,
      "name": "Drop B"
    }
  ],
  "assetsPacked": {},
  "tracks": [
    {"id":"drums","name":"01 · DRUMS BUS","color":"#F5A245","kind":"bus","busId":null,"busFolded":false,"vol":0.82,"pan":0,"mute":false,"solo":false,"sendA":0,"sendB":0,"devices":[{"id":"drums-glue","type":"comp","on":true,"folded":false,"params":{"threshold":-16,"ratio":2,"attack":18,"release":120,"makeup":0,"mix":70,"knee":6,"scTrack":-1,"scHpf":90}}],"automation":{}},
    {"id":"kick","name":"Kick Punch","kind":"drum","color":"#F5A245","vol":0.56,"pan":0,"mute":false,"solo":false,"arm":false,"busId":"drums","sendA":0,"sendB":0,"cutoff":18000,"eqLow":1,"eqMid":0,"eqHigh":1.5,"scSource":null,"scDepth":0,"autoOpen":false,"automation":{},"devices":[],"instFolded":false},
    {"id":"break","name":"Snare, Ghosts & Tops","kind":"drum","color":"#F5A245","vol":0.47,"pan":0,"mute":false,"solo":false,"arm":false,"busId":"drums","sendA":0.06,"sendB":0,"cutoff":18000,"eqLow":1,"eqMid":0,"eqHigh":1.5,"scSource":null,"scDepth":0,"autoOpen":false,"automation":{},"devices":[{"id":"eq-2-0","type":"eq8","on":true,"folded":false,"params":{"mode":"stereo","audition":false,"autoGain":false,"sel":0,"bands":[{"on":true,"t":"highpass","f":30,"g":0,"q":0.71,"tg":"M"},{"on":true,"t":"lowshelf","f":95,"g":0,"q":0.71,"tg":"M"},{"on":true,"t":"peaking","f":240,"g":0,"q":1.2,"tg":"M"},{"on":true,"t":"peaking","f":650,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"peaking","f":1800,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"peaking","f":4800,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"highshelf","f":9500,"g":0,"q":0.71,"tg":"S"},{"on":false,"t":"lowpass","f":18000,"g":0,"q":0.71,"tg":"M"}]}}],"instFolded":false},
    {"id":"bass","name":"02 · BASS BUS","color":"#A787F4","kind":"bus","busId":null,"busFolded":false,"vol":0.86,"pan":0,"mute":false,"solo":false,"sendA":0,"sendB":0,"devices":[],"automation":{}},
    {"id":"reese","name":"Reese · Serum","kind":"serum","color":"#A787F4","vol":0.42,"pan":0,"mute":false,"solo":false,"arm":false,"busId":"bass","sendA":0,"sendB":0,"cutoff":14000,"eqLow":0,"eqMid":1,"eqHigh":0,"scSource":1,"scDepth":0.24,"autoOpen":false,"automation":{"cutoff":[{"bar":4,"v":0.6},{"bar":8,"v":1},{"bar":11,"v":0.7}]},"devices":[{"id":"eq-4-0","type":"eq8","on":true,"folded":false,"params":{"mode":"stereo","audition":false,"autoGain":false,"sel":0,"bands":[{"on":true,"t":"highpass","f":30,"g":0,"q":0.71,"tg":"M"},{"on":true,"t":"lowshelf","f":95,"g":0,"q":0.71,"tg":"M"},{"on":true,"t":"peaking","f":240,"g":0,"q":1.2,"tg":"M"},{"on":true,"t":"peaking","f":650,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"peaking","f":1800,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"peaking","f":4800,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"highshelf","f":9500,"g":0,"q":0.71,"tg":"S"},{"on":false,"t":"lowpass","f":18000,"g":0,"q":0.71,"tg":"M"}]}}],"instFolded":false,"autoLanes":["cutoff"]},
    {"id":"music","name":"03 · MUSIC / HOOK","color":"#37C6D6","kind":"bus","busId":null,"busFolded":false,"vol":0.8,"pan":0,"mute":false,"solo":false,"sendA":0,"sendB":0,"devices":[],"automation":{}},
    {"id":"hook","name":"Saw Hook · Serum","kind":"serum","color":"#37C6D6","vol":0.32,"pan":0.08,"mute":false,"solo":false,"arm":false,"busId":"music","sendA":0.16,"sendB":0.08,"cutoff":16000,"eqLow":-2,"eqMid":0,"eqHigh":1.5,"scSource":null,"scDepth":0,"autoOpen":false,"automation":{"vol":[{"bar":0,"v":0.25},{"bar":4,"v":0.34},{"bar":8,"v":0.25},{"bar":9,"v":0.36}],"sendA":[{"bar":0,"v":0.24},{"bar":4,"v":0.1},{"bar":11,"v":0.26}]},"devices":[{"id":"eq-6-0","type":"eq8","on":true,"folded":false,"params":{"mode":"stereo","audition":false,"autoGain":false,"sel":0,"bands":[{"on":true,"t":"highpass","f":30,"g":0,"q":0.71,"tg":"M"},{"on":true,"t":"lowshelf","f":95,"g":0,"q":0.71,"tg":"M"},{"on":true,"t":"peaking","f":240,"g":0,"q":1.2,"tg":"M"},{"on":true,"t":"peaking","f":650,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"peaking","f":1800,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"peaking","f":4800,"g":0,"q":1.2,"tg":"M"},{"on":false,"t":"highshelf","f":9500,"g":0,"q":0.71,"tg":"S"},{"on":false,"t":"lowpass","f":18000,"g":0,"q":0.71,"tg":"M"}]}}],"instFolded":false,"autoLanes":["vol","sendA"]},
    {"id":"print","name":"PRINT · importa o resamplea aquí","kind":"audio","color":"#7B9ABC","vol":0.75,"pan":0,"mute":false,"solo":false,"arm":false,"busId":null,"sendA":0,"sendB":0,"cutoff":18000,"eqLow":0,"eqMid":0,"eqHigh":0,"scSource":null,"scDepth":0,"autoOpen":false,"automation":{},"devices":[],"instFolded":false}
  ],
  "clips": [
    {"id":"c-break-0","name":"Hats de entrada","track":2,"kind":"midi","start":0,"len":4,"loopClip":true,"loopLen":1,"notes":[{"p":42,"s":0,"d":0.5,"v":81},{"p":42,"s":2.1,"d":0.45,"v":59},{"p":42,"s":6,"d":0.5,"v":76},{"p":42,"s":9.7,"d":0.4,"v":49},{"p":46,"s":14,"d":0.65,"v":65}]},
    {"id":"c-hook-0","name":"Presenta el hook","track":6,"kind":"midi","start":0,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":65,"s":0,"d":1.5,"v":94},{"p":68,"s":3,"d":1.3,"v":89},{"p":72,"s":6,"d":2.5,"v":98},{"p":70,"s":11,"d":1.5,"v":83},{"p":65,"s":16,"d":1.8,"v":88},{"p":68,"s":19,"d":1.65,"v":90},{"p":75,"s":22,"d":3,"v":102},{"p":72,"s":28,"d":2,"v":88}]},
    {"id":"c-kick-4","name":"Kick A","track":1,"kind":"midi","start":4,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":36,"s":0,"d":1,"v":117},{"p":36,"s":10,"d":1,"v":109},{"p":36,"s":16,"d":1,"v":116},{"p":36,"s":27,"d":1,"v":107}]},
    {"id":"c-break-4","name":"Backbeat y ghosts A","track":2,"kind":"midi","start":4,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":38,"s":4,"d":1,"v":112},{"p":38,"s":12,"d":1,"v":114},{"p":38,"s":20,"d":1,"v":114},{"p":38,"s":28,"d":1,"v":119},{"p":38,"s":14.35,"d":0.35,"v":51},{"p":38,"s":26.7,"d":0.35,"v":47},{"p":42,"s":0,"d":0.5,"v":81},{"p":42,"s":2.1,"d":0.45,"v":59},{"p":42,"s":6,"d":0.5,"v":76},{"p":42,"s":9.7,"d":0.4,"v":49},{"p":46,"s":14,"d":0.65,"v":65},{"p":42,"s":16,"d":0.5,"v":83},{"p":42,"s":18.12,"d":0.45,"v":61},{"p":42,"s":22,"d":0.5,"v":77},{"p":42,"s":25.8,"d":0.4,"v":49},{"p":46,"s":30,"d":0.65,"v":68}]},
    {"id":"c-reese-4","name":"Respuesta Reese A","track":4,"kind":"midi","start":4,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":41,"s":0.55,"d":5,"v":107},{"p":41,"s":8.25,"d":4,"v":101},{"p":44,"s":16.65,"d":4.8,"v":107},{"p":43,"s":23.5,"d":4,"v":92},{"p":39,"s":29,"d":2,"v":101}]},
    {"id":"c-hook-4","name":"Hook A","track":6,"kind":"midi","start":4,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":65,"s":0,"d":1.5,"v":94},{"p":68,"s":3,"d":1.3,"v":89},{"p":72,"s":6,"d":2.5,"v":98},{"p":70,"s":11,"d":1.5,"v":83},{"p":65,"s":16,"d":1.8,"v":88},{"p":68,"s":19,"d":1.65,"v":90},{"p":75,"s":22,"d":3,"v":102},{"p":72,"s":28,"d":2,"v":88}]},
    {"id":"c-kick-8","name":"Kick B","track":1,"kind":"midi","start":8,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":36,"s":0,"d":1,"v":119},{"p":36,"s":9,"d":1,"v":103},{"p":36,"s":16,"d":1,"v":116},{"p":36,"s":24,"d":1,"v":111},{"p":36,"s":29,"d":1,"v":96}]},
    {"id":"c-break-8","name":"Backbeat y ghosts B","track":2,"kind":"midi","start":8,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":38,"s":4,"d":1,"v":112},{"p":38,"s":12,"d":1,"v":114},{"p":38,"s":20,"d":1,"v":114},{"p":38,"s":28,"d":1,"v":119},{"p":38,"s":14.35,"d":0.35,"v":51},{"p":38,"s":26.7,"d":0.35,"v":47},{"p":42,"s":0,"d":0.5,"v":81},{"p":42,"s":2.1,"d":0.45,"v":59},{"p":42,"s":6,"d":0.5,"v":76},{"p":42,"s":9.7,"d":0.4,"v":49},{"p":46,"s":14,"d":0.65,"v":65},{"p":42,"s":16,"d":0.5,"v":83},{"p":42,"s":18.12,"d":0.45,"v":61},{"p":42,"s":22,"d":0.5,"v":77},{"p":42,"s":25.8,"d":0.4,"v":49},{"p":46,"s":30,"d":0.65,"v":68},{"p":38,"s":30.4,"d":0.32,"v":55}]},
    {"id":"c-reese-8","name":"Respuesta Reese B","track":4,"kind":"midi","start":8,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":41,"s":0.65,"d":6.5,"v":113},{"p":48,"s":8.7,"d":2.5,"v":96},{"p":44,"s":16.65,"d":4.5,"v":101},{"p":39,"s":24.55,"d":3,"v":98},{"p":41,"s":30,"d":1.5,"v":94}]},
    {"id":"c-hook-8","name":"Hook B","track":6,"kind":"midi","start":8,"len":4,"loopClip":true,"loopLen":2,"notes":[{"p":65,"s":0,"d":1.5,"v":94},{"p":68,"s":3,"d":1.3,"v":89},{"p":72,"s":6,"d":2.5,"v":98},{"p":70,"s":11,"d":1.5,"v":83},{"p":65,"s":16,"d":1.8,"v":88},{"p":68,"s":19,"d":1.65,"v":90},{"p":77,"s":22,"d":3,"v":102},{"p":72,"s":28,"d":2,"v":88}]}
  ],
  "scenes": [
    {"name":"Intro","slotClips":{"break":"c-break-0","hook":"c-hook-0"}},
    {"name":"Drop A","slotClips":{"kick":"c-kick-4","break":"c-break-4","reese":"c-reese-4","hook":"c-hook-4"}},
    {"name":"Drop B","slotClips":{"kick":"c-kick-8","break":"c-break-8","reese":"c-reese-8","hook":"c-hook-8"}}
  ],
  "serumStates": {
    "reese": {"patch":{"Aon":1,"Amode":0,"Awave":1,"Aoct":0,"Asemi":0,"Afine":0,"Apos":68,"Auni":3,"Awidth":28,"Adet":30,"Ablend":72,"Apan":0,"Alevel":65,"Aphase":0,"Arand":0,"Awarp":0,"Aamount":0,"Aroute":1,"Bon":0,"Bmode":0,"Bwave":0,"Boct":0,"Bsemi":0,"Bfine":0,"Bpos":0,"Buni":1,"Bwidth":80,"Bdet":18,"Bblend":70,"Bpan":0,"Blevel":65,"Bphase":0,"Brand":0,"Bwarp":0,"Bamount":0,"Broute":1,"Con":0,"Cmode":0,"Cwave":0,"Coct":0,"Csemi":0,"Cfine":0,"Cpos":0,"Cuni":1,"Cwidth":80,"Cdet":18,"Cblend":70,"Cpan":0,"Clevel":65,"Cphase":0,"Crand":0,"Cwarp":0,"Camount":0,"Croute":1,"F1on":1,"F1type":0,"F1cut":42,"F1res":38,"F1drive":26,"F1fat":32,"F1pan":0,"F1mix":100,"F1level":100,"F2on":0,"F2type":0,"F2cut":75,"F2res":10,"F2drive":0,"F2fat":0,"F2pan":0,"F2mix":100,"F2level":100,"subOn":1,"subDirect":0,"subWave":0,"subOct":-1,"subLevel":48,"subRoute":0,"noiseOn":0,"noiseLevel":10,"noiseColor":70,"noiseRoute":0,"attack":5,"hold":0,"decay":250,"sustain":80,"release":110,"e2a":5,"e2hold":0,"e2d":300,"e2s":0,"e2r":100,"e3a":10,"e3hold":0,"e3d":450,"e3s":35,"e3r":180,"e4a":15,"e4hold":0,"e4d":600,"e4s":50,"e4r":240,"lfoRate":2,"lfoShape":0,"lfoDepth":50,"lfoMode":0,"lfoSync":0,"lfoTrip":0,"lfoDot":0,"lfoRise":0,"lfoDelay":0,"lfoSmooth":0,"lfoPhase":0,"lfoMono":0,"lfo2Sync":0,"lfo2Trip":0,"lfo2Dot":0,"lfo3Sync":0,"lfo3Trip":0,"lfo3Dot":0,"lfo4Sync":0,"lfo4Trip":0,"lfo4Dot":0,"lfo5Sync":0,"lfo5Trip":0,"lfo5Dot":0,"lfo6Sync":0,"lfo6Trip":0,"lfo6Dot":0,"lfo2Rate":4,"lfo2Shape":1,"lfo2Depth":50,"lfo2Mode":0,"lfo2Rise":0,"lfo2Delay":0,"lfo2Smooth":0,"lfo2Phase":0,"lfo3Rate":1,"lfo3Shape":3,"lfo3Depth":50,"lfo3Mode":0,"lfo3Rise":0,"lfo3Delay":0,"lfo3Smooth":0,"lfo3Phase":0,"lfo4Rate":0.5,"lfo4Shape":0,"lfo4Depth":50,"lfo4Mode":0,"lfo4Rise":0,"lfo4Delay":0,"lfo4Smooth":0,"lfo4Phase":0,"lfo5Rate":6,"lfo5Shape":2,"lfo5Depth":50,"lfo5Mode":0,"lfo5Rise":0,"lfo5Delay":0,"lfo5Smooth":0,"lfo5Phase":0,"lfo6Rate":3,"lfo6Shape":1,"lfo6Depth":50,"lfo6Mode":0,"lfo6Rise":0,"lfo6Delay":0,"lfo6Smooth":0,"lfo6Phase":0,"macro1":0,"macro2":0,"macro3":0,"macro4":0,"macro5":0,"macro6":0,"macro7":0,"macro8":0,"fxDistOn":1,"dist":24,"distType":0,"distStack":1,"distFilterMode":0,"distFreq":425,"distQ":1.9,"distMix":100,"fxBodeOn":0,"bodeMono":0,"bodeShift":28,"bodeRange":1,"bodeDelay":12,"bodeFeed":18,"bodeBlur":15,"bodeMix":0,"fxDelayOn":1,"delayMode":1,"delay":0,"delayTime":220,"delayR":245,"delayLink":1,"delaySync":0,"feedback":25,"delayFreq":2400,"delayQ":1.2,"fxConvOn":1,"convType":0,"convAttack":0,"convDamp":6800,"reverb":0,"fxChorusOn":1,"chorus":0,"fxEqOn":1,"eqLow":0,"eqMidFreq":850,"eqMidGain":0,"eq":0,"fxCompOn":1,"comp":0,"compMB":0,"compGain":0,"fxFiltOn":0,"fxFiltType":0,"fxFiltCut":1800,"fxFiltRes":1.5,"fxFiltMix":100,"master":88,"mono":0,"legato":0,"poly":6,"glide":0},"routes":[["LFO","F1cut",32]],"fxChain":["DISTORTION","EQ","COMPRESSOR"]},
    "hook": {"patch":{"Aon":1,"Amode":0,"Awave":0,"Aoct":0,"Asemi":0,"Afine":0,"Apos":72,"Auni":3,"Awidth":96,"Adet":32,"Ablend":82,"Apan":0,"Alevel":65,"Aphase":0,"Arand":0,"Awarp":0,"Aamount":0,"Aroute":1,"Bon":0,"Bmode":0,"Bwave":0,"Boct":0,"Bsemi":0,"Bfine":0,"Bpos":0,"Buni":1,"Bwidth":80,"Bdet":18,"Bblend":70,"Bpan":0,"Blevel":65,"Bphase":0,"Brand":0,"Bwarp":0,"Bamount":0,"Broute":1,"Con":0,"Cmode":0,"Cwave":0,"Coct":0,"Csemi":0,"Cfine":0,"Cpos":0,"Cuni":1,"Cwidth":80,"Cdet":18,"Cblend":70,"Cpan":0,"Clevel":65,"Cphase":0,"Crand":0,"Cwarp":0,"Camount":0,"Croute":1,"F1on":1,"F1type":0,"F1cut":84,"F1res":16,"F1drive":0,"F1fat":0,"F1pan":0,"F1mix":100,"F1level":100,"F2on":0,"F2type":0,"F2cut":75,"F2res":10,"F2drive":0,"F2fat":0,"F2pan":0,"F2mix":100,"F2level":100,"subOn":0,"subDirect":0,"subWave":0,"subOct":-1,"subLevel":50,"subRoute":0,"noiseOn":0,"noiseLevel":10,"noiseColor":70,"noiseRoute":0,"attack":7,"hold":0,"decay":220,"sustain":70,"release":155,"e2a":5,"e2hold":0,"e2d":300,"e2s":0,"e2r":100,"e3a":10,"e3hold":0,"e3d":450,"e3s":35,"e3r":180,"e4a":15,"e4hold":0,"e4d":600,"e4s":50,"e4r":240,"lfoRate":2,"lfoShape":0,"lfoDepth":50,"lfoMode":0,"lfoSync":0,"lfoTrip":0,"lfoDot":0,"lfoRise":0,"lfoDelay":0,"lfoSmooth":0,"lfoPhase":0,"lfoMono":0,"lfo2Sync":0,"lfo2Trip":0,"lfo2Dot":0,"lfo3Sync":0,"lfo3Trip":0,"lfo3Dot":0,"lfo4Sync":0,"lfo4Trip":0,"lfo4Dot":0,"lfo5Sync":0,"lfo5Trip":0,"lfo5Dot":0,"lfo6Sync":0,"lfo6Trip":0,"lfo6Dot":0,"lfo2Rate":4,"lfo2Shape":1,"lfo2Depth":50,"lfo2Mode":0,"lfo2Rise":0,"lfo2Delay":0,"lfo2Smooth":0,"lfo2Phase":0,"lfo3Rate":1,"lfo3Shape":3,"lfo3Depth":50,"lfo3Mode":0,"lfo3Rise":0,"lfo3Delay":0,"lfo3Smooth":0,"lfo3Phase":0,"lfo4Rate":0.5,"lfo4Shape":0,"lfo4Depth":50,"lfo4Mode":0,"lfo4Rise":0,"lfo4Delay":0,"lfo4Smooth":0,"lfo4Phase":0,"lfo5Rate":6,"lfo5Shape":2,"lfo5Depth":50,"lfo5Mode":0,"lfo5Rise":0,"lfo5Delay":0,"lfo5Smooth":0,"lfo5Phase":0,"lfo6Rate":3,"lfo6Shape":1,"lfo6Depth":50,"lfo6Mode":0,"lfo6Rise":0,"lfo6Delay":0,"lfo6Smooth":0,"lfo6Phase":0,"macro1":0,"macro2":0,"macro3":0,"macro4":0,"macro5":0,"macro6":0,"macro7":0,"macro8":0,"fxDistOn":1,"dist":0,"distType":0,"distStack":1,"distFilterMode":0,"distFreq":425,"distQ":1.9,"distMix":100,"fxBodeOn":0,"bodeMono":0,"bodeShift":28,"bodeRange":1,"bodeDelay":12,"bodeFeed":18,"bodeBlur":15,"bodeMix":0,"fxDelayOn":1,"delayMode":1,"delay":12,"delayTime":220,"delayR":245,"delayLink":1,"delaySync":0,"feedback":25,"delayFreq":2400,"delayQ":1.2,"fxConvOn":1,"convType":0,"convAttack":0,"convDamp":6800,"reverb":15,"fxChorusOn":1,"chorus":0,"fxEqOn":1,"eqLow":0,"eqMidFreq":850,"eqMidGain":0,"eq":0,"fxCompOn":1,"comp":0,"compMB":0,"compGain":0,"fxFiltOn":0,"fxFiltType":0,"fxFiltCut":1800,"fxFiltRes":1.5,"fxFiltMix":100,"master":88,"mono":0,"legato":0,"poly":6,"glide":0},"routes":[],"fxChain":["DELAY","CONVOLVE","EQ"]}
  },
  "drumRacks": {
    "kick": [{"name":"Kick Sub","type":"kick","pitch":0,"decay":220,"level":100,"pan":0,"note":36,"choke":"","outTarget":"track"}],
    "break": [{"name":"Snare Punch","type":"snare","pitch":0,"decay":190,"level":95,"pan":0,"note":38,"choke":"","outTarget":"track"},{"name":"Closed Hat","type":"hat","pitch":0,"decay":75,"level":78,"pan":18,"note":42,"choke":"A","outTarget":"track"},{"name":"Open Hat","type":"hat","pitch":-2,"decay":260,"level":75,"pan":-20,"note":46,"choke":"A","outTarget":"track"}]
  }
}
```

### Comprobaciones de jerarquía y compatibilidad

- **Modelo y compatibilidad.** Usa IDs estables, una sola jerarquía compartida por Arrangement, Session y Mixer, y valida que las rutas terminen sin ciclos. Conserva las asignaciones `busId` de los proyectos existentes. Reordenar, mover a otro grupo o desagrupar debe conservar clips, slots, dispositivos y automatización. Prueba Undo y la reapertura del proyecto.
- **Arrangement.** Identifica padre, subgrupo y pista por sangría y color. El padre plegado muestra dónde hay material. Plegar cambia la visibilidad de los descendientes y el transporte mantiene el audio. Al seleccionar varias pistas, permite agruparlas o moverlas juntas.
- **Session.** Un slot de grupo puede lanzar los clips de sus descendientes en una frontera común de cuantización y mostrar si están en cola, sonando o parados. Define cómo actúan los slots vacíos y el Stop de grupo. Prueba un disparo de **BASS** durante Drop A mientras batería y voces siguen tocando.
- **Mixer y exportación.** Solo en un padre debe alcanzar sus descendientes respetando el Mute de las pistas. Solo en un hijo debe mantener su ruta al Master. Prueba Mute de padre, retornos y cambios durante Play. Permite imprimir bus padre, subgrupo o pistas con el mismo rango y con una política de retornos explícita. Verifica señal y latencia antes de certificar la exportación.
- **Prueba de aceptación DnB.** Carga Kick y Snare en Drum Core, Amen en Breaks y Hats en Tops. Conecta los tres a DRUMS. Comprueba plegado hasta el último nivel, Solo en Breaks, Solo en DRUMS, regreso al mix, lanzamiento del próximo drop desde Session y exportación de DRUMS y Breaks con el mismo origen. Declara cada función como disponible solo cuando se haya ejercitado en la versión instalada.

## Personalización de perillas y mezcla limpia en Vigilio

En **Apariencia → Controles → Acabado de dispositivos**, Hybrid combina materiales y gráficas. Hardware extiende el acabado al chasis. Modern mantiene el estilo anterior y Minimal reduce los relieves. El acabado se guarda en las preferencias.

En los gráficos de frecuencia de EQ Eight, Dynamic EQ Pro, V-Resonance, multibanda y el filtro inicial de V-Sampler, mueve el puntero para leer la frecuencia del eje, nota y desviación en cents. Por ejemplo, 440 Hz equivale a La4 con la convención central Do4. En Track Delay & Space, arrastra horizontalmente la envolvente de la sala para ajustar Rev Pre. La curva representa el modelo base.

En la vista Console o Expert de los instrumentos nativos, la tira MIDI muestra las clases de altura activas. Una nota muestra su frecuencia teórica, varias muestran el conteo. Vigilio Synth y Drum Rack conservan sus propios indicadores.

En el mezclador, la columna izquierda de cada medidor de pista indica el RMS de la ventana y la derecha el pico. La marca horizontal señala el máximo retenido. Pulsa el número de pico para borrarlo o Mayús + clic para borrar todos. PRE y POST reinician la retención al cambiar de punto. El máster muestra la unidad del medidor de salida.

En Mastering Lab → Informe, analiza un tramo y mueve el cursor sobre el espectro o usa el deslizador de banda con las flechas. El lector muestra el pico de la banda FFT para ese instante. Las bandas graves cercanas pueden compartir frecuencia por la resolución de la ventana.

En V-Glue Bus, GR indica reducción en dB. IN y OUT indican picos de muestra en dBFS. VU muestra la salida rectificada media de unos 300 ms y toma como cero un seno de −18 dBFS de pico. Para comprobar picos entre muestras usa el limitador del máster. El indicador móvil de V-Rider muestra la corrección aplicada y se controla desde los faders de nivel.

### Empieza por el encargo y fija sus parámetros

- Si el usuario da BPM, compás, tonalidad, duración o estructura, usa esos valores en el proyecto. Los 174 BPM del ejemplo DnB y los 100 BPM del ejemplo de chicha son puntos de partida cuando corresponden al encargo. Al cambiar tempo, actualiza `bpm`, el evento inicial de `tempoMap`, locators, loops y clips afectados. Si quieres conservar un archivo de audio a su tempo original, conserva el BPM de origen del clip y configura Warp según el material. Comprueba la transición de cada cambio de tempo y la duración exportada.
- Si faltan datos, declara un punto de partida razonable para el género. Especifica compás, tonalidad, duración y niveles de densidad. Elige pistas y plugins por función. Puedes usar Vigilio Synth, Drum Rack, instrumentos regionales, V-Sampler y clips de audio según lo que pida el tema.
- Para cada perilla que ajustes, entrega **pista y dispositivo, nombre visible, clave del JSON, valor y unidad, intención audible y cómo comprobarla**. Si haces una automatización, indica cuándo entra, cuánto dura y cómo vuelve al valor base. Usa la UI o un estado exportado para determinar escalas, opciones y límites. Conserva los demás parámetros del preset. Si no puedes leer una perilla en la versión instalada, deja su ajuste como instrucción de UI y explica cómo comprobarlo.
- Respeta las escalas de Vigilio. `tracks[].vol` es ganancia lineal y `pan` se representa de −1 a +1. Los envíos de pista se guardan como fracciones y varios controles de dispositivo usan porcentajes completos. Un valor de frecuencia o tiempo puede ser Hz, ms o una escala de control según el dispositivo. Lee los rangos reales antes de escribirlos. Los nombres de dispositivos y presets pueden variar con el idioma. Usa sus identificadores en el archivo.

### Transport, edición, resampling y exportación

| Herramienta | Cómo personalizarla y comprobarla |
|---|---|
| Transporte, metrónomo y arreglo | Define BPM, compás, mapa de tempo, loop, snap, locators y longitud real. Escribe la intro, build y drop con una función clara dentro de la canción. Escucha los límites y comprueba que el conteo y el loop caigan a tiempo. |
| Piano Roll y Drum Steps | Edita pitch, posición, longitud, velocidad, probabilidad y mute de cada nota cuando haga falta. Cuantiza el esqueleto, conserva variaciones intencionales y deja aire para el pulso principal. Revisa los acentos de kick, snare y hats en un loop de dos compases. |
| Clips de audio y vocal chops | Importa la toma al Pool. Ajusta offset, Warp, transposición, nivel y fades. Edita alrededor de la respiración y consonantes. Prueba el resultado en mezcla y escucha las uniones. Usa send de delay o reverb para colas puntuales, ajusta de-esser solo si aparece dureza. |
| Session, Arrangement y automatización | Guarda variaciones útiles por escena. Pasa la toma definitiva al arreglo y verifica transiciones. Para ganancia, panorámica, cutoff o envíos, dibuja puntos alineados con la frase y comprueba su valor al arrancar desde mitad del tema. Automatiza un parámetro de dispositivo solo si aparece como destino real en la versión instalada. |
| Freeze, bounce, resampling y referencia | Conserva una pista MIDI editable. Congela o imprime cuando quieras fijar el timbre, documenta si la impresión lleva efectos y evita tocar la fuente y la copia a la vez. Usa REF A/B con niveles parecidos para comparar centro, subgrave, dinámica y arreglo. |
| Master, Utility y SPAN | Revisa nivel, anchura, correlación, mono, polaridad, bass mono, saturación, techo y picos. Ajusta anchura escuchando qué elementos pierden presencia al pasar a mono. Haz bypass con volumen parecido. El analizador confirma lo que oyes. |
| Exportación | Selecciona rango, colas, frecuencia y bits según el uso real. Comprueba la versión y entrega WAV, MIDI, stems o proyecto con medios según el encargo. Reabre el archivo editable y revisa la señal de cada stem, el primer golpe, el último release y el origen común. |

### Ajuste musical de instrumentos nativos

| Instrumento | Qué ajustar y qué escuchar |
|---|---|
| Vigilio Synth | Elige forma, wavetable o modo, posición, afinación y ruta del oscilador. Añade unison, detune, ancho y mezcla solo hasta separar el bajo medio. Ajusta ataque, hold, decay, sustain y release con la duración real de notas. Modula cutoff o wavetable con LFO, envolvente o macro y revisa que los extremos de la modulación sean utilizables. Mantén centrado el sub. En FX, empieza por los módulos que tengan una función clara. |
| V-Chicha Guitar | Elige modelo y pastilla. Equilibra Pick Bright y Sustain con la caja y el güiro. Ajusta Strum para el rasgueo y usa trémolo, vibrato y ruido de cuerda con intención. En un punteo, comprueba que el ataque se distinga sin ocupar todo el click del kick. Si el patch trae amp, equilibra su salida, gabinete y efectos escuchando el conjunto. |
| V-Piano | Escucha un acorde suave y fuerte. En el Piano Roll usa CC64 para sostener y levanta el pedal al cambiar de armonía. CC66 captura solo las teclas que ya suenan al pisarlo. CC67 suaviza los próximos ataques. |
| V-Orchestral Strings | Compara Violín y Sección de violines en tono de concierto. En el Piano Roll usa Art por nota. Une dos notas para un portamento continuo o un glissando por semitonos. CC2 mueve la presión del arco, CC11 la expresión, CC1 el vibrato y CC74 la posición. |
| V-Woodwinds | Elige una madera y toca en tono de concierto. Prueba un saxo, una flauta, un clarinete o una caña doble. En Piano Roll mantén una nota y elige un trino de medio tono o tono entero en Art. Baja Gesto para acelerarlo. Dibuja CC2 para el soplo y CC11 para el nivel. |
| V-Brass | Toca en tono de concierto. Banco ofrece frases por registro. Art en el Piano Roll prevalece sobre el gesto de pista. Usa CC2 para soplo y brillo, CC11 para nivel y CC1 para vibrato. |
| V-Andes Winds | Ajusta aire, chiff, vibrato y glide según articulación. Da variación a notas largas y deja respirar frases. El trino y el hocket sirven si la frase los necesita. |
| V-Andes Strings | Elige charango o arpa. Ajusta doble cuerda, cuerpo, brillo, nivel y patrón de rasgueo o gliss según el modelo. Si ya hay guitarra brillante, compara ambos en mezcla antes de subir brillo. |
| V-Cumbia Keys | En Galería elige uno de los seis modelos. El órgano clásico conserva el timbre previo. En Tiradores regula 16′, 8′, 5⅓′, 4′ y 2′ de 0 a 8. Prueba 8′ solo y abre 16′ para añadir la octava grave. Los cinco a cero silencian el órgano. Vibrato mueve la afinación. En piano y órgano activa Ataque variable para regular la entrada. Los cambios se oyen al tocar de nuevo. |
| V-Latin Bass | Ajusta tipo de ataque, pastilla, tono LPF, decay y Sub Lock. Escucha afinación y articulación en mono con kick. El sub del bajo y el sub de un Vigilio Synth deben tener papeles definidos cuando comparten registro. |
| V-Percussion Engine | Selecciona groove y articulaciones, ajusta afinación, punch y Humanize/Round-Robin. En chicha, deja espacio al güiro y separa cáscara, rim y golpe fuerte con velocidad y posición. |
| V-Sampler | Elige banco o importa WAV reales. Configura nota raíz, Keyzones, velocity layers, Round-Robin y loop. Ajusta ADSR, cutoff, resonancia, nivel y crossfade tras comprobar graves, medios, agudos y transiciones entre zonas. Guarda o empaqueta los medios asociados. |
| Drum Rack | Asigna la nota y el sample o fuente procedimental, afinación, inicio y fin de sample, reverse, envolvente, ganancia, panorama, choke, capas, salidas y envíos donde correspondan. Usa choke para hats que deben cortarse. Separa acentos y ghost notes con velocity y comprueba si cambiar el pad afecta a todos los clips previstos. |

### Ajuste de efectos y cadenas de mezcla

| Dispositivo o familia | Ajusta y verifica |
|---|---|
| EQ Eight | Elige tipo de filtro, frecuencia, ganancia, Q y Mid/Side cuando corresponda. Limpia el cruce con el sub de forma musical y compara nivel antes de decidir. Usa el analizador para localizar una resonancia y verifica el corte al volver a la mezcla. |
| V-Compressor | Ajusta threshold, ratio, ataque, release, knee, makeup y mezcla. En bus de batería conserva la pegada y deja que el release vuelva entre acentos. Haz A/B a nivel parecido. |
| Gate / Expander y V-De-Esser | Umbral, floor, ataque, release y filtrado del detector en Gate. Frecuencia, umbral, cantidad y escucha de banda en V-De-Esser. Conserva colas y consonantes necesarias. |
| Saturator y V-Transient | En Saturator elige modo, drive, wet, nivel de salida y ganancia automática si ayuda. En Transient ajusta ataque, sustain, frecuencia y mezcla siguiendo el material. Comprueba picos y claridad en comparación A/B. |
| Track Delay & Space, retornos y Amp | Marca tiempo, feedback, cantidad y filtrado del delay/reverb. En la guitarra, comprueba nivel por etapa de wah, fuzz, phaser, amp, cab, spring y delay. Filtra colas que ocupen la zona del kick o del sub. |
| V-Multiband Drive | Elige cruces, ganancias y drive por banda. Escucha las bandas para localizar el problema y valida siempre el resultado sumado. |
| Utility | Ajusta ganancia, ancho, mono, polaridad y frecuencia de bass mono según la fuente. Con kick y sub comprueba el centro y los cambios al pasar a mono. |
| MIDI FX y rack paralelo | En MIDI FX revisa escala, raíz, acorde y arpegio antes de procesar audio. En un rack paralelo define la función de cada cadena, niveles, paneo, filtros y macros con rangos audibles. Verifica ambos extremos de cada macro. |

### Orden de trabajo para una mezcla limpia

1. Empieza con el arreglo y el balance. Deja margen en el Master durante la mezcla y decide el techo final al exportar. Ajusta niveles por la función de cada pista, escucha en contexto y verifica en mono.
2. Prueba el cruce de kick y sub. Si coinciden, revisa registro, longitud, fase, envolvente y la fuente de sidechain antes de subir compresión. En este ejemplo `scSource: 1` apunta al kick y `scDepth: 0.24` es un punto de partida auditable.
3. Compara bajos, hook y percusión al mismo nivel percibido. Reduce procesamiento redundante. Haz que las colas y transiciones sirvan a la sección. Escucha una referencia a nivel comparable y conserva la dinámica que pide el género.
4. Al terminar, escucha intro, último compás antes del drop, dos vueltas de loop y final de la cola. Revisa picos, correlación y exportaciones. Marca como probado únicamente lo reproducido o medido en Vigilio.

### Ejemplos de decisiones sobre perillas

- **DnB a 174 BPM del proyecto incluido.** En Reese, `Auni: 3` sostiene el ancho del bajo medio y `subLevel: 48` fija una referencia para el sub de ese patch. Ajusta `release: 110` ms con notas y kick en contexto. Si el grave queda tapado, reduce duración o cambia el ataque del Reese antes de empujar el master. Cambia `bpm` y `tempoMap[0].bpm` si el encargo pide otro tempo y vuelve a revisar colas, sidechain y cambios de sección.
- **Punteo de chicha.** En V-Chicha Guitar, empieza desde el preset Chicha. Elige pastilla Bridge en la UI, prueba `pickBright` alrededor de 65–75 y `strumMs` según la articulación. Usa sustain y vibrato para fraseo. Empieza por el envío de la pista cuando necesites brillo de ambiente. Comprueba que el patrón se lea junto al timbal y al bajo.
- **Vocal chops de remix.** Crea varias variantes del mismo motivo. Ajusta clip gain y fades primero. Usa V-De-Esser `freq`, `threshold` y `amount` si el chop repite una sibilante. Añade una cola de delay en el final de frase con `dlTime`, `dlFb` y `dlMix` cuando deje espacio al siguiente ataque. Revisa la versión seca antes de imprimir.

### Referencia de claves y rangos verificados

Las líneas de Vigilio Synth indican `clave · etiqueta · mínimo…máximo · valor inicial · paso` según la definición de esta versión. Los números de modos son códigos del control y los formatos sincronizados pueden usar índices. Conserva la opción de un preset exportado o elige el valor visible en la interfaz. Un valor inicial describe el control y se modifica según el encargo.

**Vigilio Synth**

```text
Aon · ON · 0…1 · 1 · 1
Amode · MOTOR · 0…3 · 0 · 1
Awave · WT · 0…5 · 0 · 1
Aoct · OCT · -3…3 · 0 · 1
Asemi · SEM · -12…12 · 0 · 1
Afine · FIN · -100…100 · 0 · 1
Apos · WT POS · 0…100 · 0 · 1
Auni · UNISON · 1…16 · 1 · 1
Awidth · WIDTH · 0…100 · 80 · 1
Adet · DETUNE · 0…100 · 18 · 1
Ablend · BLEND · 0…100 · 70 · 1
Apan · PAN · -100…100 · 0 · 1
Alevel · LEVEL · 0…100 · 65 · 1
Aphase · PHASE · 0…360 · 0 · 1
Arand · RAND · 0…100 · 0 · 1
Awarp · WARP · 0…5 · 0 · 1
Aamount · AMOUNT · 0…100 · 0 · 1
Aroute · ROUTE · 0…2 · 1 · 1
Bon · ON · 0…1 · 0 · 1
Bmode · MOTOR · 0…3 · 0 · 1
Bwave · WT · 0…5 · 0 · 1
Boct · OCT · -3…3 · 0 · 1
Bsemi · SEM · -12…12 · 0 · 1
Bfine · FIN · -100…100 · 0 · 1
Bpos · WT POS · 0…100 · 0 · 1
Buni · UNISON · 1…16 · 1 · 1
Bwidth · WIDTH · 0…100 · 80 · 1
Bdet · DETUNE · 0…100 · 18 · 1
Bblend · BLEND · 0…100 · 70 · 1
Bpan · PAN · -100…100 · 0 · 1
Blevel · LEVEL · 0…100 · 65 · 1
Bphase · PHASE · 0…360 · 0 · 1
Brand · RAND · 0…100 · 0 · 1
Bwarp · WARP · 0…5 · 0 · 1
Bamount · AMOUNT · 0…100 · 0 · 1
Broute · ROUTE · 0…2 · 1 · 1
Con · ON · 0…1 · 0 · 1
Cmode · MOTOR · 0…3 · 0 · 1
Cwave · WT · 0…5 · 0 · 1
Coct · OCT · -3…3 · 0 · 1
Csemi · SEM · -12…12 · 0 · 1
Cfine · FIN · -100…100 · 0 · 1
Cpos · WT POS · 0…100 · 0 · 1
Cuni · UNISON · 1…16 · 1 · 1
Cwidth · WIDTH · 0…100 · 80 · 1
Cdet · DETUNE · 0…100 · 18 · 1
Cblend · BLEND · 0…100 · 70 · 1
Cpan · PAN · -100…100 · 0 · 1
Clevel · LEVEL · 0…100 · 65 · 1
Cphase · PHASE · 0…360 · 0 · 1
Crand · RAND · 0…100 · 0 · 1
Cwarp · WARP · 0…5 · 0 · 1
Camount · AMOUNT · 0…100 · 0 · 1
Croute · ROUTE · 0…2 · 1 · 1
F1on · ON · 0…1 · 0 · 1
F1type · TYPE · 0…8 · 0 · 1
F1cut · CUTOFF · 0…100 · 75 · 1
F1res · RES · 0…100 · 10 · 1
F1drive · DRIVE · 0…100 · 0 · 1
F1fat · FAT · 0…100 · 0 · 1
F1pan · PAN · -100…100 · 0 · 1
F1mix · MIX · 0…100 · 100 · 1
F1level · LEVEL · 0…100 · 100 · 1
F2on · ON · 0…1 · 0 · 1
F2type · TYPE · 0…8 · 0 · 1
F2cut · CUTOFF · 0…100 · 75 · 1
F2res · RES · 0…100 · 10 · 1
F2drive · DRIVE · 0…100 · 0 · 1
F2fat · FAT · 0…100 · 0 · 1
F2pan · PAN · -100…100 · 0 · 1
F2mix · MIX · 0…100 · 100 · 1
F2level · LEVEL · 0…100 · 100 · 1
subOn · ON · 0…1 · 0 · 1
subDirect · DIRECT OUT · 0…1 · 0 · 1
subWave · SHAPE · 0…2 · 0 · 1
subOct · OCT · -3…0 · -1 · 1
subLevel · LEVEL · 0…100 · 50 · 1
subRoute · ROUTE · 0…2 · 0 · 1
noiseOn · ON · 0…1 · 0 · 1
noiseLevel · LEVEL · 0…100 · 10 · 1
noiseColor · COLOR · 0…100 · 70 · 1
noiseRoute · ROUTE · 0…2 · 0 · 1
attack · ATK · 0…2000 · 5 · 1
hold · HOLD · 0…2000 · 0 · 1
decay · DEC · 10…3000 · 250 · 1
sustain · SUS · 0…100 · 80 · 1
release · REL · 5…3000 · 150 · 1
e2a · ATK · 0…2000 · 5 · 1
e2hold · HOLD · 0…2000 · 0 · 1
e2d · DEC · 10…3000 · 300 · 1
e2s · SUS · 0…100 · 0 · 1
e2r · REL · 5…3000 · 100 · 1
e3a · ATK · 0…2000 · 10 · 1
e3hold · HOLD · 0…2000 · 0 · 1
e3d · DEC · 10…3000 · 450 · 1
e3s · SUS · 0…100 · 35 · 1
e3r · REL · 5…3000 · 180 · 1
e4a · ATK · 0…2000 · 15 · 1
e4hold · HOLD · 0…2000 · 0 · 1
e4d · DEC · 10…3000 · 600 · 1
e4s · SUS · 0…100 · 50 · 1
e4r · REL · 5…3000 · 240 · 1
lfoRate · RATE · 0.1…20 · 2 · 0.1
lfoShape · SHAPE · 0…4 · 0 · 1
lfoDepth · DEPTH · 0…100 · 50 · 1
lfoMode · MODE · 0…3 · 0 · 1
lfoSync · BPM · 0…1 · 0 · 1
lfoTrip · TRIP · 0…1 · 0 · 1
lfoDot · DOT · 0…1 · 0 · 1
lfoRise · RISE · 0…2000 · 0 · 1
lfoDelay · DELAY · 0…2000 · 0 · 1
lfoSmooth · SMOOTH · 0…100 · 0 · 1
lfoPhase · PHASE · 0…360 · 0 · 1
lfoMono · MONO · 0…1 · 0 · 1
lfo2Sync · BPM · 0…1 · 0 · 1
lfo2Trip · TRIP · 0…1 · 0 · 1
lfo2Dot · DOT · 0…1 · 0 · 1
lfo3Sync · BPM · 0…1 · 0 · 1
lfo3Trip · TRIP · 0…1 · 0 · 1
lfo3Dot · DOT · 0…1 · 0 · 1
lfo4Sync · BPM · 0…1 · 0 · 1
lfo4Trip · TRIP · 0…1 · 0 · 1
lfo4Dot · DOT · 0…1 · 0 · 1
lfo5Sync · BPM · 0…1 · 0 · 1
lfo5Trip · TRIP · 0…1 · 0 · 1
lfo5Dot · DOT · 0…1 · 0 · 1
lfo6Sync · BPM · 0…1 · 0 · 1
lfo6Trip · TRIP · 0…1 · 0 · 1
lfo6Dot · DOT · 0…1 · 0 · 1
lfo2Rate · RATE · 0.1…20 · 4 · 0.1
lfo2Shape · SHAPE · 0…4 · 1 · 1
lfo2Depth · DEPTH · 0…100 · 50 · 1
lfo2Mode · MODE · 0…3 · 0 · 1
lfo2Rise · RISE · 0…2000 · 0 · 1
lfo2Delay · DELAY · 0…2000 · 0 · 1
lfo2Smooth · SMOOTH · 0…100 · 0 · 1
lfo2Phase · PHASE · 0…360 · 0 · 1
lfo3Rate · RATE · 0.1…20 · 1 · 0.1
lfo3Shape · SHAPE · 0…4 · 3 · 1
lfo3Depth · DEPTH · 0…100 · 50 · 1
lfo3Mode · MODE · 0…3 · 0 · 1
lfo3Rise · RISE · 0…2000 · 0 · 1
lfo3Delay · DELAY · 0…2000 · 0 · 1
lfo3Smooth · SMOOTH · 0…100 · 0 · 1
lfo3Phase · PHASE · 0…360 · 0 · 1
lfo4Rate · RATE · 0.1…20 · 0.5 · 0.1
lfo4Shape · SHAPE · 0…4 · 0 · 1
lfo4Depth · DEPTH · 0…100 · 50 · 1
lfo4Mode · MODE · 0…3 · 0 · 1
lfo4Rise · RISE · 0…2000 · 0 · 1
lfo4Delay · DELAY · 0…2000 · 0 · 1
lfo4Smooth · SMOOTH · 0…100 · 0 · 1
lfo4Phase · PHASE · 0…360 · 0 · 1
lfo5Rate · RATE · 0.1…20 · 6 · 0.1
lfo5Shape · SHAPE · 0…4 · 2 · 1
lfo5Depth · DEPTH · 0…100 · 50 · 1
lfo5Mode · MODE · 0…3 · 0 · 1
lfo5Rise · RISE · 0…2000 · 0 · 1
lfo5Delay · DELAY · 0…2000 · 0 · 1
lfo5Smooth · SMOOTH · 0…100 · 0 · 1
lfo5Phase · PHASE · 0…360 · 0 · 1
lfo6Rate · RATE · 0.1…20 · 3 · 0.1
lfo6Shape · SHAPE · 0…4 · 1 · 1
lfo6Depth · DEPTH · 0…100 · 50 · 1
lfo6Mode · MODE · 0…3 · 0 · 1
lfo6Rise · RISE · 0…2000 · 0 · 1
lfo6Delay · DELAY · 0…2000 · 0 · 1
lfo6Smooth · SMOOTH · 0…100 · 0 · 1
lfo6Phase · PHASE · 0…360 · 0 · 1
macro1 · M1 FILT · 0…100 · 0 · 1
macro2 · M2 RATE · 0…100 · 0 · 1
macro3 · M3 TIGHT · 0…100 · 0 · 1
macro4 · M4 LIBRE · 0…100 · 0 · 1
macro5 · M5 BODE · 0…100 · 0 · 1
macro6 · M6 DELAY · 0…100 · 0 · 1
macro7 · M7 REV · 0…100 · 0 · 1
macro8 · M8 DRIVE · 0…100 · 0 · 1
fxDistOn · ON · 0…1 · 1 · 1
dist · DRIVE · 0…100 · 0 · 1
distType · TYPE · 0…6 · 0 · 1
distStack · STACK · 1…4 · 1 · 1
distFilterMode · FILT MODE · 0…2 · 0 · 1
distFreq · FREQ · 40…16000 · 425 · 1
distQ · Q · 0.5…12 · 1.9 · 0.1
distMix · MIX · 0…100 · 100 · 1
fxBodeOn · ON · 0…1 · 0 · 1
bodeMono · MONO IN · 0…1 · 0 · 1
bodeAlignSsb · Alinear SSB · 0…1 · 0 · 1
bodeShift · SHIFT · -500…500 · 28 · 1
bodeRange · RANGE · 1…4 · 1 · 1
bodeDelay · DELAY · 0…200 · 12 · 1
bodeFeed · FEED · 0…85 · 18 · 1
bodeBlur · BLUR · 0…100 · 15 · 1
bodeMix · MIX · 0…100 · 0 · 1
fxDelayOn · ON · 0…1 · 1 · 1
delayMode · MODE · 0…1 · 1 · 1
delay · MIX · 0…100 · 0 · 1
delayTime · L TIME · 20…1000 · 220 · 1
delayR · R TIME · 20…1000 · 245 · 1
delayLink · LINK · 0…1 · 1 · 1
delaySync · BPM · 0…1 · 0 · 1
feedback · FEEDBACK · 0…80 · 25 · 1
delayFreq · FREQ · 100…16000 · 2400 · 1
delayQ · Q · 0.5…10 · 1.2 · 0.1
fxConvOn · ON · 0…1 · 1 · 1
convType · IR · 0…3 · 0 · 1
convAttack · ATTACK · 0…100 · 0 · 1
convDamp · DAMP · 400…16000 · 6800 · 1
reverb · MIX · 0…100 · 0 · 1
fxChorusOn · ON · 0…1 · 1 · 1
chorus · MIX · 0…100 · 0 · 1
fxEqOn · ON · 0…1 · 1 · 1
eqMidOn · Banda media · 0…1 · 0 · 1
eqLow · EQ LOW · -12…12 · 0 · 1
eqMidFreq · MID FREQ · 120…8000 · 850 · 1
eqMidGain · MID GAIN · -12…12 · 0 · 1
eq · EQ HIGH · -12…12 · 0 · 1
fxCompOn · ON · 0…1 · 1 · 1
comp · COMP · 0…100 · 0 · 1
compMB · OTT MB · 0…1 · 0 · 1
compGain · GAIN · -6…12 · 0 · 1
fxFiltOn · ON · 0…1 · 0 · 1
fxFiltType · TYPE · 0…3 · 0 · 1
fxFiltCut · CUTOFF · 20…16000 · 1800 · 1
fxFiltRes · RES · 0.5…14 · 1.5 · 0.1
fxFiltMix · MIX · 0…100 · 100 · 1
master · MAIN · 0…100 · 88 · 1
mono · MONO · 0…1 · 0 · 1
legato · LEGATO · 0…1 · 0 · 1
poly · POLY · 1…16 · 6 · 1
glide · PORTA · 0…500 · 0 · 1
```

**Perillas de instrumentos regionales y V-Sampler**

| Instrumento | Controles, rangos de UI y pasos |
|---|---|
| V-Chicha Guitar | Pick Bright (pickBright) 10 a 100 % · paso 1 · Sustain (sustain) 15 a 100 % · paso 1 · Strum (strumMs) 0 a 32 ms · paso 1 · Trémolo (tremolo) 0 a 100 % · paso 1 · Vibrato (vibrato) 0 a 100 % · paso 1 |
| V-Andes Winds | Aire (Breath) (breath) 0 a 100 % · paso 1 · Chiff (Caña) (chiff) 0 a 100 % · paso 1 · Vibrato (vibrato) 0 a 100 % · paso 1 · Glide Andino (glide) 0 a 100 % · paso 1 |
| V-Andes Strings | Doble Cuerda (detune) 0 a 100 % · paso 1 · Caja Madera (body) 0 a 100 % · paso 1 · Brillo Uña (bright) 15 a 100 % · paso 1 · Nivel (gain) 20 a 120 % · paso 1 |
| V-Cumbia Keys | Cutoff (cutoff) 400 a 14500 Hz · paso 100 · Musette (musette) 0 a 100 % · paso 1 · Chorus (chorus) 0 a 100 % · paso 1 · Attack (attack) 2 a 400 ms · paso 1 · Release (release) 40 a 1500 ms · paso 10 · Nivel (gain) 20 a 120 % · paso 1 |
| V-Latin Bass | Pickup (pickup) 0 a 100 % · paso 1 · Pick Atk (pickAtk) 0 a 100 % · paso 1 · Tone LPF (tone) 300 a 6500 Hz · paso 50 · Decay (decay) 150 a 1500 ms · paso 20 · Sub Lock (subBoost) 0 a 100 % · paso 1 · Sub · Nivel (subTrim) 0 a 100 % · Vel → Sub (subVel) 0 a 100 % · Slide (slideMs) 0 a 250 ms · Nivel (gain) 20 a 120 % · paso 1 |
| V-Percussion | Afinación (tune) -7 a 7 st · paso 1 · Humanize RR (humanize) 0 a 100 % · paso 1 · Punch (punch) 0 a 100 % · paso 1 |
| V-Sampler | Attack (attack) 2 a 500 ms · paso 1 · Decay (decay) 20 a 2000 ms · paso 10 · Sustain (sustain) 5 a 100 % · paso 1 · Release (release) 30 a 1800 ms · paso 10 · Filter LPF (filterCut) 250 a 17500 Hz · paso 100 · Resonance (filterRes) 0.5 a 10 q · paso 0.2 |

**Efectos de pista**

En el JSON, guarda cada control en `devices[].params` del dispositivo correspondiente. Conserva `devices[].id` si una automatización apunta al dispositivo. Usa los rangos del panel o de un preset exportado por Vigilio.

| Dispositivo | Claves verificadas en el estado |
|---|---|
| EQ Eight (eq8) | `mode, phaseMode, fftSize, audition, autoGain, bands[].on/t/f/g/q/tg` |
| V-Bass Harmonics (bassharm) | `frequency, amount, even, listen` |
| V-Resonance (resonance) | `depth, threshold, amount, mix, lowHz, highHz, width, floor, attack, release, guard, focus` |
| V-Tune (tune) | `root, scale, a4, confidence, speed, strength, human, dead, trimCt, mix` |
| V-Harmony (harmony) | `root, scale, a4, confidence, sourceMode, chord, voices, degree, spread, glide, mix` |
| V-Doubler (doubler) | `delayMs, depthMs, rate, detune, width, mix` |
| V-Vocal Align (vocalalign) | `rangeMs, strength, confidence, fadeMs, mix` |
| V-Denoise (denoise) | `threshold, depth, adapt, smoothMs, protect, mix` |
| V-DeReverb (dereverb) | `rt60, depth, late, direct, lowHz, mix` |
| V-Vocal Clean (vocalclean) | `breath, floorDb, click, plosive, lowHz, threshold, mix` |
| V-Rider (rider) | `targetDb, rise, cut, response, floorDb, mix, writtenDb, read, phrase, pauseMs, breath, follow, refDb` |
| V-Tape (tape) | `drive, memory, ips, gap, spacing, outDb, mix` |
| V-Compressor (comp) | `model, scMode, threshold, ratio, attack, release, makeup, mix, knee, scHpf, rmsMs, lookahead, holdMs, stereoMode, stereoLink, autoGain, sc0Hz…sc5Q` |
| Gate (gate) | `threshold, floorDb, attack, release, hpf, hysteresis, holdMs, expRatio, expand, adaptive, lookahead` |
| V-De-Esser (deesser) | `freq, threshold, amount, listen, tracking, q, range, attack, release, mode, adaptive` |
| Saturator (sat) | `mode, drive, wet, outDb, autoGain, matchLive, previewHq` |
| V-Transient · Classic (trans) | `attack, sustain, freq, mix` |
| Track Delay & Space (trackfx) | `dlTime, dlFb, dlMix, revMix, revPre, hiCut, room, duck` |
| V-Multiband Drive (mb) | `xLow, xHigh, lowG/midG/highG, lowD/midD/highD, solo` |
| Utility (util) | `gainDb, width, mono, invL, invR, bassMono, bassHz` |
| MIDI FX (midifx) | `scale, root, chord, arp, arpRate, arpOct, arpGate` |
| Rack paralelo (rack) | `mix, chains[].vol/pan/drive/hpf/lpf/mute/solo, macros[].val y targets con sus rangos` |
| V-Amp (amp) | `preset, wahOn/wahFreq/wahQ/wahRate, fuzzOn/fuzzDrive/fuzzTone, phaserOn/phaserRate/phaserDepth, ampModel/ampBright/cabOn/gainMatch, airAmt/cabRoom/stringNoise, springMix/springDecay, delayMix/delayTime/delayFb` |

**Drum Rack y sampleo**

En cada pad, comprueba `note, pitch, decay, level, pan, wavAssetId, trimStart, trimEnd, attackMs, fadeOutMs, reverse, playMode, poly, choke, mute, solo, layers, outTarget, sendA, sendB, fx`. Los envíos del pad van de 0 a 100. Al editar capas o zonas, verifica los IDs y el mapeo a oído. Los controles de selección e interfaz global se ajustan desde sus paneles de Vigilio.

## Ejemplos de proyectos completos

Úsalos como encargos resueltos. Adapta los plazos, la instrumentación y los rangos a lo que pida el usuario. Los compases mostrados al músico empiezan en 1; las posiciones `start` del archivo empiezan en 0. En los ejemplos de batería, los índices de paso también empiezan en 0.

### DnB dancefloor · proyecto original con dos drops

> Crea un DnB dancefloor a 174 BPM en Fa menor con 64 compases, bajos contestándose y una voz recortada. Quiero sesión editable y stems.

- **Pistas y ruteo.** Drum Rack para kick, caja y hats; pista de break para el audio troceado; Sub Clean para el sub; dos pistas Vigilio Synth con Reese y respuesta filtrada; Pluck DnB para el motivo; pista de voz; risers y retornos. Agrupa batería y bajos por separado. Si no entregaron una voz, prepara una pista vacía marcada «Voz pendiente» y haz el tema reproducible desde el inicio.
- **Patrón.** En 4/4, kick en 0 y 10, caja en 4 y 12. Hats en 2, 6, 8, 11 y 14 con los golpes de 6 y 14 más suaves. En el sub, empieza con Fa1 (MIDI 29); usa La♭1 (32) como respuesta breve y corta la nota antes del segundo kick. Diseña una respuesta distinta en los compases 4 y 8 de cada drop.
- **Arreglo.** 1–8 intro con motivo y ambiente; 9–16 build con subida de filtro; 17–32 drop A; 33–40 break; 41–56 drop B con un patrón de respuesta nuevo; 57–64 outro. Si congelas una capa, deja su MIDI y automatización recuperables. Si imprimes el bajo con Bounce, etiqueta la pista como «Audio impreso».
- **Comprobación.** Reproduce el cruce entre kick y sub en mono. A/B con una referencia a volumen parecido. Exporta master, premáster si se pidió y stems alineados con los buses o retornos que correspondan.

### Chicha · punteo, tumbao y fuga

> Crea una chicha peruana a 100 BPM con guitarra al frente, órgano que responde y una fuga final. Quiero que la interpretación tenga acentos naturales.

- **Pistas.** V-Percussion para güiro, conga y timbal; V-Latin Bass con púa; V-Chicha Guitar con Bridge y V-Amp; V-Cumbia Keys en Organ. Si hay voz, reserva una pista de audio y espacio para sus frases.
- **Armonía y toque.** Usa Am, G, F y E7, un acorde por compás. El Sol del acorde G es natural; el Sol♯ pertenece al E7. Ajusta la escala a cada pasaje o escribe esas notas explícitamente en el Piano Roll. Motivo de guitarra de ejemplo sobre Am: La4, Do5, Si4 y La4; en el siguiente compás, deja espacio para que el órgano conteste con golpes cortos. Programa raíces y contratiempos en el bajo. Alterna un güiro largo con dos cortos y usa cáscara o aro donde el kit los ofrezca.
- **Arreglo.** 1–8 intro con punteo; 9–24 verso y primera respuesta; 25–32 coro; 33–40 solo de guitarra; 41–48 fuga con más percusión. Usa trémolo en frases sostenidas, no en cada golpe. Prueba resorte en la guitarra y una cola breve en el órgano para que el ritmo conserve definición.
- **Comprobación.** Escucha guitarra y timbal juntos a tempo. Verifica que los adornos entren en los huecos y que la fuga tenga una variación de armonía, motivo o energía. Deja notas fantasma, articulaciones y recetas disponibles para editar.

### Dubstep · bajo de llamada y respuesta

> Diseña un drop agresivo de 16 compases a 140 BPM en Fa menor con dos bajos distintos y sub. Quiero los bajos por separado en MIDI y WAV.

- **Pistas.** Drum Rack para kick, caja y hats; Sub Clean para el sub; dos Vigilio Synth para Bajo A y Bajo B; una pista de audio para resampling. Usa Saturator y filtros en los medios; mantén separados los FX largos y el sub.
- **Patrón.** En 4/4 a media velocidad, caja en el tercer tiempo (paso 8). Prueba kick en 0 y en 11 como variación y deja silencios al final de las frases. Bajo A ocupa los compases impares. Bajo B responde en los pares con diferente duración y movimiento de filtro. El sub sigue las raíces armónicas y deja huecos para los ataques de batería.
- **Arreglo.** En ocho compases, 1–2 presentan el motivo, 3–4 lo contestan, 5–6 varían el ritmo y 7–8 preparan el remate. Repite con una diferencia audible para formar los 16. Imprime A y B a WAV conservando las pistas MIDI. Corta una cola con Reverse o resampling y comprueba que el final no se trunca en los stems.

### House · groove y evolución de filtro

> Arma un house melódico a 124 BPM en Re menor. Quiero un arreglo largo que cambie por capas y permita mezclarlo con otro tema.

- **Base.** Prueba kick a negras en 0, 4, 8 y 12; clap en 4 y 12; hat abierto en contratiempos. Escribe un bajo que ceda espacio al kick y un motivo corto en Vigilio Synth. Usa V-Sampler para un golpe vocal propio o deja esa capa marcada si no hay material.
- **Arreglo.** Intro y outro con batería suficiente para mezclar. En el centro, desarrolla el motivo con el filtro, transiciones y cambios de densidad. Usa Track Delay & Space o retornos y activa cada efecto por frase. Evita subir la intensidad del limitador para simular la entrada de nuevas capas.

### Remix vocal · reconstruye el contexto antes de procesar

> Quiero una versión DnB de una cumbia existente. Tengo vocal seco, guitarra y percusión por separado.

- **Preparación.** Importa cada stem desde el mismo origen. Conserva las fuentes y crea copias para Warp y cortes. Determina el BPM y la tonalidad por escucha y por el material disponible; si no están confirmados, registra lo que estimaste.
- **Edición.** Ancla vocal y guitarra a frases completas, con una escucha del verso y de la transición al nuevo tempo. Programa batería DnB en Drum Rack y decide qué parte de la percusión original queda como contrapunto. Crea una versión corta con el estribillo primero para validar el encaje. Añade marcadores en Arrangement y corta colas con fades.
- **Entrega.** Guarda el proyecto con las fuentes. Exporta master y un paquete de stems alineados y con retornos identificados si se pidieron. La voz seca y el stem procesado son entregables distintos; etiqueta el procesamiento.

### Decisiones según otros géneros

| Encargo | Qué priorizar y qué usar |
| --- | --- |
| Trap o drill | Kick y 808 con espacio, rolls con Chop y variaciones de hats en Drum Rack. Usa glide si el instrumento lo permite. Ajusta la duración de graves al patrón y comprueba la melodía contra la voz. |
| Rock, pop o acústico | Metrónomo, grabación, monitorización, tomas y comping. Mantén tempo o mapa según la interpretación. Usa V-Amp para guitarra, V-De-Esser para voz y EQ para liberar espacio entre arreglo e interpretación. |
| Huayno o fusión andina | Pregunta o deduce el pulso regional antes de fijar el compás. Usa bombo y chajchas, charango o arpa y vientos que contesten. Conserva la entrada de aire y las diferencias entre raspados, rasgueos o golpes. |
| Ambient o música para imagen | Usa V-Sampler, Warm Pad y recursos propios con cambios de textura, profundidad y silencio. Marca puntos de escena en Arrangement. Renderiza colas cuando tengan una función narrativa. |
| Compases de tres o alternos | Ajusta la rejilla y los acentos a cada compás. Aplica el mapa de tempo del proyecto donde corresponda. Comprueba que patrones, automatizaciones y stems se alineen aunque el número de pasos cambie. |

### Ejemplo real de estructura JSON · cuatro compases sin medios externos

Este proyecto pequeño usa un órgano y bajo nativos. Puedes guardarlo como `tumbao-de-prueba.vdaw.json` y abrirlo en una sesión de prueba. Sirve para validar pista, tipo de instrumento, índice de pista, notas y duración. Para proyectos más grandes parte de una sesión exportada real y conserva los campos que necesitas.

```json
{
  "format": "vigilio-vdaw-2", "version": 2, "name": "Tumbao de prueba",
  "bpm": 100, "tsNum": 4, "tsDen": 4, "bars": 4,
  "loopOn": true, "loopStart": 0, "loopEnd": 4, "snap": 0.25, "zoom": 72, "trackH": 64,
  "tracks": [
    {"id":"demo-organ","kind":"vinst","pluginId":"vkeys","name":"Órgano tumbao","color":"#24A775","vol":0.36,"pan":0,"sendA":0.08,"sendB":0,"cutoff":18000,"devices":[],"pluginParams":{"model":"organ"}},
    {"id":"demo-bass","kind":"vinst","pluginId":"vbass","name":"Bajo con púa","color":"#338CC7","vol":0.42,"pan":0,"sendA":0,"sendB":0,"cutoff":18000,"devices":[],"pluginParams":{"model":"pick"}}
  ],
  "clips": [
    {"id":"demo-chords","track":0,"kind":"midi","name":"Am · G · F · E7","start":0,"len":4,"notes":[
      {"p":57,"s":2,"d":2,"v":93},{"p":60,"s":2,"d":2,"v":89},{"p":64,"s":2,"d":2,"v":86},
      {"p":55,"s":18,"d":2,"v":93},{"p":59,"s":18,"d":2,"v":89},{"p":62,"s":18,"d":2,"v":86},
      {"p":53,"s":34,"d":2,"v":93},{"p":57,"s":34,"d":2,"v":89},{"p":60,"s":34,"d":2,"v":86},
      {"p":52,"s":50,"d":2,"v":99},{"p":56,"s":50,"d":2,"v":94},{"p":62,"s":50,"d":2,"v":90}
    ]},
    {"id":"demo-bassline","track":1,"kind":"midi","name":"Raíces y contratiempos","start":0,"len":4,"notes":[
      {"p":45,"s":0,"d":3,"v":108},{"p":45,"s":10,"d":2,"v":83},
      {"p":43,"s":16,"d":3,"v":108},{"p":43,"s":26,"d":2,"v":83},
      {"p":41,"s":32,"d":3,"v":108},{"p":41,"s":42,"d":2,"v":83},
      {"p":40,"s":48,"d":3,"v":108},{"p":44,"s":62,"d":1,"v":87}
    ]}
  ],
  "locators": [{"bar":0,"name":"Tumbao de cuatro compases"}],
  "scenes": [{"name":"Idea","slots":{}}],
  "serumStates": {}, "drumRacks": {}, "assetsPacked": {}
}
```

### Formato que debe tener la respuesta final de la IA

1. **Primero, decisiones musicales.** BPM, compás, tonalidad, duración objetivo y carácter del tema.
2. **Luego, proyecto ejecutable.** Tabla o lista de pistas con instrumento nativo, preset o fuente, ruteo, secciones y un motivo o patrón con posiciones inequívocas.
3. **Si se pidió un proyecto completo, entrega primero el `.vdawpack` real que abre en Vigilio con sus medios.** Añade MIDI, WAV o stems como descargas opcionales si se pidieron. Indica el origen temporal de cada stem separado e informa de cualquier recurso pendiente.
4. **Verificación.** Informa qué archivos abriste, qué rango renderizaste y qué se escuchó. Si la sesión depende de una grabación o comprobación pendiente, dilo explícitamente.

## Laboratorio de vocal chops, grabación y remix

### Construye una toma que se pueda editar

1. **Fuente y sesión.** Importa una voz propia o con permiso de uso. Guarda la toma completa como `Voz fuente`. Trabaja sobre una copia. Anota tempo de origen, tonalidad si se conoce y dónde cae el primer acento en el tiempo musical. En un remix con varios stems, colócalos desde el mismo origen antes de mover frases.
2. **Si vas a grabar.** Elige la entrada estéreo o el canal mono que realmente recibe el micrófono. Usa una sola ruta de monitoreo al cantar y auriculares cerrados si hay retorno de la base. Busca margen durante la prueba de nivel. Picos aproximados de −18 a −8 dBFS son un punto de partida cómodo para una toma dinámica. Verifica también que la interfaz y la entrada del navegador estén limpias. Una forma de onda baja se puede subir; una toma saturada en la entrada requiere repetir esa parte.
3. **Alineación.** Ajusta cuenta previa y prueba una palmada o consonante marcada sobre el metrónomo. La compensación de Vigilio estima la latencia desde el navegador. Si tienes dos rutas de monitoreo, prueba cada una por separado. Comprueba la ubicación de la forma de onda y mide el desfase repetido antes de corregir la compensación.
4. **Comping.** Cuando el clip contiene varias tomas, selecciona la toma por cada uno de sus cuatro tramos. Evalúa fraseo, nota y consonante. Escucha cada unión con y sin la base. Arranca con un crossfade corto, por ejemplo 15–35 ms si las dos partes tienen suficiente margen. Si la frontera fija divide una palabra o una respiración importante, duplica y edita los clips en Arrangement para controlar ese corte.
5. **Preparación del remix.** Alinea primero el downbeat y luego el acento de las palabras. Corrige deriva con pocos marcadores Warp. Prueba Tones o Complex según la voz; compara ambos y la señal sin Stretch en palabras sostenidas y sibilantes. Si la reinterpretación pide cambiar juntos tiempo y tono, prueba Re-Pitch. Guarda la grabación sin procesar y una referencia de la versión que elegiste.

### Elige una de tres rutas para cortar y tocar

| Ruta | Cuándo conviene | Procedimiento y control |
|---|---|---|
| **Clips de audio en Arrangement** | Quieres un montaje preciso, una respuesta única o una consonante con su respiración | Divide en el ataque, conserva el contexto que le da sentido y usa **Snap Cero** y fades si quedan clics. Para un corte percusivo, prueba un fade de entrada de 2–5 ms y salida de 5–15 ms ajustando a oído. Comprueba que el fade conserve la consonante. En vocales sostenidas, compara una unión más larga. |
| **Drum Rack** | Quieres tocar varios cortes percusivos con pads o secuenciador | Usa **Detectar Transientes**, corrige los marcadores por oído y prueba **Slice a 16 Pads**. Revisa cada pad y su número MIDI real, ajusta inicio, fin, nivel, afinación y choke cuando necesites que un corte termine al disparar otro. Los transientes son sugerencias. Una consonante y su vocal pueden pertenecer al mismo corte. |
| **V-Sampler o Sample del Synth** | Quieres convertir una vocal afinada en instrumento o hacer un motivo melódico | Prepara una vocal estable y documenta su nota raíz. En **V-Sampler** usa una zona y comprueba su rango. En **Vigilio Synth → OSC → SAMPLE** carga el corte con **+ Sample**, asigna la raíz y usa disparo único para ataques. Prueba Loop en una vocal sostenida revisando la unión a oído. Con una sola muestra, conserva un rango pequeño antes de ampliar a otras octavas. |

Para una melodía, verifica primero la afinación de la parte estable. Una muestra de La4 se puede mapear con raíz MIDI **69** y tocar en La4, Do5 y Mi5 con **69, 72 y 76**. Si al subir notas el corte se acorta demasiado o cambia de carácter, prepara más raíces o usa la edición de clip con Stretch para ese pasaje. Una respiración o una consonante funciona por ritmo aunque carezca de nota estable.

### Ejemplo reproducible de dos compases a 100 BPM

Usa 4/4, La menor y un corte estable grabado en La4. Crea un MIDI de dos compases en V-Sampler o en Vigilio Synth en modo Sample. Cada paso es un dieciseisavo, `s` empieza en cero y `d` mide pasos. A 100 BPM una negra dura 600 ms y un paso dura 150 ms. El patrón deja espacio a la voz principal e introduce una anacrusa suave. La envolvente, la duración del WAV y el modo del instrumento determinan la longitud audible de cada disparo.

~~~json
[
  {"p":69,"s":0,"d":3,"v":105},
  {"p":72,"s":6,"d":2,"v":90},
  {"p":76,"s":10,"d":2,"v":98},
  {"p":72,"s":14,"d":1,"v":72},
  {"p":69,"s":16,"d":3,"v":106},
  {"p":76,"s":22,"d":2,"v":94},
  {"p":72,"s":26,"d":2,"v":89},
  {"p":69,"s":30,"d":1,"v":76}
]
~~~

Los golpes de `s: 0` y `s: 16` son el motivo. Baja la velocidad de 14 y 30 si compiten con la entrada del siguiente compás. Para convertirlo en una receta de pads, reasigna `p` al mapa real del kit y usa la afinación de cada pad. Reserva el delay del último golpe de cada frase para automatizarlo. Si hay una letra, escucha que el chop no oculte las palabras importantes.

### Mezcla de voz principal, dobles y chops

- **Voz principal.** Edita respiraciones, toma y nivel por frases. Si el grave añade ruido, usa EQ Eight y sube su paso alto mientras escuchas el cuerpo de la voz en mezcla. En una toma con ruido real entre frases, prueba Gate / Expander con apertura rápida y floor moderado. Si abre y cierra en mitad de sílaba, baja el umbral, ajusta el detector o automatiza el nivel del clip.
- **Control de dureza.** En V-De-Esser escucha la banda para encontrar la zona real de la ese. Como búsqueda inicial, recorre aproximadamente 4–9 kHz. Ajusta cantidad para controlar la consonante más problemática conservando dicción. Prueba antes de V-Compressor si la ese activa demasiado el compresor o después si aparece al recuperar nivel.
- **Dinámica.** Para una voz clara, prueba en V-Compressor un ataque de 10–25 ms, release de 70–160 ms y ratio de 2:1 a 3:1. Baja el umbral hasta suavizar los picos que distraen. Compensa salida y escucha con bypass. Si todas las palabras parecen igual de intensas, vuelve al clip gain.
- **Espacio y profundidad.** Mantén la voz principal estable en el centro. Usa dobles o chops en respuesta y aplica reverb corta compartida cuando pertenezcan al mismo espacio. Automatiza un envío de delay solo en la última sílaba. En 4/4 a 100 BPM, una corchea equivale a 300 ms y una corchea con puntillo a 450 ms si configuras tiempo en milisegundos. Escucha el feedback hasta que la cola termine antes de la siguiente palabra importante.
- **Colas creativas.** Imprime la respuesta con Resample post-FX para invertir únicamente la cola. Conserva la fuente y verifica que la copia no duplique el seco. Si usas una impresión del Master para una transición, etiqueta qué otras pistas quedaron mezcladas dentro.

**Comprobación antes de aprobar.** Escucha la voz seca y procesada al mismo nivel percibido, la mezcla en mono, el primer chop y la última cola. Prueba con la caja o el güiro activos. En un proyecto portable, vuelve a abrir el `.vdawpack` y revisa la referencia a la toma original, los pads o las zonas que empleaste.

## Uso práctico de vistas, edición e instrumentos

### De la idea a un arreglo reproducible

| Área | Ejercicio y decisión |
|---|---|
| **Transporte y Arrangement** | Escribe una frase de cuatro compases con una respuesta al final. Activa el loop sobre ese rango, sitúa localizadores en el comienzo y el remate y prueba desde antes y desde la mitad. En 4/4 a 174 BPM con tempo constante, ocho compases duran aproximadamente 11,03 s. Si hay cambios de tempo o compás, usa las posiciones de Vigilio para calcular el rango. |
| **Session View** | Crea escenas `A Pulso`, `B Respuesta` y `C Descanso`. Usa una cuantización de lanzamiento de un compás como inicio y comprueba qué slots continúan o paran cuando cambias de escena. Graba una vuelta A–B–A–C y vuélcala en Arrangement. Oye el primer golpe y la cola de cada cambio y revisa la posición de inserción. |
| **Piano Roll** | Programa primero los anclajes a tiempo y después los golpes secundarios. Usa notas fantasma para ver qué deja libre otra capa. Ajusta velocity en hats y compases de respuesta. Aplica Chop únicamente a la nota del redoble. Usa Strum en una copia de un acorde, compara con el original y conserva el gesto que siga el pulso. |
| **MIDI, Capture y MIDI Learn** | Graba la frase con metrónomo o recupérala con Capture MIDI inmediatamente después de tocar. Revisa inicio, Note-Off y overdub. Vincula un control físico a la última perilla tocada y prueba su recorrido. Elige cuantización de grabación cuando el género lo pida y usa ajuste posterior si necesitas conservar acentos fuera de rejilla. |
| **Automatización** | Dibuja un movimiento de cutoff o envío en el último compás y un punto de retorno al valor base. Reproduce desde antes del movimiento y desde dentro. Usa un destino visible para esa pista y documenta si la modulación vive en el clip, la pista o la matriz del Synth. |
| **Audio y Media Pool** | Compara un break estirado en Beats con el original, un pad en Texture o Complex y una respuesta en Re-Pitch. Revisa transientes, colas y estéreo. Reutiliza el mismo medio cuando solo cambien trim y fades del clip. Recorta las copias de trabajo pesadas si la sesión lo necesita y conserva los originales que permitan volver atrás. |
| **Biblioteca y plantillas** | Prueba Signature o Andes en contexto. Usa un kit o plantilla para acelerar el comienzo. Cambia los patrones, el motivo y el arreglo para que cumplan el encargo. En una carpeta local grande, preescucha y añade al proyecto únicamente los archivos que se usan. |
| **Mixer, Browser y ventanas** | Usa Split Mixer para ajustar niveles mirando el arreglo. Abre el Synth o un medidor solo cuando lo necesites y comprueba qué pista estás editando. Desde Device Chain reordena o haz bypass de un efecto y compara a nivel parecido. Usa Info View o la paleta para localizar la acción. |

### Una prueba útil por instrumento

| Instrumento | Prueba musical y comprobación |
|---|---|
| **Vigilio Synth** | Dibuja dos compases de bajo con una nota sostenida y dos respuestas cortas. Empieza en WT con una voz. Ajusta envolvente al patrón antes de añadir unísono o morph. Comprueba afinación, release y centro estéreo en tres registros. |
| **Drum Rack** | Haz una vuelta de kick, caja y dos hats. Mapea el choke de los hats si el cerrado debe apagar al abierto. Añade dos capas de caja con rangos de velocity útiles y prueba golpes a 45, 85 y 120 para oír la transición. Cambia el volumen del pad antes del bus cuando el problema sea solo un golpe. |
| **V-Chicha Guitar** | En La menor, puntea La–Do–Mi y responde Sol–Mi. Da un poco más de duración a la primera llegada y deja una corchea libre al final de frase. Compara puente y mástil sobre el mismo MIDI. Prueba spring y tape delay con el güiro sonando. |
| **V-Andes Winds** | Prueba quena con La–Do–Re–Mi y un silencio al final de cada frase. Ajusta chiff para que el ataque se lea sin perforar el oído y retrasa vibrato en una nota larga si el modelo lo permite. En zampoña prueba alternancia Ira/Arca en una respuesta corta y escucha que no rompa el pulso. |
| **V-Andes Strings** | En charango, contrapón un rasgueo corto a un repique final. En arpa, separa bajo y respuesta aguda en registros que no tapen a la quena. Usa un glissando breve con hueco para que la cola se entienda. |
| **V-Cumbia Keys** | Programa acordes de órgano en contratiempos y prueba release corto. Duplica la frase para una respuesta de brass o acordeón en el coro. Ajusta musette o chorus con el punteo. Si se confunden, separa registro y duración antes de subir brillo. |
| **V-Latin Bass** | Escribe La con respuesta Mi y una anticipación Sol♯–La cuando vuelva la tónica. Métricamente, escucha cada final con kick y percusión. Compara Finger y Pick con la misma frase y ajusta cuánto ataque o nota sostenida necesita la canción. |
| **V-Percussion Engine** | En cumbia a 100 BPM, alterna una pasada larga de güiro con cortes, cáscara de timbal a nivel secundario y conga abierta que responda al bajo. Escoge las articulaciones del instrumento y confirma su mapa para no trasladar accidentalmente las notas de un Drum Rack. |
| **V-Sampler** | Mapea tres muestras reales con raíz grave, media y aguda. Añade una segunda capa a una zona si hay dos intensidades genuinas. Toca una escala lenta y tres velocidades alrededor de los límites de zona. Ajusta nota raíz, envolvente, nivel y transiciones antes de exportar el paquete. |

Verifica que cada instrumento cumpla una función. Una parte rítmica gana definición si las notas tienen buenas duraciones y descansos, aunque use un preset sencillo. Para instrumentación regional, preserva el carácter del patrón y escucha cómo se articulan guitarra, bajo, vientos y percusión antes de humanizar toda la sesión.

## Vigilio Synth y dispositivos en una cadena real

### Diseña primero la voz del instrumento

1. **Oscilador y frase.** Empieza con un INIT o copia del preset. Programa una frase con notas cortas y largas. Elige un oscilador y ajusta nivel, octava, fase y envolvente. Añade B, C, Sub o Noise si aportan ataque, cuerpo, registro o textura. En **OSC Mapping** puedes reservar una fuente a un rango de nota o velocity. El ruteo por fuente elige Main, F1 o F2. Si usas Sub Direct Out, comprueba el sub al cambiar la cadena de FX y en el fader de pista.
2. **Elige el motor según el WAV.** Usa **WT + WAV** para recorrer una tabla, **Sample + Sample** para tocar la grabación con raíz y límites de loop, y **Granular + Sample** para dispersar granos. Usa **Spectral + Sample → Resíntesis de audio** cuando busques extraer un timbre tonal de una posición. La resíntesis usa los armónicos de una ventana alrededor de esa posición y suena como oscilador. Para conservar frase, respiración y transientes del WAV, usa un clip o Sample.
3. **Ajusta y compara los motores.** En **Global → Motor de osciladores**, usa Clásico para reproducir el carácter de un patch existente. Prueba Alta resolución cuando necesites más armónicos en graves o una distorsión interna con sobremuestreo 4×. El máximo es de 128 parciales y baja con la frecuencia de la nota. Compara un grave, un agudo y un acorde de varias voces a nivel similar. Si el set se vuelve pesado, limita el unísono y prueba la misma frase antes de decidir qué pista imprimir.
4. **Modulación con propósito.** Prueba una envolvente en cutoff para el ataque, un LFO sincronizado en WT POS para el movimiento y una macro para la variación de arreglo. En MATRIX ajusta cantidad y curva de remapeo por ruta. Comprueba los dos extremos de cada macro. Usa los seis LFO, cuatro envolventes y ocho macros según el patch lo necesite. Mod Wheel (CC1) y Pitch Bend permiten interpretación. Para guardar un gesto, comprueba si corresponde a automatización, a la interpretación MIDI admitida o a una modulación interna.
5. **Color por etapas.** En Morph prueba Tilt para el balance armónico, Odd/Even para pares frente a impares, Shift para mover contenido y Formant para carácter vocal. Activa FM B→A con poca profundidad y escucha el pitch de la nota al aumentar. Para acentos metálicos prueba RM o Bode en una respuesta. Con dos filtros, asigna cada fuente a su ruta y compara qué señal pasa. Añade los FX internos que cumplan un papel audible. Distorsión y Filter FX definen color, EQ y compresor ajustan contorno, y delay, convolución y chorus aportan espacio o ancho.

### Ajustes de patch que puedes copiar a un estado existente

| Control | Clave y caso verificable |
|---|---|
| Motor de osciladores | `oscQuality: 0` clásico y `oscQuality: 1` alta resolución. Conserva el valor previo en patches existentes hasta decidir con una comparación. |
| Modo A | `Amode: 0` WT, `1` Sample, `2` Granular, `3` Spectral. B y C usan su propia letra. Un WAV de tabla y un sample son medios distintos en el patch. |
| Sample A | `AsamplePlay: 0` loop y `1` disparo único. `AsampleRoot` es MIDI 0–127, con 60 como raíz por defecto. `AsampleLoopStart` y `AsampleLoopEnd` son porcentajes con inicio anterior al final. `AsmpPos` controla posición de lectura o análisis según el motor. |
| Spectral A | `AspectralSource: 0` síntesis armónica y `1` resíntesis de audio. Para la segunda conserva `AsmpId` y su medio en el paquete. Verifica la nota raíz y escucha dos posiciones con contenido diferente. |
| Modulación | `["LFO1","Apos",12]` es un punto de partida para WT POS en un patch que use A. `["ENV2","F1cut",20]` necesita un oscilador ruteado a F1 y F1 activo. Conserva el estado del LFO, la envolvente y demás campos del patch de partida. |

Las claves `serumStates` y el tipo de pista `serum` se conservan en el formato del proyecto. En instrucciones y nombres de pistas usa **Vigilio Synth**. Antes de exportar, reabre una copia y prueba la raíz, una nota aguda, las posiciones de tabla y las macros utilizadas.

### Prácticas de síntesis con un resultado musical

- **Reese de dos capas, Fa menor a 174 BPM.** En sub, prueba las notas MIDI 29 y 36 con envolvente corta al soltar. Comprueba la octava real del patch y escucha el peso de las dos notas en mono. En medios, prueba una wavetable con dos o tres voces, LFO a WT POS y Formant moderado. En la segunda respuesta, añade FM B→A o cambia a RM para un acento de una nota. Usa V-Multiband Drive o un filtro para dejar el grave al sub, y Shaper 3B en medios para el contorno rítmico. Alterna seco y procesado a nivel parecido y verifica kick más sub en mono antes de imprimir la respuesta.
- **Gesto granular de entrada.** Importa una vocal o una nota de arpa breve. Prueba granos de 70–120 ms y densidad moderada. Ajusta posición para tomar cuerpo y dispersión baja para empezar. Automatiza un envío de reverb en el remate o edita una impresión post-FX. Si la capa se vuelve borrosa, reduce densidad o duración. Conserva una versión seca y verifica que la textura no se convierta en ruido sobre la voz.
- **Respuesta espectral de un mismo archivo.** Importa una vocal que cambie de sonido entre dos zonas. Prueba `AsmpPos` alrededor de 25 y 75, raíz MIDI correcta y una nota igual en las dos versiones. Mantén la envolvente constante. Si las dos zonas suenan parecidas, abre el archivo para elegir ventanas con armónicos diferentes. Usa la variante más brillante como respuesta o capa de transición y empaqueta la muestra original.

### Aplicación de cada dispositivo con un criterio de salida

Los valores de abajo son puntos de partida. El umbral depende del nivel que entra. Usa Solo para localizar detalles y haz la decisión final con las otras pistas sonando. Iguala el nivel al hacer bypass.

| Dispositivo | Ejercicio y ajuste de partida | Señal de que funciona |
|---|---|---|
| **MIDI Scale / Chord / Arp** | En La menor, prueba una idea de una nota con y sin acorde y usa arpegio a corcheas para una variación. Ajusta octavas y gate a la duración de armonía. | Los cambios de acorde coinciden con el arreglo y las notas se pueden reconstruir si necesitas un MIDI con el arpegio escrito. |
| **EQ Eight** | En un synth brillante que comparte mezcla con la voz, escucha bandas hasta localizar la acumulación. Prueba un recorte ancho de 1–3 dB cerca del conflicto y un paso alto si la pista carece de una función de grave. Usa M/S solo cuando el problema se concentra en centro o lados. | La voz se entiende y el instrumento conserva su carácter. Revisa el centro en mono y vuelve a comparar con el EQ desactivado. |
| **V-Compressor** | En bus de batería, empieza con ratio 2:1, ataque de 15–30 ms, release según el groove y umbral para 1–3 dB de reducción en golpes fuertes. Prueba mezcla parcial si quieres más ataque seco. | El bus conserva los ataques y la reducción se recupera entre golpes. La ganancia recuperada permite evaluar el cambio de dinámica. |
| **Gate / Expander** | En toma ruidosa, ajusta el umbral escuchando sílabas suaves, floor moderado y release que permita terminar la frase. Filtra el detector si el ruido de graves lo activa. | Se controla el fondo entre frases y la respiración y las terminaciones siguen siendo naturales. |
| **V-De-Esser** | Usa la escucha de banda para localizar una ese, platillo duro o consonante en un chop. Empieza con reducción pequeña en los picos. | La consonante sigue clara. Al comparar a nivel parecido, cae la dureza y se mantiene el brillo general. |
| **Saturator** | En bajo de medios, prueba 2–5 dB de drive, mezcla parcial y ajuste de salida. Escucha modo bipolar para un color asimétrico. Para Tuned Feedback, parte de la nota del riff y sube mezcla lentamente. Compara render y escucha en vivo si sus opciones de sobremuestreo difieren. | Gana lectura en altavoces pequeños, el tono sigue reconocible y el feedback se apaga a tiempo. Los picos del render quedan dentro del margen del bus. |
| **V-Transient** | En caja con demasiada cola, baja Sustain en pasos pequeños. Si falta pegada, sube Attack con mezcla parcial y vuelve a mirar el pico. | El golpe se distingue de los hats y la cola libera espacio para el siguiente evento. |
| **Track Delay & Space** | Prueba eco filtrado en una sola respuesta, con feedback de 15–30 % como arranque. Si necesitas el mismo ambiente en varias pistas, compara usar un retorno. Automatiza el envío para un final de frase. | Las repeticiones quedan detrás del ataque y dejan libre la voz siguiente. El render incluye la cola elegida. |
| **V-Multiband Drive** | En Reese, escucha cada banda. Ajusta los cruces de acuerdo con la zona del sub y realza la lectura de medios con drive moderado. Empieza con poca mezcla de la banda procesada. | En la suma total mejora el carácter y se conserva el sub. Vuelve a escuchar en mono y con el kick antes de aprobar. |
| **Shaper 3B** | En medios de bajo, elige Volume y una curva sincronizada a transporte. Redondea esquinas para evitar clics. Prueba MIDI para disparar con un golpe y Signal Follower para una fuente de dinámica variable. Usa una instancia de pan o filtro si esa función tiene un papel claro. | El movimiento empieza donde lo esperas y mantiene la intención al repetir el loop, saltar de posición y exportar una selección. |
| **Utility** | Compensa nivel después de color. Comprueba polaridad L/R y prueba Bass Mono según la zona útil del bajo. Evalúa el ancho junto con la reverb y otros instrumentos. | El peso y el motivo siguen presentes en mono, con estéreo útil en los lados al volver al modo normal. |
| **V-Amp & Pedalboard** | Para chicha, parte del sonido limpio, filtra o ajusta el brillo de amp/cab y añade spring. En una fuga selvática, prueba wah o phaser como un gesto automatizado, y ajusta la salida después del fuzz. | Se oye la púa y el punteo conserva afinación y ataque entre güiro y timbal. Las colas de spring y tape caen con el groove. |
| **Parallel Rack & Macros** | En una guitarra o Reese, usa una cadena directa y una con drive y filtro. Ajusta niveles de ramas, controla color y mezcla con una macro y define extremos útiles. Repite con dos ramas antes de añadir las demás. | En A/B a nivel parecido, la rama procesada suma color sin doble ataque ni pérdida del centro. Prueba el extremo de la macro y escucha la suma en mono. |

### Mezcla y control antes del master

1. Arma una mezcla estática a volumen de escucha cómodo. Empieza por voz o motivo, kick y bajo. Separa por registro, duración o arreglo las capas que compiten. Revisa SOLO y MUTE en cada grupo. Cuando escuches dos rutas secas, verifica que el bus sea la única salida principal de sus pistas.
2. Para sidechain rítmico, elige la pista o pad de kick que debe disparar el ducking. Ajusta profundidad y recuperación para que el bajo regrese a tiempo. En una pista con sub independiente, decide si hace falta ducking en el sub, en medios o en ambos. Dibuja un contorno de ganancia y compruébalo en el golpe aislado, el groove completo y un arranque desde el medio del clip.
3. Usa **REF A/B** para comparar tono, dinámica y profundidad a volumen similar. En Master Utility & SPAN revisa picos, correlación, ancho y mono. Escucha fragmentos cortos que tengan densidad parecida. Si el estéreo desaparece en mono, busca la pista o retorno que causa el cambio. Ajusta allí antes de cerrar el master.
4. Deja un margen de mezcla adecuado y analiza el master antes de descargar. Una comparación útil es escuchar un coro con el limitador activo y en premaster a nivel parecido. Si el limitador tiene que empujar todos los golpes, vuelve a la mezcla, identifica los picos y ajusta su fuente. Usa LUFS para documentar la versión de entrega, y confirma que el destino y la intención del tema admitan ese nivel.

## Rendimiento, sincronización y diagnóstico de sesión

### Empieza por una prueba controlada

Guarda una copia con medios. Anota versión del DAW, navegador, equipo, interfaz, frecuencia de reproducción, tempo, tramo, pistas activas, voces de unísono y efectos relevantes. Usa el mismo loop y el mismo inicio para cada comparación. Cambia una cosa a la vez. Distingue una subida de costo al preparar el material, un problema al reproducir y un tiempo de render largo.

| Qué observas | Primeras comprobaciones | Intervención y prueba |
|---|---|---|
| **El cursor o el medidor se mueve a saltos, pero el audio sigue** | Cierra ventanas flotantes, scopes o paneles no usados, y repite el tramo. Comprueba si seguir el cursor mientras haces zoom o scroll cambia lo que observas. | Compara Arrangement, Session y ventanas visibles. Reporta “interfaz” si el audio mantiene señal. Conserva la posibilidad de abrir el Synth y ver la modulación cuando la necesites. |
| **Cortes o chasquidos durante el drop** | Compara desde el mismo inicio con un SYNTH de una voz y luego con el unísono, granular o FX de esa pista. Prueba también el mismo tramo con el Synth flotante cerrado. | Reduce primero voces, densidad o colas que aporten poco. Comparte retornos si representan el mismo ambiente. Congela Synth o instrumentos nativos con MIDI, o imprime un tramo a WAV para conservar su sonido con menos cálculo en vivo. Revisa picos y alineación tras la sustitución. |
| **El sonido se pierde al mover el cursor** | Mira si el transporte sigue activo y si avanza la posición. Al soltar el cursor, comprueba que el inicio corresponde al compás elegido. Revisa Mute, Solo, encaminamiento, clips desactivados, loop, pistas o slots de Session que hayan tomado el control, clips faltantes, automatización y medidor Master. | Reproduce desde un compás anterior y luego salta directamente a la misma zona. Comprueba segundos y compases. Si el problema se repite, prueba el rango en render offline para distinguir una condición de reproducción de una edición o fuente que ya sale en silencio. |
| **Solo hay silencio al exportar** | Revisa modo, rango, buses, inclusión de retornos, pistas silenciadas y audio faltante. La cola puede quedar fuera del rango. Una exportación de selección imprime ese tramo del Arrangement. | Exporta primero unos compases con señal, reimporta el archivo a una sesión limpia y verifica el primer golpe, la cola y la salida del bus. Si exportas lo tocado en Session, confirma que la actuación se volcó al Arrangement. |
| **El primer Play tarda y el segundo funciona mejor** | Prueba desde un proyecto recién abierto y a continuación repite el mismo tramo. Mira clips con Warp, medios largos, buffers de batería y saltos directos a una sección lejana. | Espera a que carguen los medios antes de probar. Usa una impresión editada de una zona que se reproduce constantemente si la preparación se repite. Documenta Play en frío y en caliente como pruebas distintas. |
| **La memoria sube al importar audio** | Observa duración y canales antes que el tamaño del ZIP. Un minuto de audio estéreo a 48 kHz en Float32 ocupa aproximadamente **23 MB** solo en muestras decodificadas. El navegador puede mantener además el original, picos, copias invertidas, caches de Warp y buffers de reproducción. | Reutiliza el mismo medio y guarda versiones en copias de proyecto. Preescucha en la carpeta local e importa lo que se usa. Conserva la frecuencia y fuente que necesites para entregar. Si vas a usar **Liberar cachés RAM / Audio**, hazlo detenido y vuelve a medir el primer Play. |
| **El render tarda mucho o se queda sin memoria** | Comprueba duración, frecuencia, retornos, colas, número de stems y voces. Calcula cuántos segundos estás renderizando, incluyendo silencio antes o después. | Ensaya con un rango corto a la misma resolución que la entrega. Desactiva retornos solo cuando sea parte del entregable y escoge el rango explícitamente. Usa 96 kHz cuando lo pida el flujo. Para un diagnóstico, separa tiempo de render de tiempo de escritura o descarga. |

### Qué conservar al optimizar

- **Calidad de origen.** Conserva grabaciones, wavetables y muestras originales en el paquete o respaldo. La RAM de reproducción representa audio decodificado. Cambiar el formato de un archivo original por uno comprimido puede reducir el disco y dejar prácticamente igual la memoria decodificada. En un render para mezclar, comprueba la resolución de destino y la ganancia.
- **Edición y comparación.** Conserva MIDI, preset, automatización, mapeos y ruta de la pista que hagas Freeze, Bounce o resampling. Usa pre-FX si quieres mantener abierta la decisión de mezcla, post-FX si quieres conservar el timbre procesado, y Master solo para un fragmento integral. Verifica qué salió por los retornos y si hay cola que deba mantenerse. Después de imprimir, elige qué versión suena.
- **Sincronización.** En cambios de tempo o compás, compara la duración de la impresión y sus bordes con la rejilla. Para entrega formal, usa **Exportar Pro** y revisa el origen común. Revisa automatización y afinación después de recurrir a Freeze o Bounce. Evita asumir que una impresión incluye exactamente las mismas rutas o compensación que un master.
- **Capacidad real.** Vigilio prepara audio con anticipación, reutiliza cachés y reduce trabajo visual oculto. La frecuencia de render es una opción de exportación. Para cuantificar CPU, RAM o latencia, repite el mismo proyecto y tramo en el mismo hardware y distingue las métricas del proceso del navegador de una medición del audio. Anota si el control de latencia usa datos del navegador o una prueba física de ida y vuelta.

**Prueba mínima para una sesión exigente.** Ejecuta primer Play y segundo Play. Salta antes y después del punto problemático, reproduce el mismo tramo con y sin el Synth abierto, cambia una escena con la rejilla elegida, acciona Solo/Mute y comprueba Master. Exporta el tramo denso y reabre el paquete. Si se repite el fallo, conserva el tiempo exacto, tipo de pista y acción que lo activa. Si no se reproduce en la prueba, indica el intervalo y las condiciones comprobadas.

## Talleres de producción y entregas de ingeniería

### Pop o remix vocal a 100 BPM, 4/4, La menor

**Objetivo.** Voz principal inteligible y una respuesta que puedas reconocer al segundo pase. En una maqueta de **48 compases** a tempo fijo, coloca intro 1–4, verso 5–12, pre 13–16, coro 17–24, break 25–28, segundo verso 29–36, coro final 37–44 y salida 45–48. Los números son compases visibles desde 1. El cuerpo dura **1:55,2** antes de colas, a 100 BPM.

- **Verso.** Comp de voz con ratos de respiración, percusión contenida, bajo de una sola función y armonía La menor–Fa–Do–Sol como punto de partida. Si una nota vocal sostenida choca con un acorde, cambia el voicing o el acorde antes de forzar afinación.
- **Coro.** Reserva los chops para responder a las últimas palabras. Usa el motivo de dos compases de este manual. Agrega una segunda voz o capa solo si mejora la lectura. Prueba una reverb corta compartida y una cola de delay en el cierre.
- **Variación.** En el último coro, quita el bajo o los hats durante un tiempo antes de que vuelva el motivo. Edita la cola del chop si se come ese silencio. Ajusta clip gain y compresión con la voz más fuerte del tema.
- **Entrega.** Guarda un paquete con takes, samples y presets. Exporta master y, si se piden, stems **Lead Vocal**, **Doubles**, **Chops**, **Music**, **Bass**, **Drums** y **FX** desde el mismo origen. Una versión instrumental debe verificarse desde las rutas de voz y retornos para conservar solo lo que el encargo considere instrumental.

### DnB o neurofunk a 174 BPM, 4/4, Fa menor

**Objetivo.** Grave definido y frase de llamada y respuesta que conserve la caja. En una maqueta de **64 compases**, coloca intro 1–8, build 9–16, drop A 17–32, break 33–40, build corto 41–48 y drop B 49–64. El cuerpo dura aproximadamente **1:28,3**, antes de colas.

- Usa el kit para kick y snare principales y otro clip o pista para un break si añade textura. Contrasta la caja fuerte con ghost notes suaves en huecos. Compón el sub en MIDI con Sub Clean y crea un patrón complementario en Reese. Escucha qué ocurre si quitas el segundo kick, y conserva la versión que deja la mejor respuesta de bajo.
- En el drop A, usa un motivo de dos compases. Al final del cuarto compás, libera parte del grave para un chop o un silencio. Para el drop B, cambia el ritmo de la respuesta o su articulación. Prueba resonancia o FM y conserva el bajo central. Si haces una impresión post-FX, corta esa respuesta sin truncar la cola de la siguiente.
- En **DRUMS** compara V-Compressor suave con los faders sin procesar. En **BASS** prueba el mono, alinea el sub con el kick y modula solo la capa de medios si el sub ya respira. En master confirma qué hace el limitador en la caja y escucha la referencia a nivel comparable.

### Chicha y cumbia fusión a 100 BPM, 4/4, La menor

**Objetivo.** Un punteo que dialogue con voz, órgano y percusión. Para ocho compases, usa 1–2 llamada de guitarra, 3–4 respuesta de órgano y voz, 5–6 guitarra con güiro más abierto y 7–8 cierre con timbal, silencio o pickup. Repite con una fuga que cambie registro o instrumento.

- Elige V-Chicha Guitar y V-Amp con spring moderado. Deja que V-Latin Bass marque el tumbao y conserva la relación entre final de nota y golpe de bombo. Usa V-Percussion para articulaciones claras. El órgano puede reforzar el contratiempo, y una quena o un charango puede tomar la respuesta en una sección.
- Prueba los dos últimos compases de la fuga solos y dentro de la canción. Usa EQ Eight para el cruce entre voz, guitarra y órgano, y controla colas desde el retorno. Si el timbal satura el bus, ajusta el instrumento o el fader de pista, y escucha al mismo nivel antes de mover el techo del Master.
- Guarda un set con MIDI y una pista de audio únicamente para una voz, toma o capa impresa que se necesite. Reabre el paquete y comprueba las muestras de percusión cuando el kit use medios externos.

### House, ambient y música a imagen

- **House.** A 128 BPM en 4/4, programa kick en los pasos 0, 4, 8 y 12; clap en 4 y 12; hat abierto en 2, 6, 10 y 14. Deja respirar el bajo con gate de nota y un sidechain moderado. Prepara escena de groove y escena de break. Haz que el cambio de energía se oiga con automatización de filtro, salida de una capa y un cambio de frase.
- **Ambient.** Alarga las envolventes y deja una capa estable, una textura granular y una voz melódica con silencios. Usa cambios pequeños de macro en lugar de acumular generadores. Escucha el final del render y la resonancia de cada cola. Para loops, exporta una versión exacta y comprueba la unión al repetirla.
- **Música a imagen.** Marca entradas, cambios y final en localizadores con la posición que te pidan. Revisa duración exacta, espacio para voz y versión sin motivo si la solicitan. Si el destino pide 48 kHz, confirma frecuencia y fecha de la versión de referencia. Exporta orígenes comunes, añade colas como entregable aparte si la edición necesita un final exacto.

### Protocolo de entrega y aceptación

| Qué pidieron | Qué entregar y cómo comprobar |
|---|---|
| **Sesión editable** | `.vdawpack` con pistas fuente, medios y sus identificadores. Ábrelo como una sesión aparte, compara el número de pistas y valida medios, kits, zonas, tomas, buses, automatización y comienzo de dos o tres secciones. Un paquete con faltantes necesita que indiques qué medios recuperar. |
| **Master final** | WAV a bits y frecuencia solicitados. Como punto de partida para intercambio de audio, 24-bit/48 kHz. Elige rango y colas. Identifica cuál archivo lleva limitador. Comprueba true peak, LUFS integrado, clipping, centro mono, primer ataque y última cola. El techo depende del destino y de la intención del tema. |
| **Premaster y stems** | Premaster y stems con origen común y las rutas acordadas. Para transferencia con margen y ganancia de origen, usa la opción de 32-bit float crudo cuando corresponda. Decide si los retornos van separados o incluidos. Sumarlos puede diferir de un master procesado por compresión o limitación de bus. Si la suma exacta es requisito, reimporta y verifica antes de entregar. |
| **Edición, intercambio o loop** | Usa MIDI para notas, WAV para el sonido impreso y la fuente cuando alguien continuará el montaje. Si hay un loop exacto, elige cola de 0 s, comprueba sus bordes y prueba varias vueltas. Si hace falta conservar la cola, entrégala en una versión separada. |
| **Versión A/B** | Identifica qué cambió y usa el mismo fragmento para comparar, con niveles parecidos. Indica las mediciones y el criterio de escucha real. Distingue una receta documentada de un archivo que hayas renderizado y abierto. |

Al cerrar, registra nombre de archivo, BPM, compás, tonalidad, rango, frecuencia, bits, tratamiento de retornos, punto de origen y lo que verificaste. Cuando falta escuchar en la interfaz real, probar otra máquina o abrir una sesión con sus medios, identifica esa prueba pendiente con precisión. El objetivo es que otra persona pueda reproducir la entrega y seguir editando con confianza.

## Flujo de producción con ediciones reversibles

1. **Sesión y ruteo.** Define BPM, compás, tonalidad, duración y versión del encargo. Nombra pistas por función. Empieza con buses de percusión, bajo, música y voces según el arreglo. Haz un balance con faders y comprueba en mono. Usa retornos para espacio común y guarda la fuente seca cuando se vaya a editar.
2. **Fuentes.** Una producción puede combinar instrumentos nativos con voces grabadas, one-shots, loops, Foley, risers y FX. Usa archivos propios o con permiso de uso, documenta la procedencia cuando toque y conserva las tomas originales. Para instrumentos tonales comprueba la nota raíz al oído o con un afinador. Si el sample es estéreo, comprueba que el contenido importante sobreviva en mono antes de abrirlo más.
3. **Edición.** Guarda una revisión antes de recortar tomas, afinar, cambiar el tempo o imprimir efectos. Comping elige las mejores frases entre tomas. Coloca el cruce en un punto donde la continuidad de voz, fondo y fase suene natural. Para un golpe rápido prueba un fade breve y escucha que el ataque siga presente. Escucha en solo, con el beat y sobre el límite del loop.
4. **Sidechain.** Selecciona el disparador en el Mixer y verifica el nombre. Para comprimir en función de la amplitud real, elige Sidechain de audio en Glue, escoge una pista fuente y ajusta SC HPF. El detector recibe la señal de la pista antes de sus efectos y fader. La curva del Mixer sigue disponible y se puede poner a cero si quieres evaluar solo el detector de Glue. Vigilio conserva el vínculo por ID cuando lo configuras o reorganizas las pistas. Si borras el disparador, vuelve a elegir uno. En proyectos o ejemplos anteriores, el índice `scSource` cuenta desde cero. Para una entrega editable valida también el vínculo de Shaper 3B si usa una pista MIDI o un seguidor externo.

| Herramienta | Qué imprimir y cómo usarlo |
| --- | --- |
| **Consolidar** | Une en Arrangement clips de la misma pista y tipo. Los clips de audio conservan su ganancia, fades, reversa y Warp en el archivo generado. El fader, los envíos y los efectos externos siguen en la pista. Los clips asignados a una escena se conservan para Session. |
| **Bounce Instrumento** | Imprime instrumento y efectos internos a una pista de audio. Úsalo como material para cortar, afinar, invertir o pasar a V-Sampler. |
| **Bounce Post-FX / Post-Fader** | Post-FX imprime cadena y ducking antes de volumen y paneo. Post-Fader imprime también volumen y paneo. En este último puedes incluir retornos globales. En el diálogo elige 44.1, 48 o 96 kHz, Float32 y hasta 4 s de cola. El MIDI de Arrangement se conserva y se silencia por defecto. Activa **Mantener MIDI activo en Arrangement** si vas a mezclar ambas capas y compensa su nivel. |
| **Freeze** | Usa Freeze por clips para liberar procesamiento y Unfreeze para editar. **Freeze continuo de Arrangement** conserva colas internas entre clips en un render de hasta 180 s. Su valor habitual es 2 s de cola. Los efectos externos siguen en vivo. Para comparar capas en Parallel Rack, usa FX 1 y FX 2 de cada rama y revisa la latencia que indica el Rack. Verifica el pasaje más denso después de congelar y vuelve a congelar si editas el instrumento o los clips. |
| **Flatten** | Convierte el instrumento a audio en la misma pista, conserva su cadena de efectos externos y pide confirmación. Exporta primero una revisión editable si depende de ese patch o de expresión MIDI. |
| **Resampling** | Usa la fuente de grabación apropiada para pista, bus o master. Desarma el print durante su reproducción y evita enrutarlo de vuelta al bus que estás imprimiendo. Etiqueta el punto de captura y conserva la fuente pre-FX para revisar el procesamiento. |
| **Warp y MIDI** | Usa Beats en percusión, Tones como punto de partida en material monofónico, Texture para efectos, Complex para material mixto y Re-Pitch si quieres que el tono siga a la velocidad. Activa **Rango ampliado** por clip si necesitas hasta 0.25×–4×. Los extremos pueden dejar artefactos. Para material polifónico, compara Complex Phase con Complex usando el mismo clip, en estéreo y en mono. Complex Phase usa un vocoder de fase y puede exigir más preparación. La importación conserva eventos de canal y velocidad de liberación. En Arrangement y Session, Vigilio Synth reproduce Pitch Bend, CC1 y Sustain de los nuevos MIDI importados. Los instrumentos regionales y V-Sampler usan la duración del pedal de sustain. En clips antiguos, activa la expresión desde su menú contextual. En la Matrix del Synth, AT y CC74 permiten asignar presión de canal, presión por nota y timbre importados. Prueba AT → Level o CC74 → Cutoff con un destino de voz. En Piano Roll usa BEND, CC1, CC64, PRESS o CC74 para editar los puntos del canal del clip. |

## Ejercicios de producción limpia y entrega

### Vocal chop de dos compases · 100 BPM · La menor

- Graba o importa una frase con vocales sostenidas. Duplica la toma fuente o archívala en el Pool. Recorta cuatro porciones con sentido fonético. Colócalas en Drum Rack para disparos o en V-Sampler si la línea necesita tocarse a diferentes alturas. Para invertir una sílaba con precisión, trabaja una copia de audio en Arrangement.
- En una rejilla de 16 pasos por compás, usa A en 0, B en 6, C en 10 y D en 14. En el segundo compás cambia B al paso 4, deja vacío el 10 y responde con C en 12. Empieza con velocidades 100, 84, 94 y 72. Sigue afinando al oír el acorde. Usa fades cortos para controlar clics y conserva las consonantes que ayuden a entender la voz.
- En el bus de voces prueba EQ Eight para quitar lo que realmente invade al bajo, V-De-Esser si sobresalen las eses y un envío de delay al final de frase. Compara con nivel igualado. Entrega el hook seco, un print con el efecto si se pide y el proyecto con tomas y medios.

### DnB neurofunk · 174 BPM · Fa menor

- Crea una capa sub centrada y un Reese con medios estéreo. Usa **Clásico** en un preset anterior hasta comparar el sonido y la carga. Prueba **Alta resolución** en una copia del patch, con la misma nota, nivel y automatización. Haz una frase de dos compases en F–Ab–Eb antes de añadir capas.
- Envía Kick a sidechain del bajo y acorta la curva hasta que el primer golpe recupere espacio sin hueco excesivo. Usa V-Multiband Drive para controlar graves y Saturator en medios. Imprime con Bounce Post-FX y confirma si quieres conservar o silenciar el MIDI activo. Corta el audio en respuestas de 1/4 y 1/8 en la pista nueva. Reproduce el arreglo desde antes del drop y con un salto directo al segundo drop. Escucha centro, ataques y colas.
- Si la sesión pesa, congela primero el Reese y comprueba el mismo tramo otra vez. Mantén sub, MIDI, preset y print por separado hasta cerrar la mezcla.

### Chicha o cumbia · 100 BPM · La menor

- Toca una frase Am–G–F–E7 con V-Chicha Guitar y responde con V-Andes Winds o charango de V-Andes Strings. Refuerza el movimiento con V-Latin Bass y percusión nativa o samples. Deja huecos para que punteo, canto y percusión se contesten. Agrupa guitarra y teclas, y envía un poco de espacio común.
- Guarda una toma seca y otra procesada del punteo si el tono va a cambiar. Rebota con **Instrumento** cuando quieras elegir los efectos externos más tarde. Compara el recorrido del bajo y el bombo en mono. Si hay cancelación en el medio, baja la mezcla paralela y revisa el ruteo antes de compensarlo con EQ.

### Optimización y master con una referencia reproducible

1. Anota versión, navegador y tramo de prueba. En un proyecto pesado compara la reproducción normal con **Stable playback**, después de cerrar el Synth flotante o desactivar Follow. Registra si cambia el sonido, la animación o los eventos tardíos. El panel estima carga de interfaz y cachés propias. Para CPU y RAM totales consulta el sistema. Usa **Liberar cachés RAM / Audio** con el transporte parado si acumulaste temporales. El próximo Play puede volver a preparar audio.
2. Antes del master, compara a volumen parecido con **REF A/B**, revisa mono y panel de correlación, y busca clipping de pistas o buses. Corrige el balance y los transitorios en sus fuentes. En el Master escucha cuánto reduce el limitador en el estribillo y si cambia la pegada. Anota LUFS integrado y True Peak del archivo entregado y usa el techo que pida el destino. Estima margen de premaster con la cadena final documentada.
3. Exporta el master en el formato pedido. Por ejemplo, WAV 24-bit/48 kHz para intercambio, Float32 para un premaster que seguirá procesándose. Aplica dither solo al convertir a una resolución entera si corresponde, una vez al final. Reimporta el WAV y escucha el inicio, el drop y la última cola. Para stems, fija origen común y documenta dónde van retornos y procesamiento de bus.
4. Empaqueta el proyecto como `.vdawpack` con sus medios. Reábrelo en una sesión aparte, verifica los samples, dos escenas, el sidechain, el render y un salto que antes fallaba. Describe qué comprobaste y dónde se hizo la prueba. Reporta como pendiente cualquier paridad, latencia o calidad extrema que aún no hayas medido.

## Piano Roll · rejilla, escucha y expresión

### Decide si estás editando el clip o el sonido

| Abre | Úsalo para |
| --- | --- |
| **Clip View** | Editar el clip seleccionado. Los clips MIDI abren el Piano Roll y los de audio abren el editor de audio. |
| **Piano Roll** | Escribir altura, posición, duración, velocidad y articulación de las notas. |
| **Device Chain** | Ajustar el orden del instrumento y de los dispositivos MIDI y de audio de una pista. |
| **Vigilio Synth** | Abrir el sintetizador de la pista y ajustar su patch, modulación, voicing y efectos internos. |

En una pista MIDI editable sin clip, activa **Draw (B)** y pulsa la rejilla. La primera nota crea un clip en el cursor de Arrangement, de hasta dos compases si hay espacio. Deshacer revierte ambos en un paso. Usa **+ Clip MIDI** para empezar con un clip vacío.

En Selección, haz clic en un espacio vacío del clip para colocar el cursor de edición. Haz doble clic para crear una nota o quitar una existente. En Lápiz (**B** cuando el teclado está en modo edición), haz clic o arrastra para pintar. La línea azul de la regla marca el final del clip. Arrastra su borde para dejar sitio antes de escribir más notas. Conserva una copia del motivo cuando quieras probar otra versión con Chop, Legato, Strum o Transformar.

La preescucha utiliza el instrumento de la pista a la que pertenece el clip. Pulsa el teclado lateral para oír una altura. El botón de auriculares controla la preescucha al editar notas. Elige una pista con Vigilio Synth, Drum Rack o un instrumento nativo si quieres oír el MIDI. En Drum Rack, verifica que la nota corresponda a un pad cargado. Si solo falla la interpretación con D/F/G/H, activa **QWERTY** y da foco al instrumento que quieres tocar. Puedes escribir notas aunque la pista esté silenciada. Si el aviso indica **Mute (M)**, comprueba la pista o el bus señalado. El **Solo (S)** del arreglo se conserva mientras tocas o preescuchas notas. Comprueba también el fader.

### Usa una división musical reproducible

| Rejilla | Aplicación |
| --- | --- |
| **1/4** | Empieza con golpes principales, raíces largas o puntos de referencia para el arreglo. |
| **1/8** | Escribe un ostinato, un acompañamiento de corcheas o respuestas con más aire. |
| **1/16** | Programa hats, contratiempos, síncopas del bajo y ediciones de vocal chops. |
| **1/32–1/64** | Dibuja redobles, anticipaciones y adornos finos. Acércate con zoom para distinguir todas las líneas. |
| **1/4 T, 1/8 T y 1/16 T** | Divide el pulso con tresillos. Elige la figura que corresponda a la frase que estás oyendo. |
| **Auto** | Ajusta la división al zoom. Lee la figura que muestra el selector antes de insertar o cuantizar. |
| **OFF** | Coloca o mueve notas libremente con el puntero. Sirve para afinar una interpretación o un arrastre muy pequeño. |

El cambio de rejilla se refleja en el dibujo y en la longitud de las notas nuevas del lápiz. Usa una división fija para compartir una receta o reproducir posiciones exactas. Los atajos Ctrl/Cmd+1 a +4 seleccionan 1/4, 1/8, 1/16 y 1/32 en Vigilio. Ctrl/Cmd+5 selecciona 1/8 T. Usa el desplegable para Auto, OFF y las otras figuras. Ctrl/Cmd + rueda controla el zoom horizontal del editor.

En un compás de **4/4**, 1/16 tiene 16 celdas, 1/8 tiene 8 y 1/32 tiene 32. Los pasos internos de 1/16 se cuentan desde cero. En **3/4** hay 12 semicorcheas, con apoyos en los pasos 0, 4 y 8. En **6/8** hay 12 semicorcheas y puedes frasear como dos grupos de tres corcheas, con apoyos en 0 y 6. Para una receta con tresillos de corchea usa seis subdivisiones por compás en 2/4 y doce en 4/4. Si cambia el compás, revisa el clip y la regla antes de copiar sus pasos.

### Edita acento y expresión en pasadas distintas

1. Escucha el patrón de notas y duraciones. Corrige con **Cuantizar** a la división elegida cuando quieras fijar los ataques. Usa el porcentaje de cuantización y Swing con moderación si necesitas preservar la interpretación.
2. En el carril **VEL**, da más peso a los apoyos y deja los detalles con menos fuerza. En **PROB**, reserva la variación para elementos que pueden faltar durante una pasada. Conserva el ancla del ritmo en cada repetición.
3. Usa **BEND** para un deslizamiento al final de la frase, **CC1** para modulación, **CC64** para sustain, **PRESS** para presión de canal y **CC74** para timbre. En Vigilio Synth, asigna Mod Wheel, presión o timbre en Matrix cuando busques una respuesta audible en un destino específico. Recuerda volver el bend al centro y soltar el sustain antes de la siguiente frase si el arreglo lo pide.
4. Comprueba el canal de las notas y el destino del dispositivo. Escribe los puntos en el carril correspondiente y quítalos con Alt+clic. Escucha desde antes del movimiento y al entrar directamente en el segundo compás. En un clip MIDI importado verifica qué datos trae y qué responde al reproducirlo.
5. Para una armonía, usa notas fantasma como referencia y edita el clip activo. Si el acompañamiento tiene notas largas y el bajo es corto, prueba el mismo patrón con y sin el pedal antes de ajustar el release del instrumento.

## Diseño de instrumentos · de la fuente al arreglo

### Teclados, bajo, percusión y muestras · v240

En pistas nuevas se activa el modo expresivo de cada instrumento. Al abrir una pista antigua puedes activarlo y comparar al mismo nivel. Usa automatización continua solo cuando quieras mover un control durante la nota. El resto de los ajustes se toma en el ataque.

- V-Cumbia Keys. Activa Teclas vivas. En acordeón prueba Movimiento 38 y una curva de Expresión 65 → 90 → 58. El corte, el movimiento, la expresión y el nivel admiten seguimiento continuo. En piano compara pulsaciones suaves y fuertes. Si empiezas en mitad de una nota, se retoma la envolvente en curso. La fase de los osciladores puede variar.
- V-Latin Bass. Activa Pulsación viva. Prueba Caída 45, Mordida 38 y Vel → Sub 42. Escucha con el bombo. Para una base uniforme baja Vel → Sub. Tono, nivel del sub y nivel general admiten curvas continuas.
- V-Percussion. Con Golpe natural prueba Borde 35 y Cuerpo 65 en congas. Sala añade una reflexión corta. Compara 0 y 70 con Humanize en cero para escuchar el ambiente sin cambiar el ataque. Humanize en cero fija la toma. Los redobles y flams avanzan las tomas del instrumento que se golpea.
- V-Sampler. En Sonido activa Filtro expresivo y cruce adaptativo. Prueba Vel → filtro 35 y Tecla → filtro 20. La frecuencia de corte, resonancia y nivel pueden variar durante la nota. Con Loop activo y fundido, una zona WAV ajusta el cruce según la similitud entre sus extremos. Revisa la unión en mono. Un cruce no repara dos extremos en oposición de fase. Sin loop, el modo expresivo suaviza el final del WAV si la nota lo supera.
- Drum Rack. Abre la pestaña Golpe del pad. Prueba Golpe +2 dB, Transición 24 ms y Cola −3 dB. Vel → tono 30 suaviza los agudos en golpes débiles. Vuelve a 0 dB y 0 % para desactivar el procesamiento. Conserva margen para los acentos. Los campos de pad.fx son hitDb, hitMs, tailDb y velTone. Con dos muestras en el mismo rango de velocidad puedes modular Cola y seguir alternando las tomas al tocar en vivo. Se pueden automatizar por golpe, por ejemplo pad:36:tailDb.

### Aire, arco y pulsación · v238

- V-Andes Winds. Activa Soplo natural. Para una zampoña sostenida, prueba Presión 64 → 80 → 57 con seguimiento continuo. Chiff controla el ataque, Aire el soplo sostenido y Turbulencia sus fluctuaciones. Compara notas ligadas con una pausa de 120 ms. Usa CC2 para presión, CC11 para expresión, CC1 para vibrato y CC74 para brillo. En este motor la altura sigue la nota MIDI también en quenacho y toyo.
- V-Andes Strings. Activa Pulsación natural. Para charango, compara Punteo con Repique y usa un acorde con Barrido de 10 ms. La octava exige indicar el tercer orden. Para arpa, compara un bordón con una nota aguda y activa Glissando. Apagado y Variación afectan la pulsación siguiente. Caja, resonancia, brillo y nivel pueden seguir curvas continuas.
- V-Orchestral Strings. Con detalle acústico y Arco vivo activos, mantén una nota acústica durante cuatro segundos. Compara Reataque a 0 y a 50. La inversión del arco depende de la velocidad y de cada intérprete.
- V-Brass y V-Woodwinds. Con Columna de aire activa, compara Proyección a 0 y a 42 mientras subes la presión. Escucha una nota larga a nivel igualado antes de añadir otra capa.
- Los proyectos anteriores sin los nuevos controles conservan su ajuste anterior. Para oír una curva dentro de la nota activa el seguimiento continuo en esa automatización.

### Interpretación y curvas durante la nota · v237

- En el editor de automatización, activa la lectura continua por carril. Deja la lectura al inicio para parámetros de ataque. Comprueba el movimiento con una sola nota larga antes de añadir más capas.
- **V-Chicha Guitar**. Activa Fraseo y Afinación precisa. En Piano Roll prueba dos notas consecutivas con Slide en la segunda y Enlace a 85 ms. Hammer-on sube, Pull-off baja. Para repetir una nota, prueba púa alternada y Variación a 36 %. En modelo Chicha, Trémolo por encima del 15 % repite la púa en semicorcheas. Tono, Vibrato y Vib Rate admiten curvas continuas.
- **V-Guitar Pro**. Usa Cuerda viva y Anticipar ligados para preparar la cuerda del gesto siguiente dentro del clip. La digitación explícita tiene prioridad. Para dos capas de velocidad contiguas de la misma cuerda, técnica y registro, prueba Cruce WAV a 8. Con una sola toma no se generan capas. Tono, Vibrato, Velocidad y anchura estéreo admiten curvas continuas. La expresión MIDI de la nota conserva su prioridad.
- **V-Piano**. En un modelo acústico sintetizado o híbrido, mantén una tecla grave y toca su octava. Compara Acople a 0 y 34 con Simpatía activa. Se refuerzan hasta dos resonancias comunes por ataque. Prueba curvas de brillo, cuerpo, tapa, anchura, balance y registro. El acople no se aplica a una toma WAV pura.
- **Vigilio Synth**. GLOBAL indica el unísono configurado de A, B y C y el límite de notas del teclado. Para medir coste real usa el monitor de rendimiento. En FM con unísono los portadores comparten la profundidad del modulador. La precisión adicional permite ciclos más densos con PM anidada y sincronización intensa.
- Las pistas antiguas que no traen los campos de fraseo, anticipación y acople mantienen esas opciones desactivadas. Actívalas por pista y compara al mismo nivel.

### Vigilio Synth, Drum Rack y V-Sampler

- **Vigilio Synth.** Empieza por el registro y la envolvente de amplitud. Usa OSC A/B/C y mezcla las fuentes según el papel del sonido. Un sub puede empezar con una voz centrada y simple. Para un Reese, reserva la anchura para los medios con diferencias pequeñas de fase, afinación o posición de wavetable. Escucha en mono antes de subir unison o distorsión.
- **Filtros y Matrix.** Haz una asignación por intención. Usa una ENV para dar forma al ataque del filtro y un LFO al tempo para mover el timbre del bajo. Para un macro de transición, asigna recorridos pequeños a cutoff, posición de wavetable o mezcla del efecto y prueba los extremos. Conserva una posición inicial que sirva a la estrofa y una apertura que sirva al drop.
- **FX internos del Synth.** BODE añade desplazamiento de frecuencia, útil para deformar la textura del Reese. Pruébalo en los medios y compara con el sub por separado. La compresión multibanda del Synth puede levantar detalle y ruido entre golpes. Iguala nivel al comparar DISTORTION, COMPRESSOR u OTT y ajusta el efecto con toda la mezcla sonando.
- **Drum Rack.** Empieza con kick, snare y hats. En cada pad elige sample o generador nativo, recorta al ataque y ajusta la cola con el resto del kit. Usa capas por velocidad para cambiar de timbre con la fuerza y round-robin para evitar repeticiones idénticas. Usa choke para cerrar un hat abierto. Para redobles con Ratchet, comprueba los cuatro golpes y vuelve a escuchar el patrón al editar o borrar la celda.
- **V-Sampler.** Carga WAV y verifica raíz, zona de nota y de velocity, recorte y loop. Detecta la raíz sobre una porción estable y afina al oído con el acorde. En una textura extendida, prueba un loop corto y escucha su unión. Usa round-robin por grupo cuando tengas tomas alternativas de la misma nota. Para un chop de voz, escucha primero el inicio y el final de la zona para que la consonante siga entrando a tiempo.

### Instrumentos regionales con intención musical

| Instrumento | Prueba en una frase de dos compases |
| --- | --- |
| **V-Chicha Guitar** | Escribe un punteo breve y reserva el siguiente apoyo para la voz o el órgano. Prueba pastilla Bridge, trémolo y un toque de Spring o Tape en V-Amp. Para comparar dos ajustes toma como referencia el mismo punteo con igual nivel. |
| **V-Andes Winds** | Usa Quena para una melodía con respiración y Zampoña para respuestas cortas. Prueba Chiff en la entrada y deja silencios entre frases. Para Zampoña, comprueba cómo reparte los ataques Ira/Arca antes de mezclar el estéreo. |
| **V-Andes Strings** | Usa Charango para el rasgueo y Arpa Andina para un arpegio de respuesta. Reduce el solapamiento de ambas partes cuando la melodía esté en el mismo registro. |
| **V-Cumbia Keys** | Coloca órgano o piano a contratiempo. Usa brass o lead para contestar al punteo. Si quieres variar el ataque de Piano u Organ, revisa el modo que habilita esa perilla. |
| **V-Latin Bass** | Alterna una raíz corta en el apoyo con una anticipación hacia la siguiente armonía. Prueba Finger para una línea redonda, Pick para ataque y Synth Bass para una base más regular. |
| **V-Percussion Engine** | Usa un golpe de referencia y dos articulaciones de respuesta. Por ejemplo, empieza con timbal macho 38, cáscara 40 y güiro largo 42 en el mapa de fábrica. Comprueba el nombre del golpe en Piano Roll y deja la variación de velocity para la percusión secundaria. |
| **V-Amp & Pedalboard** | Úsalo en guitarra o material que deba asumir su color. Filtra o modula la frase con Wah o Phaser cuando aporte movimiento. Añade Tape o Spring para profundidad y calibra **Salida** al comparar. |

Usa preescucha y confirma el instrumento cargado antes de programar. Si el DAW muestra el nombre de la articulación, úsalo junto al número MIDI para evitar confundir una octava de etiqueta con otra nota.

## Mezcla por función · decisiones sobre la cadena

| Lo que oyes | Prueba primero | Escucha para decidir |
| --- | --- | --- |
| Kick y bajo se tapan | Baja la cola que invade. Revisa polaridad y tiempo. Configura sidechain en Glue o una curva en Shaper 3B cuando haga falta. | El ataque del kick debe distinguirse y el bajo debe volver a tiempo para la nota siguiente. |
| Reese áspero o poco definido | Aísla bandas con V-Multiband Drive. Aplica Saturator en la capa que aporta armónicos. Usa Utility para comprobar centro, anchura y graves en mono. | Compara la misma frase con y sin proceso a nivel similar. Busca definición en altavoces pequeños y estabilidad en mono. |
| Caja demasiado plana o platillos agresivos | Prueba V-Transient para ataque o cola. Usa EQ Eight o V-De-Esser si el problema está en una zona concreta. | La caja sigue clara a nivel bajo y las eses o platos dejan espacio al resto de la mezcla. |
| Voz y guitarra comparten demasiado espacio | Ajusta primero arreglo y niveles. Usa un envío común para cohesión y Track Delay & Space en la pista cuando quieras un efecto propio. | La voz conserva palabras y consonantes. El delay aparece en los huecos del arreglo. |
| Falta cuerpo al bus de percusión | Empieza con V-Compressor a poca reducción. Si necesitas conservar la pegada seca, prueba Dry/Wet o una rama seca y otra procesada en Parallel FX Rack. | Compara con nivel igualado. Si el bus se vuelve más fuerte pero borra ataques, reduce la compresión o la mezcla. |

En Arrangement, automatiza un gesto audible, como abrir el envío de delay al final de la frase o bajar el filtro del Reese durante la introducción. Reproduce desde antes de la curva y desde dentro de ella. Conserva el punch del drop ajustando primero mezcla y dinámicas de pista. Antes de exportar, usa **REF A/B**, mono y medidores del Master. Compara el render y documenta True Peak y LUFS del rango entregado.

## Taller reproducible · dos compases de batería y sub

Abre una sesión de prueba en **4/4**. Este lote local crea dos pistas editables a **174 BPM** desde el primer compás. Trabaja en una copia si ya hay una canción con otro tempo. En **Producción programable → Planes**, pega el bloque, pulsa **Previsualizar lote** y revisa la creación de dos pistas y dos clips antes de **Aplicar lote**.

~~~json
{
  "version": 1,
  "operations": [
    {"op":"project.tempo","args":{"bpm":174}},
    {"op":"track.create","args":{"id":"taller-drums","name":"Batería · motivo A","instrument":"drum"}},
    {"op":"clip.create","args":{"id":"taller-beat","trackId":"taller-drums","name":"Batería · 2 compases","start":0,"bars":2}},
    {"op":"midi.pattern","args":{"clipId":"taller-beat","pitch":36,"steps":16,"hits":[0,10],"bars":2,"velocity":102,"accents":[0],"accentVelocity":116}},
    {"op":"midi.pattern","args":{"clipId":"taller-beat","pitch":38,"steps":16,"hits":[4,12],"bars":2,"velocity":105,"accents":[12],"accentVelocity":114}},
    {"op":"midi.pattern","args":{"clipId":"taller-beat","pitch":42,"steps":16,"hits":[2,6,9,14],"bars":2,"velocity":62,"accents":[6,14],"accentVelocity":79}},
    {"op":"track.create","args":{"id":"taller-sub","name":"Sub · Fa y Mib","instrument":"serum"}},
    {"op":"synth.preset","args":{"trackId":"taller-sub","preset":"sub"}},
    {"op":"clip.create","args":{"id":"taller-sub-midi","trackId":"taller-sub","name":"Sub · llamada y respuesta","start":0,"bars":2}},
    {"op":"midi.add","args":{"clipId":"taller-sub-midi","notes":[{"p":29,"s":0,"d":3,"v":100},{"p":29,"s":7,"d":2,"v":92},{"p":32,"s":12,"d":2,"v":96},{"p":29,"s":16,"d":3,"v":100},{"p":27,"s":22,"d":3,"v":91},{"p":29,"s":28,"d":2,"v":97}]}}
  ]
}
~~~

1. Verifica que el kick, la caja y el hat del kit correspondan a MIDI 36, 38 y 42. Si tu kit usa otro mapa, cambia las tres alturas.
2. En el segundo compás, retira el último hat para dejar aire o cámbialo a una respuesta de 1/32. Ajusta su duración con la nueva rejilla y escucha antes de cuantizar el resto.
3. Escucha el sub en mono. Prueba acortar la primera nota si el ataque del kick pierde definición. Luego decide si vale la pena añadir sidechain. Para desarrollar el drop, duplica la idea y crea una capa Reese con registro medio y más movimiento.
4. En Session separa una escena base, una variación y una salida. En Arrangement usa la variación para cerrar una frase y deja una pausa antes de volver al motivo. Revisa el primer golpe tras cada transición.
5. Si vas a entregar el taller, guarda el proyecto editable y exporta un WAV de referencia. Para stems, usa un origen común y decide si el espacio compartido se entrega como retorno o queda incluido según el modo de exportación.

## Control de calidad antes de entregar

| Comprueba | Prueba breve |
| --- | --- |
| Edición | Abre dos clips MIDI, verifica instrumento, rejilla, duración de las notas nuevas y respuesta de los carriles. |
| Reproducción | Arranca antes de la transición, desde mitad del drop y desde una escena. Escucha ataques, colas, articulaciones y modulación. |
| Fuentes y decisiones reversibles | Reabre los presets, zonas y samples usados. Etiqueta el MIDI fuente y los prints pre/post-FX. Guarda una revisión editable previa a Flatten. |
| Mixer y referencias | Escucha la mezcla y el grave en mono. Iguala nivel al comparar con REF A/B y revisa buses, detector de sidechain, A/B de envíos y colas. |
| WAV y stems | Reimporta el render. Comprueba origen, rango, sample rate, bit depth, picos y final de las colas. Distingue entre un stem de pista, un stem de bus, un premaster y el master final. |
| Proyecto portable | Exporta .vdawpack con sus medios y reábrelo aparte. Comprueba zonas, sidechain, dos clips representativos y un render corto. |

Si una prueba falla, localiza primero si afecta al patrón, al instrumento, al ruteo o al archivo renderizado. Cambia una variable por vez y vuelve a escuchar el mismo tramo.

## Producción limpia · de la orden musical a la entrega

- **Antes de construir.** Define género, BPM, métrica, tonalidad o centro tonal, duración, papel de la voz y qué pistas deben quedar editables. Escoge un motivo, una respuesta y una transición. Empieza con fuentes nativas cuando se puedan diseñar. Usa muestras para materiales que realmente las necesitan, como una interpretación vocal o un break licenciado. Si el encargo pide usar la voz del usuario, deja al menos una frase completa e inteligible y usa otra pista para sus chops.
- **Cuando tengas MCP.** Lee `get_project_summary` y busca solo la capacidad necesaria con `get_capabilities` o `search_parameters`. Obtén IDs con `query_production` sobre `project.tracks`, `project.clips`, `project.media`, `track.inspect` o `device.inspect`. Usa los rangos y permisos de la sesión. Ejecuta cada bloque musical como un lote de `execute_batch`. Si queda en vista previa, revisa el diff y espera la confirmación de Vigilio antes de darlo por aplicado. Usa Code Mode para componer las mismas operaciones publicadas. Si MCP no está conectado, usa **Producción programable → Planes** y el mismo JSON.
- **Escucha y edición.** Con permiso de workspace, `workspace.clip` abre el clip real en Piano Roll o el editor de audio. Con permiso de transporte, `transport.play` reproduce desde un compás contado desde cero. En un lote con `after`, abre primero el clip y deja Play al final. El estado de transporte confirma que comenzó la reproducción. Para afirmar que una mezcla se escuchó hace falta acceder al audio.
- **Diferencia toma de variación.** Para seis grooves, construye seis clips con kick, caja, ghosts, hats y percusión editables. Cambia la síncopa del kick, la longitud de los silencios, la respuesta de caja y los acentos. Conserva un pulso reconocible. Desarrolla uno en Arrangement y escucha las demás versiones en Session. Asegúrate de que el nombre del clip, su posición y su pista identifican cada groove.
- **Vigilio instalado y compilaciones experimentales.** Verifica capacidades antes de aplicar una receta que dependa de semilla global, Synth Hi-Fi Lab o Internal FX Platinum Lab. Las compilaciones de prueba pueden ofrecer operaciones diferentes. En la instalación habitual, si debes entregar la misma interpretación de un elemento aleatorio, imprime el audio con Bounce, conserva el MIDI fuente y compara los dos en el mismo rango.

### Decisiones de instrumento que cambian el resultado

| Fuente | Primer movimiento y prueba auditiva |
| --- | --- |
| Vigilio Synth | En un Reese, dedica una capa al sub centrado y otra al registro medio. Prueba una ruta LFO → posición de wavetable o cutoff. Congela o haz Bounce a una copia editable para comparar una variación concreta. |
| Drum Rack | En el kick, elige primero el cuerpo y su caída. En la caja separa ataque, cuerpo y textura cuando aporten algo audible. Alinea el inicio de las capas. Prueba en mono y revisa choke en los hats. Con un pad ruteado a otro bus, verifica qué recibe el return y hace falta exportar. |
| V-Sampler | Para un chop usa una zona con nota raíz, límite y modo de reproducción deliberados. Para un instrumento reparte notas y capas por velocity. Comprueba ambos extremos del loop, las transiciones entre zonas y los saltos del Round Robin. |
| V-Chicha Guitar y V-Andes Strings | Da al punteo una respuesta y espacio para la cola. En charango distingue los rasgueos de los ataques individuales. Usa V-Amp cuando ayude a definir la púa y compáralo a volumen similar. |
| V-Andes Winds y V-Cumbia Keys | Da aire entre frases de quena. Reserva vibrato o articulación fuerte para notas largas. Usa el órgano o acordeón para responder a la voz y prueba el registro antes de ecualizar. |
| V-Latin Bass y V-Percussion | Escribe el tumbao y la percusión alrededor de la misma clave rítmica. Elige articulaciones y acentos que se distingan en el groove. Comprueba que bajo, bombo y percusión grave no compitan. |

### Volver de una decisión de mezcla

El **lápiz con número** resume los cambios desde la referencia del instrumento o dispositivo. En **EQ Eight**, la vista de cambios identifica las bandas en la cadena y en la ventana flotante. **Ver** enfoca la banda. **Restaurar** recupera solo esa banda. Ejemplo: si cambiaste Banda 1 de 80 a 115 Hz y Banda 4 de 0 a −1,5 dB, prueba restaurar únicamente Banda 4 mientras escuchas el mismo pasaje. El contador mide diferencias de configuración, no calidad sonora.

## Taller reproducible · chicha instrumental con bus y automatización

Sesión de prueba en **4/4**, **102 BPM**, La menor. Cuatro compases sobre Am, F, C y G, con **V-Chicha Guitar**, **V-Cumbia Keys** y **V-Latin Bass**. El punteo y el órgano comparten un bus. El bajo va al Master. La Banda 1 de EQ Eight delimita el punteo y la Banda 4 introduce un recorte suave. La automatización da una respuesta al órgano al final de la frase. El lote usa fuentes nativas y se puede ejecutar en un proyecto vacío.

~~~json
{
  "version": 1,
  "operations": [
    {"op":"project.tempo","args":{"bpm":102}},
    {"op":"track.create","args":{"id":"guia-regionales","name":"BUS · Regionales","instrument":"bus"}},
    {"op":"track.create","args":{"id":"guia-punteo","name":"Punteo · V-Chicha Guitar","instrument":"vguitar"}},
    {"op":"track.create","args":{"id":"guia-organo","name":"Contratiempo · V-Cumbia Keys","instrument":"vkeys"}},
    {"op":"track.create","args":{"id":"guia-tumbao","name":"Tumbao · V-Latin Bass","instrument":"vbass"}},
    {"op":"instrument.configure","args":{"trackId":"guia-punteo","values":{"model":"chicha","pickBright":64,"vibrato":15,"stringNoise":12}}},
    {"op":"instrument.configure","args":{"trackId":"guia-organo","values":{"model":"organ","cutoff":4800,"release":130,"gain":62}}},
    {"op":"instrument.configure","args":{"trackId":"guia-tumbao","values":{"model":"finger","tone":1600,"decay":290,"subBoost":10}}},
    {"op":"track.mix","args":{"trackId":"guia-punteo","busId":"guia-regionales","values":{"vol":0.42,"pan":-0.12}}},
    {"op":"track.mix","args":{"trackId":"guia-organo","busId":"guia-regionales","values":{"vol":0.24,"pan":0.15}}},
    {"op":"track.mix","args":{"trackId":"guia-tumbao","values":{"vol":0.43,"pan":0}}},
    {"op":"effect.add","args":{"trackId":"guia-punteo","id":"guia-punteo-eq","type":"eq8"}},
    {"op":"effect.eqBand","args":{"trackId":"guia-punteo","deviceId":"guia-punteo-eq","band":1,"values":{"on":true,"t":"highpass","f":115,"q":0.71}}},
    {"op":"effect.eqBand","args":{"trackId":"guia-punteo","deviceId":"guia-punteo-eq","band":4,"values":{"on":true,"t":"peaking","f":2750,"g":-1.5,"q":1.1}}},
    {"op":"clip.create","args":{"id":"guia-clip-punteo","trackId":"guia-punteo","name":"Punteo · Am F C G","start":0,"bars":4}},
    {"op":"midi.add","args":{"clipId":"guia-clip-punteo","notes":[{"p":69,"s":0,"d":1.75,"v":105},{"p":72,"s":3,"d":1,"v":86},{"p":76,"s":6,"d":2,"v":105},{"p":74,"s":9,"d":1.6,"v":91},{"p":72,"s":13,"d":1,"v":79},{"p":69,"s":16,"d":2,"v":96},{"p":72,"s":20,"d":1,"v":86},{"p":77,"s":23,"d":2.5,"v":106},{"p":76,"s":27,"d":1,"v":90},{"p":72,"s":30,"d":1.5,"v":82},{"p":67,"s":32,"d":1.6,"v":91},{"p":72,"s":35,"d":1,"v":86},{"p":76,"s":38,"d":2,"v":103},{"p":79,"s":42,"d":1.5,"v":105},{"p":76,"s":46,"d":1,"v":83},{"p":74,"s":48,"d":1.5,"v":97},{"p":71,"s":51,"d":1.2,"v":91},{"p":67,"s":54,"d":1.5,"v":94},{"p":69,"s":60,"d":2,"v":104}]}},
    {"op":"clip.create","args":{"id":"guia-clip-organo","trackId":"guia-organo","name":"Órgano · contratiempos","start":0,"bars":4}},
    {"op":"midi.add","args":{"clipId":"guia-clip-organo","notes":[{"p":57,"s":4,"d":1.25,"v":67},{"p":60,"s":4.12,"d":1.25,"v":69},{"p":64,"s":4.24,"d":1.25,"v":71},{"p":57,"s":12,"d":1.25,"v":76},{"p":60,"s":12.12,"d":1.25,"v":78},{"p":64,"s":12.24,"d":1.25,"v":80},{"p":57,"s":20,"d":1.25,"v":67},{"p":60,"s":20.12,"d":1.25,"v":69},{"p":65,"s":20.24,"d":1.25,"v":71},{"p":57,"s":28,"d":1.25,"v":76},{"p":60,"s":28.12,"d":1.25,"v":78},{"p":65,"s":28.24,"d":1.25,"v":80},{"p":55,"s":36,"d":1.25,"v":67},{"p":60,"s":36.12,"d":1.25,"v":69},{"p":64,"s":36.24,"d":1.25,"v":71},{"p":55,"s":44,"d":1.25,"v":76},{"p":60,"s":44.12,"d":1.25,"v":78},{"p":64,"s":44.24,"d":1.25,"v":80},{"p":55,"s":52,"d":1.25,"v":67},{"p":59,"s":52.12,"d":1.25,"v":69},{"p":62,"s":52.24,"d":1.25,"v":71},{"p":55,"s":60,"d":1.25,"v":76},{"p":59,"s":60.12,"d":1.25,"v":78},{"p":62,"s":60.24,"d":1.25,"v":80}]}},
    {"op":"clip.create","args":{"id":"guia-clip-tumbao","trackId":"guia-tumbao","name":"Bajo · tumbao","start":0,"bars":4}},
    {"op":"midi.add","args":{"clipId":"guia-clip-tumbao","notes":[{"p":45,"s":0,"d":3.25,"v":105},{"p":57,"s":6,"d":1.5,"v":84},{"p":52,"s":10,"d":2,"v":96},{"p":45,"s":14,"d":1,"v":83},{"p":41,"s":16,"d":3.25,"v":105},{"p":53,"s":22,"d":1.5,"v":84},{"p":48,"s":26,"d":2,"v":96},{"p":41,"s":30,"d":1,"v":83},{"p":48,"s":32,"d":3.25,"v":105},{"p":60,"s":38,"d":1.5,"v":84},{"p":55,"s":42,"d":2,"v":96},{"p":48,"s":46,"d":1,"v":83},{"p":43,"s":48,"d":3.25,"v":105},{"p":55,"s":54,"d":1.5,"v":84},{"p":50,"s":58,"d":2,"v":96},{"p":43,"s":62,"d":1,"v":83}]}},
    {"op":"automation.write","args":{"trackId":"guia-organo","target":"vol","points":[{"bar":0,"value":24,"shape":"linear"},{"bar":2,"value":24,"shape":"linear"},{"bar":3.5,"value":30,"shape":"s"},{"bar":4,"value":24,"shape":"linear"}]}}
  ]
}
~~~

1. Escucha los cuatro compases a nivel bajo. Si el punteo pierde articulación en el tercer compás, baja primero el órgano o cambia su octava. Ajusta EQ solo si sigue tapando la guitarra.
2. Crea otra frase en la que cambie el final del punteo. Conserva el patrón del bajo para que el cambio se oiga como respuesta. Haz que el último compás deje una pausa clara para la siguiente sección.
3. Para sumar percusión, selecciona articulaciones de V-Percussion o pads del Drum Rack. Empieza con una guía de tiempo y una respuesta. No dupliques el bajo con percusión grave por defecto.
4. En la entrega, conserva los tres clips y el bus. Exporta una referencia y reimpórtala para comprobar que los ataques y la transición caen en el lugar esperado.

## Comprobación final · mezcla y archivos que sí puedes entregar

| Pasada | Comprueba |
| --- | --- |
| Arreglo y voz | Escucha una frase completa, la transición más importante y el cierre. Las palabras clave deben permanecer inteligibles. El chop responde, contrasta o sirve de gancho. |
| Balance y grave | Ajusta niveles antes de sumar procesadores. Comprueba kick y bajo juntos, en mono y a nivel bajo. Si hay cancelación o mascaramiento, corrige timing, fase, cola o registro antes de ecualizar por costumbre. |
| Procesadores | Prueba EQ Eight, Glue, V-De-Esser, Shaper 3B, V-Multiband Drive o Saturator solo donde resuelvan algo audible. Compara a nivel igualado. En sidechain verifica que el detector sea la pista correcta y que su audio no se sume por otra ruta. |
| Master | Usa REF A/B con nivel igualado y comprueba True Peak, LUFS, centro y anchura. Define el techo según la entrega. Si el limitador recorta la pegada, vuelve al balance y a los buses. |
| Archivos | Entrega proyecto editable, WAV y, si se piden, stems desde un origen común. Un premaster flotante y un master final tienen propósitos distintos. Para reproducir la sesión en otro navegador, guarda .vdawpack y abre una copia para verificar medios, loops y zonas. |

Cuando la revisión es asistida, indica qué se hizo y qué se verificó. Reporta los medidores obtenidos con el rango analizado. Una medición corta de `master.analyze` sirve para revisar el tramo medido. La medición de la canción completa se toma del render final.

## Certificación de producción y control de entrega

Si tu compilación ofrece **Certificación de producción**, abre ese comando desde la paleta. En las demás revisiones usa **Vigilio Engine Lab**. Ejecuta el diagnóstico rápido antes de la entrega y revisa los medios faltantes. El diagnóstico comprueba integridad local y orden de eventos sintéticos. Consulta el informe de la compilación para conocer la aprobación real de cada prueba.

Si el esquema de `run_diagnostics` de tu MCP personal publica el argumento `certification`, usa `{"certification":true}` para consultar la matriz de la compilación. El permiso `analysis` habilita la lectura. Para comprobar la sesión actual usa `run_diagnostics` sin argumentos. Conserva las decisiones de mezcla y el historial del proyecto en el DAW.

**Ejemplo DnB.** Escoge dos compases con kick, caja principal y ghost notes. Revisa el nivel del Drum Rack y del bus antes de sumar el sub del Vigilio Synth. Ajusta los efectos nativos por función y comprueba el balance en mono. Exporta dos veces el mismo rango con la misma frecuencia de muestreo y ajustes. Si hay dither o variación, documenta sus valores y usa una prueba adecuada a esa configuración. Para una ruta determinista compara las muestras y guarda el residuo.

**Ejemplo vocal.** Conserva la toma original y separa la voz continua de los chops en pistas dedicadas. Escucha fades, consonantes y colas. Guarda un premáster sin el limitador final y compara los stems con la mezcla cuando sus puntos de captura y su ruteo permitan una comparación equivalente. Registra el formato, los canales y el rango exportado.

**Ejemplo de auditoría.** Guarda el proyecto portable, ábrelo en una sesión de prueba, localiza todos los medios y vuelve a exportar el fragmento crítico. Adjunta versión, frecuencia, ruta o preset, resultado medido y tolerancia. Una decisión NO-GO impide anunciar la certificación de la compilación. Puedes seguir evaluando la canción y documentar sus entregables por separado.

## Catálogo musical y diseño de producciones distintas

### Diseña una identidad antes de crear pistas

Escoge un motivo de pocas notas, un gesto rítmico, una fuente principal y una forma de contraste entre secciones. Si haces varias canciones, anota esas cuatro decisiones por tema. Cambia la célula rítmica, la distribución de silencios, la envolvente del instrumento y la función de los efectos entre versiones. Cambiar solamente BPM, tonalidad o preset suele conservar la misma huella musical.

| Dirección | Rítmica | Identidad sonora | Evolución |
| --- | --- | --- | --- |
| DnB con batería seca | Kick de respuesta en el segundo compás y caja estable. Ghost notes en dos velocidades. | Drum Rack sintético, sub limpio y un bajo corto con ataque definido. | Primer drop con huecos. Segundo drop con respuesta armónica y un fill reservado al final de la frase. |
| DnB atmosférico con voz | Break con acentos desplazados, hats discretos y espacio durante la frase vocal. | Voz continua en la primera sección, V-Sampler para respuestas y un pad con ataque lento. | Pasa de voz cercana a chops espaciados, con un compás de descanso antes de regresar a la voz. |
| Chicha o cumbia instrumental | Bajo sincopado, percusión de apoyo y una respuesta al final del motivo. | V-Chicha Guitar como voz principal, V-Cumbia Keys para acordes y V-Andes Winds como respuesta. | Propón un motivo, cámbiale el final durante la respuesta y reserva la duplicación a la llegada del estribillo. |
| Half-time con contraste de registros | Caja espaciosa, subdivisiones cortas en transiciones y silencios en el bajo. | Dos patches de Vigilio Synth con envolventes y materiales distintos, sub separado y V-Amp para la capa media. | Alterna preguntas y respuestas. Cambia también la duración y la articulación para que cada voz tenga un papel. |

Trabaja primero en clips de 2 a 4 compases. Usa Session para escuchar alternativas, Arrangement para decidir cuándo aparecen y Piano Roll para corregir duración, velocity y microtiempo. Conserva un patrón de referencia y crea variaciones con una intención audible. Al comparar secciones, nivela sus salidas y comprueba si se distinguen por fraseo y timbre.

### Instrumentos nativos en una sesión real

| Instrumento | Ejemplo de uso |
| --- | --- |
| Vigilio Synth · `serum` | Crea un sub de fundamental estable y otro patch para el medio. En el medio varía posición de wavetable, modulación y tiempo de caída entre pregunta y respuesta. Evalúa el resultado con el sub en mono. |
| Drum Rack · `drum` | Crea kick, caja, ghost y hat como pads separados. Usa síntesis para el cuerpo y una muestra con un ataque distinto cuando ayude. Corrige nivel, afinación y duración de cada pad antes de procesar el bus. |
| V-Chicha Guitar · `vguitar` | Compón una línea de punteo con dos terminaciones. Variar el ataque y la duración entre notas ligadas y apagadas ayuda a expresar la frase. Coloca el espacio en la cola de la respuesta. |
| V-Guitar Pro · `vguitarpro` | Crea una guitarra independiente. Selecciona un perfil con `model`, usa `picking` para la técnica por defecto y `division` para los repiques. Prueba primero el sonido directo. Los parámetros de amplificación se leen al iniciar la cadena. |
| V-Piano · `vpiano` | Usa `native.bank` para elegir entre 60 sonidos. En `instrument.configure` ajusta `model`, `curve`, `dynamics` y `release`. En `midi.expression` usa `pedal`, `sostenuto` y `soft`. CC64 de 1 a 63 da medio pedal y 64–127 sostiene. Las muestras son opcionales. El mapa manual usa C4 = MIDI 60. |
| V-Orchestral Strings · `vorchestra` | Busca en `native.bank` los géneros `chamber`, `score` y `pulse`. En `instrument.configure` elige `violin`, `viola`, `cello`, `doubleBass`, `electricViolin`, `violins`, `violas`, `cellos`, `basses` u `orchestra`. En `midi.add` usa `art` para sustain, legato, staccato, spiccato, pizzicato, tremolo, portamento, glissando, harmonics, colLegno, ponticello o tasto. El tutti dobla la altura escrita según el registro. Escribe las voces del acorde en MIDI. |
| V-Woodwinds · `vwoodwinds` | Busca `native.bank` por `family: vwoodwinds` y géneros `jazz`, `chamber` o `fun`. En `instrument.configure` usa `altoSax`, `tenorSax`, `baritoneSax`, `sopranoSax`, `flute`, `clarinet`, `bassClarinet`, `piccoloFlute`, `oboe`, `bassoon` o `englishHorn`. Para `midi.add` usa `art` por nota con sustain, legato, staccato, marcato, scoop, fall, growl, flutter, trillHalf, trillWhole o doit. |
| V-Brass · `vbrass` | Metales sintetizados. Busca `native.bank` por `family: vbrass` y `genre: sal`, `bol` o `fun`. Elige modelo con `instrument.configure`. En `midi.expression`, `breath` (CC2) o presión de canal modulan el soplo, `expression` (CC11) el nivel y `timbre` (CC74) el brillo. En `midi.add` usa `art` por nota para sustain, staccato, marcato, legato, scoop, fall, doit, growl, flutter, shake o rip. |
| V-Andes Winds · `vwinds` | Escribe una frase con respiración y respuesta escalonada. Ajusta el aire y el vibrato para que la nota sostenida se abra al final del gesto. |
| V-Andes Strings · `vstrings` | Apoya las cadencias con pulsos cortos y acentos. Deja que el cuerpo de las notas largas aparezca solamente en la última repetición. |
| V-Cumbia Keys · `vkeys` | Define los acordes con pequeñas inversiones. Alterna acordes abriéndose en el verso con respuestas más cortas durante la melodía. |
| V-Latin Bass · `vbass` | Programa anticipaciones y nota de paso al final de frase. Ajusta ataque y duración en contexto con el kick. Deja espacio cuando la percusión necesita destacar. |
| V-Percussion Engine · `vperc` | Alterna golpes de llamada y respuesta. Cambia velocity y afinación dentro del papel de cada golpe. Revisa el pulso antes de añadir variación adicional. |
| V-Sampler Engine · `vsampler` | Duplica una frase de voz en zonas para disparar consonante, vocal y final de palabra por separado. Mantén la voz continua en su pista. Crea una respuesta original mediante el orden de las zonas, afinación y silencios. |

### Efectos nativos con una decisión audible

| Dispositivo | Ejemplo de uso y verificación |
| --- | --- |
| EQ Eight · `eq8` | Haz espacio a la voz con un recorte moderado en la banda que compite con ella. Compara con bypass a nivel igualado. Inspecciona las bandas y su modo antes de editar un EQ existente. |
| V-Compressor · `comp` | Ajusta umbral, ratio, ataque y release en el bus de batería. Conserva el golpe inicial y comprueba que el release termina con el pulso deseado. |
| Gate / Expander · `gate` | Reduce el fondo entre frases con un piso moderado. Escucha la cola y las respiraciones antes de acortar el release. |
| V-De-Esser · `deesser` | Localiza el rango de sibilancia y ajusta la reducción en contexto. Escucha las palabras con consonantes fuertes y comprueba que siguen articuladas. |
| Saturator · `sat` | Sube drive en la capa media del bajo, compensa salida y compara. Conserva la fundamental en su propia ruta cuando quieras una base estable. |
| V-Transient · `trans` | Prueba más ataque en la caja principal y menos sustain en la capa de textura. Revisa el bus combinado. |
| Track Delay & Space · `trackfx` | Abre el espacio al terminar una frase. Ajusta retorno o mezcla y escucha que la cola deja entrar el siguiente golpe. |
| V-Multiband Drive · `mb` | Aplica la mayor parte del tratamiento al rango medio del bajo. Comprueba la relación de las bandas cerca del crossover antes de aprobarlo. |
| Shaper 3B · `shaper` | Asigna ritmos distintos por banda cuando los controles de la instancia lo permitan. Mantén el grave estable y usa el movimiento para señalar cambios de sección. |
| Utility · `util` | Iguala ganancia y revisa compatibilidad mono. Repite la comparación tras un cambio de anchura. |
| V-Amp & Pedalboard · `amp` | Haz una respuesta de guitarra con una cadena más agresiva y ganancia compensada. Contrasta con la estrofa limpia y comprueba el rango medio. |
| MIDI Scale / Chord / Arp · `midifx` | Empieza con un motivo original. Usa la escala para limitar notas, el acorde para el voicing y el arpegio para una sección concreta. Comprueba el MIDI resultante y cuándo ocurre cada acento. |
| Parallel FX Rack · `rack` | Conserva una rama limpia y otra de textura, mezcla al mismo nivel y revisa polaridad o pérdida de cuerpo. Edita las ramas y sus dispositivos a partir del estado real. |

### Dos contrastes listos para probar

Aplica cada grupo de valores sobre una copia de un preset en su familia. Son ajustes parciales para una prueba A/B. Conserva el resto del estado, iguala nivel y cambia una decisión de fraseo junto con el timbre.

| Familia y control | Variante A | Variante B | Frase que puedes probar |
| --- | --- | --- | --- |
| Vigilio Synth · `Amode`, `Awave`, `Apos`, `Auni`, `Adet` | 0, 1, 18, 1, 0 | 0, 2, 64, 3, 22 | A para una llamada ligada de dos notas. B para una respuesta sincopada en el rango medio. |
| V-Chicha Guitar · `model`, `pickBright`, `sustain`, `strumMs` | chicha, 72, 74, 10 | muted, 46, 38, 5 | A para la melodía en notas separadas. B para el apoyo corto entre pulsos. |

### Consulta controles reales antes de escribir un plan

Usa `get_capabilities` con `{"catalog":true}` para descubrir instrumentos, dispositivos y operaciones de la instalación. Consulta `search_parameters` con `{"family":"synth","query":"cutoff","limit":32}` para localizar un parámetro publicado. Avanza con el valor de `next` hasta que sea nulo. `inspect_track` e `inspect_device` sirven para comprobar valores, modulación, bandas y cadenas de la instancia real. Para zonas del sampler, consulta `sampler.zones` mediante `query_production`. Mantén identificadores y valores del proyecto, compara con el estado anterior y usa lotes pequeños cuando vayas a escuchar el resultado de cada cambio.

La tabla siguiente reproduce el registro público de la compilación. Tipo, límites, paso, valor inicial, opciones y banderas aparecen cuando el registro los publica. Revisa también las operaciones estructuradas. Las curvas, las rutas, los mapas del Synth, las capas de pad, las zonas, las bandas del EQ y los dispositivos dentro de ramas pueden tener su propio contrato. En versiones distintas consulta de nuevo el registro antes de aplicar valores.

### Referencia publicada de parámetros

1246 parámetros de 50 familias en v286. Los nombres se muestran en español. Para FILTER FX se indican solo las cuatro opciones dentro del rango válido. El guion indica un atributo que el registro no publica.

En OSC A/B/C, Forma → Motor FM o Filo PM prepara un solo oscilador. Toca otra nota. AMOUNT determina profundidad y WT POS mezcla el segundo armónico del modulador. RATIO HD es entero de 1 a 16. Empieza con A en FM HD, ratio 2, Amount 58, pos 17 y Sub una octava abajo. En Width, prueba Centro con cinco voces. Lineal conserva el espaciado original. Peine desplaza muescas y Metal refleja los parciales alrededor de M POS. En Matrix, Σ voz estima el resultado conjunto antes del suavizado. No es un medidor de señal.

#### Vigilio Synth · synth · 323

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Aon | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| Amode | MOTOR | number | 0 a 7 | 1 | 0 | 0 = WT · 1 = SAMPLE · 2 = GRANULAR · 3 = SPECTRAL · 4 = ADDITIVE · 5 = MULTI · 6 = FM HD · 7 = PM HD | No | No |
| AratioHD | RATIO | number | 1 a 16 | 1 | 2 | — | No | No |
| AspreadMode | Distribución unison | number | 0 a 3 | 1 | 0 | 0 = Lineal · 1 = Centro · 2 = Extremos · 3 = Curva S | No | No |
| Awave | WT | number | 0 a 5 | 1 | 0 | 0 = Basic Shapes · 1 = Harmonic Morph · 2 = Digital Growl · 3 = Hollow · 4 = Bright Stack · 5 = Custom WAV | No | No |
| AbasicExact | Basic Shapes · posiciones exactas | number | 0 a 1 | 1 | 0 | — | No | No |
| Aoct | OCT | number | -3 a 3 | 1 | 0 | — | Sí | Sí |
| Asemi | SEM | number | -12 a 12 | 1 | 0 | — | Sí | Sí |
| Afine | FIN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| Apitch | PITCH | number | -24 a 24 | 0.05 | 0 | — | Sí | Sí |
| Apos | WT POS | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| Auni | UNISON | number | 1 a 16 | 1 | 1 | — | No | No |
| Awidth | WIDTH | number | 0 a 100 | 1 | 80 | — | Sí | Sí |
| Adet | DETUNE | number | 0 a 100 | 1 | 18 | — | Sí | Sí |
| Ablend | BLEND | number | 0 a 100 | 1 | 70 | — | Sí | No |
| Apan | PAN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| Alevel | LEVEL | number | 0 a 100 | 1 | 65 | — | Sí | Sí |
| Aphase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| Arand | RAND | number | 0 a 100 | 1 | 0 | — | No | No |
| Awarp | WARP | number | 0 a 5 | 1 | 0 | 0 = OFF · 1 = BEND · 2 = FM internal · 3 = AM internal · 4 = RM internal · 5 = Hard Sync | No | No |
| Aamount | AMOUNT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| Aroute | ROUTE | number | 0 a 2 | 1 | 1 | 0 = MAIN · 1 = F1 · 2 = F2 | No | No |
| AmorphMode | MORPH | number | 0 a 6 | 1 | 0 | 0 = Morph OFF · 1 = Tilt · 2 = Odd/Even · 3 = Shift · 4 = Formant · 5 = Peine · 6 = Metal | No | No |
| AmorphAmt | M AMT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| AmorphPos | M POS | number | 0 a 100 | 1 | 50 | — | Sí | Sí |
| AsmpPos | POS | number | 0 a 100 | 0.5 | 0 | — | Sí | Sí |
| AgrnDens | DENS | number | 1 a 40 | 1 | 12 | — | No | No |
| AgrnLen | LEN | number | 15 a 350 | 1 | 80 | — | No | No |
| AgrnSpread | SPREAD | number | 0 a 100 | 1 | 18 | — | No | No |
| Bon | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| Bmode | MOTOR | number | 0 a 7 | 1 | 0 | 0 = WT · 1 = SAMPLE · 2 = GRANULAR · 3 = SPECTRAL · 4 = ADDITIVE · 5 = MULTI · 6 = FM HD · 7 = PM HD | No | No |
| BratioHD | RATIO | number | 1 a 16 | 1 | 2 | — | No | No |
| BspreadMode | Distribución unison | number | 0 a 3 | 1 | 0 | 0 = Lineal · 1 = Centro · 2 = Extremos · 3 = Curva S | No | No |
| Bwave | WT | number | 0 a 5 | 1 | 0 | 0 = Basic Shapes · 1 = Harmonic Morph · 2 = Digital Growl · 3 = Hollow · 4 = Bright Stack · 5 = Custom WAV | No | No |
| BbasicExact | Basic Shapes · posiciones exactas | number | 0 a 1 | 1 | 0 | — | No | No |
| Boct | OCT | number | -3 a 3 | 1 | 0 | — | Sí | Sí |
| Bsemi | SEM | number | -12 a 12 | 1 | 0 | — | Sí | Sí |
| Bfine | FIN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| Bpitch | PITCH | number | -24 a 24 | 0.05 | 0 | — | Sí | Sí |
| Bpos | WT POS | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| Buni | UNISON | number | 1 a 16 | 1 | 1 | — | No | No |
| Bwidth | WIDTH | number | 0 a 100 | 1 | 80 | — | Sí | Sí |
| Bdet | DETUNE | number | 0 a 100 | 1 | 18 | — | Sí | Sí |
| Bblend | BLEND | number | 0 a 100 | 1 | 70 | — | Sí | No |
| Bpan | PAN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| Blevel | LEVEL | number | 0 a 100 | 1 | 65 | — | Sí | Sí |
| Bphase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| Brand | RAND | number | 0 a 100 | 1 | 0 | — | No | No |
| Bwarp | WARP | number | 0 a 5 | 1 | 0 | 0 = OFF · 1 = BEND · 2 = FM internal · 3 = AM internal · 4 = RM internal · 5 = Hard Sync | No | No |
| Bamount | AMOUNT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| Broute | ROUTE | number | 0 a 2 | 1 | 1 | 0 = MAIN · 1 = F1 · 2 = F2 | No | No |
| BmorphMode | MORPH | number | 0 a 6 | 1 | 0 | 0 = Morph OFF · 1 = Tilt · 2 = Odd/Even · 3 = Shift · 4 = Formant · 5 = Peine · 6 = Metal | No | No |
| BmorphAmt | M AMT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| BmorphPos | M POS | number | 0 a 100 | 1 | 50 | — | Sí | Sí |
| BsmpPos | POS | number | 0 a 100 | 0.5 | 0 | — | Sí | Sí |
| BgrnDens | DENS | number | 1 a 40 | 1 | 12 | — | No | No |
| BgrnLen | LEN | number | 15 a 350 | 1 | 80 | — | No | No |
| BgrnSpread | SPREAD | number | 0 a 100 | 1 | 18 | — | No | No |
| Con | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| Cmode | MOTOR | number | 0 a 7 | 1 | 0 | 0 = WT · 1 = SAMPLE · 2 = GRANULAR · 3 = SPECTRAL · 4 = ADDITIVE · 5 = MULTI · 6 = FM HD · 7 = PM HD | No | No |
| CratioHD | RATIO | number | 1 a 16 | 1 | 2 | — | No | No |
| CspreadMode | Distribución unison | number | 0 a 3 | 1 | 0 | 0 = Lineal · 1 = Centro · 2 = Extremos · 3 = Curva S | No | No |
| Cwave | WT | number | 0 a 5 | 1 | 0 | 0 = Basic Shapes · 1 = Harmonic Morph · 2 = Digital Growl · 3 = Hollow · 4 = Bright Stack · 5 = Custom WAV | No | No |
| CbasicExact | Basic Shapes · posiciones exactas | number | 0 a 1 | 1 | 0 | — | No | No |
| Coct | OCT | number | -3 a 3 | 1 | 0 | — | Sí | Sí |
| Csemi | SEM | number | -12 a 12 | 1 | 0 | — | Sí | Sí |
| Cfine | FIN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| Cpitch | PITCH | number | -24 a 24 | 0.05 | 0 | — | Sí | Sí |
| Cpos | WT POS | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| Cuni | UNISON | number | 1 a 16 | 1 | 1 | — | No | No |
| Cwidth | WIDTH | number | 0 a 100 | 1 | 80 | — | Sí | Sí |
| Cdet | DETUNE | number | 0 a 100 | 1 | 18 | — | Sí | Sí |
| Cblend | BLEND | number | 0 a 100 | 1 | 70 | — | Sí | No |
| Cpan | PAN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| Clevel | LEVEL | number | 0 a 100 | 1 | 65 | — | Sí | Sí |
| Cphase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| Crand | RAND | number | 0 a 100 | 1 | 0 | — | No | No |
| Cwarp | WARP | number | 0 a 5 | 1 | 0 | 0 = OFF · 1 = BEND · 2 = FM internal · 3 = AM internal · 4 = RM internal · 5 = Hard Sync | No | No |
| Camount | AMOUNT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| Croute | ROUTE | number | 0 a 2 | 1 | 1 | 0 = MAIN · 1 = F1 · 2 = F2 | No | No |
| CmorphMode | MORPH | number | 0 a 6 | 1 | 0 | 0 = Morph OFF · 1 = Tilt · 2 = Odd/Even · 3 = Shift · 4 = Formant · 5 = Peine · 6 = Metal | No | No |
| CmorphAmt | M AMT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| CmorphPos | M POS | number | 0 a 100 | 1 | 50 | — | Sí | Sí |
| CsmpPos | POS | number | 0 a 100 | 0.5 | 0 | — | Sí | Sí |
| CgrnDens | DENS | number | 1 a 40 | 1 | 12 | — | No | No |
| CgrnLen | LEN | number | 15 a 350 | 1 | 80 | — | No | No |
| CgrnSpread | SPREAD | number | 0 a 100 | 1 | 18 | — | No | No |
| oscQuality | Calidad de osciladores | number | 0 a 1 | 1 | 0 | — | No | No |
| phaseAlign | Alinear rutas del Synth | number | 0 a 1 | 1 | 0 | 0 = Original · 1 = Precisión | No | No |
| analogDrift | DRIFT | number | 0 a 10 | 1 | 0 | — | No | No |
| velocityCurve | VEL CURVE | number | 50 a 200 | 1 | 100 | — | No | No |
| engineSeed | PHASE SEED | number | 0 a 65535 | 1 | 0 | — | No | No |
| spectralEngine | Análisis espectral | number | 0 a 3 | 1 | 0 | — | No | No |
| grainSeed | GRAIN SEED | number | 0 a 65535 | 1 | 0 | — | No | No |
| wtInterpolation | Interpolación wavetable | number | 0 a 1 | 1 | 0 | — | No | No |
| outputClean | Salida del Synth | number | 0 a 1 | 1 | 0 | 0 = Procesada · 1 = Limpia | No | No |
| driveOversampling | Oversampling de Drive y salida | number | 0 a 3 | 1 | 0 | 0 = 1× · 1 = 2× · 2 = 4× · 3 = Auto HD | No | No |
| comp3b | Compresión 3 bandas | number | 0 a 1 | 1 | 0 | — | No | No |
| bodeSingleSide | Modo BODE | number | 0 a 1 | 1 | 0 | 0 = Modulación en anillo · 1 = Desplazamiento de frecuencia | No | No |
| bodeAlignSsb | Alinear SSB | number | 0 a 1 | 1 | 0 | — | No | No |
| AsamplePlay | Reproducción Sample | number | 0 a 1 | 1 | 0 | — | No | No |
| AsampleRoot | Raíz del audio (MIDI) | number | 0 a 127 | 1 | 60 | — | No | No |
| AsampleLoopStart | Inicio del loop % | number | 0 a 99 | 0.25 | 0 | — | No | No |
| AsampleLoopEnd | Fin del loop % | number | 1 a 100 | 0.25 | 100 | — | No | No |
| AformantShift | FORMANT | number | -12 a 12 | 0.1 | 0 | — | No | No |
| AspectralFocus | TONAL | number | 0 a 100 | 1 | 0 | — | No | No |
| AspectralFreeze | Freeze | number | 0 a 1 | 1 | 0 | — | No | No |
| AgrnStereo | STEREO | number | 0 a 100 | 1 | 0 | — | No | No |
| AgrnSnap | TRANSIENT | number | 0 a 100 | 1 | 0 | — | No | No |
| AspectralSource | Fuente espectral | number | 0 a 1 | 1 | 0 | — | No | No |
| BsamplePlay | Reproducción Sample | number | 0 a 1 | 1 | 0 | — | No | No |
| BsampleRoot | Raíz del audio (MIDI) | number | 0 a 127 | 1 | 60 | — | No | No |
| BsampleLoopStart | Inicio del loop % | number | 0 a 99 | 0.25 | 0 | — | No | No |
| BsampleLoopEnd | Fin del loop % | number | 1 a 100 | 0.25 | 100 | — | No | No |
| BformantShift | FORMANT | number | -12 a 12 | 0.1 | 0 | — | No | No |
| BspectralFocus | TONAL | number | 0 a 100 | 1 | 0 | — | No | No |
| BspectralFreeze | Freeze | number | 0 a 1 | 1 | 0 | — | No | No |
| BgrnStereo | STEREO | number | 0 a 100 | 1 | 0 | — | No | No |
| BgrnSnap | TRANSIENT | number | 0 a 100 | 1 | 0 | — | No | No |
| BspectralSource | Fuente espectral | number | 0 a 1 | 1 | 0 | — | No | No |
| CsamplePlay | Reproducción Sample | number | 0 a 1 | 1 | 0 | — | No | No |
| CsampleRoot | Raíz del audio (MIDI) | number | 0 a 127 | 1 | 60 | — | No | No |
| CsampleLoopStart | Inicio del loop % | number | 0 a 99 | 0.25 | 0 | — | No | No |
| CsampleLoopEnd | Fin del loop % | number | 1 a 100 | 0.25 | 100 | — | No | No |
| CformantShift | FORMANT | number | -12 a 12 | 0.1 | 0 | — | No | No |
| CspectralFocus | TONAL | number | 0 a 100 | 1 | 0 | — | No | No |
| CspectralFreeze | Freeze | number | 0 a 1 | 1 | 0 | — | No | No |
| CgrnStereo | STEREO | number | 0 a 100 | 1 | 0 | — | No | No |
| CgrnSnap | TRANSIENT | number | 0 a 100 | 1 | 0 | — | No | No |
| CspectralSource | Fuente espectral | number | 0 a 1 | 1 | 0 | — | No | No |
| matrixDetail | Resolución Matrix | number | 0 a 2 | 1 | 0 | — | No | No |
| bModAMode | B/C→A | number | 0 a 8 | 1 | 0 | 0 = B→A OFF · 1 = FM B→A · 2 = RM B→A · 3 = AM B→A · 4 = PM B→A · Sine · 5 = FM C→A · 6 = RM C→A · 7 = AM C→A · 8 = PM C→A · Sine | No | No |
| bModADepth | DEPTH | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| F1on | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| F1type | TYPE | number | 0 a 8 | 1 | 0 | 0 = LP · 1 = HP · 2 = BP · 3 = NOTCH · 4 = FORMANT · 5 = COMB · 6 = DUAL RES · 7 = COMB FB + · 8 = COMB FB − | No | No |
| F1cut | CUTOFF | number | 0 a 100 | 1 | 75 | — | Sí | Sí |
| F1res | RES | number | 0 a 100 | 1 | 10 | — | Sí | Sí |
| F1drive | DRIVE | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| F1fat | FAT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| F1pan | PAN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| F1mix | MIX | number | 0 a 100 | 1 | 100 | — | Sí | Sí |
| F1level | LEVEL | number | 0 a 100 | 1 | 100 | — | Sí | Sí |
| F2on | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| F2type | TYPE | number | 0 a 8 | 1 | 0 | 0 = LP · 1 = HP · 2 = BP · 3 = NOTCH · 4 = FORMANT · 5 = COMB · 6 = DUAL RES · 7 = COMB FB + · 8 = COMB FB − | No | No |
| F2cut | CUTOFF | number | 0 a 100 | 1 | 75 | — | Sí | Sí |
| F2res | RES | number | 0 a 100 | 1 | 10 | — | Sí | Sí |
| F2drive | DRIVE | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| F2fat | FAT | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| F2pan | PAN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| F2mix | MIX | number | 0 a 100 | 1 | 100 | — | Sí | Sí |
| F2level | LEVEL | number | 0 a 100 | 1 | 100 | — | Sí | Sí |
| subOn | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| subDirect | DIRECT OUT | number | 0 a 1 | 1 | 0 | — | No | No |
| subWave | SHAPE | number | 0 a 2 | 1 | 0 | 0 = SIN · 1 = TRI · 2 = SQR | No | No |
| subOct | OCT | number | -3 a 0 | 1 | -1 | — | Sí | No |
| subLevel | LEVEL | number | 0 a 100 | 1 | 50 | — | Sí | Sí |
| subRoute | ROUTE | number | 0 a 2 | 1 | 0 | 0 = MAIN · 1 = F1 · 2 = F2 | No | No |
| noiseOn | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| noiseLevel | LEVEL | number | 0 a 100 | 1 | 10 | — | Sí | Sí |
| noiseColor | COLOR | number | 0 a 100 | 1 | 70 | — | Sí | Sí |
| noiseRoute | ROUTE | number | 0 a 2 | 1 | 0 | 0 = MAIN · 1 = F1 · 2 = F2 | No | No |
| noiseType | Textura | number | 0 a 8 | 1 | 0 | 0 = White · 1 = Pink · 2 = Brown · 3 = Blue · 4 = Vinyl · 5 = Air · 6 = Metallic · 7 = Digital · 8 = WAV | No | No |
| noisePitch | PITCH | number | -36 a 36 | 0.1 | 0 | — | Sí | Sí |
| noisePan | PAN | number | -100 a 100 | 1 | 0 | — | Sí | Sí |
| noiseWidth | WIDTH | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| noisePhase | START | number | 0 a 99 | 1 | 0 | — | No | No |
| noiseRandom | RAND | number | 0 a 100 | 1 | 0 | — | No | No |
| noiseSeed | SEED | number | 0 a 65535 | 1 | 0 | — | No | No |
| noiseKeytrack | KEY | number | 0 a 1 | 1 | 0 | — | No | No |
| noiseLoop | LOOP | number | 0 a 1 | 1 | 1 | — | No | No |
| noiseDirect | DIRECT | number | 0 a 1 | 1 | 0 | — | No | No |
| attack | ATK | number | 0 a 2000 | 1 | 5 | — | No | No |
| hold | HOLD | number | 0 a 2000 | 1 | 0 | — | No | No |
| decay | DEC | number | 10 a 3000 | 1 | 250 | — | No | No |
| sustain | SUS | number | 0 a 100 | 1 | 80 | — | No | No |
| release | REL | number | 5 a 3000 | 1 | 150 | — | No | No |
| e2a | ATK | number | 0 a 2000 | 1 | 5 | — | No | No |
| e2hold | HOLD | number | 0 a 2000 | 1 | 0 | — | No | No |
| e2d | DEC | number | 10 a 3000 | 1 | 300 | — | No | No |
| e2s | SUS | number | 0 a 100 | 1 | 0 | — | No | No |
| e2r | REL | number | 5 a 3000 | 1 | 100 | — | No | No |
| e3a | ATK | number | 0 a 2000 | 1 | 10 | — | No | No |
| e3hold | HOLD | number | 0 a 2000 | 1 | 0 | — | No | No |
| e3d | DEC | number | 10 a 3000 | 1 | 450 | — | No | No |
| e3s | SUS | number | 0 a 100 | 1 | 35 | — | No | No |
| e3r | REL | number | 5 a 3000 | 1 | 180 | — | No | No |
| e4a | ATK | number | 0 a 2000 | 1 | 15 | — | No | No |
| e4hold | HOLD | number | 0 a 2000 | 1 | 0 | — | No | No |
| e4d | DEC | number | 10 a 3000 | 1 | 600 | — | No | No |
| e4s | SUS | number | 0 a 100 | 1 | 50 | — | No | No |
| e4r | REL | number | 5 a 3000 | 1 | 240 | — | No | No |
| lfoRate | RATE | number | 0.1 a 20 | 0.1 | 2 | — | No | No |
| lfoShape | SHAPE | number | 0 a 4 | 1 | 0 | — | No | No |
| lfoDepth | DEPTH | number | 0 a 100 | 1 | 50 | — | No | Sí |
| lfoMode | MODE | number | 0 a 3 | 1 | 0 | — | No | No |
| lfoSync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| lfoTrip | TRIP | number | 0 a 1 | 1 | 0 | — | No | No |
| lfoDot | DOT | number | 0 a 1 | 1 | 0 | — | No | No |
| lfoRise | RISE | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfoDelay | DELAY | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfoSmooth | SMOOTH | number | 0 a 100 | 1 | 0 | — | No | No |
| lfoPhase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| lfoMono | MONO | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo2Sync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo2Trip | TRIP | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo2Dot | DOT | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo3Sync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo3Trip | TRIP | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo3Dot | DOT | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo4Sync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo4Trip | TRIP | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo4Dot | DOT | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo5Sync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo5Trip | TRIP | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo5Dot | DOT | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo6Sync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo6Trip | TRIP | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo6Dot | DOT | number | 0 a 1 | 1 | 0 | — | No | No |
| lfo2Rate | RATE | number | 0.1 a 20 | 0.1 | 4 | — | No | No |
| lfo2Shape | SHAPE | number | 0 a 4 | 1 | 1 | — | No | No |
| lfo2Depth | DEPTH | number | 0 a 100 | 1 | 50 | — | No | No |
| lfo2Mode | MODE | number | 0 a 3 | 1 | 0 | — | No | No |
| lfo2Rise | RISE | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo2Delay | DELAY | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo2Smooth | SMOOTH | number | 0 a 100 | 1 | 0 | — | No | No |
| lfo2Phase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| lfo3Rate | RATE | number | 0.1 a 20 | 0.1 | 1 | — | No | No |
| lfo3Shape | SHAPE | number | 0 a 4 | 1 | 3 | — | No | No |
| lfo3Depth | DEPTH | number | 0 a 100 | 1 | 50 | — | No | No |
| lfo3Mode | MODE | number | 0 a 3 | 1 | 0 | — | No | No |
| lfo3Rise | RISE | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo3Delay | DELAY | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo3Smooth | SMOOTH | number | 0 a 100 | 1 | 0 | — | No | No |
| lfo3Phase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| lfo4Rate | RATE | number | 0.1 a 20 | 0.1 | 0.5 | — | No | No |
| lfo4Shape | SHAPE | number | 0 a 4 | 1 | 0 | — | No | No |
| lfo4Depth | DEPTH | number | 0 a 100 | 1 | 50 | — | No | No |
| lfo4Mode | MODE | number | 0 a 3 | 1 | 0 | — | No | No |
| lfo4Rise | RISE | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo4Delay | DELAY | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo4Smooth | SMOOTH | number | 0 a 100 | 1 | 0 | — | No | No |
| lfo4Phase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| lfo5Rate | RATE | number | 0.1 a 20 | 0.1 | 6 | — | No | No |
| lfo5Shape | SHAPE | number | 0 a 4 | 1 | 2 | — | No | No |
| lfo5Depth | DEPTH | number | 0 a 100 | 1 | 50 | — | No | No |
| lfo5Mode | MODE | number | 0 a 3 | 1 | 0 | — | No | No |
| lfo5Rise | RISE | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo5Delay | DELAY | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo5Smooth | SMOOTH | number | 0 a 100 | 1 | 0 | — | No | No |
| lfo5Phase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| lfo6Rate | RATE | number | 0.1 a 20 | 0.1 | 3 | — | No | No |
| lfo6Shape | SHAPE | number | 0 a 4 | 1 | 1 | — | No | No |
| lfo6Depth | DEPTH | number | 0 a 100 | 1 | 50 | — | No | No |
| lfo6Mode | MODE | number | 0 a 3 | 1 | 0 | — | No | No |
| lfo6Rise | RISE | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo6Delay | DELAY | number | 0 a 2000 | 1 | 0 | — | No | No |
| lfo6Smooth | SMOOTH | number | 0 a 100 | 1 | 0 | — | No | No |
| lfo6Phase | PHASE | number | 0 a 360 | 1 | 0 | — | No | No |
| macro1 | M1 FILT | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro2 | M2 RATE | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro3 | M3 TIGHT | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro4 | M4 LIBRE | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro5 | M5 BODE | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro6 | M6 DELAY | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro7 | M7 REV | number | 0 a 100 | 1 | 0 | — | Sí | No |
| macro8 | M8 DRIVE | number | 0 a 100 | 1 | 0 | — | Sí | No |
| fxDistOn | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| dist | DRIVE | number | 0 a 100 | 1 | 0 | — | No | Sí |
| distType | TYPE | number | 0 a 6 | 1 | 0 | — | No | No |
| distStack | STACK | number | 1 a 4 | 1 | 1 | — | No | No |
| distFilterMode | FILT MODE | number | 0 a 2 | 1 | 0 | — | No | No |
| distFreq | FREQ | number | 40 a 16000 | 1 | 425 | — | No | Sí |
| distQ | Q | number | 0.5 a 12 | 0.1 | 1.9 | — | No | No |
| distMix | MIX | number | 0 a 100 | 1 | 100 | — | Sí | Sí |
| fxBodeOn | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| bodeMono | MONO IN | number | 0 a 1 | 1 | 0 | — | No | No |
| bodeShift | SHIFT | number | -500 a 500 | 1 | 28 | — | Sí | Sí |
| bodeRange | RANGE | number | 1 a 4 | 1 | 1 | — | No | No |
| bodeDelay | DELAY | number | 0 a 200 | 1 | 12 | — | No | No |
| bodeFeed | FEED | number | 0 a 85 | 1 | 18 | — | No | No |
| bodeBlur | BLUR | number | 0 a 100 | 1 | 15 | — | No | No |
| bodeMix | MIX | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| fxDelayOn | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| delayMode | MODE | number | 0 a 1 | 1 | 1 | — | No | No |
| delay | MIX | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| delayTime | L TIME | number | 20 a 1000 | 1 | 220 | — | Sí | Sí |
| delayR | R TIME | number | 20 a 1000 | 1 | 245 | — | No | No |
| delayLink | LINK | number | 0 a 1 | 1 | 1 | — | No | No |
| delaySync | BPM | number | 0 a 1 | 1 | 0 | — | No | No |
| feedback | FEEDBACK | number | 0 a 80 | 1 | 25 | — | No | Sí |
| delayFreq | FREQ | number | 100 a 16000 | 1 | 2400 | — | No | No |
| delayQ | Q | number | 0.5 a 10 | 0.1 | 1.2 | — | No | No |
| fxConvOn | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| convType | IR | number | 0 a 3 | 1 | 0 | — | No | No |
| convAttack | ATTACK | number | 0 a 100 | 1 | 0 | — | No | No |
| convDamp | DAMP | number | 400 a 16000 | 1 | 6800 | — | No | No |
| reverb | MIX | number | 0 a 100 | 1 | 0 | — | Sí | Sí |
| fxChorusOn | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| chorus | MIX | number | 0 a 100 | 1 | 0 | — | No | Sí |
| fxEqOn | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| eqMidOn | Banda media | number | 0 a 1 | 1 | 0 | — | No | No |
| eqLow | EQ LOW | number | -12 a 12 | 1 | 0 | — | No | No |
| eqMidFreq | MID FREQ | number | 120 a 8000 | 1 | 850 | — | No | No |
| eqMidGain | MID GAIN | number | -12 a 12 | 1 | 0 | — | No | No |
| eq | EQ HIGH | number | -12 a 12 | 1 | 0 | — | Sí | Sí |
| fxCompOn | ON | number | 0 a 1 | 1 | 1 | — | No | No |
| comp | COMP | number | 0 a 100 | 1 | 0 | — | No | Sí |
| compMB | OTT MB | number | 0 a 1 | 1 | 0 | — | No | No |
| compGain | GAIN | number | -6 a 12 | 1 | 0 | — | No | No |
| fxFiltOn | ON | number | 0 a 1 | 1 | 0 | — | No | No |
| fxFiltType | TYPE | number | 0 a 3 | 1 | 0 | 0 = LP · 1 = HP · 2 = BP · 3 = NOTCH | No | No |
| fxFiltCut | CUTOFF | number | 20 a 16000 | 1 | 1800 | — | No | No |
| fxFiltRes | RES | number | 0.5 a 14 | 0.1 | 1.5 | — | No | No |
| fxFiltMix | MIX | number | 0 a 100 | 1 | 100 | — | No | No |
| master | MAIN | number | 0 a 100 | 1 | 88 | — | No | No |
| mono | MONO | number | 0 a 1 | 1 | 0 | — | No | No |
| legato | LEGATO | number | 0 a 1 | 1 | 0 | — | No | No |
| poly | POLY | number | 1 a 16 | 1 | 6 | — | No | No |
| glide | PORTA | number | 0 a 500 | 1 | 0 | — | No | No |
| pitchBend | PB | number | -1 a 1 | 0.01 | 0 | — | No | No |
| pbRangeUp | PB+ | number | 0 a 24 | 1 | 2 | — | No | No |
| pbRangeDown | PB- | number | 0 a 24 | 1 | 2 | — | No | No |
| modWheel | MW | number | 0 a 100 | 0.5 | 0 | — | Sí | No |

#### Drum Rack · drum · 17

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| level | — | number | 0 a 150 | — | — | — | Sí | — |
| pan | — | number | -100 a 100 | — | — | — | Sí | — |
| pitch | — | number | -24 a 24 | — | — | — | Sí | — |
| decay | — | number | 20 a 1800 | — | — | — | Sí | — |
| attackMs | — | number | 0 a 80 | — | — | — | Sí | — |
| fadeOutMs | — | number | 2 a 500 | — | — | — | Sí | — |
| reverse | — | boolean | — | — | — | — | No | — |
| mute | — | boolean | — | — | — | — | No | — |
| solo | — | boolean | — | — | — | — | No | — |
| trimStart | — | number | 0 a 90 | — | — | — | No | — |
| trimEnd | — | number | 10 a 100 | — | — | — | No | — |
| playMode | — | string | — | — | — | oneshot · gate | No | — |
| poly | — | string | — | — | — | mono · poly2 · poly · poly8 · poly16 | No | — |
| rrMode | Alternancia | string | — | — | — | global · layer · pingpong · shuffle | No | — |
| chokeMs | — | number | 2 a 300 | — | — | — | No | — |
| sendA | — | number | 0 a 100 | — | — | — | Sí | — |
| sendB | — | number | 0 a 100 | — | — | — | Sí | — |

En guitarra, Cuerpo refuerza resonancias al pulsar y Tensión deja caer la afinación inicial en cents. Usa cero para conservar la respuesta anterior. En V-Sampler ajusta nivel y afinación por zona desde Mapa. Con RR por grupo se respeta la numeración RR. En Vigilio Synth el LFO Free sigue una fase compartida, mientras Retrig comienza al atacar la nota.

#### V-Chicha Guitar · vguitar · 19

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | — | string | — | — | "chicha" | clean · chicha · psychedelic · muted · spanish | No | — |
| pickup | — | number | 0 a 2 | — | 1 | — | Sí | — |
| pickBright | Pick Bright | number · % | 10 a 100 | 1 | 72 | — | Sí | — |
| sustain | Sustain | number · % | 15 a 100 | 1 | 74 | — | Sí | — |
| strumMs | Strum | number · ms | 0 a 32 | 1 | 10 | — | Sí | — |
| tremolo | Trémolo | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| vibrato | Vibrato | number · % | 0 a 100 | 1 | 28 | — | Sí | — |
| vibSpeed | Vib Rate | number · % | 50 a 180 | 1 | 100 | — | Sí | — |
| vibRise | Vib Rise | number · ms | 5 a 600 | 5 | 160 | — | Sí | — |
| stringNoise | — | number | 0 a 100 | — | 24 | — | Sí | — |
| gain | — | number | 0 a 120 | — | 85 | — | Sí | — |
| pluckPrecision | Afinación precisa | boolean | — | — | true | — | No | — |
| pickSnap | Pick Snap | number · % | 0 a 100 | 1 | 45 | — | Sí | — |
| bodyMix | Cuerpo | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| pluckBend | Tensión | number · ct | 0 a 35 | 1 | 0 | — | Sí | — |
| phrasePick | Fraseo | boolean | — | — | true | — | No | — |
| tone | Tono | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| linkMs | Enlace | number · ms | 15 a 300 | 1 | 85 | — | Sí | — |
| touchVar | Variación | number · % | 0 a 100 | 1 | 36 | — | Sí | — |

**Detalle acústico** cambia la respuesta del motor nativo a partir de la próxima nota. Se activa en pistas nuevas de V-Guitar Pro, V-Piano, V-Orchestral Strings, V-Woodwinds y V-Brass. En proyectos anteriores se conserva el timbre al cargar. Para comparar, usa la misma frase con velocidades 60, 85 y 110 y una nota larga. En vientos prueba CC2 y CC11. En cuerdas prueba arco y legato, en guitarra revisa Técnica y en piano elige un modelo acústico. El detalle respeta las capas de muestras. Al usar únicamente una muestra, compara la propia grabación.

#### V-Guitar Pro · vguitarpro · 61

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | — | string | — | — | "Vintage Single Coil" | Vintage Single Coil · Modern Single Coil · Classic Humbucker · Modern Humbucker · Vintage Twang · Semi Hollow · Hollow Body · Active Metal · Seven String · Eight String · Chicha Vintage · Selva Psychedelic · Surf Electric · Steel String · Dreadnought · Auditorium · Parlor · Twelve String · Electro Acoustic · Acoustic Fingerstyle · Classical Nylon · Flamenco · Latin Nylon · Andean Guitar | No | — |
| tuning | — | string | — | — | "Standard" | Standard · Drop D · Drop C · Drop B · Half Step Down · Whole Step Down · Open G · Open D · DADGAD · Custom | No | — |
| picking | — | string | — | — | "auto" | auto · down · up · alternate · finger · palmMute · dead · ghost · hammer · pull · slide · legato · bend · prebend · return · vib · harmonic · pinch · roll · scrape · stop · ring · tap · bodyTap · flamenco | No | — |
| sensor | — | string | — | — | "Model" | Model · Single Coil · Humbucker · P90 · Piezo | No | — |
| position | — | string | — | — | "N+M" | Neck · N+M · Middle · M+B · Bridge | No | — |
| engine | — | string | — | — | "Physical" | Physical · Hybrid · Sample | No | — |
| quality | — | string | — | — | "Balanced" | Eco · Balanced · High · Ultra | No | — |
| division | — | string | — | — | "1/16" | 1/4 · 1/8 · 1/8T · 1/16 · 1/16T · 1/32 | No | — |
| amp | — | string | — | — | "Direct Input" | Direct Input · American Clean · Vintage Combo · Jazz Solid · British Crunch · British Lead · Modern High Gain · Vintage Boutique · Tropical Bright · Acoustic Preamp | No | — |
| cab | — | string | — | — | "Off" | Off · 1×10 · 1×12 · 2×12 · 4×12 · Open Back · Closed Back · IR | No | — |
| split | Split | boolean | — | — | false | — | No | — |
| invert | Invertir | boolean | — | — | false | — | No | — |
| tone | Tono | number | 0 a 100 | 1 | 70 | — | Sí | — |
| sustain | Sustain | number · % | 10 a 180 | 1 | 100 | — | Sí | — |
| release | Release | number · ms | 20 a 1100 | 1 | 170 | — | Sí | — |
| gain | Nivel | number · % | 0 a 120 | 1 | 75 | — | Sí | — |
| pick | Púa | number | 0 a 100 | 1 | 45 | — | Sí | — |
| attack | Ataque | number | 0 a 100 | 1 | 44 | — | Sí | — |
| body | Cuerpo | number | 0 a 100 | 1 | 52 | — | Sí | — |
| noise | Roce | number | 0 a 100 | 1 | 22 | — | Sí | — |
| resonance | Simpatía | number | 0 a 100 | 1 | 21 | — | Sí | — |
| width | Estéreo | number | 0 a 100 | 1 | 36 | — | Sí | — |
| tension | Tensión | number · ct | 0 a 35 | 1 | 6 | — | Sí | — |
| capo | Capo | number | 0 a 12 | 1 | 0 | — | No | — |
| bend | Bend | number · st | -12 a 12 | 1 | 2 | — | Sí | — |
| slide | Slide | number · ms | 15 a 1200 | 1 | 170 | — | Sí | — |
| vibrato | Vibrato | number | 0 a 100 | 1 | 12 | — | Sí | — |
| speed | Velocidad | number · Hz | 1 a 12 | 1 | 5 | — | Sí | — |
| tremolo | Repiques | number | 0 a 100 | 1 | 0 | — | Sí | — |
| accent | Acento | number | 0 a 100 | 1 | 38 | — | Sí | — |
| strumMs | Rasgueo | number · ms | 0 a 50 | 1 | 11 | — | No | — |
| mute | Apagado | number | 0 a 100 | 1 | 58 | — | Sí | — |
| ampTrem | Amp trem | number | 0 a 100 | 1 | 0 | — | Sí | — |
| rate | Frecuencia | number · Hz | 1 a 14 | 1 | 5 | — | Sí | — |
| drive | Drive | number | 0 a 100 | 1 | 20 | — | No | — |
| sag | Sag | number | 0 a 100 | 1 | 20 | — | No | — |
| bias | Bias | number | -50 a 50 | 1 | 0 | — | No | — |
| bass | Graves | number · dB | -12 a 12 | 1 | 0 | — | Sí | — |
| mid | Medios | number · dB | -12 a 12 | 1 | 0 | — | Sí | — |
| treble | Agudos | number · dB | -12 a 12 | 1 | 0 | — | Sí | — |
| presence | Presencia | number · dB | -12 a 12 | 1 | 0 | — | Sí | — |
| depth | Resonancia | number | 0 a 100 | 1 | 35 | — | Sí | — |
| mic | Mic · eje | number | 0 a 100 | 1 | 44 | — | Sí | — |
| distance | Distancia | number | 0 a 100 | 1 | 20 | — | Sí | — |
| mix | Muestras | number · % | 0 a 100 | 1 | 66 | — | Sí | — |
| height | Altura | number | 0 a 100 | 1 | 46 | — | Sí | — |
| cable | Cable | number | 0 a 100 | 1 | 35 | — | Sí | — |
| hum | Hum | number | 0 a 100 | 1 | 0 | — | Sí | — |
| master | Master | number · % | 0 a 120 | 1 | 90 | — | Sí | — |
| acousticDetail | Detalle acústico | boolean | — | — | true | — | No | — |
| anticipate | Anticipar ligados | boolean | — | — | true | — | No | — |
| layerFade | Cruce WAV | number · vel | 0 a 24 | 1 | 0 | — | Sí | — |
| stringMotion | Cuerda viva | boolean | — | — | true | — | No | — |
| advanced | advanced | boolean | — | — | true | — | No | — |
| hardness | Dureza | number · % | 0 a 100 | 1 | 53 | — | Sí | — |
| angle | Ángulo | number · ° | 0 a 85 | 1 | 25 | — | Sí | — |
| damping | Freno | number · % | 0 a 100 | 1 | 47 | — | Sí | — |
| bendTime | Tiempo bend | number · ms | 25 a 900 | 1 | 255 | — | Sí | — |
| vibDelay | Vib. inicio | number · ms | 0 a 700 | 1 | 145 | — | Sí | — |
| feedback | Armónico | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| variation | Variación | number · % | 0 a 100 | 1 | 35 | — | Sí | — |

#### V-Piano · vpiano · 40

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | Instrumento | string | — | — | "concert" | concert · studio · upright · felt · cinema · honky · tine · reed · egrand · digital · toy · prepared | No | — |
| curve | Respuesta | string | — | — | "normal" | normal · soft · hard · custom | No | — |
| poly | Polifonía | string | — | — | "64" | 32 · 64 · 128 · 256 | No | — |
| acousticDetail | Detalle acústico | boolean | — | — | true | — | No | — |
| repedal | Repedal | boolean | — | — | true | — | No | — |
| bright | Brillo | number | 0 a 100 | 1 | 52 | — | Sí | — |
| body | Cuerpo | number | 0 a 100 | 1 | 52 | — | Sí | — |
| lid | Tapa | number | 0 a 100 | 1 | 63 | — | Sí | — |
| decay | Duración | number | 20 a 160 | 1 | 100 | — | Sí | — |
| gain | Ganancia | number | 0 a 120 | 1 | 72 | — | Sí | — |
| dynamics | Dinámica | number | 0 a 100 | 1 | 74 | — | Sí | — |
| hammer | Dureza | number | 0 a 100 | 1 | 53 | — | Sí | — |
| strike | Impacto | number | 5 a 38 | 1 | 13 | — | Sí | — |
| attack | Ataque | number · ms | 1 a 65 | 1 | 3 | — | Sí | — |
| release | Salida | number · ms | 35 a 1400 | 1 | 215 | — | Sí | — |
| stiffness | Rigidez | number | 0 a 100 | 1 | 50 | — | Sí | — |
| unison | Unísono | number | 0 a 100 | 1 | 55 | — | Sí | — |
| resonance | Simpatía | number | 0 a 100 | 1 | 44 | — | Sí | — |
| stretch | Stretch | number · ct | -25 a 45 | 1 | 9 | — | Sí | — |
| tune | La 4 | number · Hz | 415 a 466 | 0.1 | 440 | — | Sí | — |
| action | Martillo | number | 0 a 100 | 1 | 28 | — | Sí | — |
| keyNoise | Teclas | number | 0 a 100 | 1 | 18 | — | Sí | — |
| damper | Apagador | number | 0 a 100 | 1 | 22 | — | Sí | — |
| pedalNoise | Pedal | number | 0 a 100 | 1 | 14 | — | Sí | — |
| half | Medio pedal | number | 0 a 100 | 1 | 60 | — | Sí | — |
| width | Estéreo | number | 0 a 100 | 1 | 72 | — | Sí | — |
| room | Sala | number | 0 a 100 | 1 | 22 | — | Sí | — |
| distance | Distancia | number | 0 a 100 | 1 | 22 | — | Sí | — |
| air | Ambiente | number | 0 a 100 | 1 | 24 | — | Sí | — |
| balance | Perspectiva | number | -100 a 100 | 1 | 0 | — | Sí | — |
| pickup | Pastilla | number | 0 a 100 | 1 | 51 | — | Sí | — |
| drive | Drive | number | 0 a 100 | 1 | 12 | — | Sí | — |
| tremolo | Trémolo | number | 0 a 100 | 1 | 23 | — | Sí | — |
| rate | Velocidad | number · Hz | 1 a 12 | 0.1 | 4.2 | — | Sí | — |
| chorus | Chorus | number | 0 a 100 | 1 | 19 | — | Sí | — |
| coupling | Acople | number · % | 0 a 100 | 1 | 34 | — | Sí | — |
| registerBalance | Registro | number · dB | -6 a 6 | 1 | 0 | — | Sí | — |
| layerFade | Cruce WAV | number · vel | 0 a 24 | 1 | 0 | — | Sí | — |
| sampleMix | Muestras | number | 0 a 100 | 1 | 70 | — | Sí | — |
| touch | Curva | number | -90 a 90 | 1 | 0 | — | Sí | — |

#### V-Orchestral Strings · vorchestra · 30

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | Instrumento | string | — | — | "violin" | violin · viola · cello · doubleBass · electricViolin · violins · violas · cellos · basses · orchestra | No | — |
| style | Articulación | string | — | — | "sustain" | sustain · legato · staccato · spiccato · pizzicato · tremolo · portamento · glissando · harmonics · colLegno · ponticello · tasto | No | — |
| acousticDetail | Detalle acústico | boolean | — | — | true | — | No | — |
| natural | Variación de ataque y fraseo desde la siguiente nota | boolean | — | — | true | — | No | — |
| pressure | Presión | number · % | 0 a 100 | 1 | 67 | — | Sí | — |
| speed | Velocidad | number · % | 0 a 100 | 1 | 63 | — | Sí | — |
| contact | Posición | number · % | 0 a 100 | 1 | 47 | — | Sí | — |
| friction | Fricción | number · % | 0 a 100 | 1 | 22 | — | Sí | — |
| body | Cuerpo | number · % | 0 a 100 | 1 | 59 | — | Sí | — |
| attack | Ataque | number · ms | 4 a 450 | 1 | 68 | — | Sí | — |
| release | Salida | number · ms | 15 a 800 | 1 | 165 | — | Sí | — |
| vibrato | Vibrato | number · % | 0 a 100 | 1 | 37 | — | Sí | — |
| rate | Frecuencia | number · Hz | 3 a 9 | 0.1 | 5.7 | — | Sí | — |
| glide | Deslizar | number · ms | 25 a 700 | 1 | 195 | — | Sí | — |
| tremRate | Trémolo | number · Hz | 3 a 18 | 0.1 | 9.5 | — | Sí | — |
| spread | Amplitud | number · % | 0 a 100 | 1 | 64 | — | Sí | — |
| bright | Brillo | number · % | 0 a 100 | 1 | 55 | — | Sí | — |
| expression | Expresión | number · % | 0 a 100 | 1 | 95 | — | Sí | — |
| gain | Ganancia | number · % | 0 a 120 | 1 | 75 | — | Sí | — |
| rebow | Reataque | number · % | 0 a 100 | 1 | 36 | — | Sí | — |
| bowMotion | Arco vivo | boolean | — | — | true | — | No | — |
| divisi | Divisi | boolean | — | — | true | — | No | — |
| takeMix | Grabación | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| advanced | Arco avanzado | boolean | — | — | true | — | No | — |
| direction | direction | string | — | — | "auto" | auto · down · up | No | — |
| players | Intérpretes | number | 0 a 8 | 1 | 0 | — | Sí | — |
| freedom | Independencia | number · % | 0 a 100 | 1 | 55 | — | Sí | — |
| grip | Mordida | number · % | 0 a 100 | 1 | 36 | — | Sí | — |
| warmth | Calidez | number · % | 0 a 100 | 1 | 54 | — | Sí | — |
| joinMs | Enlace | number · ms | 5 a 85 | 1 | 38 | — | Sí | — |

#### V-Woodwinds · vwoodwinds · 27

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| acousticDetail | Detalle acústico | boolean | — | — | true | — | No | — |
| natural | Variación de ataque y fraseo desde la siguiente nota | boolean | — | — | true | — | No | — |
| projection | Proyección | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| windMotion | Columna de aire | boolean | — | — | true | — | No | — |
| attackMode | Ataque de lengua | string | — | — | "auto" | auto · soft · normal · hard | No | — |
| model | Instrumento | string | — | — | "altoSax" | altoSax · tenorSax · baritoneSax · sopranoSax · flute · clarinet · bassClarinet · piccoloFlute · oboe · bassoon · englishHorn | No | — |
| style | Articulación | string | — | — | "sustain" | sustain · legato · staccato · marcato · scoop · fall · growl · flutter · trillHalf · trillWhole · doit | No | — |
| pressure | Soplo | number · % | 0 a 100 | 1 | 74 | — | Sí | — |
| air | Aire | number · % | 0 a 100 | 1 | 23 | — | Sí | — |
| attack | Ataque | number · ms | 3 a 170 | 1 | 31 | — | Sí | — |
| tongue | Lengua | number · % | 0 a 100 | 1 | 54 | — | Sí | — |
| body | Cuerpo | number · % | 0 a 100 | 1 | 48 | — | Sí | — |
| bright | Brillo | number · % | 0 a 100 | 1 | 52 | — | Sí | — |
| lip | Embocadura | number · % | 0 a 100 | 1 | 36 | — | Sí | — |
| vibrato | Vibrato | number · % | 0 a 100 | 1 | 21 | — | Sí | — |
| rate | Velocidad | number · Hz | 3 a 8.5 | 0.1 | 5.4 | — | Sí | — |
| delay | Retardo | number · ms | 0 a 900 | 1 | 245 | — | Sí | — |
| growl | Growl | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| bendTime | Gesto | number · ms | 40 a 450 | 1 | 170 | — | Sí | — |
| release | Salida | number · ms | 12 a 480 | 1 | 92 | — | Sí | — |
| expression | Expresión | number · % | 0 a 100 | 1 | 95 | — | Sí | — |
| gain | Ganancia | number · % | 0 a 120 | 1 | 76 | — | Sí | — |
| joinMs | Enlace | number · ms | 0 a 95 | 1 | 0 | — | Sí | — |
| swell | Crecimiento | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| chiff | Soplo inicial | number · % | 0 a 200 | 1 | 100 | — | Sí | — |
| vibRise | Entrada vib. | number · ms | 15 a 900 | 1 | 180 | — | Sí | — |
| fallDepth | Caída | number · % | 0 a 150 | 1 | 100 | — | Sí | — |

#### V-Brass · vbrass · 27

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| acousticDetail | Detalle acústico | boolean | — | — | true | — | No | — |
| natural | Variación de ataque y fraseo desde la siguiente nota | boolean | — | — | true | — | No | — |
| projection | Proyección | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| windMotion | Columna de aire | boolean | — | — | true | — | No | — |
| attackMode | Ataque de lengua | string | — | — | "auto" | auto · soft · normal · hard | No | — |
| model | Instrumento | string | — | — | "trumpetBb" | trumpetBb · trumpetC · mutedTrumpet · tenorTrombone · bassTrombone · tuba · horn · flugelhorn · cornet · piccolo · euphonium | No | — |
| style | Articulación | string | — | — | "sustain" | sustain · staccato · marcato · legato · scoop · fall · doit · growl · flutter · shake · rip | No | — |
| pressure | Soplo | number · % | 0 a 100 | 1 | 74 | — | Sí | — |
| air | Aire | number · % | 0 a 100 | 1 | 18 | — | Sí | — |
| attack | Ataque | number · ms | 3 a 170 | 1 | 31 | — | Sí | — |
| tongue | Lengua | number · % | 0 a 100 | 1 | 54 | — | Sí | — |
| body | Cuerpo | number · % | 0 a 100 | 1 | 48 | — | Sí | — |
| bright | Brillo | number · % | 0 a 100 | 1 | 52 | — | Sí | — |
| lip | Labios | number · % | 0 a 100 | 1 | 43 | — | Sí | — |
| vibrato | Vibrato | number · % | 0 a 100 | 1 | 23 | — | Sí | — |
| rate | Velocidad | number · Hz | 3 a 8.5 | 0.1 | 5.4 | — | Sí | — |
| delay | Retardo | number · ms | 0 a 900 | 1 | 245 | — | Sí | — |
| growl | Growl | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| bendTime | Gesto | number · ms | 40 a 450 | 1 | 170 | — | Sí | — |
| release | Salida | number · ms | 12 a 480 | 1 | 87 | — | Sí | — |
| expression | Expresión | number · % | 0 a 100 | 1 | 95 | — | Sí | — |
| gain | Ganancia | number · % | 0 a 120 | 1 | 76 | — | Sí | — |
| joinMs | Enlace | number · ms | 0 a 95 | 1 | 0 | — | Sí | — |
| swell | Crecimiento | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| chiff | Soplo inicial | number · % | 0 a 200 | 1 | 100 | — | Sí | — |
| vibRise | Entrada vib. | number · ms | 15 a 900 | 1 | 180 | — | Sí | — |
| fallDepth | Caída | number · % | 0 a 150 | 1 | 100 | — | Sí | — |

#### V-Andes Winds · vwinds · 15

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | — | string | — | — | "quena" | quena · quenacho · zampona · antara · toyo | No | — |
| breath | Aire (Breath) | number · % | 0 a 100 | 1 | 34 | — | Sí | — |
| chiff | Chiff (Caña) | number · % | 0 a 100 | 1 | 58 | — | Sí | — |
| vibrato | Vibrato | number · % | 0 a 100 | 1 | 48 | — | Sí | — |
| vibSpeed | Vib Rate | number · % | 50 a 180 | 1 | 100 | — | Sí | — |
| vibRise | Vib Rise | number · ms | 5 a 600 | 5 | 220 | — | Sí | — |
| glide | Glide Andino | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| trill | Trino Huayno | boolean | — | — | false | — | No | — |
| hocket | Trenzado Ira/Arca | boolean | — | — | false | — | No | — |
| pipeMotion | Soplo natural | boolean | — | — | true | — | No | — |
| pressure | Presión | number · % | 0 a 100 | 1 | 74 | — | Sí | — |
| turbulence | Turbulencia | number · % | 0 a 100 | 1 | 45 | — | Sí | — |
| bright | Brillo | number · % | 0 a 100 | 1 | 54 | — | Sí | — |
| expression | Expresión | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| gain | Nivel | number · % | 0 a 120 | 1 | 88 | — | Sí | — |

#### V-Andes Strings · vstrings · 13

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | — | string | — | — | "charango" | charango · arpa | No | — |
| strumPattern | — | string | — | — | "huayno" | huayno · repique · cumbia · pluck | No | — |
| detune | Doble Cuerda | number · % | 0 a 100 | 1 | 45 | — | Sí | — |
| body | Caja Madera | number · % | 0 a 100 | 1 | 68 | — | Sí | — |
| bright | Brillo Uña | number · % | 15 a 100 | 1 | 76 | — | Sí | — |
| gain | Nivel | number · % | 20 a 120 | 1 | 86 | — | Sí | — |
| gliss | Glissando Arpa | boolean | — | — | false | — | No | — |
| courseMotion | Pulsación natural | boolean | — | — | true | — | No | — |
| octaveCourse | Octava en 3.er orden | boolean | — | — | false | — | No | — |
| touchVar | Variación | number · % | 0 a 100 | 1 | 34 | — | Sí | — |
| damping | Apagado | number · % | 0 a 100 | 1 | 34 | — | Sí | — |
| resonance | Resonancia | number · % | 0 a 100 | 1 | 44 | — | Sí | — |
| spacing | Barrido | number · ms | 0 a 26 | 1 | 10 | — | Sí | — |

#### V-Cumbia Keys · vkeys · 15

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | — | string | — | — | "m1piano" | m1piano · organ · accordion · brass · lead · strings | No | — |
| cutoff | Cutoff | number · Hz | 400 a 14500 | 100 | 7200 | — | Sí | — |
| musette | Musette / Vibrato | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| attack | Ataque | number · ms | 2 a 400 | 1 | 8 | — | Sí | — |
| release | Release | number · ms | 40 a 1500 | 10 | 380 | — | Sí | — |
| chorus | Detune / Ensamble | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| gain | Nivel | number · % | 20 a 120 | 1 | 84 | — | Sí | — |
| keysAttackMode | Ataque variable | boolean | — | — | — | — | No | — |
| rotary | Rotary | string | — | — | "off" | off · slow · fast | No | — |
| keysHarmonics | Tiradores independientes | boolean | — | — | true | — | No | — |
| bendIn | Bend inicial | number · % | -12 a 12 | 1 | -3 | — | Sí | — |
| keysMotion | Teclas vivas | boolean | — | — | true | — | No | — |
| touch | Pulsación | number · % | 0 a 100 | 1 | 52 | — | Sí | — |
| movement | Movimiento | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| expression | Expresión | number · % | 0 a 100 | 1 | 100 | — | Sí | — |

En Organ, los tiradores cambian las notas mantenidas en directo. Rotary modula panorama e intensidad desde la siguiente nota.

En Villera Lead, el bend modifica la frecuencia de entrada de los dos osciladores principales durante 20 ms. Al reproducir la pista, su pantalla muestra la forma de onda del mezclador. La gráfica de Brass representa la serie ideal de una sierra. En Strings, el ataque mínimo es 90 ms y la cola mínima es 350 ms. En Acordeón el ataque mínimo es 18 ms. La cola se limita a 180 ms en Organ, 220 ms en Acordeón y Lead y 250 ms en Brass.

#### V-Latin Bass · vbass · 18

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| model | — | string | — | — | "finger" | finger · pick · synth | No | — |
| pickup | Pickup | number · % | 0 a 100 | 1 | 55 | — | Sí | — |
| pickAtk | Pick Atk | number · % | 0 a 100 | 1 | 48 | — | Sí | — |
| tone | Tone LPF | number · Hz | 300 a 6500 | 50 | 2400 | — | Sí | — |
| decay | Decay | number · ms | 150 a 1500 | 20 | 650 | — | Sí | — |
| stringBody | Cuerpo de cuerda | boolean | — | — | true | — | No | — |
| subTrim | Sub · Nivel | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| subVel | Vel → Sub | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| slideMs | Slide | number · ms | 0 a 250 | 1 | 0 | — | Sí | — |
| pluckPrecision | Afinación precisa · B0 | boolean | — | — | true | — | No | — |
| subBoost | Sub Lock | number · % | 0 a 100 | 1 | 42 | — | Sí | — |
| gain | Nivel | number · % | 20 a 120 | 1 | 90 | — | Sí | — |
| fiveString | 5.ª cuerda B0 | boolean | — | — | false | — | No | — |
| technique | Técnica | string | — | — | "normal" | normal · slap · pop · fretless · palmMute · slide | No | — |
| chromatic | — | boolean | — | — | false | — | No | — |
| bassMotion | Pulsación viva | boolean | — | — | true | — | No | — |
| falloff | Caída | number · % | 0 a 100 | 1 | 48 | — | Sí | — |
| attackBite | Mordida | number · % | 0 a 100 | 1 | 44 | — | Sí | — |

En Finger y Pick puedes activar la quinta cuerda (Si0) y elegir una técnica. La articulación de la nota tiene prioridad sobre la de la pista. El modo Fretless simula el arrastre de entrada.

#### V-Percussion Engine · vperc · 9

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| humanize | Humanize RR | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| punch | Punch | number · % | 0 a 100 | 1 | 55 | — | Sí | — |
| gain | Nivel | number · % | 0 a 120 | 1 | 92 | — | Sí | — |
| grooveStyle | — | string | — | — | "chicha" | chicha = Groove: Chicha Lima · selvatica = Groove: Selvática · huayno = Groove: Huayno · cumbia_arg = Groove: Cumbia Arg | No | — |
| tune | Afinación | number · st | -7 a 7 | 1 | 0 | — | Sí | — |
| handMotion | Golpe natural | boolean | — | — | true | — | No | — |
| edge | Borde | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| ring | Cuerpo | number · % | 0 a 100 | 1 | 58 | — | Sí | — |
| room | Sala | number · % | 0 a 100 | 1 | 18 | — | Sí | — |

#### V-Sampler Engine · vsampler · 22

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| stretchMode | — | string | — | — | "classic" | classic · tones · beats · texture · complex · hq · formant | No | — |
| stretchPct | — | number | 50 a 200 | — | 100 | — | Sí | — |
| rrMode | Round-Robin | boolean | — | — | true | — | No | — |
| rrIndependent | RR por grupo de zonas | boolean | — | — | — | — | No | — |
| strictZones | Solo zonas coincidentes | boolean | — | — | — | — | No | — |
| useStarter | — | boolean | — | — | false | — | No | — |
| loopOn | Loop Sustain | boolean | — | — | false | — | No | — |
| loopStartXfade | Crossfade desde inicio del recorte | boolean | — | — | true | — | No | — |
| transpose | transpose | number | -24 a 24 | — | — | — | No | — |
| fineCents | fineCents | number | -100 a 100 | — | — | — | Sí | — |
| attack | Attack | number · ms | 2 a 500 | 1 | 12 | — | Sí | — |
| decay | Decay | number · ms | 20 a 2000 | 10 | 280 | — | Sí | — |
| sustain | Sustain | number · % | 5 a 100 | 1 | 82 | — | Sí | — |
| release | Release | number · ms | 30 a 1800 | 10 | 320 | — | Sí | — |
| filterCut | Filter LPF | number · Hz | 250 a 17500 | 50 | 12500 | — | Sí | — |
| filterRes | Resonance | number · q | 0.5 a 10 | 0.1 | 1.2 | — | Sí | — |
| layerFade | Cruce WAV | number · vel | 0 a 24 | 1 | 0 | — | Sí | — |
| loopXfadeMs | loopXfadeMs | number | 0 a 40 | — | 8 | — | Sí | — |
| gain | Nivel | number · % | 0 a 120 | 1 | 88 | — | Sí | — |
| sampleMotion | Filtro expresivo y cruce adaptativo | boolean | — | — | true | — | No | — |
| velFilter | Vel → filtro | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| keyFilter | Tecla → filtro | number · % | 0 a 100 | 1 | 0 | — | Sí | — |

#### EQ Eight · eq8 · 5

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| precisionGain | Cambiar el cálculo de Auto-G. Original conserva el ajuste del proyecto | boolean | — | — | true | — | No | — |
| autoGain | Auto-G | boolean | — | — | false | — | No | — |
| phaseMode | Fase | string | — | — | "minimum" | minimum · linear | No | — |
| fftSize | Resolución FFT | number | — | — | 2048 | 1024 · 2048 · 4096 · 8192 | No | — |
| mode | Modo | string | — | — | "stereo" | stereo · ms | No | — |

#### V-Compressor · comp · 34

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mix | Dry/Wet | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| rmsMs | Ventana RMS | number · ms | 0 a 100 | — | 0 | — | Sí | — |
| holdMs | Hold | number · ms | 0 a 500 | 1 | 0 | — | Sí | — |
| stereoLink | Enlace | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| autoGain | Auto Gain | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| sc0Hz | Hz | number · Hz | 20 a 20000 | 1 | 80 | — | Sí | — |
| sc0Db | Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| sc0Q | Q | number | 0.2 a 16 | 0.1 | 1 | — | Sí | — |
| sc1Hz | Hz | number · Hz | 20 a 20000 | 1 | 240 | — | Sí | — |
| sc1Db | Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| sc1Q | Q | number | 0.2 a 16 | 0.1 | 1 | — | Sí | — |
| sc2Hz | Hz | number · Hz | 20 a 20000 | 1 | 700 | — | Sí | — |
| sc2Db | Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| sc2Q | Q | number | 0.2 a 16 | 0.1 | 1 | — | Sí | — |
| sc3Hz | Hz | number · Hz | 20 a 20000 | 1 | 1800 | — | Sí | — |
| sc3Db | Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| sc3Q | Q | number | 0.2 a 16 | 0.1 | 1 | — | Sí | — |
| sc4Hz | Hz | number · Hz | 20 a 20000 | 1 | 4500 | — | Sí | — |
| sc4Db | Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| sc4Q | Q | number | 0.2 a 16 | 0.1 | 1 | — | Sí | — |
| sc5Hz | Hz | number · Hz | 20 a 20000 | 1 | 10000 | — | Sí | — |
| sc5Db | Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| sc5Q | Q | number | 0.2 a 16 | 0.1 | 1 | — | Sí | — |
| threshold | Thresh | number · dB | -45 a 0 | 0.5 | -18 | — | Sí | — |
| ratio | Ratio | number · :1 | 1.2 a 20 | 0.2 | 4 | — | Sí | — |
| attack | Attack | number · ms | 0.5 a 200 | 0.5 | 10 | — | Sí | — |
| release | Release | number · ms | 20 a 800 | 10 | 140 | — | Sí | — |
| knee | Knee | number · dB | 0 a 30 | 1 | 6 | — | Sí | — |
| makeup | Makeup | number · dB | -12 a 24 | 0.5 | 0 | — | Sí | — |
| scHpf | SC HPF | number · Hz | 20 a 1000 | 5 | 90 | — | Sí | — |
| model | Modelo | string | — | — | "clean" | classic = Classic · clean = Clean · vca = VCA · fet = FET · optical = Optical · mu = Vari-Mu · t90 = T90 | No | — |
| scMode | Detector | string | — | — | — | curve = Interno / Curva · audio = Sidechain de audio | No | — |
| lookahead | Lookahead | number · ms | 0 a 20 | 1 | 6 | — | No | — |
| stereoMode | Canal | number | — | — | 0 | 0 = Estéreo L/R · 1 = Mid / Side · 2 = Solo Mid · 3 = Solo Side | No | — |

#### Gate / Expander · gate · 11

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threshold | Umbral | number · dB | -60 a -6 | 0.5 | -36 | — | Sí | — |
| floorDb | Piso | number · dB | -80 a -6 | 1 | -48 | — | Sí | — |
| attack | Ataque | number · ms | 0.5 a 100 | 0.5 | 2 | — | Sí | — |
| release | Release | number · ms | 15 a 600 | 1 | 90 | — | Sí | — |
| hpf | SC HPF | number · Hz | 20 a 1000 | 5 | 80 | — | Sí | — |
| hysteresis | Histéresis | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| holdMs | Hold | number · ms | 0 a 600 | 1 | 45 | — | Sí | — |
| expRatio | Ratio | number · :1 | 1 a 20 | 0.1 | 4 | — | Sí | — |
| expand | Expansión | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| adaptive | Motor adaptativo | boolean | — | — | true | — | No | — |
| lookahead | Anticipación | number · ms | 0 a 20 | 1 | 0 | — | No | — |

#### V-De-Esser · deesser · 11

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| freq | Centro | number · Hz | 2000 a 12500 | 50 | 6200 | — | Sí | — |
| threshold | Umbral | number · dB | -50 a 0 | 0.5 | -24 | — | Sí | — |
| amount | Cantidad | number · % | 0 a 100 | 1 | 55 | — | Sí | — |
| listen | — | boolean | — | — | false | — | No | — |
| tracking | Seguimiento | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| q | Q | number | 0.5 a 6 | 0.1 | 1.6 | — | Sí | — |
| range | Límite | number · dB | 0 a 24 | 0.5 | 9 | — | Sí | — |
| attack | Ataque | number · ms | 0.1 a 30 | 0.1 | 1 | — | Sí | — |
| release | Release | number · ms | 10 a 400 | 1 | 65 | — | Sí | — |
| mode | — | string | — | — | "split" | split = Banda selectiva · wide = Banda completa | No | — |
| adaptive | Motor adaptativo | boolean | — | — | true | — | No | — |

#### Saturator · sat · 24

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phaseAlign | Compensa la latencia Dry/Wet y entre pistas. Desactiva para usar la ru | boolean | — | — | true | — | No | — |
| cleanFilters | cleanFilters | boolean | — | — | true | — | No | — |
| matchLive | matchLive | boolean | — | — | true | — | No | — |
| drive | Drive | number · dB | 0 a 24 | 0.5 | 6 | — | No | — |
| bipolar | Shaper bipolar independiente + / - | boolean | — | — | false | — | No | — |
| posDrive | +Drv | number · dB | 0 a 24 | 0.5 | 6 | — | No | — |
| negDrive | -Drv | number · dB | 0 a 24 | 0.5 | 9 | — | No | — |
| bias | Bias | number · % | -0.45 a 0.45 | 0.01 | 0 | — | No | — |
| fbOn | Tuned Feedback resonante a nota musical | boolean | — | — | false | — | No | — |
| fbNote | — | number | — | — | 45 | 28 · 31 · 33 · 36 · 38 · 40 · 41 · 43 · 45 · 47 · 48 · 50 · 52 · 55 · 57 · 60 · 64 · 69 | No | — |
| fbMix | FB Mix | number · % | 0 a 100 | 1 | 45 | — | No | — |
| outDb | Output | number · dB | -18 a 12 | 0.5 | -1.5 | — | Sí | — |
| wet | Wet | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| mode | — | number | — | — | 0 | 0 = Soft Clip · 1 = Analog Tube · 2 = Hard Clip · 3 = Sine Fold · 4 = Digital Step · 5 = Asym Grit · 6 = Even Bias · 7 = Warm Diode · 8 = Tape Knee | No | — |
| autoGain | autoGain | boolean | — | — | 1 | — | No | — |
| osLive | — | string | — | — | "4x" | none = 1× · 2x = 2× · 4x = 4× | No | — |
| preCut | Pre HP | number · Hz | 20 a 1200 | 10 | 20 | — | Sí | — |
| postCut | Post LP | number · Hz | 1200 a 20000 | 200 | 20000 | — | Sí | — |
| posMode | — | number | — | — | 1 | 0 = + Soft Clip · 1 = + Analog Tube · 2 = + Hard Clip · 3 = + Sine Fold · 4 = + Digital Step · 5 = + Asym Grit · 6 = + Even Bias · 7 = + Warm Diode · 8 = + Tape Knee | No | — |
| negMode | — | number | — | — | 5 | 0 = - Soft Clip · 1 = - Analog Tube · 2 = - Hard Clip · 3 = - Sine Fold · 4 = - Digital Step · 5 = - Asym Grit · 6 = - Even Bias · 7 = - Warm Diode · 8 = - Tape Knee | No | — |
| fbAmt | FB Amt | number · % | -90 a 90 | 1 | 52 | — | No | — |
| fbDamp | Damp | number · Hz | 400 a 16000 | 100 | 4200 | — | Sí | — |
| weightedMatch | — | boolean | — | — | — | — | No | — |
| previewHq | Vista previa HQ | boolean | — | — | true | — | No | — |

#### V-Transient · trans · 4

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| attack | Attack | number · % | -100 a 100 | 1 | 25 | — | Sí | — |
| sustain | Sustain | number · % | -100 a 100 | 2 | -10 | — | Sí | — |
| mix | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| freq | Snap | number · Hz | 400 a 6000 | 50 | 1800 | — | Sí | — |

#### Track Delay & Space · trackfx · 9

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dlRatio | R / L | number · % | 25 a 125 | 1 | 75 | — | No | — |
| dlTime | Delay T | number · ms | 30 a 900 | 5 | 240 | — | Sí | — |
| dlFb | Feedbk | number · % | 0 a 75 | 1 | 28 | — | Sí | — |
| dlMix | Del Mix | number · % | 0 a 85 | 1 | 18 | — | Sí | — |
| revMix | Rev Mix | number · % | 0 a 85 | 1 | 16 | — | Sí | — |
| hiCut | HiCut | number · Hz | 1000 a 16000 | 100 | 7200 | — | Sí | — |
| revPre | Rev Pre | number · ms | 0 a 250 | 1 | — | — | Sí | — |
| duck | Duck | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| room | Espacio | string | — | — | "classic" | classic · room · plate · hall · wood · chamber | No | — |

#### V-Multiband Drive · mb · 41

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phaseAlign | Compensa la latencia Dry/Wet y entre pistas. Desactiva para usar la ru | boolean | — | — | true | — | No | — |
| matchLive | matchLive | boolean | — | — | true | — | No | — |
| xLow | X-Low | number · Hz | 50 a 650 | 10 | 160 | — | Sí | — |
| xHigh | X-High | number · Hz | 700 a 12000 | 100 | 3200 | — | Sí | — |
| lowG | Out | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| midG | Out | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| highG | Out | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| lowD | Drv | number · dB | 0 a 24 | 0.5 | 0 | — | No | — |
| midD | Drv | number · dB | 0 a 24 | 0.5 | 0 | — | No | — |
| highD | Drv | number · dB | 0 a 24 | 0.5 | 0 | — | No | — |
| osLive | — | string | — | — | "4x" | none = 1× · 2x = 2× · 4x = 4× | No | — |
| fbOn | Tuned Feedback post-suma | boolean | — | — | false | — | No | — |
| outDb | Master | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| lowBip | Saturación bipolar independiente +/- banda LOW | boolean | — | — | false | — | No | — |
| lowM | — | number | — | — | 0 | 0 = Soft Clip · 1 = Analog Tube · 2 = Hard Clip · 3 = Sine Fold · 4 = Digital Step · 5 = Asym Grit · 6 = Even Bias · 7 = Warm Diode · 8 = Tape Knee | No | — |
| lowW | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| midBip | Saturación bipolar independiente +/- banda MID | boolean | — | — | false | — | No | — |
| midM | — | number | — | — | 1 | 0 = Soft Clip · 1 = Analog Tube · 2 = Hard Clip · 3 = Sine Fold · 4 = Digital Step · 5 = Asym Grit · 6 = Even Bias · 7 = Warm Diode · 8 = Tape Knee | No | — |
| midW | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| highBip | Saturación bipolar independiente +/- banda HIGH | boolean | — | — | false | — | No | — |
| highM | — | number | — | — | 0 | 0 = Soft Clip · 1 = Analog Tube · 2 = Hard Clip · 3 = Sine Fold · 4 = Digital Step · 5 = Asym Grit · 6 = Even Bias · 7 = Warm Diode · 8 = Tape Knee | No | — |
| highW | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| dynamics | Compresión por banda | boolean | — | — | — | — | No | — |
| lowNegM | — | number | — | — | 0 | 0 = - Soft Clip · 1 = - Analog Tube · 2 = - Hard Clip · 3 = - Sine Fold · 4 = - Digital Step · 5 = - Asym Grit · 6 = - Even Bias · 7 = - Warm Diode · 8 = - Tape Knee | No | — |
| lowNegD | -Drive dB | number | 0 a 24 | 1 | 0 | — | No | — |
| lowThreshold | Thresh | number · dB | -60 a 0 | 1 | — | — | No | — |
| lowRatio | Ratio | number · :1 | 1 a 12 | 0.25 | — | — | No | — |
| midNegM | — | number | — | — | 5 | 0 = - Soft Clip · 1 = - Analog Tube · 2 = - Hard Clip · 3 = - Sine Fold · 4 = - Digital Step · 5 = - Asym Grit · 6 = - Even Bias · 7 = - Warm Diode · 8 = - Tape Knee | No | — |
| midNegD | -Drive dB | number | 0 a 24 | 1 | 6 | — | No | — |
| midThreshold | Thresh | number · dB | -60 a 0 | 1 | — | — | No | — |
| midRatio | Ratio | number · :1 | 1 a 12 | 0.25 | — | — | No | — |
| highNegM | — | number | — | — | 0 | 0 = - Soft Clip · 1 = - Analog Tube · 2 = - Hard Clip · 3 = - Sine Fold · 4 = - Digital Step · 5 = - Asym Grit · 6 = - Even Bias · 7 = - Warm Diode · 8 = - Tape Knee | No | — |
| highNegD | -Drive dB | number | 0 a 24 | 1 | 0 | — | No | — |
| highThreshold | Thresh | number · dB | -60 a 0 | 1 | — | — | No | — |
| highRatio | Ratio | number · :1 | 1 a 12 | 0.25 | — | — | No | — |
| dynAtk | Attack | number · ms | 1 a 100 | 1 | — | — | Sí | — |
| dynRel | Release | number · ms | 20 a 600 | 5 | — | — | Sí | — |
| fbNote | — | number | — | — | 45 | 28 · 31 · 33 · 36 · 38 · 40 · 41 · 43 · 45 · 47 · 48 · 50 · 52 · 55 · 57 · 60 · 64 · 69 | No | — |
| fbAmt | fbAmt | number | -85 a 85 | 1 | 45 | — | No | — |
| fbDamp | fbDamp | number | 400 a 14000 | 100 | 4200 | — | No | — |
| previewHq | Vista previa HQ | boolean | — | — | — | — | No | — |

#### Shaper 3B · shaper · 12

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| band | — | string | — | — | "full" | full · low · mid · high | No | — |
| target | — | string | — | — | "vol" | vol · filter · pan | No | — |
| depth | Depth | number · % | 0 a 100 | 1 | 100 | — | No | — |
| mix | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| ms | — | number | 20 a 2000 | — | 240 | — | No | — |
| soloBand | Aislar solo la banda procesada | boolean | — | — | false | — | No | — |
| trigMode | — | string | — | — | "transport" | transport = Sync: Transporte · midi = Trigger: MIDI / Pad · follower = Signal Follower | No | — |
| syncDiv | — | string | — | — | "1/4" | 1/16 = 1/16 · 1/8T = 1/8T · 1/8 = 1/8 · 1/4 = 1/4 · 1/2 = 1/2 · 1/1 = 1/1 | No | — |
| filtMin | Min Hz | number · Hz | 80 a 8000 | 20 | 260 | — | No | — |
| filtMax | Max Hz | number · Hz | 500 a 18000 | 100 | 9200 | — | No | — |
| xLow | X-Low | number · Hz | 50 a 650 | 10 | 160 | — | No | — |
| xHigh | X-High | number · Hz | 700 a 12000 | 100 | 3200 | — | No | — |

#### Vocoder espectral · vocoder · 7

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| detail | Suavizado espectral | number · bins | 1 a 24 | 1 | 5 | — | Sí | — |
| formant | Formantes | number · st | -12 a 12 | 0.1 | 0 | — | Sí | — |
| clarity | Dicción | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| articulation | Articulación | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| outDb | Salida | number · dB | -24 a 12 | 1 | 0 | — | Sí | — |
| resolution | FFT | number | — | — | 1024 | 1024 · 2048 · 4096 | No | — |

### Cadena vocal integrada

V-Vocal Strip usa los procesadores nativos en serie. Pulsa el nombre de una etapa para editarla sin activarla. Su interruptor la incorpora al audio y al cálculo de latencia. El selector de ajustes restablece la cadena y conserva Entrada, tónica y escala. Usa Deshacer para volver al estado previo.

- Para una entrevista, parte de Locución y escucha los finales de palabra al ajustar la puerta.
- Para una voz principal, elige Voz al frente y verifica la escala antes de afinar. Iguala la salida con la entrada al comparar.
- Para automatizar el espacio, activa Espacio y dibuja la curva de trackfx_dlMix. Apagar la etapa conserva la curva sin procesarla.
- Para construir la cadena desde cero, usa Inicio vacío. La salida global sigue disponible.

Desde v265 ajusta Entrada antes de comprimir. Copia A → B para comparar una variante con la original. Usa A/B en la cabecera o Usar A y Usar B en la ventana flotante. Puedes mover la etapa seleccionada con Antes y Después. Restablecer etapa conserva las demás etapas. Para comparar durante la reproducción mantén Seca o Delta. Igualar ajusta Salida hasta 6 dB por pulsación según el RMS observado en ambos canales. La medición es aproximada y requiere señal. El botón Picos limpia los máximos observados.

#### V-Convolver · convolver · 5

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wet | Mezcla | number · % | 0 a 100 | 1 | 25 | — | Sí | — |
| pre | Pre-delay | number · ms | 0 a 500 | 0.1 | 12 | — | Sí | — |
| low | Pasa altos | number · Hz | 0 a 1600 | 1 | 60 | — | Sí | — |
| high | Pasa bajos | number · Hz | 800 a 24000 | 1 | 14000 | — | Sí | — |
| outDb | Salida | number · dB | -36 a 12 | 0.1 | 0 | — | Sí | — |

#### V-Vocal Strip · vocalstrip · 68

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| stripIn | Entrada | number · dB | -24 a 24 | 0.1 | 0 | — | Sí | — |
| stripBlend | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| stripOut | Salida | number · dB | -18 a 12 | 0.1 | 0 | — | Sí | — |
| vocalclean_breath | Limpieza · Soplo | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| vocalclean_click | Limpieza · Clics | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| vocalclean_plosive | Limpieza · Explosivas | number · dB | 0 a 24 | 0.5 | 10 | — | Sí | — |
| vocalclean_floorDb | Limpieza · Respira bajo | number · dB | -65 a -12 | 1 | -32 | — | Sí | — |
| vocalclean_lowHz | Limpieza · Graves | number · Hz | 55 a 240 | 1 | 115 | — | Sí | — |
| vocalclean_mix | Limpieza · Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| gate_threshold | Puerta · Umbral | number · dB | -60 a -6 | 0.5 | -36 | — | Sí | — |
| gate_floorDb | Puerta · Piso | number · dB | -80 a -6 | 1 | -48 | — | Sí | — |
| gate_holdMs | Puerta · Hold | number · ms | 0 a 600 | 1 | 45 | — | Sí | — |
| gate_attack | Puerta · Ataque | number · ms | 0.5 a 100 | 0.5 | 2 | — | Sí | — |
| gate_release | Puerta · Release | number · ms | 15 a 600 | 1 | 90 | — | Sí | — |
| gate_hysteresis | Puerta · Histéresis | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| gate_expand | Puerta · Expansión | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| tune_strength | Afinación · Intensidad | number · % | 0 a 100 | 1 | 90 | — | Sí | — |
| tune_speed | Afinación · Afinar | number · ms | 0 a 300 | 1 | 38 | — | Sí | — |
| tune_human | Afinación · Vibrato | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| tune_dead | Afinación · Tolerancia | number · ct | 0 a 50 | 1 | 4 | — | Sí | — |
| tune_confidence | Afinación · Confianza | number · % | 40 a 98 | 1 | 72 | — | Sí | — |
| tune_mix | Afinación · Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| deesser_freq | Sibilancia · Centro | number · Hz | 2000 a 12500 | 50 | 6200 | — | Sí | — |
| deesser_threshold | Sibilancia · Umbral | number · dB | -50 a 0 | 0.5 | -24 | — | Sí | — |
| deesser_amount | Sibilancia · Cantidad | number · % | 0 a 100 | 1 | 38 | — | Sí | — |
| deesser_tracking | Sibilancia · Seguimiento | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| deesser_range | Sibilancia · Límite | number · dB | 0 a 24 | 0.5 | 9 | — | Sí | — |
| deesser_release | Sibilancia · Release | number · ms | 10 a 400 | 1 | 65 | — | Sí | — |
| comp_threshold | Compresión · Umbral | number · dB | -45 a 0 | 0.5 | -18 | — | Sí | — |
| comp_ratio | Compresión · Ratio | number · :1 | 1.2 a 20 | 0.1 | 2 | — | Sí | — |
| comp_attack | Compresión · Ataque | number · ms | 0.5 a 200 | 0.5 | 12 | — | Sí | — |
| comp_release | Compresión · Release | number · ms | 20 a 800 | 1 | 120 | — | Sí | — |
| comp_knee | Compresión · Knee | number · dB | 0 a 30 | 0.5 | 6 | — | Sí | — |
| comp_makeup | Compresión · Makeup | number · dB | -12 a 24 | 0.1 | 0 | — | Sí | — |
| comp_mix | Compresión · Mezcla | number · % | 0 a 100 | 1 | 78 | — | Sí | — |
| eq8_band1F | Tono · Pasa altos | number · Hz | 20 a 350 | 1 | 65 | — | Sí | — |
| eq8_band2G | Tono · Cuerpo | number · dB | -12 a 12 | 0.1 | 0 | — | Sí | — |
| eq8_band3G | Tono · Presencia | number · dB | -12 a 12 | 0.1 | 0 | — | Sí | — |
| eq8_band4G | Tono · Aire | number · dB | -12 a 12 | 0.1 | 0 | — | Sí | — |
| eq8_band3F | Tono · Centro | number · Hz | 1000 a 6500 | 10 | 3200 | — | Sí | — |
| eq8_band3Q | Tono · Q | number | 0.2 a 6 | 0.1 | 0.9 | — | Sí | — |
| sat_wet | Color · Mezcla | number · % | 0 a 100 | 1 | 25 | — | Sí | — |
| sat_outDb | Color · Salida | number · dB | -18 a 12 | 0.1 | 0 | — | Sí | — |
| doubler_mix | Dobles · Mezcla | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| doubler_width | Dobles · Anchura | number · % | 0 a 100 | 1 | 85 | — | Sí | — |
| doubler_delayMs | Dobles · Desfase | number · ms | 5 a 45 | 0.1 | 17 | — | Sí | — |
| doubler_depthMs | Dobles · Variación | number · ms | 0 a 9 | 0.1 | 3 | — | Sí | — |
| doubler_rate | Dobles · Ritmo | number · Hz | 0.05 a 2 | 0.01 | 0.38 | — | Sí | — |
| doubler_detune | Dobles · Deriva | number · ct | 0 a 24 | 1 | 8 | — | Sí | — |
| trackfx_dlMix | Espacio · Eco | number · % | 0 a 85 | 1 | 9 | — | Sí | — |
| trackfx_revMix | Espacio · Reverb | number · % | 0 a 85 | 1 | 12 | — | Sí | — |
| trackfx_dlTime | Espacio · Tiempo | number · ms | 30 a 900 | 1 | 245 | — | Sí | — |
| trackfx_dlFb | Espacio · Feedback | number · % | 0 a 75 | 1 | 22 | — | Sí | — |
| trackfx_revPre | Espacio · Pre-delay | number · ms | 0 a 250 | 1 | 22 | — | Sí | — |
| trackfx_hiCut | Espacio · Corte | number · Hz | 1000 a 16000 | 50 | 6800 | — | Sí | — |
| trackfx_duck | Espacio · Ducking | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| vocalclean_on | Limpieza | boolean | — | — | false | — | No | — |
| gate_on | Puerta | boolean | — | — | false | — | No | — |
| tune_on | Afinación | boolean | — | — | false | — | No | — |
| deesser_on | Sibilancia | boolean | — | — | true | — | No | — |
| comp_on | Compresión | boolean | — | — | true | — | No | — |
| eq8_on | Tono | boolean | — | — | true | — | No | — |
| sat_on | Color | boolean | — | — | false | — | No | — |
| sat_drive | Color · Drive | number · dB | 0 a 24 | 0.1 | 3 | — | No | — |
| doubler_on | Dobles | boolean | — | — | false | — | No | — |
| trackfx_on | Espacio | boolean | — | — | false | — | No | — |
| tune_root | Tónica | number | — | — | 0 | 0 · 1 · 2 · 3 · 4 · 5 · 6 · 7 · 8 · 9 · 10 · 11 | No | — |
| tune_scale | Escala | number | — | — | 0 | 0 · 1 · 2 · 3 · 4 · 5 | No | — |

#### V-Tune · tune · 10

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| root | Tónica | number | 0 a 11 | 1 | 0 | 0 = Do · 1 = Do♯ · 2 = Re · 3 = Mi♭ · 4 = Mi · 5 = Fa · 6 = Fa♯ · 7 = Sol · 8 = La♭ · 9 = La · 10 = Si♭ · 11 = Si | Sí | — |
| scale | Escala | number | 0 a 5 | 1 | 0 | 0 = Cromática · 1 = Mayor · 2 = Menor · 3 = Menor arm. · 4 = Pent. mayor · 5 = Pent. menor | Sí | — |
| a4 | La4 | number · Hz | 400 a 480 | 0.1 | 440 | — | Sí | — |
| confidence | Confianza | number · % | 40 a 98 | 1 | 72 | — | Sí | — |
| speed | Afinar | number · ms | 0 a 300 | 1 | 38 | — | Sí | — |
| strength | Intensidad | number · % | 0 a 100 | 1 | 90 | — | Sí | — |
| human | Vibrato | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| dead | Tolerancia | number · ct | 0 a 50 | 1 | 4 | — | Sí | — |
| trimCt | Curva | number · ct | -200 a 200 | 1 | 0 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |

#### V-Harmony · harmony · 11

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| root | Tónica | number | 0 a 11 | 1 | 0 | 0 = Do · 1 = Do♯ · 2 = Re · 3 = Mi♭ · 4 = Mi · 5 = Fa · 6 = Fa♯ · 7 = Sol · 8 = La♭ · 9 = La · 10 = Si♭ · 11 = Si | Sí | — |
| scale | Escala | number | 0 a 5 | 1 | 1 | 0 = Cromática · 1 = Mayor · 2 = Menor · 3 = Menor arm. · 4 = Pent. mayor · 5 = Pent. menor | Sí | — |
| a4 | La4 | number · Hz | 400 a 480 | 0.1 | 440 | — | Sí | — |
| confidence | Confianza | number · % | 40 a 98 | 1 | 72 | — | Sí | — |
| sourceMode | Origen | number | 0 a 2 | 1 | 0 | 0 = Escala · 1 = Acorde · 2 = MIDI | Sí | — |
| chord | Acorde | number | 0 a 5 | 1 | 0 | 0 = Mayor · 1 = Menor · 2 = Disminuido · 3 = Sus4 · 4 = 7 · 5 = Menor 7 | Sí | — |
| voices | Voces | number | 1 a 3 | 1 | 2 | — | Sí | — |
| degree | Grados | number | -7 a 7 | 1 | 2 | — | Sí | — |
| spread | Apertura | number · % | 0 a 100 | 1 | 65 | — | Sí | — |
| glide | Glide | number · ms | 0 a 180 | 1 | 20 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 35 | — | Sí | — |

#### V-Doubler · doubler · 6

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| delayMs | Desfase | number · ms | 5 a 45 | 0.1 | 17 | — | Sí | — |
| depthMs | Variación | number · ms | 0 a 9 | 0.1 | 3 | — | Sí | — |
| rate | Ritmo | number · Hz | 0.05 a 2 | 0.01 | 0.38 | — | Sí | — |
| detune | Deriva | number · ct | 0 a 24 | 1 | 8 | — | Sí | — |
| width | Anchura | number · % | 0 a 100 | 1 | 85 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 35 | — | Sí | — |

#### V-Vocal Align · vocalalign · 5

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rangeMs | Buscar | number · ms | 8 a 120 | 1 | 80 | — | Sí | — |
| strength | Ajuste | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| confidence | Confianza | number · % | 20 a 98 | 1 | 62 | — | Sí | — |
| fadeMs | Fundido | number · ms | 3 a 45 | 1 | 14 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |

#### V-Denoise · denoise · 6

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threshold | Umbral | number · dB | -90 a -20 | 1 | -54 | — | Sí | — |
| depth | Máximo | number · dB | 0 a 36 | 0.5 | 12 | — | Sí | — |
| adapt | Adaptar | number · % | 0 a 100 | 1 | 65 | — | Sí | — |
| smoothMs | Suavizar | number · ms | 10 a 400 | 1 | 80 | — | Sí | — |
| protect | Ataques | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |

#### V-DeReverb · dereverb · 6

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rt60 | RT60 | number · ms | 150 a 3500 | 1 | 850 | — | Sí | — |
| depth | Máximo | number · dB | 0 a 24 | 0.5 | 8 | — | Sí | — |
| late | Reflexión | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| direct | Directo | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| lowHz | Desde | number · Hz | 30 a 1200 | 1 | 100 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |

#### V-Vocal Clean · vocalclean · 7

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| breath | Soplo | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| floorDb | Respira bajo | number · dB | -65 a -12 | 1 | -32 | — | Sí | — |
| click | Clics | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| plosive | Explosivas | number · dB | 0 a 24 | 0.5 | 10 | — | Sí | — |
| lowHz | Graves | number · Hz | 55 a 240 | 1 | 115 | — | Sí | — |
| threshold | Disparo | number · dB | -52 a -8 | 1 | -23 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |

#### V-Bass Harmonics · bassharm · 4

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| frequency | Banda grave | number · Hz | 45 a 220 | — | 100 | — | Sí | — |
| amount | Armónicos | number · % | 0 a 100 | — | 25 | — | Sí | — |
| even | Pares | number · % | 0 a 100 | — | 65 | — | Sí | — |
| listen | Solo armónicos | number | 0 a 1 | — | 0 | — | Sí | — |

#### V-Tape · tape · 7

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| drive | Drive | number · dB | 0 a 24 | — | 4 | — | Sí | — |
| memory | Memoria | number · % | 0 a 100 | — | 35 | — | Sí | — |
| ips | Velocidad | number · ips | 5 a 30 | — | 15 | — | Sí | — |
| gap | Entrehierro | number · µm | 1 a 10 | — | 4 | — | Sí | — |
| spacing | Separación | number · µm | 0 a 4 | — | 1 | — | Sí | — |
| outDb | Salida | number · dB | -24 a 6 | — | 0 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | — | 75 | — | Sí | — |

#### V-Rider · rider · 13

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| targetDb | Objetivo | number | -36 a -8 | 1 | -18 | — | Sí | — |
| rise | Subida máx. | number | 0 a 12 | 1 | 3 | — | Sí | — |
| cut | Recorte máx. | number | 0 a 18 | 1 | 6 | — | Sí | — |
| response | Respuesta | number | 30 a 900 | 1 | 180 | — | Sí | — |
| floorDb | Piso | number | -80 a -38 | 1 | -54 | — | Sí | — |
| mix | Mezcla | number | 0 a 100 | 1 | 100 | — | Sí | — |
| writtenDb | Curva | number | -18 a 12 | 1 | 0 | — | Sí | — |
| read | Lectura | number | 0 a 100 | 1 | 0 | — | Sí | — |
| phrase | Frase | number | 0 a 100 | 1 | 0 | — | Sí | — |
| pauseMs | Pausa | number | 50 a 1200 | 5 | 300 | — | Sí | — |
| breath | Proteger aire | number | 0 a 100 | 1 | 0 | — | Sí | — |
| follow | Referencia | number | 0 a 100 | 1 | 0 | — | Sí | — |
| refDb | Base instr. | number | -48 a -6 | 0.5 | -18 | — | Sí | — |

#### Phase Alignment · phasealign · 5

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rotate | All-pass | boolean | — | — | false | — | No | — |
| invert | Ø Invertir | boolean | — | — | false | — | No | — |
| delayMs | Retardo | number · ms | 0 a 50 | 0.001 | 0 | — | Sí | — |
| freq | Frecuencia | number · Hz | 25 a 18000 | 1 | 300 | — | Sí | — |
| q | Q | number | 0.1 a 8 | 0.01 | 0.7 | — | Sí | — |

#### Dynamic EQ Pro · dyneq · 60

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mix | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| outDb | Salida | number · dB | -24 a 12 | 0.5 | 0 | — | Sí | — |
| knee | Knee | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| rms | RMS | number · % | 0 a 100 | 1 | 35 | — | Sí | — |
| b0on | 1 · Activa | number | 0 a 1 | 1 | 0 | — | Sí | — |
| b0freq | 1 · Frecuencia | number · Hz | 25 a 20000 | 1 | 100 | — | Sí | — |
| b0q | 1 · Q | number | 0.25 a 16 | 0.05 | 1.4 | — | Sí | — |
| b0threshold | 1 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b0ratio | 1 · Ratio | number · :1 | 1 a 20 | 0.1 | 3 | — | Sí | — |
| b0range | 1 · Rango | number · dB | -18 a 12 | 0.5 | -5 | — | Sí | — |
| b0attack | 1 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b0release | 1 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b0under | 1 · Umbral inf. | number · dB | -84 a 0 | 0.5 | -42 | — | Sí | — |
| b0liftDb | 1 · Rango inf. | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| b0lowRatio | 1 · Ratio inf. | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b0keyHz | 1 · SC Hz | number · Hz | 0 a 20000 | 1 | 0 | — | Sí | — |
| b0keyQ | 1 · SC Q | number | 0 a 16 | 0.05 | 0 | — | Sí | — |
| b0noiseFloor | 1 · Piso | number · dB | -110 a -40 | 0.5 | -84 | — | Sí | — |
| b1on | 2 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b1freq | 2 · Frecuencia | number · Hz | 25 a 20000 | 1 | 320 | — | Sí | — |
| b1q | 2 · Q | number | 0.25 a 16 | 0.05 | 1.4 | — | Sí | — |
| b1threshold | 2 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b1ratio | 2 · Ratio | number · :1 | 1 a 20 | 0.1 | 3 | — | Sí | — |
| b1range | 2 · Rango | number · dB | -18 a 12 | 0.5 | -5 | — | Sí | — |
| b1attack | 2 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b1release | 2 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b1under | 2 · Umbral inf. | number · dB | -84 a 0 | 0.5 | -42 | — | Sí | — |
| b1liftDb | 2 · Rango inf. | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| b1lowRatio | 2 · Ratio inf. | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b1keyHz | 2 · SC Hz | number · Hz | 0 a 20000 | 1 | 0 | — | Sí | — |
| b1keyQ | 2 · SC Q | number | 0 a 16 | 0.05 | 0 | — | Sí | — |
| b1noiseFloor | 2 · Piso | number · dB | -110 a -40 | 0.5 | -84 | — | Sí | — |
| b2on | 3 · Activa | number | 0 a 1 | 1 | 0 | — | Sí | — |
| b2freq | 3 · Frecuencia | number · Hz | 25 a 20000 | 1 | 2800 | — | Sí | — |
| b2q | 3 · Q | number | 0.25 a 16 | 0.05 | 1.4 | — | Sí | — |
| b2threshold | 3 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b2ratio | 3 · Ratio | number · :1 | 1 a 20 | 0.1 | 3 | — | Sí | — |
| b2range | 3 · Rango | number · dB | -18 a 12 | 0.5 | -5 | — | Sí | — |
| b2attack | 3 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b2release | 3 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b2under | 3 · Umbral inf. | number · dB | -84 a 0 | 0.5 | -42 | — | Sí | — |
| b2liftDb | 3 · Rango inf. | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| b2lowRatio | 3 · Ratio inf. | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b2keyHz | 3 · SC Hz | number · Hz | 0 a 20000 | 1 | 0 | — | Sí | — |
| b2keyQ | 3 · SC Q | number | 0 a 16 | 0.05 | 0 | — | Sí | — |
| b2noiseFloor | 3 · Piso | number · dB | -110 a -40 | 0.5 | -84 | — | Sí | — |
| b3on | 4 · Activa | number | 0 a 1 | 1 | 0 | — | Sí | — |
| b3freq | 4 · Frecuencia | number · Hz | 25 a 20000 | 1 | 7300 | — | Sí | — |
| b3q | 4 · Q | number | 0.25 a 16 | 0.05 | 1.4 | — | Sí | — |
| b3threshold | 4 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b3ratio | 4 · Ratio | number · :1 | 1 a 20 | 0.1 | 3 | — | Sí | — |
| b3range | 4 · Rango | number · dB | -18 a 12 | 0.5 | -5 | — | Sí | — |
| b3attack | 4 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b3release | 4 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b3under | 4 · Umbral inf. | number · dB | -84 a 0 | 0.5 | -42 | — | Sí | — |
| b3liftDb | 4 · Rango inf. | number · dB | -18 a 12 | 0.5 | 0 | — | Sí | — |
| b3lowRatio | 4 · Ratio inf. | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b3keyHz | 4 · SC Hz | number · Hz | 0 a 20000 | 1 | 0 | — | Sí | — |
| b3keyQ | 4 · SC Q | number | 0 a 16 | 0.05 | 0 | — | Sí | — |
| b3noiseFloor | 4 · Piso | number · dB | -110 a -40 | 0.5 | -84 | — | Sí | — |

#### V-Resonance · resonance · 12

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| depth | Máximo | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| threshold | Relieve | number · dB | 0 a 30 | 0.5 | 10 | — | Sí | — |
| amount | Intensidad | number · % | 0 a 100 | 1 | 45 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| lowHz | Desde | number · Hz | 30 a 18000 | 5 | 180 | — | Sí | — |
| highHz | Hasta | number · Hz | 100 a 22000 | 5 | 14500 | — | Sí | — |
| width | Ancho | number · bins | 1 a 8 | 1 | 2 | — | Sí | — |
| floor | Piso | number · dB | -110 a -24 | 1 | -72 | — | Sí | — |
| attack | Ataque | number · ms | 1 a 200 | 1 | 30 | — | Sí | — |
| release | Release | number · ms | 10 a 1500 | 1 | 150 | — | Sí | — |
| guard | Transitorios | number · % | 0 a 100 | 1 | 60 | — | Sí | — |
| focus | Entorno | number · % | 5 a 50 | 1 | 20 | — | Sí | — |

#### V-Transient · Pro · transient · 43

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| punch | Attack | number · % | -100 a 100 | 1 | 20 | — | Sí | — |
| body | Sustain | number · % | -100 a 100 | 1 | -10 | — | Sí | — |
| snap | Respuesta | number · ms | 0.1 a 12 | 0.1 | 0.6 | — | Sí | — |
| length | Ventana | number · ms | 15 a 250 | 1 | 45 | — | Sí | — |
| tail | Cola | number · ms | 30 a 900 | 1 | 180 | — | Sí | — |
| sense | Sensibilidad | number · % | 0 a 100 | 1 | 55 | — | Sí | — |
| floor | Piso | number · dB | -90 a -20 | 0.5 | -65 | — | Sí | — |
| detHP | HPF detector | number · Hz | 10 a 1200 | 1 | 70 | — | Sí | — |
| mix | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| outDb | Salida | number · dB | -24 a 12 | 0.5 | 0 | — | Sí | — |
| rms | RMS | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| guard | Rearme | number · ms | 0 a 180 | 1 | 0 | — | Sí | — |
| xLow | Cruce grave | number · Hz | 40 a 700 | 1 | 160 | — | Sí | — |
| xHigh | Cruce agudo | number · Hz | 800 a 14000 | 1 | 3200 | — | Sí | — |
| inner0 | Interior 1 | number · Hz | 45 a 13900 | 1 | 400 | — | Sí | — |
| inner1 | Interior 2 | number · Hz | 45 a 13900 | 1 | 800 | — | Sí | — |
| inner2 | Interior 3 | number · Hz | 45 a 13900 | 1 | 1600 | — | Sí | — |
| directSum | Suma directa | number | 0 a 1 | 1 | 0 | — | Sí | — |
| b0on | B1 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b0hit | B1 · Δ ataque | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b0ring | B1 · Δ sustain | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b0detect | B1 · Sensibilidad | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| b1on | B2 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b1hit | B2 · Δ ataque | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b1ring | B2 · Δ sustain | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b1detect | B2 · Sensibilidad | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| b2on | B3 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b2hit | B3 · Δ ataque | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b2ring | B3 · Δ sustain | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b2detect | B3 · Sensibilidad | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| b3on | B4 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b3hit | B4 · Δ ataque | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b3ring | B4 · Δ sustain | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b3detect | B4 · Sensibilidad | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| b4on | B5 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b4hit | B5 · Δ ataque | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b4ring | B5 · Δ sustain | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b4detect | B5 · Sensibilidad | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| b5on | B6 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b5hit | B6 · Δ ataque | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b5ring | B6 · Δ sustain | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b5detect | B6 · Sensibilidad | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| bandsCount | Bandas | number | 1 a 6 | 1 | 1 | — | No | — |

#### V-Multiband Dynamics · multidyn · 95

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| xLow | Cruce grave | number · Hz | 40 a 700 | 1 | 160 | — | Sí | — |
| xHigh | Cruce agudo | number · Hz | 800 a 14000 | 1 | 3200 | — | Sí | — |
| inner0 | Interior 1 | number · Hz | 45 a 13900 | 1 | 400 | — | Sí | — |
| inner1 | Interior 2 | number · Hz | 45 a 13900 | 1 | 800 | — | Sí | — |
| inner2 | Interior 3 | number · Hz | 45 a 13900 | 1 | 1600 | — | Sí | — |
| directSum | Suma directa | number | 0 a 1 | 1 | 0 | — | Sí | — |
| amount | Cantidad | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| outDb | Salida | number · dB | -24 a 12 | 0.5 | 0 | — | Sí | — |
| knee | Knee | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| rms | RMS | number · % | 0 a 100 | 1 | 75 | — | Sí | — |
| b0on | B1 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b0threshold | B1 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b0ratio | B1 · Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b0below | B1 · Umbral inf. | number · dB | -84 a -1 | 0.5 | -48 | — | Sí | — |
| b0lift | B1 · Bajos niveles | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b0range | B1 · Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| b0attack | B1 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b0release | B1 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b0trim | B1 · Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| b0curve0 | B1 · Curva -72 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b0curve1 | B1 · Curva -48 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b0curve2 | B1 · Curva -24 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b0curve3 | B1 · Curva -12 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b0curve4 | B1 · Curva 0 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b1on | B2 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b1threshold | B2 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b1ratio | B2 · Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b1below | B2 · Umbral inf. | number · dB | -84 a -1 | 0.5 | -48 | — | Sí | — |
| b1lift | B2 · Bajos niveles | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b1range | B2 · Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| b1attack | B2 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b1release | B2 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b1trim | B2 · Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| b1curve0 | B2 · Curva -72 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b1curve1 | B2 · Curva -48 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b1curve2 | B2 · Curva -24 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b1curve3 | B2 · Curva -12 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b1curve4 | B2 · Curva 0 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b2on | B3 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b2threshold | B3 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b2ratio | B3 · Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b2below | B3 · Umbral inf. | number · dB | -84 a -1 | 0.5 | -48 | — | Sí | — |
| b2lift | B3 · Bajos niveles | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b2range | B3 · Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| b2attack | B3 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b2release | B3 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b2trim | B3 · Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| b2curve0 | B3 · Curva -72 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b2curve1 | B3 · Curva -48 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b2curve2 | B3 · Curva -24 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b2curve3 | B3 · Curva -12 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b2curve4 | B3 · Curva 0 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b3on | B4 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b3threshold | B4 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b3ratio | B4 · Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b3below | B4 · Umbral inf. | number · dB | -84 a -1 | 0.5 | -48 | — | Sí | — |
| b3lift | B4 · Bajos niveles | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b3range | B4 · Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| b3attack | B4 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b3release | B4 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b3trim | B4 · Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| b3curve0 | B4 · Curva -72 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b3curve1 | B4 · Curva -48 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b3curve2 | B4 · Curva -24 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b3curve3 | B4 · Curva -12 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b3curve4 | B4 · Curva 0 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b4on | B5 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b4threshold | B5 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b4ratio | B5 · Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b4below | B5 · Umbral inf. | number · dB | -84 a -1 | 0.5 | -48 | — | Sí | — |
| b4lift | B5 · Bajos niveles | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b4range | B5 · Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| b4attack | B5 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b4release | B5 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b4trim | B5 · Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| b4curve0 | B5 · Curva -72 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b4curve1 | B5 · Curva -48 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b4curve2 | B5 · Curva -24 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b4curve3 | B5 · Curva -12 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b4curve4 | B5 · Curva 0 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b5on | B6 · Activa | number | 0 a 1 | 1 | 1 | — | Sí | — |
| b5threshold | B6 · Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| b5ratio | B6 · Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| b5below | B6 · Umbral inf. | number · dB | -84 a -1 | 0.5 | -48 | — | Sí | — |
| b5lift | B6 · Bajos niveles | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| b5range | B6 · Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| b5attack | B6 · Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| b5release | B6 · Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| b5trim | B6 · Ganancia | number · dB | -18 a 18 | 0.5 | 0 | — | Sí | — |
| b5curve0 | B6 · Curva -72 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b5curve1 | B6 · Curva -48 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b5curve2 | B6 · Curva -24 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b5curve3 | B6 · Curva -12 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| b5curve4 | B6 · Curva 0 dB | number · dB | -24 a 24 | 0.5 | 0 | — | Sí | — |
| bandsCount | Bandas | number | 2 a 6 | 1 | 3 | — | No | — |

#### V-Glue Bus · gluebus · 19

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| threshold | Umbral | number · dB | -72 a 0 | 0.5 | -18 | — | Sí | — |
| ratio | Ratio | number · :1 | 1 a 20 | 0.1 | 2 | — | Sí | — |
| attack | Attack | number · ms | 0.1 a 200 | 0.1 | 10 | — | Sí | — |
| release | Release | number · ms | 5 a 2000 | 1 | 140 | — | Sí | — |
| knee | Knee | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| range | Límite | number · dB | 0 a 36 | 0.5 | 10 | — | Sí | — |
| adaptive | Auto release | number · % | 0 a 100 | 1 | 50 | — | Sí | — |
| rms | RMS | number · % | 0 a 100 | 1 | 85 | — | Sí | — |
| warmth | Calidez | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| senseMs | Ventana RMS | number · ms | 1 a 80 | 1 | 8 | — | Sí | — |
| detHP | HPF detector | number · Hz | 10 a 1200 | 1 | 70 | — | Sí | — |
| makeup | Makeup | number · dB | -12 a 24 | 0.5 | 0 | — | Sí | — |
| mix | Mix | number · % | 0 a 100 | 1 | 100 | — | Sí | — |
| outDb | Salida | number · dB | -24 a 12 | 0.5 | 0 | — | Sí | — |
| analog | Circuito | number · % | 0 a 100 | 1 | 0 | — | Sí | — |
| drive | Drive | number · dB | 0 a 24 | 0.5 | 6 | — | Sí | — |
| bias | Asimetría | number · % | -100 a 100 | 1 | 0 | — | Sí | — |
| recovery | Memoria | number · ms | 20 a 1500 | 1 | 220 | — | Sí | — |
| fastReturn | Retorno rápido | number · % | 0 a 100 | 1 | 0 | — | Sí | — |

#### Comb Feedback · combfb · 4

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| frequency | Afinación | number · Hz | 30 a 4000 | — | 110 | — | Sí | — |
| feedback | Realimentación | number · % | -90 a 90 | — | 65 | — | Sí | — |
| damping | Amortiguación | number · Hz | 500 a 19000 | — | 7000 | — | Sí | — |
| mix | Mezcla | number · % | 0 a 100 | — | 45 | — | Sí | — |

#### Colour Resonator · colour · 5

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mix | Mezcla | number · % | 0 a 100 | — | 65 | — | Sí | — |
| resonance | Resonancia | number · Q | 1 a 24 | — | 8 | — | Sí | — |
| lowCut | Corte de graves | number · Hz | 35 a 400 | — | 120 | — | Sí | — |
| transient | Conservar ataque | number · % | 0 a 100 | — | 65 | — | Sí | — |
| colourMode | Modo | string | — | — | "resonator" | resonator = Resonador · harmonic = Resíntesis armónica | No | — |

#### Utility · util · 7

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mono | Mono | boolean | — | — | false | — | No | — |
| bassMono | Bass Mono | boolean | — | — | true | — | No | — |
| gainDb | Gain | number · dB | -24 a 18 | 0.5 | 0 | — | Sí | — |
| width | Width | number · % | 0 a 200 | 1 | 100 | — | Sí | — |
| bassHz | Bass Mono | number · Hz | 50 a 260 | 5 | 120 | — | Sí | — |
| invL | Ø L | boolean | — | — | false | — | No | — |
| invR | Ø R | boolean | — | — | false | — | No | — |

#### V-Amp & Pedalboard · amp · 23

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wahOn | OFF | boolean | — | — | false | — | No | — |
| fuzzOn | OFF | boolean | — | — | false | — | No | — |
| phaserOn | OFF | boolean | — | — | false | — | No | — |
| cabOn | Amp/Cab | boolean | — | — | true | — | No | — |
| ampModel | — | string | — | — | "twin" | twin · jc120 · tweed | No | — |
| outDb | Salida | number · dB | -24 a 12 | 0.5 | 0 | — | Sí | — |
| wahFreq | Freq | number · Hz | 350 a 2600 | 20 | 1250 | — | Sí | — |
| wahQ | Wah Q | number · q | 1.2 a 9.5 | 0.2 | 4.2 | — | Sí | — |
| fuzzTone | Tone | number · Hz | 900 a 7500 | 100 | 3600 | — | Sí | — |
| phaserDepth | Depth | number · % | 0 a 100 | 2 | 58 | — | Sí | — |
| delayMix | Mix | number · % | 0 a 75 | 2 | 26 | — | Sí | — |
| delayTime | Time | number · ms | 60 a 480 | 5 | 210 | — | Sí | — |
| delayFb | FB | number · % | 0 a 75 | 2 | 34 | — | Sí | — |
| airAmt | airAmt | number | 0 a 100 | — | 30 | — | Sí | — |
| stringNoise | stringNoise | number | 0 a 100 | — | 24 | — | No | — |
| gainMatch | Igualar nivel aparente al comparar presets | boolean | — | — | false | — | No | — |
| wahRate | Auto | number · Hz | 0 a 5 | 0.1 | 0 | — | No | — |
| fuzzDrive | Drive | number · dB | 0 a 24 | 1 | 9 | — | No | — |
| phaserRate | Rate | number · Hz | 0.1 a 4 | 0.05 | 0.65 | — | No | — |
| ampBright | Bright | number · % | 0 a 100 | 2 | 62 | — | Sí | — |
| aligned | Wah en bypass directo, Fuzz 4× en Play y Export, Phaser con mezcla com | boolean | — | — | false | — | No | — |
| springMix | Mix | number · % | 0 a 100 | 2 | 38 | — | Sí | — |
| springDecay | Decay | number · s | 0.4 a 3 | 0.05 | 1.45 | — | No | — |

#### MIDI Scale / Chord / Arp · midifx · 9

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| scale | — | string | — | — | "off" | off = Cromática (12 notas) · minor = Menor Natural (Eólica) · major = Mayor (Jónica) · dorian = Dórica (Cumbia / Funk) · phrygian = Frigia (DnB Oscuro) · lydian = Lidia (Cinematográfica) · mixolydian = Mixolidia (Tropical / Rock) · locrian = Locria (Tensión) · harmMinor = Menor Armónica · melMinor = Menor Melódica (Jazz) · harmMajor = Mayor Armónica · doubleHarm = Doble Armónica (Árabe / Chicha) · phrygianDom = Frigia Dominante (Flamenca) · pentMinor = Pentatónica Menor · pentMajor = Pentatónica Mayor · pentAndina = Pentatónica Andina (Quena/Huayno) · pentInca = Pentatónica Inca Mayor · blues = Blues (6 notas) · wholeTone = Tonos Enteros (Whole Tone) · dimHW = Octatónica / Disminuida H-W · hungarianMin = Menor Húngara (Gitana) · altered = Super Locria (Alterada) · hirajoshi = Hirajoshi (Japonesa) · kumoi = Kumoi | No | — |
| root | — | number | — | — | 5 | 0 = C · 1 = C# · 2 = D · 3 = D# · 4 = E · 5 = F · 6 = F# · 7 = G · 8 = G# · 9 = A · 10 = A# · 11 = B | No | — |
| scaleRegister | — | string | — | — | — | legacy = Clásico (24–108) · full = MIDI completo (0–127) | No | — |
| chord | — | string | — | — | "off" | off = 1× · fifth = 5th · triad = Tríada · seventh = 7ma · ninth = 9na · sus2 = Sus2 · sus4 = Sus4 · oct = Oct+ | No | — |
| arp | — | string | — | — | "off" | off = Off · up = Up · down = Down · updown = Up/Dn · random = Rand · chord = Stab | No | — |
| arpRate | — | number | — | — | 0.5 | 1 = 1/4 · 0.5 = 1/8 · 0.25 = 1/16 · 0.33333 = 1/8T | No | — |
| arpOct | — | number | — | — | 1 | 1 = 1o · 2 = 2o · 3 = 3o | No | — |
| arpTiming | — | string | — | — | — | fit = Ajustar a nota · grid = Rejilla fija | No | — |
| arpGate | Gate | number · % | 25 a 110 | 5 | 85 | — | No | — |

#### Parallel FX Rack · rack · 3

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mix | Mezcla | number · % | 0 a 100 | — | 100 | — | Sí | — |
| selector | Chain Selector | number | 0 a 127 | — | 0 | — | Sí | — |
| selectorOn | Activar selector | boolean | — | — | false | — | No | — |

#### Mixer · mixer · 7

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| vol | — | number | 0 a 1.5 | — | — | — | Sí | — |
| pan | — | number | -1 a 1 | — | — | — | Sí | — |
| sendA | — | number | 0 a 1 | — | — | — | Sí | — |
| sendB | — | number | 0 a 1 | — | — | — | Sí | — |
| mute | — | boolean | — | — | — | — | No | — |
| solo | — | boolean | — | — | — | — | No | — |
| cutoff | — | number | 60 a 19000 | — | — | — | Sí | — |

#### Master · master · 12

| ID | Control | Tipo y unidad | Mín.–máx. | Paso | Inicial | Opciones | Automatizable | Modulable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gainDb | — | number | -24 a 12 | — | — | — | No | — |
| width | — | number | 0 a 200 | — | — | — | No | — |
| bassMono | — | boolean | — | — | — | — | No | — |
| bassHz | — | number | 40 a 260 | — | — | — | No | — |
| limiterOn | — | boolean | — | — | — | — | No | — |
| ceilDb | — | number | -12 a -0.1 | — | — | — | No | — |
| limRelease | — | number | 20 a 500 | — | — | — | No | — |
| limLook | Anticipación | number · ms | 1 a 10 | — | — | — | No | — |
| limAuto | Auto release | number · % | 0 a 100 | — | — | — | No | — |
| limGuard | Margen | number · dB | 0 a 2 | — | — | — | No | — |
| revMix | — | number | 0 a 1 | — | — | — | No | — |
| dlMix | — | number | 0 a 1 | — | — | — | No | — |

## Validación de patches, dispositivos y proyectos generados

Antes de generar un lote, preset o `.vdawpack`, consulta el registro **de la instalación que lo abrirá**. En MCP usa `get_capabilities` con `{"catalog":true}` y pagina `search_parameters` con la familia y el cursor `next`. Usa `inspect_track` e `inspect_device` para comprobar los valores, modos y rutas de la instancia. Los nombres visibles de otro DAW o de un preset sirven como descripción musical.

En JSON usa el tipo exacto que publica el control. Por ejemplo, un índice de modo es un entero y una selección como `"stereo"` es una cadena cuando su esquema lo declara. Identifica entradas incompatibles con pista, dispositivo, campo, valor recibido y opciones permitidas. Resuelve su significado antes de preparar el lote. Una conversión genérica como `Number("off")` produce `NaN`.

### Tabla de controles que cambian el resultado

| Control | Valor y comprobación |
| --- | --- |
| `F1type`, `F2type` | `0` LP, `1` HP, `2` BP, `3` Notch, `4` Formant, `5` Comb y `6` Dual Res. El Comb actual es *feed-forward*. |
| `Aroute`, `Broute`, `Croute` | `0` Main, `1` F1, `2` F2. Enciende el filtro y comprueba qué oscilador llega a él. |
| `bModAMode`, `bModADepth` | `0` apagado, `1` FM, `2` RM, `3` AM, `4` PM senoidal con A en WT. 5–8 eligen FM, RM, AM o PM desde C. La profundidad se expresa de `0` a `100`. Comprueba que ambos osciladores cubran la nota y su velocidad en el mapa. |
| `compMB`, `comp3b` | Para usar el compresor interno de tres bandas, activa el módulo y configura `comp3b: 1`. `compMB` por sí solo ajusta el carácter del compresor de una banda. |
| `bodeSingleSide` | `0` modulación en anillo, `1` desplazamiento SSB. La ruta SSB actual añade 255 muestras de retardo en la rama procesada. Compara bypass y mezcla parcial en mono antes de decidir la cantidad. |
| `driveOversampling`, `matrixDetail`, `AmorphMode` | Oversampling de Drive de `0` a `3` (1×, 2×, 4×, Auto HD). `matrixDetail: 1` usa una cuadrícula adaptativa, según las rutas. `AmorphMode` acepta `0–6`. Escucha un cambio por vez y comprueba carga y transitorios. |
| `mb.params.solo` | Entero `-1` para oír todas las bandas. `0`, `1` y `2` aíslan grave, medio y agudo. Conserva el estado de las demás bandas cuando ajustes una sola. |
| `sat.params.mode` | Entero de `0` a `7`. En esta compilación, `5` es Asym Grit. Iguala la ganancia de salida al comparar. |
| `rack.params.chains`, `rack.params.macros` | Conserva el ID y nombre de cada rama. Cada macro utilizable tiene `name`, `val` de 0 a 100 y `targets` con sus destinos y rangos. Para destinos de rama, verifica el índice de `chain` después de reordenar. |
| `eqMidOn`, `eqMidFreq`, `eqMidGain` | Activa Banda media en el EQ interno para aplicar un filtro peaking de Q 1, entre 120 y 8000 Hz y con ±12 dB. El estado inicial conserva el sonido de los presets anteriores. |

#### Colour Bass y resampling nativo

- En `colourMode` elige `resonator` para mover la resonancia con `resonance`. Elige `harmonic` para resíntesis y ajusta `transient` para conservar el ataque. Comienza al 65 % y alterna 35 % y 85 % sobre una frase percusiva. Conserva la misma guía MIDI y el mismo nivel de salida.

- Inserta **Colour Resonator** (`colour`) sobre una textura de ruido, bajo distorsionado o grabación. En *Fuente MIDI · Arrangement* elige una pista guía. Escribe acordes con inversiones arriba del sub, por ejemplo D4–F4–A4 y D4–G4–Bb4. Alterna el registro y los silencios para obtener frases distintas.
- `mix` 0–100% controla el balance. `resonance` 1–24 Q estrecha las bandas. `lowCut` 35–400 Hz filtra la rama resonante. Para empezar, prueba mezcla 55%, Q 9 y 145 Hz. Deja el sub limpio en su propia pista. Si silencias la pista guía, sus notas siguen controlando el efecto. Silenciar el clip MIDI sí desactiva sus notas.
- El banco usa hasta las ocho notas simultáneas más graves. En huecos, Session View o sin una fuente válida conserva la señal directa. El efecto sigue eventos de Arrangement, no micrófono ni teclado MIDI en directo.
- En Producción Programable, consulta los IDs publicados para crear `colour` con `effect.add`, configurar `mix`, `resonance` y `lowCut` con `effect.configure`, y asignar la pista guía con `effect.detector` usando `input: "midi"`.
- Selecciona un clip MIDI y abre **Bounce de clip → V-Sampler**. Crea una pista y un clip MIDI editable con zonas desde MIDI 48. Rejilla admite hasta ocho y Ataques detectados hasta 32. Todas las zonas comparten un WAV estéreo Float32. El clip de cortes conserva el groove impreso. Puedes buscar dentro del clip, reordenar cortes, editar velocidades o cambiar la afinación.
- En **Cortes de V-Sampler**, usa **Rejilla** para compases regulares, **Ataques detectados** para breaks y bajos con transitorios, o **Región completa** para conservar una frase entera. Todos los cortes usan el mismo PCM Float32. Edita luego los límites en V-Sampler y comprueba que el primer golpe mantenga su ataque.
- Para un bajo Colour Bass, prueba **Colour Resonator → Resíntesis armónica** en la capa media. Crea una pista MIDI guía con inversiones de tres o cuatro notas y selecciónala en el dispositivo. Empieza con mezcla 60 %, corte grave 120 Hz y conservar ataque 65 %. El procesador analiza la energía del audio real y genera parciales del acorde. Mantén el sub en su pista y ajusta la mezcla comparando a volumen equivalente. Con **Resonador**, las notas MIDI siguen afinando el banco de filtros de los presets anteriores.
- Mediante MCP, crea un efecto `colour`, asigna la guía con `effect.detector` (`input: "midi"`) y aplica `effect.configure` con `values: {"colourMode":"harmonic","mix":60,"lowCut":120,"transient":65}`.
- **Alinear SSB** compensa las 255 muestras de la rama Hilbert en el Bode del Synth. El control Delay conserva su retardo creativo en húmedo.

#### Grabación con banda y articulaciones de muestras (v107)

- **Comping vinculado.** Selecciona clips de audio alineados, uno por pista, con el mismo número y orden de tomas. En el editor de audio pulsa **Vincular comping**. Cambia el tramo por cuartos y ajusta el crossfade en todas las pistas con la misma operación. Por ejemplo, toma 2 para el segundo cuarto en bombo, caja y overheads grabados juntos.
- **Mapa de tempo por anclas.** En **+T/C → Mapa por anclas**, añade una fila por punto medido. Para un trío con pulso libre, introduce `1 0`, `3 4.10` y `5 7.95` en filas distintas. Los segundos son relativos a la primera ancla. Los cambios de compás dentro del rango se conservan y los elementos del Arrangement siguen la rejilla ajustada. Para un comando programable usa `project.tempoAnchors` con `{"anchors":[{"bar":0,"seconds":0},{"bar":2,"seconds":4.10},{"bar":4,"seconds":7.95}]}`.
- **Articulaciones V-Sampler.** Carga WAV propios en **Mapa**, asigna la articulación de cada zona y elige la misma articulación en **Art** del Piano Roll. Por ejemplo, combina zonas Pizzicato y Sustain con rangos MIDI 55–79 y varias capas de velocidad. Las zonas normales actúan como alternativa. El selector cambia la muestra reproducida. Legato requiere muestras grabadas para esa técnica.
- En el catálogo programable, `sampler.zoneEdit` acepta `articulation` con `sustain`, `staccato`, `pizzicato`, `legato`, `tremolo`, `marcato` o una cadena vacía. Usa `midi.notes` y las herramientas publicadas de edición MIDI para comprobar `art`. Los bancos grandes siguen sujetos a la memoria de audio disponible.

### Ejemplo de diseño para Colour Bass

Aplica este **fragmento de valores** a un patch existente de Vigilio Synth. Con MCP va dentro de `values` en `synth.patch`, usando el ID real de la pista. Separa el sub y prueba primero una sola nota. Escucha un poco de FM y ajusta profundidad, envolvente y ritmo antes de sumar procesamiento al bus.

~~~json
{
  "Aon": 1,
  "Bon": 1,
  "F1on": 1,
  "F1type": 4,
  "F2on": 1,
  "F2type": 5,
  "Aroute": 1,
  "Broute": 2,
  "bModAMode": 1,
  "bModADepth": 18
}
~~~

Para una capa armónica distinta, escribe una respuesta de acordes con su propia envolvente y deja huecos en el bajo medio. Un bus que suma acordes y bajo mezcla ambas fuentes. El efecto de resonancia por acordes o vocoder necesita un dispositivo que procese una fuente con la otra.

### Antes de entregar

1. Valida el lote o los campos del proyecto contra las capacidades de la instalación y revisa IDs repetidos, referencias a pistas o buses y medios faltantes.
2. Comprueba que cada función activada tiene una ruta real y que el bus principal se escucha con todas sus bandas. Si modificas un preset, empieza de una copia y conserva su estado base.
3. Abre el resultado en una sesión de prueba. Escucha por separado el sub, el bajo medio y la capa armónica. Después comprueba el bus en mono, con niveles igualados, y exporta un fragmento representativo.

**Cambios de parámetros.** El icono y número del dispositivo muestran diferencias. Vigilio primero usa la referencia guardada para cada control. Los demás se comparan con el preset nativo identificado o con Fábrica. Eso permite leer también proyectos antiguos que solo guardan los valores vigentes. El botón Restaurar indica el valor y su referencia antes de aplicarlo. Los ajustes realizados por un plan MCP quedan registrados al confirmar el lote, aunque el dispositivo esté cerrado.

## Vocoder espectral y Comb Feedback

- Inserta **Vocoder Espectral** (`vocoder`) en una portadora con armónicos, por ejemplo un acorde brillante de Vigilio Synth. En **Modulador** selecciona una voz o textura de otra pista. La entrada es pre-fader, así que puedes bajar su fader a cero para conservar el detector sin mezclar la fuente en el máster. El mute detiene el envío.
- **Mezcla** (`mix`, 0–100 %) conserva una rama directa alineada. Prueba 85 %, **Suavizado espectral** (`detail`) de 5 bins y **Salida** (`outDb`) de −2 dB. Usa 1–4 bins para conservar detalles y valores mayores para un contorno más ancho. Elige `resolution` de 1024, 2048 o 4096 muestras. A 48 kHz añaden 21,33, 42,67 y 85,33 ms. Prueba `formant: 2` semitonos, `clarity: 20` y `articulation: 65`. Los proyectos anteriores conservan 1024 y el contorno original. Conserva el subgrave en otra pista y compara estéreo y mono.
- Crea `vocoder` con `effect.add`, asigna la pista moduladora con `effect.detector` e `input: "audio"`, y edita sus parámetros publicados con `effect.configure`.
- **Comb Feedback** (`combfb`) es un efecto de inserción. Prueba **Afinación** (`frequency`) de 110 Hz, **Realimentación** (`feedback`) de 65 %, **Amortiguación** (`damping`) de 7 kHz y mezcla de 45 % en una capa Reese. Usa realimentación negativa para invertir la polaridad de las repeticiones. Los filtros COMB clásicos del Synth conservan su comportamiento.
- Para imprimir la cadena y crear chops, elige **Bounce → Post-FX → V-Sampler**. Selecciona **Instrumento** cuando quieras imprimir sólo el instrumento y sus efectos internos.

## Comping de tramos libres

- Selecciona clips alineados con el mismo número y orden de tomas, uno por pista. Abre el editor de audio y activa **Vincular comping**.
- Usa **Editar tramo** para elegir el inicio, fin y toma. Los valores son porcentajes del clip. También puedes marcar primero un rango en Arrangement para rellenarlos. Por ejemplo, aplica la toma 3 del 31,2 % al 46,5 % en caja, bombo y overheads con una sola edición.
- **Oír unión** reproduce el fragmento cercano al cabezal de las pistas vinculadas a la vez. En tramos muy cortos el cruce se limita al espacio disponible. Los proyectos anteriores conservan sus cruces originales hasta editar un tramo libre.
- En Producción Programable usa `audio.compRange` con `{"clipIds":["clip-kick","clip-snare"],"startPct":31.2,"endPct":46.5,"take":3}`. El número de toma empieza en 1.

## Probabilidad MIDI reproducible y edición de audio en vivo

- Las decisiones de probabilidad coinciden al escuchar y exportar. Usa **Nueva variación de probabilidad MIDI** en la paleta de comandos para guardar otra semilla en el proyecto. Los proyectos anteriores conservan la interpretación que ya generaba su exportación.
- La ganancia de clip cambia durante la reproducción sin reiniciar sus fundidos. Al confirmar un cambio de recorte, longitud, fundido o transposición se vuelve a programar el audio en la posición actual.

## Biblioteca local · MIDI, kits y grooves editables

- **Drum Rack → clic derecho en un pad → Probar otra muestra.** Escucha cada candidato solo o con el groove, sin cambiar el pad hasta aplicar. Arrastra audio con **Alt** para alternar la variante con el sonido base. Las capas con rango de velocity mantienen su prioridad. Al reemplazar una muestra ocupada, Vigilio muestra la anterior y la nueva.
- **Biblioteca:** busca varias palabras, aunque estén repartidas entre directorio y nombre. Con una fila enfocada, usa flechas para navegar, **Shift+Enter** para escuchar y **Enter** para insertar.
- **Session:** arrastra un MIDI o groove a un slot de instrumento para cargar las notas con el sonido de la pista. Lanza la escena desde su botón o desde el menú contextual. **Detener pista** actúa sobre la columna elegida.


- En un MIDI o groove guardado, pulsa **Preescuchar**. La escucha sigue el BPM de la sesión, muestra qué instrumento está sonando y se limita a cuatro compases. Un MIDI de batería se escucha con el rack seleccionado o uno de referencia. Un groove guardado usa su sonido.
- Puedes arrastrar clips MIDI, kits y grooves mientras corre el transporte. Los clips se incorporan en su posición de Arrangement. Si el cabezal ya pasó por el inicio, se oirán las notas que queden por delante o en la siguiente vuelta del loop. Termina una grabación activa antes de importar.

- Vincula la carpeta principal de tus packs. **Actualizar** vuelve a recorrer sus subcarpetas. El filtro **Tipo** distingue audio, MIDI, kits, grooves, sonidos y proyectos.
- Arrastra un WAV o MP3 a una pista de audio. Arrastra un `.mid` a una pista de instrumento para usar su sonido y el tempo actual. Suelta un `.vkit.json` en un Drum Rack o en espacio vacío para crear uno nuevo.
- Abre **Explorar pistas y grooves** en un `.vdawpack`. Selecciona la pista, un clip o **Solo sonido**. La importación añade pistas y clips a la sesión actual. **Abrir como proyecto** abre el paquete completo.
- En el menú contextual de un clip MIDI, elige **Guardar groove con sonido** para guardar un `.vgroove.vdawpack`. Desde el menú de la pista, **Guardar sonido de pista** crea un `.vsound.vdawpack`. Guarda el archivo en tu carpeta vinculada y pulsa **Actualizar**. Arrástralo después desde Biblioteca. El paquete reúne las muestras necesarias y conserva el material editable.
- Ejemplo: en Neurofunk, explora el proyecto, elige un clip de Drum Rack e impórtalo en el compás 9. Abre el Piano Roll para ajustar el groove y guarda tu variante con sonido. El máster y los ajustes de tempo de la sesión receptora se conservan.

## Biblioteca local · carpetas, samples y respaldos

**Conecta la carpeta.** Abre **Biblioteca → Abrir…** y elige la raíz del pack. En **Carpeta** verás las subcarpetas originales, por ejemplo **One-Shots → drums → kicks**, con sus recuentos de audio. Busca por nombre o subcarpeta. La búsqueda abre las ramas que coinciden y conserva el árbol.

**Vuelve al mismo pack.** Si el navegador conserva el acceso de lectura, Vigilio vuelve a comprobarlo al iniciar. Si aparecen **Reconectar** o **Volver a elegir**, autoriza de nuevo la carpeta. **Actualizar** vuelve a recorrer el árbol. **Olvidar carpeta** retira la referencia guardada. Las muestras que ya usa el proyecto se conservan.

**Elige el destino según el material.** Haz clic derecho, pulsa **⋯** o usa **Shift+F10** en una muestra.

| Material | Acción | Ejemplo |
| --- | --- | --- |
| Loop o frase completa | Insertar en Arrangement | Coloca un break o una frase vocal en una pista de audio. |
| Kick, snare, ghost o hat | Enviar a Drum Rack | Selecciona pista y pad. Revisa el sonido anterior si el pad estaba ocupado. |
| Bajo, chop o muestra tonal | Enviar a V-Sampler | Selecciona pista y nota raíz. En una pista existente se añade una zona sin borrar las demás. |
| Material para revisar | Preescuchar, Favoritos o Información del sample | Comprueba nombre, carpeta, duración, canales y frecuencia de muestreo antes de decidir. |

**Guarda la sesión o respalda el estudio.** Con `.vdawpack`, **Solo medios utilizados** incluye las dependencias del proyecto, como muestras de clips, pads, capas y zonas. **Todo el Media Pool** incluye también recursos sin usar que ya estén en el proyecto. Portable Studio guarda la referencia de la carpeta local y puede incluir el proyecto y los recursos de los presets seleccionados. Para usar la carpeta completa en otro equipo, selecciónala allí en Biblioteca.

### Buscar y cargar samples por MCP

Autoriza **Editores y biblioteca local** y **Consultas** en Agent Studio. Añade **Instrumentos y pads** para cargar un Drum Rack, y **Arrangement** para crear pistas o clips. El estado de `library.samples` indica si la carpeta está lista (`ready`), indexándose (`loading`), pendiente de reconectar (`reconnect`) o sin carpeta (`none`).

1. Llama `query_production` con `{"name":"library.samples","args":{"query":"noisia snare","limit":16}}`. Usa `next` como `offset` para continuar. Los resultados incluyen IDs, nombres, carpetas relativas y tamaños. Vuelve a buscar si cambiaste de carpeta.
2. Para oír una muestra en Vigilio, usa `library.preview`. Lee `project.summary` para la revisión vigente y `track.inspect` para ver las notas y los pads ocupados.
3. Para cargar el Drum Rack, envía en un lote `{"op":"library.loadDrumPads","args":{"trackId":"noisia-rack","pads":[{"note":38,"sampleId":"ID devuelto por library.samples"}]}}`. Comprueba que 38 sea el pad que quieres. El lote admite hasta 16 asignaciones. Usa `replace:true` si elegiste sustituir un sonido.
4. Para un loop en el arreglo, usa `library.loadAudioClip` con la pista de audio, su `sampleId`, un ID nuevo, el compás inicial y la duración en compases. Para enviar a una zona de V-Sampler desde la biblioteca, usa el menú de la muestra.

Vigilio decodifica únicamente las muestras elegidas en el navegador. Las que insertas quedan disponibles para guardar con el proyecto.

### Otras operaciones de Agent Studio

- **Proyecto y archivos:** utiliza `project.save`, `project.savePackage`, `project.openPicker`, `import.audioPicker`, `import.midiPicker`, `library.openPicker`, `studio.backupPicker` y `studio.restorePicker`. Los selectores y la restauración se completan en la interfaz. `export.masterWav` y `export.stemsWav` solicitan descargas locales.
- **Edición:** `track.freeze` pide estado explícito (`frozen: true` o `false`). `clip.bounce` imprime un clip MIDI por ID y conserva el original activo por defecto. `clip.delete` y `track.delete` identifican el objetivo en un plan individual y permiten usar el historial del DAW.
- **Grabación y medición:** `record.start` toma un ID de pista y un modo explícito `midi` o `microphone`. `record.stop` finaliza la toma. La grabación de micrófono usa el permiso del navegador. Para medir un tramo, consulta `master.analyze` mediante `query_production` con `startBar` y `bars` (máximo cuatro compases). El audio se procesa en el navegador.
- Las acciones que abren selectores, graban, exportan, imprimen o borran van en **lotes individuales**, con revisión en Agent Studio. Después de actualizar, vuelve a vincular si tu catálogo guardado no publica las nuevas operaciones.

## Productividad en Arrangement, biblioteca y exportación

- **Biblioteca → Buscar sonidos similares.** Ordena muestras de la carpeta vinculada por un perfil breve de timbre, envolvente y duración. Preescucha los primeros resultados antes de enviarlos al rack. El análisis es local y omite archivos que el navegador no pueda decodificar o que superen 16 MiB.
- **Drum Rack → clic derecho → Probar otra muestra → Buscar similares.** Usa el sample principal del pad como referencia. Pulsa **Con el groove** para escuchar el candidato en contexto y **Aplicar muestra** para confirmar.
- **Clip MIDI → Duplicar vinculado.** Comparte notas, velocity y probabilidad entre copias de la misma pista. El largo, el nombre y la expresión MIDI de cada clip se editan por separado. Usa **Hacer único** antes de escribir un fill independiente. **Duplicar** sigue haciendo una copia independiente.
- **Extraer groove → Aplicar groove.** Extrae el timing de hasta ocho compases de un clip MIDI o de audio compatible. Elige la misma subdivisión que usas para el ritmo y aplica, por ejemplo, 60 % a los hats MIDI de otro clip. Consolida primero el audio con warp activo, afinación o ediciones complejas.
- **Arrangement → Editar → Copiar áreas…** Dibuja una selección sobre las pistas. Guarda áreas adicionales si necesitas tramos separados. Elige el compás de destino. Los clips resultantes y los puntos de automatización copiados conservan su posición relativa. En el destino se reemplazan los puntos de los carriles que se copiaron.
- **Explorar pistas y grooves en un .vdawpack → Importar datos…** Elige pistas de origen y destino, y selecciona clips, FX, automatización o routing. Verifica el destino de buses y sidechain cuando el paquete utiliza nombres o IDs distintos. Los FX se añaden y los carriles compatibles se reemplazan. Usa **Solo sonido** para importar un instrumento con su sonido.
- **Exportar → Regiones y salidas.** Encola, por ejemplo, **Drop A → Drums**, **Drop B → Bass** e **Intro → Master**. Usa localizadores para delimitar secciones o selecciona un rango. El ZIP incluye un WAV por combinación. Para salidas que superan 0 dBTP sin limitador, reduce el nivel o elige 32-bit float.

## Escucha crítica · controles y límites de sonido

**Para trabajar con un agente.** Busca solo los parámetros que vayas a editar. Por ejemplo, consulta `search_parameters` con `{"family":"synth","query":"oscQuality","limit":3}`. Guarda una variante antes de modificar un sonido aprobado. Si reabres una mezcla anterior, compara primero con su WAV de referencia. Algunos controles antes inactivos ahora sí afectan al resultado.

**Prueba de ocho pulsos.** Duplica el clip de forma independiente. Deja los primeros cuatro pulsos de referencia y cambia una sola cosa en los otros cuatro. Usa **Play Clip** (Alt+P) y después **Mayús + Play Clip** para comparar con el arreglo. Iguala la salida, comprueba en mono y escucha el inicio y la cola del WAV. Una diferencia de volumen puede parecer una mejora de timbre.

### Diseño de sonido

- **Reese y lead.** Para evaluar el brillo, compara MIDI 48 al inicio y después de MIDI 96 con RAND en cero y una voz de unísono. El WT clásico ya distingue los límites armónicos. Usa `oscQuality: 1` en una copia para comparar la alta resolución. Para abrir el Reese aumenta a tres voces y ajusta Detune, dejando el sub en mono.
- **Filtro.** En FILTER FX elige `fxFiltType` 0–3 para LP, HP, BP y Notch. Para Formant prueba `F1type: 4`, `F1on: 1`, `Aroute: 1` y mueve Cutoff con ENV2. Comb y Dual Res son 5 y 6 en F1/F2. Para realimentación usa `combfb`.
- **Bajo y teclas.** En V-Latin Bass Synth, Nivel escala el sub y la sierra juntos. Para cambiar el equilibrio usa Sub Boost. En V-Cumbia Keys compara Brass a 15 ms y Lead a 7 ms con ataques de 100 ms en notas largas. En Piano y Organ activa «Usar Attack en Piano/Organ».
- **Drum Rack.** Para un pad clásico de síntesis, edita Pitch o Decay desde el inspector o con `drum.pad`. Prueba Decay de 100 y 400 ms en un kick en modo One Shot, sin choke. Un pad antiguo conserva su generador hasta que edites esos controles o apliques un kit. Para construir otro timbre consulta `drum.models` y usa `drum.design` en un pad sin WAV ni capas.
- **V-Sampler.** Para separar un ataque del cuerpo de un break, usa una zona sin loop, ajusta Trim End y escucha también una octava arriba. El recorte limita la lectura del archivo aunque el sonido dure menos de 50 ms. Revisa los cruces por cero si hay clics.

### Mezcla, ritmo y efectos

- **Voz.** Como punto de partida prueba Gate a −36 dB con piso de −24 dB y V-De-Esser en 6,2 kHz, −24 dB y 35 %. Escucha la respiración y las consonantes al ajustar. Revisa los umbrales altos de mezclas antiguas porque los detectores ahora responden en esa zona.
- **Delay del Synth.** Con BPM apagado, L Time y R Time están en ms. Con BPM encendido los valores se traducen a la división más cercana a 120 BPM y luego siguen el tempo real. Con Link apagado en Stereo prueba `delayTime: 250` y `delayR: 375` para 1/8 y 1/8 con puntillo. A 174 BPM suenan a unos 172 y 259 ms. Activa Link para igualar los lados o usa Ping-Pong para alternar repeticiones.
- **BODE.** MONO IN centra la entrada procesada y conserva la rama directa. Delay y Blur aceptan cero. Para una entrada inmediata deja también Feed a cero. Con SSB en mezcla parcial prueba `bodeAlignSsb: 1` para compensar las 255 muestras de la transformación.
- **Ritmo.** En Arp, Rand baraja las notas por ciclos de forma repetible. Cambia la posición de la nota de entrada para probar otra secuencia. En Shaper 3B, una división 1/4 sigue la negra del mapa de tempo. A 120 BPM ocupa 500 ms y a 60 BPM ocupa un segundo. Usa el modo ms si quieres una duración fija.

## Academy 01 · Teoría musical interactiva

En Tutorial (Alt+U) abre la ruta de Teoría musical, nivel Básico, clases 14 a 41. La guía recuerda el paso. Prueba los controles y resuelve la evaluación sin tocar el proyecto. En las clases 17 y 18 abre Claves para situar Do4 en Sol, Fa, alto y tenor. El reto personal se guarda aparte de las pruebas de oído y edición de la ruta.

En la clase 40 construye un motivo DnB y en la 41 integra las 40 clases. Escucha primero A y después B con melodía. Cambia la tónica, compara mayor y menor y prueba el final abierto o resuelto. Aísla cada capa y revisa los compases antes de insertar. El estudio completo puede crear hasta cuatro pistas en una operación. La batería utiliza Drum Rack. El bajo, el fondo y la melodía utilizan Vigilio Synth. La preescucha es orientativa.

Cada nivel termina con su propio resumen. En el resto de cursos busca Resumen integral o el repaso de la ruta. Practica el proyecto, vuelve a los talleres que necesites y registra qué decisión audible tomaste. Los resúmenes complementan las evaluaciones de cada clase. Al preparar ejemplos, elige la vista que explica la tarea. Usa la cuenta para ritmo, un pentagrama para lectura, el círculo para quintas y escucha a ciegas para dictado. Deja el Piano Roll disponible para inspeccionar notas.

En los resúmenes de teoría usa Proyectos para escuchar un arreglo de ocho compases. Elige Todo o una capa antes de arrastrar al compás de destino. Por partes reúne los siete ejercicios breves sin filtros de dificultad. En el resumen básico abre Aplicar en el arreglo para relacionar la producción con las clases 1 a 40.

En las clases individuales con 7 ejemplos elige entre tres básicos, dos intermedios y dos avanzados. Escucha el motivo, descarga MIDI o arrastra el botón al compás de destino en el arreglo o sobre el Piano Roll abierto. Al soltar en el Piano Roll se toma como referencia el inicio del clip visible y se conserva el original. En una pantalla táctil usa Insertar y ver. Con el transporte detenido y en 4/4 se crea una pista Synth independiente y se abre el Piano Roll. La inserción por botón empieza en el compás 1. El proyecto conserva su tempo y usa el timbre de la pista nueva. Deshacer retira la copia. Los laboratorios de las clases 15, 18 y 20 también permiten llevar tus motivos al arreglo.

En la clase 14 compara la entrada directa con El último + a 60 BPM. La cuenta de cuatro guía la preescucha. El clip contiene solo el motivo. Comprueba que Sol3 entra en la última corchea y Do4 cae en el siguiente uno.

En las clases 21–35 escucha primero los tres ejemplos básicos, compara dos intermedios y después modifica los dos avanzados en el Piano Roll. En la 25 abre el repaso de las clases 1–25. En la 28 selecciona el estudio, alterna verso, tensión y estribillo y aísla melodía, acordes o bajo. Todo inserta las voces en un solo clip MIDI. En la 32 pulsa una tónica en el círculo para escuchar su tríada y transportar la progresión. En la 34 arrastra el ejemplo C y sube Fa4 una fila para que coincida con B. En la 35 compara la tercera de Do mayor con la de Do menor.

En las clases 36–39 usa el teclado lateral y la regla del Piano Roll. En la 36 devuelve la quinta a Sol y escucha qué tercera queda. En la 37 silencia la melodía o inserta cada capa en Solo para tener pistas separadas. En la 38 compara 4, 8 y 16 compases con el mismo tempo. En la 39 escucha el dictado completo, introduce cinco notas y pulsa Comprobar antes de llevar la solución al arreglo.

## Academy 04 · Producción avanzada

En Tutorial → 04 → Production Lab, academyProduction aparece en get_project_summary únicamente al compartir con MCP. Lee id, slot (G0–G5), chain, objective y latest. La medición es de la última escucha, no de la canción abierta. Propón una comparación reversible con una sola variable y un criterio auditivo. Las tomas se pierden al cambiar de clase o de fuente. Recomienda guardar el WAV antes de salir. La receta JSON conserva la cadena y el motivo de G0.

## Academy 06 · Mastering

En Tutorial → 06 el alumno puede compartir academyMastering en get_project_summary de forma voluntaria. Distingue la medición del archivo o ejemplo de la del proyecto. Compara a igual nivel y comprueba el WAV exportado. Sugiere una sola prueba reversible. No califiques decisiones creativas a partir de medidores.

## Academy 11–14 · Laboratorios interactivos

Abre Academy con Alt+U. Cada ruta reúne tres niveles de cinco prácticas. Las pistas de los talleres están aisladas. Puedes modificar los parámetros, escuchar el resultado a sonoridad igualada y descargar B a 44,1 kHz y 24 bits. El progreso se guarda en este navegador. El informe JSON es un registro de práctica local.

- **11 · Instrumentos virtuales (81–95)**. Prueba el soplo de la quena en 87 y compara ataques y colas. El 95 combina piano, bajo y batería.
- **12 · Automatización y modulación (96–110)**. Observa las curvas de filtro y nivel. El 98 simula gestos de escritura y el 101 usa el bombo como detector. En 110 combina Shaper y LFO.
- **13 · Producción y remixing (111–125)**. Los ejemplos de escenas, racks, monitorización y congelado simulan el flujo sin armar una entrada ni modificar el arreglo. El 119 separa capas espectrales locales y el 120 estima tonos monofónicos en cuatro ventanas conocidas. Para aislar voces de una mezcla usa la separación especializada del proyecto.
- **14 · Ingeniería y voz (126–140)**. Usa el espectrograma de 129 para distinguir el barrido y su armónico. En 134 compara el coste de render y la memoria PCM del resultado. Los ejercicios vocales usan una vocal sintética y los efectos nativos. Comprueba después los resultados con tu propia voz.

Ajusta las metas, escucha A y B y responde la pregunta. En el último taller de cada ruta también descarga el WAV. Para el entrenamiento ABX escucha X e identifica si es A o B. Cada nivel exige cinco prácticas aprobadas y al menos cuatro identificaciones correctas en ejercicios distintos. Puedes reintentar. Abre Entrenamiento auditivo para ver niveles y descargar tus resultados.

## Academy 10 · Dominio musical

En Tutorial → 10 elige una clase y una acción concreta. Para estudiar un clip o sample usa Analizar y aprender · Academy 10. La copia de estudio cubre hasta 30 s a 16 bits. Compara un rasgo por vez y contrasta las hipótesis con Sound Lab. En Transcripción y Reconstrucción puedes copiar una pista al arreglo bajo petición. No atribuyas acceso a tomas, respuestas o resultados privados al agente. Distingue escucha ABX, preferencias personales y autoevaluación.

## Academy 09 · Workflow y finalización

En Tutorial → 09, academyWorkflow resume la ficha y el laboratorio si el alumno lo habilita. Distingue el boceto de la sesión real. Propón una acción reversible con una prueba y un criterio de cierre. No confundas tareas marcadas con calidad o respaldo verificado.

## Academy 08 · Identidad sonora

En Tutorial → 08 → Sonic DNA, academyIdentity aparece en get_project_summary solo al compartir. Conserva los rasgos protegidos. Propón tres variantes de una sola decisión y una prueba de escucha. El radar es subjetivo. Los bocetos no describen el proyecto abierto.

## Academy 07 · Remixing

En Tutorial → 07 el alumno puede compartir academyRemix en get_project_summary de forma voluntaria. La mesa es independiente del proyecto. Conserva el motivo, cambia una variable y comprueba en mono. Distingue una voz sintética de un loop del usuario y no supongas separación automática ni derechos de publicación. Sugiere una sola prueba reversible. No califiques decisiones creativas a partir de medidores.

## Academy 05 · Mixing

En Tutorial → 05 → Mixing Lab, el alumno puede compartir academyMix con MCP desde Revisiones, stems y examen. Si aparece en get_project_summary, usa el canal, los cambios y el objetivo. Las mediciones corresponden a la última escucha del laboratorio antes del monitor. Distingue el ejercicio sintetizado de la canción abierta. Sugiere un ajuste reversible y una comprobación a oído en contexto. No deduzcas la calidad musical por los medidores ni pidas audio. Para comprobar una variante, escucha Mi mezcla en mono y anota una decisión.

## Academy 03.5 · Diseño sonoro

En Tutorial → 03.5 → Mi banco, el alumno puede activar «Compartir ajustes con MCP». Solo con esa opción y el taller abierto, get_project_summary incluye academySound. Lee id (1–100 o 101–120), bpm, cambios desde INIT y objetivos de escucha. Las rutas se expresan como fuente:destino y cantidad con signo. No pidas archivos, audio ni el banco completo. Si falta el campo, usa la consulta que copie el alumno.
Propón un gesto, lo que debería oír y una prueba que descarte otro motivo. Para un Reese compara batimiento en estéreo y en mono. Para un filtro comprueba primero ruta, encendido y profundidad. No afirmes haber oído audio a partir de valores. La práctica funciona sin agente. Insertar C crea una pista nueva y requiere acción del alumno.
