# Vigilio Studio v266 · Convolución, Warp y muestras

Desglose de la entrega según los tres objetivos acordados. Los proyectos anteriores conservan sus cadenas y ajustes. Ningún canal recibe efectos automáticamente.

## V-Convolver

67. Añade V-Convolver como inserto de audio y selecciona una sala o una respuesta de impulso del banco de medios.
68. Importa un WAV mono o estéreo de hasta 12 segundos y 32 MiB. Una respuesta ausente deja pasar la señal directa.
69. Recorta en porcentaje, invierte el tiempo o aplica un fundido final en milisegundos. La vista de onda delimita el intervalo de origen. El original permanece intacto.
70. Automatiza mezcla, retardo previo, pasa altos, pasa bajos y salida. Para un retorno usa 100 % de mezcla. Normalizar IR usa la normalización de Web Audio, distinta de normalizar el pico de una muestra.
71. La conversión de frecuencia comparte las posiciones de ambos canales. El búfer preparado se reutiliza mientras coincidan los ajustes y la revisión del medio. Guarda un paquete .vdawpack para transportar las IR, incluidas las de la comparación A/B.

## Remix Lab → Warp

72. Introduce los BPM de origen y pulsa Ajustar al BPM. Por ejemplo, 120 BPM en un proyecto a 100 BPM produce 120 % de duración. El cálculo usa el tempo al comienzo del clip.
73. Selecciona la subdivisión y el swing antes de alinear. El swing retrasa los puntos impares de la rejilla. Ajuste regula el desplazamiento aplicado.
74. Fija un par origen y destino en porcentaje de región. Repite el mismo origen para sustituir el destino. Las anclas no pueden cruzarse.
75. Arrastra el extremo inferior para corregir el destino. Puedes quitar el punto seleccionado o deshacer hasta 32 cambios de anclas mientras conserves la región.
76. Vincula clips completos de igual duración al 100 %. Si alguno ya tiene anclas se protege la selección entera. Consolida una copia para imprimir un cambio de duración o Re-Pitch.

## Remix Lab → Edición

77. Elige estéreo, intercambio L/R, centro mono (L+R)/2 o lateral mono (L−R)/2. Puedes quitar el desplazamiento DC e invertir la polaridad.
78. Regula el nivel o normaliza al pico de muestra indicado en dBFS. Un único factor mantiene el balance de canales. Esta medición no estima picos entre muestras.
79. Ajusta fundidos de entrada y salida en ms. Se aplican después del cruce de loop y antes de normalizar. Preescucha, loop y consolidación comparten la transformación local en un worker.
80. Envía el resultado a una nueva pista de V-Sampler con la raíz MIDI elegida. Se crea una zona de teclado completo sin duplicar la interpretación. El instrumento conserva su propia envolvente.

## Verificación

- node tools/test-convolver.cjs comprueba importación, impulso estéreo, retardo, recorte, inversión, conversión, caché, inventario, paquete y conexión en reproducción.
- node tools/test-remix.cjs cubre edición, alineación, cancelación estéreo y creación de la zona.

El cambio de IR reconstruye la cadena activa y puede interrumpir una cola. Los controles continuos no necesitan cambiar de IR. No hay matriz de cuatro canales para respuestas true stereo.
