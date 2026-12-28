# Implementación en Vigilio Studio

Localiza la raíz que contiene index.html, academy.js y tools. Confirma el mapa en la versión de trabajo y abre la clase desde Tutorial antes de decidir qué archivo editar.

| Superficie | Dónde empezar |
| --- | --- |
| Teoría 01 | theory.html, catálogo scores, openLesson, visualCourse, reviewList, memoryGraphic y productionPlans. Distingue las clases independientes de la ruta de talleres de academy-01.js. Consulta también academy-decisions.js y degreeLab. |
| Cursos 02 a 09 | academy.js y el módulo del curso, por ejemplo academy-03.5.js para diseño sonoro, academy-05.js para mezcla y academy-06.js para mastering. |
| Dominio musical 10 y sus rutas | academy10/course.html y academy10/practice.js |
| Talleres especializados | academy-lab.js y el dispositivo nativo correspondiente |
| Resúmenes compartidos | academy10/recap.js y sus llamadas desde cada ruta. Teoría tiene además su propio resumen integrado. |
| Entrega al proyecto | index.html y los manejadores de la ruta. Para teoría busca insertTheory y el intercambio de mensajes de la vista incrustada. |

## Precauciones de edición

- Lee la estructura real de datos antes de añadir contenido. Respeta los ID, los índices usados en progreso, las claves de almacenamiento y las referencias a ejemplos sonoros. Si una ruta usa posición ordinal, planifica cómo conservar sesiones anteriores al insertar clases.
- Construye el repaso desde las clases reales. Excluye el resumen, evita duplicar fichas y comprueba que el texto visible sea una explicación. Si el catálogo solo tiene un objetivo genérico, redacta una idea que el alumno pueda aplicar.
- Reutiliza la misma fuente para el ejemplo, el dibujo y las notas insertadas. Identifica dibujos conceptuales y mediciones reales. No simules lecturas de un plugin con números inventados. En A/B registra si el nivel se igualó por medición o solo se ajustó a oído.
- Mantén la práctica aislada y reversible. Para insertar, valida todas las pistas antes de escribir, conserva las pistas previas y comprueba el destino, tempo, compás y deshacer. Explica si se crean pistas nuevas al soltar sobre un clip.
- Carga gráficos y sonido cuando corresponda. Detén audio, temporizadores y animaciones al cambiar de clase, minimizar o cerrar. Respeta el tema, el teclado, la lectura táctil y el texto alternativo. Si un gráfico decorativo se oculta al lector de pantalla, conserva toda la información en texto.
- Si cambian activos de la aplicación, revisa el control de versión de sw.js y las pruebas de caché. Editar únicamente documentación o una skill no requiere cambiar el motor ni la versión del DAW.

## Comprobaciones para Teoría básica

- Si una práctica se convierte en clase, crea una entrada en `scores` antes de `resumen-base`. En `previousPractice` enlaza el ID nuevo con el anterior para recuperar una copia de la práctica guardada. Conserva en origen las notas personales, el borrador y la evaluación. Prueba la recarga y la navegación en ambos sentidos. Evita volver a ofrecer la misma práctica en el selector secundario.
- Contrasta `applications` con `productionPlans` y el orden real del nivel. Si cambia un número comprueba que el título, la ficha y la consigna siguen remitiendo al mismo ID. Revisa `usedLessons` en Todo y por pista. Comprueba `projectWheel` con los acordes escritos, incluido el modo de llegada.
- Usa `sliceBars` y los mismos eventos de la pista para `listenBars`. «1 y 5» selecciona solo dos compases. «1–5» incluye los cinco. Comprueba los silencios, el inicio relativo, la duración, las alturas, las velocidades y el instrumento. En la ruta actual una escucha breve se envía como ejercicio y el proyecto completo conserva sus ocho compases. Mantén intacta la selección que se arrastra.
- Comprueba por separado la cobertura de enlaces, la coherencia de los datos MIDI, el render con señal y la escucha humana. Informa de qué comprobaste en cada caso.

## Verificación según el cambio

Ejecuta desde la raíz del DAW las pruebas pertinentes disponibles. Comprueba las dependencias y nombres en tools.

- Teoría y navegación — `node tools/test-theory-route.cjs`, `node tools/test-theory-visual.cjs` y `node tools/test-theory-inline.cjs`.
- Repasos e inserción — `node tools/test-academy-reviews.cjs`.
- Sonido, mezcla y mastering — `node tools/test-academy-sound.cjs`, `node tools/test-academy-mixing.cjs` y `node tools/test-academy-mastering.cjs`. Para otras rutas busca su prueba específica.
- Catálogo, progreso y caché — `node tools/test-academy-catalog.cjs`, `node tools/test-academy-resume.cjs` y `node tools/test-release-assets.cjs`.

Prueba un acierto, un fallo, reintento y reapertura. Verifica la primera y la última clase de cada nivel afectado. Revisa en móvil estrecho y escritorio que no se tapen etiquetas, claves, controles o valores. En audio comprueba inicio, parada, duración, ausencia de silencio accidental y correspondencia con la acción. La presencia de señal por sí sola no valida que el ejemplo enseñe la diferencia prometida.

Para el cierre, coteja cada objetivo con una ficha y una tarea. Prueba una capa y el conjunto, tanto desde el botón como por arrastre cuando estén disponibles. Registra lo que pasó y lo que queda sin verificar.

En los proyectos de Teoría ejecuta también `node tools/test-academy-drag.cjs`. Contrasta el gráfico con el MIDI por altura, inicio, duración y velocidad. Prueba arrastre, inserción, cancelación, copia de la sesión anterior y creación con tempo modificado. Comprueba el mapa de tempo, compás, loop, inicio, timbres y selección aislada. Verifica que la escucha funcione sin modificar el proyecto y que el texto corresponda a los eventos reales, incluidos silencios y cambios de vuelta.

## Vistas de práctica

En Teoría, `chart` representa A/B y Mi versión. `preview` enseña notas de ejemplos y `mapStudy` muestra el arreglo. `vigilio-performance.js` comparte divisiones, familias de batería, rótulos y velocidad con Studio. `lessonScore` adapta las filas a MIDI. `academySet` prepara instrumentos aislados. Revisa también la conexión protegida del iframe en `academy.js`. Evita deducir el timbre de una nota por su número MIDI, ya que C2 puede ser un bombo o una tecla.

Ejecuta `node tools/test-academy-devices.cjs`. Verifica las dos versiones de cada clase básica, alineación, paleta, pads e intensidad, inserción con silencios, tresillos y rechazo de compases incompatibles. Añade una inspección visual a 320 px y escritorio. Mide por separado tiempo de preparación y fluidez durante la escucha.
