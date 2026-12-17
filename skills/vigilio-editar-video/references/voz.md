# Voces y karaoke

## Qué escribir

1. Escucha primero la mezcla. Aísla el bus vocal y después las pistas de llamada, respuesta, refuerzo y cortes. Comprueba si realmente hay lenguaje inteligible. Un timbre parecido a una vocal puede ser un sintetizador. Una voz afinada puede sonar como un lead.
2. Si el usuario solicita letra oficial, verifica el texto publicado por el artista, sello o fuente autorizada y enlaza la fuente en la entrega. Que la página o el video sean oficiales no prueba que incluyan letra escrita. Sigue la versión que se oye y usa el material disponible con permiso.
3. Si no hay texto verificable, identifica como transcripción lo que distingues en el audio facilitado. Omite las sílabas dudosas. No completes una frase por el título ni por una transcripción automática. En un instrumental deja la franja libre. Si pide solo texto oficial y no se consigue, deja la capa editable pendiente.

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
