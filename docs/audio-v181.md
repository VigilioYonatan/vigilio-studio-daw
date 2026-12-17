# Audio en Vigilio Studio · v181

## Comparar un bajo sin dejarse engañar por el volumen

1. Selecciona un fragmento en Arrangement. Abre **Reference Lab · comparar fragmentos** o usa Mayús + clic en el botón de referencia A/B. El transporte se detiene para evitar dos reproducciones simultáneas.
2. Carga el audio en A. Ajusta los inicios de A y del proyecto B en segundos. Escoge de 0,5 a 16 s. Si los ataques ya coinciden aproximadamente, prueba **Alinear ±50 ms**. El ajuste usa correlación. Con señales poco parecidas puede quedarse en cero.
3. Pulsa **Preparar A/B**. B es un render del máster del tramo. Si modificas la mezcla, prepáralo otra vez. A se decodifica en memoria, queda fuera del proyecto y no se exporta.
4. Alterna **A**, **B** y **Δ**. Los dos audios comparten reloj y nivel de escucha, con margen de pico para la resta. Las mediciones muestran el nivel previo al ajuste. **Mid** reproduce la suma en mono y **Side** permite oír la diferencia entre canales. Δ también revela diferencias de fase y tiempo. No es un separador de instrumentos ni una puntuación de semejanza.
5. Comprueba el pico verdadero estimado y la reducción de ganancia del limitador de B. El gráfico superior corresponde a A. Para juzgar colas largas, incluye tiempo después de la última nota y escucha también la exportación completa.

## Elegir el procesamiento

| Control | Uso |
| --- | --- |
| Synth → Global → Resíntesis | Con una muestra en Spectral, empieza por energía L+R. Usa estéreo si ambos lados contienen material distinto. El modo con fase conserva la fase relativa estimada de los parciales de la ventana. Hasta 256 parciales según nota y frecuencia de muestreo. En PM o como modulador se usa energía conjunta. |
| PHASE SEED | Un valor distinto de cero permite repetir la fase aleatoria del oscilador y la respuesta de convolución del synth. No controla todo el azar del proyecto. |
| V-Sampler → Tiempo | Classic cambia afinación y duración conjuntamente. Tonal, Beats, Texture y Complex compensan la duración al transponer. Prueba 100 % y compara con Classic. El modo Texture puede alterar mucho el timbre. |
| Escuchar zona / Con instrumento | Compara la muestra y una nota raíz con la envolvente, filtro y afinación del sampler antes de los insertos de pista. |
| Drum Rack | Ø invierte la polaridad del pad después de sus efectos. Compara capas en mono. Curva VE al 100 % conserva la respuesta lineal de ganancia. Un valor superior reduce más los golpes suaves. |
| EQ Eight | Activa Dyn en una banda con ganancia y selecciona Pico V2. Ajusta ataque, release, umbral y rango. Elige detección interna o una pista fuente. El rango se alcanza 12 dB por encima del umbral. |
| Glue Comp | En VCA, Optical y Vari-Mu, RMS controla el tiempo de integración del detector. Cero conserva el tiempo propio del modelo. Ajusta ataque y release por separado. |
| Saturator | Eco usa 1× en directo, Balanced 2× y Studio 4×. Los tres perfiles eligen 4× al exportar. Para comparar, usa Studio en ambos recorridos si la CPU lo permite. |
| Delay + Space | R / L al 75 % mantiene el tiempo derecho original. Al 100 % iguala ambos lados. Al 125 % alarga el derecho. El cálculo de cola tiene en cuenta el retardo más largo y el espacio seleccionado. |
| V-Chicha Guitar y V-Andes Winds | Vib Rate ajusta la velocidad relativa y Vib Rise el tiempo de entrada. Sube Vibrato y mantén una nota para oír el efecto. En vientos también influye el fraseo. |
| Rendimiento → perfil de pistas | Personal respeta los ajustes guardados. Clean apaga los insertos de audio y envíos al añadir una pista. Production usa la configuración de fábrica. El perfil se guarda por navegador. |

## Límites y compatibilidad

- La resíntesis analiza un fragmento alrededor de la posición elegida. Para conservar una frase completa con sus consonantes, usa audio o V-Sampler.
- El estiramiento del sampler actúa dentro del recorte de una zona. El mínimo es 128 muestras y el máximo es 6 s tanto de entrada como de material procesado. El factor combinado debe quedar entre 0,25 y 4. Fuera de estos límites se conserva Classic. Los cortes Bounce siguen usando su motor. La primera nota de una zona nueva puede necesitar preparación. La caché compartida tiene un límite de 32 entradas y 96 MiB.
- Los proyectos sin estas opciones conservan los modos anteriores. Guarda una copia antes de abrir un proyecto nuevo en una versión anterior. EQ Eight con detector V2 requiere esta versión y AudioWorklet. Un navegador sin el procesador usa el detector clásico en directo y avisa. La exportación se detiene si necesita el procesador y no puede cargarlo.
- Para reproducir las comprobaciones con Chromium y Playwright, ejecuta `node tools/test-audio-upgrade.cjs`, `node tools/test-precision-fx.cjs` y `node tools/test-release-assets.cjs` desde la raíz del repositorio.
