# Modo Estudio

Abre Academy → Modo Estudio · Producciones. También puedes hacer clic derecho sobre una pista o un clip del arreglo y elegir «¿Qué puedo aprender aquí?».

1. Elige una producción y selecciona el archivo local indicado. El catálogo solo contiene metadatos. Para explorar la sesión abierta pulsa «Usar sesión actual». Vuelve a pulsarlo si la editas.
2. Selecciona una pista con clips de Arrangement, un clip y entre uno y cuatro compases. «Enfocar clip» centra la vista local. «Ver en DAW» abre el editor de la sesión activa y puede cambiar su selección y zoom.
3. Detén el transporte. Prueba Solo, Mezcla o Mute. A conserva esa escucha y B aplica un cambio. Se compara antes del máster, con RMS igualado si ambos fragmentos tienen señal. RMS no equivale a sonoridad perceptual. La prueba X requiere haber reproducido ambas opciones y una diferencia medible.
4. En MIDI puedes retrasar una semicorchea y compensarla. El ejercicio comprueba el desplazamiento en pasos. La escucha se detiene al cambiar el tempo o el compás para mantener la rejilla alineada. Elige el compás siguiente para continuar.
5. Selecciona una práctica guiada o busca por curso, nivel y clase. Abre la clase o su resumen cuando esté disponible y pulsa «Volver al estudio». Las notas y los resultados se guardan localmente por proyecto, pista, clip, dispositivo y clase, separados de las evaluaciones del curso.
6. Arrastra «Pulso y contratiempo» al Arrangement o al Piano Roll. También puedes pulsar Insertar. Solo esta acción escribe el ejercicio en la sesión. Requiere 4/4 y admite Deshacer. Cerrar el panel descarta la copia de escucha.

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