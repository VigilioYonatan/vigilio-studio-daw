# Comprobaciones de Vigilio Synth

Ejecuta desde el directorio del DAW con Node, Playwright y Chromium instalados. Cada prueba abre una sesión local independiente. Para medir carga usa un solo proceso de prueba a la vez. Conserva los resultados de todas las corridas, incluidos los fallos.

Para probar las envolventes multipunto, las rutas entre operadores, los efectos en Arrangement y la respuesta a distintas frecuencias consulta [las pruebas de v324](../docs/synth-v324.md).

## Audio e interfaz

```powershell
node tools/test-release-assets.cjs
node tools/test-synth-design.cjs
node tools/test-synth-parity.cjs
node tools/test-synth-engine.cjs
node tools/test-audio-precision.cjs
node tools/test-mix-automation.cjs
```

- Diseño comprueba FM y PM de precisión, comparación SIMD y escalar, energía fuera de los armónicos en una señal de prueba, filtros, resonancias, edición espectral, granular, colas, unison, estéreo, retorno, rutas modulares y persistencia. Las mediciones de aliasing dependen de los tonos y niveles ensayados.
- Paridad captura un segundo de PCM estéreo a 48 kHz antes del mezclador. Un AudioWorklet registra la reproducción con el reloj de muestras y entrega silencio a la salida. El test compara con la programación de exportación y de congelado sin ajustar el volumen a posteriori. Exige señal y un error RMS relativo inferior a 0,0001. El desplazamiento de 255 muestras solo se aplica en la comprobación específica de la rama directa de BODE con SSB alineado.
- El caso con BODE prueba mezcla desde cero y cambio de sentido. Otra cadena combina unison, FM, resonancias, distorsión multibanda, desplazamiento modular y envío paralelo. La comparación no cubre la interfaz física, el máster, el códec ni todos los presets.
- La comparación A/B iguala RMS sobre un segundo. El margen de pico incluye la cola. El tiempo de construcción de nodos y la mediana de render acumulado son métricas distintas. Ninguna representa el porcentaje de CPU de audio de un nodo.
- Para ampliar la regresión usa también los scripts de prueba de modular-rider, synth-precision, synth-hd, synth-timbre, synth-held, synth-drag, synth-browser y synth-bank en este mismo directorio.

## Alcance de los 40 puntos del sintetizador

| Puntos | Implementación revisada | Qué comprobar y qué queda fuera |
| --- | --- | --- |
| 1–2, 9 | Dos buses con envíos A/B/C y procesamiento compartido o por nota | Probar en synth-engine la independencia de los retornos, la ganancia y una cadena no lineal por voz. La lista de efectos de bus es limitada. |
| 3–6 | Frecuencias libres, Prism, seguimiento espectral y control de ruido y ataques | Probar tono y reconstrucción con entradas conocidas. La descomposición es una estimación espectral. |
| 7–8, 20 | Red modular, entradas CV y retorno con filtro y saturación | Hasta 32 módulos, conexiones hacia delante y retorno acotado. El retorno de prueba debe decaer y mantener muestras finitas. |
| 10 | Medidores de osciladores y copias de unison | MIX suma por índice las notas simultáneas. La caché de audio ya mezclada carece de esas señales individuales. |
| 11–14 | Warp espectral, formantes, distorsión por bandas y desplazamiento de frecuencia | Probar rechazo de banda lateral, reconstrucción de cruces y mezcla parcial. |
| 15–19 | Resonancias modales, granular, edición FFT, unison y movimiento estéreo | Probar la cola de grano, independencia entre canales y persistencia. El unison granular se controla con la nube de granos. |
| 21–25 | Bloques, SIMD, control de aliasing, cachés y reutilización de voces | SIMD cubre operaciones concretas. Los golpes modales programados solo se comparten con idéntico contexto, reloj, duración, nota, afinación y configuración, fuera de la modulación externa. Comprobar que silenciar una copia no corta otra. |
| 26 | Compensación en paralelo | Para Drive, Fold y Rectify a 4×, recuperar la rama directa restando la señal procesada al doble de la mezcla al 50 %. Comparar a 44,1, 48 y 96 kHz con la referencia retardada. |
| 27 | Medir módulos y Medir cadena | El primer botón ejecuta tres renders por módulo aislado y muestra la mediana con cuatro voces y entradas fijas a 48 kHz. El segundo mide el coste acumulado del preset. El porcentaje de CPU por nodo en vivo sigue pendiente. |
| 28–30 | A/B, aliasing y paridad | Comprobar también Chorus y BODE con cambio de sentido. La igualdad RMS no implica igualdad perceptiva. |
| 31–34 | Diagrama, mapa espectral, parciales y conversión de imagen a tabla | Probar entradas y salidas del diagrama con teclado o puntero y abrir la interfaz a 390 px. El mapa trabaja sobre capturas. |
| 35–37 | Biblioteca modular, cadenas FX y variaciones por semilla | Recuperar MAIN y buses, comprobar que se conservan osciladores y modulación, deshacer y rechazar nombres de efecto desconocidos. Las bibliotecas están en el navegador local. |
| 38–40 | Inspector, comparación espectral y diagnósticos | Aplicar rutas sin salida y revisar los avisos. Son reglas sobre la configuración y capturas concretas. |

## Carga de reproducción

En una sesión nueva de PowerShell, ejecuta estas pruebas por separado.

```powershell
$env:VD_STRICT='1'
$env:VD_SECONDS='12'
$env:VD_TRACKS='16'
$env:VD_BUSES='1'
$env:VD_DESIGN='1'
$env:VD_PROFILE='studio'
$env:VD_LIVE='1'
node tools/test-studio-load.cjs

$env:VD_LIVE='0'
node tools/test-studio-load.cjs

$env:VD_CONTROL='1'
node tools/test-studio-load.cjs
```

- LIVE en 1 exige síntesis en vivo. En 0 usa la preparación de alta carga y comprueba los aciertos de caché. El escenario anterior alcanza el umbral de 48 voces. BUSES activa dos retornos y DESIGN añade FM de precisión, movimiento estéreo, Warp, resonancias y procesamiento modular.
- CONTROL en 1 reemplaza el DAW por un búfer en bucle en una página vacía. Vuelve a 0 para medir el DAW. No se resta el resultado del control. Selecciona el mismo perfil para ambas ejecuciones.
- PROFILE admite live, balanced, studio y heavy. El modo auto usa la selección del proyecto y requiere desactivar CONTROL. Anota la latencia que aceptó el navegador en baseMs.
- Con STRICT, cada punto de control exige telemetría disponible, cero cortes, cero eventos tardíos y desfase absoluto inferior al máximo de 150 ms, dos latencias base y 1,5 ms por segundo transcurrido. Los extremos intermedios de desfase son diagnósticos. El desfase mide el avance de AudioContext frente al reloj de pared. No mide la diferencia entre dos pistas.
- Para estudiar estabilidad, sube VD_SECONDS a 3600. Una pasada corta no valida una sesión de una hora. Repite con el dispositivo de audio y el tamaño de búfer que usarás para grabar.
