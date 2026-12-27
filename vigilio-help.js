/* Vigilio Help Catalog v278 */
(() => {
 'use strict';

 // title, purpose, first adjustment, listening exercise (ES and EN).
 const modules={
  soundlab:['Sound Lab','Analiza una toma y contrástala con tu sonido.','Carga A y B o captura hasta ocho segundos del máster o una pista.','Iguala el RMS, compara los graves y prueba Recrear en una pista nueva.','Inspect a recording and compare it with your own sound.','Load A and B or capture up to eight seconds from a track or master.','Match RMS, compare bass and use Recreate on a new track.'],
  synth:['Vigilio Synth','Diseña bajos, leads y texturas con wavetable, FM, granular y espectral.','Empieza con OSC A, Filtro 1 y un LFO.','Sostén un Reese, sube Cutoff y escucha cómo aparecen armónicos.','Design basses, leads, and textures with wavetable, FM, granular, and spectral synthesis.','Start with OSC A, Filter 1, and one LFO.','Hold a Reese note and raise Cutoff to hear the harmonics.'],
  drum:['Drum Rack','Toca y secuencia golpes sintetizados o muestras.','Usa 16 Pads para editar el kit y 16 Steps para programar. Pads + Pasos reúne ambas vistas.','Añade una caja fantasma con velocity más baja y escucha el groove.','Play and sequence synthesized drums or samples.','Use 16 Pads to edit the kit and 16 Steps to program it. Pads + Steps shows both.','Add a quieter ghost snare and listen to the groove.'],
  vsampler:['V-Sampler','Toca WAV desde MIDI mediante zonas de nota y velocity.','Carga un WAV, comprueba la raíz y ajusta los límites del loop.','Toca la raíz y una octava arriba. Escucha el ataque y la unión del loop.','Play WAV files with MIDI note and velocity zones.','Load a WAV, confirm its root note, and set loop boundaries.','Play the root and an octave up. Listen to the attack and loop seam.'],
  vguitar:['V-Chicha Guitar','Modela punteos y rasgueos con pastillas, ataque y articulaciones.','Elige pastilla, Pick Bright y Sustain.','Sube el brillo hasta que el punteo se distinga del güiro y la caja.','Model picked phrases and strums with pickups, attack, and articulations.','Choose a pickup, then adjust Pick Bright and Sustain.','Raise brightness until the phrase stands out from güiro and snare.'],
  vguitarpro:['V-Guitar Pro','Guitarras eléctricas, acústicas y de nylon.','En Rasgueo, barre las cuerdas. Con el mástil enfocado usa ↑ ↓ y M para Palm mute.','Ajusta Art en el Piano Roll. Usa Tab para elegir la cuerda.','Electric, acoustic and nylon guitars.','In Strum, sweep across the strings. Focus the neck for ↑ ↓ strokes and M for palm mute.','Set Art in Piano Roll and select strings in Tab.'],
  vpiano:['V-Piano','Doce pianos acústicos, eléctricos y experimentales.','Elige el modelo y ajusta Dinámica con notas suaves y fuertes.','Prueba Sustain, Sostenuto y Soft. En Muestras, carga C5 Stereo o añade tus capas WAV y FLAC.','Twelve acoustic, electric and experimental pianos.','Choose a model and play soft and loud notes to adjust Dynamics.','Try Sustain, Sostenuto and Soft. Under Samples, load C5 Stereo or add your own WAV and FLAC layers.'],
  vorchestra:['V-Orchestral Strings','Cuerdas de arco en tono de concierto, de solista a orquesta.','En Interpretar, elige una nota y arrastra por XY. Sube para añadir presión y mueve en horizontal para variar el contacto.','Liga dos notas y compara Portamento y Glissando. Prueba pizzicato y spiccato con Art.','Bowed strings at concert pitch, from solo to full orchestra.','Choose a note and drag across XY for bow contact or up for pressure.','Join two notes and compare Portamento and Glissando. Try pizzicato or spiccato with Art.'],
  vwoodwinds:['V-Woodwinds','Once maderas sintetizadas en tono de concierto.','Elige un saxo, una flauta, un clarinete o una caña doble. En Interpretar, usa XY para soplo (CC2) y brillo (CC74).','En Piano Roll, selecciona una nota larga y compara los trinos de medio tono y tono entero en Art.','Eleven synthesized woodwinds in concert pitch.','Pick a sax, flute, clarinet or double reed. Drag on XY for breath (CC2) and brightness (CC74).','Select a long note in Piano Roll and compare half-step and whole-step trills in Art.'],
  vbrass:['V-Brass','Once perfiles de metales sintetizados en tono de concierto.','Elige un metal y una articulación. En Interpretar, arrastra en XY para controlar soplo (CC2) y brillo (CC74).','En Art puedes terminar una frase con Fall o Doit. El registro marcado es orientativo.','Play eleven synthesized brass profiles at concert pitch.','Choose a note and drag on XY for breath (CC2) and brightness (CC74).','Use Fall or Doit on the last note of a phrase. The marked range is a guide.'],
  vwinds:['V-Andes Winds','Toca quena, zampoña y otros vientos andinos.','Elige el modelo y ajusta soplo, chiff y vibrato.','Deja una respiración antes de una nota larga y compara el ataque.','Play quena, panpipes, and other Andean winds.','Choose a model, then adjust breath, chiff, and vibrato.','Leave a breath before a long note and compare attacks.'],
  vstrings:['V-Andes Strings','Toca charango de cuerdas dobles y arpa andina.','Elige el modelo y trabaja el rasgueo y el cuerpo.','Alterna un rasgueo y un apagado para dejar espacio.','Play double-course charango and Andean harp.','Choose the model, then shape strumming and body.','Alternate a strum and a muted stroke to leave space.'],
  vkeys:['V-Cumbia Keys','Toca piano, órgano, acordeón, brass, lead villero y cuerdas.','Elige un modelo en Galería. En Organ mueve los tiradores mientras sostienes el acorde. Rotary entra en la siguiente nota.','Toca acordes cortos de órgano a contratiempo sobre un bajo.','Play piano, organ, accordion, brass, villera lead, and strings.','In Organ, move drawbars while holding a chord. Rotary starts on the next note.','Try short organ chords on the offbeats over a bass line.'],
  vbass:['V-Latin Bass','Diseña bajos de dedos, púa o sintéticos.','En Dedos o Púa activa la quinta cuerda y arrastra entre trastes para deslizar la nota.','Toca un tumbao con espacios. Compara dedo y púa con la percusión.','Design fingerstyle, picked, or synthetic bass sounds.','In Finger or Pick, try the fifth string and drag along a string to slide.','Play a tumbao with rests and compare finger and pick attack against the percussion.'],
  vperc:['V-Percussion','Toca timbales, güiro, congas, bombos y otras articulaciones.','Toca abajo para acentuar. En Golpe elige Flam o mantén pulsado un pad en Roll.','Intercala güiro largo y corto y deja el acento para el contratiempo.','Play timbales, güiro, congas, bombo, and other articulations.','Tap low for accents. Choose Flam or hold a pad in Roll mode.','Mix long and short güiro strokes and save the accent for the offbeat.'],
  eq8:['EQ Eight','Ocho bandas con fase mínima o lineal.','Ajusta la resolución FFT. Congela el espectro y elige un pico para mover la frecuencia de la banda seleccionada.','Usa fase mínima para dinámica y escucha individual. Lineal añade latencia y puede generar sonido previo a un ataque.','Eight bands with minimum or linear phase.','Set FFT resolution, freeze the spectrum and select a peak to move the selected band.','Use minimum phase for dynamics and solo. Linear phase adds latency and may cause pre-ringing.'],
  vocalstrip:['V-Vocal Strip','Cadena vocal de nueve etapas.','Pulsa el nombre para editar y el interruptor para procesar. Inicio vacío deja la señal directa. Ajusta la tónica y la escala si usas Afinación.'],
  comp:['V-Compressor','Controla la dinámica de una pista o bus.','En Clean ajusta Lookahead y Hold. Mantén Oír SC para comprobar el EQ del detector con la mezcla al 100 %.','Enlace al 100 % conserva la relación estéreo. Auto Gain sigue la energía con un máximo de +12 dB.','Control dynamics on a track or bus.','Use Lookahead and Hold in Clean. Hold the SC audition button at 100% wet to check the detector EQ.','Link at 100% preserves the stereo balance. Auto Gain matches power up to +12 dB.'],
  gate:['Gate / Expander','Reduce audio de bajo nivel entre golpes o frases.','En Adaptativo usa histéresis y Hold para evitar cortes. Mantén SC para comprobar la entrada y Delta para escuchar lo retirado.','Reduce el ruido entre cajas conservando sus colas.','Reduce low-level audio between hits or phrases.','Use hysteresis and hold to prevent chatter. Hold SC to hear the detector or Delta to hear what was removed.','Reduce noise between snares while preserving their tails.'],
  deesser:['V-De-Esser','Atenúa sibilancia o aspereza cuando supera el umbral.','En Adaptativo ajusta Seguimiento y Límite. Mantén Banda o Delta para verificar el recorte.','Reduce las eses conservando la claridad de las vocales.','Tame sibilance or harshness above a threshold.','Adjust tracking and range. Hold Band or Delta to check what is being removed.','Soften sharp esses while keeping the vowels clear.'],
  sat:['Saturator','Añade armónicos mediante saturación y distorsión.','Escoge una curva, sube Drive y compensa el nivel de salida.','Añade textura a un bajo y compara a un volumen similar.','Add harmonics through saturation and distortion.','Choose a curve, raise Drive, and match output level.','Add bass texture and compare at similar loudness.'],
  trans:['V-Transient · Classic','Cambia el ataque y el cuerpo de un sonido.','Ajusta Attack y Sustain mientras escuchas el golpe en contexto.','Da más pegada a una caja conservando su cuerpo.','Shape the attack and body of a sound.','Adjust Attack and Sustain while hearing the hit in context.','Give a snare more punch while preserving its body.'],
  trackfx:['Track Delay & Space','Añade eco y reverberación a una pista.','Define tiempo, feedback y mezcla. Escucha el final de una frase.','Deja un eco corto tras un chop y comprueba que el siguiente se entienda.','Add echo and reverb to a track.','Set time, feedback, and mix. Listen at the end of a phrase.','Add a short echo to a chop and check that the next one stays clear.'],
  mb:['V-Multiband Drive','Divide la señal en graves, medios y agudos.','Ajusta los cruces antes de procesar cada banda.','Conserva el sub limpio y satura solo los medios de un Reese.','Split the signal into lows, mids, and highs.','Set the crossovers before processing each band.','Keep the sub clean and saturate only the mids of a Reese.'],
  shaper:['Shaper 3B','Dibuja curvas de volumen, filtro o panorama.','Elige destino, banda y sincronía antes de dibujar.','Aplica bombeo a los medios y deja estable el sub.','Draw volume, filter, or pan curves.','Choose the target, band, and sync before drawing.','Pump the mids while keeping the sub steady.'],
  tune:['V-Tune','Afina una voz solista.','Selecciona tónica y escala. Reproduce el arreglo, fija la curva y arrastra una nota para corregirla.','Durante una grabación activa puedes escuchar V-Tune con auriculares. La toma conserva el audio de entrada.','Tune a solo voice.','Set the key and scale. Play the arrangement, hold the curve and drag a note.','Use headphones to monitor an active recording. Capture stays dry.'],
  harmony:['V-Harmony','Genera hasta tres armonías a partir de una voz solista.','Elige escala y grados, acorde o una pista MIDI del arreglo.','Para una tercera diatónica selecciona Mayor y 2 grados.','Generate up to three harmonies from a solo voice.','Choose scale degrees, chord or an Arrangement MIDI track.','Choose Major and two scale steps for a diatonic third.'],
  doubler:['V-Doubler','Crea un doble estéreo con dos retardos móviles.','Ajusta el desfase y la deriva antes de abrir la imagen.','Prueba un 25 % de mezcla y comprueba la suma mono.','Create a stereo double with moving delays.','Adjust delay and drift before widening.','Try 25% mix and check in mono.'],
  vocalalign:['V-Vocal Align','Acerca una toma doble a una guía de audio.','Elige la voz principal como guía y ajusta la búsqueda.','Alinea primero a mano las frases separadas más de 120 ms.','Align a double to a guide.','Choose a lead vocal track and set the search range.','Manually align phrases more than 120 ms apart first.'],
  denoise:['V-Denoise','Reduce ruido de fondo por frecuencia.','Ajusta el umbral en una pausa y protege los ataques.','Escucha lo retirado con Delta y reduce la profundidad si desaparecen consonantes.','Reduce spectral background noise.','Set the threshold in a pause and protect attacks.','Hold Delta and check for lost consonants.'],
  dereverb:['V-DeReverb','Reduce colas tardías.','Ajusta RT60 y conserva el ataque de la voz.','Prueba una reducción máxima de 4 dB y escucha Delta.','Attenuate late reflections.','Adjust RT60 and preserve the vocal attack.','Try a 4 dB limit and monitor Delta.'],
  vocalclean:['V-Vocal Clean','Trata soplos, clics breves y consonantes explosivas.','Ajusta cada tratamiento por separado y escucha Delta.','Conserva las respiraciones que marcan el fraseo.','Tame breaths, short clicks and plosives.','Set each control separately and monitor Delta.','Keep breaths that shape phrasing.'],
  vocoder:['Vocoder Espectral','Aplica la envolvente espectral de otra pista a la portadora.','Selecciona la pista moduladora y reproduce ambas fuentes.','Prueba 2048 puntos y ajusta Formantes y Dicción. Una ventana mayor añade latencia.','Apply another track’s spectral envelope to the carrier.','Choose a modulator and play both tracks.','Try 2048 points, formant shift and diction. Larger windows increase latency.'],
  phasealign:['Phase Alignment','Corrige retardo y polaridad entre capas.','Selecciona un ataque común. Compara las pistas y escucha en mono antes de aceptar el resultado.'],
  resonance:['V-Resonance','Reduce picos que sobresalen de las frecuencias vecinas.','Delimita el rango, ajusta la profundidad y protege los ataques. Mantén Delta para escuchar lo retirado.','Empieza con 3 dB de profundidad y revisa que la voz conserve sus vocales.','Reduce peaks above nearby frequencies.','Set the range, depth and transient protection. Hold Delta to hear the removed signal.','Start at 3 dB depth. Check that vowels retain their character.'],
  dyneq:['Dynamic EQ Pro','Cuatro bandas con detector y dos zonas dinámicas.','Elige una banda. Ajusta frecuencia y Q del detector. El umbral superior controla los picos y el inferior las partes suaves.','Limita el realce por debajo del umbral y ajusta el piso para evitar subir el ruido.','Four bands with separate detectors and two dynamic ranges.','Set the detector frequency and Q. Use the upper threshold for peaks and the lower one for quiet passages.','Limit upward gain and set the noise floor to avoid lifting background noise.'],
  transient:['V-Transient · Pro','Separa el ataque del cuerpo con dos envolventes.','Usa Global o hasta seis bandas. Delta de ataque y sustain ajusta cada zona. Rearme limita disparos seguidos.'],
  multidyn:['V-Multiband Dynamics','Usa de dos a seis bandas con dos umbrales y cinco puntos editables por banda.','Arrastra los puntos de Curva. Bajos niveles positivo recupera detalle y negativo expande. Comprueba el límite en dB.'],
  gluebus:['V-Glue Bus','Comprime el bus en estéreo enlazado.','Prueba 2 a 1 y 1 a 2 dB de reducción. Combina Memoria y Retorno rápido. Circuito activa Drive y Asimetría.'],
  bassharm:['V-Bass Harmonics','Genera armónicos de los graves centrales.','Sube Armónicos poco a poco. Compara en mono y vuelve a Solo 0 para escuchar la mezcla.'],
  tape:['V-Tape','Modela memoria magnética y la pérdida de agudos en la lectura de cinta.','Compara a igual volumen. Reduce velocidad para oscurecer o ajusta Mezcla a 0 % para oír la entrada.'],
  rider:['V-Rider','Estabiliza el nivel de voces e instrumentos sin mover el panorama.','Ajusta Frase, Pausa y Proteger aire antes de subir Referencia con otra pista como guía. Historial → automatización escribe hasta 8 s del arreglo. Lectura al 100 % sigue Curva.'],
  combfb:['Comb Feedback','Crea resonancias con un retardo realimentado y afinable.','Ajusta frecuencia, feedback, amortiguación y mezcla.','Afina la resonancia a la tonalidad y deja pasar el ataque seco.','Create tuned resonances with a feedback delay.','Set frequency, feedback, damping, and mix.','Tune the resonance to the key and let the dry attack through.'],
  colour:['Colour Resonator','Refuerza armónicos del audio según una fuente MIDI.','Elige la pista MIDI y solapa sus notas con el audio.','Dale alturas definidas a un bajo texturizado con un acorde.','Reinforce audio harmonics using a MIDI source.','Choose the MIDI track and overlap its notes with the audio.','Give a textured bass defined pitches using a chord.'],
  util:['Utility','Ajusta ganancia, anchura estéreo, mono y polaridad.','Ajusta el nivel y prueba la compatibilidad en mono.','Comprueba el bajo en mono antes de ampliar sus medios.','Adjust gain, stereo width, mono, and polarity.','Set level and check mono compatibility.','Check the bass in mono before widening its mids.'],
  amp:['V-Amp & Pedalboard','Procesa guitarra con amplificador, gabinete y pedales.','Elige el amplificador y añade un pedal a la vez.','Prueba reverb de resorte para chicha y compara el ataque con la señal seca.','Process guitar through an amp, cabinet, and pedals.','Choose the amp and add one pedal at a time.','Try spring reverb on a chicha phrase and compare its attack to the dry path.'],
  midifx:['MIDI Scale / Chord / Arp','Transforma notas MIDI antes de llegar al instrumento.','Elige escala, acorde o arpegio.','Sostén un acorde y cambia la división del arpegio contra el tempo.','Transform MIDI notes before the instrument.','Choose scale, chord, or arp.','Hold a chord and change the arp division against the tempo.'],
  rack:['Parallel FX Rack','Procesa una entrada por varias cadenas y suma sus salidas.','Configura dos ramas y ajusta sus niveles.','Deja una rama seca y satura la otra para conservar el golpe.','Process an input through several chains and sum their outputs.','Set up two branches and balance their levels.','Keep a dry branch and saturate the other to preserve the hit.'],
  arrangement:['Arrangement','Organiza clips y automatización en la línea de tiempo.','Selecciona una pista y arrastra un clip o marca un rango.','Duplica cuatro compases y cambia la respuesta.','Arrange clips and automation on the timeline.','Select a track and drag a clip or mark a range.','Duplicate four bars and vary the response.'],
  session:['Session','Dispara clips y escenas con cuantización musical.','Configura la cuantización y prueba los clips de una escena.','Lanza el drop en el siguiente compás.','Launch clips and scenes with musical quantization.','Set quantization and try the clips in a scene.','Launch the drop on the next bar.'],
  pianoRoll:['Piano Roll','Edita altura, duración, timing, velocity y expresión MIDI.','Empieza con un clic en Draw o doble clic en Selección. Alt+P aísla el clip. Mayús+Alt+P reproduce el tramo en la mezcla. En Drum Rack, Fold muestra las filas con golpes.','Crea un acento y una nota fantasma cambiando velocity.','Edit MIDI pitch, duration, timing, velocity, and expression.','Click in Draw mode or double-click in Select mode to start. Alt+P isolates the clip. Shift+Alt+P plays that range in the mix. In a Drum Rack, Fold shows rows with hits.','Create an accent and a ghost note by changing velocity.'],
  mixer:['Mixer','Equilibra niveles, panorama, envíos y ruteo.','Revisa el pico de salida de cada fila visible. Abre Ganancia para comparar pico y RMS por etapa.','Envía caja y hats a un bus y escucha cuánto espacio queda para el bajo.','Balance levels, pan, sends, and routing.','Check visible channel peaks. Open Gain to compare peak and RMS at each stage.','Route snare and hats to a bus and listen for space for the bass.'],
  master:['Master / Metering','Mide y procesa la salida final.','Analiza sin guardar. Recorre el historial con las flechas y verifica dBTP, LUFS y fase.','Iguala los niveles de dos versiones antes de comparar sus transitorios.','Meter and process the final output.','Run a dry analysis. Inspect history with the arrow keys and check dBTP, LUFS and phase.','Level-match two versions before comparing transients.'],
  automation:['Automatización','Cambia parámetros a lo largo del arreglo.','Elige un destino, dibuja puntos y escucha el recorrido.','Abre un filtro en el build y vuelve a cerrarlo al entrar el drop.','Change parameters over the arrangement.','Pick a target, draw points, and listen to the curve.','Open a filter in the build and close it again as the drop starts.'],
  library:['Biblioteca','Busca instrumentos, presets, muestras y recursos reutilizables.','Escucha el recurso antes de arrastrarlo o insertarlo.','Compara dos kicks antes de enviar uno a un pad.','Find instruments, presets, samples, and reusable material.','Audition the item before dragging or inserting it.','Compare two kicks before sending one to a pad.'],
  recording:['Grabación','Captura audio o MIDI en una pista armada.','Elige la entrada, arma la pista y comprueba el nivel.','Graba una toma y revisa su inicio antes de editarla.','Capture audio or MIDI on an armed track.','Choose the input, arm the track, and check input level.','Record a take and check its start before editing it.'],
  audio:['Edición de audio','Edita recortes, fades, afinación, Warp y tomas.','Usa Play Clip para escuchar el ataque mientras ajustas los recortes y fades. Mayús + clic incluye el arreglo.','Prepara un vocal chop con un fade corto al inicio.','Edit trim, fades, pitch, warp, and takes.','Use Play Clip to hear the attack while adjusting trim and fades. Shift-click to include the arrangement.','Prepare a vocal chop with a short fade at the start.'],
  export:['Exportación','Renderiza el master, premaster, pista, bus o stems.','Comprueba rango, formato, salida y colas.','Exporta el master a WAV y revisa el informe de picos y sonoridad.','Render a master, premaster, track, bus, or stems.','Check range, format, output, and tails.','Export a WAV master and review peak and loudness readings.'],
  freeze:['Freeze','Renderiza una pista para aligerar la reproducción. Descongela para editar su instrumento.','Congela una pista pesada y revisa cola y posición.','Compara un bajo polifónico congelado con su salida original.','Render a track to reduce live processing. Unfreeze to edit the instrument again.','Freeze a heavy track and check its tail and alignment.','Compare a frozen polyphonic bass to its original output.'],
  bounce:['Bounce','Renderiza el material elegido a un clip de audio.','Elige el rango y cuánto procesamiento incluir.','Imprime una frase para invertirla o cortarla como audio.','Render selected material to an audio clip.','Choose the range and how much processing to include.','Print a phrase and try reversing or chopping it as audio.'],
  transport:['Transporte','Controla reproducción, posición, tempo, loop y metrónomo.','Marca un rango y activa el loop.','Repite cuatro compases mientras equilibras la batería.','Control playback, position, tempo, loop, and metronome.','Mark a range and turn on the loop.','Loop four bars while balancing the drums.']
 };

 const isEnglish=lang=>typeof lang==='string'&&!lang.toLowerCase().startsWith('es');
 const own=(table,key)=>Object.hasOwn(table,key)?table[key]:undefined;
 const phrase=(pair,lang)=>pair?.[Number(isEnglish(lang))];
 function module(id,lang){
  const row=own(modules,id);
  if(!row)return null;
  const offset=isEnglish(lang)?4:1;
  return {id,title:row[0],summary:row[offset],start:row[offset+1],example:row[offset+2]};
 }

 const parameters={
  noiseType:["Elige el carácter de la textura. WAV necesita un archivo del proyecto.","Choose a texture. WAV requires project audio."],
  noiseSeed:["Un valor fijo repite la textura. Con 0, la fuente generada cambia al crear otro contexto de audio.","Use a fixed seed for repeatable textures. Zero randomizes generated buffers per audio context."],
  noiseColor:["Abre el filtro del ruido. Si solo quieres brillo, empieza con un nivel bajo.","Opens the noise filter. Start with low level to add brightness."],
  noisePhase:["Elige desde qué porcentaje de la textura empieza la siguiente nota.","Sets the starting position as a percentage of the texture."],
  noiseRandom:["Varía el inicio. Con semilla fija depende de la nota. Usa 0 para ataques exactos.","Offsets the start by note with a fixed seed. Use 0 for precise attacks."],
  noiseWidth:["Añade una señal lateral al bucle. Comprueba en mono y vuelve a tocar tras activar Loop.","Adds a side signal to loops. Check mono and retrigger after enabling Loop."],
  noiseKeytrack:["Ajusta la velocidad de la textura según la altura de la nota. C4 es la referencia.","Tracks pitch by playback speed, relative to MIDI note 60."],
  noiseLoop:["Repite la textura mientras dure la voz. Apágalo para ataques de una sola pasada.","Repeats the texture while the voice plays. Disable for one-shot attacks."],
  noiseDirect:["Envía la textura por la salida directa del synth. Mantiene la envolvente de amplitud.","Sends texture through the direct output with its amplitude envelope."],
  analogDrift:["Variación lenta de afinación en cents para OSC A/B/C. 0 la desactiva. El sub queda estable.","Slow pitch variation in cents for OSC A/B/C. Zero disables it. The sub stays stable."],
  velocityCurve:["Respuesta de amplitud a la velocidad MIDI. 100 es lineal. Valores altos atenúan más los toques suaves.","Amplitude response to MIDI velocity. 100 is linear. Higher values soften gentle notes."],
  grainSeed:["Fija la secuencia de posiciones y paneo de los granos. 0 devuelve el azar.","Seeds grain position and panning. Zero restores randomness."],
  grnStereo:["Reparte los granos entre izquierda y derecha. En 0 conserva el panorama de origen.","Spreads grains left and right. Zero retains source panning."],
  grnSnap:["Acerca el inicio de cada grano a un ataque cercano del canal izquierdo.","Pulls grain starts toward nearby left-channel onsets."],
  spectralFreeze:["Mantiene la posición espectral del audio ante LFO y envolventes.","Pins the audio spectrum position against LFO and envelope movement."],
  spectralFocus:["Atenúa parciales débiles de la fuente espectral. Un valor alto puede quitar detalle.","Attenuates quiet spectral partials. High settings can remove detail."],
  formantShift:["Desplaza en semitonos la envolvente armónica aproximada del audio importado.","Shifts the approximate harmonic envelope of imported audio in semitones."],
  bModAMode:["B o C modula A por frecuencia, anillo, amplitud o fase. PM usa una senoide en A con modo WT.","Modulate A with B or C by frequency, ring, amplitude or phase. PM uses a sine carrier in WT mode."],
  bModADepth:["Aumenta la influencia de B o C sobre A. Para oír solo la portadora baja el nivel del modulador.","Increases modulation from B or C. Lower modulator level to hear the carrier alone."],

  pickBright:['Realza el brillo del ataque de púa.','Brightens the pick attack.'],
  pickup:['Cambia la pastilla o mezcla de pastillas que captan la cuerda.','Changes the pickup or pickup blend that captures the string.'],
  strumMs:['Separa en el tiempo las cuerdas de un rasgueo.','Sets the time between strings in a strum.'],
  strumPattern:['Elige la dirección o secuencia de rasgueos.','Selects the strum direction or pattern.'],
  tremolo:['Ajusta la modulación periódica del volumen.','Adjusts periodic volume modulation.'],
  vibrato:['Ajusta la modulación periódica de la afinación.','Adjusts periodic pitch modulation.'],
  stringNoise:['Ajusta el ruido del ataque y el roce de las cuerdas.','Adjusts pick and string friction noise.'],
  pickSnap:['Enfatiza el clic inicial de la púa.','Accentuates the initial pick click.'],
  breath:['Ajusta el componente de aire del viento.','Adjusts the breath component of the wind sound.'],
  chiff:['Cambia el ruido breve de aire al comenzar una nota.','Changes the brief breath noise at note onset.'],
  trill:['Activa la articulación de trino.','Enables the trill articulation.'],
  hocket:['Activa el fraseo alternado de zampoña.','Enables alternating panpipe phrasing.'],
  body:['Cambia el carácter resonante del cuerpo.','Adjusts the resonant character of the body.'],
  bright:['Cambia el brillo del timbre.','Changes the brightness of the tone.'],
  gliss:['Activa el deslizamiento según el modelo.','Enables slides for the selected model.'],
  musette:['Ajusta cuánto se separa la afinación entre voces para crear batidos.','Sets the tuning spread between voices that creates beating.'],
  stringBody:['Usa la posición de la pulsación y la pastilla para formar los armónicos. El ruido de contacto se apaga al inicio. Desactiva para recuperar la excitación anterior.','Shape harmonics with pluck and pickup position. Contact noise decays after the attack. Switch off for the legacy excitation.'],
  subTrim:['Nivel de la fundamental del bajo. En 0 queda solo la cuerda o la sierra.','Sub oscillator level. At zero only the string or saw remains.'],
  subVel:['En 0 el sub mantiene su fuerza. En 100 sigue la velocidad de cada nota.','At 0 the sub stays steady. At 100 it follows note velocity.'],
  slideMs:['Tiempo que tarda el deslizamiento en llegar a la nota de destino. Auto usa 72 ms en la cuerda y 68 ms en el sintetizador.','Glide time on slide notes. Auto uses 72 ms for strings and 68 ms for synth.'],
  registerBalance:['Equilibra graves y agudos alrededor de Do4. Un valor positivo realza los agudos y reduce los graves.','Balance low and high keys around C4. Positive values boost the upper register and reduce the lower register.'],
  layerFade:['Cruce por velocidad entre capas WAV vecinas. 0 desactiva el cruce.','Velocity crossfade between adjacent WAV layers. Zero disables crossfading.'],
  subBoost:['Cambia qué tanto se refuerza la fundamental grave.','Changes how much the low fundamental is reinforced.'],
  room:['Ajusta la cantidad de ambiente del golpe.','Adjusts the amount of room around the hit.'],
  humanize:['Añade variación a la interpretación.','Adds variation to the performance.'],
  punch:['Ajusta la pegada del ataque.','Adjusts attack punch.'],
  rootMidi:['Nota que reproduce el WAV sin transposición.','Note that plays the WAV without transposition.'],
  loKey:['Nota MIDI más baja que dispara esta zona.','Lowest MIDI note that triggers the zone.'],
  hiKey:['Nota MIDI más alta que dispara esta zona.','Highest MIDI note that triggers the zone.'],
  velLo:['Velocity mínima que dispara esta zona.','Minimum velocity that triggers the zone.'],
  velHi:['Velocity máxima que dispara esta zona.','Maximum velocity that triggers the zone.'],
  rr:['Identifica la variante que se alterna entre muestras compatibles.','Identifies the variation used when alternating matching samples.'],
  rrMode:['Alterna variantes de muestras compatibles.','Alternates matching sample variations.'],
  loopOn:['Repite la región de loop cuando está disponible.','Repeats the loop region when available.'],
  loopXfadeMs:['Suaviza la unión entre el final y el inicio del loop.','Smooths the seam between the end and start of the loop.'],
  loopStart:['Fija dónde comienza la región de loop.','Sets where the loop region begins.'],
  loopEnd:['Fija dónde termina la región de loop.','Sets where the loop region ends.'],
  attack:['Determina cuánto tarda en entrar la envolvente o en reaccionar la dinámica.','Sets how quickly an envelope rises or a dynamics processor reacts.'],
  hold:['Mantiene el nivel o estado alcanzado antes de que continúe la envolvente.','Holds the reached level or state before the envelope continues.'],
  decay:['Cambia la caída después del ataque.','Changes the decay after the attack.'],
  sustain:['Ajusta cuánto dura o se mantiene el sonido después del ataque, según el dispositivo.','Adjusts how the sound sustains after its attack, depending on the device.'],
  release:['Cambia cuánto tarda en extinguirse la nota o recuperarse la dinámica.','Changes how quickly the note fades or the dynamics processor recovers.'],
  cutoff:['Define la frecuencia de corte. El efecto depende del tipo de filtro activo.','Sets cutoff frequency. Its effect depends on the active filter type.'],
  resonance:['Realza la zona próxima a la frecuencia de corte.','Emphasizes the region near cutoff.'],
  drive:['Aumenta el nivel que entra a la etapa no lineal y modifica los armónicos.','Increases the level into the nonlinear stage and changes the harmonics.'],
  thresh:['Define el umbral a partir del que reacciona la dinámica.','Sets the threshold at which the dynamics processor reacts.'],
  ratio:['Ajusta cuánto se reduce la dinámica una vez superado el umbral.','Sets how much dynamics are reduced above the threshold.'],
  makeup:['Compensa el nivel de salida después de la reducción de ganancia.','Compensates output level after gain reduction.'],
  knee:['Suaviza o endurece el comienzo de la compresión alrededor del umbral.','Softens or sharpens the onset of compression around the threshold.'],
  mix:['Mezcla la señal directa con la procesada.','Blends the dry signal with the processed signal.'],
  gain:['Ajusta la ganancia de esta etapa.','Adjusts gain at this stage.'],
  pan:['Coloca la señal en el campo estéreo.','Places the signal in the stereo field.'],
  width:['Ajusta la anchura de la señal estéreo.','Adjusts the stereo width.'],
  send:['Ajusta cuánto audio se envía al retorno correspondiente.','Adjusts how much signal goes to the corresponding return.'],
  level:['Cambia el nivel de esta fuente o salida.','Changes the level of this source or output.'],
  pitch:['Desplaza la afinación del sonido.','Shifts the pitch of the sound.'],
  velocity:['Intensidad MIDI de 1 a 127. Según el instrumento puede cambiar nivel, timbre o capas.','MIDI intensity from 1 to 127. It can change level, timbre, or layers depending on the instrument.'],
  feedback:['Devuelve señal a la entrada y modifica la duración de repeticiones o resonancias.','Feeds signal back into the input and changes how long echoes or resonances last.'],
  detune:['Separa la afinación de voces o cuerdas para producir batidos.','Offsets the tuning of voices or strings to create beating.'],
  glide:['Define la transición de una altura a la siguiente.','Sets the pitch transition between successive notes.'],
  oversample:['Aumenta la frecuencia interna de procesamiento de esta etapa.','Raises the internal processing sample rate of this stage.'],
  trimStart:['Mueve el inicio de reproducción del audio.','Moves the audio playback start.'],
  trimEnd:['Mueve el final de reproducción del audio.','Moves the audio playback end.'],
  reverse:['Invierte el sentido de reproducción del audio.','Reverses the audio playback direction.'],
  choke:['Hace que los pads del mismo grupo se corten entre sí.','Pads in the same choke group cut each other off.'],
  poly:['Ajusta el número de voces simultáneas permitidas.','Sets the number of simultaneous voices allowed.'],
  truePeak:['Estima el pico entre muestras en dBTP.','Estimates the inter-sample peak in dBTP.'],
  lufs:['Mide sonoridad percibida. El integrado resume el tramo medido.','Measures perceived loudness. Integrated LUFS summarizes the measured passage.'],
  rms:['Mide el nivel eficaz en el intervalo seleccionado.','Measures effective signal level over the selected interval.'],
  correlation:['Mide similitud entre canales. Valores negativos pueden indicar cancelación al sumar a mono.','Shows similarity between channels. Negative values can indicate cancellation when summed to mono.'],
  enabled:['Activa o desactiva el procesamiento de este bloque o dispositivo.','Enables or bypasses this block or device.'],
  f:['Elige la frecuencia central o de corte de la banda.','Selects the center or cutoff frequency of the band.'],
  g:['Ajusta cuánto realza o atenúa esta banda.','Adjusts how much this band boosts or cuts.'],
  q:['Cambia el ancho de banda o el énfasis en torno al corte.','Changes bandwidth or emphasis around cutoff.'],
  t:['Elige la forma del filtro activo.','Selects the active filter shape.'],
  tg:['Elige qué canal recibe el efecto de la banda.','Selects which channel the band affects.'],
  dynOn:['Activa la respuesta dinámica de la banda.','Enables the band’s dynamic response.'],
  dynRange:['Limita la variación de ganancia que aplica esta banda dinámica.','Limits the gain change this dynamic band can apply.'],
  autoGain:['Aplica la compensación de nivel disponible en el dispositivo.','Applies the device’s available gain compensation.'],
  oscPosition:['Mueve la lectura entre formas de la wavetable.','Moves the read position through the wavetable.'],
  unison:['Ajusta cuántas voces se apilan por nota.','Sets how many voices are stacked per note.'],
  phase:['Elige el punto inicial del ciclo del oscilador.','Sets the starting point of the oscillator cycle.'],
  rand:['Introduce variación de fase entre ataques.','Introduces phase variation between attacks.'],
  warp:['Transforma la forma o fase del oscilador según el modo seleccionado.','Transforms oscillator shape or phase depending on the selected mode.'],
  amount:['Ajusta la intensidad de la transformación o modulación seleccionada.','Adjusts strength of the selected transformation or modulation.'],
  route:['Selecciona la fuente o destino del ruteo.','Selects the routing source or destination.'],
  fat:['Añade saturación asimétrica a la entrada del filtro.','Adds asymmetric saturation at the filter input.'],
  lfoRate:['Fija la velocidad del LFO en Hz o en una división musical.','Sets LFO speed in Hz or a musical division.'],
  lfoShape:['Elige la forma del movimiento del LFO.','Selects the shape of LFO movement.'],
  lfoDepth:['Ajusta cuánto varía la salida del LFO.','Adjusts how much the LFO output varies.'],
  lfoSync:['Vincula la velocidad del LFO al tempo.','Links LFO speed to the tempo.'],
  lfoPhase:['Fija la posición inicial del ciclo del LFO.','Sets the initial position of the LFO cycle.'],
  model:['Elige un modelo y sus controles o articulaciones.','Selects a model and its available controls or articulations.']
 };
 Object.assign(parameters,{
  blend:['Equilibra la voz central y las voces de unísono.','Balances the center voice and the unison voices.'],
  mono:['Agrupa la señal o limita las voces a una según el dispositivo.','Sums the signal or limits it to one voice, depending on the device.'],
  legato:['Ajusta cómo se enlazan las notas consecutivas o superpuestas.','Sets how consecutive or overlapping notes connect.'],
  damping:['Atenúa las frecuencias altas en la señal realimentada.','Attenuates high frequencies in the feedback path.'],
  speed:['Ajusta la velocidad del movimiento o de la respuesta del efecto.','Sets the speed of this effect’s motion or response.'],
  probability:['Define la probabilidad de disparar la nota o golpe en cada evaluación.','Sets the chance that the note or hit will play each time it is evaluated.'],
  distortionType:['Selecciona la curva que determina el carácter de la distorsión.','Chooses the curve that shapes the character of the distortion.'],
  lowCrossover:['Separa los graves de la banda media.','Separates the lows from the mid band.'],
  highCrossover:['Separa los medios de la banda aguda.','Separates the mids from the high band.'],
  syncMode:['Elige si el tiempo se expresa como división musical o en unidades de tiempo.','Chooses whether time uses a musical division or time units.'],
  trigMode:['Selecciona qué señal o evento inicia el ciclo.','Selects what signal or event starts the cycle.'],
  articulation:['Selecciona la forma de tocar o disparar la nota.','Selects how the note is played or triggered.'],
  warpMode:['Elige cómo se adapta el tiempo del clip al proyecto.','Chooses how the clip adapts to the project tempo.'],
  phaseInvert:['Invierte la polaridad del canal. Escucha el resultado al sumar a mono.','Inverts channel polarity. Check the result in mono.'],
  ceiling:['Fija el techo objetivo del limitador de salida.','Sets the output limiter’s target ceiling.']
 });
 const osc={grnStereo:'grnStereo',grnSnap:'grnSnap',spectralFreeze:'spectralFreeze',spectralFocus:'spectralFocus',formantShift:'formantShift',on:'enabled',pos:'oscPosition',uni:'unison',phase:'phase',rand:'rand',warp:'warp',amount:'amount',route:'route',det:'detune',level:'level',pan:'pan',width:'width',pitch:'pitch',oct:'pitch',semi:'pitch',fine:'pitch',wave:'model',mode:'model'};
 const filter={on:'enabled',cut:'cutoff',res:'resonance',drive:'drive',fat:'fat',mix:'mix',pan:'pan',level:'level',type:'t'};
 const envelope={a:'attack',d:'decay',s:'sustain',r:'release',hold:'hold'};
 const lfo={Rate:'lfoRate',Shape:'lfoShape',Depth:'lfoDepth',Sync:'lfoSync',Phase:'lfoPhase',Rise:'attack',Delay:'hold',Smooth:'release',Mode:'model'};
 const families={
  synth:{dist:'drive',driveOversampling:'oversample',subLevel:'level',noiseLevel:'level',noiseOn:'enabled',noisePan:'pan',noisePitch:'pitch',noiseRoute:'route',subRoute:'route'},
  eq8:{on:'enabled',dynThresh:'thresh'}, colour:{midiTrack:'route'}, vocoder:{audioKey:'route'},
  drum:{attackMs:'attack',fadeOutMs:'release',sendA:'send',sendB:'send'},
  vsampler:{filterCut:'cutoff',filterRes:'resonance'}, mixer:{vol:'level',sendA:'send',sendB:'send'},
  master:{limRelease:'release',ceilDb:'ceiling'}, amp:{wahFreq:'cutoff',fuzzDrive:'drive',fuzzTone:'bright',springMix:'mix',delayMix:'mix',delayFb:'feedback'},
  vbass:{pickAtk:'punch',tone:'bright'}
 };
 const shared={threshold:'thresh',volume:'level',fxMix:'mix',wet:'mix',det:'detune',tune:'pitch',cut:'cutoff',res:'resonance',on:'enabled',bypass:'enabled'};
 const controls={
  vdPrGrid:['Fija la rejilla del Piano Roll. Para mover notas a la rejilla, usa Cuantizar.','Sets the Piano Roll grid. Use Quantize to move existing notes onto the grid.'],
  vdPrNumVel:parameters.velocity,
  vdRollVel:['Edita la intensidad MIDI o la expresión del carril seleccionado.','Edits MIDI intensity or expression in the selected lane.'],
  vdLibSearch:['Filtra recursos de la vista activa por nombre o metadatos.','Filters the current view by name or metadata.'],
  vdTopPeakBadge:['Muestra el pico de salida.','Shows output peak.'],
  vdLufsBadge:parameters.lufs,
  vdExpRange:['Renderiza todo el proyecto, el loop o la selección, según el rango.','Renders the whole project, loop, or selection according to the range.'],
  vdExpBits:['Selecciona el formato de muestras del WAV. 32 bits flotantes sirven para intercambio.','Selects the WAV sample format. 32-bit float is useful for interchange.'],
  vdExpSr:['Elige la frecuencia de muestreo del archivo exportado.','Sets the exported file’s sample rate.'],
  vdExpTail:['Añade tiempo al final para que decaigan los efectos.','Adds time at the end to let effects decay.'],
  vdExpDownloadBtn:['Renderiza y descarga el archivo según el formato y el rango elegidos.','Renders and downloads the file using the chosen format and range.'],
  vdExpAnalyzeBtn:['Renderiza para medir picos, sonoridad y clipping antes de descargar.','Renders to measure peaks, loudness, and clipping before download.'],
  vdDrumModeSteps:['Abre la rejilla de pasos para programar golpes.','Opens the step grid for programming hits.'],
  vdDrumModePads:['Abre la vista de pads y el editor del golpe seleccionado.','Opens the pads and settings for the selected hit.'],
  vdPrPlayBtn:['Inicia o detiene el loop aislado del clip abierto.','Starts or stops the isolated loop for the open clip.'],
  audition:['Preescucha el sonido o la receta.','Auditions the sound or recipe.'],
  insertMidi:['Inserta notas MIDI editables en el proyecto.','Inserts editable MIDI notes into the project.'],
  eqCanvas:['Arrastra una banda para cambiar frecuencia y, según el tipo, ganancia.','Drag a band to change frequency and, where supported, gain.'],
  step:['En modo Activar, añade o quita el golpe de esa nota y paso. Los otros modos ajustan su expresión.','In Toggle mode, adds or removes the hit at that step. Other modes adjust its expression.'],
  pad:['Selecciona y toca el pad. Arrastra audio al pad para cargar una muestra.','Selects and plays the pad. Drag audio onto the pad to load a sample.'],
  samplerMap:['Muestra dónde se disparan las muestras según nota y velocity.','Shows where samples trigger by note and velocity.'],
  samplerSound:['Abre la envolvente y el filtro del sampler.','Opens the sampler envelope and filter.'],
  samplerQuick:['Abre la edición de ondas, zonas y preescucha.','Opens waveform, zone, and audition controls.']
 };
 Object.assign(controls,{
  vdPrNumProb:parameters.probability,
  vdExpMode:['Selecciona qué parte de la mezcla se renderiza, por ejemplo el master, una pista o stems.','Selects which part of the mix to render, such as master, a track, or stems.'],
  vdSessQuantSel:['Alinea el próximo lanzamiento de clips con la división musical seleccionada.','Aligns the next clip launch to the selected musical division.'],
  vdAeWarpBtn:['Adapta el audio del clip al tempo según el modo Warp.','Adapts clip audio to tempo using the active Warp mode.'],
  vdRecMonBtn:['Selecciona cuándo se escucha la entrada de la pista.','Selects when you hear the track input.'],
  vdInfoBtn:['Activa la ayuda en vivo para los controles con el ratón o el teclado.','Enables live help for controls on hover or keyboard focus.'],
  vdAeExportBtn:['Renderiza el clip con sus ajustes de audio actuales.','Renders the clip with its current audio edits.'],
  vdAeExportRawBtn:['Descarga el WAV fuente del clip.','Downloads the clip’s source WAV.']
 });
 function parameter(family,id,lang){
  if(typeof id!=='string')return null;
  let key=own(own(families,family)||{},id)||own(shared,id)||id;
  if(family==='synth'){
   const matches=[[/^[ABC](\w+)$/,osc],[/^F[12](\w+)$/,filter],[/^e[2-4]([adsr]|hold)$/,envelope],[/^lfo[2-6]?([A-Z]\w+)$/,lfo]];
   for(const [pattern,fields] of matches){
    const part=pattern.exec(id);
    if(part&&own(fields,part[1])){key=fields[part[1]];break;}
   }
  }
  const explanation=phrase(own(parameters,key),lang);
  if(!explanation)return null;
  const example=id==='pickBright'||family==='synth'&&/^F[12]cut$/.test(id)?module(family,lang)?.example:undefined;
  return {explanation,example};
 }
 window.VigilioHelp=Object.freeze({
  module,parameter,control:(id,lang)=>phrase(own(controls,id),lang)||null,
  topics:()=>Object.entries(modules).map(([id,row])=>({id,title:row[0]})),
  find(query,lang){
   const q=query.toLowerCase();
   return Object.keys(modules).filter(id=>id.toLowerCase().includes(q)||modules[id][0].toLowerCase().includes(q))
    .slice(0,6).map(id=>({id,title:module(id,lang).title}));
  }
 });
})();
