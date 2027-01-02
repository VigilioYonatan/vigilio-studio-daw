# Drum Rack · v325

## Primer recorrido

1. Abre **Banco → Patrones** en la pista Drum Rack y selecciona Neurofunk y Stack · Neuro. Escuchar no modifica el proyecto.
2. En **Arrangement** pulsa **Recorrido · 32**. Los compases 1–4 presentan la Intro filtrada, 5–8 el Verse, 9–11 el Build Up y 12 el Pre-Drop. En 13–16 entra el Drop y en 17–20 cambia su respuesta. Siguen Breakdown, Bridge a medio tiempo, Drop 2 con Ride y un Outro progresivo. Puedes cambiar la función de cada compás.
3. En el compás 14, abre **Breakbeat** y prueba Fracture. Reordena las ocho corcheas. Selecciona un golpe y prueba un quintillo dentro de una negra. Stutter reduce la intensidad de cada repetición. Fuera del panel Breakbeat, pulsar la celda añade o quita el golpe.
4. Para transferir el movimiento de otro ritmo, selecciona primero un clip MIDI de este Drum Rack. **Extraer de mi clip** promedia tiempo y velocidad por semicorchea en hasta 32 compases. **Aplicar Groove** controla cuánto se transfiere. Usa **Extraer de este compás** para conservar una interpretación al cambiar de patrón.
5. En **Kick + Bass**, elige una pista con material en los compases de destino. Prueba retorno de 140 ms y cruce de 135 Hz en la banda grave. Compara A y B en mono, y después en estéreo. La correlación y los milisegundos de solapamiento son indicios. Escucha si el Kick pierde cuerpo antes de invertir la polaridad.
6. En **Drum Bus** empieza con una cadena y alterna A/B. Los picos son de muestra en dBFS antes de igualar volumen. Las dos escuchas tienen el mismo RMS. Si B supera 0 dBFS, baja Salida. La comparación usa los dos compases que rodean el seleccionado. Escuchar reproduce el patrón completo.
7. Marca explícitamente qué ajustes quieres aplicar. **Insertar** y **Arrastrar** conservan el tempo del proyecto y requieren 4/4. En Arrangement se crea un clip por bloque y en Piano Roll se necesita espacio en un clip independiente. Undo revierte la operación completa.

## Fuentes y edición

- **+16** añade páginas sin cambiar las notas de las existentes. El máximo es de seis páginas y 96 pads. Un kit afecta a la página seleccionada. El mezclador y los efectos de pista se comparten.
- El banco de 275 fuentes se sintetiza localmente, incluido el Foley. Designer permite hasta ocho capas simultáneas de síntesis por pad. Los pads con WAV o capas de muestras se protegen al cargar un kit.
- Para combinar percusión grabada con síntesis, carga un WAV de un compás al tempo elegido en el pad indicado en **Audio Break** (nota 47 en la página inicial). Vuelve al banco y activa Audio Break. Los cortes siguen la rejilla de corcheas y el orden de slices. Conserva el WAV dentro del proyecto. No hay estiramiento temporal automático. Para cortes por transitorios usa el editor de audio y sus marcadores.
- La preescucha de Drums evalúa pads y cadena propuesta, sin los inserts anteriores ni los retornos del proyecto. El diagnóstico de Bass usa el destino de Inserción y el tempo del proyecto. Mide señal filtrada en ventanas de 10 ms. El Shaper 3B añadido en Bass sigue el MIDI del Kick de la página elegida desde velocidad 66. El ajuste de duración por síntesis protege los kicks con muestras.
- Los efectos marcados se **añaden** al insertar. Desmarca la cadena si ya está en la pista. Todos los dispositivos insertados se pueden editar o quitar en Device Chain.
- El WAV estéreo de 48 kHz y 24 bits dura los compases elegidos. Si hace falta, se atenúa para proteger los picos. El archivo MIDI estándar conserva posiciones, intensidades y tempo. Guarda también el proyecto .vdawpack para conservar instrumentos, slicing, Pitch, Reverse y procesadores.
