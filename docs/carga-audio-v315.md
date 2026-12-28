# Vigilio v313–315 · Reproducción con carga alta

## Cómo usarlo

1. Para mezclar, revisa el perfil activo en UI/RAM. Heavy aumenta el margen a costa de latencia. Aplica el perfil antes de medir.
2. En proyectos densos con Vigilio Synth, prueba **Alta carga**. El anticipo empieza con los primeros segundos y prepara clips compatibles mientras avanza el transporte. Al editar, el trabajo pendiente queda invalidado. Un clip sin preparación válida se procesa en vivo.
3. Para reducir el trabajo durante Play, detén el transporte y prueba **Smart Freeze** en las pistas compatibles. Si escasea la memoria, usa la escucha desde disco para las impresiones largas. Vuelve a edición para recuperar el audio en memoria.
4. Al congelar hasta un efecto, deja suficiente tiempo para que decaigan las repeticiones y reverberaciones. Si la cadena depende de una entrada externa, conserva esa parte en vivo.

## Alcance

- **v313**. El anticipo progresivo requiere al menos cuatro procesadores lógicos y, en bucle, una duración superior a 12 segundos. Se recalcula por vuelta. El navegador distribuye los contextos de render. Hasta dos workers revisan copias del PCM preparado. La grabación y la presión de recursos tienen prioridad.
- **v314**. La estimación de caché incluye frases y bloques de disco. El presupuesto se reduce bajo presión de memoria y protege el audio editable. No representa toda la RAM del proceso. La escucha por bloques admite impresiones continuas compatibles de al menos 12 segundos en estéreo a la frecuencia del contexto, sin mapa de tempo ni dependencias externas incompatibles.
- **v315**. Los insertos aptos esperan hasta la primera entrada. En EQ dinámico se respeta la posición de los detectores. Para retirar el mezclador se suman las colas en serie y se toma el máximo de las ramas paralelas. Las rutas complejas conservan un margen más amplio.

## Verificación

Ejecuta `node tools/test-audio-277.cjs` y `node tools/test-predictive-audio.cjs` desde el repositorio. Cubren anticipo lineal y en bucle, render paralelo, saturación, EQ, colas, validación de PCM, lectura de bloques y restauración de dos pistas. Los resultados de cancelación solo describen los casos ensayados.

En Chromium silenciado con Flow Natural V5, 26 pistas y 580 clips, Heavy a 48 kHz y Smart Freeze, se registraron 162,23 s de avance de audio y 0 ms de cortes. La preparación previa duró unos 19,35 s. El informe tras Stop marcó cero fuentes, voces y mezcladores activos. Para comparar otras máquinas hay que mantener el proyecto, perfil, frecuencia y preparación. Esta medición no certifica la salida física ni el rendimiento de sesiones largas.
