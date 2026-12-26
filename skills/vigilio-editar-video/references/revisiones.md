# Revisar una edición sin perder lo aprobado

## Fijar la versión de origen

- Anota el archivo que el usuario vio, duración, formato, frecuencia de cuadro y audio, cambios pedidos y elementos aprobados. Distingue el reloj del video, el del proyecto y el de la referencia musical. Un minuto del video puede incluir una demo, repeticiones y saltos de canción.
- Si el usuario corrige una marca, sustituye la anterior. Si añade un corte mientras preparas otra edición que aún no vio, usa los tiempos de la última versión que sí vio. No apliques dos veces el desplazamiento. Si dos archivos plausibles tienen contenido distinto en ese punto, comprueba sus fotogramas y la frase adjunta antes de decidir.
- Protege los rangos de voz, entradas, drops, silencios expresivos y colas que deban sobrevivir. Registra también los puntos que deben quedarse en el mismo segundo. Conservar una frase entera y mantenerla en el mismo segundo son condiciones distintas.

## Calcular y ejecutar el corte

Desde la carpeta de la guía, con Python 3.10 o posterior, ejecuta esta prueba sin medios ni dependencias externas.

```sh
python -X utf8 scripts/cortes.py 01:15 --quitar 00:41-00:43 --proteger 00:03-00:06.069 --proteger 00:43-00:48
```

El programa calcula un mapa de edición. No modifica archivos ni detecta por sí solo dónde canta alguien. Obtén los límites escuchando antes. Admite segundos decimales, MM:SS y HH:MM:SS. Repite las opciones para varios tramos en la **misma** versión. Los intervalos incluyen el inicio y excluyen el final. Los rangos superpuestos se unen y un corte que invade un tramo protegido produce un error.

| En la versión de 1:15 | En la nueva versión | Acción |
| --- | --- | --- |
| 00:00 a 00:41 | 00:00 a 00:41 | Mantener |
| 00:41 a 00:43 | Sin destino | Quitar |
| 00:43 a 01:15 | 00:41 a 01:13 | Adelantar imagen y audio dos segundos |

1. Para un corte exacto, respeta los segundos indicados. A 60 fps y 48 kHz, el cuadro 2580 del original pasa al 2460 y la muestra 2064000 a la 1968000, con índices desde cero. Si pide un corte musical aproximado, elige el ataque o final de frase escuchando a ambos lados.
2. Aplica un único mapa a mezcla, clips, cursor, perillas, notas, automatización, rótulos y karaoke. En cada tramo calcula `tiempo_fuente = inicio_fuente + tiempo_salida − inicio_salida`. Recalcula el progreso global respecto de la duración nueva. Recompón el espectro y las ondas a partir del audio final. Si la solicitud se limita al audio, conserva la imagen aprobada salvo indicadores que quedarían falsos.
3. Escucha el empalme en bucle y después en contexto. Si hay clic, prueba un fundido muy breve sin mover el ataque ni acortar la duración prevista. Usa solo márgenes permitidos. Si debe desaparecer todo el contenido excluido, desvanece los extremos conservados sin reintroducir material descartado. Comprueba que los márgenes tampoco afecten frases protegidas.
4. Si la demo se alarga al recuperar una respuesta, ajusta primero un plano secundario o una cola instrumental. Conserva el pulso y el primer golpe del drop. Ante restricciones incompatibles, identifica los segundos en conflicto y pide únicamente la decisión pendiente.
5. Exporta con nombre nuevo. Contrasta en el MP4 el último golpe anterior, el primero posterior y otro cerca del final. Compara contra los tiempos correspondientes del origen, compensando la ganancia y el retardo de codificación. Para verificar un salto, comprueba ambos lados fuera del fundido. Entrega un fragmento breve que incluya el antes y el después. Sigue las [pruebas de entrega](entrega.md).

## Trasladar un verso

Para una demo que avanza sobre la canción desde 00:10,66 hasta 01:29, toma como origen el tramo completo 00:00–01:29 y descarta únicamente la cabecera anterior a 00:10,66. Las marcas siguientes son de la canción. Aquí la portada y la demo ya están dentro de ese tiempo.

```sh
python -X utf8 scripts/cortes.py 01:29 --quitar 0-10,66 --mostrar 31,32-66,64
```

La salida dura 01:18,340. El verso aparece de 00:20,660 a 00:55,980, en una ventana de 35,32 s. Usa `--mostrar` por sección cantada, independientemente de los subtítulos. Si un corte cae dentro de una ventana se muestran los dos fragmentos conservados con sus tiempos de origen y destino. Para impedir ese corte usa también `--proteger`. Si la apertura es un montaje independiente, suma su duración a los destinos posteriores. El mapa representa cortes a velocidad normal. La alineación con otra actuación requiere [anclas propias](voz.md#videoclip-por-secciones).

## Si aparece un aviso de derechos

- Lee el aviso concreto. Distingue canción identificada, tramos, límite indicado y duración total. Cuenta también la apertura y las demos. Una voz aislada puede proceder de la grabación original aunque la mezcla salga del DAW. No atribuyas la detección a un instrumento, una portada o un anuncio basándote solo en una coincidencia temporal.
- Para sumar rangos sin contar dos veces los solapes usa `python scripts/cortes.py 01:15 --aviso 00:09-00:12 --aviso 00:11-00:17`. En ese ejemplo la unión dura ocho segundos. La cifra describe las marcas visibles del archivo de origen. No establece cómo la plataforma calcula el uso permitido, ni garantiza que acepte otra versión.
- Conserva el montaje aprobado. Si se solicita una alternativa, utiliza material propio o autorizado y respeta los elementos que el usuario haya pedido conservar. Si falta autorización, indícalo antes de recomendar publicación. No reemplaces vocal chops por imitaciones, alteres tono o tempo para ocultar coincidencias ni prometas que una duración determinada evitará el aviso.
