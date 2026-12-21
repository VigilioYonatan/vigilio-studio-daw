# Muestreo selectivo y prueba de dependencia

La pregunta útil es **qué parte de la interpretación desaparece al silenciar el audio extraído**. Una única muestra puede contener toda la melodía. Diez golpes de batería pueden servir a un patrón MIDI completamente editable. Decide por función y escucha.

## 1. Define qué debe seguir siendo editable

| Parte | Primera opción | Cuándo usar una muestra |
|---|---|---|
| Voz, frase o vocal chop | Stem aportado o voz separada. Conserva respiración, consonantes y dicción. | Puede llevar la frase si el encargo lo permite. Separa sílabas distintas y reutiliza las idénticas. Si el origen es dudoso, compara la [voz y el residual](vocal-chops.md). |
| Kick, snare, hats y FX | Patrón, acentos y salidas del Drum Rack. Para FX prueba envolventes, ruido y envíos. | Un golpe, articulación o cola identificable. Si basta un pad o una capa por velocity, evita duplicar el patrón. |
| Sub, Reese, bass lead y armonía | Notas, articulación, curvas de tono, envolventes, modulación y procesamiento nativos. | Solo si queda un detalle audible difícil de reproducir y se permite muestrearlo. Aísla ese detalle. Conserva el control de la frase y del sub. |
| Guitarra, piano, cuerdas y vientos | Instrumento apropiado. Compara el gesto real con una alternativa sobre el mismo MIDI. | Un ruido de púa o una respiración puede reforzar un gesto. Si el usuario pidió ejecución nativa, respétala incluso cuando la aproximación sea imperfecta. |

Si el usuario pide una técnica concreta, ajústate a ese alcance. El permiso de extraer voces no se extiende a un riff. Si pide síntesis pura, evita también ocultar el fragmento dentro de un oscilador, una tabla importada o un preset. Distingue los sonidos de fábrica del instrumento de los que derivaste de la referencia. Si el encargo es una obra basada en samples, explica qué se dispara y qué se interpreta.

## 2. Diagnostica antes de extraer

Elige la vuelta más difícil y otra parecida. Alinea un ataque reconocible al inicio y comprueba otro al final. Anota el tiempo del original, del WAV y de la regla del proyecto. Suma el desplazamiento del loop solo si el WAV empieza allí. Usa el mapa de tempo real cuando cambien los BPM o el compás.

1. **Frase.** Toca el motivo en seco. Comprueba nota inicial, destino, silencios y acentos. Un parcial que se desplaza puede venir de una nota sostenida con modulación. Si multiplicas notas para imitar cada oscilación, vuelve al [Piano Roll](teoria.md).
2. **Timbre.** Para un Reese que parece un motor compara el ciclo de apertura y cierre, el pulso del unison, la envolvente del filtro y el movimiento de los armónicos. Prueba por separado pitch bend, detune, FM y cambios de brillo. Mantén fija la fundamental si la fuente la sostiene. Revisa el resultado en mono.
3. **Contexto.** Alterna bajo solo, lead solo, ambos, batería y mezcla. Si el acento persiste donde el kick calla, investiga hat, ruido o FX. Si mover el fader apenas cambia el ataque pero aumenta la reducción de ganancia, revisa compresión, solapamiento y limitador antes de subir más.
4. **Repetición.** Compara la misma figura en otras vueltas. Busca primero un clip, una articulación o una automatización ya disponible. Conserva los cambios reales. Un refuerzo útil en el último drop puede estropear el primero.

Formula el resultado en una frase concreta. Por ejemplo, «la nota y el deslizamiento coinciden, pero al abrir el filtro falta el raspado corto antes de la respuesta». Si el problema es ritmo, afinación o sincronía, corrígelo antes de intentar ocultarlo con audio.

## 3. Si queda una diferencia audible

- Busca el momento más limpio. Compara centro, lados, voz separada y residual. Si usas varias repeticiones, alinea los ataques y comprueba polaridad antes de combinarlas. Si se cancelan o suenan huecas, conserva la toma más clara.
- Aísla el gesto mínimo con margen para el ataque y la cola. Retira silencios externos y coloca el clip compensando el recorte. Ajusta los fundidos al sonido. Escucha en solo si quedaron kick, snare, sub, sílabas o ambiente ajeno. Si se reconoce una sección completa, vuelve a aislar o descarta el recorte.
- Cuando el sub ya esté resuelto, elimina graves duplicados según lo que oigas. Revisa fase, afinación, anchura y segundo ataque en mono. Empieza con la capa silenciada, súbela hasta distinguir su función y vuelve a bajarla para identificar el mínimo útil. Deja espacio en la capa que se solapa solo durante ese gesto.
- Conserva el instrumento original y la opción de retirar el refuerzo. Si es un sample repetido, reutiliza el archivo. Separa funciones distintas, agrupa por destino y verifica que el mute incluya los envíos pertinentes. En V-Sampler comprueba raíz, rango, velocity, duración y disparos reales.
- Registra fuente y rango, transformación, pista, entradas, motivo y limitación. Distingue síntesis, resíntesis guiada por la referencia, muestra filtrada y voz separada. Un clip que activa audio mediante MIDI sigue usando una muestra.

## 4. Comprueba que la mejora se sostiene

Conserva el mismo origen, rango, compensación de latencia, máster y calidad. Deja que terminen las colas al cambiar de toma. Para juzgar el timbre iguala la sonoridad de la frase completa con ganancia de escucha. Para revisar picos y dinámica conserva además los renders sin nivelar.

| Comparación | Qué permite decidir |
|---|---|
| Original, revisión aprobada y propuesta | ¿Mejora el gesto correcto a igual sonoridad? Revisa también la entrada y la salida de la frase. |
| Propuesta con y sin las capas nuevas | ¿Qué aportan en la mezcla actual? Si ajustaste otras automatizaciones, el mute conserva esos cambios. Usa el render anterior para comparar versiones. |
| Instrumento sin todos sus refuerzos extraídos, incluidos los heredados | ¿Siguen presentes las notas, el ritmo y el movimiento principal? Mantén las voces y la percusión independientes. Si comparten bus, silencia solo los canales necesarios en una copia. |
| Mejor toma nativa frente a la híbrida | Si atenuaste el synth para dejar sitio, recupera su balance previo para esta prueba. De lo contrario, el mute puede exagerar la necesidad de la muestra. |
| Solo, mezcla, mono y estéreo | Busca filtraciones, pérdida de grave, ataques dobles y cambios de anchura. Revisa pasajes protegidos y masteriza al final. |

**Decisión.** Descarta la capa si la ventaja desaparece al igualar nivel, si duplica otra fuente o si empeora el resto. Si el motivo solo se reconoce con la muestra, decláralo dependiente de ella. Si el objetivo era recrearlo con instrumentos, vuelve al diseño nativo o entrega la aproximación con su límite. Evita seguir acumulando versiones cuando la última prueba no ayuda.

## 5. Audita lo acumulado

Ejecuta desde la carpeta de la skill con Python 3.10 o posterior. Las tres consultas son de solo lectura.

```sh
python -X utf8 scripts/arreglo.py actual.vdawpack --muestras
python -X utf8 scripts/arreglo.py actual.vdawpack --muestras --anterior previa.vdawpack
python -X utf8 scripts/arreglo.py actual.vdawpack --resumen --chops ID_PISTA
```

El inventario agrupa archivos por SHA-256 de sus bytes. El segundo comando cuenta contenidos nuevos, heredados y retirados. Lista las incorporaciones y los cambios de cantidad de vínculos por pista y función. Revisa clips de audio, tomas, archivos de Freeze, zonas de instrumento, pads y sus capas, wavetables, muestras y zonas Multi de Vigilio Synth. Tanto `--medios` como `--muestras` comprueban que los medios vinculados estén declarados. Una pista congelada puede contener su propia interpretación nativa. Distingue esa impresión de una extracción de la referencia. Una zona también puede estar asignada sin dispararse en el tramo escuchado. Un archivo sin vínculo reconocido requiere revisión manual. Dos codificaciones del mismo sonido pueden tener hashes distintos.

Las cantidades incluyen asignaciones silenciadas. Cambiar de posición un clip, mover una perilla o disparar más veces una zona puede dejar intacto el inventario. Usa `--chops` solo para [disparadores monofónicos sin transposición](vocal-chops.md#4-tiempo-y-control-de-disparadores). Comprueba los demás mapas en Vigilio. Para estudiar acumulación compara también contra la última versión anterior a los refuerzos, si existe.

**Informe breve.** Indica por separado los archivos nuevos, los usos repetidos y lo que oíste al silenciar. Si mencionas segundos de material único, aclara si incluyen todas las revisiones o solo la última. Ni esa duración ni el recuento miden el porcentaje de la canción que es síntesis. Si solo analizaste el paquete, deja explícito que la dependencia sonora queda por comprobar.
