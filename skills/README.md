# Skills de Vigilio Studio

- [Crear clases y resúmenes de Vigilio Academy](vigilio-academy/SKILL.md) guía la elección de gráficos, prácticas sonoras y proyectos finales. Invócala con `$vigilio-academy`.
- [Crear videos educativos de Vigilio Academy](vigilio-academy-video/SKILL.md) combina voz, ejemplos A/B y capturas del DAW en microclases. Invócala con `$vigilio-academy-video`.
- [Recrear música por capas](vigilio-recrear-audio/SKILL.md) convierte una referencia en una sesión editable.
- [Editar un video vertical](vigilio-editar-video/SKILL.md) muestra cómo se toca y produce esa sesión.

## Editar un video vertical

Conserva la carpeta completa [vigilio-editar-video](vigilio-editar-video/). Puedes pedir a tu agente que abra el archivo directamente o invocar `$vigilio-editar-video` si la instalaste. El navegador no instala la skill al abrir el DAW.

> Lee `skills/vigilio-editar-video/SKILL.md`. Usa mi proyecto y la portada adjunta. Graba las tomas antes de editar. Prioriza la guitarra y los vientos que se escuchan. Muestra el arreglo a velocidad real, las perillas y solo un par de ejemplos del Piano Roll. Usa el audio de Vigilio. Coloca la portada debajo del título y luego en la esquina. Si hay voces claras, añade karaoke debajo del título fijo. Entrega un máster y una versión vertical para móvil con fundido final. Conserva la sesión y los videos anteriores.

Consulta la [guía de captura](vigilio-editar-video/references/captura.md) y las [pruebas de exportación](vigilio-editar-video/references/entrega.md). Los proyectos, grabaciones e imágenes permanecen en tu carpeta de trabajo privada.

## Recrear música por capas en Vigilio Studio

[Abrir la skill](vigilio-recrear-audio/SKILL.md) · [Abrir Vigilio Studio](https://vigilioyonatan.github.io/vigilio-studio-daw/) · [Volver al repositorio](../README.md)

Usa **vigilio-recrear-audio** para reconstruir un fragmento de una referencia en pistas que puedas editar, o para revisar una recreación existente. Elige una frase breve y compara el resultado antes de extender el arreglo.

## Cómo empezar

1. [Descarga el repositorio](https://github.com/VigilioYonatan/vigilio-studio-daw/archive/refs/heads/main.zip) y descomprímelo, o abre tu copia local. Conserva **toda** la carpeta [vigilio-recrear-audio](vigilio-recrear-audio/), incluidos `agents`, `references` y `scripts`.
2. Abre el repositorio en tu agente y pídele que lea `skills/vigilio-recrear-audio/SKILL.md`. Si ya instalaste la skill en tu cliente, puedes invocarla como `$vigilio-recrear-audio`. La [guía de producción](../vigilio-produccion-musical.md) describe los instrumentos y las operaciones disponibles en el DAW.
3. Adjunta tu referencia, indica el intervalo exacto y especifica qué partes quieres conservar. Para comparar una versión previa, adjunta también su render y señala dónde empieza la misma frase. Mantén las grabaciones y los proyectos privados fuera del repositorio público.
4. Si quieres trabajar sobre la sesión abierta, configura [Agent Studio y MCP](../README.md#connect-the-mcp-gateway) y revisa los permisos. Para analizar archivos locales y comparar renders basta con dar al agente acceso a esos archivos.

### Ejemplo para copiar

> Lee `skills/vigilio-recrear-audio/SKILL.md`. Escucha de 00:43 a 01:01 del audio adjunto. Antes de producir, identifica tempo, pulso, notas, repeticiones y cambios de timbre. Distingue lo que oyes de tus hipótesis. Si dudas entre vocal chop y synth, compara ambas opciones. Usa MIDI editable para el bajo y el lead, separa las voces por frase y organiza el Drum Rack por pads. Conserva el original. Entrega una versión nueva, comprueba que abre y compara su render con la referencia a sonoridad igualada. Indica qué diferencias quedan y qué no pudiste comprobar.

## Qué consultar según el problema

| Pregunta | Guía |
| --- | --- |
| ¿Cómo pasar de una referencia al proyecto editable y elegir herramientas? | [Taller de recreación con trece fichas y ejemplos](vigilio-recrear-audio/references/taller.md) |
| ¿Cómo dar movimiento al bajo sin duplicar MIDI? | [Bajo con movimiento y buses paralelos](vigilio-recrear-audio/references/taller.md#bajo-con-movimiento-y-buses-paralelos) |
| ¿Cómo separar ataque y resonancia? | [Campana modal y texturas editables](vigilio-recrear-audio/references/taller.md#campana-modal-y-texturas-editables) |
| ¿Cómo recuperar efectos sin reemplazar osciladores? | [Red modular, variantes y biblioteca FX](vigilio-recrear-audio/references/taller.md#red-modular-variantes-y-biblioteca-fx) |
| ¿Cómo comprobar fase, A/B y carga por módulo? | [Comparar sonido, sincronía y carga](vigilio-recrear-audio/references/taller.md#comparar-sonido-sincronía-y-carga) |
| ¿Son capas distintas o copias accidentales? | [Vistas, inspector y edición de frases](vigilio-recrear-audio/references/taller.md#revisar-capas-y-editar-una-frase) |
| ¿Por qué cambia un filtro o el render? | [Rutas y medición de efectos](vigilio-recrear-audio/references/taller.md#rutas-de-modulación-y-medición-de-efectos) |
| ¿La sesión se atrasa aunque marque cero cortes? | [Prueba en vivo, preparada y exportada](vigilio-recrear-audio/references/taller.md#sesiones-grandes-y-sincronía-del-audio) |
| ¿Cómo comprobar el pulso, la tonalidad y las notas del Piano Roll? | [Teoría musical](vigilio-recrear-audio/references/teoria.md) |
| ¿Es el mismo motivo con otra octava o un ritmo nuevo? | [Repeticiones y variaciones](vigilio-recrear-audio/references/repeticiones.md) |
| ¿Es una voz procesada, un instrumento o varias capas? | [Vocal chops](vigilio-recrear-audio/references/vocal-chops.md) y [diseño sonoro](vigilio-recrear-audio/references/sonido.md) |
| ¿Qué samples se añadieron y cuánto depende de ellos el instrumento? | [Inventario y prueba de escucha](vigilio-recrear-audio/references/muestreo.md) |
| ¿Cómo separar golpes, canales y buses sin duplicar el patrón? | [Drum Rack](vigilio-recrear-audio/references/drum-rack.md) |
| ¿Dónde cortar los clips sin perder el fraseo? | [Arreglo](vigilio-recrear-audio/references/arreglo.md) |
| ¿Cómo comprobar mezcla, dinámica y exportación? | [Producción](vigilio-recrear-audio/references/produccion.md) y [buenas y malas prácticas](vigilio-recrear-audio/references/practicas.md) |
| ¿Cómo revisar la sesión y reabrir el paquete? | [Vigilio y MCP](vigilio-recrear-audio/references/vigilio.md) |

## Utilidades locales opcionales

Los ejemplos parten de la raíz del repositorio. Usa Python 3.10 o posterior, sustituye los nombres por rutas locales y reserva nombres nuevos para las salidas. Si tu sistema usa `python3`, sustituye `python` en los comandos.

**Auditar un proyecto.** [arreglo.py](vigilio-recrear-audio/scripts/arreglo.py) revisa la estructura, los buses y los medios declarados de un paquete compatible. Este comando es de solo lectura.

```sh
python -X utf8 skills/vigilio-recrear-audio/scripts/arreglo.py "tema.vdawpack" --resumen --medios
```

**Escuchar una comparación A/B.** [audio.py](vigilio-recrear-audio/scripts/audio.py) necesita FFmpeg en el PATH o el paquete opcional `imageio-ffmpeg` en el entorno de Python. Si ya tienes FFmpeg, puedes usarlo directamente. El ejemplo compara los segundos 43–61 de la referencia con los primeros 18 segundos de la mezcla. Ajusta ambos inicios si el render incluye una introducción.

```sh
python -X utf8 skills/vigilio-recrear-audio/scripts/audio.py medir "mezcla.wav"
python -X utf8 skills/vigilio-recrear-audio/scripts/audio.py comparar "referencia.mp3" "mezcla.wav" "escucha-AB.wav" --inicio-ref 43 --inicio-mix 0 --duracion 18
```

Escucharás la referencia, medio segundo de pausa y la recreación. La herramienta ajusta la sonoridad de los fragmentos para facilitar la escucha. La alineación musical y el parecido se comprueban de oído. El comando `cortar` extrae un intervalo del archivo disponible. Si buscas una voz aislada, primero necesitas una pista vocal separada.
