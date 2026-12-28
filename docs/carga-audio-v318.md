# Vigilio v316–318 · Margen de reproducción

En **UI/RAM → Rendimiento de la sesión**, observa las filas durante Play. Las tres mediciones se reinician al arrancar Arrangement o Session y mantienen su última lectura al detener.

| Indicador | Cómo leerlo |
| --- | --- |
| Margen justo / atraso máximo | El primer número cuenta eventos programados desde 30 ms antes hasta 20 ms después de su hora. El segundo es el mayor atraso que superó 20 ms. Un evento con poco margen todavía puede sonar a tiempo. |
| Gráficos · coste / intervalo | Media móvil del tiempo de dibujo de dispositivos y pausa mínima entre actualizaciones, en ms. El refresco real también depende de la pantalla. |
| Disco · lecturas / tandas | Bloques entregados al programador y veces que este se reactivó para procesarlos. Solo cuenta solicitudes pendientes de reproducción, sin las precargas iniciales ni los aciertos de caché. |

## Qué cambia

- **v316**. En Arrangement con anticipo adaptativo, un evento con poco margen puede añadir 25 ms de preparación como máximo una vez por segundo, hasta 750 ms en total. El motor reduce el margen al recuperar estabilidad. Las entregas simultáneas desde disco comparten una reanudación por pasada. Al retirar la pasada se cierran los generadores en espera y se ignoran las respuestas antiguas.
- **v317**. Si dibujar dispositivos resulta costoso repetidamente, el intervalo mínimo pasa gradualmente de 32 a 96 ms. Al bajar la carga vuelve en pasos de 16 ms. Puede verse menos fluido el analizador del instrumento. El cursor, los medidores de mezcla, la escritura de automatización y el procesamiento de audio conservan sus ciclos.
- **v318**. Los contadores distinguen las llegadas ajustadas de los cortes que registra el navegador. No miden el consumo de CPU del controlador de audio. Para evaluar una sesión, contrasta las tres filas con cortes, reloj y fuentes activas.

## Pruebas reproducibles

Ejecuta los siguientes archivos con Node y Playwright desde la raíz de Vigilio Studio.

- **tools/test-transport-load.cjs** comprueba el orden de ocho entregas simultáneas, cancelación de lecturas antiguas, margen adaptativo, recuperación gráfica y reutilización del mezclador. VD_BASELINE_HTML permite comparar una exportación con otra versión del HTML en el mismo entorno.
- **tools/test-predictive-audio.cjs** usa dos pistas congeladas, lee bloques estéreo desde almacenamiento y comprueba el regreso a edición muestra a muestra.
- **tools/test-project-playback.cjs** recibe una ruta local .vdawpack. Para repetir la prueba de bucle usa VD_SECONDS=162, VD_PROFILE=heavy y VD_SMART_FREEZE=1. El informe incluye los tres indicadores junto con el reloj, cortes y recursos tras Stop.

## Resultado de la sesión prolongada

La prueba de 60 minutos **no pasó**. Se ejecutó en Chromium silenciado a 48 kHz con el perfil Heavy de 80 ms, 128 pistas de sintetizador preparadas, sin insertos adicionales, y un loop de cuatro segundos. No representa 128 sintetizadores calculados en directo. El cambio posterior en la validación de lecturas de disco grandes no interviene en esta ruta en memoria.

| Minutos | Cortes acumulados | Retraso del reloj de audio | Heap JS puntual |
| --- | ---: | ---: | ---: |
| 15 | 959,9 ms | 899,4 ms | 19 MiB |
| 30 | 999,3 ms | 943,9 ms | 19 MiB |
| 60 | 3882,6 ms | 3047,0 ms | 42 MiB |

La preparación tardó 3,1 s y ocupó 187,5 MiB de PCM. Se registraron 115 200 usos de clips preparados, 899 reutilizaciones de mezclador, un máximo de un mezclador y cero eventos tardíos. Se superaron los límites de 1800 ms de desfase y cero cortes. La memoria JS no incluye el audio nativo. El control inicial de tres segundos en silencio registró 10 ms de cortes. No permite atribuir todos los fallos al controlador ni a la aplicación.

~~~powershell
$env:VD_PROFILE='heavy'
$env:VD_CPU='1'
$env:VD_CONTROL_SECONDS='3'
$env:VD_LARGE='1'
$env:VD_SECONDS='3600'
node tools/test-large-session.cjs
~~~

En Flow Natural V5 con cinco pistas preparadas y 26 en total, la prueba de 162 s completó el primer cambio de vuelta con cero cortes y cero eventos tardíos. La prueba de exportación estéreo de transporte frente al HTML de v309 midió picos de diferencia de −120,14 y −120,10 dBFS. Los tres casos de EQ diferido devolvieron diferencia cero. Son mediciones de esas configuraciones concretas.

## Control de salida

Con VD_SECONDS=60 y VD_PROFILE=heavy o studio, ejecuta node tools/test-default-output.cjs. La prueba usa el contexto de Vigilio con la salida predeterminada de Chromium sin silenciar el navegador. Envía ceros, sin usar el micrófono ni cambiar el volumen del sistema. Lee el reloj de salida y comprueba el contador de interrupciones. Si el navegador no expone el contador, la comprobación no puede pasar.

El control de un minuto registró 9,9 ms de cortes en Heavy y 10 ms en Studio. Ambos incumplieron el objetivo de cero cortes incluso sin música. Esta prueba no mide la salida analógica, no incluye loopback y no identifica por sí sola la causa de los cortes de la sesión larga.

## Escucha con efectos

Como alternativa para revisar un arreglo denso, detén el transporte y abre **UI/RAM → Escuchar mezcla preparada con efectos**. Selecciona el rango, incluye la cola y prepara la escucha. Si editas la mezcla, vuelve a prepararla para escuchar los cambios.

Con 128 sintetizadores de fase y afinación independientes, EQ Eight, compresor y saturador por pista, preparar cuatro segundos más dos de cola tardó 45,55 s. La reproducción en repetición duró 60,05 s y registró 0 ms de cortes durante esa ventana. El contador entre el inicio de la preparación y los primeros 400 ms de Play sumó 20 ms. La prueba completa no pasó el umbral de cero cortes. No se puede distinguir en esta medición si los 20 ms se produjeron antes de que sonara la mezcla.

~~~powershell
$env:VD_PROFILE='heavy'
$env:VD_SECONDS='60'
$env:VD_LARGE='1'
$env:VD_UNIQUE='1'
$env:VD_INSERTS='1'
$env:VD_MONITOR_MIX='1'
$env:VD_MAX_CUT_MS='0'
$env:VD_MAX_CLOCK_DELTA_MS='200'
node tools/test-large-session.cjs
~~~
