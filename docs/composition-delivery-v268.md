# v267 y v268 · Composición y entrega

Desglose de implementación para los dos bloques acordados. Se distribuyen juntos en v268.

## v267 · Producción → Generar MIDI

81. Progresiones por grados editables, con repetición ajustada al clip.
82. Armonización local según las notas, duración, intensidad y continuidad. Conserva las notas originales con sus atributos. No identifica una única armonía correcta.
83. Inversiones con conducción de voces por distancia. Cada decisión usa el acorde anterior.
84. Tríadas y séptimas en escalas de siete notas.
85. Menor armónica y mixolidia junto a los modos existentes.
86. Bajo por fundamentales con quinta alternada opcional.
87. Arpegios ascendentes, descendentes, alternados y aleatorios.
88. Ritmo armónico de ¼ a 4 compases, swing y duración de notas.
89. Variación de intensidad y órdenes aleatorios con semilla repetible.
90. Resumen de acordes, vista previa, audición e inserción con deshacer dentro del flujo existente. No se aplican cambios hasta insertarlos.

## v268 · Mastering Lab y Exportar

91. Indicadores en vivo de pico, sonoridad aproximada y correlación cuando el mezclador está activo.
92. Objetivo orientativo de LUFS-I y cálculo de ganancia. No modifica automáticamente el render.
93. Aviso si el ajuste lineal superaría el techo.
94. FLAC estéreo de 16 y 24 bits, con verificación interna de libFLAC.
95. MP3 estéreo a 128, 192, 256 o 320 kbps con entrada PCM de 16 bits a 44,1 o 48 kHz.
96. Exportación de la misma prueba medida sin repetir la mezcla. WAV sigue siendo la opción por defecto. Los stems y el audio flotante permanecen en WAV.
97. Codificación en worker por bloques de 32.768 cuadros, secuencia de dither continua y cancelación antes de descargar.
98. Decodificación local para medir picos y LUFS del resultado FLAC o MP3. Se puede desactivar en Exportar para reducir el consumo de memoria. Esta segunda medición necesita el archivo completo. MP3 puede añadir retardo y relleno, por lo que no se recomienda para loops de precisión.
99. Informe JSON con el objetivo y las mediciones de la prueba y la última entrega en Mastering Lab.
100. Recursos locales verificados al instalar la aplicación offline. [Versiones y licencias de los codificadores](../assets/codecs/README.md).

## Verificación

Ejecutar con Node y Chromium. La prueba independiente de FLAC también requiere FFmpeg en PATH.

- node tools/test-production-workbench.cjs
- node tools/test-delivery.cjs
- node tools/test-mastering.cjs
- node tools/test-master-legacy.cjs
- node tools/test-release-assets.cjs
- node tools/test-offline-runtime.cjs

La equivalencia exacta se mide contra el PCM entero cuantizado. Convertir un render flotante a PCM entero implica cuantización. MP3 es un formato con pérdida.
