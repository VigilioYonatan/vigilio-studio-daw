# Motor, anticipo y mezcla · v275–277

## Cambios y garantías comprobables

- v275. Núcleo SIMD para tres voces de unison con fase de doble precisión, interpolación cúbica y el mismo orden de suma. El resto conserva la ruta general. El AudioWorklet recorre las posiciones ocupadas y conserva los bancos vacíos durante su ventana de reutilización.
- v276. Hasta cuatro contextos offline en paralelo antes de Play y dos durante el anticipo, según los recursos declarados por el navegador. El navegador decide la asignación de CPU. En acelerado y ZDF se agrupan hasta cuatro pares estéreo por contexto al inicio y dos en marcha. Se exige la misma duración en muestras y se limita el coste del grupo. Una excepción multicanal permite reintentar individualmente.
- El anticipo lineal requiere Alta carga, alcanzar el umbral y al menos cuatro procesadores lógicos. El arranque cubre ocho segundos. La cola comprueba la presión del reloj, el presupuesto PCM, la vigencia del proyecto y la firma de cada clip. Cancelar impide publicar resultados pendientes. Un render nativo en marcha puede tardar en liberar recursos. El presupuesto PCM no incluye toda la memoria nativa de los contextos.
- v277. FFT de EQ Eight bajo demanda, filtros neutros de Saturator diferidos hasta su primer uso y búsqueda de dispositivos de automatización solo para rutas que la requieren. El estimador indica los insertos activos de las pistas candidatas. Se conservan el oversampling, las rutas de fase antiguas y los efectos en vivo.
- El audio preparado precede a los insertos. No cubre la improvisación MIDI. Para reducir trabajo de efectos en directo se puede congelar las pistas ya decididas. Mantener editables las necesarias para grabación y monitorización.

## Medición local

Chromium de prueba, 48 kHz, perfil Studio de 40 ms, 128 pistas independientes, unison 3 y modulación, bucle de cuatro segundos. Una ejecución por escenario de diez segundos después del arranque. Los cortes son la diferencia del contador del navegador en ese intervalo. El test corto informa los fallos de rendimiento sin fallar por defecto.

| Escenario | Cortes v274 (ms) | Cortes v277 (ms) | Reloj de audio v277 (ms) | Tiempo real v277 (ms) |
| --- | ---: | ---: | ---: | ---: |
| 16 en vivo con EQ, compresor y saturador | 1160 | 0 | 9947 | 10013 |
| 128 preparadas sin insertos | 0 | 0 | 10016 | 10021 |
| 128 en vivo sin insertos | 6240 | 6280 | 3389 | 10043 |
| 128 preparadas con los tres insertos | sin medir | 5920 | 1579 | 10010 |

Preparación sin insertos de 12705 a 9464 ms, 187,5 MiB PCM en ambas. Se usaron 32 contextos para 128 pares, sin reintentos. Con los tres insertos hubo además 360 ms de cortes al arrancar. Las pruebas individuales de cinco segundos con 128 pistas preparadas registraron 360 ms de cortes con EQ Eight, 3320 con compresor y 3280 con saturador. Son mediciones breves con variabilidad del host. No certifican estabilidad prolongada ni rendimiento de una interfaz física.

## Reproducción de las pruebas

Ejecutar node tools/test-large-session.cjs con VD_LARGE=1, VD_CPU=1, VD_UNIQUE=1, VD_PROFILE=studio, VD_ENGINE=accelerated, VD_SECONDS=10, VD_CONTROL_SECONDS=0. Variar VD_ACTIVE entre 16 y 128, VD_LIVE_SYNTH=1 para forzar síntesis directa o 0 para preparar, VD_INSERTS=1 para los tres insertos o 0 para ninguno. VD_CHAIN admite eq8, comp o sat por separado. Para exigir límites usar VD_MAX_CUT_MS y VD_MAX_CLOCK_DELTA_MS.

node tools/test-audio-277.cjs compara pares agrupados frente a individuales a 48 kHz y ZDF a 44,1 kHz, filtros neutros, carriles activos, FFT, presupuesto, cancelación y anticipo. Error máximo observado de 0 en ambas comparaciones PCM. node tools/test-dsp-263.cjs midió una diferencia máxima entre SIMD y escalar de 2,69 × 10⁻⁷ o menor. Estas comparaciones se limitan a los casos del test.
