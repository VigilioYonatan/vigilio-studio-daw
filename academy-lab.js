/* Academy v322 */
(()=>{
'use strict';
const catalog=[[-1,"base-1","Vibración y altura"],[-1,"base-2","Cuatro propiedades del sonido"],[-1,"base-3","Pulso y ritmo"],[-1,"base-4","Tempo y BPM"],[-1,"base-5","Compás y primer tiempo"],[-1,"base-6","Figuras y subdivisión"],[-1,"base-7","Silencios y espacio"],[-1,"base-8","Acentos musicales"],[-1,"base-9","Reconocer la pista Drums"],[-1,"base-10","Binario y ternario"],[-1,"metro","Tres pulsos en 3/4"],[-1,"compuesto","Seis corcheas en 6/8"],[-1,"ligar","Puntillo, ligadura y nuevo ataque"],[-1,"base-11","Entrar antes del uno"],[-1,"base-12","Piano Roll y las 12 notas"],[-1,"base-13","Sostenidos y bemoles"],[-1,"sol","Leer en clave de Sol"],[-1,"fa","Leer en clave de Fa"],[-1,"becuadro","El becuadro y el alcance de una alteración"],[-1,"base-14","Octavas y frecuencia"],[-1,"base-15","Tonos y semitonos"],[-1,"base-16","Intervalos"],[-1,"distancia","Número y calidad de un intervalo"],[-1,"base-17","Escala mayor"],[-1,"armadura","La armadura de una tonalidad"],[-1,"base-18","Menor natural"],[-1,"base-19","Menor armónica"],[-1,"base-20","Menor melódica"],[-1,"base-21","Pentatónicas"],[-1,"base-22","Tonalidad y reposo"],[-1,"relativas","Tonalidades relativas y paralelas"],[-1,"quintas","Círculo de quintas y armaduras"],[-1,"base-23","Grados de la escala"],[-1,"transponer","Transportar sin cambiar la melodía"],[-1,"base-24","Acordes y tríadas"],[-1,"triadas","Cuatro tipos de tríada"],[-1,"base-25","Bass, Pad y Melody"],[-1,"base-26","Frases de cuatro a dieciséis compases"],[-1,"base-27","Oído sin mirar"],[-1,"base-28","Proyecto · motivo DnB"],[-1,"elige-metro","Elegir tempo y compás"],[-1,"elige-ritmo","Decisiones rítmicas"],[-1,"elige-tono","Elegir tonalidad y registro"],[-1,"elige-color","Introducción a las emociones"],[-1,"elige-capas","Relación entre instrumentos"],[-1,"elige-frase","Construir una melodía"],[-1,"elige-idea","Composición con intención"],[-1,"resumen-base","Resumen integral · De cero a tu primera composición"],[-1,"inter-1","Campo armónico mayor"],[-1,"inter-2","Campo armónico menor"],[-1,"romanos","Cifrado romano en otra tonalidad"],[-1,"inter-3","Funciones y tensión"],[-1,"inter-4","Inversiones de tríadas"],[-1,"inter-5","Conducción de voces"],[-1,"inter-6","Séptimas"],[-1,"septimas","Séptima menor, semidisminuida y disminuida"],[-1,"inter-7","Sus2, sus4 y add9"],[-1,"inter-8","Registro y disposición abierta"],[-1,"inter-9","Cadencias"],[-1,"cadencia","Cadencia plagal y semicadencia"],[-1,"inter-10","Dominante secundaria"],[-1,"inter-11","Tres colores menores"],[-1,"inter-12","Dórico y eólico"],[-1,"inter-13","Frigio"],[-1,"inter-14","Lidio y jónico"],[-1,"inter-15","Mixolidio"],[-1,"inter-16","Locrio"],[-1,"inter-17","Intercambio modal"],[-1,"inter-18","Notas de paso y cromatismo"],[-1,"vecina","Bordadura y nota de paso"],[-1,"inter-19","Motivo y secuencia"],[-1,"inter-20","Pregunta y respuesta"],[-1,"inter-21","Contramelodía y pedal"],[-1,"inter-22","Síncopa"],[-1,"inter-23","Tresillos sobre una base binaria"],[-1,"inter-24","Swing y acentos"],[-1,"inter-25","Microtiming"],[-1,"inter-26","Ghost notes"],[-1,"inter-27","Agrupación 3+3+2"],[-1,"inter-28","Groove Dancefloor, Neuro y Halftime"],[-1,"inter-29","Breakbeat"],[-1,"inter-30","Bass y armonía"],[-1,"inter-31","Cadena de dominantes"],[-1,"inter-32","Rearmonizar una melodía"],[-1,"inter-33","Inversión de contorno"],[-1,"inter-34","Oído · Bass frente a inversión"],[-1,"inter-35","Fraseo de 4, 8, 16 y 32 compases"],[-1,"inter-36","Proyecto · composición original"],[-1,"resumen-inter","Resumen integral · Armonía y diálogo"],[-1,"avanzado-1","Extensiones 9, 11 y 13"],[-1,"avanzado-2","Tensión y resolución por semitono"],[-1,"avanzado-3","Shell voicings y acordes sin raíz"],[-1,"avanzado-4","Armonía cuartal"],[-1,"avanzado-5","Acordes híbridos"],[-1,"avanzado-6","Dominante alterada"],[-1,"avanzado-7","Sustitución por tritono"],[-1,"avanzado-8","Disminuido de paso"],[-1,"avanzado-9","Napolitano en primera inversión"],[-1,"avanzado-10","Sexta aumentada italiana"],[-1,"avanzado-11","Mediantes cromáticas"],[-1,"avanzado-12","Modulación por acorde pivote"],[-1,"avanzado-13","Modulación directa"],[-1,"avanzado-14","Mezcla modal en mayor"],[-1,"avanzado-15","Frigio dominante"],[-1,"avanzado-16","Octatónica disminuida"],[-1,"avanzado-17","Tonos enteros"],[-1,"avanzado-18","Contrapunto y movimiento contrario"],[-1,"avanzado-19","Suspensión preparada 4–3"],[-1,"avanzado-20","Inversión y retrogradación"],[-1,"avanzado-21","Polimetría · tres contra cuatro"],[-1,"avanzado-22","Polirritmia 3 contra 4"],[-1,"avanzado-23","Ritmo armónico"],[-1,"avanzado-24","Proyecto · identidad DnB"],[-1,"resumen-avanzado","Resumen integral · Color y contrapunto"],[-1,"senior-1","Rearmonizar por destino"],[-1,"senior-2","Dominantes con extensiones"],[-1,"senior-3","Sustituciones encadenadas"],[-1,"senior-4","Préstamos modales enlazados"],[-1,"senior-5","Reflexión cromática"],[-1,"senior-6","Bass independiente"],[-1,"senior-7","Policordes por registro"],[-1,"senior-8","Una nota como ancla"],[-1,"senior-9","Movimiento paralelo"],[-1,"senior-10","Centro ambiguo"],[-1,"senior-11","Desarrollo temático"],[-1,"senior-12","Economía motívica"],[-1,"senior-13","Inversión y retrogradación combinadas"],[-1,"senior-14","Aumentación y disminución"],[-1,"senior-15","Dos voces con intención"],[-1,"senior-16","Tercera voz y espacio"],[-1,"senior-17","Melody contra Bass"],[-1,"senior-18","Resolución diferida"],[-1,"senior-19","Melody sobre Pad estático"],[-1,"senior-20","Identidad melódica"],[-1,"senior-21","Desplazamiento métrico"],[-1,"senior-22","Modulación métrica"],[-1,"senior-23","Relaciones 3 a 2, 4 a 3 y 5 a 4"],[-1,"senior-24","Polimetría aplicada"],[-1,"senior-25","Distribución euclidiana"],[-1,"senior-26","Compás asimétrico"],[-1,"senior-27","Microtiempo controlado"],[-1,"senior-28","Breakbeat y golpes fantasma"],[-1,"senior-29","Mitad y doble de sensación"],[-1,"senior-30","Percepción del primer pulso"],[-1,"senior-31","Mapa de una canción"],[-1,"senior-32","Transcribir una melodía"],[-1,"senior-33","Transcribir acordes"],[-1,"senior-34","Reconstruir un Bass"],[-1,"senior-35","Analizar capas"],[-1,"senior-36","Componer con límites"],[-1,"senior-37","Una idea en dos contextos"],[-1,"senior-38","Construir una firma"],[-1,"senior-39","Componer de oído"],[-1,"senior-40","Proyecto · una pieza con intención"],[-1,"resumen-senior","Resumen integral · Identidad y desarrollo"],[-1,"trucos-1","Anacrusa de una corchea"],[-1,"trucos-2","Pregunta EDM de cuatro compases"],[-1,"trucos-3","Nota pivote en el hook"],[-1,"trucos-4","Hueco antes del drop"],[-1,"trucos-5","Bass que esquiva el Kick"],[-1,"trucos-6","Snare de arrastre DnB"],[-1,"trucos-7","Respuesta de Bass Neuro"],[-1,"trucos-8","Acordes abiertos Liquid"],[-1,"trucos-9","Falso doble tiempo"],[-1,"trucos-10","Cambio de tercera tardío"],[-1,"trucos-11","Melody escondida en acordes"],[-1,"trucos-12","Última vuelta con aire"],[-1,"resumen-trucos","Resumen integral · Recursos para cerrar una idea"],[0,0,"Campo armónico menor y mayor"],[0,1,"Funciones y tensión / reposo"],[0,2,"Inversiones de tríadas"],[0,3,"Voice leading · conducción de voces"],[0,4,"Séptimas y extensiones"],[0,5,"Sus2, sus4 y add9"],[0,6,"Voicings abiertos y registro"],[0,7,"Cadencias y dominante secundaria"],[0,8,"Menor natural, armónica y melódica"],[0,9,"Dórico vs eólico"],[0,10,"Frigio y tensión de semitono"],[0,11,"Intercambio modal"],[0,12,"Notas de paso y cromatismo"],[0,13,"Motivo, variación y secuencia"],[0,14,"Pregunta y respuesta"],[0,15,"Contramelodía y pedal"],[0,16,"Síncopa y desplazamiento"],[0,17,"Tresillos y subdivisiones"],[0,18,"Swing y acentos"],[0,19,"Agrupación 3+3+2 y polirritmia"],[0,20,"Groove Dancefloor / Neuro / Halftime"],[0,21,"Bass y armonía: sub, riff y acordes"],[0,22,"Fraseo de 4, 8, 16 y 32 compases"],[0,23,"Proyecto final · composición original"],[1,0,"Brief musical y referencia"],[1,1,"Pulso, rejilla y frase musical"],[1,2,"Comenzar con una nota"],[1,3,"Motivo de 2 a 4 notas"],[1,4,"Tarareo a MIDI"],[1,5,"La célula rítmica"],[1,6,"Ritmo melódico y silencio"],[1,7,"Repetición con propósito"],[1,8,"Contorno y registro"],[1,9,"Saltos y pasos"],[1,10,"Registro y octavas"],[1,11,"Notas ancla y notas de paso"],[1,12,"Progresión desde el oído"],[1,13,"Melody con dos acordes"],[1,14,"Melody primero o acordes primero"],[1,15,"Bass, sub y raíz"],[1,16,"Comenzar desde el Bass"],[1,17,"Arpegios y capas"],[1,18,"Pregunta y respuesta"],[1,19,"Frases de 2, 4, 8 y 16 compases"],[1,20,"Hook y acompañamiento"],[1,21,"Crear una idea sin preset musical"],[1,22,"Bloqueo creativo y restricciones"],[1,23,"Proyecto básico: loop de 8 compases"],[1,24,"Variación: conserva la identidad"],[1,25,"Secuencia melódica diatónica"],[1,26,"Desarrollo motívico: fragmentación"],[1,27,"Aumentación y disminución"],[1,28,"Composición horizontal y vertical"],[1,29,"Voice leading al servicio del hook"],[1,30,"Color: m7, maj7, sus y add9"],[1,31,"Tensión, resolución y nota objetivo"],[1,32,"Cambio de color modal práctico"],[1,33,"Contramelodía y pedal"],[1,34,"Hook secundario y relevo"],[1,35,"Síncopa, desplazamiento y microvariación"],[1,36,"Articulación y velocity"],[1,37,"Humanización controlada"],[1,38,"Ritmo armónico, densidad y registro"],[1,39,"Vocal chops como motivo"],[1,40,"Resampling como composición"],[1,41,"Tensión rítmica y silencio antes de llegada"],[1,42,"Dancefloor: hook y contraste"],[1,43,"Dancefloor: supersaws y melodía superior"],[1,44,"Neurofunk: riff, articulación y diálogo"],[1,45,"Llamada, respuesta y fill de Bass"],[1,46,"Neurofunk: riff de un tono y ritmo tonal"],[1,47,"Halftime: espacio y pulso percibido"],[1,48,"Halftime: espacio, pedal y respuesta"],[1,49,"Del loop a frases A/B y mini arreglo"],[1,50,"Variación de segundo drop"],[1,51,"Proyecto intermedio: identidad de drop"],[1,52,"Rearmonización · mismo hook, otro fondo"],[1,53,"Contrapunto · movimiento contrario"],[1,54,"Agrupación 3+3+2 sobre 4/4"],[1,55,"Modulación preparada · nuevo centro tonal"],[1,56,"Dominantes secundarias"],[1,57,"Intercambio modal · acorde prestado"],[1,58,"Cadencia deceptiva · desviar el reposo"],[1,59,"Aproximaciones cromáticas"],[1,60,"Pedal armónico · armonía móvil"],[1,61,"Guide tones · terceras y séptimas"],[1,62,"Inversión melódica de un motivo"],[1,63,"Retrogradación"],[1,64,"Desplazamiento métrico"],[1,65,"Expansión interválica"],[1,66,"Imitación canónica"],[1,67,"Contrapunto oblicuo"],[1,68,"Retardo preparado 4–3"],[1,69,"Voicing abierto y registro"],[1,70,"Polirritmia 3 contra 2"],[1,71,"Ostinato sobre frase variable"],[1,72,"Neurofunk · interlocking de riffs"],[1,73,"Dancefloor · contrahook por ventanas"],[1,74,"Halftime · frase desplazada"],[1,75,"Proyecto avanzado · desarrollo de un tema"],[1,76,"Firma musical · rasgo invariante"],[1,77,"Low-end como decisión compositiva"],[1,78,"Arco de energía · contraste por densidad"],[1,79,"Crítica asistida por IA · hipótesis y prueba"],[1,80,"Economía de notas · prueba de eliminación"],[1,81,"Composición por restricciones"],[1,82,"Dirección emocional · elección de tercera"],[1,83,"Análisis de referencias por función"],[1,84,"Memorabilidad · recuperación del motivo"],[1,85,"Jerarquía perceptiva · protagonista y fondo"],[1,86,"Contraste por registro entre secciones"],[1,87,"Arquitectura de frases · expectativa a largo plazo"],[1,88,"Espacio negativo · contraste de silencios"],[1,89,"Microvariación programada"],[1,90,"Segundo drop · variación del ancla"],[1,91,"Dancefloor Senior · llegada del hook"],[1,92,"Neurofunk Senior · puntuación del riff"],[1,93,"Halftime Senior · profundidad por respuesta"],[1,94,"Vocal chops · motivo reconocible"],[1,95,"Resampling como decisión de edición"],[1,96,"Protocolo A/B · una hipótesis a la vez"],[1,97,"Criterio editorial · decidir qué no entra"],[1,98,"Coautoría humano + IA · control de versiones"],[1,99,"Proyecto Senior · composición propia y entrega"],[1,100,"De la voz al MIDI"],[1,101,"Prosodia musical"],[1,102,"Tristeza y nostalgia"],[1,103,"Armonizar una melodía"],[1,104,"Diagnóstico tonal"],[1,105,"Construcción del Bass"],[1,106,"Melodías vocales"],[1,107,"Alegría y euforia"],[1,108,"Crear desde cero"],[1,109,"Diagnóstico compositivo"],[1,110,"Integración instrumental"],[1,111,"Componer sobre acordes"],[1,112,"Oscuridad y tensión"],[1,113,"Hooks memorables"],[1,114,"Diagnóstico rítmico"],[1,115,"Ritmo y expresión melódica"],[1,116,"Ritmo y diagnóstico armónico"],[1,117,"Arreglos vocales"],[1,118,"Movimiento melódico"],[1,119,"Épica y dramatismo"],[1,120,"Diagnóstico melódico"],[1,121,"Transformación emocional"],[2,0,"Composición vs. arreglo"],[2,1,"Arrangement View y línea de tiempo"],[2,2,"Compases, frases y bloques"],[2,3,"Anatomía de una canción DnB"],[2,4,"Intro"],[2,5,"Buildup"],[2,6,"Drop"],[2,7,"Breakdown"],[2,8,"Segundo drop y outro"],[2,9,"Entradas y salidas"],[2,10,"Densidad y espacio"],[2,11,"Del loop al primer arreglo"],[2,12,"Curva de energía"],[2,13,"Tensión y liberación"],[2,14,"Contraste entre secciones"],[2,15,"Jerarquía instrumental"],[2,16,"Automatizaciones de arreglo"],[2,17,"Transiciones y continuidad"],[2,18,"Fills y variaciones de batería"],[2,19,"Risers, impacts y downlifters"],[2,20,"Pre-drop y silencio estratégico"],[2,21,"Microvariaciones cada 4, 8 y 16"],[2,22,"Call and response entre capas"],[2,23,"Desarrollo del segundo drop"],[2,24,"Análisis y reconstrucción de referencias"],[2,25,"Proyecto completo DnB"],[2,26,"Arquitectura de frases de 16 y 32"],[2,27,"Desarrollo de un motivo a través de secciones"],[2,28,"Anticipaciones y pickups"],[2,29,"Falsos drops y expectativa"],[2,30,"Switch-up de groove"],[2,31,"Roll-out y salida del drop"],[2,32,"Capas de larga duración y continuidad"],[2,33,"Automatización por etapas"],[2,34,"Transición con material reciclado"],[2,35,"Contraste de registro entre secciones"],[2,36,"Capas de respuesta tímbrica"],[2,37,"Arreglo de 32 compases con restricciones"],[2,38,"Intro y outro para DJ"],[2,39,"Edición corta vs. versión club"],[2,40,"Arreglo Dancefloor: hook protagonista"],[2,41,"Arreglo Neurofunk: conversación de bajos"],[2,42,"Arreglo Halftime: espacio y peso"],[2,43,"Diagnóstico: drop sin impacto"],[2,44,"Diagnóstico: arreglo saturado"],[2,45,"Diagnóstico: arreglo monótono"],[2,46,"Proyecto Senior: Dancefloor"],[2,47,"Proyecto Senior: Neurofunk"],[2,48,"Proyecto Senior: Halftime"],[2,49,"Examen final: arreglo de 128 compases"],[3,0,"Flujo de señal"],[3,1,"Seno, triángulo, saw y square"],[3,2,"Frecuencia y pitch"],[3,3,"Semitonos"],[3,4,"Fine y cents"],[3,5,"Nivel y headroom"],[3,6,"Fase"],[3,7,"Random phase"],[3,8,"WT POS"],[3,9,"Unison"],[3,10,"Detune"],[3,11,"Blend y panorama"],[3,12,"Filtro low-pass"],[3,13,"Resonancia"],[3,14,"High-pass y band-pass"],[3,15,"Attack"],[3,16,"Decay"],[3,17,"Sustain"],[3,18,"Release"],[3,19,"Sub independiente"],[3,20,"Noise"],[3,21,"LFO básico"],[3,22,"Pluck inicial"],[3,23,"Sub inicial"],[3,24,"Wavetable morph"],[3,25,"Warp: bend"],[3,26,"Warp: FM"],[3,27,"Warp: AM"],[3,28,"Warp: RM"],[3,29,"Tres osciladores"],[3,30,"Routing de filtros"],[3,31,"Drive del filtro"],[3,32,"ENV 2 al filtro"],[3,33,"LFO rate"],[3,34,"LFO shape"],[3,35,"Matriz de modulación"],[3,36,"Macros"],[3,37,"Velocity"],[3,38,"Mono y portamento"],[3,39,"Distorsión"],[3,40,"Chorus"],[3,41,"Delay"],[3,42,"Reverb"],[3,43,"EQ del patch"],[3,44,"Compresión"],[3,45,"Reese bass"],[3,46,"Wobble bass"],[3,47,"Growl didáctico"],[3,48,"Supersaw lead"],[3,49,"Pad atmosférico"],[3,50,"Pluck con movimiento"],[3,51,"Patch completo A/B"],[3,52,"FM: índice y sidebands"],[3,53,"FM con envolvente"],[3,54,"Morph bipolar"],[3,55,"Modulación inversa"],[3,56,"Modulación combinada"],[3,57,"Filtros paralelos"],[3,58,"Notch móvil"],[3,59,"Resonancia modulada"],[3,60,"Estéreo modulado"],[3,61,"Unison por capas"],[3,62,"Ruido filtrado"],[3,63,"Transiente sintético"],[3,64,"Sub y armónicos audibles"],[3,65,"Saturación controlada"],[3,66,"Feedback de delay"],[3,67,"Delay a tempo"],[3,68,"Espacio y release"],[3,69,"Macro de transformación"],[3,70,"Resampling: captura"],[3,71,"Sample: reproducción externa"],[3,72,"Granular: práctica externa"],[3,73,"Spectral: práctica externa"],[3,74,"Multisample: práctica externa"],[3,75,"Patch avanzado integrado"],[3,76,"Diseño por referencia"],[3,77,"Reese oscuro"],[3,78,"Reese agresivo"],[3,79,"Growl vocal aproximado"],[3,80,"Bass metálico"],[3,81,"Bass staccato"],[3,82,"Wobble a 174 BPM"],[3,83,"Sub limpio de drop"],[3,84,"Supersaw con centro"],[3,85,"Lead expresivo"],[3,86,"Lead con glide"],[3,87,"Pluck brillante"],[3,88,"Pad de fondo"],[3,89,"Drone evolutivo"],[3,90,"Riser sintético"],[3,91,"Impact sintético"],[3,92,"Familia de presets"],[3,93,"Call and response tímbrico"],[3,94,"Control de densidad"],[3,95,"Diagnóstico de fase"],[3,96,"Diagnóstico de brillo"],[3,97,"Proyecto Dancefloor"],[3,98,"Proyecto Neurofunk"],[3,99,"Proyecto Halftime y examen final"],[4,0,"Flujo de señal y bypass"],[4,1,"Orden de efectos"],[4,2,"Gain staging creativo"],[4,3,"Layering por función"],[4,4,"Sub separado del midbass"],[4,5,"Paralelo y Dry/Wet"],[4,6,"Transiente y cuerpo"],[4,7,"Sampling: recortar y afinar"],[4,8,"Reverse y fades"],[4,9,"Slicing y reordenamiento"],[4,10,"Rack: macros y cadenas"],[4,11,"Resampling: primera generación"],[4,12,"Roar y saturación por etapas"],[4,13,"Saturn 2: saturación multibanda"],[4,14,"Multipass: separación por bandas"],[4,15,"Disperser: rotación de fase"],[4,16,"Notch móvil y vocalidad"],[4,17,"Flanger y comb"],[4,18,"Chorus y estéreo selectivo"],[4,19,"Shifter y ring modulation"],[4,20,"Corpus y resonancias metálicas"],[4,21,"OTT y compresión ascendente"],[4,22,"ShaperBox: ducking y formas"],[4,23,"Infiltrator: efectos secuenciados"],[4,24,"Delay como material rítmico"],[4,25,"Reverb y resampling atmosférico"],[4,26,"Redux y textura digital"],[4,27,"Granos y microslices"],[4,28,"Resampling multigeneración"],[4,29,"Neurofunk: banco de sílabas"],[4,30,"Dancefloor: capas de lead"],[4,31,"Halftime: espacio y movimiento"],[4,32,"Superslicer y edición creativa"],[4,33,"Procesamiento paralelo de drums"],[4,34,"Diagnóstico: bass embarrado"],[4,35,"Diagnóstico: falta de impacto"],[4,36,"Diseño por referencia y recreación"],[4,37,"IA como asistente de producción"],[4,38,"Proyecto PRO: cadena y resampling"],[4,39,"Examen Senior: producir y entregar"],[5,0,"Qué es Mixing y flujo de señal"],[5,1,"Gain staging y headroom"],[5,2,"Balance estático"],[5,3,"Panorama y espacio estéreo"],[5,4,"Frecuencias y espectro"],[5,5,"EQ: frecuencia, gain y Q"],[5,6,"Filtros HP, LP, shelf y bell"],[5,7,"Enmascaramiento"],[5,8,"Compresión: threshold y ratio"],[5,9,"Compresión: attack y release"],[5,10,"Saturación y armónicos"],[5,11,"Primera mezcla DnB"],[5,12,"Sidechain y ducking"],[5,13,"Fase, polaridad y cancelación"],[5,14,"Mezcla de kick y sub bass"],[5,15,"Mezcla de snare y transientes"],[5,16,"Mezcla de midbass y Reese"],[5,17,"Mezcla de leads y supersaws"],[5,18,"EQ dinámica"],[5,19,"Compresión multibanda"],[5,20,"Procesamiento paralelo"],[5,21,"Reverb y profundidad"],[5,22,"Delay y espacio rítmico"],[5,23,"Mid/Side y compatibilidad mono"],[5,24,"Grupos, buses y sends"],[5,25,"Proyecto de mezcla intermedia"],[5,26,"Control selectivo de resonancias"],[5,27,"Sidechain por bandas y Trackspacer"],[5,28,"Clipping controlado de drums"],[5,29,"Separación sub/midbass"],[5,30,"Compresión serial y de buses"],[5,31,"Gate y expansión"],[5,32,"Saturación multibanda"],[5,33,"Estéreo selectivo y centro sólido"],[5,34,"Automatización de volumen"],[5,35,"Automatización de espacio y FX"],[5,36,"Layering y alineación temporal"],[5,37,"Profundidad avanzada y retornos"],[5,38,"Traducción: altavoces pequeños"],[5,39,"Loudness, crest factor y margen"],[5,40,"Diagnóstico por prioridades"],[5,41,"Mixing Dancefloor: foco melódico"],[5,42,"Mixing Neurofunk: control y textura"],[5,43,"Mixing Halftime: peso y contraste"],[5,44,"Referencias y comparación nivelada"],[5,45,"Mixing asistido por IA"],[5,46,"Auditoría de fase y mono"],[5,47,"Premaster, exportación y stems"],[5,48,"Revisión profesional y revisiones del cliente"],[5,49,"Proyecto final Senior: mezcla completa"],[6,0,"Mastering: qué cambia y qué no"],[6,1,"Premáster, ganancia y headroom"],[6,2,"Pico, RMS y crest factor"],[6,3,"LUFS: integrado, momentáneo y corto plazo"],[6,4,"Comparación de referencias A/B"],[6,5,"EQ tonal: shelves y bell"],[6,6,"Filtros, subgrave y DC"],[6,7,"Compresión de bus: umbral y ratio"],[6,8,"Ataque y release"],[6,9,"Clipping: recortar picos"],[6,10,"Limiter: techo y reducción"],[6,11,"Proyecto básico: primer máster"],[6,12,"Orden de la cadena y no linealidad"],[6,13,"Saturación y armónicos"],[6,14,"Oversampling y aliasing"],[6,15,"True peak y picos entre muestras"],[6,16,"Estéreo y Mid/Side"],[6,17,"EQ dinámica: control selectivo"],[6,18,"Compresión multibanda"],[6,19,"Procesamiento paralelo y delta"],[6,20,"Clipping + limiting en serie"],[6,21,"Contraste, automatización y secciones"],[6,22,"Streaming y normalización"],[6,23,"Traducción y sistemas de escucha"],[6,24,"Exportación, bits y dither"],[6,25,"Proyecto intermedio: mastering DnB"],[6,26,"Limitación avanzada: detector y recuperación"],[6,27,"Clipping distribuido y control de picos"],[6,28,"EQ de fase lineal y fase mínima"],[6,29,"EQ Mid/Side por bandas"],[6,30,"Control espectral de resonancias"],[6,31,"Multibanda: cruces y recombinación"],[6,32,"Densidad, LUFS y fatiga auditiva"],[6,33,"Codec Lab: compresión con pérdida"],[6,34,"Resampling, reconstrucción y entrega"],[6,35,"Mastering de álbum y EP"],[6,36,"Automatización avanzada del master"],[6,37,"Traducción avanzada: mono y sistemas"],[6,38,"Control de calidad: extremos, silencios y archivos"],[6,39,"Proyecto avanzado: tres masters comparables"],[6,40,"Senior Dancefloor: impacto y apertura"],[6,41,"Senior Neurofunk: presión sin aspereza"],[6,42,"Senior Halftime: sub, espacio y contraste"],[6,43,"Masters para club y streaming"],[6,44,"Flujo profesional: revisiones de cliente"],[6,45,"Mastering asistido por IA con criterio"],[6,46,"Mastering de stems y límite con Mixing"],[6,47,"Senior Ear Training: diferencias sutiles"],[6,48,"Entrega profesional y archivo de proyecto"],[6,49,"Proyecto final Senior: portfolio de mastering"],[7,0,"Qué es Remixing"],[7,1,"Anatomía de una canción"],[7,2,"BPM y tempo"],[7,3,"Tonalidad y escala"],[7,4,"Fraseo musical"],[7,5,"Stems y acapellas"],[7,6,"Warping básico"],[7,7,"Pitch y transposición"],[7,8,"Sampling y slicing"],[7,9,"Reconstrucción de drums"],[7,10,"Reconstrucción de bajos"],[7,11,"Primer remix Dancefloor"],[7,12,"Limpieza de vocales"],[7,13,"Vocal chops"],[7,14,"Timing vocal avanzado"],[7,15,"Vocal layering"],[7,16,"Reharmonization"],[7,17,"Transformación del hook"],[7,18,"Pop a Dancefloor"],[7,19,"House a DnB"],[7,20,"Dubstep a Neurofunk"],[7,21,"Hip Hop a Halftime"],[7,22,"Drops alternativos"],[7,23,"Builds y transiciones"],[7,24,"Mashups y harmonic mixing"],[7,25,"Proyecto de remix intermedio"],[7,26,"Warping avanzado"],[7,27,"Formantes y textura vocal"],[7,28,"Resampling vocal"],[7,29,"Granular synthesis"],[7,30,"Spectral processing"],[7,31,"Sample to Bass"],[7,32,"Neurofunk resampling"],[7,33,"Rhythmic reconstruction"],[7,34,"Glitch y microediting"],[7,35,"Call & Response"],[7,36,"Rearmonización avanzada"],[7,37,"Segundo drop y variaciones"],[7,38,"Mixing especializado en remixes"],[7,39,"Proyecto avanzado"],[7,40,"Remix Dancefloor profesional"],[7,41,"Remix Neurofunk profesional"],[7,42,"Remix Halftime profesional"],[7,43,"VIP y versiones de DJ"],[7,44,"Remix sin stems"],[7,45,"Remixing asistido por IA"],[7,46,"Identidad sonora en remixes"],[7,47,"Workflow y remix bajo presión"],[7,48,"Permisos y entrega profesional"],[7,49,"Portfolio Senior"],[8,0,"Identidad sonora: reconocer tu firma"],[8,1,"Escucha de referencias sin copiar"],[8,2,"Mapa de ADN musical"],[8,3,"Emoción y contorno melódico"],[8,4,"Motivos y repetición con variación"],[8,5,"Restricciones creativas"],[8,6,"Paleta sonora y roles"],[8,7,"Groove personal y microtiming"],[8,8,"Silencio y espacio negativo"],[8,9,"Contraste y energía"],[8,10,"Color armónico propio"],[8,11,"Primer manifiesto sonoro"],[8,12,"Signature bass: movimiento y fundamento"],[8,13,"Signature lead: articulación y unison"],[8,14,"Drum signature y dinámica"],[8,15,"Texturas y capas ambientales"],[8,16,"Resampling como instrumento"],[8,17,"Modulación expresiva"],[8,18,"Procesamiento creativo y orden FX"],[8,19,"Mutaciones controladas y semillas"],[8,20,"Fusión de géneros sin perder identidad"],[8,21,"Call & response y conversación"],[8,22,"Diseño por escenas y transiciones"],[8,23,"Biblioteca personal y selección"],[8,24,"Bloqueo creativo: explorar y decidir"],[8,25,"Proyecto intermedio: una firma en tres estilos"],[8,26,"Ciclos de 5 y 16 pasos frente a polirritmia"],[8,27,"Microtiming expresivo"],[8,28,"Armonía modal y cromática"],[8,29,"Contrapunto y jerarquía"],[8,30,"Transformación motívica profunda"],[8,31,"Diseño de gestos y morphing"],[8,32,"Textura granular de firma"],[8,33,"Capas y contraste de materiales"],[8,34,"Distorsión como color de autor"],[8,35,"Diseño de silencio y espacio negativo"],[8,36,"Fusión: ritmo ajeno, identidad propia"],[8,37,"Arquitectura de tensión y sorpresa"],[8,38,"Diseño de variaciones del segundo drop"],[8,39,"Proyecto avanzado: sistema de variación"],[8,40,"Firma Dancefloor: emoción y energía"],[8,41,"Firma Neurofunk: gesto tímbrico"],[8,42,"Firma Halftime: groove y profundidad"],[8,43,"Coherencia entre géneros"],[8,44,"Análisis de referentes y distancia creativa"],[8,45,"Colaboración y restricciones compartidas"],[8,46,"IA como compañero de experimentación"],[8,47,"Sistema de biblioteca y firma sonora"],[8,48,"Dirección artística del mini-EP"],[8,49,"Portfolio Senior: identidad demostrable"],[9,0,"Mentalidad y workflow profesional"],[9,1,"Organización del estudio digital"],[9,2,"Configuración de audio · bloque y latencia"],[9,3,"Creación de templates profesionales"],[9,4,"Organización de samples y presets"],[9,5,"Captura rápida de ideas musicales"],[9,6,"Selección de ideas con potencial"],[9,7,"Objetivos y planificación musical"],[9,8,"Gestión del tiempo y concentración"],[9,9,"Workflow especializado para TDAH"],[9,10,"Superar bloqueos creativos"],[9,11,"Construcción de tu rutina de producción"],[9,12,"Del loop de cuatro compases a una canción"],[9,13,"Speed Composition"],[9,14,"Speed Arrangement"],[9,15,"Speed Sound Design"],[9,16,"Speed Mixing"],[9,17,"Producción mediante restricciones"],[9,18,"Toma rápida de decisiones musicales"],[9,19,"Separación de etapas creativas y técnicas"],[9,20,"Resampling para acelerar la producción"],[9,21,"Racks, macros y cadenas reutilizables"],[9,22,"Gestión de versiones A/B/C"],[9,23,"Uso eficiente de referencias musicales"],[9,24,"Diagnóstico de proyectos estancados"],[9,25,"Finalización de una primera producción"],[9,26,"Workflow profesional Dancefloor"],[9,27,"Workflow profesional Neurofunk"],[9,28,"Workflow profesional Halftime"],[9,29,"Producción de múltiples canciones"],[9,30,"Optimización de CPU, RAM y latencia"],[9,31,"Freeze, Flatten, Bounce y Commit"],[9,32,"Automatización de tareas repetitivas"],[9,33,"Inteligencia artificial aplicada al workflow"],[9,34,"Diagnóstico musical avanzado"],[9,35,"Feedback y revisiones eficientes"],[9,36,"Colaboraciones profesionales"],[9,37,"Recuperación de proyectos abandonados"],[9,38,"Control del perfeccionismo"],[9,39,"Finalización bajo fechas límite"],[9,40,"Construcción de tu sistema profesional"],[9,41,"Workflow de productores de alto nivel"],[9,42,"Producción por lotes y bibliotecas personales"],[9,43,"Sistema de decisiones artísticas"],[9,44,"Finalización de tracks complejos"],[9,45,"Revisión crítica y control de calidad"],[9,46,"Sistema de entrega de masters y stems"],[9,47,"Producción sostenible y prevención del agotamiento"],[9,48,"Desarrollo de un EP completo"],[9,49,"Proyecto final Senior: de la idea a la entrega"],[10,0,"Escucha activa"],[10,1,"Pulso interno"],[10,2,"Altura sonora"],[10,3,"Igualar una nota"],[10,4,"Octavas"],[10,5,"Semitono y tono"],[10,6,"Intervalos iniciales"],[10,7,"Oído relativo"],[10,8,"Memoria inmediata"],[10,9,"Escucha de contorno"],[10,10,"Tónica"],[10,11,"Escala mayor"],[10,12,"Menor natural"],[10,13,"Grados"],[10,14,"Pentatónica"],[10,15,"BPM"],[10,16,"Compás"],[10,17,"Subdivisión"],[10,18,"Silencios"],[10,19,"Acento"],[10,20,"Ritmo de oído"],[10,21,"Bass primero"],[10,22,"Tríadas"],[10,23,"Cambio de acordes"],[10,24,"Timbre"],[10,25,"Ataque y duración"],[10,26,"Dinámica"],[10,27,"Articulación básica"],[10,28,"Postura y comodidad"],[10,29,"Coordinación ojo oído mano"],[10,30,"Instrumento de cuerda"],[10,31,"Instrumento de viento"],[10,32,"Instrumento de percusión"],[10,33,"Keys"],[10,34,"Voz como instrumento"],[10,35,"Afinación básica"],[10,36,"Digitación"],[10,37,"Lectura por grados"],[10,38,"Partitura y tablatura"],[10,39,"Práctica lenta"],[10,40,"Micro-loop"],[10,41,"Preguntas y respuestas"],[10,42,"Acompañamiento básico"],[10,43,"Cantar antes de tocar"],[10,44,"Copiar melodía sencilla"],[10,45,"Reconocer patrón de batería"],[10,46,"Ensamble inicial"],[10,47,"Registro de práctica"],[10,48,"Autoexamen básico"],[10,49,"Proyecto básico"],[10,50,"Transcripción por frases"],[10,51,"Intervalos descendentes"],[10,52,"Tríada disminuida y aumentada"],[10,53,"Inversiones"],[10,54,"Séptimas"],[10,55,"Progresiones funcionales"],[10,56,"Cadencias"],[10,57,"Voicings"],[10,58,"Arpegios"],[10,59,"Notas de paso"],[10,60,"Bass melódico"],[10,61,"Swing"],[10,62,"Shuffle"],[10,63,"Síncopa"],[10,64,"Contratiempo"],[10,65,"Microtiming"],[10,66,"Ghost notes"],[10,67,"Escucha polifónica"],[10,68,"Contramelodía"],[10,69,"Armonización vocal"],[10,70,"Capas y unísono"],[10,71,"Vibrato"],[10,72,"Legato y staccato"],[10,73,"Portamento y bend"],[10,74,"Fraseo"],[10,75,"Transposición"],[10,76,"Registro instrumental"],[10,77,"Digitaciones alternativas"],[10,78,"Economía de movimiento"],[10,79,"Independencia de manos"],[10,80,"Respiración de frase"],[10,81,"Afinación contextual"],[10,82,"Metrónomo reducido"],[10,83,"Improvisar con restricciones"],[10,84,"Notas guía"],[10,85,"Acompañamiento por estilo"],[10,86,"Técnica de púa"],[10,87,"Arpegio de mano derecha"],[10,88,"Rasgueo y mute"],[10,89,"Quena y flauta: registro"],[10,90,"Zampoña: precisión"],[10,91,"Rudimentos"],[10,92,"Fills"],[10,93,"Lectura rítmica"],[10,94,"Entrenamiento intercalado"],[10,95,"Práctica inversa"],[10,96,"Ensayo mental"],[10,97,"Diagnóstico de error"],[10,98,"Transcripción con referencia lenta"],[10,99,"Proyecto intermedio"],[10,100,"Ingeniería inversa"],[10,101,"Mapa de energía"],[10,102,"Acordes densos"],[10,103,"Reducción armónica"],[10,104,"Novena y oncena"],[10,105,"Trecena y alteraciones"],[10,106,"Modos"],[10,107,"Intercambio modal"],[10,108,"Dominante secundaria"],[10,109,"Modulación"],[10,110,"Cromatismo"],[10,111,"Conducción de voces"],[10,112,"Contrapunto"],[10,113,"Polirritmia 3:2"],[10,114,"Polimetría"],[10,115,"Métricas aditivas"],[10,116,"Desplazamiento métrico"],[10,117,"Groove por capas"],[10,118,"Transcribir solos rápidos"],[10,119,"Velocidad por ráfagas"],[10,120,"Cruce de cuerdas"],[10,121,"Legato de guitarra"],[10,122,"Sweep y economy"],[10,123,"Tapping"],[10,124,"Fingerstyle polifónico"],[10,125,"Trémolo"],[10,126,"Embocadura avanzada"],[10,127,"Ornamentos andinos"],[10,128,"Ira y arka"],[10,129,"Saltos de zampoña"],[10,130,"Doble pedal"],[10,131,"Independencia cuatro extremidades"],[10,132,"Rudimentos orquestados"],[10,133,"Dinámica de conjunto"],[10,134,"Microtonalidad"],[10,135,"Timbre instrumental"],[10,136,"Osciladores"],[10,137,"Filtros"],[10,138,"Envolventes"],[10,139,"Modulación"],[10,140,"Saturación"],[10,141,"Compresión"],[10,142,"Reverb y delay"],[10,143,"Estéreo y mono"],[10,144,"Automatización"],[10,145,"Transiciones"],[10,146,"Comparación nivelada"],[10,147,"Prueba ABX"],[10,148,"Revisión de técnica"],[10,149,"Proyecto avanzado"],[10,150,"Audiación"],[10,151,"Memoria estructural"],[10,152,"Memoria de largo plazo"],[10,153,"Reconstrucción silenciosa"],[10,154,"Escucha simultánea"],[10,155,"Anticipación tonal"],[10,156,"Patrones de lenguaje"],[10,157,"Transcripción en tiempo real"],[10,158,"Reconstrucción de memoria"],[10,159,"Oído relativo sin tónica"],[10,160,"Análisis modal avanzado"],[10,161,"Armonía no funcional"],[10,162,"Voicings por registro"],[10,163,"Rearmonización"],[10,164,"Improvisación motivica"],[10,165,"Improvisación sobre cambios"],[10,166,"Improvisación rítmica"],[10,167,"Contrafraseo"],[10,168,"Interpretación expresiva"],[10,169,"Rubato"],[10,170,"Diagnóstico de intérprete"],[10,171,"Transferencia instrumental"],[10,172,"Instrumento desconocido"],[10,173,"Diseño de digitación"],[10,174,"Autonomía técnica"],[10,175,"Transferencia de ritmo"],[10,176,"Aprender de intérpretes"],[10,177,"Lenguaje andino"],[10,178,"Lenguaje afroperuano"],[10,179,"Lenguaje flamenco"],[10,180,"Jazz y blues"],[10,181,"Rock y metal"],[10,182,"Música electrónica"],[10,183,"Música orquestal"],[10,184,"Música cinematográfica"],[10,185,"Fusión cultural"],[10,186,"Diseño de timbre por oído"],[10,187,"Detección de capas ocultas"],[10,188,"Alineación temporal"],[10,189,"Escucha crítica sin sesgo"],[10,190,"Análisis de errores de transcripción"],[10,191,"Interpretación bajo presión"],[10,192,"Rutina personal"],[10,193,"Velocidad de aprendizaje"],[10,194,"Biblioteca mental"],[10,195,"Transformar referencias"],[10,196,"Evaluación de oído"],[10,197,"Evaluación física"],[10,198,"Proyecto de instrumento nuevo"],[10,199,"Examen Senior"],[11,"0-0","Guitarra eléctrica · Afinación y notas"],[11,"0-1","Guitarra eléctrica · Ataque de púa"],[11,"0-2","Guitarra eléctrica · Muting"],[11,"0-3","Guitarra eléctrica · Diapasón"],[11,"0-4","Guitarra eléctrica · Bends"],[11,"0-5","Guitarra eléctrica · Vibrato"],[11,"0-6","Guitarra eléctrica · Legato"],[11,"0-7","Guitarra eléctrica · Arpegios y sweep"],[11,"0-8","Guitarra eléctrica · Tapping"],[11,"0-9","Guitarra eléctrica · Riffs y solos"],[11,"1-0","Guitarra española / clásica · Postura y pulsación"],[11,"1-1","Guitarra española / clásica · Diapasón y lectura"],[11,"1-2","Guitarra española / clásica · Arpegios"],[11,"1-3","Guitarra española / clásica · Acordes y cejilla"],[11,"1-4","Guitarra española / clásica · Rasgueos"],[11,"1-5","Guitarra española / clásica · Melody y Bass"],[11,"1-6","Guitarra española / clásica · Trémolo"],[11,"1-7","Guitarra española / clásica · Ligados y ornamentos"],[11,"1-8","Guitarra española / clásica · Contrapunto"],[11,"1-9","Guitarra española / clásica · Interpretación"],[11,"2-0","Guitarra acústica de acero · Sonido y afinación"],[11,"2-1","Guitarra acústica de acero · Acordes abiertos"],[11,"2-2","Guitarra acústica de acero · Strumming"],[11,"2-3","Guitarra acústica de acero · Fingerpicking"],[11,"2-4","Guitarra acústica de acero · Capo y transposición"],[11,"2-5","Guitarra acústica de acero · Cejilla y cambios"],[11,"2-6","Guitarra acústica de acero · Afinaciones alternativas"],[11,"2-7","Guitarra acústica de acero · Percussion y apagados"],[11,"2-8","Guitarra acústica de acero · Arreglo solista"],[11,"2-9","Guitarra acústica de acero · Grabación y directo"],[11,"3-0","Quena · Producción del sonido"],[11,"3-1","Quena · Digitación real"],[11,"3-2","Quena · Respiración"],[11,"3-3","Quena · Afinación"],[11,"3-4","Quena · Articulación"],[11,"3-5","Quena · Registros"],[11,"3-6","Quena · Saltos"],[11,"3-7","Quena · Vibrato y adornos"],[11,"3-8","Quena · Lenguaje andino"],[11,"3-9","Quena · Interpretación autónoma"],[11,"4-0","Flauta dulce / travesera · Modelo y montaje"],[11,"4-1","Flauta dulce / travesera · Sonido"],[11,"4-2","Flauta dulce / travesera · Digitación"],[11,"4-3","Flauta dulce / travesera · Afinación"],[11,"4-4","Flauta dulce / travesera · Respiración"],[11,"4-5","Flauta dulce / travesera · Lengua"],[11,"4-6","Flauta dulce / travesera · Registro"],[11,"4-7","Flauta dulce / travesera · Trinos y adornos"],[11,"4-8","Flauta dulce / travesera · Fraseo"],[11,"4-9","Flauta dulce / travesera · Repertorio"],[11,"5-0","Zampoña, siku y antara · Identificar tubos"],[11,"5-1","Zampoña, siku y antara · Ataque y soplo"],[11,"5-2","Zampoña, siku y antara · Desplazamiento"],[11,"5-3","Zampoña, siku y antara · Afinación"],[11,"5-4","Zampoña, siku y antara · Respiración"],[11,"5-5","Zampoña, siku y antara · Ritmo"],[11,"5-6","Zampoña, siku y antara · Alternancia ira–arka"],[11,"5-7","Zampoña, siku y antara · Saltos"],[11,"5-8","Zampoña, siku y antara · Fraseo y tradición"],[11,"5-9","Zampoña, siku y antara · Adaptación"],[11,"6-0","Drums · Agarre y rebote"],[11,"6-1","Drums · Pulso y subdivisión"],[11,"6-2","Drums · Groove básico"],[11,"6-3","Drums · Rudimentos"],[11,"6-4","Drums · Ghost notes"],[11,"6-5","Drums · Fills y orquestación"],[11,"6-6","Drums · Independencia"],[11,"6-7","Drums · Doble pedal"],[11,"6-8","Drums · Métrica y polirritmo"],[11,"6-9","Drums · Interpretación"],[11,"7-0","Piano y teclados · Teclado y postura"],[11,"7-1","Piano y teclados · Independencia"],[11,"7-2","Piano y teclados · Escalas"],[11,"7-3","Piano y teclados · Chords"],[11,"7-4","Piano y teclados · Arpegios"],[11,"7-5","Piano y teclados · Articulación"],[11,"7-6","Piano y teclados · Pedal"],[11,"7-7","Piano y teclados · Voicing"],[11,"7-8","Piano y teclados · Improvisación"],[11,"7-9","Piano y teclados · Interpretación"],[11,"8-0","Electric / Acoustic Bass · Afinación y mapa"],[11,"8-1","Electric / Acoustic Bass · Ataque"],[11,"8-2","Electric / Acoustic Bass · Muting"],[11,"8-3","Electric / Acoustic Bass · Pulso y pocket"],[11,"8-4","Electric / Acoustic Bass · Armonía"],[11,"8-5","Electric / Acoustic Bass · Walking"],[11,"8-6","Electric / Acoustic Bass · Slap y pop"],[11,"8-7","Electric / Acoustic Bass · Articulaciones"],[11,"8-8","Electric / Acoustic Bass · Registro y acordes"],[11,"8-9","Electric / Acoustic Bass · Transcripción"],[11,"9-0","Cajón y percusión · Postura y timbres"],[11,"9-1","Cajón y percusión · Pulso"],[11,"9-2","Cajón y percusión · Grave y agudo"],[11,"9-3","Cajón y percusión · Manos"],[11,"9-4","Cajón y percusión · Festejo"],[11,"9-5","Cajón y percusión · Landó"],[11,"9-6","Cajón y percusión · Otros instrumentos"],[11,"9-7","Cajón y percusión · Polirritmo"],[11,"9-8","Cajón y percusión · Dinámica"],[11,"9-9","Cajón y percusión · Ensamble"],[11,"10-0","Violín, viola y violonchelo · Postura y afinación"],[11,"10-1","Violín, viola y violonchelo · Arco"],[11,"10-2","Violín, viola y violonchelo · Mano izquierda"],[11,"10-3","Violín, viola y violonchelo · Cambio de cuerda"],[11,"10-4","Violín, viola y violonchelo · Ligado"],[11,"10-5","Violín, viola y violonchelo · Posiciones"],[11,"10-6","Violín, viola y violonchelo · Vibrato"],[11,"10-7","Violín, viola y violonchelo · Dobles cuerdas"],[11,"10-8","Violín, viola y violonchelo · Articulaciones"],[11,"10-9","Violín, viola y violonchelo · Interpretación"],[11,"11-0","Saxofón, trompeta y otros vientos · Modelo y transposición"],[11,"11-1","Saxofón, trompeta y otros vientos · Sonido inicial"],[11,"11-2","Saxofón, trompeta y otros vientos · Respiración"],[11,"11-3","Saxofón, trompeta y otros vientos · Digitación"],[11,"11-4","Saxofón, trompeta y otros vientos · Afinación"],[11,"11-5","Saxofón, trompeta y otros vientos · Articulación"],[11,"11-6","Saxofón, trompeta y otros vientos · Registro"],[11,"11-7","Saxofón, trompeta y otros vientos · Fraseo"],[11,"11-8","Saxofón, trompeta y otros vientos · Improvisación"],[11,"11-9","Saxofón, trompeta y otros vientos · Ensamble"],[11,"12-0","Voz y canto · Registro cómodo"],[11,"12-1","Voz y canto · Respiración"],[11,"12-2","Voz y canto · Afinación"],[11,"12-3","Voz y canto · Resonancia"],[11,"12-4","Voz y canto · Dicción"],[11,"12-5","Voz y canto · Articulación"],[11,"12-6","Voz y canto · Dinámica"],[11,"12-7","Voz y canto · Armonías"],[11,"12-8","Voz y canto · Improvisación"],[11,"12-9","Voz y canto · Interpretación"],[11,"13-0","Charango y cuerdas tradicionales · Afinación y órdenes"],[11,"13-1","Charango y cuerdas tradicionales · Ataque"],[11,"13-2","Charango y cuerdas tradicionales · Mapa de notas"],[11,"13-3","Charango y cuerdas tradicionales · Rasgueo"],[11,"13-4","Charango y cuerdas tradicionales · Chords"],[11,"13-5","Charango y cuerdas tradicionales · Melody"],[11,"13-6","Charango y cuerdas tradicionales · Trémolo"],[11,"13-7","Charango y cuerdas tradicionales · Apagados"],[11,"13-8","Charango y cuerdas tradicionales · Lenguaje tradicional"],[11,"13-9","Charango y cuerdas tradicionales · Arreglo"],[11,"14-0","Sintetizadores / instrumentos electrónicos · Señal y teclado"],[11,"14-1","Sintetizadores / instrumentos electrónicos · Envolvente"],[11,"14-2","Sintetizadores / instrumentos electrónicos · Filtro"],[11,"14-3","Sintetizadores / instrumentos electrónicos · Afinación y polifonía"],[11,"14-4","Sintetizadores / instrumentos electrónicos · Modulación"],[11,"14-5","Sintetizadores / instrumentos electrónicos · Interpretación MIDI"],[11,"14-6","Sintetizadores / instrumentos electrónicos · FM y wavetable"],[11,"14-7","Sintetizadores / instrumentos electrónicos · Efectos"],[11,"14-8","Sintetizadores / instrumentos electrónicos · Secuencias"],[11,"14-9","Sintetizadores / instrumentos electrónicos · Diseño y directo"]];
// One state per render. The practice renderer never loads a preset into a track.
const units=[];
function unit(id,title,lesson,tip,controls,patch={},routes=[],design,notes=52){
 units.push({id,title,lesson,tip,controls,patch,routes,design,notes})
}
const k=(key,name,start,end,min=0,max=100,unit='%')=>({key,name,start,end,min,max,unit});
const ms=(key,name,start,end,min=0,max=1000)=>k(key,name,start,end,min,max,' ms');
const lp={F1on:1,F1mix:100,Aroute:1,F1cut:55};
unit('path','Recorrido de la señal',1,'Oscilador → filtro → amplificador → salida. Abre el corte y escucha cómo reaparecen los agudos que la salida por sí sola no recupera.',[k('F1cut','Corte',24,82)],lp);
unit('sources','A, B, C, Sub y Noise',30,'A sostiene el centro. B añade una octava y C una quinta. Suma primero el subgrave y después el ruido. Distingue peso de textura.',[k('Blevel','Nivel B',0,36),k('Clevel','Nivel C',0,24),k('subLevel','Sub',0,40),k('noiseLevel','Ruido',0,14)],{Bon:1,Con:1,Bsemi:12,Csemi:7,subOn:1,noiseOn:1});
unit('basic','Basic Shapes y armónicos',2,'De seno a cuadrada. Detente en 33 para escuchar el triángulo y en 67 para la sierra. La cuadrada ideal contiene armónicos impares.',[k('Apos','WT Pos',0,100)]);
unit('table','Wavetable · editor espectral',9,'Modifica únicamente el tercer armónico de una tabla de un ciclo. El tono base permanece. Un aumento de 6 dB casi duplica la amplitud del parcial.',[k('third','Parcial 3',-18,12,-24,18,' dB')],{Awave:5,AwtCycle:2048,AwtFrames:1,AwtNorm:0},[],(p,v)=>{
 const f=Float32Array.from({length:2048},(_,i)=>.6*Math.sin(i*Math.PI/1024)+.095*Math.sin(3*i*Math.PI/1024));
 p._inlineWt={A:[VigilioDesign.editFrame(f,{op:2,first:3,last:3,db:v.third})]};
});
unit('adsr','ADSR y envolvente de filtro',33,'Ataque y caída llevan al nivel de sostenimiento. Release controla la cola al soltar. ENV 2 está conectada al corte. Alarga su caída sin confundirla con el volumen.',[ms('attack','Ataque',4,130),ms('decay','Caída',480,180,10),k('sustain','Sostenimiento',88,48),ms('release','Cola',90,620,10),ms('e2d','Caída ENV 2',90,700,10)],{...lp,F1cut:28},[['ENV2','F1cut',50]]);
unit('filter','Filtro, resonancia y drive',13,'Baja el corte para oscurecer la sierra. Sube la resonancia para destacar el borde del filtro y añade drive para oír la saturación.',[k('F1cut','Corte',82,44),k('F1res','Resonancia',5,48),k('F1drive','Drive',0,45)],lp);
unit('lfo','LFO y movimiento',22,'LFO 1 mueve el corte periódicamente. A 120 BPM, cuatro ciclos por segundo equivalen a un ciclo por corchea. Compara velocidad y profundidad.',[k('lfoRate','Frecuencia',1,4,1,12,' Hz'),k('depth','Cantidad',8,34)],{...lp,lfoSync:0},[],(p,v,s)=>s.routes=[['LFO1','F1cut',v.depth]]);
unit('uni','Unison, fase y estéreo',10,'Superpone voces y sepáralas ligeramente en afinación. La fase determina el arranque de cada ciclo. Escucha el batido y la apertura con auriculares.',[k('Auni','Voces',1,5,1,9,''),k('Adet','Detune',0,24),k('Aphase','Fase',0,90,0,360,'°'),k('Awidth','Anchura',0,84)]);
for(const [id,mode,lesson,tip] of [['FM',2,27,'Modula la frecuencia de A desde B. Busca bandas laterales al aumentar el índice.'],['PM',0,27,'B desplaza la fase de A. Escucha el cambio de timbre aun con la salida directa de B a cero.'],['AM',3,28,'Cambia la amplitud de la portadora con B. Escucha cuánto queda del tono central.'],['Ring',4,29,'Multiplica dos señales bipolares. Busca las frecuencias suma y diferencia.']])
 unit(id,id+' · B sobre A',lesson,tip,[k(mode?'Aamount':'bModADepth','Profundidad',0,76)],{Apos:0,Bon:1,Bpos:0,Blevel:0,Bsemi:7,Awarp:mode,bModAMode:mode?0:4});
unit('matrix','Matriz y macros',37,'Macro 1 controla WT Pos y el corte a la vez. Cambia su valor y compara las dos rutas. La fuente, el destino y la cantidad definen cada conexión.',[k('macro1','Macro 1',0,88)],{...lp,Apos:8,F1cut:32},[['M1','Apos',80],['M1','F1cut',46]]);
unit('partial','Síntesis aditiva',74,'El segundo parcial armónico está una octava arriba. Mezcla su energía con la fundamental y desplázalo con Prism para romper esa relación.',[k('second','Parcial 2',0,75),k('prism','Prism',0,28)],{Amode:4},[],(p,v)=>p.lab={A:VigilioSynthLab.tone({gain:[100,v.second,...Array(30).fill(0)],free:{on:true,prism:v.prism}})});
const sample={AsmpId:'lab-grain',AsmpName:'Academy.wav'};
unit('spec','Resíntesis espectral',74,'La resíntesis sigue los parciales de una muestra. Congela un instante y compara su estabilidad con la evolución natural.',[k('AspectralFreeze','Freeze',0,1,0,1,''),k('AspectralFocus','Enfoque',12,85)],{...sample,Amode:3,AspectralSource:1,AsmpPos:8,lab:{A:{sweep:1100,end:92}}});
unit('grain','Síntesis granular',73,'Convierte la misma fuente en una nube. Los granos cortos hacen más evidente la textura. Aumenta la densidad para unirlos.',[ms('AgrnLen','Longitud',210,46,15,350),k('AgrnDens','Densidad',4,28,1,40,'')],{...sample,Amode:2,grainSeed:77});
unit('modal','Síntesis modal',60,'Un impulso excita resonancias. Cambia la duración de los modos y distingue el ataque del material de su resonancia posterior.',[ms('tail','Decaimiento',170,1800,80,2500)],{Aon:0},[],(p,v)=>p.lab={studio:{modal:{on:true,material:1,decay:v.tail,width:0}}});
unit('formant','Formantes',80,'Los picos de la envolvente espectral dan carácter de vocal. Desplaza las resonancias manteniendo la misma nota MIDI.',[k('shift','Desplazamiento',-6,6,-12,12,' st')],{...lp,F1type:4,F1cut:45},[],(p,v)=>p.lab={design:{F1:{on:true,ext:{on:true,shift:v.shift,steep:true,stretch:120}}}});
unit('warp','Spectral Warp',25,'Redistribuye energía entre parciales. Contrasta este movimiento con recorrer las formas de una tabla mediante WT Pos.',[k('warp','Cantidad',0,90)],{},[],(p,v)=>p.lab={studio:{A:{warp:{on:true,stages:[{type:5,amount:v.warp,pivot:1}]}}}});
unit('parallel','Ruta modular paralela',58,'Divide la señal entre la rama directa y un plegador de onda. Conserva parte de la señal limpia y escucha los armónicos nuevos.',[k('wet','Mezcla modular',0,72)],{},[],(p,v)=>p.modPatch={on:true,mix:v.wet,slots:[{type:'fold',a:'IN',b:'IN',value:78}]});
unit('bus','BUS 1 y BUS 2',31,'Envía A a distorsión y eco por separado. Prueba cada envío individualmente antes de combinarlos. El eco no atraviesa la distorsión del otro bus.',[k('one','BUS 1 · Drive',0,55),k('two','BUS 2 · Delay',0,62)],{},[],(p,v)=>p.lab={bus:{main:{A:60},lanes:[{send:{A:v.one},chain:['DISTORTION'],params:{dist:70,fxDistOn:1,distMix:100}},{send:{A:v.two},chain:['DELAY'],params:{delay:80,fxDelayOn:1,feedback:30}}]}});
unit('fx','Distorsión y feedback',67,'Satura antes del delay. Aumenta el retorno y escucha las repeticiones después de soltar la tecla. Deja margen para evitar una acumulación excesiva.',[k('dist','Distorsión',5,68),k('feedback','Retorno',8,58,0,72)],{fxDistOn:1,distMix:100,fxDelayOn:1,delay:70,delayMode:0,delaySync:0,delayTime:320},[],(p,v,s)=>s.fxChain=['DISTORTION','DELAY']);
unit('quality','Antialiasing y rendimiento',66,'Escucha una nota aguda saturada. Modos 0 apagado, 1 ×2, 2 ×4 y 3 automático. Aumentar el sobremuestreo puede reducir componentes reflejados con mayor coste. Compara tiempos de render orientativos. Una diferencia pequeña puede ser inaudible.',[k('driveOversampling','Modo de sobremuestreo',0,3,0,3,'')],{...lp,F1cut:93,F1drive:95},[],null,91);

// Concept check accompanies the audible change. Store no project data or PCM.
const questions={
 path:['¿Qué deja pasar un filtro paso bajo al abrirse?','Más agudos','Solo más subgrave'],
 sources:['¿Qué fuente aporta textura sin altura definida?','Ruido','Sub'],
 basic:['¿Qué armónicos tiene una cuadrada ideal simétrica?','Impares','Solo pares'],
 table:['Con una fundamental de 100 Hz, ¿dónde está el tercer armónico?','300 Hz','150 Hz'],
 adsr:['¿Qué etapa empieza al soltar la tecla?','Release','Ataque'],
 filter:['¿Qué realza la zona de corte?','Resonancia','Panorama'],
 lfo:['¿Cuántos ciclos por segundo produce un LFO a 4 Hz?','Cuatro','Dos'],
 uni:['¿Qué crea batidos entre voces sostenidas?','Pequeñas diferencias de afinación','Un mismo cambio de volumen en todas'],
 FM:['¿Qué modifica B en FM?','Frecuencia instantánea','Amplitud'],
 PM:['¿Qué desplaza B en PM?','Fase','Ganancia de salida'],
 AM:['¿Qué controla B en AM?','Amplitud','Afinación de la nota MIDI'],
 Ring:['Con dos senos de 300 y 100 Hz, ¿qué produce un multiplicador ideal?','200 y 400 Hz','100 y 300 Hz'],
 matrix:['¿Qué destinos comparten la macro?','Posición de tabla y corte','Ataque y cola'],
 partial:['¿Qué permite Prism?','Separar parciales de la serie armónica','Sincronizar ecos al tempo'],
 spec:['¿Qué detiene Freeze en esta práctica?','El recorrido de los fotogramas espectrales','La nota MIDI'],
 grain:['¿Qué control aumenta el número de granos por unidad de tiempo?','Densidad','Duración individual'],
 modal:['¿Qué sigue al impulso inicial?','Resonancias que decaen','Una repetición idéntica del impulso'],
 formant:['¿Qué permanece fijo al desplazar formantes aquí?','La nota MIDI','Las frecuencias de los picos'],
 warp:['¿Qué cambia el procesamiento espectral?','Distribución de energía entre parciales','Tempo del transporte'],
 parallel:['¿Cómo conservar parte del sonido original?','Combinar rama directa y procesada','Dejar solo el plegador'],
 bus:['¿Qué envío controla el eco?','BUS 2','BUS 1'],
 fx:['¿Qué devuelve parte del eco a su entrada?','Feedback','Drive'],
 quality:['¿Qué coste puede tener el sobremuestreo?','Más cálculo por muestra','Cambio obligatorio de tempo']
};
// Workshops use an initialized synth, never a live patch. The compact bank stores only validated controls.
const groups={0:'Fundamentos',31:'Bass Fundamentals',32:'Bass electrónico',33:'Bass avanzado',34:'Leads',35:'Melódicos',36:'Atmosféricos',37:'Drums sintetizados',38:'FX',39:'Diseño experimental',40:'Proyecto · Mi banco',41:'Vocal Sound Design'};

const short=(decay,sustain=0)=>({attack:1,decay,sustain,release:40});
const env={e2a:1,e2d:200,e2s:0};
const noise={Aon:0,noiseOn:1,noiseLevel:64,noiseRoute:1,noiseSeed:77,noiseRandom:0};
const fm={Apos:0,Bon:1,Blevel:0,Bpos:0,bModAMode:1,Bsemi:12};
const hz=end=>k('lfoRate','Velocidad',1,end,1,16,' Hz');
const cut=end=>k('F1cut','Corte',84,end);
const res=end=>k('F1res','Resonancia',4,end);
const drive=end=>k('F1drive','Drive',0,end);
const time=end=>ms('decay','Caída',500,end,10,1800);
const depth=end=>k('bModADepth','Índice FM',0,end);
const contour=(dest,end)=>[k('amount','Recorrido',0,end,-100,100),dest];
const many=end=>k('Auni','Voces',1,end,1,12,'');
function build(group,name,lesson,note,tip,patch,knobs,question,yes,no,route,design){
 const id='w'+group+'-'+name.toLowerCase().replaceAll(' ','-');
 const controls=knobs.slice();
 if(route)controls.push(route[0]);
 unit(id,name,lesson,tip,controls,patch,[],(p,v,s)=>{
  if(route)s.routes.push([route[2]||'ENV2',route[1],v.amount]);
  design?.(p,v,s)
 },note);
 Object.assign(units.at(-1),{group,pattern:Array.isArray(note)?note:[[0,12,note,98]]});
 questions[id]=[question,yes,no]
}
const pos=end=>k('Apos','WT Pos',67,end);
const tail=end=>ms('release','Cola',90,end,10,2000);
const bend=end=>k('Aamount','Cantidad',0,end);
const det=end=>k('Adet','Detune',3,end);
const rise=end=>ms('attack','Ataque',5,end,0,1800);
const change=(dest,end)=>[k('amount','Movimiento',0,end,-100,100),dest,'LFO1'];
build(31,'Sub',24,33,'Parte de la sierra. Gira hasta seno y acorta la cola para dejar espacio al siguiente golpe.',{},[pos(0),tail(42)],'¿Qué forma concentra la energía en la fundamental?','Seno','Sierra');
build(31,'Deep',20,38,'Filtra la sierra y dobla su registro inferior con Sub. Escucha el peso sin aumentar la salida.',{...lp,subOn:1,subOct:-1},[cut(31),k('subLevel','Sub',0,46)],'¿Qué añade una octava inferior?','Sub','Resonancia');
build(31,'Acid',14,43,'Usa un paso bajo resonante. ENV 2 lo abre al atacar y después vuelve al corte base.',{...lp,...env,...short(380,20)},[cut(28),res(68)],'¿Qué acentúa la frecuencia de corte?','Resonancia','Tiempo de ataque',contour('F1cut',48));
build(31,'Donk',53,38,'Modula un seno con otro a la octava. Recorta la caída hasta oír un golpe con altura definida.',{...fm,...short(500)},[depth(38),time(190)],'¿Qué aporta el golpe metálico?','FM','Panorama');
build(32,'Reese',46,36,'Activa dos voces, sepáralas unos pocos cents con Detune y recorta el brillo. Busca el batido lento.',lp,[many(2),det(16),cut(49)],'¿Qué produce el batido?','Frecuencias próximas','Fases fijas a la misma frecuencia');
build(32,'FM',54,36,'B a dos octavas modula A. Sube el índice y suaviza los agudos con el filtro.',{...lp,...fm,Boct:1},[depth(52),cut(58)],'¿Qué oscilador actúa como modulador?','B','A');
build(32,'Wobble',47,36,'A 120 BPM, mueve el filtro con LFO 1 a cuatro ciclos por segundo. Compara el movimiento al cambiar la profundidad.',{...lp,F1cut:44},[hz(4),res(35)],'¿Cuánto dura un ciclo a 4 Hz?','250 ms','500 ms',change('F1cut',38));
build(32,'Jump Up',48,38,'Comienza con una onda de pulso. Haz que ENV 2 abra el filtro de banda al inicio y caiga rápidamente.',{...lp,...env,Apos:100,F1type:2,e2d:145},[cut(32),drive(45)],'¿Qué vuelve a su nivel inicial tras el ataque?','Corte','Tempo',contour('F1cut',46));
build(33,'Neuro',78,36,'Crea batidos con tres voces y mueve un notch sobre la sierra. El hueco espectral viaja sin alterar la nota.',{...lp,F1type:3,F1cut:51},[many(3),det(27),hz(3)],'¿Qué hace un notch?','Atenúa una zona','Añade una octava',change('F1cut',39));
build(33,'Growl',80,38,'Pasa la sierra por el filtro de formantes. Modula el corte y agrega drive para destacar la articulación.',{...lp,F1type:4},[drive(36),hz(3)],'¿Qué aporta la sensación vocal?','Formantes móviles','Afinación fija por sí sola',change('F1cut',36));
build(33,'Metallic',81,40,'Desafina el modulador respecto a una relación entera. Conserva la fundamental y busca bandas laterales inarmónicas.',fm,[depth(61),k('Bsemi','Intervalo B',12,6,-12,12,' st')],'¿Qué rompe la relación de octava?','El intervalo de seis semitonos','Subir el volumen');
build(33,'Riddim',83,36,'Da pulsos a la amplitud con el LFO. Mantén espacio entre los acentos y añade armónicos por FM.',{...fm,Alevel:48},[depth(42),hz(4)],'¿Qué destino crea pulsos de volumen?','Nivel A','Panorama',change('Alevel',47));
build(34,'Supersaw',49,64,'Apila siete sierras y abre el estéreo. Ajusta Detune sin perder el centro de la nota.',{},[many(7),det(22),k('Awidth','Anchura',0,88)],'¿Qué distribuye las voces en estéreo?','Anchura','Ataque');
build(34,'Screech',32,69,'Usa paso de banda resonante y drive. Compara el mordiente antes y después del barrido.',{...lp,...env,F1type:2},[res(56),drive(66)],'¿Qué etapa aporta saturación?','Drive','Release',contour('F1cut',29));
build(34,'Laser',3,57,'Dirige ENV 2 al tono. Una caída breve convierte el deslizamiento inicial en un disparo.',{...env,Apos:0,...short(500)},[time(220),ms('e2d','Caída tonal',350,95,10)],'¿Qué cae primero en el objetivo?','Altura','Amplitud completa',contour('Apitch',85));
build(34,'Sync',26,60,'Activa Hard Sync y mueve la cantidad de sincronía con ENV 2. Distingue el barrido del cambio de nota.',{...env,Awarp:5,e2d:680},[bend(43),tail(210)],'¿Qué se reinicia en Hard Sync?','Ciclo del oscilador','Transporte',contour('Aamount',38));
build(35,'Plucks',23,64,'Cierra el filtro con ENV 2 y deja sustain a cero. Ajusta la caída hasta separar pulsación y cola.',{...lp,...short(500),...env},[cut(34),time(285)],'¿Qué nivel queda al terminar la caída?','Cero','Máximo',contour('F1cut',44));
build(35,'Bells',53,[[0,4,72,98]],'Usa FM inarmónica con ataque inmediato y una caída larga. Escucha la resonancia cuando sueltas.',{...fm,Bsemi:6,...short(500)},[depth(33),time(1380),tail(870)],'¿Qué prolonga el sonido después de soltar?','Cola','Ataque');
build(35,'Keys',17,60,'Mezcla un seno con su octava y conserva algo de sustain. Busca una pulsación redonda.',{Apos:0,Bon:1,Bpos:0,Bsemi:12},[k('Blevel','Octava',0,22),k('sustain','Sostén',80,33),time(390)],'¿Qué intervalo añade B?','Octava','Quinta');
build(35,'Chords',30,60,'Crea una tríada menor con una tecla. B aporta la tercera menor y C la quinta justa.',{Bon:1,Con:1,Blevel:39,Clevel:32},[k('Bsemi','Tercera',0,3,0,12,' st'),k('Csemi','Quinta',0,7,0,12,' st')],'¿Cuántos semitonos tiene la tercera menor?','Tres','Cuatro');
build(36,'Pads',50,55,'Abre el ataque lentamente y conserva una cola larga. Ensancha con voces ligeramente separadas.',{},[rise(580),tail(1050),many(4)],'¿Qué suaviza el inicio?','Ataque largo','Cola larga');
build(36,'Drones',61,36,'Sostén la amplitud y desplaza lentamente el corte. Prueba una nota grave sin percusión.',{...lp,lfoRate:.4},[k('sustain','Sostén',35,100),rise(330)],'¿Qué mantiene el nivel mientras pulsas?','Sustain','Release',change('F1cut',28));
build(36,'Textures',63,55,'Mezcla ruido y sierra filtrados. Mueve el paso de banda para cambiar la sensación de aire.',{...lp,F1type:2,noiseOn:1,noiseRoute:1},[k('noiseLevel','Ruido',0,70),res(37)],'¿Qué aporta energía sin tono fijo?','Ruido','Sierra',change('F1cut',40));
const hit={...short(500),...env,e2d:65};
build(37,'Kick',64,33,'Usa seno grave con una caída de tono muy rápida. Ajusta la cola sin ocultar el primer impacto.',{...hit,Apos:0},[time(330),ms('e2d','Golpe',220,48,10)],'¿Qué genera el golpe inicial?','Caída rápida de tono','Ataque de un segundo',contour('Apitch',90));
build(37,'Snare',63,50,'Combina un seno medio con ruido y una caída corta. Compara el cuerpo tonal y la bordona.',{...hit,Apos:0,noiseOn:1},[k('noiseLevel','Bordona',0,80),time(220)],'¿Qué simula la bordona?','Ruido','Sub Bass');
build(37,'Clap',21,[[0,1,60,95],[.16,1,60,84],[.32,1,60,102]],'Usa tres ráfagas de ruido separadas por 20 ms. Filtra en banda y ajusta la caída para unirlas.',{...noise,...lp,...short(500),F1type:2},[cut(66),time(132)],'¿Cuántas ráfagas forman el aplauso de esta práctica?','Tres','Una');
build(37,'Hi-Hat',15,60,'Elimina graves del ruido con paso alto y acorta la caída. Compara un charles abierto y uno cerrado.',{...noise,...lp,...short(500),F1type:1},[k('F1cut','Corte',20,78),time(82)],'¿Qué elimina el paso alto?','Graves','Agudos');
build(38,'Risers',33,48,'ENV 2 asciende hacia el tono de llegada. Abre también la amplitud para anticipar la transición.',{...env,e2a:1150,e2s:100},[rise(800)],'¿Qué mueve la altura?','ENV 2','Panorama',contour('Apitch',64));
build(38,'Impacts',64,35,'Añade ruido a un seno descendente. Da más duración al cuerpo que al deslizamiento.',{...hit,Apos:0,noiseOn:1},[time(950),k('noiseLevel','Ruido',0,42)],'¿Qué permanece más tiempo?','Cuerpo','Barrido inicial',contour('Apitch',64));
build(38,'Sweeps',14,60,'Desliza un paso de banda sobre ruido. Cambia resonancia y recorrido sin depender de una nota.',{...noise,...lp,...env,F1type:2,e2a:1100,e2s:100,F1cut:25},[res(43)],'¿Qué recorre el espectro?','Un filtro de banda','Un cambio de tempo',contour('F1cut',63));
build(38,'Downlifters',33,63,'Dispara el barrido desde arriba y deja que caiga con el volumen. Acaba sin cortar la cola.',{...hit,e2d:1120},[time(1320)],'¿Qué sentido tiene el deslizamiento?','Descendente','Ascendente',contour('Apitch',-55));
build(39,'Spectral',74,48,'Analiza una fuente sintética del banco. Selecciona un fotograma y concentra los parciales sin cambiar la nota.',{...sample,Amode:3,AspectralSource:1,AspectralFreeze:1},[k('AsmpPos','Posición',4,66),k('AspectralFocus','Foco',0,80)],'¿Qué representa la posición?','Instante de análisis','Velocidad MIDI');
build(39,'Granular',73,48,'Fragmenta la fuente sintética. Acorta los granos y aumenta la dispersión temporal.',{...sample,Amode:2,grainSeed:77},[ms('AgrnLen','Grano',215,55,15,350),k('AgrnSpread','Dispersión',0,65)],'¿Qué se distribuye en el tiempo?','Granos','Bandas de EQ');
build(39,'Modal Bass',60,36,'Excita los modos graves y modifica la duración del cuerpo. Evita colas que pisen el siguiente Bass.',{Aon:0},[ms('tail','Resonancia',1500,450,80,2000)],'¿Qué determina la cola?','Decaimiento de los modos','Tempo del proyecto',null,(p,v)=>p.lab={studio:{modal:{on:true,material:1,decay:v.tail,width:0}}});


function vocal(n,name,tip,controls,q,yes,no,lesson=71){
 unit('v'+n,n+' · '+name,lesson,tip,controls);
 Object.assign(units.at(-1),{group:41,vocal:n});
 questions['v'+n]=[q,yes,no]
}
const pitch=end=>k('pitch','Pitch',0,end,-12,12,' st');
const vowel=end=>k('form','Formantes',0,end,-12,12,' st');
const repeats=end=>k('count','Golpes',1,end,1,8,'');
const length=end=>ms('length','Duración',280,end,45,400);
const grit=end=>k('grit','Saturación',0,end);
const tone=end=>k('tone','Nota MIDI',60,end,36,84,'');
const trim=end=>ms('fade','Fundido',1,end,1,55);
vocal(41,'Grabar y preparar','Graba una sílaba con vocal larga sin saturar. Recorta el silencio exterior y suaviza los bordes. La preparación elimina el desplazamiento de continua.',[trim(18)],'¿Qué reduce los clics en los bordes?','Un fundido corto','Subir la ganancia');
vocal(42,'Separar sílabas y fonemas','Delimita una sílaba en la onda. Extrae primero su ataque y luego la parte estable. Exporta cada corte por separado. Inicio y fin se expresan en porcentaje de la selección.',[k('from','Inicio',0,12,0,90),k('to','Fin',100,62,10,100)],'¿Dónde suele haber tono más estable?','En la vocal sostenida','En la consonante sorda',72);
vocal(43,'Chops melódicos','Toca el recorte a la altura base y luego a una quinta. Acorta ambas notas manteniendo sus inicios regulares.',[pitch(7),length(185)],'¿Cómo se obtiene una quinta justa ascendente?','Siete semitonos','Cinco semitonos');
vocal(44,'Chops rítmicos','Coloca los ataques a intervalos de 250 ms, equivalentes a corcheas a 120 BPM. Deja silencio entre cortes.',[repeats(4),length(140)],'¿Qué crea el espacio entre ataques?','Duración inferior al intervalo','Subir la afinación');
vocal(45,'Pitch y formantes','Cambia primero el tono conservando la envolvente espectral. Después desplaza esa envolvente por separado con el procesador de fase de Remix.',[pitch(4),vowel(-3)],'¿Qué altera el color sin pedir otra nota?','Formantes','Pitch');
vocal(46,'Instrumento MIDI','Elige una vocal estable. La tecla MIDI 60 reproduce la muestra a velocidad original. Prueba el teclado y usa Insertar solo si quieres crear una pista de sampler en el synth.',[tone(67),trim(12)],'¿Qué representa la raíz 60 aquí?','Velocidad de reproducción original','Una detección automática de la tonalidad',72);
vocal(47,'Stutter y glitch','Repite fragmentos a semicorcheas y alterna lectura directa e inversa. Cambia la longitud sin mover los ataques.',[repeats(6),length(86)],'¿Qué cambia al invertir cada segundo fragmento?','Dirección temporal','Frecuencia de muestreo');
vocal(48,'Reverse y reverb inversa','Escucha la sílaba hacia atrás. Aumenta el halo para mezclar una reverberación invertida que se aproxima al ataque original.',[k('halo','Halo',0,75),ms('space','Espacio',200,730,120,1200)],'¿Dónde aparece la cola invertida?','Antes del ataque','Solo al final',43);
vocal(49,'Lead vocal','Sube la voz con conservación de formantes. Añade saturación suave para destacar el ataque sin cambiar el tempo.',[pitch(7),grit(24)],'¿Qué añade armónicos al lead?','Saturación','Recortar silencio');
vocal(50,'Vocal Bass','Baja una octava y desplaza los formantes ligeramente hacia abajo. Prueba una fuente sostenida para distinguir tono y cuerpo.',[pitch(-12),vowel(-4)],'¿Qué relación tiene la nueva fundamental?','La mitad','El doble');
vocal(51,'Growl vocal','Elige una vocal abierta. Haz viajar sus resonancias hacia arriba y añade distorsión al final de la cadena.',[vowel(9),grit(62)],'¿Qué genera parte del gesto articulado?','Barrido de formantes','Normalización fija',80);
vocal(52,'Voz a wavetable','Busca una zona periódica. Se estima un ciclo por autocorrelación, se cierra la unión y se remuestrea a 2048 puntos. Prueba distintas posiciones. El ruido no tiene raíz fiable.',[k('frame','Posición',12,63),tone(55)],'¿Qué material da un ciclo más estable?','Vocal sostenida','Respiración sin tono',9);
vocal(53,'Resíntesis vocal','Sigue la evolución espectral con Vigilio Synth y modifica el enfoque de parciales y los formantes del análisis.',[k('focus','Enfoque',0,70),vowel(4)],'¿Qué se analiza en el tiempo?','Contenido espectral','Solo el pico de volumen',74);
vocal(54,'Texturas granulares','Convierte la toma en una nube de granos. Sube la densidad mientras reduces la longitud para suavizar el pulso.',[ms('grain','Grano',220,58,15,350),k('density','Densidad',4,30,1,40,'')],'¿Qué divide el motor granular?','La muestra en fragmentos','El tempo en canales',73);
vocal(55,'Vocoder y color talkbox','Un banco de 16 filtros sigue la energía de la voz y la transfiere a una sierra. El control Boca concentra medios para aproximar un talkbox por software.',[tone(48),k('mouth','Boca',0,70)],'¿Cuál es la moduladora?','La voz','La sierra');
vocal(56,'Resampling por generaciones','Procesa la toma, imprime B como nueva fuente y repite. Puedes volver a la toma inicial sin perderla. Comprueba cómo se acumulan los cambios.',[pitch(-3),grit(38)],'¿Qué alimenta la generación siguiente?','Audio procesado B','Siempre la toma cruda');
vocal(57,'Neuro Bass vocal','Baja el registro, satura y mueve una muesca de filtro periódicamente. Compara el ritmo del filtro con las sílabas originales.',[pitch(-9),k('rate','Barrido',1,5,1,12,' Hz')],'¿Qué desplaza el hueco espectral?','La muesca modulada','El fader',78);
vocal(58,'FX de aire y consonantes','Aísla una ese o respiración. Elimina cuerpo con un paso alto e invierte la textura para crear una transición.',[k('high','Paso alto',300,2400,100,6500,' Hz'),trim(35)],'¿Qué deja pasar el filtro?','Agudos','Solo graves',63);
vocal(59,'Automatizar formantes','Traza una rampa en semitonos desde el inicio hasta el final. El tono solicitado se mantiene fijo. Una vocal larga facilita escuchar el recorrido.',[k('start','Desde',0,-6,-12,12,' st'),vowel(7)],'¿Qué se automatiza?','Envolvente espectral','Velocidad MIDI',60);
vocal(60,'Proyecto · Transformación vocal','Imprime al menos una generación previa. Combina transposición, barrido de formantes y saturación. Compara A/B, exporta tu WAV y conserva la toma original.',[pitch(-5),vowel(5),grit(31)],'¿Qué te permite rehacer el proceso?','Guardar la toma original','Sobrescribir la toma');
const sr=44100;
function stereo(l,r=l){
 const b=new AudioBuffer({numberOfChannels:2,length:l.length,sampleRate:sr});
 b.copyToChannel(l,0);b.copyToChannel(r,1);return b
}
const pcm=b=>[b.getChannelData(0),b.getChannelData(b.numberOfChannels-1)];
function example(){
 // Artificial frication followed by two moving vowel resonances, no recording.
 let seed=384;
 const x=Float32Array.from({length:sr*1.4},(_,i)=>{
  const t=i/sr;seed=Math.imul(seed,1664525)+1013904223|0;
  let sum=(seed/2147483648)*(t<.12?.17:.003);
  if(t>.1)for(let h=1;h<25;h++){
   const f=h*150,weight=1/h+.48*Math.exp(-(((f-550-220*t)/110)**2))+.26*Math.exp(-(((f-1600+300*t)/170)**2));
   sum+=.15*weight*Math.sin(2*Math.PI*f*t)*Math.min(1,(t-.1)*30)
  }
  return sum*Math.min(1,t*45,(1.4-t)*10)
 });
 return stereo(x)
}
function crop(b,a,z,fade=4){
 if(a>=z)throw Error('El final debe quedar después del inicio.');
 const from=Math.floor(b.length*a/100),to=Math.ceil(b.length*z/100);
 if(to-from<256)throw Error('Amplía la selección para mantener al menos 256 muestras.');
 return stereo(...pcm(b).map(channel=>{
  const out=channel.slice(from,to),len=out.length,n=Math.min(len/2,sr*fade/1000);
  for(let i=0;i<n;i++)out[i]*=Math.sin(Math.PI*.5*i/n),out[len-1-i]*=Math.sin(Math.PI*.5*i/n);
  return out
 }))
}
function cycle(b,pos){
 const x=b.getChannelData(0),start=Math.floor(Math.max(0,x.length-1600)*pos/100);
 let best=-1,size=0;
 for(let lag=55;lag<=Math.min(735,x.length/2);lag++){
  let dot=0,a=0,c=0;
  for(let i=start;i<Math.min(start+800,x.length-lag);i++){
   dot+=x[i]*x[i+lag];a+=x[i]**2;c+=x[i+lag]**2
  }
  const score=dot/Math.sqrt(a*c+1e-16);
  if(score>best+.0001){best=score;size=lag}
 }
 if(!size||best<.25)throw Error('Sin ciclo estable. Selecciona una vocal sostenida.');
 const frame=Float32Array.from({length:2048},(_,i)=>{
  const t=i/2048,y=start+t*size,j=Math.floor(y);
  return x[j]+(x[j+1]-x[j])*(y-j)-t*(x[start+size]-x[start])
 });
 const dc=frame.reduce((a,x)=>a+x,0)/frame.length;
 let peak=0;for(let i=0;i<frame.length;i++)peak=Math.max(peak,Math.abs(frame[i]-=dc));
 if(peak<1e-5)throw Error('El ciclo seleccionado es silencioso.');
 return frame.map(v=>v/peak*.8)
}
function sampleState(media,note){
 const st=s3SerumApi.initialSynthState();
 Object.assign(st.patch,{Aon:1,Amode:1,AsmpId:'practice-'+crypto.randomUUID(),AsmpName:'Vocal.wav',AsampleRoot:60,Auni:1,Bon:0,Con:0,noiseOn:0,subOn:0,F1on:0,attack:2,release:40,sustain:100,engineSeed:55});
 return {st,media,pattern:[[0,12,note,100]]}
}
async function vocalAudio(n,v,b,signal){
 const {st,pattern}=sampleState(b,v.tone??60);
 if([46,52,53,54].includes(n)){
  if(n===46)b=crop(b,0,100,v.fade);
  if(n===52)Object.assign(st.patch,{Amode:0,Awave:5,AwtCycle:2048,AwtFrames:1,AwtNorm:0,_inlineWt:{A:[cycle(b,v.frame)]}});
  if(n===53)Object.assign(st.patch,{Amode:3,AspectralSource:1,AspectralFocus:v.focus,AformantShift:v.form,lab:VigilioSynthLab.clean({A:{sweep:1200,end:94}})});
  if(n===54)Object.assign(st.patch,{Amode:2,AgrnDens:v.density,AgrnLen:v.grain,grainSeed:77});
  return vdAcademyTools.soundRender(st,pattern,120,1,n===52?null:b)
 }
 if(n===42)return crop(b,v.from,v.to);
 if(n===41||(v.pitch&&n!==43)||v.form||v.start){
  const pitch=v.pitch||0;
  b=stereo(...await vdAcademyTools.vocalTransform(pcm(b),sr,{p1:pitch,p2:pitch,form:v.start??(n===51||n===60?-5:v.form||0),formEnd:v.form,dc:true,fadeIn:v.fade||3,fadeOut:v.fade||3},signal))
 }
 if(n===41||n===45||n===50||n===59)return b;
 const count=v.count||(n===43?2:0),gap=n===47?.125:.25,space=(v.space||0)/1000;
 const ctx=new OfflineAudioContext(2,Math.ceil(sr*(count?count*gap+.2:b.duration+space)),sr);
 const out=ctx.destination;
 function start(buf,at=0,rate=1){
  const node=ctx.createBufferSource();node.buffer=buf;node.playbackRate.value=rate;node.start(at);return node
 }
 const reverse=src=>stereo(...pcm(src).map(x=>x.slice().reverse()));
 if(count){
  for(let i=0;i<count;i++){
   const piece=crop(b,0,Math.min(100,v.length/10/b.duration));
   start(n===47&&i%2?reverse(piece):piece,i*gap,n===43&&i?2**(v.pitch/12):1).connect(out)
  }
 }else if(n===48){
  const conv=ctx.createConvolver(),mix=ctx.createGain(),dry=ctx.createGain();
  let seed=22;
  conv.buffer=stereo(Float32Array.from({length:Math.floor(space*sr)},(_,i)=>((seed=Math.imul(seed,16807)|0)/2147483648)*Math.exp(-5*i/sr/space)));
  mix.gain.value=v.halo/100;dry.gain.value=1-mix.gain.value;
  start(reverse(b)).connect(conv).connect(mix).connect(out);
  start(b,space).connect(dry).connect(out);
  start(reverse(b)).connect(mix).connect(out);
  return reverse(await ctx.startRendering())
 }else if(n===55){
  const input=start(b),osc=ctx.createOscillator();osc.type='sawtooth';osc.frequency.value=440*2**((v.tone-69)/12);osc.start();
  const rect=Float32Array.from({length:1025},(_,i)=>Math.abs(i/512-1));
  for(let i=0;i<16;i++){
   const f=105*65**(i/15);
   const filter=(src,type,f,q)=>{
    const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;src.connect(x);return x
   };
   const abs=ctx.createWaveShaper();abs.curve=rect;
   filter(input,'bandpass',f,3.4).connect(abs);
   const env=ctx.createGain(),gain=ctx.createGain();gain.gain.value=0;
   env.gain.value=4*(1+v.mouth/10*Math.exp(-(((i-9)/2)**2)));
   filter(abs,'lowpass',45,-3).connect(env).connect(gain.gain);
   filter(osc,'bandpass',f,3.4).connect(gain).connect(out)
  }
 }else{
  let node=start(n===58?reverse(crop(b,0,100,v.fade)):b);
  if(v.grit||n===57){
   const sh=ctx.createWaveShaper();sh.oversample='4x';sh.curve=Float32Array.from({length:4097},(_,i)=>Math.tanh((i/2048-1)*(1+(v.grit||55)/7)));
   node=node.connect(sh)
  }
  if(n===57||n===58){
   const f=ctx.createBiquadFilter();f.type=n===58?'highpass':'notch';f.frequency.value=v.high||950;
   if(n===57){const lfo=ctx.createOscillator(),depth=ctx.createGain();depth.gain.value=850;lfo.frequency.value=v.rate;lfo.connect(depth).connect(f.frequency);lfo.start()}
   node=node.connect(f)
  }
  node.connect(out)
 }
 return ctx.startRendering()
}


// Multicontrol assignments. In mixing each key carries its channel index.
const engineering={mixing:50,mastering:60};
const mixChannels=['Kick','Snare','Hats','Sub','Reese','Lead','Pad','FX','Bus drums','Bus bass','Bus musical','Reverb','Delay','Premáster'];
function assignment(course,lesson,title,tip,params,quiz,answer,other,setup={}){
 const group=course*10,id='lab'+course+'-'+lesson;
 const controls=params.map(([key,name,a,b,min,max,suffix=' dB'])=>{
  const prefix=course===5?mixChannels[key.split('.')[0]]+' · ':'';
  return k(key,prefix+name,a,b,min,max,suffix)
 });
 unit(id,title,lesson,tip,controls);
 Object.assign(units.at(-1),{group,course,setup});
 questions[id]=[quiz,answer,other]
}
const mix=(...args)=>assignment(5,...args),master=(...args)=>assignment(6,...args);
mix(2,'Ganancia antes del fader','Baja la entrada al saturador del bombo y recupera nivel con el fader. Compara el ataque a sonoridad igualada y mira los picos sin compensación.',[
 ['0.trim','Entrada',16,-3,-20,20],['0.vol','Fader',-9,1,-18,6]],'¿Qué modifica cuánto satura el bombo?','Entrada','Fader posterior',{'0.drive':8});
mix(3,'Balance y planos','Reduce el protagonismo de la melodía y deja sitio para el golpe de caja. Pasa a mono para comprobar que la caja sigue presente.',[
 ['5.vol','Fader',9,-4,-18,12],['1.vol','Fader',-10,0,-18,6]],'¿Qué conviene probar primero si todo compite por nivel?','Balance de faders','Limitar el máster');
mix(4,'Panorama y centro','Reparte platos y acompañamiento entre los dos lados. Mantén graves y bombo centrados y revisa la suma mono.',[
 ['2.pan','Pan',0,36,-100,100,'%'],['6.pan','Pan',0,-28,-100,100,'%']],'¿Qué permanece centrado aquí?','Kick y sub','Platos y pad');
mix(8,'Espacio para el Bass','Retira graves del pad y reduce la zona turbia del Reese. Alterna B y la diferencia para identificar qué estás quitando.',[
 ['6.hp','Paso alto',20,190,20,500,' Hz'],['4.eq','Campana',6,-4,-12,12]],'¿Qué identifica la diferencia B − A?','El cambio de señal','La mezcla sin cambios',{'4.freq':240,'4.q':1.2});
mix(10,'Ataque y recuperación','El bus de batería empieza con compresión rápida. Deja pasar más ataque y evita que la reducción dure hasta el siguiente golpe.',[
 ['8.threshold','Umbral',-34,-21,-48,-6],['8.attack','Ataque',1,24,1,80,' ms'],['8.release','Release',420,95,25,500,' ms']],'¿Qué deja pasar más transitorio?','Ataque más lento','Ataque más rápido',{'8.ratio':5});
mix(13,'Sidechain de bombo','Abre un hueco breve en el sub y otro en la banda grave del Reese. Escucha el efecto en contexto, sin silenciar el detector.',[
 ['3.duck','Ducking',0,7,0,18],['4.bandDuck','Duck grave',0,5,0,16],['3.release','Retorno',440,110,30,500,' ms']],'¿Qué dispara los dos detectores?','Kick','Salida master',{'3.key':0,'4.key':0});
mix(14,'Polaridad y desfase','Corrige primero la inversión derecha del sub y después el retardo derecho de la caja. Compara la correlación y escucha la suma mono.',[
 ['3.invert','Invertir R',1,0,0,1,''],['1.lag','Retardo R',8,0,0,20,' ms']],'¿Qué puede desaparecer al sumar dos copias opuestas?','La señal común','Solo el ruido');
mix(16,'Snare y compresión paralela','Recupera el ataque y mezcla parte de la caja sin comprimir. Evita que el cuerpo tape la siguiente nota.',[
 ['1.snap','Ataque',-5,5,-12,12],['1.parallel','Procesado',100,58,0,100,'%']],'¿Qué se combina en paralelo?','Señal seca y procesada','Dos pistas necesariamente idénticas',{'1.threshold':-30,'1.ratio':6});
mix(19,'Resonancias en movimiento','Reduce la energía del lead alrededor de 1,3 kHz cuando supera el umbral. Comprueba en el medidor de canal que el detector trabaja.',[
 ['5.dyn','Reducción',1,8,0,16],['5.threshold','Umbral',-8,-35,-56,0]],'¿Qué determina cuándo actúa la EQ dinámica?','Nivel detectado en la banda','Panorama',{'5.freq':1300,'5.q':2,'5.ratio':1});
mix(22,'Profundidad y eco','Envía el pad a la sala y el lead al delay. Tres semicorcheas equivalen a una corchea con puntillo. Compara la separación de las respuestas.',[
 ['6.room','Sala',0,35,0,80,'%'],['5.echo','Eco',4,27,0,65,'%'],['5.division','División',1,3,1,8,' × 1/16']],'¿Cuántas semicorcheas dura una corchea con puntillo?','Tres','Dos');
mix(24,'Graves en mono','Centra la parte baja del bus de bajos y reduce el exceso de anchura musical. Comprueba si se conserva el carácter del Reese en mono.',[
 ['9.monoBass','Centrar',0,125,0,320,' Hz'],['10.width','Anchura',195,108,0,200,'%']],'¿Qué parte reduce este centrado de graves?','Componente lateral baja','Centro completo',{'4.pan':30});
mix(25,'Proyecto · Entregar el premáster','Equilibra los buses, conserva margen de pico y escucha en mono. Envía B a 06. Los niveles son un punto de partida para este ejemplo.',[
 ['8.vol','Nivel',-12,-5,-18,0],['9.vol','Nivel',2,-7,-18,3],['10.vol','Nivel',0,-8,-18,3],['13.vol','Salida',5,-2,-18,9]],'¿Qué recibe el taller de mastering?','B sin ganancia de escucha','El monitor mono',{final:true});
master(2,'Entrada y margen','Ajusta el nivel antes de procesar. El margen se mide antes de la compensación A/B. Una bajada posterior no restaura distorsión ya impresa.',[
 ['gain','Entrada',10,-4,-16,16],['fade','Fundido',0,22,0,100,' ms']],'¿Qué recupera una reducción de entrada?','Margen para procesar','Muestras ya recortadas');
master(4,'Sonoridad y contraste','Compara LUFS integrados, momentáneos y de corto plazo. Reduce el salto entre secciones y ajusta el nivel general. Los valores de escucha no se imprimen.',[
 ['contrast','Contraste',12,3,-6,15],['gain','Entrada',3,-5,-16,12]],'¿Qué medida resume el fragmento completo?','LUFS integrados','LUFS momentáneos');
master(6,'Balance tonal','Atenúa la campana de 320 Hz y recupera aire con un estante alto. Comprueba la diferencia por si estás quitando demasiado cuerpo.',[
 ['bell','Campana',5,-2,-9,9],['shelf','Aire',-4,2,-9,9]],'¿Qué modifica una región a partir del corte?','Estante','Campana estrecha',{freq:320});
master(7,'Continua y subgrave','El ejemplo incorpora un desplazamiento de continua. Ajusta el paso alto y recupera margen. Comprueba la media de la señal izquierda.',[
 ['hp','Paso alto',0,24,0,120,' Hz'],['gain','Entrada',4,-3,-12,12]],'¿Qué debería acercarse a cero al retirar continua?','Media de muestras','Frecuencia de muestreo',{source:'dc'});
master(9,'Compresión de bus','Escucha cuánto pierde el bombo con el ataque mínimo. Alarga el ataque, suaviza el umbral y controla la recuperación.',[
 ['threshold','Umbral',-30,-14,-42,-4],['attack','Ataque',1,28,1,80,' ms'],['recover','Retorno',470,120,20,500,' ms']],'¿Dónde se lee la reducción de dinámica?','GR','LUFS de monitor',{ratio:3});
master(15,'Saturación y sobremuestreo','Reduce la excitación y escucha la saturación con cuatro muestras internas por cada muestra de entrada. La diferencia mezcla cambios de nivel y timbre.',[
 ['drive','Drive',18,6,0,24],['os','Factor',1,4,1,4,'×']],'¿Qué intenta reducir el sobremuestreo?','Aliasing','Duración del archivo');
master(17,'Imagen Mid/Side','Retira graves laterales y ajusta la anchura. Escucha en mono antes de juzgar si la apertura beneficia el máster.',[
 ['width','Ancho',195,105,0,210,'%'],['bassSide','Centrado',0,90,0,100,'%'],['side','Aire lateral',6,1,-8,8]],'¿Qué conserva una suma mono?','La parte común','Solo la señal Side');
master(18,'Control dinámico selectivo','El ejemplo enfatiza 2800 Hz de forma intermitente. Centra el detector y aumenta su margen de reducción. Escucha lo que retira en la diferencia.',[
 ['freq','Centro',600,2800,400,5000,' Hz'],['dyn','Reducción',1,7,0,14]],'¿Qué hace que la reducción varíe?','Energía en la banda','Duración del archivo',{source:'res'});
master(19,'Dinámica multibanda','Mueve el cruce inferior y controla únicamente el grave. Compara la pegada del bombo con el resto del espectro.',[
 ['cross','Cruce',380,125,60,400,' Hz'],['low','Control grave',1,5,0,12]],'¿Qué define el cruce inferior?','Límite de la banda grave','Nivel de salida',{gain:4});
master(21,'Clip y limitación en serie','Reparte el trabajo entre un clipper y el limitador. Observa la reducción máxima del limitador y escucha si la caja pierde definición.',[
 ['gain','Entrada',12,7,0,18],['clip','Clip',0,-2,-9,0,' dBFS'],['ceiling','Techo',-5,-3,-9,-1,' dBTP']],'¿Qué etapa aplana la señal al superar su tope?','Clipper','Panorama');
master(16,'Picos entre muestras','Un pico reconstruido puede superar el pico de muestra. Ajusta anticipación y techo. Compara ambos indicadores después de procesar.',[
 ['gain','Entrada',10,6,0,16],['look','Anticipación',1,6,1,10,' ms'],['ceiling','Techo',0,-2,-9,0,' dBTP']],'¿Qué estima máximos entre muestras?','True Peak','RMS');
master(50,'Proyecto · Verificación WAV','Procesa el premáster recibido o usa el ejemplo. Ajusta el techo, revisa la reducción de ganancia y comprueba la exportación. El objetivo de este taller es ≤ −1 dBTP y cero muestras recortadas.',[
 ['gain','Entrada',13,9,-12,18],['bell','Cuerpo',3,-1,-6,6],['ceiling','Techo',0,-2,-8,0,' dBTP']],'¿Qué señal valida el informe final?','WAV decodificado','Ganancia del monitor',{final:true,freq:350});
async function engineeringRender(u,v,file,signal){
 const t=performance.now(),engine=await window.vdAcademyEngine(u.course);
 signal.throwIfAborted();
 const {source='music',final,...fixed}=u.setup;
 let args;
 if(u.course===5){
  const channels=engine.names.map((_,i)=>({...engine.init,vol:i>=8&&i<=12?-6:0}));
  for(const [key,value] of Object.entries({...fixed,...v})){
   const [channel,param]=key.split('.');channels[channel][param]=value
  }
  args={channels,notes:engine.pattern(0),genre:0,bpm:174,bars:3,sr:48000}
 }else{
  const p={...engine.defaults,order:Object.keys(engine.blocks),off:[],curve:[0,0,0,0],...fixed,...v};
  args={p,source,genre:0,bars:1,sr:48000,file:file?pcm(file):null}
 }
 const code=window.__vdPcmAnalyzerSource()+'\n'+(u.course===6?vdAcademyTools.masterSource():'')+'\n'+engine.process.toString()+
  '\nonmessage=({data})=>{const r='+engine.process.name+'(data);postMessage(r,r.pcm.map(a=>a.buffer))}';
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 let task,abort;
 try{
  task=new Worker(url);
  const r=await new Promise((resolve,reject)=>{
   abort=()=>reject(new DOMException('Cancelado','AbortError'));
   signal.addEventListener('abort',abort,{once:true});
   task.onerror=e=>reject(Error(e.message));task.onmessage=e=>resolve(e.data);
   task.postMessage(args)
  });
  const buffer=new AudioBuffer({numberOfChannels:2,length:r.pcm[0].length,sampleRate:r.sr});
  r.pcm.forEach((x,i)=>buffer.copyToChannel(x,i));
  const {lufsI,truePeakDb}=r.stats;
  if(!Number.isFinite(lufsI)||!Number.isFinite(truePeakDb)||lufsI< -65)throw Error('Señal insuficiente. Revisa la entrada.');
  return {buffer,lufsI,truePeakDb,ms:Math.round(performance.now()-t),stats:r.stats,meters:r.meters,stages:r.stages}
 }finally{signal.removeEventListener('abort',abort);task?.terminate();URL.revokeObjectURL(url)}
}


function values(u,target=false){
 return Object.fromEntries(u.controls.map(c=>[c.key,target?c.end:c.start]))
}
function synthState(u,v){
 const st=s3SerumApi.initialSynthState(),p=st.patch;
 Object.assign(p,{Aon:1,Alevel:65,Auni:1,Arand:0,Aphase:0,engineSeed:55,Bon:0,Con:0,subOn:0,noiseOn:0,F1on:0,Apos:67,AbasicExact:1},u.patch);
 for(const [key,value] of Object.entries(v))if(s3SerumApi.D[key])p[key]=value;
 st.routes=u.routes.map(r=>r.slice());st.fxChain=[];
 u.design?.(p,v,st);
 if(p.lab)p.lab=VigilioSynthLab.clean(p.lab);
 const media=p.AsmpId?VigilioSynthBank.grain(new OfflineAudioContext(1,1,44100)):null;
 return {st,media,pattern:u.pattern||[[0,10,u.notes,98]]}
}
// Talleres independientes. Los números son estables para la recuperación del progreso.
const studios={instruments:[11,'11 · Instrumentos virtuales'],movement:[12,'12 · Automatización y modulación'],remixing:[13,'13 · Producción y remixing'],science:[14,'14 · Ingeniería de audio y producción vocal']};
const studioRender=(()=>{
function workshop(n,title,tip,params,q,yes,no,device){
 const studio=n<=95?'instruments':n<=110?'movement':n<=125?'remixing':'science';
 const id='studio-'+n;
 units.push({id,n,studio,title,tip,group:studios[studio][0],device,controls:params});
 questions[id]=[q,yes,no]
}
const pct=(key,label,start,end)=>k(key,label,start,end);
const level=(key,label,start,end)=>k(key,label,start,end,-36,6,' dB');
const semis=(key,label,start,end)=>k(key,label,start,end,-12,12,' st');
const count=(key,label,start,end,max=8)=>k(key,label,start,end,1,max,'');
const dyn=(key,label,start,end)=>k(key,label,start,end,1,127,' MIDI');
const freq=(start,end)=>k('cutoff','Corte',start,end,300,10000,' Hz');
workshop(81,'V-Guitar Pro','Alterna notas cortas y una larga. Primero escucha la pérdida de agudos al cerrar el tono. Luego sostén el final con vibrato.',[pct('tone','Tono',95,48),pct('vibrato','Vibrato',0,56)],'¿Qué oscila con el vibrato?','La altura','El tempo','vguitarpro');
workshop(82,'V-Chicha Guitar','Distingue el brillo del ataque de la oscilación de volumen que queda después de pulsar la cuerda.',[pct('pickBright','Brillo de púa',23,86),pct('tremolo','Trémolo',0,62)],'¿Qué modula el trémolo?','La amplitud','La afinación','vguitar');
workshop(83,'V-Piano','Toca la misma frase a dos intensidades. Busca el golpe inicial del martillo antes de decidir cuánto brillo conservar.',[pct('hammer','Martillo',8,75),pct('bright','Brillo',32,76)],'¿Qué parte revela mejor el martillo?','El ataque','El silencio previo','vpiano');
workshop(84,'V-Orchestral Strings','Sostén el arco en la última nota. Compara el cambio de timbre por presión con el movimiento de afinación del vibrato.',[pct('pressure','Presión',32,79),pct('vibrato','Vibrato',5,64)],'¿Qué control representa la fuerza del arco?','Presión','Vibrato','vorchestra');
workshop(85,'V-Brass','Sube el soplo de la trompeta y suaviza el brillo si la nota larga domina la frase. Escucha el cambio de armónicos.',[pct('pressure','Soplo',30,88),pct('bright','Brillo',91,46)],'¿Cómo intensificas la excitación del metal?','Aumentando la presión','Abriendo el panorama','vbrass');
workshop(86,'V-Woodwinds','Separa la entrada de aire del movimiento sostenido del saxofón. Añade vibrato después de elegir el color.',[pct('bright','Brillo',80,37),pct('vibrato','Vibrato',0,72)],'¿Qué añade oscilación de tono?','Vibrato','Brillo','vwoodwinds');
workshop(87,'V-Andes Winds','Prueba la quena con una entrada de aire marcada. Diferencia el soplo inicial del ruido que permanece durante la nota.',[pct('chiff','Ataque de aire',4,90),pct('breath','Aire',12,68)],'¿Qué cambia especialmente la entrada?','Ataque de aire','La distancia entre notas','vwinds');
workshop(88,'V-Andes Strings','En el charango, abre ligeramente la afinación entre cuerdas y amortigua la cola para separar las pulsaciones.',[pct('detune','Desafinación',2,63),pct('damping','Amortiguación',8,65)],'¿Qué acorta la resonancia?','Amortiguación','Desafinación','vstrings');
workshop(89,'V-Cumbia Keys','Recorta agudos del M1 y deja una cola breve entre contratiempos. Compara la claridad antes del siguiente ataque.',[freq(8600,1900),ms('release','Liberación',680,125)],'¿Qué evita que se encimen las colas?','Acortar la liberación','Subir el corte','vkeys');
workshop(90,'V-Latin Bass','Escucha el ataque del dedo y el espacio que deja el Bass entre golpes. Ajusta primero la duración y luego el timbre.',[ms('decay','Caída',800,310),k('tone','Tono',900,3700,400,6000,' Hz')],'¿Qué libera espacio entre golpes?','Una caída más corta','Un tono más brillante','vbass');
workshop(91,'V-Percussion Engine','Diferencia el golpe del parche y la sala. Afina el conjunto y abre el ambiente sin perder los acentos.',[semis('tune','Afinación',0,3),pct('room','Sala',0,48)],'¿Qué cambia la altura del parche?','Afinación','Sala','vperc');
workshop(92,'Drum Rack','Equilibra bombo, caja y charles. Conserva el bombo como referencia y acentúa la caja en dos y cuatro.',[dyn('snare','Snare',48,113),dyn('hat','Charles',115,64)],'¿Qué ajustamos por golpe?','La velocidad MIDI','El tempo maestro','drum');
workshop(93,'Articulaciones y expresión MIDI','En las cuerdas cambia de sostenido a pizzicato y acentúa solo la primera nota. La velocidad afecta al ataque y la articulación al modo de tocar.',[k('pluck','Pizzicato · 1 activo',0,1,0,1,''),dyn('accent','Acento',62,118)],'¿Qué significa pizzicato?','Pulsar la cuerda','Deslizar el arco','vorchestra');
workshop(94,'Humanización e interpretación realista','Mantén la primera pulsación fija. Retrasa algunas entradas interiores y reduce su intensidad de forma repetible.',[ms('lag','Retraso máximo',0,24,0,50),pct('variation','Contraste',0,32)],'¿Qué conserva el pulso?','Mantener referencias fijas','Mover todas las entradas igual','vpiano');
const ensemble=()=>[level('bass','Bass',-22,-6),level('piano','Piano',0,-9),level('kit','Drums',-19,-5)];
workshop(95,'Proyecto instrumental completo','Construye un compás con batería, Bass y acordes de piano. Identifica cada entrada y equilibra las tres pistas. Exporta B y escucha si se conserva el pulso.',ensemble(),'¿Qué controla el balance?','Los niveles relativos','La frecuencia de muestreo');
const depth=()=>pct('depth','Profundidad',14,85);
const speed=()=>count('cycles','Ciclos por compás',1,4);
workshop(96,'Automation Clips','Repite una rampa enlazada en un compás. Ajusta el pico compartido y escucha cómo cambia cada repetición.',[speed(),pct('peak','Pico común',38,95)],'¿Qué comparte una copia vinculada?','La curva de origen','El sonido del instrumento');
workshop(97,'Bézier y edición multipunto','Modifica las dos tangentes normalizadas de la subida y la bajada. Observa dónde se concentra el cambio sin mover los extremos.',[pct('a','Control 1',10,85),pct('b','Control 2',85,30)],'¿Qué permanece fijo?','Los extremos','La pendiente inicial');
workshop(98,'Touch, Latch, Write y Preview','Simula un gesto desde el segundo pulso. 1 Touch vuelve a la curva al soltar, 2 Latch mantiene el último valor, 3 Write escribe desde el inicio, 4 Preview permite oír sin guardar en la pista.',[count('mode','Modo 1–4',1,2,4),pct('value','Último valor',34,89)],'¿Qué modo sostiene el valor al soltar?','Latch','Touch');
workshop(99,'LFO universal','Abre y cierra el filtro con una onda sinusoidal. A 120 BPM, cuatro ciclos por compás equivalen a una vuelta por negra.',[speed(),depth()],'¿Qué cambia la velocidad?','Ciclos por compás','Profundidad');
workshop(100,'Shaper','Desplaza el máximo de la envolvente cíclica. Distingue un ataque temprano con caída larga de una subida lenta.',[pct('peak','Posición del pico',75,15),depth()],'¿Qué produce un pico temprano?','Ataque más corto','Más pasos MIDI');
workshop(101,'Envelope Follower','Usa la amplitud de un bombo como señal de control invertida del filtro. Ajusta cuánto tarda en reabrirse después del golpe.',[ms('release','Retorno',45,265,10,500),depth()],'¿Qué dispara el movimiento?','La amplitud del bombo','La nota del Bass');
workshop(102,'Envelope MIDI','Dispara la envolvente en cada nota. Compara el tiempo de apertura con el cierre al soltar la tecla.',[ms('attack','Ataque',8,155,0,300),ms('release','Liberación',40,340)],'¿Cuándo comienza la liberación?','Al soltar la nota','Al pulsar la nota');
workshop(103,'Expression Control','Usa la velocidad MIDI para cambiar el brillo de notas alternas. Conserva fija la intensidad del oscilador para aislar el efecto.',[dyn('accent','Velocidad fuerte',64,121),depth()],'¿Qué controla aquí la velocidad?','El filtro','La duración');
workshop(104,'Key Tracker','Mapea un intervalo de teclas al corte. Eleva la nota superior de la secuencia de control y compara la apertura con la nota grave.',[dyn('top','Nota superior',52,76),depth()],'¿Qué sigue el filtro?','La altura MIDI','La velocidad MIDI');
workshop(105,'Step Sequencer','Escribe un patrón de cuatro pasos repetido. Reduce el segundo y aumenta el cuarto para invertir el acento.',[pct('second','Paso 2',90,15),pct('fourth','Paso 4',25,96)],'¿Cómo se repite el patrón?','En el mismo orden','Con otro orden al azar');
workshop(106,'Random Modulator','Fija la semilla para repetir el experimento. Aumenta el suavizado hasta que los saltos se conviertan en transiciones.',[pct('smooth','Suavizado',0,90),depth()],'¿Qué permite repetir el azar?','La misma semilla','Otro compás');
workshop(107,'Modulation Mixer','Combina un LFO y una macro. Cambia la media por multiplicación y usa la macro para escalar la señal.',[count('op','1 media · 2 producto',1,2,2),pct('amount','Macro',80,42)],'¿Qué operación da cero si una entrada vale cero?','Multiplicación','Media');
workshop(108,'Macros y variaciones','Alterna dos escenas de una macro enlazada al filtro. Guarda una escena oscura y otra abierta en los ajustes de la práctica.',[pct('one','Variación A',80,22),pct('two','Variación B',40,94)],'¿Qué recupera una variación?','Valores de macros','Una grabación');
workshop(109,'Modulation Matrix','Envía un LFO a dos destinos. Ajusta la amplitud y la apertura en sentidos opuestos. Observa ambas rutas.',[depth(),pct('inverse','Inversión de nivel',5,74)],'¿Cuántas fuentes usamos?','Una con dos destinos','Dos independientes');
workshop(110,'Proyecto de modulación avanzada','Multiplica una curva rítmica por un LFO y controla el nivel con una ruta inversa. Ajusta la velocidad y exporta la frase modulada.',[speed(),depth(),pct('inverse','Nivel inverso',0,60)],'¿Qué crea un ciclo combinado?','La interacción de las fuentes','Subir el volumen final');
const toggle=(key,label,start=0,end=1)=>k(key,label,start,end,0,1,'');
const transpose=()=>semis('shift','Transposición',0,5);
const swing=()=>ms('swing','Retraso de contratiempos',0,42,0,80);
const drive=()=>k('drive','Saturación',1,5,1,10,'×');
const order=()=>toggle('swap','Intercambiar cortes');
workshop(111,'Arrangement y Session View','Simula el lanzamiento de dos escenas de un segundo. Cambia su orden y el nivel de la batería en la segunda mitad. En el DAW captura el lanzamiento en Arrangement.',[toggle('swap','Invertir escenas'),level('kit','Drums final',-26,-4)],'¿Qué guarda el orden temporal?','Arrangement','Un pad suelto');
workshop(112,'Piano Roll avanzado','Transporta la frase sin mover su ritmo. Ajusta la longitud de cada nota para que no invada la siguiente.',[transpose(),ms('gate','Duración',460,165,60,600)],'¿Qué operación mantiene los intervalos?','Transponer todas las notas por igual','Mover solo la primera nota');
workshop(113,'Grabación y monitorización','Simulación sin micrófono. Compara la toma directa con el retorno retrasado. Baja el retorno para evitar la doble escucha. En una sesión real usa auriculares y una sola ruta de monitorización.',[ms('delay','Retardo del retorno',120,25,5,200),level('return','Retorno',0,-32)],'¿Qué causa el eco doble?','Dos rutas con distinta latencia','La resolución del WAV');
workshop(114,'Groove Pool','Aplica una plantilla de swing a corcheas de piano. Conserva el pulso fuerte y suaviza las notas que caen entre pulsos.',[swing(),dyn('weak','Nota débil',98,60)],'¿Qué se desplaza?','Las corcheas a contratiempo','Todos los pulsos por igual');
workshop(115,'Instrument Rack y MIDI Effect Rack','Reproduce el flujo de arpegiador a dos cadenas. Escalona las notas del acorde antes de mezclar el piano con el charango.',[ms('arp','Separación de notas',0,95,0,145),level('layer','Charango',-34,-5)],'¿Qué etapa ordena las notas?','Efecto MIDI','Fader de audio');
workshop(116,'V-Sampler avanzado','Sobre una muestra de piano practica el mapeo desde la raíz y el ataque de amplitud. En V-Sampler asigna la raíz MIDI 60 antes de tocar otras teclas.',[transpose(),ms('attack','Ataque',2,90,1,150)],'¿Qué evita una transposición involuntaria?','Ajustar la raíz de la zona','Cambiar el panorama','vsampler');
workshop(117,'Editor de samples','Selecciona otra entrada de la frase y suaviza los bordes sin sobrescribir el audio de origen. Compara el primer ataque.',[k('start','Inicio',0,25,0,60,'%'),ms('fade','Fundidos',2,80,1,100)],'¿Qué reduce el clic del corte?','Un fundido breve','Amplificar el corte');
workshop(118,'Warp y Time Stretching','Estira la duración con el motor de fase y después cambia el tono de manera independiente. Compara el final de ambas versiones.',[k('ratio','Duración',100,125,75,150,'%'),transpose()],'¿Qué conserva el tono durante el estiramiento?','Separar duración y afinación','Acelerar la lectura sin corregir');
workshop(119,'Separación de stems','Separa una mezcla en armónicos, ataques y ruido con el método espectral local. Reduce el fondo tonal para destacar golpes. No equivale a aislar cantantes con Demucs.',[level('tonal','Armónicos',0,-21),level('attack','Ataques',0,-5)],'¿Qué compruebas al sumar las tres capas a 0 dB?','La reconstrucción de la mezcla','Que cada capa sea un instrumento puro');
workshop(120,'Audio a MIDI','Detecta la altura de cuatro notas monofónicas de piano en ventanas de medio segundo. Transporta las notas detectadas y recorta su duración. Revisa las octavas de oído.',[transpose(),ms('gate','Duración MIDI',410,142,60,470)],'¿Qué conviene revisar en la transcripción?','Errores de octava','La marca del micrófono');
workshop(121,'Slicing y Drum Rack','Divide un compás en cuatro cortes y dispara los fragmentos como pads. Intercambia los dos centrales y acorta las colas.',[order(),ms('gate','Longitud de pad',490,205,90,500)],'¿Qué permite reordenar los golpes?','Asignar los cortes a pads','Aumentar la cola');
workshop(122,'Resampling interno','Imprime piano con saturación en un búfer nuevo. Reproduce la impresión transportada y compara el ataque con la primera generación.',[drive(),transpose()],'¿Qué queda impreso en el audio?','La saturación anterior a la captura','Los ajustes futuros');
workshop(123,'Freeze, Flatten y Bounce','Prueba una impresión temporal con filtro y una cola ajustable. Freeze permite regresar a las notas. Antes de Flatten conserva una copia editable. Bounce genera audio del rango elegido.',[freq(8900,1400),ms('tail','Cola',0,540,0,900)],'¿Qué opción conserva la posibilidad de descongelar?','Freeze','Flatten');
workshop(124,'Transiciones y reconstrucción de arreglos','Prepara la entrada del ritmo con una subida de piano invertido. Controla cuánto anticipa el cambio y el nivel de la transición.',[ms('lead','Anticipación',130,650,100,900),level('rise','Subida',-27,-3)],'¿Dónde termina la subida?','En la entrada de la sección','Al azar');
workshop(125,'Proyecto final de remix','Reordena un compás, imprime la textura y redistribuye las entradas débiles. Conserva el primer pulso. Exporta B para comparar el remix fuera del taller.',[order(),swing(),drive(),level('kit','Drums',-20,-4)],'¿Qué mantiene reconocible el pulso?','Dejar estable el inicio del compás','Desplazar todos los ataques');
const hz=(a,b)=>k('hz','Frecuencia',a,b,100,3900,' Hz');
const wet=(key,label)=>pct(key,label,5,85);
workshop(126,'Acústica y psicoacústica','Escucha la reflexión de una vocal. Un retardo corto colorea el timbre. Al separarlo, identifica el eco y compara su nivel.',[ms('time','Reflexión',9,145,1,280),level('echo','Reflejo',-24,-6)],'¿Qué da una pista de distancia?','El tiempo de llegada del reflejo','La profundidad de bits');
workshop(127,'Frecuencia, decibelios y amplitud','El primer tono es la referencia de 440 Hz. Duplica la frecuencia del segundo y baja 6 dB para aproximarte a la mitad de su amplitud. La comparación conserva esa relación interna.',[hz(330,880),level('db','Segundo tono',0,-6)],'¿Qué intervalo produce el doble de frecuencia?','Una octava','Una quinta');
workshop(128,'Sample Rate, Bit Depth y Nyquist','Simula un convertidor sin filtro previo. La frecuencia de 3,1 kHz supera Nyquist al bajar a 5 kHz. Reduce los bits para escuchar el error de cuantización. El WAV mantiene 44,1 kHz.',[k('rate','Muestreo simulado',16,5,4,22,' kHz'),k('bits','Resolución simulada',16,4,3,16,' bits')],'¿Dónde está Nyquist con 5 kHz?','2,5 kHz','5 kHz');
workshop(129,'FFT y espectrogramas','Mueve la frecuencia final del barrido y el nivel del segundo armónico. Lee de izquierda a derecha el tiempo y de abajo arriba la frecuencia. Cada columna usa 1024 muestras.',[hz(560,2450),level('over','Armónico',-34,-6)],'¿Qué indica una línea ascendente?','Aumento de frecuencia','Disminución de tiempo');
workshop(130,'Fase y cancelación','Suma dos copias de un tono con un armónico. Invierte la polaridad de la segunda y dale un pequeño retardo. Compara la pérdida del fundamental con la del armónico.',[toggle('invert','Invertir polaridad'),k('lag','Desfase temporal',0,7,0,48,' muestras')],'¿Qué anula una copia idéntica y alineada?','Invertir su polaridad a igual nivel','Retrasarla un compás');
workshop(131,'Distorsión y aliasing','Satura un tono cercano a 3 kHz. Escucha productos plegados y compara WaveShaper con sobremuestreo 1×, 2× y 4×.',[drive(),count('os','1 directo · 2 doble · 3 cuádruple',1,3,3)],'¿Qué reduce el plegado?','Sobremuestrear y filtrar','Elevar la ganancia');
workshop(132,'DSP y filtros digitales','Usa un paso bajo en una vocal. Reduce el corte y sube Q para identificar la resonancia cerca del corte.',[freq(9000,1250),k('q','Resonancia Q',1,8,1,16,'')],'¿Qué destaca una Q alta?','La zona de corte','Todos los graves por igual');
workshop(133,'Latencia y compensación PDC','Simula dos ramas de una batería. Cambia la latencia de la rama lenta. Retarda la rápida hasta reunir los golpes. Escucha cómo desaparece el doble ataque.',[ms('pdc','Compensar',0,35,0,60),ms('slow','Latencia de la rama',58,35,10,90)],'¿Qué rama debe esperar?','La más rápida','La más lenta');
workshop(134,'Optimización de CPU y memoria','Genera voces en paralelo y cambia la duración. Repite B y consulta el tiempo de render y el tamaño del búfer estéreo. La duración de render depende del equipo y no mide la CPU en vivo.',[count('voices','Voces',1,6),count('seconds','Duración en segundos',1,3,4)],'¿Qué ocupa el doble de PCM a igual formato?','Duplicar la duración','Duplicar el volumen');
workshop(135,'V-Tune','Escucha una vocal sintética de 150 Hz. Corrige hacia la escala cromática y contrasta una entrada lenta con una rápida.',[pct('strength','Corrección',15,98),ms('speed','Velocidad',140,8,1,180)],'¿Qué cambia el tiempo de aproximación?','Velocidad','Panorama','tune');
workshop(136,'V-Harmony y V-Doubler','Distingue la voz a otra altura de una copia que ensancha la toma. Activa primero la armonía y después el doble.',[wet('harmony','Armonía'),wet('doubler','Doble')],'¿Qué añade otra nota?','Harmony','Doubler','harmony');
workshop(137,'V-Vocal Align','La toma llega tarde respecto a la guía. Varía el desfase de entrada y la fuerza de corrección y escucha la consonante de cada entrada.',[ms('lag','Retraso inicial',74,38,10,90),pct('strength','Alineación',5,85)],'¿Qué marca la posición deseada?','La pista guía','La salida del máster','vocalalign');
workshop(138,'V-Denoise y V-DeReverb','En la toma sintética con fondo y reflexiones, distingue el ruido constante de la cola que sigue a la frase. Reduce ambos por separado.',[wet('noise','Denoise'),wet('room','DeReverb')],'¿Qué etapa trata la cola de sala?','DeReverb','Denoise','denoise');
workshop(139,'V-Vocal Clean, De-Esser y V-Rider','Atenúa los impulsos, controla la fricación aguda y escucha el final de frase al nivelar la voz. Compara con el inicio sin procesar.',[wet('clean','Limpieza'),pct('amount','Sibilancia',5,92),wet('rider','Nivelador')],'¿Qué etapa controla las eses?','De-Esser','Rider','vocalclean');
workshop(140,'Proyecto de producción vocal · V-Vocal Strip','Combina afinación, compresión y doble. Compara a igual sonoridad y busca claridad de las consonantes. Descarga el WAV de B para terminar.',[wet('tune','Afinación'),wet('comp','Compresión'),pct('double','Doble',0,37)],'¿Cómo evitas preferir la versión más fuerte?','Igualando sonoridad','Sumando ambas versiones','vocalstrip');
async function science(n,v){
 const c=labContext(v.seconds||2),b=example(),tau=Math.PI*2;
 function tone(fn){
  return stereo(Float32Array.from({length:2*sr},(_,i)=>.24*fn(i/sr,i)*Math.min(1,i/450,(2*sr-1-i)/450)))
 }
 switch(n){
  case 126:sample(c,b);sample(c,b,v.time/1000,0,b.duration,1,v.echo);break;
  case 127:return tone(t=>Math.sin(tau*(t<1?440:v.hz)*t)*(t<1?1:10**(v.db/20))*Math.min(1,Math.abs(1-t)*100));
  case 128:{
   const fs=v.rate*1000,q=2**(v.bits-1)-1;
   return tone(t=>Math.round(q*Math.sin(tau*3100*Math.floor(t*fs)/fs))/q)
  }
  case 129:return tone(t=>{const phase=tau*(220*t+(v.hz-220)*t*t/4);return Math.sin(phase)+10**(v.over/20)*Math.sin(phase*2)});
  case 130:{
   const f=t=>Math.sin(tau*440*t)+.5*Math.sin(tau*880*t);
   return tone(t=>f(t)+(v.invert?-.96:.96)*f(t-v.lag/sr))
  }
  case 131:{
   const osc=c.createOscillator(),sat=c.createWaveShaper();
   osc.frequency.value=2970;sat.oversample=['none','2x','4x'][v.os-1];
   sat.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*v.drive));
   osc.connect(sat).connect(bus(c,-12));osc.start();osc.stop(1.9);break
  }
  case 132:{
   const f=c.createBiquadFilter(),src=c.createBufferSource();src.buffer=b;
   f.frequency.value=v.cutoff;f.Q.value=v.q;src.connect(f).connect(c.destination);src.start();break
  }
  case 133:{
   const sub=labContext(2);kit(sub);const drums=await sub.startRendering();
   sample(c,drums,v.pdc/1000);sample(c,drums,v.slow/1000,0,2,1,-2);break
  }
  case 134:{
   const play=voice(c,'vpiano');
   for(let i=0;i<v.voices;i++)play(48+i*3,90,0,v.seconds-.15);
   break
  }
  default:{
   const fx=vdAcademyTools.practiceEffects;
   if(n===135)return fx(b,[['tune',{strength:v.strength,speed:v.speed}]]);
   if(n===136)return fx(b,[['harmony',{mix:v.harmony}],['doubler',{mix:v.doubler}]]);
   if(n===137){
    const ref=tone(t=>b.getChannelData(0)[Math.floor(t%.5*sr)]*Math.min(1,(.5-t%.5)*80));
    sample(c,ref,v.lag/1000);
    return fx(await c.startRendering(),[['vocalalign',{rangeMs:100,confidence:20,strength:v.strength}]],ref)
   }
   if(n===138){
    sample(c,b);
    for(let i=1;i<12;i++)sample(c,b,i*.05,0,b.duration,1,-6-i*2);
    const wet=await c.startRendering();let seed=42;
    for(const ch of pcm(wet))for(let i=0;i<ch.length;i++)ch[i]+=.012*((seed=Math.imul(16807,seed)|0)/2147483648);
    return fx(wet,[['denoise',{threshold:-30,mix:v.noise}],['dereverb',{mix:v.room}]])
   }
   if(n===139){
    for(const ch of pcm(b))for(let i=450;i<ch.length;i+=9000)ch[i]=.93;
    return fx(b,[['vocalclean',{mix:v.clean}],['deesser',{threshold:-45,amount:v.amount}],['rider',{targetDb:-12,mix:v.rider}]])
   }
   return fx(b,[['vocalstrip',{tune_on:true,tune_mix:v.tune,comp_on:true,comp_mix:v.comp,doubler_on:true,doubler_mix:v.double}]])
  }
 }
 return c.startRendering()
}
const labNotes=[60,64,67,62];
const labContext=(seconds=2.6)=>new OfflineAudioContext(2,Math.round(sr*seconds),sr);
function bus(c,db=0){
 const g=c.createGain();g.gain.value=10**(db/20);g.connect(c.destination);return g
}
function voice(c,id,v={},out=c.destination){return vdAcademyTools.practiceVoice(c,id,v,out)}
function kit(c,v={},start=0,beats=4){
 const hit=voice(c,'drum',{},bus(c,v.kit??-6));
 for(let i=0;i<beats;i++){
  const at=start+i*.5;
  hit(i%2?38:36,i%2?v.snare??102:110,at,.28);
  hit(42,v.hat??70,at+.25,.11)
 }
}
function chord(c,v,at=0,beats=4){
 const play=voice(c,'vpiano',{},bus(c,v.piano));
 for(let i=0;i<beats;i++)[60,64,67].forEach((p,j)=>play(p,78,at+i*.5+j*(v.arp||0)/1000,.18))
}
function instruments(c,u,v){
 if(u.n===92)return kit(c,v);
 if(u.n===95){
  kit(c,v);chord(c,v);
  const bass=voice(c,'vbass',{},bus(c,v.bass));
  [36,36,43,38].forEach((p,i)=>bass(p,104,i*.5,.31));return
 }
 const play=voice(c,u.device,u.n>=93?{}:v);
 const notes=u.n===91?[36,38,40,43]:u.n===90?[36,40,43,38]:u.n===87?[67,69,72,71]:labNotes;
 notes.forEach((p,i)=>{
  const weak=i%2;
  play(p,i===0?v.accent??108:Math.round((weak?86:104)*(1-weak*(v.variation||0)/100)),i*.42+weak*(v.lag||0)/1000,i===3?.94:.32,v.pluck?'pizzicato':'')
 })
}
function modulation(n,v,detector){
 const route={field:'vol',lo:0,hi:1},targets=[route],depth=(v.depth??100)/100;
 const lfo={sid:'osc',shape:'sine',rate:'Hz',hz:(v.cycles||4)/2,depth,targets};
 const curve=b=>VigilioMod.valueAtSortedAuto(b.points,b.time,.2);
 if(n===96){
  const points=[{bar:0,v:.1},{bar:1,v:v.peak/100}];
  return t=>curve({points,time:t*v.cycles%1})
 }
 if(n===97){
  const points=[.1,.95,.1].map((y,i)=>({bar:i/2,v:y,shape:'bezier',c1:v.a/100,c2:v.b/100}));
  return t=>curve({points,time:t})
 }
 if(n===98)return t=>v.mode===3&&t<.25?.4:t<.25||v.mode===1&&t>.625?.15:.4+(v.value/100-.4)*Math.min(1,(t-.25)/.375);
 if(n===101){
  const env=new Float32Array(512),pcm=detector.getChannelData(0);
  let peak=0;
  for(let i=0;i<env.length;i++){
   for(let j=Math.floor(i*pcm.length/512);j<Math.floor((i+1)*pcm.length/512);j++)peak=Math.max(peak,Math.abs(pcm[j]));
   env[i]=peak;peak*=Math.exp(-2000/512/v.release)
  }
  const norm=Math.max(.001,...env);return t=>1-depth*env[Math.floor(t*511)]/norm
 }
 const shaper={kind:'shaper',sid:'shape',points:[[0,0],[(v.peak??25)/100,1],[1,0]],rate:'1/4',targets,depth};
 const mixer={kind:'mixer',inputs:[{ref:'osc'},{ref:'shape'}],op:v.op===1?'average':'multiply',targets};
 const macro={kind:'macro',id:'color',sid:'shape',value:v.amount/100};
 const inverse={field:'pan',lo:1,hi:1-v.inverse/100};
 const mods={
  99:[lfo],100:[shaper],
  102:[{kind:'envelope',attack:v.attack,release:v.release,targets}],
  103:[{kind:'expression',input:'velocity',depth,targets}],
  104:[{kind:'key',low:36,high:84,depth,targets}],
  105:[{kind:'steps',count:4,rate:'1/8',values:[.52,v.second/100,.35,v.fourth/100],targets}],
  106:[{kind:'random',rate:'1/8',smooth:v.smooth/100,seed:581,depth,targets}],
  107:[{...lfo,targets:[]},macro,mixer],
  109:[{...lfo,targets:[route,inverse]}],
  110:[{...lfo,targets:[inverse]},{...shaper,targets:[]},mixer]
 };
 function bind(modulators){
  const track={kind:'midi',id:'lesson',modulators};
  const notes=[48,v.top||60,48,v.top||60].map((p,i)=>({p,v:i%2?v.accent||113:38,s:i*4,d:n===102?2:4}));
  const clock=VigilioMod.compile(track,{bpm:120,tsNum:4,tsDen:4,tracks:[track],clips:[{track:0,kind:'midi',start:0,len:1,notes}]});
  const tone=clock.bind('vol',.25),gain=clock.bind('pan',1);
  return t=>[tone(t),gain?gain(t):1]
 }
 if(n===108){
  const scenes=[v.one,v.two].map(y=>bind([{...macro,value:y/100,targets}]));
  return t=>scenes[Math.floor(t*4)%2](t)
 }
 return bind(mods[n])
}
async function movementAudio(n,v){
 const c=labContext(2),osc=c.createOscillator(),filter=c.createBiquadFilter(),amp=c.createGain();
 osc.type='sawtooth';osc.frequency.value=110;
 osc.connect(filter).connect(amp).connect(c.destination);
 let detector;
 if(n===101){
  const sc=labContext(2),play=voice(sc,'drum');
  for(let i=0;i<4;i++)play(36,110,i*.5,.22);
  detector=await sc.startRendering();
  sample(c,detector,0,0,2,1,-7)
 }
 const at=modulation(n,v,detector),hz=new Float32Array(512),gain=new Float32Array(512);
 for(let i=0;i<512;i++){
  const val=at(i/512),[cut,g]=Array.isArray(val)?val:[val,1];
  hz[i]=160*32**cut;gain[i]=.26*g*Math.min(1,i/2,(511-i)/3)
 }
 filter.frequency.setValueCurveAtTime(hz,0,2);
 amp.gain.setValueCurveAtTime(gain,0,2);
 osc.start();return {buffer:await c.startRendering(),trace:hz,levels:gain}
}
function sample(c,b,at=0,offset=0,len=b.duration,rate=1,db=0){
 const src=c.createBufferSource(),g=c.createGain(),end=at+Math.min(len,(b.duration-offset)/rate);
 src.buffer=b;src.playbackRate.value=rate;src.connect(g).connect(c.destination);
 const level=10**(db/20);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+.003);
 g.gain.setValueAtTime(level,end-.009);g.gain.linearRampToValueAtTime(0,end);
 src.start(at,offset);src.stop(end)
}
function printDrive(b,drive){
 return stereo(...pcm(b).map(ch=>ch.map(x=>Math.tanh(x*drive*4))))
}
function pitchNotes(b){
 const x=b.getChannelData(0);
 return labNotes.map((_,i)=>{
  const start=Math.floor((.5*i+.05)*sr);
  let best=-1,note;
  for(let p=48;p<=79;p++){
   const phase=2*Math.PI*440*2**((p-69)/12)/sr;
   let a=0,d=0;
   for(let j=0;j<8192;j++){const y=x[start+j]*Math.sin(Math.PI*j/8192)**2;a+=y*Math.cos(j*phase);d+=y*Math.sin(j*phase)}
   if(a*a+d*d>best){best=a*a+d*d;note=p}
  }
  return note
 })
}
async function productionAudio(n,v,signal){
 const c=labContext(n===123?3:2.5);
 function phrase(ctx,notes=labNotes,start=0,opts={}){
  const play=voice(ctx,'vpiano',{},opts.out);
  notes.forEach((p,i)=>play(p+(opts.shift||0),i%2?opts.weak||98:98,start+i*(opts.step||.5)+(i%2?opts.swing||0:0)/1000,(opts.gate||340)/1000))
 }
 if(n===111){phrase(c,v.swap?[67,62,60,64]:labNotes);kit(c,v,1,2)}
 else if(n===112)phrase(c,labNotes,0,v);
 else if(n===114)phrase(c,labNotes.concat(labNotes),0,{...v,step:.25,gate:150});
 else if(n===115){
  chord(c,v);
  const play=voice(c,'vstrings',{},bus(c,v.layer));
  for(let i=0;i<4;i++)[60,64,67].forEach((p,j)=>play(p,85,i*.5+j*v.arp/1000,.17))
 }else{
  const src=labContext(n===123?3:2);
  if(n===118){
   // Exact input for phase comparisons, independent of piano voice summation order.
   const frame=Float32Array.from({length:2*sr},(_,i)=>{
    const t=i/sr,pos=t%.5,f=440*2**((labNotes[Math.floor(t*2)]-69)/12);
    return Math.sin(2*Math.PI*f*pos)*.25*Math.min(1,pos*500)*Math.exp(-6*pos)
   });
   sample(src,stereo(frame))
  }else if(n===116)voice(src,'vpiano')(60,103,0,1.5);
  else if(n===123){
   const f=src.createBiquadFilter();f.frequency.value=v.cutoff;f.connect(src.destination);
   phrase(src,labNotes,0,{out:f,gate:600})
  }else phrase(src);
  if([119,121,125].includes(n))kit(src);
  const b=await src.startRendering();signal.throwIfAborted();
  switch(n){
   case 113:sample(c,b);sample(c,b,v.delay/1000,0,2,1,v.return);break;
   case 116:{
    const assetId=vdAcademyTools.practiceSample(c,b);
    const play=voice(c,'vsampler',{attack:v.attack,zones:[{assetId,rootMidi:60,loKey:0,hiKey:127,velLo:1,velHi:127}]});
    labNotes.forEach((p,i)=>play(p+v.shift,95,i*.5,.34));break
   }
   case 117:return crop(b,v.start,100,v.fade);
   case 118:return stereo(...await vdAcademyTools.vocalTransform(pcm(b),sr,{ratio:v.ratio/100,p1:v.shift,p2:v.shift},signal));
   case 119:{
    const parts=await vdAcademyTools.practiceSplit(pcm(b),sr,signal);
    parts.forEach((p,i)=>sample(c,stereo(...p.channels),0,0,2,1,[v.tonal,0,v.attack][i]));break
   }
   case 120:phrase(c,pitchNotes(b),0,v);break;
   case 121:case 125:{
    const print=n===125?printDrive(b,v.drive):b;
    (v.swap?[0,2,1,3]:[0,1,2,3]).forEach((j,i)=>sample(c,print,.5*i+(i%2?v.swing||0:0)/1000,.5*j,(v.gate||490)/1000));
    if(n===125)kit(c,v);break
   }
   case 122:sample(c,printDrive(b,v.drive),0,0,2.5,2**(v.shift/12));break;
   case 123:sample(c,b,0,0,2+v.tail/1000);break;
   case 124:sample(c,stereo(...pcm(b).map(x=>x.slice().reverse())),1-v.lead/1000,2-v.lead/1000,v.lead/1000,1,v.rise);kit(c,{},1,2);break;
   default:throw Error('Falta la práctica de audio')
  }
 }
 return c.startRendering()
}
async function studioRender(u,v,signal){
 if(u.n>=126)return science(u.n,v);
 if(u.n>=111)return productionAudio(u.n,v,signal);
 if(u.n>=96)return movementAudio(u.n,v);
 const c=labContext();instruments(c,u,v);return c.startRendering()
}
return studioRender
})();
async function render(u,v,clip,signal=new AbortController().signal){
 const t=performance.now();
 if(u.studio){
  const audio=await studioRender(u,v,signal);
  return audio.trace?{...measured(audio.buffer,t),trace:audio.trace,levels:audio.levels}:measured(audio,t)
 }
 if(u.course)return engineeringRender(u,v,clip,signal);
 let buffer;
 if(u.vocal)buffer=await vocalAudio(u.vocal,v,clip||example(),signal);
 else{
  const {st,media,pattern}=synthState(u,v);
  buffer=await vdAcademyTools.soundRender(st,pattern,120,1,media)
 }
 return measured(buffer,t)
}
function measured(buffer,t=performance.now()){
 if(buffer.length<.45*buffer.sampleRate){
  const padded=new AudioBuffer({length:Math.ceil(.45*buffer.sampleRate),sampleRate:buffer.sampleRate,numberOfChannels:2});
  pcm(buffer).forEach((x,i)=>padded.copyToChannel(x,i));
  return {...measured(padded,t),buffer}
 }
 const ms=Math.round(performance.now()-t);
 const {lufsI,truePeakDb}=window.__vdAnalyzePcm([buffer.getChannelData(0),buffer.getChannelData(1)],buffer.sampleRate);
 if(!Number.isFinite(lufsI)||!Number.isFinite(truePeakDb)||lufsI< -65)throw Error('Señal insuficiente para comparar');
 return {buffer,lufsI,truePeakDb,ms}
}
function match(pair){
 const target=Math.min(-18,...pair.map(x=>x.lufsI-2-x.truePeakDb));
 return pair.map(x=>({...x,target,gain:10**((target-x.lufsI)/20)}))
}

const courses=['01','02','03','03.5','04','05','06','07','08','09','10'];
const tags={
 synth:'sintesis|oscilador|synth|sintetizador',drum:'drum|bateria|ritmo|kick',audio:'audio|graba',vguitar:'guitarra|rasgueo',vguitarpro:'guitarra|ampli',vpiano:'piano|teclas',vorchestra:'cuerdas|violin|orquesta',vwoodwinds:'viento|flauta|saxo',vbrass:'metales|trompeta|viento',vwinds:'viento|andino|quena',vstrings:'cuerdas|charango|andino',vkeys:'teclas|cumbia|acorde',vbass:'bass|bajo',vperc:'percusion|ritmo',vsampler:'sampl|cortes',
 vocalstrip:'voz|vocal',eq8:'eq|ecualiza',comp:'compres|dinamica',gate:'puerta|ruido|dinamica',deesser:'eses|sibil|voz',sat:'satur|distors',trans:'ataque|transitori',convolver:'reverb|espacio',trackfx:'delay|espacio',mb:'banda|satur',shaper:'curva|forma|satur',tune:'afina|voz',harmony:'armonia|coro',doubler:'doble|estereo',vocalalign:'sincroni|voz',denoise:'ruido|limpieza',dereverb:'reverb|voz',vocalclean:'limpieza|voz',vocoder:'vocal|vocoder',bassharm:'bass|bajo|armonic',tape:'cinta|satur',resonance:'resonancia|espectr',rider:'nivel|voz',combfb:'feedback|filtro',colour:'resonancia|filtro',util:'nivel|mono|ganancia',amp:'ampli|guitarra',phasealign:'fase',dyneq:'eq|dinamica',transient:'ataque|transitori',multidyn:'banda|dinamica',gluebus:'bus|compres',midifx:'midi|arpeg',rack:'paralel|rack|bus',msrack:'estereo|mid.side'
};
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const entries=catalog.map(([c,i,title])=>({c,i,title,search:norm(title)}));
function indexFor(id){
 if(studios[id])return units.filter(u=>u.studio===id).map(u=>({title:u.title,search:norm(u.title+' '+u.tip),practice:u}));
 if(engineering[id])return entries.filter(e=>e.c===engineering[id]/10);
 const related=new RegExp(tags[id]||'mezcla');
 return entries.filter(e=>id==='all'||(id==='synth'&&e.c===3)||related.test(e.search))
}
const html=`<style>
*{box-sizing:border-box} [hidden]{display:none!important}
dialog{--line:color-mix(in srgb,currentColor 19%,transparent);--a:var(--vd-hl,#54cef8);--tint:color-mix(in srgb,var(--a) 12%,transparent);width:min(960px,96vw);max-width:96vw;max-height:94dvh;padding:0;border:1px solid var(--line);border-radius:16px;background:var(--vd-panel,#151922);color:var(--vd-text,#eee);font:14px/1.5 system-ui;box-shadow:0 18px 64px #0007;overscroll-behavior:contain}
dialog::backdrop{background:#030610a8}
header,footer,.bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{padding:10px 16px;border-bottom:1px solid var(--line);background:inherit;position:sticky;top:0;z-index:2}
header strong{margin-right:auto}h2{margin:4px 0;font-size:clamp(18px,3vw,25px);line-height:1.25}
main{display:grid;grid-template-columns: minmax(205px,30%) minmax(0,1fr)}
section,aside{padding:16px;min-width:0}aside{border-right:1px solid var(--line)}
button,select,input{min-height:38px;max-width:100%;font:inherit;line-height:1.25;color:inherit;background:transparent;border:1px solid var(--line);border-radius:8px;padding:6px 10px}
button,select,summary{cursor:pointer}button{font-weight:600}
option{color:var(--vd-text,#eee);background:var(--vd-panel,#151922)}
select,input{width:100%;margin:5px 0 10px}
button:hover,button[aria-pressed=true],.active{background:var(--tint);border-color:var(--a)}
:focus-visible{outline:2px solid var(--a);outline-offset:2px}button:disabled{opacity:.6;cursor:wait}
#list{max-height:42vh;overflow:auto;scrollbar-width:thin}
#list button{width:100%;text-align:left;font-weight:500;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:9px 4px}
small,#count{font-size:12px;font-weight:600}
#controls{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(116px,100%),1fr));margin:14px 0}
div.ctrl{text-align:center;border:1px solid var(--line);border-radius:10px;padding:10px;display:grid;align-content:start;justify-items:center;gap:5px}
.ctrl strong{min-height:2.7em;display:grid;place-items:center}
.ctrl[aria-current=true]{border-color:var(--a);background:var(--tint)}
.dial{width:50px;height:50px;position:relative;touch-action:none;cursor:ns-resize;border:3px solid var(--line);border-radius:50%;background:radial-gradient(circle at 40% 25%,#fff2,#0003);transform:rotate(var(--angle))}
.dial:after{content:'';position:absolute;top:3px;left:calc(50% - 1.5px);width:3px;height:16px;background:currentColor;border-radius:3px}
input[type=range]{accent-color:var(--a);cursor:pointer;padding:0;min-height:28px;margin:0}
input[type=number]{font:600 14px monospace;width:74px;text-align:center;margin:0;padding:4px;min-height:30px}
.value{display:flex;align-items:center;justify-content:center;gap:2px}
@media(pointer:coarse){input[type=number]{min-height:42px}}
progress{accent-color:var(--a);width:110px;max-width:30vw}
#status{min-height:3em;margin:10px 0}footer{border-top:1px solid var(--line);padding-top:12px}
#guide{white-space:pre-line}p{margin:10px 0}summary{padding:8px 0}
@media(max-width:690px){main{display:flex;flex-direction:column}aside{border:0;padding-bottom:0}section{padding-top:8px}button,input,select,summary{min-height:44px}#list{max-height:25vh}header{padding:7px 12px}header strong{font-size:13px}progress{display:none}input[type=range]{min-height:38px}#controls{grid-template-columns:repeat(2,minmax(0,1fr))}.ctrl:only-child{grid-column:1/-1}div.ctrl{padding:6px}}
#recipe{white-space:pre-line;overflow-wrap:anywhere}
#trace{width:100%;height:54px;display:block;touch-action:none;cursor:crosshair}#mic,#bank[open]{padding:10px;border:1px solid var(--line);border-radius:10px;margin:10px 0}
.bounds{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#mic button,#bank button{font-size:13px;padding:6px 8px}#mic p,#status,#bankStatus{overflow-wrap:anywhere}
#keys{margin-top:8px}#keys button{flex:1}
#readings{display:grid;grid-template-columns:minmax(0,1fr) auto auto;font-variant-numeric:tabular-nums;font-size:13px;margin:8px 0}
#readings span{padding:3px 7px;border-bottom:1px solid var(--line);text-align:right}
#readings span:nth-child(3n+1){text-align:left;overflow-wrap:anywhere}
#readings span:nth-child(3n){background:var(--tint)}
#plot{width:100%;height:72px;margin:12px 0 0}#plot[hidden]{display:none}
#material,.ctrl strong{overflow-wrap:anywhere}
@media(max-width:460px){#engine .bounds{grid-template-columns:1fr}}
</style>
<dialog aria-label="Vigilio Academy">
<header><strong>Vigilio Academy</strong><progress></progress><small id="score"></small><button id="close">Cerrar</button></header>
<main><aside><label>Herramienta<select id="tool"></select></label>
<div id="paths">
<label id="groupLabel">03.5 · Ruta<select id="group"></select></label>
<label id="unitSelect">Ejercicio<select id="unit"></select></label>
<div id="labReviews"></div><details id="bank"><summary>Mi banco de presets</summary>
<label>Nombre<input id="presetName" maxlength="42"></label>
<button id="store">Guardar variación</button>
<select id="saved" aria-label="Presets guardados"></select>
<div class="bar"><button id="recall">Cargar</button><button id="remove">Quitar</button><button id="exportBank">Exportar banco</button><button id="importBank">Importar banco</button></div>
<input type="file" hidden id="bankFile" accept=".json"><p id="bankStatus" role="status"></p>
</details>
</div>
<details id="library"><summary>Biblioteca de clases</summary><input id="query" type="search" aria-label="Buscar clases" placeholder="Buscar clases…"><div id="count"></div><div id="list"></div></details>
</aside><section>
<div id="guide"></div>
<div id="project" hidden><h2>40 · Mi primer banco</h2><p>Construye tres presets de distintas familias en los talleres 31 a 39. Personaliza las perillas, nombra cada variación y guárdala en Mi banco de presets. Carga tus sonidos para comparar y exporta el banco en JSON. Al importar se añaden copias sin reemplazar tus ajustes.</p><strong id="projectStatus"></strong></div>
<div id="work">
<small id="sectionName"></small><h2 id="title"></h2>
<p id="tip"></p><figure id="studioGraph" hidden style="margin:8px 0"><canvas id="studioTrace" aria-describedby="caption" width="900" height="124" style="display:block;width:100%;height:88px;background:var(--tint);border-radius:8px"></canvas><figcaption id="caption"></figcaption></figure><button id="read"></button>
<details id="wiring"><summary>Construcción desde Init</summary><p id="recipe"></p></details>
<div id="mic">
<div class="bar"><button id="capture">Grabar voz</button><button id="browse">Abrir audio</button><button id="original">Toma inicial</button><button id="demo">Ejemplo sintético</button></div>
<input type="file" accept="audio/*" id="audioFile" hidden>
<small>Hasta 8 s · Recorte en memoria local. Exporta antes de cerrar o abrir una clase externa.</small>
<p id="take" role="status"></p>
<canvas width="1080" height="106" id="trace" aria-label="Onda y selección de la fuente"></canvas>
<div class="bounds"><label>Inicio (%)<input type="range" min="0" max="99" value="0" id="left"></label><label>Fin (%)<input type="range" min="1" max="100" value="100" id="right"></label></div>
<div class="bar"><button id="print">Usar B como nueva fuente</button><button id="cycle">Exportar ciclo WAV</button></div>
<div id="keys" class="bar" aria-label="Teclas MIDI"></div>
</div>
<div id="engine" hidden>
<div class="bar"><button id="sendMix">Pasar B a 06</button><button id="sourceFile">Abrir premáster</button><button id="resetFile">Usar ejemplo</button><input hidden type="file" id="premaster" accept="audio/*"></div>
<p id="material"></p>
<div class="bounds">
<label>Escucha<select id="monitor"><option>Estéreo</option><option>Mono</option><option>Diferencia B − A</option></select></label>
<label>Comparación<select id="levels"><option>Igualar LUFS</option><option>Conservar diferencia de nivel</option></select></label>
</div>
<small id="rule"></small>
</div>
<div id="controls"></div>
<div class="bar"><button id="before">▶ A · Inicial</button><button id="after">▶ B · Tu ajuste</button><button id="stop">Detener</button><button id="wave">WAV de B</button><button id="insert">Insertar B en pista nueva</button></div>
<div id="meter" hidden>
<canvas width="800" height="104" id="plot" aria-label="Picos de señal A arriba y B abajo"></canvas>
<div id="readings"></div>
<div class="bar"><button id="download" hidden>Descargar WAV</button><button id="report" hidden>Informe JSON</button></div>
</div><p id="metrics"></p><div role="status" id="status"></div>
<details id="ear" hidden><summary>Entrenamiento auditivo · ABX y evaluación por nivel</summary>
<p>Compara A y B con los valores objetivo. Escucha X sin pistas visuales e identifica la versión. Cada nivel reúne cinco talleres y requiere cuatro aciertos auditivos en talleres distintos y cinco prácticas aprobadas.</p>
<div class="bar"><button id="listenX">▶ Escuchar X</button><button id="chooseA">X es A</button><button id="chooseB">X es B</button></div>
<p role="status" id="feedback"></p><div id="levelsDone"></div><button id="proof">Descargar resultados</button></details>
<label><strong id="question"></strong><select id="answer"></select></label>
<footer><button id="check">Evaluar</button><button id="reset">Reiniciar ajuste</button><button id="next">Siguiente →</button></footer>
</div><small id="save"></small>
</section></main></dialog>`;
const key='vd.academy.lab.1';
function restore(){
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&typeof data==='object')return data}catch{}
 return {}
}
let active;
window.vdPractice=function open(family='synth',initialUnit,onReturn){
 if(active?.isConnected)return;
 const host=active=document.createElement('div');host.id='vdPractice';
 const root=host.attachShadow({mode:'open'});root.innerHTML=html;
 const $=id=>root.getElementById(id),dlg=root.querySelector('dialog'),progress=root.querySelector('progress');
 const db=restore(),done=new Set(units.filter(u=>db.done?.includes?.(u.id)).map(u=>u.id));
 const attempts={},settings={};
 for(const u of units){
  const state=settings[u.id]=values(u);
  for(const c of u.controls){
   const v=db.settings?.[u.id]?.[c.key];
   if(Number.isInteger(v)&&v>=c.min&&v<=c.max)state[c.key]=v
  }
  const n=db.attempts?.[u.id];attempts[u.id]=Number.isSafeInteger(n)&&n>0?n:0
 }
 let heardLevel=null;
 let u=units.find(x=>x.id===db.last)||units[0],ctx,source,pair,initial,epoch=0,heard=[false,false],pending=false;
 let worker,base,take,generation=0,takeName='',rec,timer,request=0,capturing=false,exported=false;
 const rows=group=>units.filter(x=>(x.group||0)===group);
 const bankKey='vd.academy.bank.1';
 function download(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function validateBank(data){
  if(data?.kind!=='Vigilio Academy 1'||!Array.isArray(data.items)||data.items.length>128)throw Error('Banco no válido o demasiado grande.');
  return data.items.map(item=>{
   const preset=units.find(x=>x.id===item?.id&&x.group>=31&&x.group<40);
   if(!preset||typeof item.name!=='string'||!item.name.trim())throw Error('Preset desconocido.');
   const state=values(preset);
   for(const c of preset.controls){
    const v=item.state?.[c.key];
    if(!Number.isInteger(v)||v<c.min||v>c.max)throw Error('Parámetro fuera de rango.');
    state[c.key]=v
   }
   return {id:preset.id,name:item.name.trim().slice(0,42),state}
  })
 }
 let bank=[];
 try{const raw=localStorage.getItem(bankKey);if(raw)bank=validateBank(JSON.parse(raw))}catch{$('bankStatus').textContent='No se pudo recuperar el banco.'}
 const data=()=>JSON.stringify({kind:'Vigilio Academy 1',items:bank});
 function inventory(write=false){
  $('saved').replaceChildren(...bank.map((x,i)=>new Option((i+1)+' · '+x.name,i)));
  if(bank.length)$('saved').selectedIndex=bank.length-1;
  for(const id of ['remove','recall','exportBank'])$(id).disabled=!bank.length;
  const count=new Set(bank.map(x=>units.find(t=>t.id===x.id).group)).size;
  $('projectStatus').textContent=count>=3?'✓ Banco completo · '+bank.length+' presets. Exporta una copia.':'Familias guardadas · '+count+' / 3';
  if($('group').value==='40'){progress.value=Math.min(3,count);$('score').textContent=progress.value+' / 3'}
  if(write){
   try{localStorage.setItem(bankKey,data());$('bankStatus').textContent=bank.length+' presets guardados.'}
   catch{$('bankStatus').textContent='Banco temporal. Exporta una copia.'}
  }
 }
 $('store').onclick=()=>{
  if(!u.group||u.vocal||bank.length>=128){$('bankStatus').textContent='Usa un taller del 31 al 39. Límite de 128 presets.';return}
  bank.push({id:u.id,name:$('presetName').value.trim()||u.title,state:{...settings[u.id]}});inventory(true)
 };
 $('remove').onclick=()=>{bank.splice($('saved').selectedIndex,1);inventory(true)};
 $('recall').onclick=()=>{
  const row=bank[$('saved').selectedIndex];if(!row)return;
  u=units.find(x=>x.id===row.id);settings[u.id]={...row.state};lesson();$('presetName').value=row.name
 };
 $('exportBank').onclick=()=>download(new Blob([data()],{type:'application/json'}),'Vigilio-Academy.json');
 $('importBank').onclick=()=>$('bankFile').click();
 $('bankFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   if(file.size>262144)throw Error('Archivo demasiado grande.');
   const incoming=validateBank(JSON.parse(await file.text()));
   if(incoming.length+bank.length>128)throw Error('No caben todos los presets.');
   bank.push(...incoming);inventory(true)
  }catch(err){$('bankStatus').textContent=err.message}
 };
 inventory();
 for(const [n,label] of Object.entries(groups))$('group').add(new Option((+n===41?'41–60 · ':+n?n+' · ':'')+label,n));
 function endRecording(discard=true){
  if(discard)request++;
  clearTimeout(timer);
  if(rec){
   if(rec.state!=='inactive')rec.stop();
   rec.stream.getTracks().forEach(t=>t.stop());rec=null
  }
  capturing=false;$('capture').textContent='Grabar voz'
 }
 function groupView(group){
  endRecording();
  $('group').value=group;
  const project=group===40;
  $('project').hidden=!project;$('work').hidden=$('unitSelect').hidden=project;
  $('bank').hidden=group===41||group===0;
  $('store').hidden=$('presetName').parentElement.hidden=project;
  if(project){clear(true);$('bank').open=true;progress.max=3;progress.value=Math.min(3,new Set(bank.map(x=>units.find(t=>t.id===x.id).group)).size);$('score').textContent=progress.value+' / 3'}
 }
 $('group').onchange=()=>{
  const group=+$('group').value;
  if(group===40)groupView(40);
  else{u=rows(group)[0];lesson()}
 };
 function draw(){
  if(!take)return;
  const canvas=$('trace'),c=canvas.getContext('2d'),{width:w,height:h}=canvas;
  const a=+$('left').value/100,z=+$('right').value/100,x=take.getChannelData(0);
  c.clearRect(0,0,w,h);c.fillStyle=getComputedStyle(dlg).getPropertyValue('--vd-hl').trim()||'#54cef8';
  c.globalAlpha=.16;c.fillRect(w*a,0,w*(z-a),h);c.globalAlpha=1;
  for(let i=0;i<w;i++){
   let peak=0;
   for(let j=Math.floor(i*x.length/w);j<(i+1)*x.length/w;j++)peak=Math.max(peak,Math.abs(x[j]));
   c.fillRect(i,h/2-peak*h/2,1,Math.max(1,peak*h))
  }
  $('take').textContent=takeName+' · G'+generation+' · '+(take.duration*a).toFixed(2)+' – '+(take.duration*z).toFixed(2)+' s'
 }
 function useTake(buffer,name,first){
  endRecording();if(first){base=buffer;takeName=name;generation=0}else generation++;
  take=buffer;$('left').value=0;$('right').value=100;clear(true);draw();highlight()
 }
 for(const id of ['left','right'])$(id).oninput=()=>{
  if(+$('left').value>=+$('right').value){
   if(id==='left')$('right').value=+$('left').value+1;
   else $('left').value=+$('right').value-1
  }
  clear(true);draw();highlight()
 };
 const trace=$('trace');
 const point=e=>Math.max(0,Math.min(100,Math.round((e.clientX-trace.getBoundingClientRect().left)*100/trace.clientWidth)));
 let origin;
 trace.onpointerdown=e=>{if(e.button===0&&e.isPrimary){origin=point(e);trace.setPointerCapture(e.pointerId)}};
 trace.onpointermove=e=>{
  if(!trace.hasPointerCapture(e.pointerId)||point(e)===origin)return;
  $('left').value=Math.min(origin,point(e));$('right').value=Math.max(origin,point(e));
  $('left').oninput()
 };
 const region=()=>crop(take,+$('left').value,+$('right').value);
 $('demo').onclick=()=>{endRecording();useTake(example(),'Vocal sintética',true)};
 $('original').onclick=()=>{endRecording();useTake(base,takeName,true)};
 async function decode(blob,name,token){
  try{
   if(blob.size>12*1024*1024)throw Error('Máximo 12 MB. Selecciona una toma corta.');
   const decoded=await new OfflineAudioContext(2,1,sr).decodeAudioData(await blob.arrayBuffer());
   if(token!==request||!dlg.open)return;
   if(decoded.duration<.06)throw Error('La toma debe durar al menos 60 ms.');
   const clip=stereo(...pcm(decoded).map(x=>x.subarray(0,8*sr)));
   useTake(clip,name+(decoded.duration>8?' · primeros 8 s':''),true)
  }catch(e){if(token===request)$('take').textContent='No se pudo abrir la toma. '+e.message}
 }
 $('browse').onclick=()=>$('audioFile').click();
 $('audioFile').onchange=e=>{
  const f=e.target.files[0];e.target.value='';if(f){endRecording();clear(true);decode(f,f.name,request)}
 };
 $('capture').onclick=async()=>{
  if(capturing){endRecording(!rec);return}
  halt();const token=++request;let stream;
  try{
   capturing=true;$('capture').textContent='Cancelar';$('take').textContent='Esperando permiso del micrófono…';
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   if(token!==request||!dlg.open){stream.getTracks().forEach(t=>t.stop());return}
   const parts=[];rec=new MediaRecorder(stream);
   rec.ondataavailable=e=>parts.push(e.data);
   rec.onstop=()=>{if(token===request)decode(new Blob(parts,{type:parts[0]?.type}),'Mi grabación',token)};
   rec.onerror=()=>{if(token===request){endRecording();$('take').textContent='Se interrumpió la grabación.'}};
   rec.start();$('capture').textContent='Finalizar';$('take').textContent='● Grabando · máximo 8 s';timer=setTimeout(()=>endRecording(false),8000)
  }catch(e){
   stream?.getTracks().forEach(t=>t.stop());
   if(token===request){endRecording();$('take').textContent='Micrófono no disponible. Puedes abrir una toma local.'}
  }
 };
 function result(){
  if(capturing||pending||!pair||!heard[1]){$('status').textContent='Reproduce B con el ajuste actual primero.';return}
  const x=pair[1];return stereo(...pcm(x.buffer).map(p=>p.map(s=>s*x.gain)))
 }
 $('print').onclick=()=>{
  const b=result();if(!b)return;
  const max=Math.min(b.length,sr*8);
  let end=max;const [l,r]=pcm(b);
  while(end>sr*.1&&Math.max(Math.abs(l[end-1]),Math.abs(r[end-1]))<.00001)end--;
  useTake(stereo(l.slice(0,end),r.slice(0,end)),takeName,false);
  $('status').textContent='Generación '+generation+' lista. A reproduce la nueva fuente.'
 };
 $('wave').onclick=()=>{
  if(u.course)return verifyWav();
  const b=result();if(!b)return;
  download(vdAcademyTools.masterWav(pcm(b),sr,24),'Vigilio-'+u.id+'.wav');exported=true;
  $('status').textContent='WAV de B preparado · 44,1 kHz / 24 bits.'
 };
 $('cycle').onclick=()=>{
  try{const f=cycle(region(),settings[u.id].frame);download(vdAcademyTools.masterWav([f,f],sr,32),'Vocal-2048.wav')}
  catch(e){$('status').textContent=e.message}
 };
 for(const note of [48,55,60,62,64,65,67,69,71,72]){
  const btn=document.createElement('button');btn.textContent=note;
  btn.onclick=()=>{if(pending)return;const input=$('controls').querySelector('[data-key=tone] [type=range]');input.value=note;input.oninput();save();$('after').click()};
  $('keys').append(btn)
 }
 $('insert').onclick=()=>{
  try{
   if(capturing||pending||!pair||!heard[1]){$('status').textContent='Escucha B antes de insertar.';return}
   const {st,media,pattern}=u.vocal?sampleState(crop(region(),0,100,settings[u.id].fade),settings[u.id].tone):synthState(u,settings[u.id]);
   const notes=pattern.map(([s,d,p,v])=>({s,d,p,v}));
   halt();vdAcademyTools.insert('Academy · '+u.title,notes,1,0,'serum',st,media);dlg.close()
  }catch(e){$('status').textContent=e.message}
 };

 const lastByTool={...db.studio,synth:db.last,mixing:db.mixing,mastering:db.mastering};
 let premaster,material='',checked=null,revision=0,heardMono=false;
 const format=(v,places=1)=>Number.isFinite(v)?v.toFixed(places):'—';
 function engineeringView(){
  const master=u.course===6;
  $('engine').hidden=$('meter').hidden=!u.course;
  $('sectionName').textContent=(u.course===5?'05 / MIXING':master?'06 / MASTERING':'VIGILIO SYNTH')+' · PRÁCTICA AISLADA';
  if(u.studio)$('sectionName').textContent=studios[u.studio][1]+' · PRÁCTICA AISLADA';
  if(!u.course)return;
  $('sendMix').hidden=master;
  $('sourceFile').hidden=!master;
  $('resetFile').hidden=!master||!premaster;
  $('material').textContent=master?(premaster?'Fuente local · '+material+' · '+format(premaster.duration,2)+' s. El ejemplo de clase se sustituye mientras uses esta fuente.':'Ejemplo de clase · puedes cargar hasta 12 s de audio local.'):'Mezcla de práctica · 8 pistas, 3 buses y 2 retornos · 174 BPM';
  $('rule').textContent='Las mediciones y el WAV usan la salida real. El monitor protege los picos de escucha.'+(u.setup.final?' Proyecto final · escucha B en mono y verifica el WAV.':'');
  $('monitor').selectedIndex=0;$('levels').selectedIndex=0
 }
 function report(){
  const box=$('readings'),plot=$('plot'),ctx=plot.getContext('2d');
  ctx.clearRect(0,0,plot.width,plot.height);
  box.replaceChildren();
  if(!pair||!u.course)return;
  const [a,b]=pair;
  const line=(name,first,last)=>{
   for(const label of [name,first,last]){
    const cell=document.createElement('span');cell.textContent=label;box.append(cell)
   }
  };
  line('Antes del monitor','A','B');
  for(const [label,key,digits] of [['LUFS integrados','lufsI'],['LUFS máx. M','lufsM'],['LUFS máx. S','lufsS'],['Pico dBFS','samplePeakDb'],['Pico dBTP','truePeakDb'],['Correlación','corr',2],['Muestras recortadas','clippedSamples',0]]){
   line(label,format(a.stats[key],digits),format(b.stats[key],digits))
  }
  if(u.course===5){
   for(const i of new Set(u.controls.map(c=>Number(c.key.split('.')[0])))){
    const peak=x=>format(20*Math.log10(x.meters[i].post));
    line(mixChannels[i]+' · dBFS',peak(a),peak(b));
    if(a.meters[i].reduction||b.meters[i].reduction)line('GR · '+mixChannels[i]+' (dB)',format(a.meters[i].reduction),format(b.meters[i].reduction))
   }
  }else{
   line('GR dinámica · dB',format(a.stats.gr),format(b.stats.gr));
   line('GR limitador · dB',format(a.stats.limiter),format(b.stats.limiter));
   if(u.lesson===7)line('Media L',format(a.stats.dc,4),format(b.stats.dc,4))
  }
  const w=plot.width,h=plot.height/2;
  pair.forEach((r,j)=>{
   const [l,right]=pcm(r.buffer);
   ctx.fillStyle=j?getComputedStyle(dlg).getPropertyValue('--vd-hl').trim()||'#54cef8':getComputedStyle(dlg).color;
   for(let x=0;x<w;x++){
    let peak=0;
    for(let i=Math.floor(x*l.length/w);i<Math.floor((x+1)*l.length/w);i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(right[i]));
    const height=Math.max(1,(h-4)*Math.min(1,peak));
    ctx.fillRect(x,j*h+(h-height)/2,1,height)
   }
  })
 }
 function monitor(side){
  const x=pair[side];
  if(!u.course)return x;
  const which=$('monitor').selectedIndex;
  const gain=$('levels').selectedIndex?10**(Math.min(0,-2-Math.max(...pair.map(z=>z.truePeakDb)))/20):x.gain;
  if(!which)return {...x,gain};
  const buffer=new AudioBuffer({numberOfChannels:2,length:x.buffer.length,sampleRate:x.buffer.sampleRate});
  const [left,right]=pcm(x.buffer);
  for(let j=0;j<2;j++){
   const out=buffer.getChannelData(j),a=pair[0].buffer.getChannelData(j),b=pair[1].buffer.getChannelData(j);
   for(let i=0;i<out.length;i++)out[i]=which===1?(left[i]+right[i])*.5:b[i]-a[i]
  }
  return {...x,buffer,gain:which===1?gain:.5*10**(Math.min(0,-2-Math.max(...pair.map(z=>z.truePeakDb)))/20)}
 }
 $('levels').onchange=()=>{halt();heard=[false,false];heardLevel=null;highlight();prompt()};
 $('monitor').onchange=()=>{halt();$('before').disabled=pending||$('monitor').selectedIndex===2;$('after').textContent=$('monitor').selectedIndex===2?'▶ Diferencia':'▶ B · Tu ajuste';prompt()};
 $('resetFile').onclick=()=>{premaster=null;material='';lesson()};
 $('sourceFile').onclick=()=>$('premaster').click();
 $('premaster').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  clear(true);const id=revision;
  try{
   if(file.size>24*1024*1024)throw Error('Importa una selección de hasta 24 MB.');
   $('status').textContent='Decodificando localmente…';
   const audio=await new OfflineAudioContext(2,1,48000).decodeAudioData(await file.arrayBuffer());
   if(id!==revision||!dlg.open)return;
   if(audio.duration<.5||audio.numberOfChannels>2)throw Error('Usa un archivo mono o estéreo de al menos medio segundo.');
   const trimmed=new AudioBuffer({sampleRate:48000,length:Math.min(audio.length,48000*12),numberOfChannels:2});
   pcm(audio).forEach((ch,j)=>trimmed.copyToChannel(ch.subarray(0,trimmed.length),j));
   premaster=trimmed;material=file.name+(audio.duration>12?' · primeros 12 s':'');lesson()
  }catch(err){if(id===revision)$('status').textContent=err.message}
 };
 function readyB(){
  if(pending||!pair||!heard[1]){$('status').textContent='Escucha B con el ajuste actual.';return false}
  return true
 }
 $('sendMix').onclick=()=>{
  if(!readyB())return;
  if(pair[1].truePeakDb>=0){$('status').textContent='El premáster llega a 0 dBTP. Deja margen antes de enviarlo.';return}
  premaster=pair[1].buffer;material='05 · '+u.title;
  lastByTool.mastering='lab6-50';$('tool').value='mastering';tool();dlg.scrollTop=0
 };
 async function verifyWav(){
  if(!readyB())return;
  const id=revision,b=pair[1];
  if(b.truePeakDb>=0||b.stats.clippedSamples){$('status').textContent='Picos sin margen. Baja el nivel de B y vuelve a comprobar.';return}
  try{
   $('status').textContent='Comprobando el WAV de 24 bits…';
   const wav=vdAcademyTools.masterWav(pcm(b.buffer),48000,24);
   const decoded=await new OfflineAudioContext(2,1,48000).decodeAudioData(await wav.arrayBuffer());
   if(revision!==id||!dlg.open)return;
   if(decoded.length!==b.buffer.length||decoded.numberOfChannels!==2)throw Error('La duración o el número de canales cambió.');
   const stats=window.__vdAnalyzePcm(pcm(decoded),48000);
   const max=u.setup.final?-1:0;
   const ok=Number.isFinite(stats.lufsI)&&stats.truePeakDb<=max&&!stats.clippedSamples;
   $('status').textContent=(ok?'WAV verificado':'Revisa el techo')+' · '+format(stats.lufsI)+' LUFS · '+format(stats.truePeakDb,2)+' dBTP · '+stats.clippedSamples+' muestras recortadas.';
   if(ok){
    checked={wav,stats};$('download').hidden=false;$('report').hidden=false
   }
  }catch(err){if(id===revision)$('status').textContent=err.message}
 }
 $('download').onclick=()=>{if(checked)download(checked.wav,'Academy-'+u.id+'.wav')};
 $('report').onclick=()=>{
  if(!checked)return;
  const report={exercise:u.title,settings:settings[u.id],sampleRate:48000,bits:24,frames:pair[1].buffer.length,A:pair[0].stats,B:pair[1].stats,wav:checked.stats};
  download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'Academy-'+u.id+'.json')
 };

 let mystery=null;
 const earWins=new Set(units.filter(x=>x.studio&&Array.isArray(db.earWins)&&db.earWins.includes(x.id)).map(x=>x.id));
 function assessment(){
  const path=rows(u.group);
  return ['Fundamentos','Aplicación','Proyecto'].map((name,i)=>{
   const block=path.slice(i*5,i*5+5),labs=block.filter(x=>done.has(x.id)).length,ear=block.filter(x=>earWins.has(x.id)).length;
   return {name,from:block[0].n,to:block[4].n,labs,ear,passed:labs===5&&ear>=4}
  })
 }
 function scores(){
  if(!u.studio)return;
  $('levelsDone').replaceChildren(...assessment().map(row=>{
   const line=document.createElement('p');
   line.textContent=row.name+' · '+row.from+'–'+row.to+' · '+row.labs+'/5 prácticas · '+row.ear+'/5 ABX'+(row.passed?' · Aprobado':'');
   return line
  }))
 }
 $('proof').onclick=()=>download(new Blob([JSON.stringify({course:studios[u.studio][1],levels:assessment(),lessons:rows(u.group).map(x=>({n:x.n,practice:done.has(x.id),abx:earWins.has(x.id),attempts:attempts[x.id]}))},null,2)],{type:'application/json'}),'Academy-'+u.group+'.json');
 function resetEar(){
  mystery=null;
  $('chooseA').disabled=$('chooseB').disabled=true;
  $('feedback').textContent=''
 }
 $('listenX').onclick=async()=>{
  if(pending||!u.studio)return;
  if(!pair||remaining()||!heard.every(Boolean)){$('feedback').textContent='Ajusta las metas y escucha A y B primero.';return}
  const ref=pair;halt();
  const stamp=epoch;
  await ctx.resume();if(stamp!==epoch||ref!==pair)return;
  mystery??=crypto.getRandomValues(new Uint8Array(1))[0]&1;
  const x=pair[mystery],amp=ctx.createGain();amp.gain.value=x.gain;
  source=ctx.createBufferSource();source.buffer=x.buffer;source.connect(amp).connect(ctx.destination);
  source.onended=()=>{source?.disconnect();source=null};source.start();
  $('chooseA').disabled=$('chooseB').disabled=false;
  $('feedback').textContent='¿Qué versión escuchas?'
 };
 for(const [i,id] of ['chooseA','chooseB'].entries())$(id).onclick=()=>{
  if(mystery===null)return;
  const win=mystery===i;
  if(win)earWins.add(u.id);
  resetEar();scores();save();
  $('feedback').textContent=win?'Acierto registrado.':'Repite la escucha y compara el ataque y la cola.'
 };
 function save(){
  lastByTool[$('tool').value]=u.id;
  try{localStorage.setItem(key,JSON.stringify({earWins:[...earWins],last:lastByTool.synth,studio:Object.fromEntries(Object.keys(studios).map(k=>[k,lastByTool[k]])),mixing:lastByTool.mixing,mastering:lastByTool.mastering,settings,attempts,done:[...done]}));$('save').textContent='Guardado en este navegador'}catch{$('save').textContent='Almacenamiento no disponible. Progreso temporal.'}
 }
 function score(){
  scores();
  const list=rows(u.group||0);
  progress.max=list.length;progress.value=list.filter(x=>done.has(x.id)).length;progress.setAttribute('aria-label','Ejercicios aprobados');
  $('score').textContent=progress.value+' / '+list.length;
  $('unit').replaceChildren(...list.map((x,i)=>new Option((done.has(x.id)?'✓ ':'')+(x.n?x.n+' · ':x.vocal?'':(i+1)+' · ')+x.title,x.id)));
  $('unit').value=u.id
 }
 function halt(){
  epoch++;worker?.abort();worker=null;
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  for(const id of ['before','after'])$(id).setAttribute('aria-pressed','false')
 }
 function clear(full){
  resetEar();
  $('studioGraph').hidden=true;
  revision++;checked=null;heardMono=false;
  $('download').hidden=$('report').hidden=$('plot').hidden=true;$('readings').replaceChildren();
  exported=false;halt();pair=null;heard[1]=false;if(full){heard[0]=false;initial=null;heardLevel=null}
  $('metrics').textContent=u.course?'Escucha A y B para medir ambas salidas.':'A y B con sonoridad integrada igualada · 120 BPM'
 }
 function drawStudio(x,side){
  const canvas=$('studioTrace'),ctx=canvas.getContext('2d'),data=x.trace||x.buffer.getChannelData(0);
  $('studioGraph').hidden=false;
  $('caption').textContent=(side?'B':'A')+' · '+(x.trace?'Filtro en Hz · nivel en línea discontinua':'Forma de onda · canal izquierdo')+' · '+x.buffer.duration.toFixed(2)+' s';
  ctx.clearRect(0,0,900,124);ctx.strokeStyle=getComputedStyle(canvas).color;ctx.lineWidth=1;
  ctx.beginPath();
  for(let i=0;i<=4;i++){ctx.moveTo(i*225,0);ctx.lineTo(i*225,124)}
  ctx.globalAlpha=.2;ctx.stroke();ctx.globalAlpha=1;
  ctx.strokeStyle=getComputedStyle(canvas).color;ctx.beginPath();
  if(u.n===129){
   const re=new Float64Array(1024),im=new Float64Array(1024);
   ctx.fillStyle=getComputedStyle(canvas).getPropertyValue('--vd-hl').trim()||ctx.strokeStyle;
   for(let col=0;col<180;col++){
    const pos=Math.floor(col*(data.length-1024)/179);
    for(let i=0;i<1024;i++)re[i]=data[pos+i]*Math.sin(Math.PI*i/1024)**2;
    im.fill(0);window.vdSpectrumFFT(re,im);
    for(let k=2;k<200;k++){
     ctx.globalAlpha=Math.min(1,Math.log1p(Math.hypot(re[k],im[k]))/4);
     const y=124-124*Math.log10(k/2)/2;
     ctx.fillRect(col*5,y,5,Math.max(1,27/k))
    }
   }
   ctx.globalAlpha=1;$('caption').textContent=(side?'B':'A')+' · FFT 1024 · 86 Hz–8,6 kHz (log) ↑ · 0–2 s →';return
  }
  if(u.n===134)$('caption').textContent+=' · '+(x.buffer.length*8/1048576).toFixed(2)+' MiB PCM';
  if(x.trace){
   ctx.lineWidth=3;data.forEach((hz,i)=>ctx.lineTo(i*900/511,114-100*Math.log2(hz/160)/5));ctx.stroke();
   ctx.beginPath();ctx.setLineDash([8,6]);ctx.lineWidth=2;
   x.levels.forEach((g,i)=>ctx.lineTo(i*900/511,114-g*400));
  }else for(let i=0;i<900;i++){
   let a=0,b=0;
   for(let j=Math.floor(i*data.length/900);j<(i+1)*data.length/900;j++){a=Math.min(a,data[j]);b=Math.max(b,data[j])}
   ctx.moveTo(i,62-a*x.gain*60);ctx.lineTo(i,62-b*x.gain*60)
  }
  ctx.stroke();ctx.setLineDash([])
 }
 async function listen(side){
  if(pending||capturing)return;
  halt();worker=new AbortController();const token=epoch,current=u,v={...settings[u.id]};
  pending=true;$('before').disabled=$('after').disabled=true;
  const status=$('status');
  try{
   ctx??=new AudioContext();await ctx.resume();
   if(token!==epoch)return;
   if(!pair){
    status.textContent='Preparando comparación…';
    const clip=current.vocal?region():null;
    const file=current.course===6?premaster:null;
    const a=initial||(clip?measured(clip):await render(current,values(current),file,worker.signal));
    if(token!==epoch)return;
    initial=a;
    const b=!clip&&current.controls.every(c=>v[c.key]===c.start)?a:await render(current,v,clip||file,worker.signal);
    if(token!==epoch)return;
    pair=match([a,b]);if(current.course){$('plot').hidden=false;report()}
    if(heardLevel!==null&&$('monitor').selectedIndex!==2&&Math.abs(monitor(0).gain-heardLevel)>.00001)heard[0]=false
   }
   if(token!==epoch)return;
   const x=monitor(side),amp=ctx.createGain();amp.gain.value=x.gain;source=ctx.createBufferSource();
   if(current.studio)drawStudio(x,side);
   source.buffer=x.buffer;source.connect(amp).connect(ctx.destination);
   const button=$(side?'after':'before');button.setAttribute('aria-pressed','true');
   source.onended=()=>{button.setAttribute('aria-pressed','false');source?.disconnect();source=null};
   source.start();
   if(u.course&&$('monitor').selectedIndex===2){
    status.textContent='Diferencia sin igualar · B menos A. Los cambios de nivel también se oyen.';
    $('metrics').textContent='Monitor de diferencia';return
   }
   if(u.course&&side&&$('monitor').selectedIndex===1)heardMono=true;
   heard[side]=true;if(side===0)heardLevel=x.gain;
   $('metrics').textContent=(u.course&&$('levels').selectedIndex?'Nivel relativo conservado':'A/B · '+x.target.toFixed(1)+' LUFS')+' · Render '+pair.map(t=>t.ms+' ms').join(' / ');
   status.textContent=heard.every(Boolean)?'Ya puedes evaluar tu ajuste.':'Escucha también '+(side?'A':'B')+' para comparar.'
  }catch(e){if(token===epoch)status.textContent='Audio no disponible. '+e.message}
  finally{pending=false;$('before').disabled=!!u.course&&$('monitor').selectedIndex===2;$('after').disabled=false}
 }

 function jump(c,i){if(base&&takeName!=='Vocal sintética'&&!confirm('Al salir se descarta la toma del laboratorio. ¿Abrir la clase?'))return;onReturn=null;dlg.close();window.vdPracticeJump(c,i)}
 function search(){
  const q=norm($('query').value.trim()),items=indexFor($('tool').value).filter(x=>x.search.includes(q));
  $('count').textContent=items.length+' clases relacionadas';
  $('list').scrollTop=0;
  $('list').replaceChildren(...items.map(({c,i,title,practice})=>{
   if(practice){const btn=document.createElement('button');btn.textContent=practice.n+' · '+title;btn.onclick=()=>{u=practice;lesson();$('library').open=false;dlg.scrollTop=0};return btn}
   const btn=document.createElement('button');btn.textContent=(courses[c]|| (c===10?'10':c===11?'Instrumento':'Teoría'))+' · '+title;btn.onclick=()=>jump(c,i);return btn
  }))
 }
 function remaining(){return u.controls.find(c=>settings[u.id][c.key]!==c.end)}
 function highlight(){
  const next=remaining();
  for(const label of $('controls').children)label.setAttribute('aria-current',label.dataset.key===next?.key);
  $('before').classList.toggle('active',!heard[0]);
  $('after').classList.toggle('active',heard[0]&&!next&&!heard[1]);
  $('answer').classList.toggle('active',heard.every(Boolean)&&!next&&!$('answer').value);
  $('check').classList.toggle('active',heard.every(Boolean)&&!next&&!!$('answer').value)
 }
 function prompt(){
  const c=remaining();
  $('status').textContent=c?'Ajusta '+c.name+' a '+c.end+c.unit+'. Usa las flechas para afinar el valor.':'Objetivo alcanzado. Escucha A y B y pulsa Evaluar.'
 }
 function labReviews(){
  const all=rows(u.group||0),entries=[];
  const names=u.studio?['Fundamentos','Aplicación','Proyecto']:['Ruta completa'];
  names.forEach((name,i)=>{
   const list=u.studio?all.slice(i*5,i*5+5):all;
   if(!list.length)return;
   const target=list.at(-1);
   entries.push({id:'lab.'+(u.group||0)+'.'+i,title:'Resumen · '+name,
    project:'Integra las técnicas del bloque en «'+target.title+'». Compara A y B y explica qué parámetro determina el cambio.',
    items:list.map(x=>({title:x.title,goal:x.tip,task:x.controls.map(c=>c.name+' → '+c.end+c.unit).join(' · '),
     quiz:questions[x.id]?[questions[x.id][0],questions[x.id].slice(1),x.tip]:null})),
    open:j=>{u=list[j];lesson();$('title').scrollIntoView({block:'nearest'})}})
  });
  window.vdReviewAccess($('labReviews'),entries,halt)
 }
 function lesson(){
  labReviews();
  groupView(u.group||0);clear(true);score();engineeringView();
  $('ear').hidden=!u.studio;
  $('next').textContent=u.course===5&&u.setup.final?'Ir a 06 con B →':u.course===6&&u.setup.final?'Volver al inicio':'Siguiente →';
  $('groupLabel').hidden=!!u.studio||!!u.course;
  $('bank').hidden=!!u.studio||!!u.course||u.group===41||!u.group;
  $('before').disabled=pending;$('after').textContent='▶ B · Tu ajuste';
  $('wave').textContent=u.course?'Verificar WAV de B':'WAV de B';
  $('mic').hidden=!u.vocal;$('keys').hidden=u.vocal!==46;$('cycle').hidden=u.vocal!==52;
  $('insert').hidden=!!u.studio||!!u.course||!u.group||!!u.vocal&&u.vocal!==46;
  $('before').textContent=u.vocal?'▶ A · Fuente':'▶ A · Inicial';
  $('presetName').value=u.title;
  $('wiring').hidden=!!u.studio||!!u.course||!u.group||!!u.vocal;
  if(!$('wiring').hidden){
   const config=synthState(u,values(u,true)).st,init=s3SerumApi.initialSynthState().patch;
   const setup=Object.entries(config.patch).filter(([key,v])=>s3SerumApi.D[key]&&init[key]!==v&&!u.controls.some(c=>c.key===key));
   const fixed=setup.map(([key,v])=>key+' '+v);
   if(config.patch.AsmpId)fixed.push('Fuente sintética Academy');
   if(config.patch.lab?.studio?.modal?.on)fixed.push('Resonador modal · material 1');
   const routes=config.routes.map(([src,dest,depth])=>src+' → '+dest+' ('+depth+')');
   $('recipe').textContent=['1. Abre Init. '+(fixed.length?'Configura '+fixed.join(' · '):'Conserva los valores iniciales.'),
    '2. '+(routes.length?'En la matriz conecta '+routes.join(', '):'Usa el recorrido del patch sin rutas adicionales.'),
    '3. Ajusta '+u.controls.map(c=>c.name+' ('+c.key+')').join(', ')+'.',
    '4. Prueba MIDI '+[...new Set(u.pattern.map(note=>note[2]))].join(', ')+'. La práctica ya prepara el enrutamiento.'].join('\n')
  }
  if(u.vocal){if(!take)useTake(example(),'Vocal sintética',true);else draw()}
  $('title').textContent=u.title;$('tip').textContent=u.tip+([110,125].includes(u.n)?' Descarga WAV de B antes de evaluar.':'');
  $('read').hidden=!!u.studio;
  if(!u.studio){
  const link=entries.find(e=>e.c===(u.course||3)&&e.i===u.lesson-1);
  $('read').textContent='Clase relacionada · '+u.lesson+' · '+link.title;$('read').onclick=()=>jump(link.c,link.i);
  }
  const state=settings[u.id];
  $('controls').replaceChildren(...u.controls.map(c=>{
   const box=document.createElement('div');box.className='ctrl';box.dataset.key=c.key;
   box.innerHTML='<strong></strong><span class="dial" aria-hidden="true"></span><input type="range"><div class="value"><input type="number" inputmode="numeric"><span></span></div><small></small>';
   const input=box.querySelector('input');
   box.querySelector('strong').textContent=c.name;
   box.querySelector('small').textContent='Meta · '+c.end+c.unit;
   Object.assign(input,{min:c.min,max:c.max,step:1,value:state[c.key]});
   input.setAttribute('aria-label',c.name);
   const numeric=box.querySelector('[type=number]'),dial=box.querySelector('.dial');
   Object.assign(numeric,{min:c.min,max:c.max,step:1});numeric.setAttribute('aria-label',c.name+' · valor');
   box.querySelector('.value span').textContent=c.unit;
   numeric.onchange=()=>{if(numeric.value&&numeric.validity.valid){input.value=numeric.value;input.oninput();save()}else update()};
   numeric.onkeydown=e=>{if(e.key==='Enter')numeric.blur()};
   let start;
   dial.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    input.focus({preventScroll:true});dial.setPointerCapture(e.pointerId);
    start={n:input.valueAsNumber,y:e.clientY}
   };
   dial.onpointermove=e=>{
    if(!start||!dial.hasPointerCapture(e.pointerId))return;
    const delta=(start.y-e.clientY)*(c.max-c.min)/(e.shiftKey?1200:140);
    input.value=Math.round(start.n+delta);
    if(input.valueAsNumber!==state[c.key])input.oninput()
   };
   dial.onlostpointercapture=()=>{start=null;save()};
   const update=()=>{
    const n=input.valueAsNumber;
    box.querySelector('.dial').style.setProperty('--angle',(-135+270*(n-c.min)/(c.max-c.min))+'deg');
    numeric.value=n;input.setAttribute('aria-valuetext',n+c.unit)
   };
   input.oninput=()=>{clear(false);state[c.key]=input.valueAsNumber;update();highlight();prompt()};
   input.onchange=save;update();return box
  }));
  const [question,correct,other]=questions[u.id];
  $('question').textContent=question;
  const options=[correct,other];if(Math.random()<.5)options.reverse();
  $('answer').replaceChildren(new Option('Elige una respuesta…',''),...options.map(x=>new Option(x,x)));
  highlight();prompt();save()
 }
 function tool(){
  const id=$('tool').value,isSynth=id==='synth'||!!engineering[id]||!!studios[id];
  endRecording();$('project').hidden=true;$('work').hidden=$('paths').hidden=!isSynth;$('library').open=!isSynth;
  $('query').value='';$('guide').replaceChildren();clear(true);
  if(isSynth){
   const eligible=units.filter(x=>studios[id]?x.studio===id:engineering[id]?x.group===engineering[id]:!x.course&&!x.studio);
   u=eligible.find(x=>x.id===initialUnit)||eligible.find(x=>x.id===lastByTool[id])||eligible[0];initialUnit=null;lesson()
  }
  else{
   const d=devices.find(x=>x.id===id),help=window.VigilioHelp?.module(id,'es');
   const h=document.createElement('h2'),p=document.createElement('p');
   h.textContent=d.name;
   p.textContent=[help?.summary||d.desc,help?.start,help?.example].filter(Boolean).join('\n\n')||'Selecciona una clase en la biblioteca.';
   $('guide').append(h,p);
   const practice=units.find(x=>x.device===id||x.n===({doubler:136,dereverb:138,deesser:139,rider:139})[id]);
   if(practice){
    const start=document.createElement('button');start.textContent='Practicar · '+practice.title;
    start.onclick=()=>{lastByTool[practice.studio]=practice.id;$('tool').value=practice.studio;tool()};$('guide').append(start)
   }
  }
  if($('library').open)search()
 }
 const devices=[{id:'mixing',name:'05 · Mixing'},{id:'mastering',name:'06 · Mastering'},...Object.entries(studios).map(([id,[,name]])=>({id,name:id==='science'?'14 · Ingeniería y voz':id==='movement'?'12 · Automatización':name})),...vdAcademyTools.devices(),{id:'all',name:'Todas las clases'}];
 if(family&&!devices.some(x=>x.id===family))devices.push({id:family,name:window.VigilioHelp?.module(family,'es')?.title||family});
 for(const d of devices)$('tool').add(new Option(d.name,d.id));
 $('tool').value=family||'synth';$('tool').onchange=tool;
 $('library').ontoggle=()=>{if($('library').open)search()};
 $('query').oninput=search;
 $('unit').onchange=()=>{u=units.find(x=>x.id===$('unit').value);lesson()};
 $('answer').onchange=highlight;
 $('reset').onclick=()=>{settings[u.id]=values(u);lesson()};
 $('before').onclick=()=>listen(0).then(highlight);$('after').onclick=()=>listen(1).then(highlight);
 $('stop').onclick=()=>{halt();prompt()};
 $('check').onclick=()=>{
  attempts[u.id]++;save();
  const c=remaining();
  if(c){prompt();$('controls').querySelector('[aria-current=true] input').focus();return}
  if(!heard.every(Boolean)){$('status').textContent='Reproduce ambas versiones al nivel actual antes de validar.';$(heard[0]?'after':'before').focus();return}
  if($('answer').value!==questions[u.id][1]){
   $('status').textContent=$('answer').value?'Revisa la explicación y vuelve a comparar.':'Elige una respuesta antes de evaluar.';
   $('answer').focus();return
  }
  if(u.course&&(u.setup.final||[14,17,24].includes(u.lesson))&&!heardMono){$('status').textContent='Escucha B en mono para comprobar compatibilidad.';return}
  if(u.course&&u.setup.final&&!checked){$('status').textContent='Verifica el WAV de B. El proyecto exige un máximo de −1 dBTP y cero muestras recortadas.';return}
  if((u.vocal===56||u.vocal===60)&&!generation){$('status').textContent='Usa B como nueva fuente y compara otra generación.';return}
  if((u.vocal===60||[95,110,125,140].includes(u.n))&&!exported){$('status').textContent='Exporta WAV de B antes de finalizar.';return}
  done.add(u.id);score();save();$('status').textContent='Aprobado · '+u.title+' · Intentos acumulados '+attempts[u.id]
 };
 $('next').onclick=()=>{
  if(u.course||u.studio){
   const list=rows(u.group);
   if(u.course===5&&u.setup.final){$('sendMix').click();return}
   u=list[(list.indexOf(u)+1)%list.length];lesson()
  }else if(u.group===39&&u===rows(39).at(-1))groupView(40);
  else{const synth=units.filter(x=>!x.studio&&!x.course);u=synth[(synth.indexOf(u)+1)%synth.length];lesson()}
  dlg.scrollTop=0
 };
 $('close').onclick=()=>dlg.close();
 dlg.addEventListener('cancel',halt);
 dlg.onclose=()=>{endRecording();premaster=base=take=null;clear(true);ctx?.close().catch(()=>{});host.remove();onReturn?.()};
 root.addEventListener('keydown',e=>e.stopPropagation());
 window.vdPracticePause();document.body.append(host);tool();dlg.showModal()
};
})();
