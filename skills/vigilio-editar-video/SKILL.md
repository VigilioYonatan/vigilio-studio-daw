---
name: vigilio-editar-video
description: Graba, monta y revisa videos musicales verticales o cuadrados de Vigilio Studio para TikTok, Reels y Shorts. Úsala para mostrar el DAW, instrumentos, Arrangement, Piano Roll, portada y karaoke, o para recortar una versión por tiempo, conservar vocal chops y verificar la sincronía.
---

# Vigilio Studio · Del proyecto al video

Entrega un video musical reproducible. El espectador debe poder señalar qué instrumento escucha, qué gesto lo cambia y dónde ocurre en el arreglo. Sigue las últimas decisiones del usuario. Si pide «como el anterior», usa estas preferencias salvo cambios explícitos.

- **Demo continua.** Abre con la portada y empieza la demostración por la batería. Prueba 3 s de apertura y 10 s de demo. Entra por capas y deja correr la misma frase hasta la mezcla completa, sin saltar al inicio. Distingue [límite de la canción y duración del video](references/montaje.md#demo-continua).
- **Instrumentos grandes.** Muestra el cuerpo completo de la guitarra, cuerdas en movimiento y mástil. Acompaña con [teoría musical derivada de la pista](references/instrumentos.md#teoría-en-pantalla). En una edición centrada en la interpretación, oculta los carriles de automatización y conserva su efecto sonoro.
- **Videoclip opcional.** Si se pide solo donde hay canto, reserva una ventana secundaria para [versos completos](references/voz.md#videoclip-por-secciones). Mantén el instrumento protagonista durante la voz. No abras el videoclip por una llamada breve ni lo interrumpas en cada respiración.

Antes de grabar una sesión densa, comprueba [vistas, rutas y reloj de audio](references/captura.md#vistas-rutas-y-reloj-de-audio). Usa el WAV aprobado para sincronizar las tomas. Si una revisión solo cambia la portada o el texto, conserva la captura ya verificada.

## Flujo de trabajo

1. **Escucha y prepara.** Identifica sesión, intervalo, mezcla aprobada, portada disponible, título exacto y formato. Distingue el tiempo del video del tiempo de la canción. Conserva originales y versiones aprobadas. Trabaja en una copia local, sin guardar cambios en la sesión del músico.
2. **Elige por oído.** Prioriza guitarra, flauta, quena, zampoña y otros instrumentos interpretados cuando lleven la frase. Después muestra los plugins que explican el sonido. Usa el Piano Roll solo cuando aclare un gesto musical. Consulta [dirección musical e instrumentos](references/instrumentos.md).
3. **Graba antes de montar.** Captura el arreglo completo y las tomas de detalle. Mantén Play visible, el desplazamiento a velocidad musical y los grupos principales abiertos. Durante la mezcla, fija una sola fila de batería bajo la regla mientras las demás pistas se desplazan por debajo. Sigue [captura real y sincronía](references/captura.md). Usa el audio exportado por Vigilio. Una referencia externa solo sirve para comparar salvo petición expresa.
4. **Monta en el formato pedido.** Aplica [composición, imágenes y ritmo](references/montaje.md). Muestra una sola portada por cuadro. En la apertura va centrada debajo del título. Al entrar el DAW queda únicamente la miniatura superior derecha. Reserva la parte inferior para instrumentos y señal de audio. La imagen principal es el DAW. Con voz inteligible, usa [subtítulos y karaoke](references/voz.md) debajo del título fijo.
5. **Comprueba y entrega.** Sigue [exportación y control](references/entrega.md). Entrega máster, copia móvil y una vista previa. Indica qué se grabó, qué se compuso con datos del proyecto, qué se escuchó y qué falta comprobar. Publicar o compartir fuera de la entrega requiere autorización.

## Revisiones rápidas

- **Antes de tocar el montaje**, identifica la versión que vio el usuario, la duración, el intervalo solicitado y qué se debe conservar. Si dice «en 00:41 pon 00:43», une esos puntos de esa versión en imagen y sonido. Si pide «como estaba», recupera la fuente aprobada. Sigue [cortes, versiones y avisos de plataforma](references/revisiones.md). Para trasladar también los versos al nuevo reloj sin modificar archivos usa [cortes.py](scripts/cortes.py).
- **Vocal chops.** Conserva la grabación, los ataques, las pausas y la respuesta aprobados tanto en la demo como en el resultado. Antes de sustituir, estirar o quitar una sílaba, comprueba [la frase completa](references/voz.md#vocal-chops). Una petición de acortar el video o una alerta de la plataforma no autoriza a cambiar el timbre.
- **Vigilio Synth.** Varía las demostraciones más allá de WT POS. Elige por oído un gesto que explique la frase y escribe en el video qué control cambió. Por ejemplo, `FILTER 1 · CUTOFF` o `OSC A · DETUNE`. Sigue la [guía de gestos y rótulos del synth](references/captura.md#vigilio-synth) también en revisiones cortas.
- Si solo cambia un elemento, reutiliza las capturas, reloj, mezcla y cortes aprobados. Lee solo la guía del cambio y la de entrega. Evita transcodificar un MP4 ya comprimido si conservas las fuentes.
- Guarda índices de clips, tiempos y controles en archivos locales. Consulta por pista y compás, extrae miniaturas y escucha fragmentos contiguos al corte. No vuelques el HTML, la sesión ni miles de fotogramas al chat.
- Antes del render largo prueba apertura, gesto, acorde, voz y cierre en tamaño de teléfono. Ahorra contexto y renderizados repetidos manteniendo intacta la resolución final.
- [video.py](scripts/video.py) calcula los cortes, exporta un montaje preparado y verifica archivos. No graba el DAW ni transcribe voces. Mantén proyectos, fotos, letras y renders fuera del repositorio.
