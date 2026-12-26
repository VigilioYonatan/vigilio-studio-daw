# Revisión interna de Vigilio Studio v254

## Mezcla y análisis

La consola mide el pico de salida en los canales visibles. Ganancia presenta picos y RMS por etapa. Son ventanas de 4096 muestras leídas cada 125 ms, con huecos posibles entre lecturas. Para evaluar el máximo del archivo completo usa el análisis previo a la exportación. La matriz distingue las salidas principales y los envíos, con la compensación del plan actual en muestras. Fase muestra la correlación de las sumas mono de las dos pistas elegidas.

El historial de Mastering Lab admite flechas, Mayús y los extremos Inicio y Fin. El perfil del limitador enseña techo y margen configurados. En Reference Lab el cursor permite comparar picos de A y B tras el ajuste de escucha en 320 intervalos. El tiempo se cuenta desde el principio de la comparación. El cursor de lectura deja intacta la reproducción.

## Alcance de las pruebas

Se usó Chromium con Playwright. Las pruebas táctiles son emuladas. No se evaluó una interfaz de audio física.

- `node tools/test-engineering-ui.cjs` recorre diez temas en siete vistas a 1366 × 768, 320 × 660 y 390 × 844. Comprueba límites de ventana, desbordamiento horizontal del panel, paleta de cabeceras y reposo de los medidores. La tabla conserva desplazamiento interno. Define VD_SHOTS para guardar capturas. Hubo revisión visual manual de una selección.
- `test-mix-console.cjs` comprueba valores de fader, rutas, compensación y cancelaciones a 44,1, 48 y 96 kHz. La planificación de 150 canales midió 0,08 ms por cálculo en la última ejecución. Esa cifra excluye audio y dibujo.
- `test-mix-precision.cjs` midió un residuo Mid/Side de 2,98 × 10⁻⁸. `test-device-surfaces.cjs` con VD_COMPARE_INDEX apuntando al HTML de v253 produjo 81 de 90 renders exactamente iguales. El error máximo absoluto fue 1,1921 × 10⁻⁷, por debajo del umbral de 10⁻⁶.
- Pasaron también las pruebas de mastering, precisión de audio, automatización, estabilidad de reproducción, paquetes, controles, documentación integrada y versión de los 48 recursos de la aplicación.

## Reproducción y memoria

Ejecutar `node tools/test-large-session.cjs` con VD_LARGE=1, VD_SECONDS en segundos y VD_MAX_CUT_MS=0 para exigir cero interrupciones. El escenario mide 8192 clips al editar y 128 pistas preparadas al reproducir en bucle a 48 kHz. La memoria de JavaScript se registra cada 10 segundos y excluye parte de la memoria nativa del navegador. La caché PCM se mide aparte.

Con otras pruebas simultáneas, en 300,015 s se registraron 38,84 s de interrupciones y el reloj de audio quedó 45,727 s por detrás. Hubo un único mezclador, 187,5 MiB de PCM y el heap pasó de 105 a 22 MiB. Se ejecutó durante el desarrollo antes de las correcciones finales de interfaz. No se considera una aprobación de estabilidad bajo carga concurrente.

En la repetición aislada de 70 s la caché tardó 4,932 s en prepararse y volvió a ocupar 187,5 MiB. El heap osciló entre 27 y 78 MiB. Se observaron 400 ms de interrupciones y 6,432 s de diferencia entre relojes, sin eventos tardíos comunicados por el programador. El objetivo de cero cortes queda pendiente. El tiempo de audio del navegador no equivale a una medición de la tarjeta de sonido. Los resultados no cubren 128 sintetizadores sin preparación ni sesiones de una hora.

## Compatibilidad

Se utilizó un paquete local de 32 pistas y 60,43 s sin modificar el archivo. `node tools/test-master-legacy.cjs` recibe su ruta por MASTER_LEGACY y compara el HTML anterior y el actual con los recursos externos actuales. VD_BASE_COMMIT permite elegir la revisión base. VD_LEGACY_SEED fija la variación en memoria y VD_LEGACY_BARS limita el tramo. Sin opciones se conserva la prueba completa original.

El máster sobre la misma entrada canceló exactamente frente a v228. En el proyecto completo sin fijar semilla el residuo RMS fue 0,07735 y excedió el límite de 0,00001. Con semilla 254, los primeros cuatro compases (7,11 s) dejaron 3,47 × 10⁻⁷ RMS frente a v228 y 3,56 × 10⁻⁷ frente a v253. El ensayo corto no permite atribuir toda la diferencia a la aleatoriedad ni certificar todos los proyectos.

Al repetir los 60,43 s completos con semilla 254 frente a la versión inmediata anterior (21671e7), el máster sobre entrada idéntica canceló exactamente y el residuo del proyecto fue 3,4024 × 10⁻⁶ RMS, por debajo del límite de 10⁻⁵. El máximo absoluto fue 0,000104. Esta prueba no implica identidad bit a bit.
