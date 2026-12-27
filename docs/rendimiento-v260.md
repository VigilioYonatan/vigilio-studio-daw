# Vigilio Studio v260 · Motor, carga y grabación

## Reproducción y DSP

En Rendimiento, elige **Preparar antes de Play** para proyectos densos. La caché guarda audio PCM estéreo a la frecuencia del motor. Un loop preparado repite la misma interpretación, incluidas las decisiones aleatorias. Para improvisar o modificar el timbre en directo, deja la pista sin preparar.

- **Alta carga** calcula el solapamiento de las copias de los osciladores. A partir de 48, en arreglos sin bucle y con cuatro o más hilos lógicos, prepara la ventana inicial de ocho segundos y adelanta los siguientes clips con un horizonte de 12 a 45 segundos. Ante presión del reloj pospone el trabajo. Con bucle prepara el tramo desde el cursor. Se excluyen clips de más de 30 segundos o más de 512 notas.
- La firma incluye notas, instrumento, automatización, tempo, semilla y revisiones de medios. Tras deshacer, una coincidencia de identificador por sí sola nunca autoriza reutilizar una toma. También deben coincidir el intervalo y la frecuencia.
- **DSP por bloques** es opcional. El AudioWorklet procesa subs senoidales mono y excitaciones modales estéreo de afinación fija. Cada banco tiene ocho salidas. Los parciales usan SIMD de doble precisión o las mismas ecuaciones escalares. Si no hay cupo, tiempo de preparación o compatibilidad se conserva el grafo normal. Las voces con expresión de altura, otras formas de onda y la exportación conservan su ruta habitual.
- Las voces deterministas simultáneas compatibles comparten generación con salidas independientes. Se reutilizan hasta 128 controles de ganancia desconectados por contexto. Los parámetros compatibles agrupan la misma rejilla temporal de modulación de nivel y corte en curvas. La reserva de curvas libres tiene un límite de 1 MiB.
- **Tiempo por módulo** informa de tiempos transcurridos de preparación, carga y tareas. El procesador informa de bloques activos y, cuando dispone de reloj, tiempo medio por bloque. Estas cifras no miden el porcentaje global de CPU ni el coste interno de cada nodo del navegador.

## Inicio y trabajo en segundo plano

La guía, el panel de entrada y el exportador WAV se cargan al primer uso o al anticipar su apertura. La inicialización de varios instrumentos, las ilustraciones y Reference Lab queda diferida aunque sus archivos sigan incluidos al arrancar. El coordinador limita las tareas en segundo plano a una o dos, prioriza el audio próximo y aplaza las tareas no urgentes durante la reproducción. La instalación sin conexión conserva los módulos diferidos, verifica su versión y limita las descargas concurrentes a cuatro.

## Grabar

1. Abre **Audio · Entradas y grabación** con clic derecho en Grabar. Usa auriculares. Selecciona entrada y, si el navegador admite cambiarla, salida del motor. Activa la entrada y confirma los niveles físicos.
2. Elige estéreo, canal izquierdo o derecho, o 2, 4 u 8 pistas mono de una misma interfaz. La captura separada exige que el navegador entregue los canales solicitados. No combina interfaces. Una entrada mono puede alimentar ambos lados en el modo estéreo normal.
3. **OFF** es el inicio seguro. **AUTO** permite escuchar la pista armada en reposo y durante la toma. **IN** conserva el retorno al cerrar el panel. El contorno del botón Grabar indica que la entrada está abierta. Pulsa **Desconectar** para liberarla. El ajuste de retorno está después de los efectos y la toma se guarda limpia.
4. La forma de onda muestra mínimos y máximos de entrada. El pico acumulado se expresa en dBFS. El indicador CLIP se activa si una muestra alcanza o supera la unidad.
5. **Punch** usa compases numerados desde 1. Sitúa el cursor antes de la entrada. El procesador delimita el intervalo en muestras. Si una pista ya contiene audio solapado, la toma nueva se protege en otra pista silenciada. Las pistas de una toma simultánea se pueden deshacer juntas.
6. Para calibrar conecta físicamente la salida de línea 1 a la entrada de línea 1. Desactiva el retorno directo y desconecta los altavoces. Confirma el cable y pulsa **Medir ida y vuelta**. Dos señales deben confirmar el mismo retardo antes de guardar la compensación. Repite la medición al cambiar de interfaz, salida o búfer.

La captura avanzada necesita AudioWorklet. Los bloques PCM se guardan progresivamente cuando hay almacenamiento disponible y se reconstruyen en memoria al finalizar. En navegadores sin AudioWorklet queda la grabación básica con MediaRecorder, cuyo formato depende del navegador.

## Evidencia y límites

Chromium, perfil heavy, 48 kHz, búfer informado de 80 ms, 128 pistas activas, tres copias de unison, 24 alturas repetidas, filtro y LFO. El escenario utiliza el sintetizador estándar, no el procesador opcional de sub y modos.

| Prueba | Tiempo de pared | Tiempo de audio | Cortes informados | PCM de preparación |
| --- | ---: | ---: | ---: | ---: |
| Síntesis en vivo | 12,030 s | 8,283 s | 240 ms | 0 MiB |
| Reproducción preparada | 30,004 s | 30,005 s | 0 ms | 187,5 MiB |

Preparar 128 clips tardó 5,057 s. Hubo 1.024 lecturas de caché en siete reutilizaciones del mezclador. En otra ejecución en vivo se registraron 720 ms de cortes. La deriva del reloj y el contador de cortes miden fenómenos diferentes. La carga extrema en vivo sigue excediendo la capacidad disponible. Los resultados son de pruebas breves con un navegador de pruebas.

- `node tools/test-offline-runtime.cjs` instala la aplicación en un subdirectorio y desconecta la red antes de volver a abrir la página y cargar la guía, el grabador y el exportador WAV.
- `node tools/test-runtime-record.cjs` usa señales sintéticas y salida silenciada. Cuatro entradas separadas de 9.011 muestras, rechazo de canales ausentes, prueba de retorno simulado de 25 ms y rechazo de silencio. Dos pistas de 33.103 muestras con deshacer conjunto en la prueba de interfaz. Verifica también el modo básico sin AudioWorklet. El error máximo de las 13 voces de prueba frente a las ecuaciones fue inferior a 8 × 10⁻⁸ tanto en SIMD como en escalar.
- `node tools/test-transport-load.cjs` permite establecer `VD_BASELINE_HTML` al HTML de la v259. Con los módulos actuales y esa base, la mayor diferencia de exportación observada en las últimas dos ejecuciones fue −119,7 dBFS. Activa `VD_AHEAD=1` para comprobar la ventana inicial de ocho segundos y la preparación de un clip posterior durante la reproducción. La prueba de ecualización dio diferencia cero a 44,1, 48 y 96 kHz.
- `node tools/test-large-session.cjs` con `VD_PROFILE=heavy`, `VD_LARGE=1`, `VD_ACTIVE=128`, `VD_CONTROL_SECONDS=5`. Usa `VD_LIVE_SYNTH=1` y `VD_SECONDS=12` para síntesis directa o `VD_LIVE_SYNTH=0` y `VD_SECONDS=30` para la preparación.

Quedan por comprobar interfaces físicas, cambio de salida real, latencia por cable, ocho entradas simultáneas de hardware y sesiones prolongadas.
