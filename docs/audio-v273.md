# Vigilio Studio v273 · verificación de audio

Pruebas de Chromium en Windows a 48 kHz. La carga usa 128 pistas, tres voces de unison por nota, afinaciones y fases independientes, filtro con drive y dos rutas LFO. En la prueba con insertos cada pista tiene EQ Eight, compresor y saturador. Las cifras dependen del equipo y del navegador.

## Ensayo de una hora

Se ejecutó durante el desarrollo con la optimización de EQ y antes del ajuste de retención de bancos. El control en silencio reprodujo 5,000 s en 5,001 s sin cortes. El ensayo completó los 3600 segundos de reloj y **falló** los límites de sincronía y cortes. Se reutilizó el mezclador 801 veces. Las 112 pistas fuera del bucle permanecieron aparcadas.

| Tiempo real | Desfase acumulado | Cortes acumulados | Heap JS puntual |
| --- | ---: | ---: | ---: |
| 15 min | 138,720 s | 8,64 s | 20 MiB |
| 30 min | 254,653 s | 26,08 s | 21 MiB |
| 60 min | 394,827 s | 71,04 s | 28 MiB |

El heap excluye memoria nativa. Estas tres lecturas no descartan fugas. Los cortes registrados y el desfase se miden por separado. El cambio posterior de retención de bancos se probó en sesiones cortas.

~~~powershell
$env:VD_LARGE='1'
$env:VD_LIVE_SYNTH='1'
$env:VD_UNIQUE='1'
$env:VD_ACTIVE='16'
$env:VD_INSERTS='1'
$env:VD_PROFILE='studio'
$env:VD_ENGINE='accelerated'
$env:VD_SECONDS='3600'
$env:VD_CONTROL_SECONDS='5'
node tools/test-large-session.cjs
~~~

## Ensayos cortos posteriores

| Condición | Búfer | Tiempo real | Reloj audio | Cortes | CPU navegador |
| --- | ---: | ---: | ---: | ---: | ---: |
| 16 en vivo con insertos | 40 ms | 15,039 s | 13,952 s | 0 ms | 2,347 |
| 128 en vivo sin insertos | 10 ms | 5,032 s | 1,664 s | 4580 ms | 2,351 |
| 128 preparadas sin insertos | 40 ms | 15,019 s | 15,019 s | 0 ms | 2,076 |

Con VD_CPU=1 se suman diferencias de tiempo de CPU de procesos Chromium estables durante la medición, expresadas en núcleos equivalentes. Se incluye trabajo de interfaz. Los tres escenarios difieren en carga y búfer. No permiten atribuir una reducción porcentual a una única optimización. Preparación de 128 pistas en 12,935 s con 187,5 MiB PCM. No se certifican 128 sintetizadores simultáneos en vivo.

## Cobertura

- Dos entradas físicas con señal en el medidor a 48 kHz, integrada y cámara USB. Sin retorno por cable ni medición de ida y vuelta. Grabación multicanal comprobada con señal de prueba.
- test-mix-console.cjs comprueba rutas de bus, envíos, racks, detectores y cancelación a 44,1, 48 y 96 kHz. Incluye comparación con la cadena de EQ completa. Cobertura acotada a los casos de prueba.
- test-synth-hd.cjs comprueba FM, atenuación de parciales altos y amortiguación ZDF. No mide todo el aliasing audible. test-instrument-motion.cjs verifica cambios durante notas y persistencia. test-brass.cjs verifica enlaces distintos por voz. El realismo musical requiere escucha.
- test-native-zones.cjs comprueba ambos bancos sintéticos, rangos, variantes, lectura de acordes y ajuste del techo en vivo. test-convolver.cjs verifica las cuatro rutas con impulsos antes y después de guardar. test-production-workbench.cjs verifica los cambios de acorde en tiempo de arreglo.
