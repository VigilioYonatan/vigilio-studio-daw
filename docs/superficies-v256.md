# Vigilio Studio v256 · Controles y efectos

En Apariencia → Controles → Acabado de dispositivos, elige Hybrid (predeterminado), Hardware, Modern o Minimal. Los acabados se guardan en la apariencia del usuario. La selección de la fuente del medidor es local al panel. Una perilla personalizada conserva su estilo. El color del tema se conserva en el panel y los indicadores. El vidrio analógico tiene su propia iluminación cálida.

## Uso

- Glue Comp mantiene su curva interactiva. Glue Compressor Pro permite elegir GR, IN, OUT o VU y alternar entre aguja y barra. IN y OUT son picos de muestra en dBFS. El indicador se detiene en los extremos de escala, mientras que el valor numérico muestra la lectura.
- VU usa la media absoluta de ambos canales de salida en seis intervalos de unos 50 ms, escalada por π/2. La referencia de 0 VU es un seno de −18 dBFS de pico en ambos canales. Es una aproximación digital, sin certificación de balística analógica. Para picos entre muestras consulta el máster con su procesador activo.
- Gate / Expander y De-Esser conservan sus detectores y medidores de reducción. Los dos Transient Shaper conservan sus mandos de ataque y sustain, con sus funciones por banda en Pro.
- V-Rider muestra la corrección en un indicador móvil de ±18 dB. Ajusta objetivo y límites en los faders inferiores. V-Tape anima las bobinas según el transporte y los IPS con el dispositivo activo en pantalla. El modo de movimiento reducido detiene el giro.
- Saturator conserva su curva editable. V-Amp distingue los pedales por acabado, selección y estado activo.
- En Mastering Lab → Limitador se pueden ajustar cinco controles con fader o entrada numérica. Low Latency deshabilita ambos controles de anticipación. Aplica los cambios para actualizar el máster. En la vista del máster, OUT indica la unidad disponible y GR la reducción del procesador.

## Verificación local

- tools/test-hardware.cjs comprobó la geometría de diez paneles de efectos (incluye ambos Transient Shaper) en diez temas, cuatro acabados y tres anchos en Chromium. Probó además el limitador, las fuentes y la visualización digital del medidor, el transporte de cinta y la preferencia de movimiento reducido. El tacto fue emulado. Se inspeccionaron capturas seleccionadas.
- Un tono de 1 kHz a −18 dBFS, con mezcla en seco, dio errores menores de 0,013 dB en la lectura VU a 44,1, 48 y 96 kHz.
- tools/test-device-surfaces.cjs con VD_COMPARE_INDEX apuntando al HTML de v255 comparó 90 renders estéreo. 82 coincidieron exactamente y la desviación máxima absoluta fue de 1,193 × 10⁻⁷. El umbral de prueba fue de 10⁻⁶. Los recuentos pueden variar por el orden de suma de nodos.
- tools/test-master-legacy.cjs con VD_BASE_COMMIT=b63a6b1 y VD_LEGACY_SEED=254 dio cancelación exacta en el máster al procesar la misma entrada. Los proyectos completos de 6 y 14 pistas dieron errores RMS de 2,55 × 10⁻⁹ y 8,43 × 10⁻⁶. La prueba compara ambos HTML con los recursos actuales y no garantiza identidad de todos los proyectos.
- Se probaron las vistas Compact, Console y Expert, los medidores durante reproducción y los controles de Mastering Lab. No se midió el rendimiento de GPU en dispositivos físicos.
