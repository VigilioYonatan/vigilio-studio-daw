# Vigilio v310–312 · Diagnóstico y preparación del Arrangement

Abre UI/RAM y despliega **Carga de instrumentos**. El indicador de actividad localiza el compás con más ataques escritos de las pistas MIDI audibles incluidas en el análisis. El compás de cada fila indica el inicio del clip con mayor promedio de ataques. El máximo de notas simultáneas se calcula por clip, antes de arpegios, Groove, Unison y colas. Se omite ese cálculo en clips con más de 512 notas. El panel incluye insertos activos y el tiempo acumulado de preparación de nodos y voces cuando hay datos. Este tiempo no mide CPU de procesamiento. El historial conserva hasta 30 lecturas por reproducción y separa tareas de interfaz, cortes de salida recientes y deriva del reloj.

## Preparar pistas

1. Detén Play. Si vas a mezclar, elige Heavy y pulsa Aplicar y reiniciar audio. Inspecciona el perfil activo. Vuelve a baja latencia antes de grabar.
2. Comprueba los nombres y la memoria prevista. Pulsa **Smart Freeze** para preparar el lote o **Freeze** en una fila compatible. Cancelar descarta el lote. Deshacer revierte el lote completo y el menú contextual permite descongelar una pista.
3. Los instrumentos se imprimen en estéreo a 48 kHz en coma flotante de 32 bits antes del mezclador. Los insertos de pista y buses se siguen procesando en directo. La pista conserva los clips MIDI. No se cambian los controles de síntesis, oversampling o polifonía. La frecuencia del dispositivo de salida puede diferir de la impresión.
4. Si la preparación falla o no se ofrece, conserva la ruta original. Para escuchar un arreglo que sature los efectos, usa Escuchar mezcla preparada.

El lote requiere dos candidatas como mínimo. Ordena por arco avanzado, densidad y unison estimado. Limita el número según pistas candidatas, con un máximo de doce, 128 MiB de PCM en total y 180 s por pista con cola. El presupuesto no incluye el contexto offline, historial o buffers de trabajo. Una cola activa puede requerir un segundo render de cuatro segundos de cola en vez de dos. Si sigue activa se rechaza el lote. También se rechazan señales ausentes y valores no finitos.

Se omiten pistas armadas, silenciadas, impresas, clips solapados o desordenados y análisis parciales. Los racks compatibles usan la ruta continua de capas del editor. El lote parte de pistas con notas propias. Las pistas que solo reciben capas pueden requerir Freeze individual. En Drum Rack se comparte el estado de choke entre clips y se evitan salidas de pad independientes, capas y envíos de pad.

## Reutilización

La caché de preparación de Synth por clip se conserva. Se incluye la semilla de render entre sus dependencias. Smart Freeze conserva hasta 32 MiB y 128 frases temporales, sin añadir la caché al archivo del proyecto. Solo intenta separar frases con semilla de render explícita, más de 2,1 s entre clips, inicio en muestra entera y final en silencio digital. La ruta continua se mantiene para racks, automatizaciones activas, expresión MIDI, moduladores, zonas multisample y material con continuidad. Una fuente sin semilla explícita puede variar entre renders. No se activa una semilla a espaldas del usuario.

Se admiten para reutilización por frases V-Chicha Guitar, Woodwinds, Brass, Andes Winds y Strings, Cumbia Keys, Latin Bass, Percussion y Sampler compatible. Synth y V-Guitar Pro presentaron diferencias en la prueba de separación de frases. Se preparan como una toma continua al igual que Piano, Orchestral Strings y Drum Rack. Las regiones no se sustituyen durante Play. Los cambios de proyecto y memoria pueden invalidar la caché.

## Validación

Desde la raíz del DAW con Playwright disponible, ejecuta en serie

- node tools/test-smart-regions.cjs
- node tools/test-string-load.cjs
- node tools/test-acoustic-release.cjs
- node tools/test-midi-racks.cjs
- node tools/test-release-assets.cjs

Para una copia local define VD_SECONDS, VD_PROFILE=heavy y VD_SMART_FREEZE=1. Ejecuta node tools/test-project-playback.cjs con la ruta al paquete. El contador de Chromium es una medición por software. No certifica la interfaz física ni garantiza cero cortes con otros proyectos. Las pruebas de cancelación cubren configuraciones específicas y no demuestran equivalencia para todos los presets.

Resultados locales durante el desarrollo en Chromium con salida silenciada

- Flow Natural V5, copia de 26 pistas y 580 clips. Heavy, 48 kHz y 80 ms de latencia base. Cinco pistas preparadas en 19,7 s. La prueba de 162,21 s registró 0 ms de interrupción y 60 ms de diferencia máxima de reloj. Los contadores de voz, fuentes y mezcladores regresaron a cero. Esta medición precede a los últimos ajustes de diagnóstico y comprobación de muestras.
- En el caso sintético de cuerdas en vivo sin preparar se observaron 10 ms de interrupción. La comparación de audio por ventanas midió aproximadamente −111 dB de residuo relativo.
- En la prueba de regiones, nueve familias reutilizaron dos frases y una tras editar la segunda. Se compararon ambas salidas de 13 casos con sus impresiones continuas. No se hizo una prueba de 60 minutos.
