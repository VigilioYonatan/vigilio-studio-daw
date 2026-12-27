# v278 · Escucha de mezclas densas

El panel de rendimiento permite preparar Loop, Selección o Arreglo completo con el mismo render de máster que la exportación a 32 bits flotantes. La frecuencia es la del contexto de salida. La copia se conecta a la salida final antes de Control Room, evitando una segunda pasada de efectos. El control de repetición incluye la cola elegida (0, 2, 4 u 8 segundos). Se repite el PCM completo, por lo que una cola insuficiente puede producir una discontinuidad al volver al inicio.

La ventana ofrece preparación, cancelación, pausa, búsqueda y repetición. Cerrar libera la referencia al PCM y cancela el trabajo pendiente. Una operación de audio nativa puede terminar después del cierre. Para limitar la memoria, se reservan de forma estimativa 32 bytes por cuadro y se admiten como máximo 32 millones de cuadros. El límite se calcula con el presupuesto de preparación. Los buffers internos del navegador y los efectos pueden consumir memoria adicional.

La reproducción directa sigue utilizando el mezclador. Las rutas estables de nivel y frecuencia de corte de las voces por bloques resuelven una vez los destinos y reutilizan el valor de un LFO compartido en cada instante. Se mantienen la cuadrícula de tiempo y la ruta general de modulación.

## Mediciones de Chromium

128 sintes con tres voces de unison, afinación individual y LFO, perfil Studio, motor acelerado, 48 kHz. Los tres efectos de cada canal fueron EQ Eight, compresor y saturador a 4×. Las dos últimas filas usan un render de cuatro segundos más dos segundos de cola en repetición.

| Escenario | Preparación | Reloj real | Reloj de audio | Cortes |
| --- | ---: | ---: | ---: | ---: |
| 128 directos sin insertos | 0 | 10029 ms | 3157 ms | 6360 ms |
| 16 directos con efectos | 0 | 10024 ms | 8597 ms | 0 ms |
| 128 sintes preparados, efectos en vivo | 9188 ms | 10024 ms | 1448 ms | 6480 ms |
| Mezcla preparada con efectos | 29150 ms | 12081 ms | 12080 ms | 0 ms |
| Mezcla preparada con efectos | 46941 ms | 60002 ms | 60000 ms | 0 ms |

Los tres primeros casos incumplen el objetivo de sincronía. La optimización de curvas por sí sola no demuestra una mejora de capacidad. La variabilidad entre ejecuciones impide extrapolar estas cifras al hardware del usuario. La prueba larga de esta revisión dura un minuto y utiliza 2,2 MiB de PCM final. No mide el máximo de memoria durante la preparación.

## Verificación

- En tools/test-large-session.cjs usar las variables de audio-v277.md y definir VD_MONITOR_MIX=1, VD_ACTIVE=128, VD_INSERTS=1, VD_SECONDS=60, VD_MAX_CUT_MS=0 y VD_MAX_CLOCK_DELTA_MS=150. Se comprueban señal no silenciosa, avance del reloj, cortes, búsqueda y limpieza.
- tools/test-audio-278.cjs compara las curvas de corte y nivel con el planificador general y comprueba cancelación, invalidación y cierre. La copia PCM debe dar error cero. Una segunda exportación independiente con cuatro sintes admite un error absoluto inferior a 0,00001. Se observó alrededor de 0,0000024. La tolerancia para renders separados es distinta de la igualdad exacta exigida al copiar el máster.
