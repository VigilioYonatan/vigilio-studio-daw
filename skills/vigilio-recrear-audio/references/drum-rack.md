# Drum Rack · un patrón, canales independientes

## Elegir la arquitectura

Usa un Drum Rack por kit musical que comparte patrón. Crea pads distintos para los sonidos que necesitas controlar por separado. Escribe cada golpe una vez en el clip del rack. Un canal de mezcla permite aislar o procesar el sonido sin repetir sus notas. El bus DRUMS reúne la batería completa.

```text
01 DRUMS  →  Master
  ▾ Drum Rack · principal     MIDI compartido por frase
      Kick · cuerpo           pad → canal de mezcla → rack
      Kick · ataque           pad → canal de mezcla → rack
      Snare · cuerpo
      Snare · aire
      Closed Hat
      Open Hat
      Hat · Top
      Crash · transición
  Break · audio               solo si existe un break independiente
```

- Usa nombres que expliquen qué se oye. Una capa de ataque merece otro pad si tiene un patrón, balance, efecto o automatización propios. Si siempre responde al mismo golpe y solo varía la interpretación, considera capas por Velocity o round robin dentro del pad. No inventes refuerzos.
- Usa otro rack para un kit distinto, si se agotan los pads o si hay patrones, choke, procesamiento o salidas incompatibles. Mantén los breaks de audio en sus pistas. Conserva voces, bajos, leads, FX y texturas de resíntesis fuera del kit aunque usen el mismo tipo de dispositivo. Decide por función musical.
- Compara el patrón de la referencia en A, A′ y B. Reutiliza lo que se repite. Conserva silencios, anticipaciones, swing, microtiempo, golpes fantasma, redobles y Velocity. En 4/4 a 1/16 hay 16 posiciones de rejilla por compás. La rejilla no obliga a cuantizar.
- Nombra los clips por frase. Usa compases completos cuando el silencio forme parte del ciclo, por ejemplo un primer golpe en el tiempo 2. Recorta solo márgenes ajenos al patrón. Un clip de dos compases puede tener dos ataques o cuarenta. Evita cortar en clips de un solo golpe para simular carriles de mezcla.

## Trabajar en Vigilio

1. Selecciona el clip principal. En **16 Pads** configura el sonido y su nota MIDI. En **16 Steps** programa el compás seleccionado. En **Piano Roll** edita las mismas notas, su duración, posición y VE. **Fold** muestra las filas usadas en ese clip. **Pads + Pasos** combina edición y programación. Verifica los números MIDI, pues el nombre de la octava depende del ajuste del DAW.
2. En **Drum Rack → Canales** abre el pad elegido o usa **Crear canales de pads con notas**. Crea los 16 solo si los necesitas. También puedes usar clic derecho sobre un pad. La flecha del rack pliega y despliega los canales en Arrangement y Mixer. Las barras por canal muestran golpes y su Velocity, sin clips adicionales. Pulsa en la frase para editar el patrón o usa **↰** para volver al pad.
3. Mantén **Out → Pista** en el rack nativo. La señal va de pad a canal, luego al rack, a DRUMS y a Master. Sin canal dedicado, el pad entra al rack directamente. **Out → Master** y **Out → otro bus** omiten el canal interno y el rack. No cambies esas salidas en una copia compatible sin reconstruir su ruteo. Desactiva **Dry Preview** al comprobar la mezcla.
4. Ajusta cada canal con Mute, Solo, volumen, panorama, automatización y efectos según el sonido. Reserva el control común para el rack o DRUMS. Una sola salida seca por pad. Evita EQ, compresión, saturación y envíos duplicados. Al añadir una etapa transparente comprueba que realmente mantiene la ganancia y los agudos. Revisa alineación y polaridad del Kick con su ataque y el sub, y la cola del Snare con su refuerzo.
5. Aplica choke al grupo de hats solo si en la referencia un golpe corta al otro. Los refuerzos que suenan juntos deben conservar su cola. Verifica modo gate, duración, polifonía, selección de capas y niveles escuchando golpes aislados, consecutivos y simultáneos.

## Unir racks ya existentes

- Guarda una copia y un render de referencia. Anota por sonido ID de pista, pad, nota MIDI, inicio absoluto, duración, Velocity, muestra o modelo, choke, panorama, volumen, envíos, efectos, automatización y sidechain. Guarda también la relación entre índices de clip e IDs de pista.
- Con el transporte detenido, **Canales → Unir racks del grupo…** evalúa los racks de ese grupo. Usa la conversión solo con 2 a 16 racks simples de un sonido. Revisa el conjunto completo antes de confirmar. Se conservan los pads con notas y se desactivan los choke entre capas. Comprueba los pads sin usar antes de aceptar.
- Evita forzar la unión si hay loops, enlaces, escenas activas, expresión, MIDI FX, muestras adicionales, cambios de compás, aleatoriedad, congelados, rutas especiales o notas que cruzan el límite de una frase. Conserva lo que necesita su rack. Si el motor rechaza una pista, identifica el motivo y trabaja en otra copia.
- En la unión probada, Vigilio agrupa los golpes en frases de dos compases y reasigna teclas repetidas a huecos libres. Comprueba cada nota por **sonido**, incluso si cambia el número MIDI. Revisa asignaciones externas, automatización y detectores de sidechain que esperaban la nota anterior. Retira disparos duplicados y conserva los IDs de los canales existentes. Si el resultado cambia, deshaz la unión.

## Abrir sin errores de bus

Comprueba la versión que realmente ejecuta el usuario. Una PWA, la web publicada y el archivo local pueden ser versiones distintas. El número de formato del paquete por sí solo no garantiza compatibilidad.

| Representación | Cómo reconocerla | Comprobación |
| --- | --- | --- |
| Nativa, probada en v175 y v176 | Canal de tipo `bus` con `padSlot` de 0 a 15 y `busId` igual al ID de la pista `drum` | Debe existir ese pad. Cada par rack y posición es único. El rack puede alimentar un bus de grupo normal. |
| Compatible, probada en v173 y v176 | Cada pad apunta a `bus:<id del canal>`. El canal y el rack comparten bus de grupo o destino Master. | El canal sigue siendo un bus normal en la versión anterior. En v176 el manifiesto `drumPadChannels` permite reconstruir la relación nativa al abrir el paquete. |
| Racks independientes | Pistas de batería separadas con su propio MIDI | Consérvalas si no hay una conversión segura o el usuario las prefiere. |

Si aparece **«Bus inexistente para …»**, localiza por ID el origen y destino. Si el destino es un Drum Rack y el origen un canal de pad válido, comprueba primero el lector anterior. Si falta un ID, hay un ciclo o se repite un pad, repara la estructura en una copia antes de abrirla. Borrar `busId` a ciegas puede dejar una mezcla distinta.

Usa el exportador de paquetes de Vigilio. En v176 la representación compatible se genera para racks neutros aptos, con los canales por la ruta interna y sin Solo de canal. El rack de suma creado al unir pistas debe seguir neutro. Un rack convencional, un fader distinto de unidad, efectos, filtros, automatización o envíos comunes pueden exigir el formato nativo. No aplanes ni quites procesamiento aprobado para forzar compatibilidad. Si necesitas una versión anterior, prueba una copia compatible o conserva los racks originales. Informa de las funciones que se pierden. Volver a guardar en una versión antigua puede perder los vínculos plegables.

En una copia compatible, cada enlace del manifiesto contiene ID del rack, índice del pad e ID del canal. Un cuarto valor opcional `implicit` indica que la salida a pista estaba implícita. Conserva el manifiesto y los medios. Comprueba el ruteo estándar y la reconstrucción nativa en sesiones separadas.

## Comprobar antes de entregar

```text
python scripts/arreglo.py "tema.vdawpack" --resumen --medios
python scripts/arreglo.py "tema_compatible.vdawpack" --resumen --v173 --medios
```

1. Verifica índices, IDs, canales, rutas, hashes disponibles y celdas MIDI. El resumen cuenta eventos escritos, sin expandir loops ni convertirlos en ataques audibles. El modo `--v173` detecta rutas nativas incompatibles con ese lector. La auditoría estática no sustituye abrir o escuchar.
2. Abre el archivo entregable en un perfil limpio del DAW de destino. Prueba cada pad en Solo y Mute, el rack entero, la preescucha de otro clip, panorama, automatización y envíos. Escucha Play Clip, Arrangement y dos vueltas de loop. En una copia de prueba, edita un paso y verifica el Piano Roll. Prueba plegado y despliegue cuando existan, deshacer, guardar y reabrir.
3. Compara el bus DRUMS y la mezcla completa a nivel igualado, con misma alineación, frecuencia y colas. Para una prueba de cancelación conserva la ganancia original y usa PCM flotante. Controla las fuentes aleatorias en la prueba si es posible. Si varía la fase, compara también dos renders de la propia base. No ajustes el sonido final para mejorar una cifra.
4. Comprueba los stems con **Stems Pads**. Un bus antes del limitador puede superar 0 dBFS aunque el master esté limpio. Mide antes de convertir a WAV entero, atenúa en una copia si hace falta y documenta la compensación. No modifiques la mezcla aprobada. Indica qué se verificó realmente.

## Ejemplo comprobado · Carbon Teeth XV

En 01 DRUMS se unieron ocho racks en uno con 18 patrones, 536 eventos MIDI y ocho canales. Mapeo de este kit en particular, en orden de pad, Kick Hammer 36, Kick Snap 37, Snare Rivet 38, Snare Air 39, Closed Hat 42, Open Hat 46, Hat Top 40 y Crash Air 49. Se preservaron 70 medios en el proyecto. El grupo aislado llegó aproximadamente a +4,85 dBTP antes del master. Son medidas y decisiones de esa sesión. Para otro tema vuelve a medir y elige el kit según la escucha.
