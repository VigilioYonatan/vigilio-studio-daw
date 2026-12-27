# Vigilio Studio v261

## Uso

- En la biblioteca, un clic o la barra espaciadora sobre una fila muestra el inspector. Doble clic, Intro, arrastre o el botón + insertan el efecto. El panel de inserción rápida de la cadena sigue funcionando con un clic.
- V-Amp usa la misma inserción en Plugins y Devices. En Devices hay 30 entradas para 31 tipos. El selector de V-Transient elige Classic o Pro sin convertir instancias existentes.
- En la cadena de dispositivos, «Medir FX» muestra coincidencias de ajustes entre insertos adyacentes activos. Excluye parámetros con automatizaciones, destinos de modulación y objetivos de macros de rack detectados. Es una observación al abrir el panel. Puede haber dos compresores iguales en serie por decisión del productor.
- Las pistas nuevas usan Clean en instalaciones sin preferencias. Los insertos de audio iniciales quedan en bypass y los envíos A y B en cero. Se conservan las posiciones de los dispositivos. Production usa los ajustes de fábrica. Personal recupera los ajustes guardados. Las plantillas musicales y los proyectos guardados conservan su cadena.
- Una cadena personal y otra de fábrica pueden llamarse igual. El selector, la biblioteca y la paleta indican el origen. Para probarlo, guarda una con el nombre `Clean Lead / Vocal`, elige «Mi cadena» y después «Fábrica». Deshacer recupera la cadena anterior.

## Compatibilidad

| ID de proyecto | Nombre anterior | Nombre visible |
| --- | --- | --- |
| comp | Glue Comp | V-Compressor |
| gluebus | Glue Compressor Pro | V-Glue Bus |
| mb | Multiband 3B | V-Multiband Drive |
| multidyn | Multiband Dynamics | V-Multiband Dynamics |
| deesser | De-Esser / Dyn EQ | V-De-Esser |
| trans | Transient Shaper · Classic | V-Transient · Classic |
| transient | Transient Shaper Pro | V-Transient · Pro |

Los nombres anteriores se pueden buscar. Los presets del banco con títulos repetidos dentro de una familia añaden el género a su nombre visible. El ID sigue siendo la clave de carga.

La biblioteca personal mantiene el mapa de la v260 en `vd_fx_chains`. La aplicación distingue los orígenes al leer, sin reescribir el almacenamiento al arrancar. La API existente `applyFxChainPreset(nombre)` mantiene la prioridad histórica de fábrica. Para elegir el origen usa `applyFxChainById('user:Clean Lead / Vocal')` o `applyFxChainById('factory:Clean Lead / Vocal')`. Una cadena guardada en v261 conserva la versión DSP de cada dispositivo. Una cadena antigua que nunca guardó esa versión sigue usando el comportamiento de carga anterior.

## Verificación

En Node con Acorn 8, Playwright y Chromium instalados, desde la raíz del repositorio:

```powershell
node tools/check-device-keys.cjs
node tools/test-consolidation.cjs
node tools/test-native-bank.cjs
node tools/test-device-surfaces.cjs
node tools/test-transport-load.cjs
node tools/test-audio-upgrade.cjs
node tools/test-studio-workspace.cjs
node tools/test-studio-controls.cjs
node tools/test-responsive.cjs
node tools/test-offline-runtime.cjs
node tools/test-musical-skill.cjs
node tools/test-release-assets.cjs
```

- Para comparar con v260, apunta `VD_COMPARE_INDEX` y `VD_BASELINE_HTML` al index.html de una copia completa de `1b4be44`. La comparación del banco utiliza también los módulos JS de la copia. El validador de claves recorre objetos literales y omite claves calculadas dinámicamente.
- Para la regresión de proyectos, usa `MASTER_LEGACY` con la ruta de un paquete local, `VD_BASE_COMMIT=1b4be44`, `VD_LEGACY_SEED=261` y `VD_LEGACY_BARS=8` al ejecutar `node tools/test-master-legacy.cjs`.
- Para repetir la prueba corta de carga usa `VD_LARGE=1`, `VD_ACTIVE=128`, `VD_PROFILE=heavy`, `VD_SECONDS=10` y `VD_MAX_CUT_MS=0` con `node tools/test-large-session.cjs`. Mide pistas preparadas en Chromium. La prueba no caracteriza la síntesis simultánea de 128 pistas en vivo ni la estabilidad durante sesiones largas.
