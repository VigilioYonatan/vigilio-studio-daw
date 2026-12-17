# Arquitectura, recorte y mezcla en Vigilio

## Plantilla adaptable

Ordena por función. Crea solo los buses y las capas que tengan material. En proyectos pequeños combina funciones afines si el usuario lo prefiere. Conserva DRUMS y LEADS independientes. Si el DAW no permite crear una ruta por el método escogido, cambia de método autorizado o informa de la limitación. Una etiqueta no enruta audio.

| Orden y color sugerido | Pistas hijas de ejemplo | Qué controlar juntas |
|---|---|---|
| 01 DRUMS · azul | Kick · Snare · Hats · Perc · Break | Ataques y groove. Usa un [Drum Rack por kit](drum-rack.md) con canales por pad y deja los breaks independientes en sus pistas |
| 02 BASS · violeta | Sub · Midbass Call · Midbass Reply · Growl | Relación tonal y espacio con kick. Si hay varias capas de sub, agrúpalas aparte |
| 03 LEADS · rosa | Hook · Answer · Shine | Voz principal, respuestas, bends y silencios |
| 04 MUSIC · verde | Chords · Pad · Guitar · Pluck | Inversiones, registro y espacio para el motivo |
| 05 VOX · turquesa | Principal · Dobles · Adlibs · Chops | Respiraciones, inteligibilidad y envíos por frase |
| 06 FX · ámbar | Riser · Impact · Reverse · Tail | Dirección de las transiciones y final de cola |
| 07 TEXTURAS · gris | Apoyo extraído · Ataque metálico | Poder apagar lo extraído y estudiar la síntesis restante |

Ruta deseada de ejemplo: pista Lead → bus LEADS → Master. Usa entradas auxiliares para reverb o delay compartidos cuando convenga. Evita una segunda salida seca a Master. Comprueba solo y mute de cada bus. Si agrupas después de mezclar, compara el nivel y compensación antes y después. Revisa si el nuevo bus trae EQ o compresión activados. Conserva el sub centrado cuando sea apropiado. No estreches todo el bass por defecto.

Nombra el proyecto por frase, tempo verificado y versión, por ejemplo `Carbon_Teeth_146_V09`. Pista por función y gesto, por ejemplo `Lead · Llamada ascendente`. Clip por frase y variante, por ejemplo `Pregunta A · corta`, `Respuesta B · cierre`. Archivo vocal por orden y contenido breve, por ejemplo `03_Voz_Cierre.wav`. Evita `Audio 13`, `Final final`, valores de frecuencia sin medir y nombres de instrumentos no confirmados. Añade marcadores de sección, cambio de patrón y entrada de voz.

## Recortar sin mover la música

- En una batería compartida respeta el ciclo completo del patrón. No recortes el inicio por el silencio de un pad ni acortes un compás con anticipaciones o contratiempos.
- Deja el silencio en la línea de tiempo. Acota los clips a las frases. En MIDI usa el primer ataque y el último final, incluyendo notas solapadas. Conserva la anticipación, las pausas expresivas internas, tresillos, notas fantasma y colas. No llenes el espacio donde una pista espera su respuesta.
- En clips lineales simples de 4/4, Vigilio usa 16 pasos internos por compás. El Grid visible puede ser distinto. Para retirar L pasos por la izquierda, usa `inicioNuevo = inicio + L/16` y `sNueva = s − L`. Si el borde derecho original deseado es R pasos relativos al inicio antiguo, usa `lenNueva = (R−L)/16`. No cambies d, p ni v. Compara `inicio + s/16` y `inicio + (s+d)/16` de cada nota antes y después. Numeración interna desde cero, visual desde uno.
- Ejemplo real del caso «Llamada B / Respuesta B». Los dos clips empezaban en 9 y duraban 8 compases. A 16 pasos por compás, 64,78–95,98 deja 4 compases completos delante y 2 detrás. Recorta a inicio 13 y duración 2. Para 96,78–119,98 usa inicio 15 y duración 1,5. El primer ataque queda en s = 0,78 en ambos. Los inicios musicales siguen en 13,04875 y 15,04875. No redondees ese 0,78 a cero.
- Si quedan islas separadas por silencios largos, escucha y divide por frase donde no haya notas sostenidas, CC activos ni colas truncadas. Mantén el silencio absoluto entre las nuevas piezas. No partas una ligadura, un pickup o el hueco expresivo de una misma frase por una regla visual.
- Con loops, desplazamiento de fuente, automatización interna, sustain, expresión, Session, warp, congelados, cambios de compás o tempo, trabaja desde el editor nativo y verifica el resultado. Una envolvente o un LFO puede depender del comienzo del clip. Conserva también los márgenes de los loops que deben medir un número exacto de compases.
- En audio separa cada frase como región propia. Para eliminar un margen izquierdo de 120 ms, retrasa la región esos mismos 120 ms y adelanta el punto de lectura de la fuente en lo correspondiente, o usa un archivo recortado y offset cero. Nunca hagas las dos correcciones de fuente a la vez. En warp usa el mapa de marcadores. Aplica fundidos cortos solo si resuelven un clic y no comen el golpe. Revisa consonantes y reverb en contexto.

### Ayudante incluido

```text
python scripts/arreglo.py "V8.vdawpack"
python scripts/arreglo.py "V8.vdawpack" --clip ct6-15-B --clip ct6-16-B --salida "Prueba_recortada.vdawpack"
```

Primero lee la auditoría. Los IDs del ejemplo solo sirven si aparecen en el proyecto. El script trata márgenes MIDI de clips simples en 4/4 con rejilla de una semicorchea, deja el audio intacto y señala huecos de un compás o más. Si el proyecto incluye regiones enlazadas, automatizaciones o reinicios de fase que dependen de la región, revisa manualmente antes de aceptar el resultado. El análisis comprueba el ruteo nativo y compatible. Usa `--resumen --medios` antes de la prueba de señal. El recorte automático excluye los patrones con canales de pad. Reabre la copia y escucha los empalmes.

## Mezclar por problemas observables

1. Comienza a nivel moderado, con margen de pico y sin forzar el limitador. Equilibra kick, sub y snare. Si desaparecen juntos, revisa inicio, afinación, duración, fase y compensación de latencia antes de comprimir. Sidechain solo donde falte espacio y con recuperación al ritmo correcto.
2. Suma voz o motivo principal y reserva sus huecos. Alterna llamada y respuesta. Si una nota importante se pierde, prueba registro, duración, velocity y volumen. Evita apilar unísonos para compensar un acorde incorrecto.
3. Usa EQ Eight para problemas concretos. Contrasta señal seca y procesada al mismo nivel. Automatiza frecuencia, ganancia o Q si el conflicto se desplaza. Evita filtros de corte fijo que quiten la fundamental. Compara antes de añadir saturación, Glue Comp o multibanda. No copies una cadena a todas las pistas.
4. Dibuja puntos de entrada y retorno en cada automatización. Revisa el valor justo antes y después. Bends, cutoff, posición de tabla y volumen tienen funciones diferentes. Evita que una automatización para un clip cambie el anterior. Para efectos de cola escucha más allá de los límites y compara la transición al repetir el loop.
5. Evalúa correlación, centro, anchura, balance tonal y reducción de ganancia. Conserva la dinámica de la referencia sin perseguir su volumen. Documenta techo, LUFS medidos y true peak si hay medidor. Una misma lectura de LUFS o Side/Mid no demuestra que dos sonidos sean iguales.
