# Captura y sincronía en Vigilio Studio

## Vistas, rutas y reloj de audio

- En Vigilio Studio v223 o posterior, usa **Vista → Producción** para el recorrido del arreglo y **Vista → Instrumento** para el detalle. Ajusta Texto y Densidad antes de grabar. **Cadena completa** permite enseñar efectos y **Más** muestra las herramientas del Piano Roll. Verifica en el encuadre final que sigan visibles Play, compás, cursor y control activo.
- **Sound Design**, **Vocals** y **Mixing** filtran lo visible. Si falta una parte audible, vuelve a Todas y comprueba el plegado de cada grupo superior. Pliega los pads y conserva una sola fila de batería. Al cambiar de vista verifica la posición vertical y la pista seleccionada. El filtro no cambia el audio.
- Antes de rotular un gesto, usa **Alt + clic** en la perilla compatible o **Rutas**. Comprueba valor base, modulación, automatización y respuesta audible. Si el movimiento viene del LFO, muestra la conexión y rotula la fuente y su destino. Reserva el cursor de arrastre para ajustes manuales que sí se grabaron.
- Ensaya la sección más densa con el grabador activo. En el monitor de rendimiento usa **Estimar caché desde el cursor** y prepara los sintes si hace falta. Comprueba que la toma coincida con el WAV aprobado, especialmente si hay variaciones aleatorias. Mantén unison, efectos y calidad de exportación.
- Compara ataques al inicio, a mitad y al final, dentro de cada tramo sin cortes. A 30 fps, 200 ms equivalen a seis cuadros. Si el desfase es constante, ajusta el origen de la toma. Si crece, revisa el reloj, los cuadros perdidos y el mapa de tempo. Repite la captura afectada o realinea por anclas verificadas sobre el WAV. Cero cortes registrados no garantiza sincronía.

## Prepara las fuentes

1. Usa una copia del proyecto y un contexto temporal del navegador. Verifica versión, assets, instrumentos, enrutamiento, mute, solo, loop, tempo, compás y duración. Conserva fotos o renders anteriores solo como referencia visual. Si únicamente recibiste audio, puedes preparar un visualizador. Para presentar una sesión real necesitas esa sesión, sus capturas o una recreación identificada como tal.
2. Exporta el tramo íntegro desde Vigilio a WAV estéreo, idealmente 48 kHz y 24 bits. Conserva la cola acordada y el inicio exacto. Exporta por separado los solos de demostración. Decide pista, bus o retorno según la historia. Verifica que el solo incluya los efectos que se ven. Escucha la entrada y la salida de cada fragmento.
3. En Playwright abre una pestaña desechable a tamaño fijo. Carga el paquete mediante la interfaz, espera las fuentes y la decodificación, y comprueba las pistas esperadas. Evita cambios persistentes, conexión automática a la sesión personal o capturas de credenciales. Si el proyecto exige un servidor, usa uno local restringido a la carpeta necesaria.
4. Para un montaje como el de referencia oculta la mascota, mensajes, ventanas ajenas y datos privados durante la toma. Conserva los nombres musicales en inglés, el transporte, el compás y las escalas de la interfaz. Traduce títulos de presentación sin alterar identificadores ni controles reales.

## Graba todas las tomas

- Primero el Arrangement continuo. Abre los grupos principales que se usan y pliega los canales internos del Drum Rack. Usa el zoom del DAW una sola vez para acomodar las frases. Como punto de partida, 720 × 384 píxeles CSS a escala 1,5 producen una franja física de 1080 × 576. Confirma las dimensiones mediante una captura.
- Después graba vistas de instrumento, MIDI, voces, automatizaciones y mezcla más largas que el corte. Deja margen por ambos lados. Conserva un inventario con archivo, fuente, pista, inicio musical, tiempo de captura y rango utilizable. Guarda material crudo antes de editar.
- Comprueba selectores en la versión instalada. En Vigilio son útiles `#vdArrSplit`, `#vdTrackHeads`, `#vdTimelineScroll`, `#vdArrPlayhead`, `#vdRollKeys`, `#vdRollRuler`, `#vdRollCanvas` y `#vdRollVelCanvas`. Para instrumentos identifica primero el contenedor de la pista por `data-vi-track`. Limita cualquier selector a la instancia visible.
- Si usas Chromium y CDP, registra el tiempo y tamaño de cada cuadro de `Page.screencastFrame`, envía pronto su ACK y guarda los bytes fuera del contexto del agente. Muestrea a la vez reloj de audio, posición musical y tiempo del navegador. Verifica las unidades. Un archivo a 60 fps no garantiza 60 capturas únicas por segundo.
- Si la carga produce cortes, divide la grabación en tomas solapadas con un mismo origen musical. Otra opción es reproducir el WAV del DAW con el mismo reloj que controla el recorrido visual. Identifica esa técnica como montaje sincronizado. Si solo tienes capturas de paneles y MIDI, indica qué indicadores reconstruiste. Evita afirmar que todo fue una toma en vivo.

## Movimiento que parece una sesión real

Ancla la cabecera de pistas y mueve el contenido horizontal dejando margen delante del cursor. Elige un único comportamiento durante la frase, por ejemplo seguimiento con el cursor al 40 % del ancho útil. Respeta los extremos del proyecto. Conserva regla, nombres y playhead alineados al mover o plegar grupos.

En vertical busca la fila que entra, usando su posición visible después de plegar los grupos. Si ya está en cuadro, deja la cámara quieta. Si está fuera, desplaza juntos encabezados y clips, de preferencia durante una transición musical. Un movimiento suave de medio compás alrededor de la entrada suele bastar. Evita saltos por cada nota, ir y volver entre filas vecinas, zoom digital, temblor añadido, cursores flotantes y menús que se abren solos. Deja que el DAW conserve sus colores, bordes y proporciones. El medidor puede caer a cero durante un silencio.

### Prueba de naturalidad

Mira primero diez segundos sin sonido. ¿Puedes seguir el cursor, leer el nombre de la pista y localizar la herramienta sin que la cámara la persiga? Reproduce después con audio. La entrada debe explicar el cambio de plano. Si la vista salta aunque la frase continúa, alarga la toma. Si un medidor se mueve durante un silencio, comprueba primero colas y retornos reales. Si una gráfica se repite idéntica en dos frases distintas, vuelve a extraerla de su fuente. Ante un cuadro congelado recupera la toma original o repite el tramo. Evita interpolar letras, notas o perillas con generación de cuadros.

## Un gesto comprobable

Ejemplo para WT Position en OSC A, adaptable a otros controles:

1. Confirma que el oscilador está activo, la tabla tiene más de un estado y el parámetro cambia el timbre. Guarda su valor inicial, rango real y automatización previa.
2. Obtén el centro de la perilla visible con Playwright, inicia el arrastre, mueve progresivamente y suelta. Registra tiempo, posición del puntero y valor leído después de cada movimiento. Conserva capturas de la curva y el control. Si el navegador no registra la flecha, dibújala solo en las coordenadas registradas, descontando recorte y escala. No dupliques el puntero.
3. Graba el audio resultante o reproduce los valores registrados en una copia de la automatización y exporta desde el mismo instrumento. En versiones con `serum:Apos` normalizado usa `(valor - mínimo) / (máximo - mínimo)`. Verifica que los valores se lean en la voz y que el render difiera de un pase sin movimiento. Elimina únicamente cambios temporales hechos por ti. Mantén intacta la mezcla principal.
4. Comprueba tres instantes, inicio, máximo y retorno. Si una perilla permanece quieta en el proyecto, déjala quieta. Si no se oye una diferencia o no hay registro, cambia la demostración o muestra la vista fija. Los medidores y formas de onda deben proceder de señal real.

## Un reloj para todo

Para BPM constantes en negras y compás N/D, un compás dura `B = 60 × N × 4 / (BPM × D)` segundos. En el proyecto de referencia la posición de compás es de base cero, aunque la regla arranca en 1. Para el cuadro n a F fps, usa `t = n/F`. Si la canción arranca en el compás interno A tras una introducción de I segundos, `bar = A + (t-I)/B`. En cada demo reinicia el mapeo con su propio origen. Con tempo o compás variable usa el mapa real del proyecto o los pares registrados de tiempo y posición.

Para MIDI normaliza los pasos por compás según el clip. La sesión de referencia usaba 16 en 4/4. Aplica offset, loop, transposición, swing y recortes efectivos antes de comparar. Calcula cada corte desde un origen absoluto. Usa intervalos semiabiertos y el primer cuadro con tiempo igual o posterior al inicio. Evita acumular redondeos. Valida el primer transitorio, una entrada intermedia y el final. Si hay deriva, revisa reloj y cuadros perdidos antes de ajustar la imagen. Nunca estires el máster para esconder un desfase.
