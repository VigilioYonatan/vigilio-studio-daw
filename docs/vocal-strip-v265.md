# V-Vocal Strip · v265

Abre Audio FX → V-Vocal Strip. Se conserva el identificador vocalstrip, las automatizaciones anteriores y el orden original cuando el proyecto no tiene un orden propio. La entrada predeterminada de una sesión anterior es 0 dB. Las etapas apagadas siguen sin cargar sus procesadores.

## Flujo de trabajo

1. Ajusta Entrada entre −24 y +24 dB. Su parámetro automatizable es stripIn. El control afecta tanto a la vía seca como a la procesada.
2. Selecciona una receta. Voz íntima, Rap definido y Pop estéreo se suman a las cinco anteriores. Las recetas conservan Entrada, tónica y escala, restablecen el orden y reemplazan los demás ajustes.
3. Selecciona una etapa para editarla. El interruptor contiguo decide si se procesa. Usa Antes y Después para cambiar la posición de una etapa incluso cuando está apagada. Por ejemplo, prueba Tono antes de Compresión para filtrar graves antes del detector.
4. Restablecer etapa recupera sus controles de fábrica. Conserva encendido, orden y curvas. En Afinación también recupera la tónica y la escala predeterminadas.
5. Usa A → B para copiar todos los ajustes y el orden actual. Edita una variante y alterna desde la cabecera o desde la ventana flotante. La copia reemplaza el otro estado. Deshacer permite recuperarlo. El cambio de cadena reconstruye la ruta durante la reproducción y puede producir una interrupción breve.
6. Para comparar sin cambiar la cadena, mantén Seca o Delta durante la reproducción. También funcionan con Espacio o Intro sobre el botón. La primera escucha la entrada tras el ajuste de ganancia con la latencia compensada. La segunda resta esa referencia a la salida del strip. Hay un suavizado de 6 ms. La comparación afecta a la ruta que alimenta los efectos posteriores durante la escucha. No se guarda ni se activa en el render offline. Inicio vacío no necesita una ruta de comparación.

## Medición

Los cuatro indicadores muestran los picos observados a izquierda y derecha antes y después de la cadena. Las marcas retienen el máximo observado. CLIP indica que se observó una muestra de al menos 0 dBFS. Pulsa Picos para borrar la lectura. GR indica reducción del compresor cuando el motor la comunica.

Igualar estima la diferencia de energía estéreo entre las ventanas de entrada y salida. Reproduce una frase completa antes de pulsar. Se exigen al menos 0,8 s acumulados de señal útil en ambos extremos y se limita la corrección a ±6 dB por paso. La salida se mantiene entre −18 y +12 dB. La automatización o modulación de Salida impide la corrección manual desde este botón.

Los analizadores solo se conectan mientras el medidor está visible. El AudioWorklet mide muestras de entrada compensada y de salida con el mismo reloj. Envía picos y energía aproximadamente cada 50 ms. Si el navegador no permite cargarlo, se usan analizadores de 2048 muestras. Esa ruta alternativa puede omitir transitorios entre ventanas. El RMS depende del pasaje, el retardo y las colas. Para comprobar LUFS integrados o picos entre muestras usa Mastering Lab.

## Verificación

Ejecuta `node tools/test-vocal-strip.cjs` con Playwright y Chromium. Comprueba la ruta vacía, equivalencia con nueve insertos, compensación de latencia, entrada estéreo, Seca y Delta, automatización, cambios de orden, copias A/B, lectura de paquetes, ventana flotante y anchura móvil. Estas pruebas usan señales y sesiones de ensayo. La preferencia sonora de una receta requiere escuchar la toma vocal real.
