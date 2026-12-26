# Vigilio Studio v258 · Mezcla y análisis

## Controles

- Los acabados Hybrid y Hardware se extienden al mezclador, Session, controles de modulación, racks MIDI, matriz, consola, Utility, Reference Lab y Mastering Lab. Los acabados usan CSS sobre los controles existentes. Los faders y perillas con personalización explícita conservan su prioridad.
- Los faders de pista del mezclador, la vista Session y el mezclador dividido admiten incrementos de 0,001 de ganancia lineal. La consola ya permitía esa precisión. El intervalo de trabajo sigue siendo de 0 a 1,5. En el mezclador el valor 0,001 aparece como −60 dB y solo cero aparece como −∞.
- El indicador de parámetro editado queda en el borde del dial del mezclador y de Session. Esto mantiene la cifra alineada en pantallas táctiles.

## Medidores

El medidor de cada canal combina RMS a la izquierda, pico de muestra a la derecha y una marca de máximo retenido. El número superior permite borrar el máximo de ese canal. Mayús + clic borra todos. Los máximos siguen el identificador de la pista al reordenar. Cambiar PRE/POST o abrir otro proyecto reinicia la retención.

Las dos columnas proceden de la misma ventana de 256 muestras del analizador mono. Se calcula la suma de cuadrados en el recorrido que ya busca el pico. Las pistas aparcadas conservan el analizador inactivo. La lectura breve puede perder picos entre ventanas y la suma mono puede cancelar contenido estéreo. El máster usa la medida de salida y muestra la unidad correspondiente. Para validar un archivo completo usa el análisis sin guardar.

## Mastering Lab

1. En Informe, ejecuta **Analizar sin guardar**.
2. Selecciona un instante en el historial de sonoridad.
3. Mueve el puntero o toca el espectro. El deslizador inferior permite elegir una de 60 bandas con las flechas, Inicio o Fin.
4. La lectura muestra la frecuencia del máximo de la banda en la FFT de 4096 muestras con ventana Hann y su nivel en dBFS. Se promedia la potencia de los canales. Las bandas graves pueden compartir el mismo punto de la FFT. El silencio por debajo del suelo de lectura y las bandas fuera del rango disponible se identifican por separado.

El cursor reutiliza la última medición. Cambiar de instante reutiliza los búferes de la FFT. Cambiar el rango o aplicar un procesamiento invalida el análisis y oculta la selección anterior.

## Verificación

- `node tools/test-mix-console.cjs` prueba ruteo, compensación, RMS, indicación de sobrecarga, retención y reinicio PRE/POST.
- `node tools/test-mastering.cjs --ffmpeg` compara mediciones de señales de prueba con FFmpeg, recorre las bandas, cambia el instante y verifica la exportación de prueba.
- `node tools/test-engineering-ui.cjs` comprueba 12 vistas con 10 temas y tres anchos en Chromium. Los controles táctiles se comprueban mediante emulación.
- Las pruebas de precisión de mezcla, matriz de modulación, racks MIDI, espacio de trabajo y adaptación a pantalla se encuentran en `tools/test-mix-precision.cjs`, `tools/test-modulation-matrix.cjs`, `tools/test-midi-racks.cjs`, `tools/test-studio-workspace.cjs` y `tools/test-responsive.cjs`.
