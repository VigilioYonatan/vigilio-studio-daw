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

## Vista de interpretación

Cuando interesen los instrumentos o se pida ocultar automatizaciones, pliega únicamente los carriles en la copia visual. Mantén activas las curvas, rutas, moduladores, envíos y efectos del proyecto. Si compones capturas, calcula las filas a partir de las alturas visibles y recorta juntos cabecera y contenido. Recalcula la cámara vertical al retirar carriles. Revisa también la portada desenfocada y retira los indicadores de automatización añadidos en edición. Si se pide explicar diseño sonoro, muestra solo el gesto pertinente durante esa toma.

## Movimiento que parece una sesión real

Ancla la cabecera de pistas y mueve el contenido horizontal dejando margen delante del cursor. Elige un único comportamiento durante la frase, por ejemplo seguimiento con el cursor al 40 % del ancho útil. Respeta los extremos del proyecto. Conserva regla, nombres y playhead alineados al mover o plegar grupos.

### Batería fija durante la mezcla

1. Localiza por identificador la pista que contiene el patrón. Con Drum Rack, pliega sus pads y conserva la fila de las notas. Si hay varias pistas de batería, elige la que mejor marque el pulso. Evita fijar un bus vacío. Si la sesión carece de batería deja el espacio para los instrumentos.
2. Reserva una fila justo debajo de la regla. Su nombre y altura en pantalla permanecen fijos al desplazarse verticalmente. Sus clips avanzan en horizontal con el mismo origen, zoom y reloj que el resto del arreglo. Traza un solo cursor sobre todas las filas.
3. Excluye la pista fijada de la lista que se desplaza. Resta la altura de la regla y de esa fila al calcular el espacio disponible. Si compones la vista con capturas, conserva juntos los nombres y sus clips. Hazlo solo en el montaje y respeta las rutas y el audio de la sesión.
4. Comprueba un golpe, un silencio y un cambio de grupo. Mantén visible la batería incluso cuando la fila contenga un hueco. Durante los solos de la introducción puedes encuadrar directamente la fuente que suena.

### Seguimiento de las demás pistas

Busca la fila que entra usando su posición visible después de plegar los grupos. Si ya está en cuadro, deja quieto el encuadre vertical. Si está fuera, desplaza juntos encabezados y clips durante una transición musical. Para distancias cortas prueba medio compás con aceleración y frenado suaves. Para recorrer varias filas empieza antes y alarga el movimiento. Evita saltos por cada nota, zoom digital, temblor añadido, cursores flotantes y menús que se abren solos. Conserva los colores, bordes y proporciones del DAW.

### Prueba de naturalidad

Mira primero diez segundos sin sonido. ¿Puedes seguir el cursor, leer el nombre de la pista y localizar la herramienta sin que la cámara la persiga? Reproduce después con audio. La entrada debe explicar el cambio de plano. Si la vista salta aunque la frase continúa, alarga la toma. Si un medidor se mueve durante un silencio, comprueba primero colas y retornos reales. Si una gráfica se repite idéntica en dos frases distintas, vuelve a extraerla de su fuente. Ante un cuadro congelado recupera la toma original o repite el tramo. Evita interpolar letras, notas o perillas con generación de cuadros.

## Vigilio Synth

En cada toma deja claro qué se mueve y qué se oye. Escucha la pista aislada y dentro de la mezcla. Elige el cambio que mejor explique el sonido. Evita repetir el recorrido de WT POS en cada aparición. Si el synth regresa, busca una segunda acción audible o muestra la interpretación MIDI.

| Qué se oye | Qué mostrar y verificar | Rótulo breve en pantalla |
| --- | --- | --- |
| Cambia el carácter de la onda | Oscilador activo, recorrido de la tabla y posición | `OSC A · WT POS` |
| El bajo se abre y se cierra | Filtro activo en la ruta del bajo, curva y frecuencia de corte | `FILTER 1 · CUTOFF` |
| Se ensancha un lead | Varias voces de unísono y cambio audible de desafinación | `OSC B · DETUNE` |
| El filtro se mueve al ritmo | Ruta, destino y velocidad o profundidad que realmente cambia | `LFO 1 · RATE` o `LFO 1 → CUTOFF` |
| El tono se desliza | Curva de bend de la pista junto a las teclas MIDI | `PITCH BEND` |
| Cambia el ataque de la nota | Envolvente asignada y un nuevo disparo para oír el ataque | `ENV 1 · ATTACK` |

**Rótulo obligatorio para cada gesto.** Escríbelo dentro del video, en la franja del plugin. Usa el módulo y el parámetro reales en inglés. Mantén el texto desde que empieza el gesto hasta que se percibe su resultado. Si son acciones sucesivas, cambia el rótulo con cada una. Si dos controles actúan juntos, resume en una línea, por ejemplo `WT POS + CUTOFF`, con los módulos visibles. Muestra un valor actual solo si lo leíste del control, con su unidad real. Nunca conviertas un porcentaje en Hz sin conocer la curva. Muestra la curva y su indicador solo si la edición incluye automatizaciones. Reserva el cursor de arrastre para un gesto registrado.

**Ejemplo de Get Lost.** Durante la demo del bajo se ve el oscilador, se arrastra Cutoff mientras cambia WT POS y se sigue el pitch bend sobre el teclado. El cursor señala el filtro. La posición de tabla lleva su propio indicador. Si en móvil se pierden los controles, divide la toma en dos planos estables y conserva el audio continuo. Con una sola voz de unísono, descarta Detune si no cambia el sonido. Aplica el mismo criterio a Resonance, Drive y cualquier otra perilla.

### Captura y escucha de control

1. Confirma que el módulo está activo, recibe señal y el parámetro cambia el sonido. Para WT POS verifica que la tabla tenga más de un estado. Guarda pista, módulo, parámetro, valor inicial, rango, unidad y automatización previa.
2. Obtén el centro de la perilla visible con Playwright, inicia el arrastre, mueve progresivamente y suelta. Registra tiempo, posición del puntero y valor leído después de cada movimiento. Conserva capturas de la curva y el control. Si el navegador no registra la flecha, dibújala solo en las coordenadas registradas, descontando recorte y escala. No dupliques el puntero.
3. Graba el audio resultante o reproduce los valores registrados en una copia de la automatización y exporta desde el mismo instrumento. En versiones con `serum:Apos` normalizado usa `(valor - mínimo) / (máximo - mínimo)`. Verifica que los valores se lean en la voz y que el render difiera de un pase sin movimiento. Elimina únicamente cambios temporales hechos por ti. Mantén intacta la mezcla principal.
4. Compara a igual nivel la misma frase con y sin cada gesto, manteniendo los demás controles iguales. Si el patch usa fase aleatoria o ruido, una diferencia entre archivos por sí sola no demuestra el efecto. Comprueba en el MP4 el inicio, el punto de mayor cambio y el final de cada gesto. Si una perilla permanece quieta en el proyecto, déjala quieta. Si no se oye una diferencia o no hay registro, cambia la demostración o muestra la vista fija. Los medidores y formas de onda deben proceder de señal real.

## Un reloj para todo

Para BPM constantes en negras y compás N/D, un compás dura `B = 60 × N × 4 / (BPM × D)` segundos. En el proyecto de referencia la posición de compás es de base cero, aunque la regla arranca en 1. Para el cuadro n a F fps, usa `t = n/F`. Si la canción arranca en el compás interno A tras una introducción de I segundos, `bar = A + (t-I)/B`. Mantén ese reloj durante la demo si continúa la frase. Solo cambia de origen ante un salto musical real. Lleva por separado los tiempos de cada archivo fuente y los del montaje. Con tempo o compás variable usa el mapa real del proyecto o los pares registrados de tiempo y posición.

Para MIDI normaliza los pasos por compás según el clip. La sesión de referencia usaba 16 en 4/4. Aplica offset, loop, transposición, swing y recortes efectivos antes de comparar. Calcula cada corte desde un origen absoluto. Usa intervalos semiabiertos y el primer cuadro con tiempo igual o posterior al inicio. Evita acumular redondeos. Valida el primer transitorio, una entrada intermedia y el final. Si hay deriva, revisa reloj y cuadros perdidos antes de ajustar la imagen. Nunca estires el máster para esconder un desfase.
