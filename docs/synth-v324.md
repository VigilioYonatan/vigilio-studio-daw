# Vigilio Synth v324 · pruebas y uso

## Escuchar y editar

- En Banco busca **mseg**. Tide Glass y Gasket Pluck articulan dos ataques. Drift Canopy y Night Wake dibujan un segundo ascenso. Dash Roller y Axis FM marcan una respuesta breve. Se conservan los 174 identificadores anteriores y se añaden seis.
- Abre **ENV 1 → MSEG → Pulso**. Toca una nota larga, después una muy corta. Mueve un punto o escribe su tiempo y nivel. El valor de Curva afecta al tramo que llega al punto. Un valor negativo adelanta el cambio y uno positivo lo concentra al final. Al apagar MSEG recuperas el ADSR sin borrar el dibujo.
- El editor admite entre 2 y 32 puntos, de 0 a 16 000 ms. Parte de cero, permite subidas y bajadas y mantiene el último nivel hasta soltar. En ENV1 y los operadores, Release determina la duración de la caída y Curva Release su forma. La cola general limita la de los operadores. En legato sin reataque se conserva el comportamiento previo. El editor aplica el dibujo a las notas siguientes.
- **ENV 2–4** se asignan en Matrix. Prueba ENV2 → F1 Cut con el filtro encendido. El control mantiene el último valor. Los efectos compartidos siguen el reloj del clip y las fuentes de la voz siguen el inicio de cada nota.
- **Lab → Operadores** muestra seis filas de origen y seis columnas de destino. Activa el motor y sube el nivel de salida de OP1. Selecciona OP2 → OP1 y cambia FM, PM y RM. La barra de color indica profundidad. Los ciclos conservan retardo y filtro. Cada operador tiene su propio MSEG.
- En **Matrix → Modular** selecciona OP1 como fuente de un módulo Gain. La señal sale después de la envolvente individual y antes del nivel de salida del operador. Puedes bajar su Out a cero conservando la rama modular. La red admite 32 módulos con entradas de audio y control y retorno acotado. La ruta se calcula desde la última salida.

## Qué se verificó

| Prueba | Resultado y alcance |
| --- | --- |
| Persistencia | La prueba de interfaz añade y quita puntos, guarda ENV3 y OP1 en un proyecto .vdawpack y vuelve a cargarlo. La prueba de audio cubre Release anticipado, bypass, seis conexiones y tres tipos de modulación. |
| Matriz | 25 fuentes × 73 destinos × dos polaridades × seis instantes. Para cada destino se compararon 81 posiciones de ENV2 y tres renders, dos de control y uno con curva. Se usan configuraciones compatibles, por ejemplo una muestra de calibración para posición espectral. |
| Reproducción | Chorus con mezcla inicial cero y ENV2, sin pistas de automatización. Error relativo en vivo frente al render de 6,52 × 10⁻⁷ y diferencia nula al congelar en esta prueba. |
| Frecuencias | 528 tonos con WT, FM HD y PM HD, a 44,1, 48, 88,2 y 96 kHz. Residuo máximo por motor de −74,56, −68,24 y −67,67 dB, respectivamente. La prueba exige menos de −65 dB. |
| Banco | 180 configuraciones, frases y huellas de audio distintas. Pico máximo −2,09 dBFS en los ejemplos. |

La prueba de armónicos resta el promedio de ciclos completos. Detecta energía aperiódica o ajena a la serie esperada. Puede omitir alias que coincida con un armónico o con la periodicidad de la ventana. El análisis FFT adicional usa ventanas Hann de 300 ms y excluye dos bins a cada lado de cada armónico. Ambos son indicadores parciales. La cobertura excluye combinaciones arbitrarias de barridos, muestras y realimentación.

Los controles de frecuencia, nivel y panorámica admiten automatización interpolada en rutas compatibles. Cambios de tablas, curvas de distorsión y compresión multibanda se actualizan por pasos. Los interruptores y selectores de motor permanecen discretos. La validación de audio demuestra una respuesta medible para cada destino, sin garantizar modulación por muestra para todos.

## Rendimiento

Medianas de cuatro renders independientes de 250 ms a 48 kHz en Chromium. Se programaron notas de 200 ms en una cadena FM de seis operadores. Se eliminaron los nodos de multiplicación de amplitud sin ruta RM. La red pasó de 20 a 14 nodos contabilizados por voz en este caso.

| Voces | Antes | Primera pasada | Pasada final |
| ---| ---:| ---:| ---:|
| 32 | 65,95 ms | 60,00 ms | 62,85 ms |
| 64 | 125,50 ms | 113,00 ms | 113,85 ms |
| 128 | 264,55 ms | 234,15 ms | 228,95 ms |

La diferencia absoluta máxima entre muestras fue 0 en 45 tonos y 0,0000028611 en la prueba polifónica final. El orden de suma de Web Audio puede cambiar. Los tiempos incluyen la preparación de las voces. No representan un límite fiable de voces en vivo.

En 12 segundos del test de carga con 16 pistas distintas, FM HD, unison, efectos por voz y dos buses, el perfil Studio mostró 997 y 632 ms de cortes, frente a 1105 ms en la versión anterior. Heavy registró 664 ms. Con 16 pistas preparadas se registraron 19 ms y 48 aciertos de caché. Con ocho en vivo hubo 10 ms. Un control vacío con un búfer en bucle marcó 9 ms. Todas esas pruebas incumplieron el requisito estricto de cero cortes. No se restó el error del control. Usa la mezcla preparada para sesiones pesadas y verifica el dispositivo físico antes de grabar.

## Comparación con otros sintetizadores

- [Serum 2](https://xferrecords.com/products/serum-2) combina síntesis granular, espectral, tablas de ondas, arpegiador y secuenciador de clips. Vigilio tiene motores afines, arpegiador y edición MIDI. Queda pendiente demostrar equivalencia del flujo de clips y del enrutamiento de efectos. Se midió el VST3 local de Serum 2 en estado inicial.
- [Phase Plant](https://kilohearts.com/docs/phase_plant) permite grupos de generadores y modulación a frecuencia de audio entre generadores. Vigilio ofrece tres osciladores principales, seis operadores y una red de módulos con retornos controlados. Carece de la libertad general de agrupar generadores y conectar cualquier pareja.
- [Vital](https://vital.audio/) ofrece deformación espectral, reasignación de curvas y un servicio de texto a tabla de ondas. Vigilio permite editar armónicos y curvas. No se encontró un conversor equivalente de texto a tabla. La comparación de Vital y Phase Plant se limita a documentación.

### Medición local de referencia

Se probaron 220, 440, 880 y 1760 Hz en ambos sintetizadores. En los doce pares se identificó el pico esperado. A 48 kHz el residuo FFT fuera de los armónicos, en dB respecto a la energía total, fue el siguiente.

| Ajuste | 220 Hz | 440 Hz | 880 Hz | 1760 Hz |
| --- | ---: | ---: | ---: | ---: |
| Vigilio Basic Saw | −90,05 | −95,51 | −97,65 | −97,83 |
| Serum 2 inicial | −51,99 | −46,41 | −60,53 | −54,40 |

Los ajustes iniciales difieren en fase, procesamiento y forma de onda. El residuo incluye cualquier movimiento, ruido o diferencia de afinación. No permite clasificar la calidad ni aislar el aliasing de cada producto.

## Repetir las pruebas

Desde la carpeta del DAW, con Node, Playwright y Chromium. Usa Python y NumPy para la FFT. El parámetro opcional --serum requiere Pedalboard y la ruta del binario VST3 instalado. Los archivos de análisis se guardan fuera del proyecto. Para comparar dos versiones, ejecuta el mismo banco en la versión anterior guardando before.json en la misma carpeta.

```powershell
node tools/test-synth-mseg.cjs
node tools/test-synth-modulation-audio.cjs
node tools/test-synth-harmonics.cjs
node tools/test-synth-parity.cjs
node tools/test-synth-bank.cjs
node tools/test-release-assets.cjs
$results = Join-Path $env:TEMP "VigilioSynth-QA"
New-Item -ItemType Directory -Force $results
node tools/bench-synth-spectrum.cjs "$results/after.json"
python tools/analyze-synth-spectrum.py $results
```

Para las mediciones de carga sigue [SYNTH-QA](../tools/SYNTH-QA.md). Usa un solo proceso de medición a la vez.
