# Vigilio Studio v308 · Cuerdas y rendimiento de la sesión

## Para escuchar el arreglo

1. Abre **Rendimiento de la sesión** desde UI/RAM. En pantallas estrechas, abre primero los controles de monitor con el botón de tres puntos.
2. Selecciona **Auto**. Si el motor ya estaba abierto con otro perfil, el indicador ↻ avisa de un cambio pendiente. Pulsa **Aplicar y reiniciar audio**. Comprueba el perfil activo y la latencia base que informa el navegador.
3. Abre **Carga de instrumentos**. La lista da prioridad a las cuerdas con movimiento de arco y muestra hasta cuatro pistas MIDI audibles. Revisa el contador de voces de cuerdas durante Play.
4. Si se registran cortes, detén el transporte. El botón **Freeze** de una fila crea una versión continua con dos segundos de cola. Puedes deshacerla o descongelarla para editar. Guarda una copia del proyecto si quieres conservar este estado. La lista no congela nada automáticamente.

## Qué se calcula

- La densidad es el mayor promedio de ataques MIDI de un clip en la pista. El denominador mínimo es un segundo. Se cuentan las notas programadas antes de arpegios, Groove y otras transformaciones. La métrica sirve para priorizar una revisión. No representa el porcentaje de CPU.
- Auto da preferencia a Heavy si hay dos pistas con movimiento de arco de al menos 16 notas y un máximo medio de dos ataques por segundo, si una llega a ocho con al menos 16 notas o si hay 32 pistas instrumentales MIDI con actividad. Una sola pista de arco con actividad elevada o diez instrumentos activos sugieren Studio. Se conservan las preferencias explícitas y la prioridad del modo de grabación. No se reinicia el motor por sorpresa.
- El cálculo se reutiliza por revisión del proyecto y se acota a 16.384 clips y 32.768 notas inspeccionadas. Si el análisis es parcial se indica y se omiten los atajos de Freeze. Tampoco se ofrecen si el tramo con cola supera 180 segundos.
- Los avisos de reloj, cortes de salida y eventos tardíos son independientes. Una interfaz con pocas tareas largas puede acompañar a una salida de audio saturada.

## Procesamiento y límites

V-Orchestral Strings desconecta la salida y las fuentes de cada voz al finalizar su fuente de duración completa, incluida la liberación. Los demás instrumentos conservan sus reglas de duración.

Freeze continuo de cuerdas usa la misma cola temporal y los mismos puntos de suspensión que la exportación. Conserva un solo contexto para el fraseo. Los clips superpuestos, los racks con capas y los navegadores sin suspensión offline conservan el recorrido previo. No se modifica la polifonía, la afinación ni el sobremuestreo del instrumento. Un render por ventanas puede diferir numéricamente del que prepara todas las voces al inicio.

## Pruebas

- `node tools/test-string-load.cjs` comprueba la estimación, su reutilización, la lectura de cambios de tempo, selección de perfil, señal estéreo, voces activas, comparación PCM, panel estrecho y Freeze con deshacer.
- Para medir el proyecto local de prueba en PowerShell, usa `$env:VD_SECONDS='120'` y ejecuta `node tools/test-string-load.cjs "ruta/al/Flow_Natural_V3.vdawpack"` con Chromium y Playwright. El paquete opcional debe contener las dos pistas de cuerdas del caso de prueba. La lectura de cortes requiere que Chromium exponga playbackStats. El navegador de prueba tiene la salida silenciada y no modifica el archivo.
- La comparación PCM utiliza hasta cuatro clips de cuerdas y exige un residuo relativo inferior a −95 dB y una diferencia de pico inferior a 0,0001. Es una prueba acotada de regresión. No certifica una interfaz física ni todas las combinaciones de patches y automatizaciones.
