---
name: vigilio-recrear-audio
description: Reconstruye una canción, drop, voz, riff o fragmento de MP3, WAV u otro audio aportado por el usuario en Vigilio Studio DAW. Úsala para recreaciones fieles y editables, análisis por oído, extracción de frases, vocal chops, texturas ambiguas, V-Sampler, diseño sonoro, teoría musical aplicada, mezcla y mastering de la recreación, organización por buses, Drum Rack con canales por pad, compatibilidad de paquetes, limpieza de clips y comparación de una versión con su referencia. También para auditar buenas y malas prácticas o corregir un tramo concreto de un .vdawpack conservando lo aprobado.
---

# Vigilio · Recrear audio por capas

Entrega una sesión que el músico pueda abrir, entender, tocar y modificar. Mantén la referencia fuera del render musical. Distingue siempre lo escuchado, lo medido, lo inferido y lo que realmente construiste.

## Empezar por el encargo

1. Identifica fuente, intervalo, destino y partes aprobadas. Si el usuario da una frase o una captura, localízala de oído y por pista, nombre, ID y vecinos. Un timestamp del MP3 puede apuntar a otro compás del proyecto. Si falta el archivo busca entre los adjuntos y rutas indicadas. Pregunta solo por lo imprescindible.
2. Distingue análisis, recreación nueva y revisión puntual. Si solo pide una explicación, responde sin efectuar cambios. Si pide mejorar un clip, limita el trabajo a ese pasaje. Conserva automatización y sonido fuera de él. Crea la siguiente versión libre en una carpeta aparte. Nunca sobrescribas la fuente, la última versión ni los originales separados.
3. Si pide MCP, consulta la sesión antes de actuar. Si pide exclusivamente MCP, respétalo. Si la sesión difiere de la copia, averigua qué se perdería al sustituirla. Consulta [Vigilio, MCP y verificación](references/vigilio.md) al trabajar en el DAW o empaquetar.
4. Guarda una línea base. Anota revisión, BPM, compás, marcadores, buses, pistas, clips, medios, mute, solo, automatización y rango de loop. Renderiza lo aprobado antes de tocarlo si el motor está disponible.

## Buenas y malas prácticas

Al revisar una recreación o decidir una corrección, consulta el apartado pertinente de [Buenas y malas prácticas en Vigilio Studio](references/practicas.md). Selecciona el síntoma concreto, prueba una alternativa y comprueba si mejora la frase en contexto. Distingue errores comprobados, decisiones creativas y dudas sobre la fuente. No cambies una interpretación solo por su aspecto o por una cifra aislada. Si el usuario pide una auditoría, prioriza los problemas que afectan al sonido o a la apertura del proyecto y señala dónde se oyen o cómo reproducirlos.

## Organización y repeticiones en Arrangement

Antes de transcribir o modificar, aplica [Separar sonidos y reconocer repeticiones](references/repeticiones.md). Escucha el original y compara las vueltas A, A′ y B por instrumento. Conserva el patrón que coincide y cambia únicamente lo respaldado por el audio. Da una pista propia a cada voz, FX, bajo o lead que requiera edición independiente. Reutilízala en las repeticiones. En batería separa los sonidos con pads y canales de mezcla dentro del mismo kit. Organiza buses reales y secciones con nombre, color y rango de compases. Comprueba el cierre de hats, las rutas y la mezcla después de separar.

## Batería en Vigilio

Para crear, unir, revisar o exportar un kit sigue [Drum Rack y compatibilidad](references/drum-rack.md). Usa un rack por kit, un clip MIDI por frase y un pad por sonido que necesite control independiente. Piano Roll y 16 Steps editan el mismo patrón. En **Canales** abre solo los pads necesarios para mezclar, automatizar y exportar por separado. Conserva los silencios del ciclo y comprueba choke, capas, fase y la ruta al bus DRUMS.

Antes de entregar, prueba la apertura en la versión de destino. Ante «Bus inexistente» distingue un enlace de pad válido que un lector antiguo no reconoce de una ruta realmente rota. Conserva la mezcla y los medios. Verifica tanto la reproducción por pad como el conjunto y comunica cualquier limitación de la copia compatible.

## Revisar el resultado musical

Aplica [De la referencia al máster](references/produccion.md) en recreaciones, correcciones y remixes. Si el usuario da su exportación, escucha ese WAV además del MP3 y del render de prueba. Comprueba la [frase en el Piano Roll](references/produccion.md#comprobación-en-el-piano-roll-de-vigilio), el [diseño sonoro en instrumentos nativos](references/produccion.md#diseño-sonoro-en-vigilio-synth-e-instrumentos-nativos), el arreglo, la [mezcla por capas](references/produccion.md#pasada-de-mezcla-en-vigilio) y el [máster exportado](references/produccion.md#mastering-y-entrega-en-vigilio). Para una revisión puntual limita los cambios a su alcance. Distingue los controles efectivamente probados de los pendientes. Distingue objetivos de réplica y remix. Resuelve primero el ritmo, el motivo y los silencios. Acepta un cambio solo tras comparar la misma frase a nivel igualado y verificar el tramo protegido.

## Escucha y teoría musical antes de producir

Lee [Control musical por oído](references/teoria.md) al iniciar cada recreación o revisión. Haz tres escuchas diferenciadas del fragmento y su contexto. Identifica primero el pulso, después reproduce el contorno de la frase en MIDI para contrastarlo con la fuente y comprueba bajo, acordes y resolución con un instrumento seco. Escribe una hipótesis y prueba la alternativa que más podría confundirte. Si el audio es inaccesible, no afirmes haberlo escuchado.

Antes de aprobar una toma vuelve a compararla sin FX y dentro de la mezcla. Revisa tempo, acentos, intervalos, registro, inversiones, conducción de voces, afinación y silencios. Una digitación fácil, un pico del espectro o la nota más cercana de la escala no justifican por sí solos una elección. Si el timbre se parece pero la frase cambia, vuelve al MIDI. Si la disonancia es intencional en la fuente, respétala y explica qué oyes. Incluye una nota breve sobre la decisión musical más importante en la entrega.

### Piano Roll antes de diseñar el sonido

**Si el Piano Roll se llena de notas que no puedes explicar al escuchar la frase, detén la transcripción y vuelve a la fuente.** Revisa cada voz por separado siguiendo la [auditoría del Piano Roll](references/teoria.md#auditoría-del-piano-roll). Empieza con la versión más sencilla que conserve el motivo, el ritmo, la armonía y los silencios. Añade detalles solo cuando puedas identificar qué se perdería al quitarlos. La densidad visual es una señal para investigar. Una parte compleja puede ser fiel. No borres notas, fuerces una escala ni cuantices todo por apariencia.

## Cuando una voz parece un synth o al revés

Ante un chop, coro, growl, voz robotizada, compuerta o sample dudoso, aplica [Vocal chops, pulsos y texturas ambiguas](references/vocal-chops.md) antes de diseñar el patch. Compara una emisión continua modulada, reataques y cortes. Escucha tanto la voz separada como el residual. Separa la respuesta del pulso y comprueba si cambia el sub. Distingue el origen probable del sonido y el método que usaste para recrearlo. Si las teclas seleccionan muestras, verifica su mapa antes de interpretarlas como melodía.

## Escuchar y reconstruir

- Escucha a velocidad normal, luego más lento los ataques difíciles y otra vez a velocidad normal. Si solo tienes medidas, dilo. Prepara un mapa con tiempo de fuente, compás de destino, rol, inicio y fin, altura o ruido, articulación, paneo, cola, evidencia y método. Resuelve primero tempo, primer tiempo, silencios, groove y diálogo entre capas. No traslades el BPM de un proyecto anterior.
- Sigue [Escucha, voces y síntesis](references/sonido.md). Para cada elemento decide si se interpreta, se sintetiza, se extrae o se combina. Prioriza Vigilio Synth, instrumentos nativos y MIDI en sub, bass, leads y armonía. Usa samples en voces, drums y FX según el encargo. Si un gesto resulta difícil y se permite sampling, aísla solo la textura necesaria en una pista silenciable, conserva la versión editable y explica su procedencia. Respeta una petición de síntesis pura.
- Una voz distinta requiere un archivo y un clip propios. Conserva respiraciones útiles y elimina los márgenes vacíos. Nunca presentes un trozo del máster como voz aislada o diseño de synth. No mezcles la referencia completa ni una copia oculta para simular semejanza.
- Separa DRUMS, SUB/BASS, LEADS, MUSIC, VOX y FX en buses reales según lo que exista. Separa los refuerzos extraídos. En una revisión conserva el ruteo aprobado fuera del alcance. Aplica [Arquitectura, recorte y mezcla](references/arreglo.md) para nombrar, ordenar, recortar, automatizar y mezclar.
- Construye primero la frase de mayor dificultad. Escucha cada rol solo, con su contraparte y en contexto. Corrige una causa por pasada. Progresa desde el patrón y la envolvente hacia el timbre, la imagen estéreo y el nivel final. Reutiliza la capa probada en las repeticiones con las variaciones reales de la fuente.

## Controles de calidad

1. Audita el arreglo con `python scripts/arreglo.py "proyecto.vdawpack"`. Usa `--resumen --medios` para comprobar ruteo, canales y medios, y añade `--v173` si se requiere ese lector. Sin `--resumen` revisa también márgenes MIDI y huecos internos. Solo corrige clips seleccionados hacia una copia nueva. Para voces y audio usa los límites escuchados, no los de una nota MIDI.
2. Si una pista selecciona cortes monofónicos sin transponer, usa el [control de disparadores](references/vocal-chops.md#4-tiempo-y-control-de-disparadores) con `--chops`. Contrasta los ataques escritos con el MP3 y escucha el render. Para otros mapas verifica sus zonas y articulaciones en el instrumento.
3. Para audición nivelada y frases recortadas usa [los ejemplos de audio](references/sonido.md) y `python scripts/audio.py --help`. Ejecuta desde la carpeta de la skill o resuelve rutas absolutas. Los scripts requieren Python 3.10+ y las operaciones de sonido requieren FFmpeg. El DAW puede hacer las tareas manualmente si faltan esas herramientas.
4. Compara referencia, versión previa y nueva, alineadas y al mismo nivel, en estéreo y mono. Anota dónde mejoró la frase y qué sigue distinto. Si una modificación empeora la escucha, revierte solo esa modificación. Si la propuesta depende de muestras, prueba también con su bus silenciado.
5. Reabre el .vdawpack final en una sesión limpia y usa el motor de Vigilio para renderizar. Comprueba archivos, entradas, colas, ruteo, transiciones, loop y tramos protegidos. Distingue reproducción en tiempo real de exportación offline. Si una comprobación no fue posible, márcala como pendiente.

## Entregar

Da enlaces a un único proyecto principal, mezcla WAV, fragmento revisado y A/B cuando proceda. Si hay variantes A/B, identifica la activa, explica cómo alternarlas y marca los tiempos del WAV comparativo. Incluye el punto exacto para escuchar, qué pistas aislar, qué se sintetizó, qué se extrajo, diferencias pendientes y estado real de la sesión MCP. No inventes porcentajes de semejanza, stems limpios, plugins del productor ni pruebas. Conserva todo local salvo petición expresa de compartir o publicar.
