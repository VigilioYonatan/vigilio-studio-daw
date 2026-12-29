---
name: vigilio-academy
description: Diseña, implementa y revisa clases interactivas de Vigilio Academy, sus ejemplos sonoros y el resumen integral de cada nivel. Úsala al crear o completar cursos, tutoriales de dispositivos y proyectos educativos dentro de Vigilio Studio, desde teoría musical hasta síntesis, mezcla y mastering.
---

# Vigilio Academy

## Antes de escribir

1. Identifica curso, nivel, clase y entrega solicitada. Si piden una propuesta, entrega el diseño. Si piden implementación, intégrala en la ruta que realmente abre Tutorial y compruébala allí. Consulta [integración y pruebas](references/integracion.md) para trabajar en el DAW.
2. Lee el índice real, las clases anteriores y la siguiente. Distingue el número visible del identificador interno. Registra qué sabe hacer el alumno, qué aprenderá ahora y qué debe esperar. Conserva los ejemplos, notas y avances útiles.
3. Formula una meta observable en una frase. Por ejemplo, «Al terminar podrás oír si el ataque del compresor deja pasar el golpe inicial». Si exige otra técnica aún no vista, simplifica el ejercicio o enseña primero el requisito dentro del alcance acordado.

## Clases independientes, talleres y navegación

- Conserva los identificadores, el progreso y la numeración. En Teoría básica añade las decisiones como clases independientes antes del resumen. Usa identificadores estables, migra la práctica anterior sin copiar la aprobación de la clase y evita duplicados en Talleres prácticos. En Composición integra las prácticas como clases propias con Guía por pasos, Ejemplos, Prueba y Reto. Mantén los selectores de nivel y clase sin duplicar el selector de modos ni el de talleres. En Arrangement conserva el acceso a sus talleres integrados.
- En los proyectos del resumen enlaza cada concepto con su clase, pista, compases y propósito. Distingue el audio original de una variante propuesta. Comprueba la escucha por fragmento contra los eventos del proyecto y el regreso al enlace. Para el círculo de quintas muestra las raíces reales y distingue el enlace de acordes de un cambio de armadura.
- Para Composición usa vdDecisions.composition, conserva los índices de las 100 clases originales y el orden de los identificadores añadidos. Usa row.number para el número visible y row.study para las respuestas de las prácticas incorporadas. Actualiza los dos buscadores con node tools/audit-academy.cjs --sync. Para los videos usa mountCompositionMedia, carga bajo demanda y comprueba Ampliar, Reducir, pantalla completa y liberación al cambiar de clase. En Arrangement usa la clave `arr:N`. Verifica que los dos cursos puedan compartir número sin mezclar respuestas. Mantén oculto el Piano Roll en el dictado hasta el intento y sincroniza las pistas de escucha con los compases del MIDI.
- En 03.5, 04, 05 y 06 usa las claves `sound:N`, `prod:N`, `mix:N` y `master:N`. Comprueba el compás con 16 × numerador / denominador pasos por barra. Conserva las recetas nativas y el balance al insertar. Mide LUFS antes y después de compensar la escucha y distingue el procesamiento de prueba del que se guarda. Explica qué gesto ilustra cada boceto de género.
- Compara una decisión por vez con ejemplos originales. Explica qué escuchar y por qué, permite experimentar y comprueba la respuesta. Al transportar, distingue los nombres de la guía del sonido actual. Valida el registro de todas las pistas y conserva Drums.
- Mantén el catálogo por grupos, con iconos SVG locales, nombre accesible y botones de igual altura por fila. Prueba el panel compacto táctil y ampliado en `tools/test-academy-decisions.cjs` junto con audio, inserción y creación confirmada en 6/8.

## Auditoría de integración

- Ejecuta `node tools/test-academy-audit.cjs` para revisar cobertura por nivel, referencias huérfanas y variantes iguales. Si una base aparece en varios talleres, explica la decisión que cambia entre ellos. Distingue variantes y configuraciones únicas.
- Ejecuta `node tools/test-academy-integration.cjs` para probar el recorrido taller → resumen → clase → regreso. Muestra el número del menú del curso también en niveles filtrados. Conserva las claves anteriores de evaluación, favoritos y bitácora. Verifica al recargar que la pista aislada, el tempo y la respuesta siguen asociados al taller.
- Mantén los colores y divisiones del Piano Roll, las etiquetas de Drum Rack y la escala de medición del Mixer. Dibuja la forma de onda de la escucha real. Vuelve a ejecutar las pruebas de audio, proyectos y arrastre al cambiar el material.

## Clase individual

- **Empieza por una pregunta audible o una decisión.** Da un punto de partida reproducible, por ejemplo una nota, un sonido o un fragmento concreto. Explica el término al introducirlo. Usa español claro y conserva el nombre que el alumno verá en el control.
- **Muestra lo imprescindible.** Elige la representación con [la guía por tema](references/ejemplos.md). Usa el Piano Roll cuando importen altura, duración o simultaneidad. Omite un gráfico que repita el texto. En dictado, oculta pistas, nombres y soluciones hasta que el alumno intente responder.
- **Guía una acción.** Indica dónde tocar, cuánto mover, qué mantener fijo, qué cambio esperar y qué revisar si no se percibe. Permite volver al inicio. En A/B cambia una variable y conserva el fragmento. Iguala el volumen percibido al juzgar timbre o dinámica, excepto cuando la diferencia de nivel sea el objeto de estudio.
- **Deja experimentar.** Cuando corresponda al formato de siete ejemplos, ofrece tres de reconocimiento, dos de aplicación y dos de creación o diagnóstico. La dificultad aumenta al retirar ayudas o combinar lo aprendido. Mantén cada ejemplo dentro del temario disponible. En un taller de dispositivo, prioriza variaciones que se puedan escuchar y editar en el propio dispositivo.
- **Comprueba la comprensión.** Plantea una predicción, una prueba de oído y una aplicación según el tema. Da una explicación para el error más probable, un paso para corregirlo y otra oportunidad. Evalúa resultados aceptables alternativos en las tareas creativas.
- **Para recordar.** Escribe una idea esencial y un ejemplo que la demuestre en dos o tres frases breves. Incluye punto de partida, acción y resultado. Conserva fórmulas indispensables, unidades y excepciones relevantes. Muestra esa misma explicación en el repaso sin obligar a abrir cada ficha.

## Aprender con los dispositivos de Studio

- En cada clase y resumen usa los nombres de producción en inglés que muestra Studio. Para las pistas del proyecto usa Drums, Bass, Pad y Melody. Para los pads usa Kick, Snare y Closed Hi-Hat. Explica su función en español al presentarlos. Respeta los nombres propios de los dispositivos.
- Usa el mismo nombre y función en la guía, el selector, la escucha, el arrastre, la inserción y el proyecto nuevo. Comprueba que los ejemplos antiguos mantienen su instrumento y que se respetan los nombres del usuario. Evita reemplazos globales en el texto, por ejemplo «paso bajo» y «volumen bajo» conservan su significado.

- Inspecciona todas las superficies de la clase, incluidas Guía, Ejemplos, Escucha y compara, prueba ciega, Mi versión, práctica y resumen. Revisa A y B por separado. Comprueba las clases iniciales incluso cuando el ejemplo de la captura pertenezca al repaso.
- Usa controles, colores y reglas de dibujo compartidos con el dispositivo del DAW. Mantén el vocabulario y las unidades del editor real. Si se requiere una vista compacta, comparte los cálculos con el dispositivo. Explica qué parte es una representación y qué motor se escucha. Evita montar el DAW completo en la clase.
- En demostración identifica una señal visual y una diferencia audible. En práctica deja cambiar un parámetro, escuchar y restaurar. En producción ofrece una transferencia editable cuando el formato lo admita. No enseñes controles inactivos ni obligues a ver un Piano Roll para explicar cualquier tema.
- El reloj de audio dirige cursor, notas, pads y valores activos. Protege la prueba ciega. Conserva el compás, los silencios de entrada y las subdivisiones, incluidos tresillos. Comprueba que las capas aisladas mantienen instrumento y registro. Ante un compás incompatible explica cómo crear una práctica aparte.
- Inicializa solo la herramienta necesaria. Limita la caché y las peticiones pendientes. Al parar, minimizar o cambiar de clase cancela la reproducción y evita que una respuesta tardía inicie sonido. No edites el proyecto al explorar o preescuchar.

## Clase final de cada nivel

Abre con una frase que explique para qué sirve el resumen. En «Qué vas a aprender» indica qué podrá hacer o reconocer el alumno. Justo debajo, antes de pestañas, controles, progreso o prácticas, coloca «Repasar las N clases del nivel» plegado y accesible. Conserva las fichas abiertas al cambiar de pestaña o ajustar un control. En «Guía» explica en lenguaje sencillo por dónde empezar, qué escuchar, cómo aplicar las clases juntas y cómo comprobar el resultado. Da pasos breves con nombres de controles reales y un cambio audible por paso. Cada referencia «Clase N» del proyecto debe abrir y enfocar la ficha de esa clase en el repaso. Ofrece «Volver al proyecto» para recuperar el punto de origen sin perder pista, tempo ni selección. Verifica el orden y los enlaces en todos los niveles y formatos, también en móvil.

1. Recorre las clases efectivas del nivel en orden, sin incluir el propio resumen. Vincula cada objetivo con una ficha y una acción de repaso. Identifica omisiones y temas adelantados. Calcula la numeración de todas las rutas a partir de sus datos. En la v304 el resumen de Teoría básica es la clase 48. Al ampliar el nivel, vuelve a calcular el total.
   - Antes de entregar, cruza el índice con los proyectos. Para cada clase registra su ID, el proyecto, la ubicación y una acción verificable. Distingue «Se escucha», «Prueba en una copia» y «Práctica aparte». Un enlace sin demostración ni consigna queda pendiente.
   - Si una comparación necesita dos pistas, nombra las dos e indica cuándo volver a Todo. Al aislar una pista, conserva el contexto de las demás en la explicación. Comprueba que la acción del botón coincide con su etiqueta.
2. Presenta una lista de lectura rápida con título, idea esencial y gráfico pequeño cuando aporte algo. Al desplegar, ofrece práctica, escucha o demostración y regreso a la clase. Distingue progreso anterior, evaluación del repaso y autoevaluación.
3. **Proyectos.** Agrupa por tarea musical, sin volver a dividir en básico, intermedio, avanzado y senior. Usa proyectos completos y editables que integren el nivel entre todos. Identifica qué clases se aplican, qué cambiar, qué escuchar y cómo comprobarlo. Mantén las excepciones incompatibles con la sesión en prácticas aparte, por ejemplo 6/8 dentro de un arreglo de 4/4.
4. **Por partes.** Permite aislar una pista, una etapa, una banda o una sección y volver a escuchar el conjunto. Conserva ejercicios breves separados del proyecto y ofrece un reto final con criterios explícitos. Si falla, enlaza la clase pertinente.
5. **Transferencia al DAW.** Ofrece arrastrar e insertar cuando el material lo permita y una alternativa táctil. Distingue MIDI, audio, preset y cadena. Si la ruta solo admite una práctica aislada, explica los pasos reales para llevarla al proyecto. Una captura o una animación no sustituye un control operativo.
6. **Clases aplicadas.** En cada proyecto muestra el número y título real de la clase, pista o módulo y compás o instante. Usa tres o cuatro líneas breves como máximo por explicación, sin contar el título ni la ubicación. Indica qué suena, qué comparar y qué se aprende. Especifica pista, registro y simultaneidad cuando corresponda. Distingue el cambio de acorde del cambio de tonalidad. Usa los nombres del Piano Roll junto a los de solfeo si aclaran la comparación. Comprueba el ancho en móvil sin truncar el texto. Filtra las pistas al aislarlas. Evita rangos genéricos. Ejemplo en Teoría básica, clase 27, Melody, compases 3–4 de Motivo DnB. El Si natural queda a un semitono del Do en Do menor armónica. Canta Si4–Do5 para anticipar la llegada.
7. **Coherencia.** Comparte los mismos eventos, instrumentos y valores entre gráfico, escucha e inserción. Explica diferencias de mezcla o tempo. Al arrastrar o insertar conserva el proyecto y permite deshacer en un paso. Para abrir una práctica independiente ofrece «Crear proyecto nuevo» con confirmación, pistas seleccionadas, BPM efectivo, compás y longitud. Avisa de la sustitución de la sesión y ofrece guardar copia antes de cambiar. Cancelar debe conservar el proyecto. El autoguardado local puede sobrescribirse.

## Tonalidad, tempo y compás

- Declara la tónica y la escala del ejemplo completo. La primera nota y la selección anterior del Piano Roll no determinan la tonalidad. Conserva la guía al aislar una pista. En ejercicios sin centro único usa la vista cromática. Drum Rack conserva su mapa de pads.
- Contrasta A/B, guía interactiva, ejemplos, resumen, MIDI y proyecto. Al transportar comprueba tónica y notas. Los cambios de modo deben actualizar el selector. Explica las alteraciones de paso. Comprueba Do mayor en «Del teclado a la canción» y Do menor armónica en «Motivo DnB».
- Prueba con una sesión de tonalidad y BPM distintos. Verifica el selector real al abrir cada clip, los silencios, la duración de los compases y el loop. Al crear usa el BPM elegido y el compás del ejemplo también en el mapa de tempo. Al insertar conserva la sesión y rechaza tramos de compás incompatible. Nunca cambies las notas para que coincidan con el resaltado.

## Entrega

Indica la ruta para encontrar la clase, qué puede practicar el alumno y qué verificaste. Señala límites reales, por ejemplo una simulación, una medición pendiente o una prueba exclusivamente automatizada. Conserva el alcance solicitado al editar o publicar.
