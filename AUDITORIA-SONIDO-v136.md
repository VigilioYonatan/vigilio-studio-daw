# Vigilio Studio · auditoría de sonido y controles

## Resultado de la corrección · v137

Los doce grupos de incidencias reproducibles se corrigieron en el HTML. La tabla resume los renders de verificación con Chromium. El resto del informe conserva las mediciones **anteriores** como referencia.

| Ensayo | Resultado posterior |
| --- | --- |
| A, B y C, clásico y alta resolución | Diferencia relativa por orden de las notas inferior a 0,000001 en 44,1, 48 y 96 kHz. La voz completa A también pasó. |
| V-Sampler | RMS de 0 en el tramo excluido del WAV. La referencia completa conserva señal. |
| Gate y De-Esser | Con la señal fuerte, Gate a −6 dB dejó pasar la entrada y De-Esser a −12 dB redujo 9,68 dB. Con señal débil, Gate cerró y De-Esser no redujo. |
| Drum Rack | El manejador de MCP generó 4410 y 17640 muestras para 100 y 400 ms. Se verificaron también los extremos de 20 y 1800 ms. |
| Shaper 3B | Rampa 0,25 / 0,50 / 0,75 a 120 BPM y tras cambiar a 60, 180 o 6/8. El indicador comparte los tiempos del motor. |
| Delay | A 48 kHz, los impulsos aparecieron en las muestras 12000 y 18000 a 120 BPM, 8000 y 12000 a 180 BPM. Con Link a 120 BPM llegaron juntos en 12000. |
| BODE y FILTER FX | Mono In, Delay cero y Blur cero ya producen salidas distintas de sus referencias. FILTER FX publica cuatro tipos y F1/F2 mantienen siete. |
| V-Latin Bass y V-Cumbia Keys | Nivel redujo la fundamental y los dos armónicos en 13,98 dB. Attack ya altera Brass y Lead. |
| MIDI Arp | Rand permuta cada ciclo del acorde de forma reproducible. |

[Comparación original](media/osc-a-wt-audit.wav) · [Comparación corregida](media/osc-a-wt-corrected.wav)

**Compatibilidad.** No se migran los archivos guardados. Los pads clásicos mantienen su ruta anterior hasta que se modifique Pitch o Decay o se cargue un kit. Otros cambios de DSP se aplican al reproducir, así que conviene comparar mezclas antiguas con un render de referencia. En Rand el orden ahora está determinado por la posición, tono y velocidad de entrada. B→A sigue usando un modulador periódico independiente. Esta revisión no incorpora FM basada en audio granular.

## Diagnóstico anterior · 12 de diciembre de 2026 · Motor de 50ba1c7 · Guía v136

La prioridad es recuperar la previsibilidad del sonido. Un mismo bajo puede perder brillo según la nota que se generó antes. También encontré un recorte que deja pasar la muestra siguiente, dos detectores que pierden rango y diferencias entre editar un pad a mano y hacerlo con un agente. Los ensayos usan proyectos y señales temporales. Las observaciones siguientes corresponden a v136.

## Escucha la prueba de Vigilio Synth

[Escuchar cuatro notas del oscilador A](media/osc-a-wt-audit.wav) · WAV mono, 44,1 kHz, 5 segundos. Los cuatro fragmentos usan MIDI 48, WT Basic Shapes en posición 67, fase y RAND a cero, una voz, salida limpia, filtros apagados y la misma ganancia de escucha. La nota de preparación se recortó para que solo se oiga la nota de prueba.

| Inicio | Modo | Qué se hizo antes de MIDI 48 | Qué comparar |
| --- | --- | --- | --- |
| 0,00 s | Clásico | Contexto nuevo | Referencia |
| 1,25 s | Clásico | Se generó MIDI 96 en el mismo contexto | Se pierden armónicos agudos |
| 2,50 s | Alta resolución | Contexto nuevo | Segunda referencia |
| 3,75 s | Alta resolución | Se generó MIDI 96 | Igual a la tercera en esta prueba |

En el WAV, el armónico 16 de la primera nota mide aproximadamente −37 dBFS. En la segunda cae por debajo de −100 dBFS. La tercera y cuarta son idénticas muestra a muestra. Las cifras del análisis interno usan PCM flotante anterior a la conversión del ejemplo a 16 bits.

## 1. Osciladores A, B y C · prioridad alta

**Afinación.** Con seno, MIDI 69 y transposición de 0 y +12 semitonos, cada uno produjo 440 y 880 Hz en el render del Synth. La prueba de afinación pasó. El problema reproducible está en la forma de onda.

**Medición.** Comparé calcular primero la tabla de la nota grave con calcularla tras la aguda. La métrica es RMS de la resta dividido por RMS de la referencia. Expresa cuánto difieren las señales. Un 21,74 % aquí no equivale a perder ese porcentaje de calidad.

| Frecuencia de muestreo | WT clásico A, B y C | Alta resolución A, B y C |
| --- | ---: | ---: |
| 44,1 kHz | 23,41 % | 0,00 % |
| 48 kHz | 21,74 % | 0,00 % |
| 96 kHz | 11,48 % | 0,00 % |

El ensayo separado de la voz A completa a 44,1 kHz dio 23,36 % en clásico y cero en alta resolución. Así se descarta que el problema se limite a invocar el generador de tablas de forma aislada.

**Causa.** En [index.html](index.html), `computeMorphedBins` calcula el máximo de armónicos según la frecuencia. A 48 kHz y con los parámetros de la prueba, MIDI 96 admite 10 y MIDI 48 admite 32. En la ruta clásica, `table` puede devolver la misma entrada de caché para ambas notas. El cálculo de frecuencia de esa ruta tampoco suma el ajuste continuo Pitch que utiliza `voice`. La ruta de alta resolución calcula su propio límite. En la modulación B→A clásica se pasa 60 como referencia fija a la tabla de B.

**Solución propuesta.** Compartir entre la clave y el constructor un cálculo de frecuencia efectiva a partir de nota, octava, semitonos, Fine y Pitch. Incluir el máximo de armónicos en la clave. Añadir frecuencia o posición normalizada cuando el morph dependa de la frecuencia absoluta. Pasar la nota real al modulador B en esa ruta. Mantener la caché acotada por contexto y reutilizar tablas equivalentes. Evitar una tabla nueva por cada muestra de vibrato. Para un cambio de banco durante una nota sostenida, hacer una transición corta y comprobar que no introduce clics.

**Aceptación.** Repetir en ambos órdenes, con A/B/C, oscilador solo y B→A, y con cambio de octava o Pitch. Con fase fija, el error relativo del mismo modo debe quedar por debajo de 0,000001. Medir cuántas tablas quedan en memoria en un barrido. Para producir ahora, compara una copia con `oscQuality: 1` antes de congelar. No cambiaría todos los proyectos a alta resolución de forma automática.

## 2. V-Sampler · prioridad alta

**Prueba.** Creé un archivo de 200 ms, con silencio hasta 20 ms y un tono de 660 Hz desde ese punto. Seleccioné exactamente el 10 % inicial, sin loop y a la nota raíz. Debía oírse silencio. El RMS medido entre 22 y 48 ms después del disparo fue 0,2636. La nota fuera de la zona estricta sí dio cero.

**Causa.** En `triggerVInstNote`, la rama normal de zonas WAV calcula la duración recortada, pero llama a `src.stop` con un mínimo de 50 ms mientras reproduce el búfer completo. También hay tolerancias porcentuales para considerar que un recorte existe. El resultado depende de la duración, el recorte y la transposición. Esta prueba no usa la ruta especial de cortes de Bounce.

**Solución propuesta.** Para zonas sin loop, limitar la lectura en origen a los índices de inicio y fin reales. Usar el argumento de duración de [AudioBufferSourceNode.start](https://www.w3.org/TR/webaudio/#AudioBufferSourceNode) en segundos de búfer al iniciar la fuente y calcular por separado la duración audible según la velocidad. El apagado de la envolvente debe terminar en el primero de los dos límites, fin del contenido o fin de la nota con su release. Aplicar un fundido final de unas pocas muestras si hace falta, sin leer material posterior. Evitar duplicar el PCM de cada zona. Validar el bucle y su crossfade por separado.

**Aceptación.** Repetir con una señal solo después del corte, transposiciones de −12, 0, +12 y +24 semitonos, clips mono y estéreo, y cortes de 5, 20 y 49 ms. Para trabajar hoy, preparar una copia ya recortada si se necesita un ataque muy corto.

## 3. Gate y De-Esser · prioridad alta

Señal senoidal de pico 0,85, unos −1,41 dBFS. Para Gate usé 1 kHz y piso de −48 dB. Para De-Esser, 6,2 kHz en el centro de la banda y Amount al 80 %. La tabla mide ganancia de salida respecto a la entrada durante el último medio segundo. Un valor cercano a cero significa que la señal pasó sin reducción.

| Umbral | Gate | De-Esser |
| --- | ---: | ---: |
| −24 dB | +0,003 dB | −9,68 dB |
| −18 dB | +0,003 dB | −9,68 dB |
| −14 dB | −2,25 dB | 0 dB |
| −12 dB | −17,21 dB | 0 dB |
| −10 dB | −48,00 dB | 0 dB |
| −6 dB | −48,00 dB | 0 dB |

**Causa.** `getGateGainCurve` y `getDeEsserDuckCurve` sitúan el umbral en `10^(dB/20) × 0,637 × 8`. La curva del detector recibe una señal escalada y tiene un dominio limitado. Por encima de +1 se utiliza el último punto de la curva, según la [especificación de WaveShaperNode](https://www.w3.org/TR/webaudio/#WaveShaperNode). Cuando el inicio de apertura de Gate supera ese límite la puerta queda en el piso. Cuando el umbral del De-Esser alcanza el límite desaparece la reducción. Subir la entrada no recupera ese rango.

**Solución propuesta.** Compartir una única conversión entre el nivel detectado y el umbral, reservar margen para la rodilla y conservar resolución para señales débiles. Una opción es adaptar la ganancia de detección al umbral de modo que el punto de trabajo quede dentro del dominio y definir la reducción por exceso relativo en dB. Tratar la saturación del rectificador antes de aplicar esa ganancia. Actualizar tanto el grafo inicial como los cambios en vivo. No basta con recortar el deslizador.

**Aceptación.** Barrer nivel y umbral. Gate debe abrir al superarlo y De-Esser reducir en banda. Verificar silencio, piso, ataques, colas, Amount 0, bypass, modos de banda y ancho, reproducción y exportación. Mientras tanto empezar cerca de −36 dB y −24 dB respectivamente y ajustar según el material.

## 4. Drum Rack · prioridad alta para kits y agentes

Probé el manejador local de `drum.pad` en una copia desechable, sin enviar cambios por red. En un kick del rack predeterminado, 100 y 400 ms se guardaron como valores distintos. En ambos casos se generaron 8379 muestras, equivalentes a 190 ms a 44,1 kHz. Ocurrió lo mismo al construir kits DnB y Halftime con 190 y 380 ms. En el generador editable, 100 y 400 ms dieron 4410 y 17640 muestras en kick, snare y hat.

**Causa.** `synthPadPcm` pasa a `waveData` el modo editable cuando `dspVersion === 2`. El inspector activa ese modo al editar Pitch o Decay. El manejador de `drum.pad` y `applyDrumKitDefinition` escriben los valores sin activar esa ruta. Los modelos de `drum.design` y los pads con WAV siguen caminos diferentes. El ensayo compara la duración de la fuente sintetizada, previa a los fades, choke o gate del pad.

**Solución propuesta.** Centralizar la edición de Pitch y Decay para inspector, kits, automatizaciones admitidas y agentes. Activar el modelo editable al crear o modificar un pad clásico compatible. Conservar proyectos antiguos hasta edición explícita. Hacer coincidir el rango publicado por el agente con el del generador y evitar que un ajuste de nivel cambie de motor. Probar guardar, reabrir y deshacer. En un kit nuevo por MCP utilizar `drum.models` y `drum.design` antes de `drum.pad` para fijar el modelo.

## 5. Shaper 3B · prioridad alta con cambios de tempo

En volumen, modo transporte, profundidad y mezcla al 100 %, dibujé una rampa lineal de 0 a 1 con división 1/4. Medí la salida de una señal constante al 25 %, 50 % y 75 % del primer pulso posterior al cambio.

| BPM | Primer cuarto | Mitad | Tercer cuarto |
| --- | ---: | ---: | ---: |
| 120 constantes | 0,250 | 0,500 | 0,750 |
| 120 → 60 | 0,500 | 1,000 | 0,503 |
| 120 → 180 | 0,167 | 0,333 | 0,500 |

`scheduleShaperDevicesForTrack` obtiene los disparos a partir del mapa, pero calcula una duración fija con el tempo base. En sincronización musical conviene calcular el final de cada división con el mismo mapa que fija su comienzo. Si cambia el compás, recalcular la rejilla desde el evento correspondiente. Programar el salto entre fin e inicio de curva explícitamente para evitar una rampa involuntaria en el hueco. Mantener el modo en ms independiente del tempo. Verificar además el inicio a mitad de compás, el loop y los disparos MIDI. La rampa debe conservar las tres proporciones con una tolerancia de 0,01.

## 6. Efectos internos del Synth · controles ambiguos o inactivos

Probé cada módulo por separado en `graphFor` con dos señales distintas a izquierda y derecha, a 440 y 850 Hz. Se compararon los dos canales completos. El error RMS se redondeó a cuatro decimales y se cotejó con la conexión de los nodos.

| Control | Resultado | Intervención propuesta |
| --- | --- | --- |
| Delay · BPM | Con Sync activo, 90 y 180 BPM dieron la misma señal. Apagar y encender Sync tampoco cambió el resultado. | Guardar una división musical explícita por canal. Resolver su tiempo según tempo y subdivisión en creación, edición, Arrangement y exportación. Mantener ms como modo heredado. |
| Delay · R Time | En Stereo, con Link apagado, 100 y 450 ms a la derecha dieron el mismo resultado. L Time sí cambió la señal. En Ping-Pong R Time sí respondió con feedback. | Separar L y R antes de los retardos y reunirlos después. Mantener el cruce de realimentación en Ping-Pong. Verificar con impulsos por canal y ajustar el cálculo de cola. |
| BODE · Mono In | Con mezcla 100 % y desplazamiento de 30 Hz, cambiar el botón no cambió la salida. Cambiar Shift sí produjo diferencia. | Sumar 0,5 L + 0,5 R antes de la ruta procesada si el usuario activa Mono In. Definir si la rama directa conserva el estéreo. Probar con L y R en oposición. |
| BODE · Delay y Blur | Delay 0 se procesó como 12 ms y Blur 0 como 15. El código sustituye el cero por el valor inicial. | Distinguir cero de ausencia con `??`. Para el retardo, hacer coincidir el mínimo seguro de la realimentación con el mínimo mostrado. Distinguir el retardo musical de las 255 muestras de la ruta SSB. |
| FILTER FX | El selector y el catálogo exponen siete nombres. El contrato limita a 0–3 y solo existen LP, HP, BP y Notch en esa etapa. Un valor 4–6 forzado directamente en el grafo cae en LP. El editor normal acota el valor antes de usarlo. | Generar el selector y la lista MCP desde un catálogo de cuatro tipos. Conservar los siete de F1/F2. Añadir al validador una prueba de coherencia entre opciones y máximo. |

El filtro COMB de F1/F2 usa una ruta adelantada sin realimentación. Hay otro dispositivo específico, `combfb`, con realimentación. Es útil conservar ambos. El EQ medio respondió a la activación con −9 dB en 850 Hz. La opción de alinear la rama seca de BODE SSB existe en código y depende de `bodeAlignSsb`. No medí su rechazo de banda lateral.

## 7. Instrumentos regionales y herramientas MIDI

- **V-Latin Bass, modelo Synth.** Con nota MIDI 45 y velocidad 110, al bajar Nivel de 100 % a 20 %, la fundamental a 110 Hz cayó solo 5,76 dB. Los parciales a 220 y 330 Hz se mantuvieron. Una ganancia proporcional de 0,2 habría reducido todo unos 13,98 dB. En `triggerVInstNote`, la senoide depende del nivel, mientras que la sierra depende de velocity. Si Nivel significa volumen global, trasladar esa ganancia después de sumar ambas ramas y retirar el factor duplicado del sub. Si se desea ese cambio de timbre, exponerlo como balance y conservar un nivel independiente.
- **V-Cumbia Keys.** Con la misma nota de 700 ms, comparar Attack de 2 y 400 ms dejó sin cambios Brass y Lead. Se usan ataques fijos de 15 y 7 ms. Piano con el modo Attack activo, Accordion y Strings sí cambiaron. Mostrar el valor fijo o desactivar el control con una explicación hasta implementar una envolvente editable por modelo. Limitar los segmentos a la duración de nota y respetar el ajuste de compatibilidad de Piano y Organ.
- **Scale / Chord / Arp.** En la tríada de Do mayor, Rand y Up generaron los mismos ocho eventos, 60–64–67–60–64–67–60–64. Con séptima, Rand repitió 60–71–67–64. `applySingleMidiFx` usa un salto fijo de siete posiciones más la nota. Con siete opciones puede quedar fija una sola posición. Conservar ese recorrido como patrón heredado y añadir un orden pseudoaleatorio con semilla por clip, ciclo y evento. Dar la misma secuencia al exportar y al iniciar desde la mitad.
- **B→A.** Por lectura de `voice`, el modulador B es una fuente periódica construida aparte y la entrada FM llega al oscilador de A. Un WAV cargado en B no implica que sus granos o su audio completo sean la señal de modulación. Documentar la fuente y las combinaciones compatibles. Antes de ofrecer FM de muestras, comparar las salidas de A con un modulador de referencia y el modo específico de cada fuente. Es una limitación de arquitectura que requiere una prueba propia.

## 8. Qué se verificó y qué queda abierto

| Área | Cobertura y límites |
| --- | --- |
| Pruebas integradas | 8 de efectos, 5 de máster y 9 de integridad pasaron. Los siete renders básicos del Synth devolvieron señal con pico inferior a 1. Estos controles de nivel no validan por sí solos la fidelidad de un algoritmo. |
| Inserts de pista | Render con señal de prueba y verificación de números finitos en EQ Eight, Glue, Gate, De-Esser, Saturator, Transient Shaper, Track FX, Multiband 3B, Shaper 3B, Utility, V-Amp y Parallel Rack. No se midió cada combinación de sus parámetros. |
| Procesamiento adicional | Vocoder espectral con entrada auxiliar, Comb Feedback y Colour en Resonador y Resíntesis armónica con tríada produjeron señal finita. Pendiente comparar latencia, respuesta espectral, aliasing y transitorios con referencias calibradas. |
| Instrumentos | Prueba de salida para Guitar, Winds, Strings, Keys, Bass y Percussion. Pruebas específicas para Synth, Drum Rack, V-Sampler, Keys y Bass. No se evaluó el realismo acústico ni cada articulación o preset. |
| Edición y transporte | La prueba existente cubrió Play Clip por bus, selección, loops, cancelación, render estéreo, Mixer, sesión de 50 pistas y edición en 3/4, 6/8 y 4/4. El caso de 50 pistas mide aislamiento de la preescucha, no polifonía máxima. |
| Skill musical | La tabla ahora incluye 533 parámetros de 27 familias. Se agregó la explicación pendiente de Play Clip y se sincronizó el texto incluido. Se contrastaron IDs, tipos, límites, pasos, valores iniciales, opciones válidas y banderas publicadas. Se capturaron las escrituras solicitadas al portapapeles dentro de la página de prueba, sin modificar el portapapeles del sistema. |
| Fuera de alcance | No se hizo una escucha ciega, un ensayo de estrés en tiempo real, una sesión con interfaz de audio externa ni una certificación de todos los navegadores. No se usaron proyectos, carpetas ni credenciales personales. |

## Repetir y cerrar cada incidencia

Las pruebas corrieron en Chromium 159.0.8154.6 con Playwright. Los renders son locales. Para repetirlas desde el directorio del DAW, con Node.js y Playwright Chromium instalados, ejecuta los siguientes comandos. Si Playwright reside en otro directorio, `VD_PW` acepta la ruta al módulo.

```sh
node tools/audit-sound.cjs
node tools/audit-sound.cjs --strict
node tools/test-musical-skill.cjs
node tools/test-clip-preview.cjs
```

El modo normal de la auditoría genera JSON. Revisa `findings` incluso si el proceso termina correctamente. El modo estricto falla si se reproduce alguna de las incidencias comprobadas. Los casos repetidos por frecuencia, oscilador o modelo corresponden a la misma causa. El indicador para Rand es una prueba de ejemplo y debe acompañarse de varias semillas cuando se implemente. La opción `--example` genera el WAV corregido y conserva el anterior. La opción `--sync` de la prueba de Skill vuelve a incrustar el Markdown en el HTML.

Para cada cambio de sonido conviene guardar primero una referencia de proyectos antiguos, incorporar la corrección por dispositivo y verificar la reapertura, la reproducción y el render. Si el resultado cambia intencionadamente, mantener una ruta de compatibilidad y ofrecer una actualización explícita del sonido. Los instrumentos de la prueba se inyectan solo en la página aislada. El DAW de uso normal no ejecuta el banco de ensayos.
