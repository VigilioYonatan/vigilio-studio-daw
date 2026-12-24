---
name: vigilio-editar-video
description: Graba, monta y revisa videos verticales de producción musical en Vigilio Studio para TikTok, Reels y Shorts. Úsala para mostrar cómo se hizo una canción con el audio del DAW, instrumentos, Arrangement, Piano Roll, portada y karaoke, o para revisar una edición existente.
---

# Vigilio Studio · Del proyecto al video

Entrega un video musical reproducible. El espectador debe poder señalar qué instrumento escucha, qué gesto lo cambia y dónde ocurre en el arreglo. Sigue las últimas decisiones del usuario. Usa este estilo como punto de partida si pide «como el anterior».

Antes de grabar una sesión densa, comprueba [vistas, rutas y reloj de audio](references/captura.md#vistas-rutas-y-reloj-de-audio). Usa el WAV aprobado para sincronizar las tomas. Si una revisión solo cambia la portada o el texto, conserva la captura ya verificada.

## Flujo de trabajo

1. **Escucha y prepara.** Identifica sesión, intervalo, mezcla aprobada, portada disponible, título exacto y formato. Distingue el tiempo del video del tiempo de la canción. Conserva originales y versiones aprobadas. Trabaja en una copia local, sin guardar cambios en la sesión del músico.
2. **Elige por oído.** Prioriza guitarra, flauta, quena, zampoña y otros instrumentos interpretados cuando lleven la frase. Después muestra los plugins que explican el sonido. Reserva el Piano Roll para dos o tres ejemplos breves con intención musical. Consulta [dirección musical e instrumentos](references/instrumentos.md).
3. **Graba antes de montar.** Captura el arreglo completo y las tomas de detalle. Mantén Play visible, el desplazamiento a velocidad musical y los grupos principales abiertos. Sigue [captura real y sincronía](references/captura.md). Usa el audio exportado por Vigilio. Una referencia externa solo sirve para comparar salvo petición expresa.
4. **Edita en vertical.** Aplica [composición, imágenes y ritmo](references/montaje.md). Título arriba, portada debajo en la apertura. Después miniatura en la esquina. La imagen principal es el DAW. Con voz inteligible, usa [subtítulos y karaoke](references/voz.md) debajo del título fijo.
5. **Comprueba y entrega.** Sigue [exportación y control](references/entrega.md). Entrega máster, copia móvil y una vista previa. Indica qué se grabó, qué se compuso con datos del proyecto, qué se escuchó y qué falta comprobar. Publicar o compartir fuera de la entrega requiere autorización.

## Revisiones rápidas

- Si solo cambia un elemento, reutiliza las capturas, reloj, mezcla y cortes aprobados. Lee solo la guía del cambio y la de entrega. Evita transcodificar un MP4 ya comprimido si conservas las fuentes.
- Guarda índices de clips, tiempos y controles en archivos locales. Consulta por pista y compás, extrae miniaturas y escucha fragmentos contiguos al corte. No vuelques el HTML, la sesión ni miles de fotogramas al chat.
- Antes del render largo prueba apertura, gesto, acorde, voz y cierre en tamaño de teléfono. Ahorra contexto y renderizados repetidos manteniendo intacta la resolución final.
- [video.py](scripts/video.py) calcula los cortes, exporta un montaje preparado y verifica archivos. No graba el DAW ni transcribe voces. Mantén proyectos, fotos, letras y renders fuera del repositorio.
