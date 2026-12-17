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

- **V-Chicha Guitar.** Abre la instancia de la pista que suena. Encuadra mástil, pastillas y controles. Usa “Picking” y “Strum” según la interpretación. En una toma de punteo evita iluminar el acorde de otra pista. Conserva el desfase entre cuerdas, incluidos rasgueos ascendentes. Si superpones notas, consulta las celdas reales `[data-fcell][data-midi]` de esa instancia. Prioriza la cuerda registrada. Si solo hay alturas, una digitación posible es ilustrativa. Nunca ocupes una cuerda con dos alturas simultáneas. Si falta el traste, muestra la nota escrita sin inventar posición.
- **Flauta, quena y quenacho.** Comprueba la fuente. En V-Andes Winds abre la vista flotante y lee el modelo activo `[data-vimod].active`. En quena o quenacho encuadra bisel, orificios y el parámetro que realmente varía, como Breath, Chiff o Vibrato. Deja respirar la frase, incluidos los huecos. Para una flauta grabada muestra la onda o su V-Sampler. Conserva el nombre real del instrumento.
- **Zampoña, antara y toyo.** Usa el modelo activo y los tubos visibles `[data-vwtube]`. Si hay trenzado, confirma cada intervención de Ira y Arca. Mantén ambas filas en plano y sigue las notas reales. No deduzcas el lado por paridad, no fuerces alternancia y no reutilices el mapa del toyo en otra familia.
- **Charango, arpa, teclas y percusión.** Muestra la fuente y su articulación, por ejemplo órdenes, cuerdas o acordes. Conserva los retardos entre ataques. Un teclado o pentagrama complementario puede mostrar notas del MIDI. Si corresponde a otra capa, identifícala por separado. Una nota aislada no demuestra un acorde ni una escala.
- **Vigilio Synth.** Encuadra el oscilador activo, su forma de onda y la perilla afectada. Ejemplo reproducible en [captura](captura.md). Si es V-Sampler, muestra zona, ataque, envolvente o loop. Una foto del synth sobre una muestra vocal da una explicación equivocada.
- **Batería y voz.** Mantén el Drum Rack plegado en Arrangement. Para explicar el beat basta el patrón MIDI con los golpes reales de Kick, Snare y Hats. Evita abrir los 16 pads salvo petición. En vocal chops conserva los cortes reales y muestra el sampler o el clip. Un sonido cortado no implica que sea un synth.
- **FX y mezcla.** Enseña el retorno que se escucha, el filtro que abre o la reducción medida. Si el analizador recibe el máster, rotúlalo “Mix Out”. Un espectro de la mezcla no describe por sí solo al instrumento seleccionado.

## Cuándo mostrar Piano Roll

Primero enseña el instrumento. Pasa al editor si explica una síncopa, un salto, un acorde o una variación y vuelve enseguida al instrumento. Como referencia, en un montaje de unos dos minutos funcionaron una toma compartida con guitarra en la introducción y dos insertos de dos compases durante la canción. Son unos 5,6 s de insertos a 172 BPM en 4/4. Evita sustituir cada toma de plugin por la misma rejilla.

Usa el editor nativo con teclado, notas, línea de tiempo y Velocity legibles. Conserva la altura, inicio, duración, articulación y velocidad originales. Para melodías deja visibles los intervalos. En acordes amplios activa Fold cuando mejore la lectura y etiqueta el modo. Calcula las filas con las alturas realmente visibles. La fila en Fold no se obtiene restando semitonos. Una nota sostenida que entra por la izquierda continúa sin nuevo ataque. Comprueba que la línea vertical y el resaltado coinciden con las notas escuchadas.
