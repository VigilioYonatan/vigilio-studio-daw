# Ejecución en Vigilio Studio

## Sesión y control de cambios

- Revisa el proyecto activo con las herramientas MCP de Vigilio disponibles. Comprueba nombre, revisión, número de pistas y clips, transporte, IDs, pista e instrumento. Pagina las notas y la expresión hasta el total real. En la interfaz probada de midi.notes el límite por página es 32. Descubre las capacidades actuales en vez de presumir que admiten cargar cualquier archivo local.
- Prefiere una copia o versión recuperable. Si la revisión cambia, vuelve a leer el objetivo y compara antes de escribir. Si solo está autorizado MCP y no hay conexión, no uses una ruta alternativa para alterar la sesión. Si no se restringió el método, se puede trabajar en una copia local con el motor del DAW e informar cuál se utilizó.
- En la API verificada un lote contiene version 1, revision vigente, requestId único y operations con op y args. Usa IDs comprobados. Algunas acciones requieren Agent Studio y revisión del usuario. Si está pendiente indica el estado, no reenvíes a ciegas. Tras un timeout, lee de nuevo los datos antes de repetir. Un resultado aplicado exige comprobar la revisión y el destino. No des por guardado un cambio de sesión hasta confirmar la persistencia.
- midi.add agrega y puede duplicar. No simula editar o reemplazar. automation.write fusiona puntos por posición en la versión probada. Consulta los rangos que describe la pista. La interfaz MCP puede pedir 0–100 para volumen donde el proyecto serializado usa 0–1. No mezcles escalas ni supongas que un bend normalizado está en semitonos. Mantén intacta la automatización previa fuera del intervalo.
- Antes de cargar archivos del usuario comprueba que la carpeta esté vinculada y la sesión disponga del medio. Ver el nombre en la biblioteca no confirma que esté en el paquete. Si se usa Playwright o un render local, abre un perfil de prueba aislado, nunca recargues ni cierres la única sesión con cambios sin guardar.

## Proyecto y estructura

Toma como plantilla un proyecto exportado por la versión real del DAW. Usa los métodos nativos de importación, exportación y render cuando existan. El formato observado de paquete contiene project.json, manifest.json y media/. Comprueba el formato antes de modificar. No deduzcas una estructura universal por el nombre de la extensión.

- En el modelo verificado `clip.track` es un índice en tracks. `busId` apunta al ID de un bus salvo en un canal nativo con `padSlot`, cuyo destino es su Drum Rack. Revisa [las dos representaciones y sus pruebas](drum-rack.md) al trabajar con batería. Si ordenas, guarda la asociación clip → ID y reconstruye índices al final. Revisa sidechains, escenas, envíos, retornos, racks, estados de synth, automatización y referencias. Evita rutas circulares o a buses inexistentes.
- Un bus recién creado puede incluir procesadores. Para preservar una versión aprobada verifica que no cambien el nivel o la dinámica. No abras todos los solos para forzar sonido. Si una pista no se oye, revisa Mute/Solo y ancestros, salida, medio, registro MIDI, automatización, fades, selección de rango y transporte.
- Preserva archivos originales a nivel de bytes si es posible. Si el exportador recodifica, compara duración, canales y señal. Si reconstruyes una copia con los medios originales, conserva metadatos, rutas y hashes válidos. Cambiar solo el nombre de un ZIP no crea un proyecto funcional.
- Evita modificar el código del DAW o publicar en GitHub como parte de la recreación. El proyecto musical queda separado.

## V-Sampler y rangos MIDI

En la versión revisada, `pluginId` identifica `vsampler` y `pluginParams.zones` contiene las zonas. Comprueba `assetId`, `rootMidi`, `loKey/hiKey`, `velLo/velHi`, recorte y articulación. Una zona cercana puede sonar si falta la correcta y `strictZones` está apagado. Revisa la zona realmente seleccionada y la velocidad de reproducción. Trasponer la tecla, aplicar `transpose` o cambiar `fineCents` altera esa velocidad. Comprueba las [entradas del patrón](vocal-chops.md#4-tiempo-y-control-de-disparadores) y luego las colas en el render. Si sustituyes varias capas por una muestra, guarda las capas en un bus de comparación silenciado y confirma que sus envíos tampoco dupliquen el sonido.

## Verificación final

1. Contrasta clips, IDs, notas, posiciones absolutas, grupos, medio de cada región, referencias de sidechain, muestras de pads y rutas. Verifica que no se duplique la referencia ni quede un solo activado por la prueba.
2. Reabre desde el paquete sin depender de la carpeta original en una sesión de prueba de la versión de destino. Verifica por separado la aplicación local y la publicada si difieren. Confirma el conteo de medios y prueba el pasaje con y sin refuerzos. Los mensajes de importación parcial o medios ausentes impiden afirmar que es portable.
3. Renderiza el rango correcto, con las colas necesarias. Si la entrega es un loop, prueba dos repeticiones y escucha su unión. Para una canción, controla el último delay y reverb. Por defecto ofrece WAV 24 bits a la frecuencia del proyecto, o 48 kHz para un proyecto nuevo cuando sea apropiado. Evita conversiones sucesivas y aplica dither solo al reducir profundidad cuando proceda.
4. Compara antes y después a igual sonoridad con la misma alineación. Revisa mono, clipping, sub, anchura, ataques, cortes, colas y respiración de la mezcla. Un null test exacto puede variar por osciladores con fase aleatoria, ruido o reverberación. Comprueba también datos del proyecto. Si un cambio de tiempo altera LFO o arpegiador, revierte el recorte de esa región.
5. En sesiones pesadas reutiliza medios y envíos, apaga procesamientos redundantes tras escuchar el bypass, o usa Freeze reversible en una copia. Conserva los patches editables. No reduzcas calidad de síntesis, sample rate u oversampling para declarar superada una prueba. Describe el entorno y cualquier límite real de reproducción.

**Modelo de entrega breve**
Proyecto y rango de referencia · Enlace al paquete y comparación · Qué cambió y dónde escucharlo · Síntesis, muestras y voz con procedencia · Decisión musical comprobada · Estado de reapertura, sesión activa y limitaciones.
