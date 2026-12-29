# Modo Estudio

Abre Academy → Modo Estudio · Producciones. También puedes hacer clic derecho sobre una pista o un clip del arreglo y elegir «¿Qué puedo aprender aquí?».

1. Elige una producción y selecciona el archivo local indicado. El catálogo solo contiene metadatos. Para explorar la sesión abierta pulsa «Usar sesión actual». Con el panel abierto se siguen los cambios de selección y las revisiones de edición de la sesión. Un archivo local sigue siendo una copia independiente.
2. Selecciona una pista con clips de Arrangement, un clip y entre uno y cuatro compases. «Enfocar clip» centra la vista local. «Ver en DAW» abre el editor de la sesión activa y puede cambiar su selección y zoom.
3. Detén el transporte. Prueba Solo, Mezcla o Mute. A conserva esa escucha y B aplica un cambio. Se compara antes del máster, con RMS igualado si ambos fragmentos tienen señal. RMS no equivale a sonoridad perceptual. La prueba X requiere haber reproducido ambas opciones y una diferencia medible.
4. En MIDI puedes retrasar una semicorchea y compensarla. El ejercicio comprueba el desplazamiento en pasos. La escucha se detiene al cambiar el tempo o el compás para mantener la rejilla alineada. Elige el compás siguiente para continuar.
5. Selecciona una práctica guiada o busca por curso, nivel y clase. Abre la clase o su resumen cuando esté disponible y pulsa «Volver al estudio». Las notas y los resultados se guardan localmente por proyecto, pista, clip, dispositivo y clase, separados de las evaluaciones del curso.
6. Arrastra «Pulso y contratiempo» al Arrangement o al Piano Roll. También puedes pulsar Insertar. La inserción añade este ejercicio a la sesión. Requiere 4/4 y admite Deshacer. Cerrar el panel descarta la copia de escucha.

## Aprender de la selección · v323

Haz clic derecho en una pista, clip, rango de Arrangement, nota del Piano Roll o tarjeta de dispositivo. Abre la opción de estudio. Para probarlo, selecciona un golpe de Drum Rack y después dos notas melódicas. Cambian los datos y las sugerencias.

- **Recomendado** ordena las clases por evidencia, herramienta y visitas previas. Filtra por nivel, curso y herramienta. El texto indica la pista, los compases y el dato observado. Una coincidencia entre clips describe su posición en el arreglo, no demuestra que las dos pistas sean audibles.
- **Aprender** abre la clase. Si hay un requisito previo, puedes abrirlo primero. Usa «Volver al estudio» para regresar al fragmento. Visitar una clase no la aprueba.
- **Experimentar** lleva a los controles A/B del inspector. Los ataques analizados pueden limitarse a las notas seleccionadas o abarcar un rango largo. La escucha cubre los compases completos que indica el inspector, hasta cuatro y sin cruzar cambios de tempo o compás.
- **Practicar** plantea una pregunta sobre el concepto y explica la respuesta. Las evaluaciones oficiales conservan su propio progreso.
- **Mis apuntes** muestra la clase activa, el acceso al resumen cuando existe y las notas de ese clip. Si el filtro no devuelve clases, cambia el filtro antes de escribir. Los proyectos anteriores mantienen sus claves de progreso.
- **Explorar todo** contiene las cuatro prácticas generales opcionales e incluye las clases sin detector y las que no tienen evidencia en esta selección. Para buscar en todo el catálogo quita los filtros. La lectura MIDI no determina la tonalidad, la intención ni la calidad de una mezcla.

El módulo se carga con Modo Estudio. En la consola del navegador, `vdStudy.audit()` devuelve el catálogo por ID, el inventario de herramientas, enlaces inexistentes y clases exclusivas de exploración. En v322 hay 182 destinos con reglas directas entre 1.265 entradas. El resto sigue disponible para estudio independiente. El análisis utiliza una copia por revisión, índice de clips por pista y hasta 32 consultas en memoria. Cerrar libera la copia y detiene el seguimiento.

Comprueba los enlaces, los filtros, las selecciones y la conservación del proyecto con `node tools/test-academy-context.cjs`.

## Ejercicios musicales de la selección

En «Recomendado» elige un ejercicio y pulsa «Abrir práctica». Los ejercicios disponibles dependen del fragmento. Cierra la práctica antes de cambiar de selección si quieres conservar la referencia durante la escucha.

- **Ritmo.** En Drum Rack o V-Percussion selecciona un compás con ataques en la rejilla de semicorcheas. Reconstruye la primera fila con golpes. El clic de práctica distingue el golpe de la subdivisión vacía. Puedes comparar tu patrón y corregir el primer error. Los tresillos y el microtiming se analizan por separado. Una fila fuera de rejilla no se redondea para el ejercicio.
- **Melodía.** Elige una línea con una sola altura por ataque. Dictado oculta el inspector y utiliza hasta seis notas a ritmo uniforme. Escucha, introduce las alturas en el orden que oigas, y comprueba la secuencia. Para transportar la pista utiliza el selector de semitonos. La copia conserva los intervalos y rechaza los desplazamientos fuera del rango MIDI.
- **Armonía.** El detector agrupa los ataques simultáneos. Puede proponer varias lecturas del mismo acorde. La práctica pide las clases de altura sin exigir posición ni duplicaciones. Las pruebas de tercera alternan tríadas mayores y menores en la pista de la copia. Las escalas compatibles y los grados son hipótesis. Los arpegios y las notas que se sostienen desde antes del tramo pueden requerir lectura manual.
- **Timbre.** En un instrumento con controles disponibles, cambia un parámetro en B y escucha A. «Reto de timbre» cambia hasta tres controles. Restituye sus valores y pulsa «Validar copia». La validación comprueba parámetros, no identidad acústica. «Ver instrumento» localiza el instrumento de la sesión actual y resalta el parámetro si está visible. Los archivos externos se estudian sin cargarlos en el editor.

Los ejercicios de oído y ritmo usan tonos de práctica. Las comparaciones A/B de timbre, transporte y tercera pasan por el render nativo en una copia de la pista durante los compases completos del inspector. No escriben notas ni presets en el proyecto. Se comprueban con `node tools/test-academy-musical.cjs`.

## Primera práctica

En Don’t Fight It, abre Melano_V5.vdawpack y selecciona Drum Rack · Bruma. Cuenta ocho pulsos en los compases 1 y 2. Los 69 ataques incluyen varias capas que coinciden en el mismo pulso. Compara con 3 y 4. En Segunda Luz, compara el pad 46 en los compases 12–13 con la entrada del 16.

## Recorrido guiado de Don’t Fight It

Selecciona un nivel en «Estudio de producción». Los botones de compases cambian el tramo y «Escuchar tramo» reproduce A. El botón B cambia las capas dentro del tramo elegido. Puedes ir a la clase correspondiente y regresar. La marca de acierto se conserva por versión y práctica.

| Nivel | V5 | Segunda Luz | Qué observar |
|---|---|---|---|
| Básico | 1–2 y 3–4 | 12–13 y 14–15 | Diferencia entre el pulso y los ataques |
| Intermedio | 1–2 y 17–18 | 14–15 y 16–17 | Densidad de Drums y contraste entre secciones |
| Avanzado | 41–42 y 47–48 | 8–9 y 14–15 | Variación del gesto del Bass |
| Senior | 41–42 y 47–48 | 8–9 y 14–15 | Qué cambia en la mezcla al quitar el Bass |

Las prácticas se vinculan a pistas y clips concretos. Si faltan los identificadores esperados o cambia el número de ataques, se omite la guía afectada. Las otras 14 canciones también tienen cuatro niveles. En Básico compara las filas MIDI de Drums, en Intermedio cuenta ataques, en Avanzado mide la amplitud del registro del Bass y en Senior evalúa la mezcla con y sin esa pista. Se calculan las tres primeras respuestas al leer cada proyecto. Las preguntas de mezcla se adaptan a la producción. Cada guía enlaza la clase y el resumen correspondientes.

## Evaluación y avance

«Mi avance · Catálogo» muestra cuántas de las 16 versiones has superado en cada nivel. Elige un nivel y una producción pendiente. Si ya está abierta, irás al caso. En caso contrario, elige el archivo local indicado. «Continuar» busca el primer nivel pendiente dentro de la producción abierta.

Una respuesta correcta marca la práctica como superada. Una respuesta vacía no cuenta como intento. «Repetir sin pistas» oculta la solución y conserva los aciertos anteriores. Los contadores se guardan en este navegador. Miden respuestas a preguntas y se mantienen separados de la prueba auditiva X y del progreso de los cursos.

En «Pulso y contratiempo», pulsa Vaciar y reconstruye el patrón de Hi-Hat del segundo compás. Comprobar patrón revisa las posiciones MIDI. El botón Escuchar, la inserción y el arrastre usan tu edición.

## Rutas 06, 07 y 08

Elige la ruta encima de «Mi avance» y carga el archivo correspondiente. Si ya tienes un proyecto del catálogo en pantalla, cambiar de ruta abre el primer nivel pendiente. Las cuatro rutas guardan sus resultados por separado. Puedes volver al recorrido general sin borrar los intentos.

Cada versión tiene doce prácticas adicionales. Los dos botones de compás cambian el fragmento. A y B comparan dos escuchas del mismo fragmento. «Controles y medidas» lleva al experimento y a las barras de nivel.

| Nivel | 06 · Armonía y composición | 07 · Diseño sonoro | 08 · Mezcla y mastering |
|---|---|---|---|
| Básico | Contorno y distancia entre extremos | Corte del filtro paso bajo | Balance de una pista a −6 dB |
| Intermedio | Alturas simultáneas y sucesivas | Drive y saturación suave | Escucha del Kick con y sin Bass |
| Avanzado | Registro y disposición de voces | Eco a corchea | Compatibilidad mono |
| Senior | Papel del Bass en la frase | Presencia y comparación ciega | Premáster frente al núcleo del bus Master |

En 06 se analizan los eventos MIDI que empiezan en cada compás. El máximo simultáneo cuenta alturas distintas que se solapan en la pista seleccionada. Por sí solo no demuestra una tonalidad ni identifica todos los acordes del arreglo.

En 07 los efectos de B se aplican a la escucha aislada procesada. Son ejemplos didácticos temporales. Se conserva la misma toma para cambiar un solo parámetro. El eco se recorta al terminar el tramo. Si las versiones resultan indistinguibles según la medición, X queda deshabilitado.

En 08 la prueba de balance escala el fader y su automatización en la copia. Las barras miden RMS estéreo y las marcas muestran picos de muestra antes de igualar el nivel de escucha. La cresta es la diferencia en dB entre pico y RMS. La escucha del bus Master excluye el limitador final de exportación. Estos valores no sustituyen una medición de LUFS integrados ni de true peak del archivo terminado.

La caché temporal de escucha conserva hasta ocho renderizados y 12 MiB de audio de origen por sesión de estudio. Se vacía al salir o cambiar de archivo. Ese límite no incluye el proyecto, los medios de la sesión ni el procesamiento en curso.

## Verificación local

- `python tools/audit-study.py` contrasta los 16 paquetes locales con el catálogo, los identificadores de pistas y clips y sus referencias.
- `node tools/test-academy-study.cjs` verifica el panel con un proyecto de prueba. Acepta rutas .vdawpack adicionales para comprobar la escucha de un fragmento en cada archivo. Requiere el mismo Playwright que las demás pruebas de Academy.
- `node tools/test-academy-labs.cjs archivo.vdawpack` comprueba los cuatro niveles en cada ruta adicional, los dos tramos, los medidores, la evaluación y el aislamiento. Con `VD_STUDY_INSPECT_ONLY=1` omite el render de audio.
- Los paquetes de producción no se incorporan al repositorio.
## Laboratorio de producción · bloques 9 a 12

Selecciona una pista y un tramo del Arrangement. Abre «¿Qué puedo aprender aquí?» y pulsa «Laboratorio · Mixing, Mastering y Arrangement». El inspector trabaja por compases completos. Detén el transporte antes de preparar la escucha. Cambiar de tramo o cerrar descarta las comparaciones.

- **09 · Mixing.** Escucha A con la mezcla, B con un cambio y C sin la pista. Prueba el bypass de un efecto o cambia el panorama al centro. Para investigar un posible enmascaramiento, aísla dos pistas en A y B y escucha el conjunto en C. Que compartan frecuencias es una pista para investigar.
- **10 · Mastering.** A reproduce el premáster y B el máster. Compara C en mono o elige una referencia local de hasta 48 MB y su punto de entrada. El WAV exporta B a 48 kHz en coma flotante de 32 bits, sin la ganancia de escucha. Las mediciones describen el fragmento. Un pico próximo al techo merece revisión incluso cuando el formato flotante admite margen adicional.
- **11 · Arrangement.** Elige otro inicio por marcador o compás. Contrasta capas, ataques MIDI y puntos de automatización con la sonoridad de dos tramos de igual número de compases. C permite oír el segundo antes del primero con fundidos breves en la unión. El arreglo original queda intacto.
- **12 · Práctica MIDI.** Compara el ritmo original con los ataques ajustados a semicorcheas. Si redondear deja una nota fuera del fragmento se conserva su posición. C retira la pista. La transferencia usa las notas originales y permite invertir el orden de los compases. El instrumento es de práctica. No se clonan los efectos ni el preset de origen.

Para entrenar el oído escucha al menos dos versiones distintas y prueba X. Los niveles de escucha se igualan por LUFS o RMS. Las lecturas muestran la señal previa a esa compensación. El espectro resume ventanas de audio y la reducción de ganancia observada puede omitir transitorios breves.

Para llevar MIDI al editor usa un tramo con notas completas, hasta 16 compases y 128 notas, alturas MIDI 24–96, tempo entero constante de 40 a 220 BPM y denominador 4 u 8. Insertar o arrastrar conserva el tempo del destino y admite Deshacer. «Crear proyecto nuevo» pide confirmación antes de sustituir la sesión y ofrece guardar una copia.

Pruebas de navegador y límites de transferencia en `node tools/test-academy-production-study.cjs`.
