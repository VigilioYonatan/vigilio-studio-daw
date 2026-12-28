# Vigilio v319 · Acompañamiento automático

## Uso

Abre **UI/RAM → Protección automática de sintetizadores**. La opción viene activada y se puede desactivar con el transporte detenido. La preferencia queda en este navegador. El proyecto conserva sus pistas MIDI, patches, mezclador y motor de voces. La exportación sigue usando los instrumentos del proyecto.

Al iniciar Arrangement, si hay al menos ocho pistas de Vigilio Synth sin silenciar ni congelar y el análisis de notas audibles estima 96 voces simultáneas de oscilador, Vigilio puede invertir unos segundos en generar audio estéreo a la frecuencia del contexto. El cálculo cuenta Unison y suma inicios y finales simultáneos. Es una estimación previa al MIDI FX, sin contar colas de release. El indicador muestra los clips preparados. Se puede elegir la caché automática de 64 a 256 MiB o fijar un máximo manual. La memoria necesaria para el mezclador, los recursos y los contextos de render se contabiliza aparte.

Se conserva la ruta en directo para la pista seleccionada al programarla, el sintetizador abierto, las pistas armadas y los clips incompatibles. Un cambio de selección durante una nota ya lanzada no corta la reproducción. Las ediciones se validan al volver a programar el clip. La preparación automática se omite en grabación, baja latencia, Session, preescuchas, saltos de posición, mapas de tempo y escucha desde disco. Preparar manualmente o elegir Alta carga tiene prioridad. El acompañamiento admite un subconjunto de patches y rutas de modulación. Las fuentes externas, las fases aleatorias sin semilla, Noise, los racks, la expresión por nota y los efectos internos de sintetizador se excluyen del plan automático.

La preparación usa el render existente antes de los insertos del canal. Conserva la frecuencia, el motor, el número de voces y el oversampling. Un arranque con demasiados instrumentos activos o pocos clips compatibles puede seguir produciendo cortes. Para revisar una sesión con efectos muy pesados, usa **Escuchar mezcla preparada con efectos**.

## Verificación

- **test-auto-backing.cjs** valida exclusiones, invalidación por edición, armado, selección, apagado y las curvas de nivel de Unison y frecuencia de corte frente al programador general.
- **test-synth-vector-voices.cjs** compara el núcleo de Unison SIMD con la referencia escalar en 495 combinaciones de banco, cantidad de voces y tamaño de bloque. Las variantes experimentales que ralentizaron algunos bancos se descartaron.
- **test-large-session.cjs** separa VD_AUTO_BACKING=1, la preparación manual y VD_LIVE_SYNTH=1. Este último desactiva explícitamente la protección para medir la síntesis íntegramente en vivo. Usa un solo modo por ejecución.

~~~powershell
$env:VD_LARGE='1'
$env:VD_UNIQUE='1'
$env:VD_PROFILE='heavy'
$env:VD_CPU='1'
$env:VD_CONTROL_SECONDS='4'
$env:VD_AUTO_BACKING='1'
$env:VD_SECONDS='3600'
$env:VD_MAX_CUT_MS='0'
node tools/test-large-session.cjs
~~~

## Resultados locales

El ensayo de 60 minutos falló los límites de reloj y cortes. Se usó Chromium silenciado con 128 pistas independientes, sin insertos de canal adicionales, a 48 kHz, Heavy, 80 ms, 127 clips preparados y una pista activa en vivo. Preparación de 3164 ms y 186,04 MiB de PCM. El tramo repetido duró cuatro segundos.

| Tiempo | Cortes acumulados | Desfase del reloj | Memoria JS puntual |
| --- | ---: | ---: | ---: |
| 15 min | 4475,3 ms | 3501,3 ms | 29 MiB |
| 30 min | 6346,4 ms | 5250,8 ms | 24 MiB |
| 60 min | 8932,1 ms | 7678,4 ms | 16 MiB |

Hubo 898 reutilizaciones del mezclador, un solo mezclador simultáneo y cero eventos tardíos. El control inicial de cuatro segundos con silencio registró 10 ms de cortes. Los contadores no identifican la causa de cada interrupción ni certifican la salida analógica. La prueba de v318 usó otra distribución de voces y preparación completa, por lo que no permite atribuir la diferencia a la nueva versión.

Con VD_LIVE_SYNTH=1 y la protección desactivada, una prueba de 12,009 s registró 3,707 s de avance de audio y 69 eventos tardíos. Los 128 sintes simultáneos totalmente en vivo siguen fuera del rendimiento sostenible en este equipo. La preparación reduce el trabajo en tiempo real a cambio de tiempo de arranque y memoria.

Las comprobaciones de curvas y SIMD cubren los cálculos evaluados. No certifican equivalencia completa para todos los instrumentos ni timbres.
