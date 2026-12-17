# Separar sonidos y reconocer repeticiones

## Antes de añadir una pista o una nota

Escucha el archivo original y la exportación si existe. Localiza al menos una vuelta completa, la vuelta siguiente y su salida. Alinea el primer ataque y verifica el final. Si son secciones no contiguas, anota por separado el segundo de la fuente y el compás real del proyecto.

1. Compara kick y snare contra el pulso. Revisa el patrón de hats, el sub, la primera nota del motivo y la cola de los FX. Aísla cada papel musical y luego vuelve a la mezcla.
2. Anota por vuelta los ataques relativos, los intervalos, el registro, las duraciones, las intensidades y los silencios. Compara el MIDI en seco y el audio de referencia a velocidad normal. Repite despacio si se confunden un eco, un ataque o un cambio de filtro.
3. Clasifica A si el patrón se repite, A′ si cambia algo y B si aparece una idea distinta. Un mismo ritmo puede llevar otras notas. Compartir escala tampoco demuestra que sea el mismo motivo. Contrasta transposición, cambios de bajo, inversiones y respuesta rítmica. Una correlación alta puede deberse al kick común.
4. Reutiliza una toma comprobada para las coincidencias y edita solo la diferencia audible. Si todo es idéntico, usa duplicación o clips vinculados cuando se pueda editar en conjunto. Desvincula antes de hacer una variante. Reutiliza los medios por ID. Si cambia el timbre sobre las mismas notas, revisa automatización, articulación, octava y efectos antes de inventar una melodía.
5. Conserva los cortes, anacrusas y finales que cambian realmente. Registra la duda si dos lecturas son plausibles. Evita aplicar Humanizar o Cuantizar al proyecto entero para justificar diferencias de transcripción.

Si un patrón parece un vocal chop, compara la entrada, el sostén y el cierre de cada repetición con [estas pruebas](vocal-chops.md). Reutiliza el medio cuando la única diferencia sea el note-off y el sampler realmente corte el sonido. Si la última sílaba cambia, conserva una variante.

## Una línea por sonido independiente

En batería, separa por pad y canal dentro del mismo kit siguiendo [Drum Rack](drum-rack.md). En el resto del Arrangement dedica una pista propia a cada sonido diferente que necesite edición, mute, mezcla, automatización o exportación independiente. Reutiliza esa línea en todas las vueltas del mismo sonido. Mantén en ella los cambios expresivos de su propia interpretación. Evita tanto los sonidos distintos alternados en una misma línea como las pistas duplicadas para cada repetición.

| Grupo | Separación y prueba |
|---|---|
| DRUMS | Programa Kick, Snare, Closed Hat, Open Hat, Crash y percusión en filas del patrón compartido. Un fill puede ser una variante de esa frase. Da canales propios a los refuerzos independientes. Verifica el mapeo MIDI. Escucha kick con sub y el cierre del Open Hat al entrar el Closed Hat. |
| BASS | Separa sub, armónicos, growls, cuerpo y respuestas con identidad propia. Comprueba fundamental, fase, huecos y pitch bend. Reutiliza el mismo riff si solo varía el filtro. |
| LEADS y MUSIC | Separa motivo, respuesta, dobles, armonía, pads y guitarra según su función. Una sola línea de lead puede cambiar de registro y una pista de acordes puede ser polifónica. |
| VOX | Frases distintas en archivos y clips recortados. Separa voces, respuestas y procesos diferentes en líneas propias. Reutiliza el mismo corte para una repetición idéntica. |
| FX y TEXTURAS | Separa risers, impactos, reversas, barridos, cortes y capas de apoyo. Nombra por gesto. Agrupa los cortes afines en un bus plegable y conserva los silencios entre ellos. |

Usa buses reales y nombres breves. Abre primero el grupo que el usuario quiere estudiar. Pliega los grupos grandes para que el arreglo siga siendo legible. En el kit compartido conserva los disparos en el rack y usa los canales solo para mezclar. Si excepcionalmente extraes un pad a una pista con MIDI propio, retira o silencia el disparo duplicado en la copia. Comprueba choke, puerta, duración, round robin, Velocity y colas. Si el choke es local al rack, reproduce el cierre real con la duración y el fundido adecuados y compara el render. Si una operación altera la interpretación protegida, conserva esa interacción y explica la excepción.

## Secciones visibles

Construye franjas con marcadores reales y rangos según la música. Por ejemplo, Intro, Riff A, Riff A′, Lift, Voz, Llamada y Respuesta. Repite el color de una familia. Usa el final del proyecto para cerrar la última región. Muestra compases desde uno y conserva posiciones fraccionarias. Ajusta nombres al ancho disponible sin perder el nombre completo en el detalle. No copies los números de una captura a otra canción ni inventes una intro. Evita clips mudos que falseen la estructura o disparen notas.

## Herramientas y aceptación

- Usa Arrangement para secciones y recortes, Piano Roll para el contorno, duración y VE, Drum Rack para pads, Vigilio Synth para las voces editables y automatización para los gestos continuos. Prueba EQ Eight, Utility y los medidores de Master solo para corregir problemas concretos. No agregues plugins por rutina.
- Guarda el mapa de índices e IDs antes de reordenar. Reconstruye asociaciones de clips, racks, instrumentos, automatizaciones por ID de dispositivo, envíos, escenas y sidechains. Verifica que una pista llega al Master por una única ruta seca. Comparte una cadena en un subgrupo cuando respete el balance, los envíos y la automatización. Comprueba el efecto de los filtros del nuevo bus.
- Comprueba los eventos por instrumento y posición absoluta antes y después. Distingue cambios musicales deliberados de la simple separación. Valida los medios del paquete, abre en una sesión limpia y prueba Mute y Solo por familia. Escucha el render, los empalmes y la vuelta del loop. Revisa picos, estéreo y mono. Conserva la versión previa e indica cuáles pruebas se realizaron.
