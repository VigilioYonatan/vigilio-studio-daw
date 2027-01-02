# Proyectos en pestañas · Vigilio Studio v326

Pulsa **＋** para crear un proyecto. **Archivo → Abrir** y **Ctrl+O** abren un archivo en otra pestaña. Si el nombre, tamaño y fecha del archivo coinciden con una pestaña abierta, se vuelve a esa pestaña. Para probar una variación utiliza **Duplicar proyecto**.

- Arrastra una pestaña para reordenarla dentro de su grupo. Las fijadas se mantienen a la izquierda.
- Pulsa **⋯** o haz clic derecho sobre una pestaña para renombrarla, cambiar el color, guardar o cerrar. Con el foco en una pestaña usa las flechas, Inicio y Fin.
- **Guardar como…** descarga una copia JSON con otro nombre. Para llevar las grabaciones a otro equipo usa **Exportar con medios** y selecciona todo el Media Pool.
- **Cerrar** conserva la sesión local. **⋯ → Volver a abrir** permite recuperarla. Las sesiones locales dependen del almacenamiento disponible del navegador. Conserva copias de los proyectos importantes fuera del navegador.

## Qué ocurre con el sonido

Una sola pestaña controla el transporte. Cambiar detiene la reproducción, conserva el cursor y desconecta los instrumentos y retornos anteriores. Pulsa Play para escuchar el nuevo proyecto. Termina primero una grabación o el monitoreo de entrada.

El icono de pausa identifica una pestaña suspendida. La luna identifica una hibernada. **Liberar memoria** guarda en disco el estado de una pestaña suspendida. Desde la pestaña activa, limpia las cachés regenerables y solicita la hibernación de las otras pestañas.

## Implementación y pruebas

- La sesión inicial mantiene las claves de recuperación anteriores. Las demás usan prefijos por ID en IndexedDB. Las revisiones y los índices de medios se confirman en la misma transacción. La depuración respeta las referencias del resto de proyectos y sus revisiones.
- Se conservan hasta dos pestañas recientes en espera, con un presupuesto estimado conjunto de 32 o 96 MiB según el dispositivo. Es un presupuesto de datos inactivos, no un límite de memoria total del DAW. La presión de memoria puede reducirlo a cero.
- Solo se descargan datos en memoria después de guardar la pestaña. El historial de edición de las pestañas hibernadas se asocia a su revisión. El autoguardado conserva revisiones del proyecto. Cerrar el navegador puede descartar el historial de Deshacer que siga en RAM.
- La copia de medios entre versiones del mismo proyecto reutiliza los buffers originales sin cambiar su resolución. Las operaciones de edición deben sustituir los canales y actualizar su revisión.

## Llevar ideas de un proyecto a otro

1. En Arrangement selecciona clips y pulsa **Ctrl+C**. En el Piano Roll se copian las notas seleccionadas, o todas las del clip si no hay selección. En Mac usa Cmd. En **⇄** también puedes copiar una pista, un grupo, un instrumento, un pad, los efectos, la automatización o una sección. Para la sección, selecciona un rango o sitúa el cursor entre marcadores.
2. Abre la pestaña de destino y pulsa **Ctrl+V** o **⇄ → Pegar aquí**. Para pegar notas selecciona antes el clip MIDI de destino. Para efectos y automatización elige la pista. Para un pad elige su posición en el Drum Rack. El pad mantiene la nota y la salida de la posición elegida.
3. Compara el BPM, el compás y la escala que muestra el Piano Roll. Esta escala es una guía de edición. Puedes transportar el MIDI en semitonos. Los golpes del Drum Rack se mantienen. Con Warp se conserva el espacio en compases. Sin Warp, el editor ajusta la longitud y el desplazamiento de las grabaciones sin estirar a partir de los tempos base. Revisa los cambios de tempo y las anclas si el proyecto tiene un mapa variable.
4. Por defecto se crean pistas nuevas. Puedes excluir rutas auxiliares, efectos o automatización. **Solo clips** usa el sonido de una pista compatible con espacio disponible. La automatización de pista independiente reemplaza los carriles compatibles al confirmar. **Ctrl+Z** deshace el pegado completo.
5. Para arrastrar, lleva el centro de un clip sobre otra pestaña y espera un instante. Suelta en el arreglo para elegir pista y compás, o sobre la pestaña para usar su cursor. Revisa la propuesta antes de pegar. **Esc** cancela el arrastre y vuelve al origen.

El portapapeles de proyectos se comparte entre las pestañas de la misma ventana. Conserva referencias al PCM necesario mientras sigues trabajando. **⇄ → Vaciar portapapeles de proyectos** libera esas referencias. Para intercambiar proyectos entre dispositivos usa un paquete con medios.

## Ventanas, referencias y recuperación

- Haz clic derecho en una pestaña y elige **Abrir en otra ventana**. Una pestaña que ya está en edición se abre como copia independiente. Las ventanas del mismo origen y perfil de navegador usan Web Locks para coordinar las escrituras y reservar el transporte, la entrada y la grabación. Detén la reproducción y desconecta la entrada antes de escuchar la otra ventana. Permite ventanas emergentes en el navegador.
- En **⋯ → Comparar proyectos A/B**, A es la última versión disponible del proyecto elegido y B es la mezcla activa. Elige un compás de inicio y la duración. Se preparan dos fragmentos temporales con sus respectivos másteres a la frecuencia del motor. El laboratorio iguala el nivel de escucha y permite comparar LUFS, True Peak, cresta, correlación, espectro y diferencia. Los dos comienzan en el compás solicitado y conservan su propio tempo. La comparación dura el tiempo común, hasta 120 segundos. Cierra y vuelve a preparar tras editar.
- Al recargar se lee el directorio y se restaura la pestaña activa según la preferencia de recuperación. En **↺** marca las pestañas que quieres conservar abiertas. Desmarcarlas todas crea un proyecto vacío. Las demás siguen disponibles en la lista de recuperación. El navegador puede borrar el almacenamiento local. Mantén copias externas.
- En **Rendimiento de la sesión** revisa cuántas pestañas están suspendidas o hibernadas, el presupuesto estimado, el PCM del portapapeles y el tiempo del último cambio. Las cifras de PCM pueden incluir buffers compartidos y no deben sumarse como memoria física.

## Verificación

Ejecuta `node tools/test-project-tabs.cjs` y `node tools/test-project-transfer.cjs` con Playwright y Chromium instalados. Las pruebas usan un perfil temporal. También se comprueba el modo sin conexión mediante `node tools/test-offline-runtime.cjs` y los marcadores de versión mediante `node tools/test-release-assets.cjs`.
