# Plantilla vertical de la serie

En Windows usa Python con Pillow, NumPy y SoundFile, las fuentes Segoe UI, Segoe UI Symbol, Consolas e Impact y FFmpeg en PATH. Ejecuta el script directamente. No hace falta leer su código ni el del video anterior.

## Un plan por clase

Prepara la mezcla final estéreo WAV a 48 kHz y una lista JSON de subtítulos `[[inicio,fin,"texto"],…]` en segundos absolutos, ordenada y sin solapamientos. Usa los tiempos reales de la voz. Estos son dos planos de ejemplo de un plan más largo.

```json
{
  "title": "Brief musical y referencia",
  "audio": "mezcla.wav",
  "subs": "voz.json",
  "scenes": [
    {"at":0,"section":"01 / Escucha","top":"Versión A","focus":"Synth","gold":true,"image":"A/piano.png","cursor":[0.062,0.994,0,3.333]},
    {"at":3.7,"section":"01 / Escucha","top":"Versión B","focus":"Piano","rows":[["Timbre","V-Piano"],["Notas","Fa · La♭ · Do · Si♭"],["Tempo","144 BPM"]]}
  ]
}
```

- Rutas relativas al plan. `at` empieza en cero. Cada plano termina al empezar el siguiente y el último al terminar la mezcla. Incluye todos los planos hasta el cierre. Mantén títulos y valores breves.
- Elige `image` para una captura o diagrama legible y `rows` para 1–3 pares de etiqueta y valor. Reutiliza la imagen si solo cambia el mensaje. Para revelar por etapas crea un plano por cambio. Usa `gold` para contrastar con el verde habitual.
- `cursor` es opcional. Indica límites izquierdo y derecho del intervalo en fracciones del ancho de la captura, seguidos de inicio y fin absolutos en el WAV. Mide los límites en cada encuadre. El ejemplo recorre dos compases en 4/4 a 144 BPM. Si amplías un compás o cambia el tempo, divide el recorrido. El cursor lineal solo sirve con escala temporal uniforme.
- Para pads reactivos, agujas, interpretación MIDI o movimiento real de perillas, usa los eventos o imágenes del DAW. Si hace falta personalizar, importa o adapta el dibujo del plano en una copia local. Preserva los demás componentes. Evita sustituir la demostración por diapositivas.

## Vista previa y salida

```sh
python scripts/clase.py plan.json revision.jpg
python scripts/clase.py plan.json clase-v1.mp4
```

Usa la ruta de la instalación si estás fuera de la carpeta de la skill. Cada salida debe tener nombre nuevo. La hoja toma un fotograma central por plano. Inspecciona también los instantes críticos y las etiquetas largas. El MP4 utiliza la mezcla de origen, genera su SRT junto al archivo e incluye subtítulos visibles. Comprueba el resultado según [producción](produccion.md).

La plantilla calcula la forma de onda por bloques, reutiliza fuentes y fondos, conserva una sola escena en memoria y envía fotogramas directamente al codificador. Al corregir un plano, revisa la hoja actualizada antes de volver a exportar. La exportación completa recodifica el video desde las fuentes originales.
