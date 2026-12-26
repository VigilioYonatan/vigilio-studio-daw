# Voces y karaoke

## Videoclip por secciones

- **Separa tres decisiones.** Qué audio se oye, qué instrumento ocupa el panel y cuándo aparece el videoclip. «Muestra menos vocales» en una revisión de imagen reduce el espacio de la pista vocal. Conserva el canto de la mezcla aprobada. Usa el videoclip proporcionado sin su audio, salvo petición expresa.
- **Marca frases completas a oído.** Escucha la voz aislada y la mezcla. Si se pide «solo cuando canta», define el intervalo desde el primer ataque del verso o coro hasta su última sílaba audible. Conserva las respiraciones, respuestas y pausas internas en una toma continua. Excluye llamadas sueltas, ad-libs breves y chops aislados, salvo protagonismo solicitado. Cierra la ventana cuando vuelva una sección instrumental. Las marcas de karaoke pueden cambiar palabra por palabra sin abrir ni cerrar la cámara. Los intervalos explícitos del usuario prevalecen.
- **Protege la interpretación.** Durante el verso deja a la vista el instrumento que suena. En guitarra conserva el cuerpo a ancho completo y sitúa el videoclip al lado del diapasón, respetando su proporción. Evita tapar arreglo, transporte o notas con una imagen semitransparente. Reserva una onda vocal grande para una explicación de la voz. Al salir recupera el espacio instrumental sin mover el título.
- **Sincroniza contra la actuación.** Busca consonantes, gestos o golpes coincidentes al principio, en medio y al final. Guarda pares de tiempos proyecto–videoclip. Si cambia el desfase, interpola entre anclas verificadas y revisa el movimiento a velocidad real. Si son interpretaciones distintas, usa planos de banda donde los labios no encajen y declara el límite. Nunca estires la mezcla aprobada para corregir el video.
- **Verifica el archivo final.** Mira antes, dentro y después de cada intervalo, incluida alguna respiración. Comprueba que no se reinicie el videoclip cuando cambia la letra, que no se cuele en llamadas breves y que no queden marcos vacíos. Para trasladar los tramos tras recortar consulta [revisiones](revisiones.md#trasladar-un-verso).

## Qué escribir

1. Escucha primero la mezcla. Aísla el bus vocal y después las pistas de llamada, respuesta, refuerzo y cortes. Comprueba si realmente hay lenguaje inteligible. Un timbre parecido a una vocal puede ser un sintetizador. Una voz afinada puede sonar como un lead.
2. Si el usuario solicita letra oficial, verifica el texto publicado por el artista, sello o fuente autorizada y enlaza la fuente en la entrega. Que la página o el video sean oficiales no prueba que incluyan letra escrita. Sigue la versión que se oye y usa el material disponible con permiso.
3. Si no hay texto verificable, identifica como transcripción lo que distingues en el audio facilitado. Omite las sílabas dudosas. No completes una frase por el título ni por una transcripción automática. En un instrumental deja la franja libre. Si pide solo texto oficial y no se consigue, deja la capa editable pendiente.

## Vocal chops

1. **Identifica el origen.** Distingue la voz del clip de apertura, el sample aislado, la pista procesada del DAW y cualquier tramo del máster externo. Registra en qué tomas aparece cada uno. Para restaurar la demo escucha la versión aprobada con sus capas y su ganancia. Un solo vocal puede sonar distinto de esa mezcla.
2. **Escucha llamada, respuesta y cola.** Aísla el canal seco y compara con efectos y con la mezcla completa. Marca cada consonante, ataque, silencio y repetición sobre la cuadrícula. Si dos «TA» suenan muy juntos, comprueba si ya estaban en la referencia, si es un delay o si se superponen dos tomas. Elimina solo el duplicado comprobado. Una pausa rítmica puede ser parte de la interpretación.
3. **Conserva la frase.** Si falta una sílaba recupera su clip y su posición. No rellenes el hueco estirando las vocales vecinas ni cambies la voz por un synth. Si falta tiempo, abrevia una demostración secundaria sin cortar ataques y conserva el punto de entrada de la mezcla acordado. Si el recorte solicitado contradice una frase protegida, localiza el choque antes de exportar.
4. **Muestra lo que suena.** Usa la forma de onda de la fuente audible y las entradas reales de los clips. Si muestras un bus aislado, identifícalo. Actualiza barras, nombres, cursor y subtítulos al cambiar la edición. Una frase sin palabras claras funciona con `VOCAL CHOPS`, `CALL` y `REPLY`. Evita inventar letra. Identifica un fragmento del MP3 como referencia, incluso cuando solo dure dos compases.
5. **Comprueba el MP4.** Escucha desde el golpe anterior hasta la entrada siguiente en la versión aprobada y en la nueva. Verifica el final de la última sílaba y el primer Kick. Comprueba por separado cada reaparición de la frase. Para una corrección puntual entrega un recorte con contexto tomado del archivo final.

## Sincronizar por palabra

Registra cada entrada en segundos absolutos del video, con origen, palabras, inicios y final. Ejemplo de **estructura** con palabras de demostración:

```json
{"source":"voice-reply","starts":[15.694,16.034,16.414],"words":["Feel","the","beat"],"end":16.714}
```

- Lleva el inicio del clip a la línea de tiempo del video. Resta el inicio del fragmento fuente y añade el inicio de la toma. Compensa recortes, reproducción inversa, warp y silencios antes de la primera consonante. Si hay cambios de velocidad, mide sobre el audio ya procesado.
- Escucha a velocidad normal y, si hace falta, más lento. Usa ataques, forma de onda y energía como pistas. Ajusta las palabras a oído, no repartiendo el tiempo por caracteres. Una respuesta puede comenzar dos décimas después de la llamada relativa a su clip.
- Separa las repeticiones que sí se oyen. Evita duplicar texto por dobles, armonías o ecos de la misma frase. Si reutilizas un pasaje vocal en la introducción, crea entradas propias para ese tiempo del video.
- Valida una marca por palabra, tiempos crecientes, fin posterior, sin invasión del corte siguiente. Durante cada intervalo deja resaltadas las palabras cantadas, ilumina progresivamente la actual y conserva las futuras en blanco. Retira la línea al terminar.
- Conserva el título grande fijo y blanco. Coloca la frase debajo, centrada entre sección y contador. En la plantilla de 1080 px, prueba con 46–50 px de altura tipográfica y mide el ancho renderizado. Divide por respiraciones si hay colisión. Para frases largas retira temporalmente datos secundarios y reserva espacio sin tapar Play.

## Entrega y revisión

Integra la letra en los cuadros de la copia social. Si se necesita una versión editable, entrega SRT por frase y ASS con `\kf` por palabra. En ASS usa centésimas de segundo y diferencias entre límites absolutos redondeados. Ajusta la última sílaba para terminar exactamente con la frase. El SRT no conserva el relleno por palabra. Evita aplicar el archivo otra vez sobre un video que ya lleva el texto incrustado.

Revisa en el MP4 la primera llamada, la respuesta, el cambio de registro, la última repetición y un silencio. Comprueba que el título no cambie de color. El recuento esperado proviene de la lista de entradas de esta edición, nunca de otro proyecto.
