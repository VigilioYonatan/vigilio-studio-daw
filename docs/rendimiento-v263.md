# Vigilio Studio v263 · motor y pruebas

El selector **Rendimiento → Motor Synth · proyecto** se edita con el transporte parado y viaja en el paquete del proyecto. Los proyectos anteriores usan Auto.

| Modo | Uso |
|---|---|
| Auto | Síntesis nativa. Permite la opción existente de sub senoidal y percusión modal. |
| Legacy | Evita los bancos de voces opcionales del transporte. Las optimizaciones aritméticas comunes siguen disponibles. |
| Accelerated | Bancos A/B/C por bloques para notas programadas compatibles. |
| Accelerated + filtros ZDF | Añade un filtro de estado por voz para paso bajo, paso alto, banda y rechazo. Puede cambiar el timbre. |

Los bancos generan osciladores de afinación fija con interpolación cúbica y pesos estéreo por unison. Admiten modulación de nivel. El grafo conserva envolventes, efectos y encaminamiento. El teclado en directo, el glide, la afinación modulada, el morph continuo y las fuentes incompatibles siguen su ruta nativa. Comparar ataques, fase y sumas mono al cambiar de modo. Hay diferencias frente al oscilador nativo, especialmente en ataques dentro de un bloque.

Cada banco tiene ocho salidas. El límite en vivo es de 32 bancos por contexto, con retorno al motor nativo. En render se admiten hasta 256 bancos. Si se agotan las salidas al programar una sección, acortar la sección o elegir Auto. La caché de tablas finales tiene un máximo de 2 MiB por contexto. Los planes FFT, coeficientes y las memorias privadas de los procesadores se cuentan aparte.

Sin SharedArrayBuffer. El módulo SIMD se distribuye dentro de vigilio-synth-dsp.js. La ruta escalar sigue disponible sin SIMD. Sin AudioWorklet disponible los osciladores vuelven al grafo nativo. Los filtros ZDF son opcionales y se ejecutan en JavaScript. El detector True Peak acelera el cálculo FIR cuando existe el módulo en ese entorno. No se modifica el algoritmo del limitador.

En Arrangement las cadenas estáticas compatibles de EQ Eight, compresor y saturador se montan al solicitar la entrada de una pista inactiva. Los buses alimentados, las entradas de detectores, las pistas armadas y las cadenas moduladas conservan sus rutas. El objetivo es evitar trabajo antes de la primera fuente sin cortar colas.

## Mediciones breves

Chromium de pruebas a 48 kHz. 128 pistas con afinaciones y semillas independientes, tres voces de unison y LFO, sin preparar sintes. Duración de cortes informada por el navegador. Cada fila es una ejecución y puede variar con el equipo y el perfil.

| Activas | Perfil y motor | Inserts por pista | Tiempo real | Cortes |
|---|---|---|---|---|
| 16 | Live Accelerated antes de diferir | 3 | 12 s | 11 890 ms |
| 16 | Live Accelerated con 112 cadenas en espera | 3 | 12 s | 240 ms |
| 16 | Studio Auto | 3 | 12 s | 0 ms |
| 16 | Studio Accelerated | 3 | 12 s | 0 ms |
| 128 | Live Auto | 0 | 5 s | 4630 ms |
| 128 | Live Accelerated | 0 | 5 s | 4680 ms |

El mayor cambio medido proviene de diferir los inserts. La carga de 128 pistas activas todavía excede la capacidad de este equipo. Para sesiones densas se recomienda preparar sintes. Estas cifras no miden la interfaz física.

## Reproducción de las pruebas

Con Chromium y Playwright disponibles, desde la raíz del DAW en PowerShell.

```powershell
node tools/test-dsp-263.cjs
node tools/test-synth-parity.cjs
node tools/test-spectral-advanced.cjs
node tools/test-mastering.cjs
$env:VD_LARGE='1'
$env:VD_LIVE_SYNTH='1'
$env:VD_UNIQUE='1'
$env:VD_ACTIVE='16'
$env:VD_INSERTS='1'
$env:VD_PROFILE='studio'
$env:VD_ENGINE='accelerated'
$env:VD_SECONDS='3600'
node tools/test-large-session.cjs
```

Repetir con auto y live para contrastar motor y perfil por separado. La prueba de una hora imprime controles a los 15, 30 y 60 minutos. El heap de JavaScript excluye parte de la memoria de audio. Definir VD_MAX_CUT_MS y VD_MAX_CLOCK_DELTA_MS para exigir umbrales en un equipo dedicado.

La prueba de DSP compara FFT y True Peak contra JavaScript y los bancos con y sin SIMD a 44,1, 48 y 96 kHz. La de paridad compara reproducción, render y congelación con el mismo motor y exige que la modulación afecte al audio. Una prueba de compatibilidad con ocho compases, semilla fija y 26 pistas frente a 930ddb8 dio error máximo cero en el máster con entrada idéntica y 0,00000215 RMS en el proyecto completo. Es una muestra de compatibilidad limitada.

## Resultado prolongado en b66c982

La sesión de una hora **falló**. Perfil Studio con búfer de 40 ms, 16 pistas activas de 128, Accelerated, unison de tres voces y EQ Eight, compresor y saturador por pista. Cifras acumuladas desde el inicio de la medición.

| Minuto | Cortes según Chromium | Desfase del reloj | Heap JS | Bancos activos o pendientes |
|---|---|---|---|---|
| 15 | 0 s | 0,064 s | 33 MiB | 4 |
| 30 | 129,4 s | 75,264 s | 15 MiB | 2 |
| 60 | 1297,2 s | 742,227 s | 23 MiB | 2 |

Se procesaron 2857,792 segundos de audio en 3600,020 segundos reales. Los indicadores de cortes y desfase miden fenómenos diferentes y no se suman. El mezclador se reutilizó 715 veces. El contador de reutilización de ranuras de voces permaneció en cero durante este loop. En una verificación separada de diez notas cortas sucesivas se reutilizaron nueve ranuras y al finalizar se liberó el banco.

Al repetir en un navegador nuevo, el control en silencio de diez segundos tuvo cero cortes. Con los tres efectos activos, Accelerated registró 13,2 s de cortes en 30 s y Auto 6,36 s en 10 s. Accelerated sin inserts registró cero en 10 s. Auto con los sintes preparados y los tres inserts registró cero cortes pero 1,181 s de desfase en 10 s. El equipo compartía carga con otras aplicaciones. No se aisló una causa única.

A partir de esta medición las ejecuciones de 15 minutos o más fallan por defecto si hay cortes, faltan estadísticas o el desfase absoluto supera el mayor entre 200 ms y 0,5 ms por segundo solicitado. Los umbrales se pueden ajustar mediante las variables anteriores. Para contrastar cada inserto se admite VD_CHAIN con eq8, comp, sat o una lista separada por comas.

En cuatro ejecuciones de ocho segundos con Accelerated se midieron cero cortes con cada inserto por separado y 1,52 s con los tres encadenados. Esto señala un límite de carga conjunta. No permite atribuirlo a un efecto individual.
