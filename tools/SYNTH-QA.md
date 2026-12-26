# Comprobaciones de Vigilio Synth

Ejecuta desde el directorio del DAW con Node, Playwright y Chromium instalados. Cada prueba abre una sesión local independiente. Para medir carga usa un solo proceso de prueba a la vez. Conserva los resultados de todas las corridas, incluidos los fallos.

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
