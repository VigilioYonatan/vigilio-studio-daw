# Vigilio Studio v307 · Cambio de perfil de audio

Abre **Rendimiento de la sesión** en el indicador UI/RAM. Elige un perfil y pulsa **Aplicar y reiniciar audio**. Mientras el cambio esté pendiente, el perfil activo sigue visible. Si ya está aplicado, puedes usar **Reiniciar audio** para reconstruir el motor con la misma preferencia.

- Live prioriza el teclado. Balanced, Studio y Heavy solicitan 20, 40 y 80 ms respectivamente. Auto elige según la sesión. La baja latencia de grabación tiene prioridad.
- La latencia base procede de `AudioContext.baseLatency`. Multiplicarla por la frecuencia de muestreo da una equivalencia aproximada en muestras. No mide el búfer físico ni el tiempo de ida y vuelta de una interfaz. El navegador puede elegir otro valor.
- El arreglo en reproducción se interrumpe brevemente y vuelve desde la posición de pausa. Las colas de efectos y las notas tocadas en vivo pueden cortarse. Para grabar, configura el perfil antes de conectar la entrada.
- Durante una captura, exportación, calibración, preparación, reproducción de Session o escucha de referencia, termina esa operación antes del cambio. Si el motor de reemplazo falla al prepararse, se conserva el anterior.
- Si continúan los cortes, detén el transporte, haz clic derecho sobre una pista exigente y elige **Congelar Pista (Freeze)** (Ctrl+Alt+F). Descongela la pista para editar sus notas. Para escuchar el conjunto con los efectos puedes usar **Escuchar mezcla preparada**.

## Comprobación local

Ejecuta `node tools/test-audio-switch.cjs` con Playwright y Chromium. El argumento opcional es la ruta de un proyecto .vdawpack. La prueba trabaja en un perfil aislado, verifica señal en ambos canales del máster, cambios durante reproducción y pausa, rechazo, cancelación por Stop y diferencias entre latencia solicitada e informada. No comprueba la salida física.

Las pruebas complementarias son `test-playback-stability.cjs`, `test-runtime-record.cjs`, `test-academy-playback.cjs`, `test-release-assets.cjs` y `test-offline-runtime.cjs` en la carpeta `tools`.
