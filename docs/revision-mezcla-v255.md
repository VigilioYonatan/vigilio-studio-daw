# Vigilio Studio v255 · Revisión de mezcla y calidad

## Correcciones verificables

- El medidor del máster utiliza el pico del motor de salida y distingue dBTP de dBFS. Los canales del mezclador integrado recorren las 256 muestras de cada lectura del analizador mono. Una ventana puede perder transitorios entre lecturas. Para medir el archivo completo usa el análisis de Mastering Lab.
- El pico retenido sigue la identidad de la pista. Una pista aparcada evita crear su analizador al abrir el mezclador. La consola deja de consultar reducción en filas fuera de vista.
- La matriz conserva fracciones de envío al cambiar polaridad, ganancia o modo mono. En la salida principal oculta los campos exclusivos de envíos. El editor valida el rango numérico antes de aplicar.
- Mastering Lab acerca los controles de la pestaña elegida en ventanas pequeñas. La exportación de prueba se bloquea ante cambios pendientes y vuelve a estar disponible al descartarlos si queda una medición válida.
- En Reference Lab los valores tonales heredan el color del tema. La selección mantiene el gráfico de diferencia y el cursor tiene un estado accesible que se limpia al cambiar de referencia.

## Compatibilidad y medición

Un paquete anterior de 32 pistas, de 60,43 segundos, se procesó sin escribir sobre el original. En el ensayo de seguimiento sobre v254, con VD_LEGACY_SEED=254, VD_BASE_COMMIT=280978f y VD_LEGACY_BARS=0, la diferencia en el proyecto completo fue 3,47 × 10⁻⁶ RMS respecto al HTML de v228 con recursos actuales. El máster recibió la misma entrada con diferencia nula. El proyecto sin fijar la semilla había superado el umbral de error de 10⁻⁵. Esta comparación no garantiza equivalencia de todos los proyectos.

El ensayo `tools/test-large-session.cjs` permite añadir VD_CONTROL_SECONDS para medir el mismo contexto sin pistas antes de reproducir. VD_MAX_CUT_MS incluye ahora el arranque. VD_MAX_CLOCK_DELTA_MS controla el desfase entre el reloj del contexto y el tiempo transcurrido. En Chromium a 48 kHz con 128 pistas preparadas, la prueba de 90 s con búfer de 40 ms registró 1880 ms de cortes y 9674 ms de desfase. La caché ocupó 187,5 MiB y el heap muestreado osciló entre 27 y 66 MiB.

Con Heavy y búfer de 80 ms, el control sin pistas dio cero cortes en 20 s. En 100,013 s de reproducción se registraron cero cortes y cero milisegundos de diferencia entre relojes. Se reutilizó el mezclador 25 veces. Este perfil agrega latencia y se selecciona antes de iniciar el contexto. Se conservan las preferencias y las voces, los efectos y el procesamiento originales.

En la repetición aislada de 300,005 s en Heavy se registraron cero cortes, 3 ms de diferencia absoluta entre relojes y 75 reutilizaciones del mezclador. El control previo sin pistas duró 10 s y tampoco registró cortes. Se prepararon 128 pistas en 2,917 s con caché PCM de 187,5 MiB. El heap de JavaScript bajó de 108 a 21 MiB y se mantuvo entre 21 y 39 MiB tras la primera lectura. Este indicador excluye memoria nativa. La prueba no demuestra ausencia de fugas a largo plazo.

Para repetir esta última prueba en un equipo sin otras cargas de audio, ejecutar `node tools/test-large-session.cjs` con VD_LARGE=1, VD_SECONDS=300, VD_CONTROL_SECONDS=10, VD_PROFILE=heavy, VD_MAX_CUT_MS=0 y VD_MAX_CLOCK_DELTA_MS=200.

## Cobertura

| Área | Evidencia y límites |
| --- | --- |
| Interfaz | `tools/test-engineering-ui.cjs` recorre las siete pestañas de la consola, las cuatro de Mastering Lab y Reference Lab. Comprueba los diez temas integrados a 1366 × 768, 320 × 660 y 390 × 844. Las 360 combinaciones pasaron las aserciones de geometría y cambio de paleta en Chromium. Se revisaron capturas seleccionadas. El tacto es emulado. |
| Medición | `tools/test-mix-console.cjs` incluye un impulso en la muestra 13, máster de prueba a −36 dBTP, pista inactiva, reordenamiento y cambio de polaridad sobre envío de 17,375 %. La prueba no identifica picos entre lecturas. |
| DSP | `tools/test-mix-precision.cjs` midió un residuo Mid/Side de 2,98 × 10⁻⁸. Pasaron las pruebas de ruteo a 44,1, 48 y 96 kHz, precisión de audio, A/B, cambios de limitador, análisis y exportación de prueba. |
| Entrega | Se validaron los controles comunes, la ayuda integrada de producción y las versiones de los 48 recursos de la aplicación. |
| Alcance | Los resultados de rendimiento son de una sesión sintética en el navegador con 128 pistas preparadas. Quedan fuera las interfaces de audio físicas, las sesiones de una hora y la síntesis simultánea sin caché. |
