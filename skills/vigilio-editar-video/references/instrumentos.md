# Dirección musical

## Decidir qué enseñar

Escucha la mezcla y aísla las pistas candidatas. Compara un fragmento con la pista activa y silenciada para confirmar su función. El nombre de un clip, una forma de onda o un preset por sí solos no identifican la fuente. Revisa el instrumento cargado, las capas, los envíos y los buses. Distingue ataque, cuerpo, respuesta y cola.

Prepara una lista corta por frase con inicio y fin en el proyecto, pista o bus, fuente audible, gesto visible, audio de la toma y motivo del corte. Ejemplo de decisión cuando suena una cuerda seguida de una respuesta de viento:

| Momento audible | Toma principal | Detalle que justifica el corte |
| --- | --- | --- |
| Entra la guitarra | Mástil, selector y perillas | Punteo frente a rasgueo |
| Responde la quena | Modelo y digitación | Ataque de aire y final de frase |
| Se alternan tubos | Zampoña y filas Ira/Arca | Reparto de notas comprobado |
| Vuelve el motivo | Piano Roll por dos compases | Dónde cambia la respuesta |
| Entra el bajo | Synth o sampler que lo genera | Modulación, inicio de muestra o articulación |

Sustituye cada ejemplo por lo que exista en la sesión. La prioridad es visual. Agregar instrumentos al montaje musical, cambiar notas o rehacer el arreglo requiere que el usuario pida producción. Si también la pide, prepara una versión editable aparte y compara primero un fragmento con el original. Respeta tonalidad, tesitura, fraseo, respiraciones, silencios y función de cada capa. Evita duplicar una melodía para llenar el encuadre.

## Si el encargo incluye añadir instrumentos a la música

1. Prueba primero una frase de cuatro u ocho compases. Deja que la guitarra marque el motivo o sostenga la armonía. Busca un hueco para una respuesta de flauta, quena o zampoña. Escoge por el color que aporta y la respiración de la frase. Si el proyecto pide solo una voz, conserva esa claridad.
2. Comprueba alturas, inversiones y alcance en el instrumento. Evita acordes imposibles en una sola quena, notas interminables sin respiración o posiciones de guitarra que exijan una extensión de mano impracticable. Reutiliza el motivo existente cuando solo cambia la octava, articulación o intensidad.
3. Separa los timbres en pistas editables con nombres reconocibles. A/B al mismo nivel con y sin la capa nueva. Revisa en mono si enmascara la voz o el lead. Conserva solo las partes que aporten algo al escuchar la mezcla entera.
4. Antes de filmar actualiza la exportación, los solos y la lista de entradas. Si usas otra toma como ejemplo didáctico, rotúlala y sincroniza su propio audio.

## Instrumentos antes que rejillas

- **Guitarra y bajo.** Abre el modelo activo y sigue la [guía de cuerdas](#guitarra-y-bajo-en-primer-plano). Diferencia punteo, rasgueo y respuesta instrumental.
- **Flauta, quena y quenacho.** Comprueba la fuente. En V-Andes Winds abre la vista flotante y lee el modelo activo `[data-vimod].active`. En quena o quenacho encuadra bisel, orificios y el parámetro que realmente varía, como Breath, Chiff o Vibrato. Deja respirar la frase, incluidos los huecos. Para una flauta grabada muestra la onda o su V-Sampler. Conserva el nombre real del instrumento.
- **Zampoña, antara y toyo.** Usa el modelo activo y los tubos visibles `[data-vwtube]`. Si hay trenzado, confirma cada intervención de Ira y Arca. Mantén ambas filas en plano y sigue las notas reales. No deduzcas el lado por paridad, no fuerces alternancia y no reutilices el mapa del toyo en otra familia.
- **Charango, arpa, teclas y percusión.** Muestra la fuente y su articulación, por ejemplo órdenes, cuerdas o acordes. Conserva los retardos entre ataques. Un teclado o pentagrama complementario puede mostrar notas del MIDI. Si corresponde a otra capa, identifícala por separado. Una nota aislada no demuestra un acorde ni una escala.
- **Vigilio Synth.** Encuadra el oscilador activo, su forma de onda y la perilla afectada. Ejemplo reproducible en [captura](captura.md). Si es V-Sampler, muestra zona, ataque, envolvente o loop. Una foto del synth sobre una muestra vocal da una explicación equivocada.
- **Batería y voz.** Mantén el Drum Rack plegado en Arrangement. Para explicar el beat basta el patrón MIDI con los golpes reales de Kick, Snare y Hats. Evita abrir los 16 pads salvo petición. Cuando la demo explique vocal chops, conserva los cortes reales y muestra el sampler o el clip. En la mezcla da prioridad al instrumento que acompaña la voz. Un sonido cortado no implica que sea un synth.
- **FX y mezcla.** Enseña el retorno que se escucha, el filtro que abre o la reducción medida. Si el analizador recibe el máster, ubícalo junto al progreso general y aclara la fuente si resulta ambigua. Un espectro de la mezcla no describe por sí solo al instrumento seleccionado.

## Guitarra y bajo en primer plano

1. **Encuadre.** Reserva una banda para el instrumento completo de clavijero a puente. En 1080 × 1920 funcionó un cuerpo de 1050 × 280 px, debajo del arreglo y encima del diapasón. Conserva proporciones y resolución. Con videoclip deja el cuerpo igual de grande y reparte la fila siguiente entre mástil a la izquierda y video a la derecha. Sin videoclip devuelve el ancho al mástil. Ajusta las dimensiones a la pantalla y a la proporción del material.
2. **Cuerdas y trastes.** Lee afinación, cejilla, transposición, técnica y cuerda registrada. En V-Chicha Guitar y V-Latin Bass comprueba las celdas `[data-fcell][data-midi]` en la instancia visible. Ordena por fila y verifica qué cuerda queda arriba. Si solo hay MIDI, asigna posiciones posibles para el grupo completo, incluidas notas sostenidas. Evita dos alturas simultáneas en una cuerda, cruces imposibles y saltos de mano innecesarios. Si no hay solución fiable, muestra la altura sin punto de digitación. Identifica una posición inferida como ilustrativa.
3. **Movimiento.** Prefiere la respuesta real del plugin. Si se compone desde MIDI y el dibujo incluye `[data-va-string]`, lee los extremos y trastes del SVG en su propio sistema de coordenadas. Sustituye visualmente las cuerdas estáticas solo en la copia de montaje. Deja quietos el cuerpo, el mástil y las cuerdas en reposo. Usa la misma asignación para la cuerda, el punto del diapasón y la nota. Conserva la dirección y los pequeños retardos del rasgueo.
4. **Vibración legible.** Para una cuerda pulsada, fija el tramo anterior al traste y el puente. En el tramo libre usa, por ejemplo, `y = y_base + A(t) × sin(πx) × sin(2πft + fase)`, con `x` entre 0 y 1. Escala la amplitud por intensidad y distancia entre cuerdas, decae desde el ataque y amortigua al soltar o silenciar. Una nueva pulsación reinicia solo su cuerda. Prueba 6–9 ciclos visuales por segundo a 60 fps para hacer visible el gesto. Es cámara lenta ilustrativa, sin modificar el audio. En una ligadura sigue el cambio de posición sin fingir otra pulsación.
5. **Prueba.** Revisa varios cuadros consecutivos de ataque, acorde, vibración y reposo. Comprueba que se mueva la cuerda correcta, que sus extremos estén fijos y que el encuadre no salte cuando entra la voz. Si faltan datos, conserva el modelo y el teclado sin inventar la técnica.

## Teoría en pantalla

- Reserva una franja secundaria para un teclado que siga la pista destacada. Ilumina notas activas, libera las terminadas y respeta ligaduras, sustain, octavas y transposición efectiva. Con batería muestra los pulsos y subdivisiones del compás real.
- Elige una lectura por frase. Para un punteo, nota y grado si hay tonalidad comprobada. Para dos voces, intervalo. Para un rasgueo, acorde y notas reales. Agrupa ataques del mismo gesto con una tolerancia corta ajustada a la ejecución, sin fundir el siguiente golpe. Comprueba inversiones y contexto armónico. Distingue la posición de la guitarra del bajo de toda la mezcla.
- Ejemplo en Do menor confirmado con la sesión. Mi♭ es ♭3 respecto a Do. Do–Mi♭–Sol simultáneos forman Cm. Una nota sin contexto se muestra sola. Si hay ambigüedad, omite tonalidad o acorde. No deduzcas la escala solo del preset.
- Para mostrar una síncopa destaca los ataques entre pulsos sobre la cuadrícula de la sesión. Comprueba que teclado, cuerda y cursor compartan reloj. Si el registro sale del teclado, reajusta el rango al cambiar de frase sin transportar notas. Deja legibles Play y subtítulos.

## Cuándo mostrar Piano Roll

Primero enseña el instrumento. Pasa al editor si explica una síncopa, un salto, un acorde o una variación y vuelve enseguida al instrumento. Como referencia, en un montaje de unos dos minutos funcionaron una toma compartida con guitarra en la introducción y dos insertos de dos compases durante la canción. Son unos 5,6 s de insertos a 172 BPM en 4/4. Evita sustituir cada toma de plugin por la misma rejilla.

Usa el editor nativo con teclado, notas, línea de tiempo y Velocity legibles. Conserva la altura, inicio, duración, articulación y velocidad originales. Para melodías deja visibles los intervalos. En acordes amplios activa Fold cuando mejore la lectura y etiqueta el modo. Calcula las filas con las alturas realmente visibles. La fila en Fold no se obtiene restando semitonos. Una nota sostenida que entra por la izquierda continúa sin nuevo ataque. Comprueba que la línea vertical y el resaltado coinciden con las notas escuchadas.
