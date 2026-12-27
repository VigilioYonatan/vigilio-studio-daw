# Vigilio Studio v262 · V-Vocal Strip

## Uso

En **Audio FX**, inserta **V-Vocal Strip** en la pista vocal. Las pistas nuevas siguen usando el perfil elegido en v261. El strip solo se añade por petición del usuario.

1. Empieza con Voz natural, Locución, Voz al frente, Coros abiertos o Inicio vacío. Cambiar el ajuste restablece los controles y conserva la tónica y la escala.
2. Pulsa el nombre de la etapa para abrir sus controles. El botón de encendido contiguo cambia la ruta de audio. Es posible preparar una etapa apagada.
3. Compara con la misma sonoridad ajustando Salida. Los indicadores IN y OUT muestran picos de la suma mono en dBFS durante la reproducción. Para revisar picos estéreo y sonoridad utiliza el mezclador.
4. Arrastra la curva de Puerta, Sibilancia, Compresión, Tono o Color. Es una representación del ajuste base. Las curvas de Puerta y Sibilancia son esquemáticas.
5. En una pista cantada, usa Afinación con una sola voz y comprueba tónica y escala. Automatiza el eco de Espacio en las últimas palabras con `trackfx_dlMix`.

## Recorrido

| Etapa | Motor | Función |
| --- | --- | --- |
| Limpieza | V-Vocal Clean | Respiración, clics y golpes de aire |
| Puerta | Gate | Umbral, piso, histéresis, expansión y tiempos |
| Afinación | V-Tune | Tónica, escala, intensidad, velocidad y naturalidad |
| Sibilancia | De-Esser | Detección selectiva y rango de atenuación |
| Compresión | V-Compressor | Modelo Clean con detector interno |
| Tono | EQ Eight | Pasa altos, cuerpo a 260 Hz, presencia variable y aire a 10,5 kHz |
| Color | Saturator | Drive, mezcla y nivel con sobremuestreo 4× |
| Dobles | V-Doubler | Anchura, retardo y variación de tono |
| Espacio | Track Delay & Space | Eco estéreo, reverberación y ducking |

El orden es fijo. Para cambiar el orden, usar entradas externas o editar todos los parámetros de un procesador, insértalo por separado. Los nueve interruptores, la tónica, la escala y el Drive se editan directamente. Los otros 55 parámetros admiten automatización. Una curva de una etapa apagada queda guardada sin destino activo.

Los módulos encendidos utilizan la cadena nativa compartida en reproducción, monitorización y exportación. La mezcla global compensa el retardo de las etapas activas. Inicio vacío conserva únicamente la ganancia de salida, a 0 dB por defecto. Cambiar de página solo modifica la interfaz. Cambiar de receta o de etapas reconstruye la ruta y reanuda el transporte en su posición. En un sistema bajo carga puede percibirse una discontinuidad durante ese cambio.

## Pruebas reproducibles

Con Playwright y Chromium disponibles, ejecuta `node tools/test-vocal-strip.cjs`. La prueba crea su propio proyecto y señales sintéticas. Verifica la ruta vacía sin módulos de trabajo, los destinos de automatización, Deshacer y Rehacer, la ventana flotante, los medidores durante la reproducción y la reapertura de un paquete.

La prueba de ocho canales compara cuatro pares estéreo en un mismo reloj. En la ejecución de v262, con las nueve etapas activas, se obtuvieron los siguientes valores.

| Frecuencia | Impulso en la vía seca, en muestras | Diferencia máxima con los nueve insertos en serie | Diferencia máxima en Inicio vacío |
| --- | --- | --- | --- |
| 44,1 kHz | 1559 | 0 | 0 |
| 48 kHz | 1680 | 0 | 0 |
| 96 kHz | 3168 | 0 | 0 |

Las cifras describen el grafo de prueba. La latencia física de grabación depende también del equipo, el controlador y el búfer. La cancelación comprueba equivalencia de rutas y deja pendiente la evaluación subjetiva en voces reales.

Para comparar procesadores existentes, indica la ruta de la versión anterior de index.html en `VD_COMPARE_INDEX` y ejecuta `node tools/test-device-surfaces.cjs`. La referencia usada fue v261, commit `09b1861`. También se comprueban los identificadores y presets con `node tools/test-consolidation.cjs` y la correspondencia del catálogo con `node tools/test-musical-skill.cjs`.
