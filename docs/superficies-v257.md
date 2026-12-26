# Vigilio Studio v257 · Efectos e instrumentos

En **Apariencia → Controles → Acabado de dispositivos**, Hybrid y Hardware usan relieve, reflejos y paneles de metal simulado. Modern y Minimal mantienen un acabado plano. Los gráficos usan la paleta del tema. Los controles de perilla y pad personalizados tienen prioridad sobre los acabados de fábrica.

## Leer y editar efectos

- En EQ Eight, Dynamic EQ Pro, V-Resonance, Multiband 3B, Multiband Dynamics, Comb Feedback, Colour Resonator y V-Bass Harmonics, coloca el puntero sobre el espectro para consultar la frecuencia, la nota más próxima y la desviación en cents. El mismo lector aparece en el filtro inicial de V-Sampler. Mide la coordenada del eje logarítmico de 20 Hz a 20 kHz. La frecuencia bajo el cursor puede estar vacía de señal.
- Los botones de banda tienen marcas de color. EQ Eight mantiene la información de la banda seleccionada encima del gráfico. Los gestos para editar frecuencia, ganancia o cruces permanecen en el lienzo.
- En Track Delay & Space, arrastra la gráfica de sala para mover Rev Pre desde su valor actual, o edita la perilla. Por ejemplo, selecciona Hall y ajusta 120 ms. El inicio se desplaza 120 ms y el perfil base dura 3,25 s. La curva describe la envolvente exponencial del perfil antes de reflexiones y difusión. El porcentaje indica la mezcla. Con mezcla cero la gráfica se atenúa.
- El indicador vocal se enciende cuando se reciben datos del procesador y se reinicia con los medidores. Puede haber datos durante el silencio. V-Harmony diferencia alturas naturales y alteradas, y el vocoder muestra su envolvente por segmentos.
- Los racks paralelo y Mid/Side identifican sus ramas en el panel de cada cadena.

## Tocar instrumentos

En **Console** y **Expert**, toca La4 en V-Piano con la convención Do4 central. La tira MIDI indica 440 Hz. Suma La5 y Do5 para ver tres alturas y dos luces. Al soltar La4, la luz de La permanece mientras suena La5. Las frecuencias son teóricas en temperamento igual con La4 a 440 Hz. Afinación del parche, pitch bend, colas y pedales pueden cambiar el sonido real.

La tira sigue los avisos de nota existentes en V-Piano, ambas guitarras, V-Orchestral Strings, V-Brass, V-Woodwinds, V-Andes Winds, V-Andes Strings, V-Cumbia Keys, V-Latin Bass, V-Percussion y V-Sampler. Compact la oculta. Vigilio Synth y Drum Rack mantienen sus indicadores especializados. En V-Piano las tres marcas de pedal responden al estado del control. En Drum Rack el brillo del golpe sigue la velocidad disponible.

## Comprobaciones reproducibles

Ejecuta desde la raíz con Node, Playwright y Chromium instalados.

- `node tools/test-stage-displays.cjs` revisa las lecturas de 440 Hz, arrastre relativo de pre-delay, cambio de sala, pedales, acordes, liberación y geometría en los cuatro acabados a 320 y 1366 px.
- `node tools/test-synth-drag.cjs` comprueba que la fuente y el destino estén al alcance del puntero, las rutas resultantes, cancelación y reposo.
- `node tools/test-device-surfaces.cjs` comprueba los paneles, el cambio de vista y los controles. Con `VD_COMPARE_INDEX` apuntando al HTML anterior compara muestras de audio estéreo a 44,1, 48 y 96 kHz. Para comparar cambios externos al HTML también se debe conservar la versión correspondiente de los módulos cargados.
- `node tools/test-release-assets.cjs` verifica las marcas de la caché de la aplicación.
