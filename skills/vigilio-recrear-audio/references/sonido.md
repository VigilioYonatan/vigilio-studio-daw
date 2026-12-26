# Escucha, voces y síntesis

## Preparar la referencia

Conserva intacto el archivo original. Decodifica una sola vez a PCM para estudiar el pasaje y anota su inicio absoluto. Si cortas por timestamps, verifica el primer transitorio tras decodificar. Usa el mismo origen en análisis, separación y render. Incluye entrada y salida de contexto si el usuario lo permite. Para comparar tramos elige el mismo evento de arranque en ambos audios. Escucha el estéreo, el centro, los lados y el mono. Los lados pueden contener voces y el centro también contiene kick y sub.

| Elemento | Comprobación | Construcción |
|---|---|---|
| Kick y snare | Ataque, cuerpo, caída, relación con el sub | Drum Rack, pads independientes, una capa adicional solo si aporta algo al ataque o sala |
| Hi-hat y break | Swing, acentos, golpes fantasma y cierre del open hat | MIDI, velocity y choke donde corresponda. Si usas break, comprueba dobles ataques |
| Sub | Fundamental sostenida, huecos y caídas | Seno o forma simple, bajo centrado, nota y glide editables |
| Growl, Reese, neuro | Distingue articulación, vocal, textura y panorama | OSC A como cuerpo, B como modulador si conviene. ENV para barrido inicial, LFO o automatización para cambios, filtro y distorsión a oído |
| Lead o acordes | Voz superior, intervalos, duración y respiración | Capa central legible y capa ancha opcional. Primero MIDI seco, luego detune, apertura y envíos |
| Cuerda o guitarra | Púa, trastes, vibrato, rasgueo, apagados | Prueba guitarra nativa y V-Amp si están disponibles. Compara con pluck sintético sobre el mismo MIDI |
| Voz | Consonantes, fraseo, dobles, vibrato y cola | Stem aportado o separación local y recorte por frase |
| FX | Movimiento de ida o vuelta, golpe y cola | Automatización, ruido filtrado, reverse o one-shot breve documentado |

Si dudas entre una vocal procesada y un instrumento, contrasta primero [vocal chops, pulso y compuerta](vocal-chops.md). Una compuerta puede recortar el nivel varias veces dentro de una única nota.

### Resolver un timbre difícil

En Vigilio Synth elige una prueba por síntoma. Si el bajo pierde definición al abrir el filtro, aísla los [envíos anteriores a F1](taller.md#bajo-con-movimiento-y-buses-paralelos). Si falta la cola de un golpe, contrasta [decaimiento modal y Release](taller.md#campana-modal-y-texturas-editables). Si cambia el timbre al mezclar ramas, revisa [la red y su biblioteca](taller.md#red-modular-variantes-y-biblioteca-fx) y después [fase, nivel y sincronía](taller.md#comparar-sonido-sincronía-y-carga). Registra qué hipótesis descartaste antes de crear otra capa.

Trabaja con una pregunta por prueba. Si cambia la posición de los armónicos, ensaya pitch bend o cambio de nota. Si cambia el brillo conservando las alturas, prueba filtro o wavetable. Si aparecen bandas laterales, prueba FM o RM y compara. Si la textura se abre, prueba detune o chorus y vuelve a mono. Si se reinicia el ataque, prueba notas separadas. Si el movimiento continúa, ensaya una nota larga con modulación. No atribuyas al productor un instrumento específico solo por su sonido.

Ejemplo de bajo con llamada y respuesta. Toca una frase seca sobre una nota estable. Ajusta la curva de pitch de la entrada sin mover el sub por defecto. Alterna el gesto con otro patch de respuesta metálica. Recorta la envolvente para oír el espacio antes de la snare. Escucha ambos sin la percusión. Si falta un chasquido y se permite sampling, separa o diseña solo ese ataque, minimiza el bajo duplicado, verifica polaridad y colócalo en un pad con nombre. Prueba mute del pad. Identifica el resultado como híbrido si el carácter depende de la muestra.

## Voces y muestras

Antes de extraer un refuerzo instrumental o reutilizar uno de otra revisión, aplica la [prueba de dependencia](muestreo.md). Una voz identificada puede ser protagonista. Un bajo que solo conserva su carácter con el audio extraído requiere explicitar esa dependencia.

1. Prefiere el stem limpio del usuario. Si solo hay una mezcla y está autorizada la extracción, usa un separador local disponible como UVR o Demucs. Comprueba sus requisitos de frecuencia de muestreo, canales y compensación de latencia. No subas material a servicios externos por tu cuenta.
2. Conserva el stem completo como fuente de trabajo. Compara voz aislada, residual y mezcla para identificar filtración de kick, hi-hats, sintetizadores, consonantes comidas o textura acuosa. Si la extracción es mala, prueba otra configuración disponible, automatiza el nivel del residuo o solicita el stem si es indispensable. Declara la limitación. Un recorte de la mezcla sigue siendo un recorte mixto.
3. Marca cada frase distinta por separado. Escucha la respiración inicial, primera consonante y última reflexión. Conserva margen corto cuando sea necesario. No cortes una palabra en el umbral de ruido ni uses puertas agresivas. Para repeticiones idénticas reutiliza el asset con instancias distintas. Variaciones reales merecen archivos propios.
4. Mide la posición local respecto al origen del stem. Compensa latencia antes de colocar cada clip. Elimina silencios exteriores largos, no alteres la distancia entre frases. Usa de-esser, EQ, fades y ambiente solo si la escucha los justifica.
5. Guarda procedencia, rango de fuente y transformación de cada muestra. Si el audio de origen carece de autorización para publicar, evita distribuirlo. Mantén la práctica y los archivos en local.

## Utilidad de escucha y recorte

Usa Python 3.10+ y FFmpeg. El script busca primero el ejecutable en PATH y luego el de imageio-ffmpeg si está instalado. Los tiempos están en segundos decimales desde el inicio de cada archivo. Los ejemplos son ilustrativos. No apliques sus posiciones a otra pieza.

```text
python scripts/audio.py cortar voz.wav 4.38 5.91 01_Entrada.wav --entrada-ms 2 --salida-ms 8
python scripts/audio.py comparar referencia.mp3 mezcla.wav AB.wav --inicio-ref 64.115 --inicio-mix 14.795 --duracion 4.93
```

Ambos comandos producen WAV estéreo de 24 bits a 48 kHz. Si necesitas preservar otra frecuencia o el formato multicanal, usa una exportación nativa compatible y conserva siempre la fuente. El primer comando recorta un stem ya separado. No aísla voces. En el segundo, escucha A y luego B con una pausa de medio segundo. Aplica una ganancia constante por archivo, sin alterar los másteres. Para añadir la versión previa, usa el ejemplo siguiente. El orden es referencia, anterior y candidata. El objetivo se calcula en común con margen de pico. El script usa EBU R128 mediante FFmpeg y margen de pico real. Para golpes muy breves usa una frase contextual más larga. Compara también sin normalizar al evaluar dinámica o nivel de exportación. Un corte a 48 kHz en WAV de 24 bits no restaura información perdida del MP3.

```text
python scripts/audio.py comparar original.mp3 nueva.wav ABC.wav --anterior previa.wav --inicio-ref 76.89 --inicio-anterior 33.894 --inicio-mix 33.894 --duracion 5.1
python scripts/audio.py comparar original.mp3 nueva.wav mono.wav --inicio-ref 66.02 --inicio-mix 23.024 --duracion 2.4 --mono
```

Si omites `--inicio-anterior`, se emplea `--inicio-mix`. La consola indica las entradas de cada versión. El modo `--mono` suma (L + R) / 2 antes de medir y duplica el resultado en ambos canales. Este control facilita comparar timbres en mono. Para comprobar la pérdida de nivel al plegar usa también la misma ganancia del estéreo en el DAW. Verifica los tiempos a oído. El script no alinea automáticamente ni identifica voces.
