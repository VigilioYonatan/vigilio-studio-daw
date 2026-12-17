# Control musical por oído

El objetivo es que el motivo mantenga su identidad cuando cambies el preset por un piano. En material puramente percusivo o textural evalúa el patrón, el registro y el gesto en lugar de imponer acordes.

## Tres escuchas con una pregunta cada vez

1. **¿Dónde aterriza el UNO?** Escucha la entrada, la frase y la salida, idealmente con uno o dos compases de contexto. Marca acentos, pickups, notas largas, síncopas y silencios. Cuenta mientras suenan kick y snare. Prueba tempo doble y mitad con el mismo audio. En half-time una snare espaciada no demuestra que el BPM haya cambiado. Superpón un clic y comprueba inicio, centro y final. Si deriva, revisa rejilla, ancla de fase o mapa de tempo antes de estirar. Prueba recto, swing y tresillos sobre el hi-hat y los ataques reales.
2. **¿Qué línea recordarías sin la producción?** Escucha el contorno y las duraciones. Repite por ventanas de uno o dos tiempos, a velocidad normal y ralentizada con tono conservado. Si bajas la frecuencia de reproducción sin compensación, corrige antes de transcribir. Reproduce el motivo sobre un timbre seco, primero con ritmo, después con alturas. Separa la nota que inicia del destino de un slide, el vibrato y la cola. Decide si oyes un nuevo ataque o una nota sostenida con el filtro en movimiento. Conserva la anacrusa aunque cruce el compás.
3. **¿Qué sostiene o contradice esa línea?** Aísla perceptualmente el bajo y después la armonía. Prueba fundamentales en dos octavas, canta o reproduce cada voz y escucha sus cambios junto con la melodía. Comprueba las hipótesis fuera del fragmento antes de decidir tonalidad. Una misma colección de notas puede sugerir mayor, relativa menor o un modo. Busca reposos, duración, apoyos, cadencia y repetición. Admite ambigüedad, acordes sin tercera o un pedal continuo. Un drop de dos segundos puede no permitir afirmar la tonalidad.

## Registro de una frase

Anota solo lo que cambia decisiones. Mantén el tiempo absoluto de fuente y la posición musical por separado.

| Pulso o tiempo | Evidencia | Hipótesis y alternativa | Prueba que decide |
|---|---|---|---|
| Entrada | Bajo largo, ataque breve arriba | Sub estable con armónicos o dos líneas | Tocar una senoide debajo, buscar ataques independientes |
| Respuesta | El brillo sube y el bajo no cambia | Bend del lead o filtro que se abre | Seguir varias crestas armónicas, probar ambas versiones en mono |
| Cierre | Nota corta entre dos apoyos | Paso cromático, anticipación o error | Tocar las tres notas con el acorde, comparar el aterrizaje |

Marca **confirmado**, **probable** o **abierto** y por qué. Si el análisis de audio y el oído discrepan, compara dos renders cortos cambiando solo la hipótesis dudosa.

## Afinación y armonía

- Estima afinación global sobre notas largas estables. Compara contra la referencia de afinación del proyecto. Si toda la pieza está desviada, ajusta globalmente lo necesario. Si solo se desvía una capa, verifica detune, chorus, glide, sample rate y pitch bend antes de cuantizar altura. Conserva el carácter de voz y guitarra.
- Conversión orientativa en temperamento igual de doce notas, con frecuencia positiva f y referencia A4. Usa `m = 69 + 12·log2(f/A4)`. Desviación respecto a la nota elegida n en cents mediante `100·(m−n)`. Trabaja por número MIDI si el DAW usa otra numeración de octavas.
- **Error frecuente.** Picos en 330, 660 y 990 Hz pueden ser parciales de una sola nota. No dibujes automáticamente tres notas. Comprueba si cambian juntos o tienen ataques, colas y trayectorias independientes. Una resonancia que barre el espectro con la fundamental fija puede ser un cambio de vocal o filtro. El ruido de una snare o el pico descendente de un kick no fijan la tonalidad.
- Identifica la nota más grave en cada cambio. Luego comprueba raíz posible, tercera, quinta, séptima, suspensiones o extensiones realmente audibles. El bajo puede tocar una inversión, pedal o aproximación. Una quinta sin tercera no determina mayor o menor. Evita completar acordes por reflejo.
- Sigue la voz superior antes de apilar capas. Conserva notas comunes, observa si las interiores se mueven por grado conjunto y compara inversiones con el original. Mantén hueco en registros graves si la mezcla lo requiere. Octavas, quintas paralelas, cruces y saltos pueden ser la intención de la fuente. Usa el estilo y la escucha para decidir.
- **Ejemplo pedagógico.** Sobre D–F♯–A un E breve que vuelve a D puede ser una vecina superior. Si continúa mientras cambia el acorde, prueba si funciona como extensión o nota común. Escucha la resolución antes de bajarlo a D. Si el E solo existe como armónico de A, toca el A sin E y compara.
- En un growl comprueba sub y capa media por separado. Solo copia la línea del sub al midbass cuando la relación tonal lo justifique. Si un riff suena a guitarra, compara púa, apagados y vibrato con un instrumento de cuerda antes de diseñar más FM.

## Auditoría del Piano Roll

Antes de copiar una frase a otras secciones, escucha un ciclo completo con su entrada y su salida. Mira una pista cada vez. Si usaste detección de audio a MIDI, toma el resultado como borrador. Guarda el original y haz la prueba en una copia.

1. **Reproduce el ritmo sobre una sola altura.** Marca los ataques que puedes seguir de oído y los huecos que hacen reconocible la frase. Comprueba el pulso, el primer tiempo y la subdivisión. Si todo deriva, corrige la referencia temporal antes de mover notas individuales.
2. **Reconstruye la línea principal.** Toca con un sonido seco los apoyos, el punto más alto y la llegada de la frase. Añade la línea de bajo y escucha los intervalos en los tiempos fuertes. Prueba las voces interiores una por una. Revisa cómo enlazan con el acorde siguiente y si una nota del anterior se prolongó de más.
3. **Contrasta las repeticiones.** Busca el mismo motivo en otra vuelta, especialmente donde haya menos capas. Si la transcripción cambia cada vez que entra un hi-hat, una voz o un FX, aísla ese elemento antes de inventar una variación del lead. Conserva los cambios de fraseo que sí se oyen.
4. **Haz una prueba de descarte.** Aísla o silencia temporalmente la nota o grupo dudoso. Alterna la referencia, la versión sencilla y la detallada a volumen comparable. Escucha primero en seco y después con el instrumento real, porque el legato o el reinicio de una envolvente pueden cambiar el resultado. Si ambas versiones explican igual de bien el audio, conserva la más fácil de editar. Si la compleja reproduce un gesto que la simple pierde, conserva el gesto.

| Si ves esto | Comprueba antes de añadir o quitar notas |
|---|---|
| Teclas consecutivas que parecen una escala en un sampler | Revisa [las zonas y las raíces](vocal-chops.md#3-elegir-audio-v-sampler-o-síntesis). Transcribe la altura audible del corte. Una tecla puede ser solo un selector. |
| Escalera de notas diminutas alrededor de una altura | ¿Hay ataques separados o un solo vibrato, bend o slide continuo? Prueba una nota con expresión y compara la llegada. |
| Octavas que saltan sin motivo o acordes que aparecen al abrir el filtro | Busca cambios de fundamental, armónicos, FM, unísono y errores de octava del detector. Contrasta con el bajo. |
| Notas idénticas superpuestas o acordes densos en una línea aparentemente solista | Comprueba duplicados, ecos, colas y capas independientes. Separa por instrumento si son partes distintas. Verifica si el solapamiento activa glide. |
| Notas fuera de escala, saltos o roces contra la armonía | Revisa afinación y registro. Prueba si son notas de paso, apoyaturas, anticipaciones, intercambio modal o una tensión deliberada. Escucha de dónde vienen y adónde van. |
| Todo cae en la rejilla pero la frase perdió el groove | Compara acentos, duraciones, swing, tresillos y anticipaciones. Recupera la interpretación antes de aplicar Humanizar. |

**Ejemplo de dubstep o neurofunk.** Si oyes cuatro aperturas de un growl en un tiempo, prueba una nota sostenida con cuatro movimientos de filtro frente a cuatro notas cortas. Escucha si se reinician la altura, el ataque y la fase del gesto. Si el sub sostiene la misma nota y solo cambia el brillo del midbass, conserva esa independencia. Si distingues cuatro ataques reales, prográmalos. Usa el mismo criterio para distinguir repeticiones de delay de notas tocadas.

**Para dar la frase por buena**, identifica qué parte lleva el ritmo, cuál sostiene la armonía y qué cambia en la respuesta. Si una anomalía sigue sin explicación, indica su compás y la alternativa que probaste. Evita declarar que la teoría o una captura demuestran por sí solas lo que tocó el productor.

## Control de aceptación

- **Ritmo.** Sin efectos, percusión y bajo dejan los mismos huecos. Compara primer golpe, segundo apoyo, anticipaciones y último ataque. El final de una frase no añade un tiempo extra. A 146 BPM en 4/4 una semicorchea dura aproximadamente 102,74 ms. No uses ese ejemplo como valor por defecto.
- **Tonalidad.** Escucha por parejas bajo + armonía, bajo + lead y voz + acompañamiento. Si aparece una fricción ausente en la fuente, localiza el instante y comprueba primero nota, octava, duración, pitch bend y liberación. Después revisa filtros y enmascaramiento. Evita corregir armonía con EQ.
- **Fraseo.** Compara pregunta, respuesta y cierre también sobre un piano o timbre simple. Si solo reconoces la frase al subir volumen o activar el sample de refuerzo, revisa la parte editable. Si retirar el sample deja una textura abstracta sin altura definida, describe honestamente esa dependencia.
- **Fidelidad.** Reescucha a velocidad normal, a volumen igualado y también en mono. Si un cambio fundamental contradice la referencia, conserva la toma mejor respaldada. Si quieres proponer una reharmonización o una versión más convencional, hazlo solo como variante solicitada.
- **Informe breve.** Indica BPM y compás comprobados o estimados, centro tonal y confianza cuando corresponda, un ejemplo concreto de movimiento o acento preservado y el punto más incierto. Explica si la prueba fue auditiva, instrumental, numérica o una combinación.
