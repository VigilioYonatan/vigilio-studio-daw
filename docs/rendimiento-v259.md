# Vigilio Studio v259 · Edición, mezcla y memoria

## Qué cambia al trabajar

- **Edición.** Un gesto de fader crea una entrada de historial. Deshacer y rehacer comparten páginas sin modificar. El límite por pila es de 80 estados y un presupuesto estimado de 32 MiB de JSON compartido, conservando al menos el último estado. Este cálculo excluye el coste de los objetos del navegador.
- **Autoguardado.** Se agrupan cambios durante 350 ms y se solicita otro guardado a los 4 s si continúa el gesto. Al cerrar, espera la confirmación para cambios importantes. Un cierre forzado puede perder la última edición pendiente.
- **Recuperación.** Hasta seis revisiones confirmadas. Si otra pestaña publicó una revisión posterior, guarda una copia aparte de tus cambios antes de volver a cargar. Se evita sobrescribir automáticamente el trabajo de la otra pestaña.
- **Mezcla.** Cambia nivel, panorámica, envíos simples, bandas de EQ y medición PRE/POST sin volver a arrancar el transporte. Las modificaciones de rutas, latencia o estructura de efectos pueden necesitar reconstrucción.
- **Escucha por bloques.** Actívala para escuchar material largo compatible. El DAW confirma primero el guardado de la sesión y recupera los canales completos al volver a editar. Deja suficiente memoria libre para ese regreso y para finalizar tomas largas.

## Implementación y límites

### 1–6 · Historial y persistencia

La raíz, cada pista y cada grupo de 32 clips son páginas independientes. Se comparan también los cambios hechos sobre objetos existentes, incluidas las notas MIDI. Guardar o recuperar un estado puede requerir recorrer el proyecto. El primer estado, una reorganización grande o una raíz pesada siguen siendo costosos.

Un Worker conserva la copia anterior y recibe las páginas modificadas. La primera revisión y los puntos de control consolidan el proyecto. Entre ellos se almacenan hasta cinco revisiones incrementales. En una [transacción de IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB) se verifica la revisión, se comprueban las referencias a medios y se actualiza el registro. La restauración aplica las revisiones en orden. La ruta atómica anterior sigue disponible para medios nuevos y entornos sin Worker. Una sesión grande puede omitir la copia rápida síncrona en almacenamiento local.

### 7–13 · Mezclador

- En reproducción de arreglo se crean las bandas necesarias y se conectan las restantes cuando cambian. Se difieren los envíos simples en cero sin automatización, modulación ni retardo pendiente. Se conserva la preparación de rutas con compensación de latencia.
- Se desconectan salidas de pistas compatibles sin señal inmediata hasta programar su primera fuente. Se protegen entradas armadas, buses, detectores y procesadores con posibles colas. Se reutiliza el grafo en repeticiones compatibles.
- El mezclador y su vista dividida conservan posiciones y montan controles cerca de la ventana visible en proyectos de más de 24 canales. La consola flotante y la matriz usan ventanas de filas para listas grandes. Permanecen elementos ligeros para conservar desplazamiento y foco.
- Bancos de hasta 16 entradas en AudioWorklet acumulan picos L/R y energía por bloque, con actualizaciones cercanas a 25 Hz. Si falla AudioWorklet queda el analizador mono. La medición de canal indica picos de muestra. Para medir picos entre muestras usa el medidor de mastering.

### 14–20 · PCM y almacenamiento

- En escucha por bloques se usa [acceso a OPFS en un Worker](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemSyncAccessHandle), con alternativa en IndexedDB. Los canales son Float32, con transferencias de hasta 1 MiB por canal. La lectura anticipa el bloque siguiente. El anillo tiene 64 posiciones y un objetivo de 16 MiB, con ventanas de 2 s. El audio incompatible con este recorrido, por ejemplo una transformación compleja, conserva la ruta normal.
- El presupuesto de cachés suma 128 MiB de revisiones, el tamaño de preparación elegido y 64 MiB adicionales. Se cuentan también los bloques en espera y las formas de onda de varias resoluciones. Se descartan entradas regenerables por caché y antigüedad. Los medios editables, las voces activas y la memoria nativa del navegador pueden superar ese presupuesto.
- La grabación PCM escribe lotes desde 65 536 fotogramas. Se conserva cada lote hasta confirmar la escritura. Si falta cuota, se mantiene en RAM. Al parar se reconstruye la toma para edición. Los temporales se eliminan al cerrar normalmente. Un cierre abrupto puede dejar temporales y una toma inconclusa no tiene recuperación garantizada.

## Cómo medir

En la raíz del paquete, con Chromium y Playwright disponibles, ejecutar `node tools/test-incremental-session.cjs`, `node tools/bench-session-edits.cjs`, `node tools/test-transport-load.cjs` y `node tools/test-release-assets.cjs`. Para medir carga en PowerShell ejecutar por separado las dos configuraciones de `test-large-session`.

```powershell
$env:VD_PROFILE='heavy'
$env:VD_LARGE='1'
$env:VD_CONTROL_SECONDS='5'
$env:VD_ACTIVE='128'
$env:VD_SECONDS='60'
$env:VD_LIVE_SYNTH='0'
node tools/test-large-session.cjs
$env:VD_LIVE_SYNTH='1'
$env:VD_SECONDS='12'
node tools/test-large-session.cjs
```

### Registro local en Chromium

Medianas de siete ediciones tras una de calentamiento, 128 pistas, 8 192 clips y 98 304 notas. El guardado total incluye la parte síncrona. El tiempo de historial corresponde a registrar el estado antes de editar.

| Operación | v258 | v259 |
| --- | ---: | ---: |
| Registro para deshacer | 43,7 ms | 12,2 ms |
| Inicio síncrono del guardado | 82,2 ms | 13,7 ms |
| Confirmación de guardado | 282,1 ms | 30,4 ms |
| Estados retenidos de 8 | 4 | 8 |

El ensayo independiente de EQ produjo diferencia cero a 44,1, 48 y 96 kHz. La exportación del proyecto de prueba frente al HTML v258 tuvo una diferencia máxima de 0,00000114, dentro del umbral 0,00001. La captura sintética conservó 147 456 fotogramas en tres lotes. Se verificó lectura de 96 000 fotogramas y regreso a edición. No se utilizó un micrófono físico.

### Reproducción a 48 kHz, perfil pesado y búfer de 80 ms

| Pistas de arreglo | Tiempo real | Cortes acumulados según Chromium | Diferencia reloj real menos audio |
| --- | ---: | ---: | ---: |
| 32 sintetizadores en vivo y 96 suspendidos | 12,034 s | 0 ms | −6 ms |
| 128 sintetizadores preparados | 60,023 s | 0 ms | −9 ms |
| 128 sintetizadores en vivo | 12,025 s | 6 400 ms | 4 990 ms |

La preparación de las 128 pistas llevó 4,911 s y 187,5 MiB de PCM. El mezclador se reutilizó 15 veces en esa prueba. Con las 128 sintetizando en directo se registraron 26 eventos tardíos. Para esa carga conviene preparar las capas que ya no se están tocando. La síntesis en vivo sigue siendo un límite. Estas lecturas corresponden a ensayos locales breves en Chromium sin interfaz y dependen del equipo. El indicador de cortes y la diferencia de reloj son métricas distintas.

El ensayo de carga comprueba la estructura del grafo y la caché. Para exigir además un máximo de cortes y desfase, define `VD_MAX_CUT_MS` y `VD_MAX_CLOCK_DELTA_MS` antes de ejecutarlo.
