---
name: vigilio-recrear-audio
description: Recrea música desde MP3, WAV o stems en Vigilio Studio. Prioriza instrumentos nativos y MIDI editable, distingue voces y vocal chops de síntesis, y evalúa cuándo conviene usar samples. Sirve también para comparar versiones, auditar capas y corregir un tramo de un .vdawpack conservando lo aprobado.
---

# Vigilio · Recrear audio por capas

Entrega una sesión que el músico pueda abrir, entender, tocar y modificar. Mantén la referencia fuera del render musical. Distingue siempre lo escuchado, lo medido, lo inferido y lo que realmente construiste.

## Práctica y validación en Academy

Alt+U abre los talleres 11 a 14. Para probar una técnica sin modificar la sesión, usa 87 para ataque y aire de quena, 98 para ensayar modos de escritura, 110 para combinar moduladores, 118 para comparar Warp y 135–140 para efectos vocales. El 119 obtiene armónicos, ruido y ataques. El 120 presupone notas monofónicas aisladas. No atribuyas una identidad instrumental a partir de estas pruebas. El informe ABX y el WAV de práctica describen el ejercicio. Verifica por separado el render del proyecto con sus propias pistas y niveles.

## Herramientas de Vigilio y ejemplos

Consulta el [taller de recreación y producción](references/taller.md) antes de decidir cómo reconstruir el tramo. La versión incluida en **Skill musical → Ver** del DAW ofrece las mismas trece fichas. Elige las que encajen con la duda y la versión instalada. Comprueba la disponibilidad real de los controles en la sesión. Una opción del editor puede requerir intervención en la interfaz aunque MCP esté conectado.

- Para un fragmento de un MP3 prepara una correspondencia entre segundos originales y compases locales. Distingue ataques de colas. Comprueba primero una frase A y su repetición, después identifica lo que realmente cambia en B.
- Para una voz enfrentada a un instrumento compara el modelo estándar y FT si está instalado. Evalúa fugas, respiración y movimiento de las alturas. Si aparece una guitarra en el stem de voz, conserva la duda hasta revisar el original. Compara el bajo con el kick y la melodía por separado antes de aceptar MIDI automático.
- Para diseño sonoro abre solo la ficha necesaria. [Bajo con movimiento y buses paralelos](references/taller.md#bajo-con-movimiento-y-buses-paralelos) cubre FM y envíos. [Campana modal y texturas editables](references/taller.md#campana-modal-y-texturas-editables) distingue ataques, modos, parciales e importación. [Red modular, variantes y biblioteca FX](references/taller.md#red-modular-variantes-y-biblioteca-fx) separa la red de voz de los FX. [Comparar sonido, sincronía y carga](references/taller.md#comparar-sonido-sincronía-y-carga) verifica las decisiones.
- Al aplicar ejemplos JSON usa el estado inicial del sintetizador y valida los campos anidados con la versión del motor. En un proyecto existente trabaja sobre una copia, conserva sus medios y cambia solo los campos necesarios. Los ejemplos de prueba no identifican el instrumento del artista. Comprueba el resultado con una escucha aislada y otra en contexto.
- Si aparecen pistas iguales o registros dudosos, consulta [capas y edición de frase](references/taller.md#revisar-capas-y-editar-una-frase). Verifica el alcance antes de editar CC11 o notas vinculadas.
- Si una perilla se mueve sola o una mezcla cambia al exportar, revisa [rutas y medición de efectos](references/taller.md#rutas-de-modulación-y-medición-de-efectos). Conserva la versión de control y compara a igual nivel.
- Para carga alta o cortes usa [sesiones grandes y sincronía](references/taller.md#sesiones-grandes-y-sincronía-del-audio). Informa por separado de la prueba en vivo, la preparada y el WAV. Comprueba el reloj incluso con cero cortes.
- Para comparar mezclas o reforzar una capa deja el audio de referencia fuera del máster, abre la matriz de modulación y controla rutas duplicadas, fase y volumen de comparación. Usa el catálogo de la guía completa para las unidades y rangos de cada parámetro.

## Empezar por el encargo

1. Identifica fuente, intervalo, destino y partes aprobadas. Si el usuario da una frase o una captura, localízala de oído y por pista, nombre, ID y vecinos. Un timestamp del MP3 puede apuntar a otro compás del proyecto. Si falta el archivo busca entre los adjuntos y rutas indicadas. Pregunta solo por lo imprescindible.
2. Distingue análisis, recreación nueva y revisión puntual. Si solo pide una explicación, responde sin efectuar cambios. Si pide mejorar un clip, limita el trabajo a ese pasaje. Conserva automatización y sonido fuera de él. Crea la siguiente versión libre en una carpeta aparte. Nunca sobrescribas la fuente, la última versión ni los originales separados.
3. Si pide MCP, consulta la sesión antes de actuar. Si pide exclusivamente MCP, respétalo. Si la sesión difiere de la copia, averigua qué se perdería al sustituirla. Consulta [Vigilio, MCP y verificación](references/vigilio.md) al trabajar en el DAW o empaquetar.
4. Guarda una línea base. Anota revisión, BPM, compás, marcadores, buses, pistas, clips, medios, mute, solo, automatización y rango de loop. Renderiza lo aprobado antes de tocarlo si el motor está disponible.

## Antes de sumar un sample

1. **Localiza la diferencia.** Compara la misma frase a igual sonoridad. Escribe qué falta, en qué instante y qué otra pista podría explicarlo. Si no puedes escuchar, limita el diagnóstico a los datos disponibles y señala la prueba pendiente.
2. **Resuelve primero la interpretación.** Comprueba alturas, ritmo, silencios y articulación. Para bajo, Reese, lead, guitarra y demás instrumentos, prueba el instrumento nativo, la modulación y la mezcla. Escucha qué ocurre al quitar capas redundantes. Si funciona, termina ahí.
3. **Distingue voz, percusión y refuerzo.** Respeta el permiso de muestreo para cada parte. Una voz o un chop puede ser el material principal. Para un instrumento difícil, si se permite, extrae únicamente el gesto que siga faltando. Conserva una versión tocable, documenta la procedencia y deja el refuerzo silenciable. Si se exige síntesis pura, declara la diferencia pendiente.
4. **Revisa también lo heredado.** Sigue [Muestreo selectivo y prueba de dependencia](references/muestreo.md) cuando haya samples, varias revisiones o dudas de timbre. Compara sin el refuerzo nuevo y sin el conjunto de refuerzos del instrumento. Si al quitarlos desaparece el motivo, identifica la dependencia y vuelve al instrumento antes de añadir más.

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

En la consola compara pico y RMS por etapa en Ganancia. Confirma la unidad del máster (dBTP o dBFS) y evita estimar el pico de salida a partir del canal más alto. Si dos capas se anulan, comprueba polaridad, fase y compensación en muestras en Matriz antes de mover notas. En Reference Lab compara el mismo tramo A/B a nivel igualado. El cursor indica picos por intervalo después del ajuste de escucha. Para cuantificar la entrega ejecuta Analizar sin guardar sobre el rango final. Informa por separado del techo configurado, dBTP medido y reducción máxima. Conserva el original al revisar proyectos antiguos.

1. Audita el arreglo con `python scripts/arreglo.py "proyecto.vdawpack"`. Usa `--resumen --medios` para comprobar ruteo, canales y medios, y añade `--v173` si se requiere ese lector. Sin `--resumen` revisa también márgenes MIDI y huecos internos. Solo corrige clips seleccionados hacia una copia nueva. Para voces y audio usa los límites escuchados, no los de una nota MIDI.
2. Si una pista selecciona cortes monofónicos sin transponer, usa el [control de disparadores](references/vocal-chops.md#4-tiempo-y-control-de-disparadores) con `--chops`. Contrasta los ataques escritos con el MP3 y escucha el render. Para otros mapas verifica sus zonas y articulaciones en el instrumento.
3. Para audición nivelada y frases recortadas usa [los ejemplos de audio](references/sonido.md) y `python scripts/audio.py --help`. Ejecuta desde la carpeta de la skill o resuelve rutas absolutas. Los scripts requieren Python 3.10+ y las operaciones de sonido requieren FFmpeg. El DAW puede hacer las tareas manualmente si faltan esas herramientas.
4. Compara referencia, versión previa y nueva, alineadas y al mismo nivel, en estéreo y mono. Anota dónde mejoró la frase y qué sigue distinto. Si una modificación empeora la escucha, revierte solo esa modificación. Para auditar samples usa `--muestras` y, si hay una versión previa, `--anterior previa.vdawpack`. Silencia las pistas concretas de la prueba. Un bus compartido puede quitar también instrumentos, voces o refuerzos aprobados.
5. Reabre el .vdawpack final en una sesión limpia y usa el motor de Vigilio para renderizar. Comprueba archivos, entradas, colas, ruteo, transiciones, loop y tramos protegidos. Distingue reproducción en tiempo real de exportación offline. Si una comprobación no fue posible, márcala como pendiente.

## Entregar

Da enlaces a un único proyecto principal, mezcla WAV, fragmento revisado y A/B cuando proceda. Si hay variantes A/B, identifica la activa, explica cómo alternarlas y marca los tiempos del WAV comparativo. Incluye el punto exacto para escuchar, qué pistas aislar, qué se sintetizó, qué se extrajo, diferencias pendientes y estado real de la sesión MCP. No inventes porcentajes de semejanza, stems limpios, plugins del productor ni pruebas. Conserva todo local salvo petición expresa de compartir o publicar.

Si usaste muestras, distingue las nuevas de las heredadas. Explica qué se pierde al silenciarlas, qué alternativa probaste y cómo retirarlas. Si falta esa escucha, indica que la dependencia sigue sin comprobar. Si ninguna variante mejora lo aprobado, conserva la anterior y explica el resultado.
