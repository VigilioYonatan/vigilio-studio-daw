# Vigilio Studio v309 · Reproducción con instrumentos acústicos

## Para escuchar un arreglo exigente

1. Detén el transporte y abre **UI / RAM → Rendimiento de la sesión**.
2. Selecciona **Heavy**, pulsa **Aplicar y reiniciar audio** y comprueba el perfil activo. La prueba local usó una latencia base de 80 ms. La salida real depende del equipo.
3. En **Carga de instrumentos**, comprueba los nombres y los MiB estimados. Pulsa **Smart Freeze** para preparar juntas las pistas propuestas. El contador muestra la pista en curso. Puedes cancelar durante la preparación.
4. Vuelve a reproducir. Para editar notas, descongela una pista en su menú contextual. Un solo **Deshacer** revierte el lote entero si es tu última edición.
5. Si persisten los cortes, **Escuchar mezcla preparada** permite escuchar una mezcla calculada previamente. Para grabar vuelve al perfil de baja latencia antes de conectar la entrada.

## Límites y seguridad

- El lote solo aparece si hay al menos dos pistas audibles de V-Orchestral Strings con arco avanzado, al menos 16 notas y un promedio máximo por clip de al menos dos ataques por segundo. La selección considera hasta tres pistas, en orden de densidad. Es una estimación MIDI, no una medición de CPU por instrumento.
- Se excluyen pistas armadas o congeladas, capas de rack, clips solapados o desordenados y lecturas parciales. Se requiere suspensión de render offline. El botón individual sigue disponible para los casos compatibles.
- Cada pista debe caber en 180 segundos, incluidos dos segundos de cola. El límite de 128 MiB del lote se aplica al PCM estéreo de 48 kHz y 32 bits flotantes que se incorpora al proyecto. El render temporal, los picos de onda, la reproducción y el historial necesitan memoria adicional.
- El lote conserva notas, tempo, duración del arreglo y mezcla. Prepara el instrumento antes del mezclador. Los efectos de pista, envíos y buses continúan en vivo. La reproducción utiliza la copia mientras coinciden la firma y la semilla del proyecto. Los cambios de proyecto, ediciones y conflictos de transporte durante la preparación descartan el lote antes de registrarlo.
- El seguimiento de voces utiliza el reloj de audio. La salida de las notas programadas de piano, guitarra, metales y maderas se desconecta tras su final declarado más 100 ms de margen. Las notas sostenidas con el teclado conservan su control de liberación. Las cuerdas usan el evento de fin de la fuente de duración completa.
- El indicador distingue retrasos de programación, interrupciones notificadas por el navegador y desfase de reloj. Evalúa ventanas de cinco segundos y la pérdida gradual en intervalos de treinta segundos. No modifica el tempo ni reduce polifonía o sobremuestreo.

## Verificación reproducible

Con Playwright y Chromium disponibles, ejecuta desde la carpeta del DAW los siguientes comandos en PowerShell. Las pruebas usan un perfil temporal sin guardar sobre el proyecto.

```powershell
node tools/test-string-load.cjs
node tools/test-acoustic-release.cjs
node tools/test-studio-222.cjs
node tools/test-playback-stability.cjs
node tools/test-audio-switch.cjs
$env:VD_SECONDS='300'
$env:VD_SMART_FREEZE='0'
node tools/test-project-playback.cjs $proyecto
$env:VD_SMART_FREEZE='1'
node tools/test-project-playback.cjs $proyecto
```

Asigna a `$proyecto` la ruta de un paquete local con pistas compatibles. El ensayo con Smart Freeze comprueba que al menos dos pistas se prepararon y que sus firmas están vigentes. En ambos ensayos se requiere señal estéreo, cero milisegundos de interrupciones reportadas, desviación máxima de reloj de 250 ms y contadores de voces y mezcladores vacíos tras Stop. Si el navegador carece de contador de cortes no se informa un éxito. La comparación PCM individual usa las dos salidas y el final de la nota. El límite relativo es −100 dB para los cinco instrumentos y −95 dB para la prueba por ventanas de cuerdas. Son pruebas de software, sin medición física de la interfaz.

## Mediciones locales durante el desarrollo

Chromium con salida silenciada, 48 kHz, perfil Heavy y 80 ms de latencia base. Se reprodujo en bucle cada copia temporal. La columna de cortes indica tiempo acumulado de interrupciones comunicado por Chromium. El desfase es la mayor diferencia absoluta entre el reloj de audio y el tiempo transcurrido desde Play.

| Proyecto | Pistas | Duración | Preparación | Cortes | Desfase máximo |
| --- | ---: | ---: | ---: | ---: | ---: |
| Flow Natural V4 en vivo | 23 | 300 s | ninguna | 253 ms | 302 ms |
| Flow Natural V4 con Smart Freeze | 23 | 300 s | 13,0 s | 0 ms | 41 ms |
| Flow Natural V3 con Smart Freeze | 22 | 125 s | 13,7 s | 0 ms | 45 ms |

En las dos pasadas preparadas se congelaron Arco alto y Registro medio. Se añadieron unos 90 MiB de PCM por proyecto. En las tres pasadas se detectó señal en ambos canales y los contadores de fuentes, voces, mezcladores y clips de síntesis volvieron a cero tras Stop. Son observaciones de estas ejecuciones. La prueba en vivo superó ambos límites y sigue siendo un caso de carga excesiva. Estas medidas no garantizan cero cortes en otras máquinas ni equivalencia bit a bit.

### Sesión sintética de 128 pistas

Con `tools/test-large-session.cjs`, perfil Heavy, control silencioso de cinco segundos y límite de cero milisegundos de cortes, las tres pruebas quedaron fuera del objetivo. Los controles silenciosos también registraron 10 ms en cada ejecución. No se restó ese resultado a las mediciones ni se pudo aislar la causa del corte.

| Configuración | Escucha | Preparación | Interrupciones | Diferencia final absoluta de reloj |
| --- | ---: | ---: | ---: | ---: |
| 128 sintes preparados, sin insertos | 20 s | 2,96 s | 10 ms | 2 ms |
| 128 sintes preparados, sin insertos | 40 s | 2,99 s | 10 ms | 8 ms |
| Mezcla preparada con 128 sintes distintos, EQ, compresor y saturador | 20 s | 43,73 s | 10 ms | 3 ms |

Los dos primeros ensayos utilizaron 187,5 MiB de PCM y registraron cero eventos tardíos. El último reprodujo un render de mezcla con los efectos incluidos. No se ha certificado una sesión de 128 sintetizadores calculados en vivo durante una hora.
