<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.png">
    <img src="assets/brand/logo-light.png" width="96" height="70" alt="Logotipo de Vigilio">
  </picture>
</p>

<h1 align="center">Vigilio Studio</h1>

<p align="center">Estación de producción musical en el navegador. Crea patrones MIDI, diseña sonidos, graba, organiza tus ideas en Arrangement y Session, mezcla y exporta desde el mismo estudio.</p>

<p align="center">
  <strong><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/">Abrir Vigilio Studio</a></strong>
  · <a href="vigilio-produccion-musical.md">Guía musical</a>
  · <a href="#inicio-local">Inicio local</a>
  · <a href="#demostraciones">Demostraciones</a>
</p>

![Vigilio Studio en Arrangement con la plantilla DnB, el transporte y el Piano Roll](media/arrangement.png)

## Qué puedes hacer

| Área | Herramientas |
| --- | --- |
| Composición | Arrangement, Session, Piano Roll, automatización y edición de clips MIDI y audio |
| Diseño de sonido | Vigilio Synth, Drum Rack, V‑Sampler e instrumentos andinos y latinos |
| Mezcla | Buses, envíos, cadenas de efectos, EQ Eight, Glue Comp, Saturator y medidores de master |
| Grabación y entrega | Entrada de audio, Freeze reversible, Bounce, exportación WAV y stems |
| Biblioteca | Archivos y carpetas locales, presets, preescucha y paquetes portables `.vdawpack` |
| Control asistido | Paleta de comandos y Agent Studio con gateway MCP personal opcional |

## Demostraciones

Las capturas muestran la plantilla DnB incluida. Los vídeos documentan la interfaz y el flujo de trabajo.

| Demostración | Qué muestra |
| --- | --- |
| [Arrangement y Session](https://vigilioyonatan.github.io/vigilio-studio-daw/media/arrangement-session.webm) | Reproducción del arreglo y cambio a la cuadrícula de escenas |
| [Piano Roll, Synth y Mixer](https://vigilioyonatan.github.io/vigilio-studio-daw/media/synth-y-mezcla.webm) | Edición de notas, panel del Synth y vista de mezcla |

![Mixer de Vigilio Studio en tema claro con el Piano Roll abierto](media/mixer-claro.png)

## Inicio local

Necesitas un navegador de escritorio y Python 3 para servir la aplicación en localhost. La aplicación estática funciona sin compilar ni instalar dependencias.

    git clone https://github.com/VigilioYonatan/vigilio-studio-daw.git
    cd vigilio-studio-daw
    python -m http.server 8080 --bind 127.0.0.1

Abre [la sesión local](http://127.0.0.1:8080/). Carga una plantilla, selecciona un clip y pulsa **Play** para iniciar el motor de audio.

## Arquitectura y archivos

Vigilio usa HTML, CSS y JavaScript con Web Audio para el motor e IndexedDB para guardar datos en el navegador. El service worker guarda la aplicación y su guía para volver a abrirlas sin conexión tras la primera carga completa.

| Archivo | Qué contiene |
| --- | --- |
| [index.html](index.html) | Interfaz, secuenciador, motor e instrumentos nativos |
| [manifest.webmanifest](manifest.webmanifest) y [sw.js](sw.js) | Instalación PWA y caché de la aplicación |
| [assets/brand/](assets/brand/) | Logos por tema, favicons e iconos de instalación |
| [vigilio-produccion-musical.md](vigilio-produccion-musical.md) | Guía de producción y referencia de operaciones musicales |
| [vigilio-personal-mcp.mjs](vigilio-personal-mcp.mjs) | Gateway de Agent Studio para ejecución local |
| [media/](media/) | Capturas y vídeos de la plantilla integrada |

## PWA y proyectos

Instala Vigilio desde el menú de aplicaciones de un navegador compatible. Una vez preparado el caché, puedes volver a abrir el estudio sin conexión. GitHub Pages, localhost y una copia abierta desde disco tienen almacenamiento independiente. Para llevar una sesión a otra ubicación, expórtala como `.vdawpack` e impórtala allí.

## Agent Studio y MCP

El DAW funciona por sí solo. Si quieres usar Agent Studio con un cliente MCP, inicia el gateway personal con Node.js y autoriza el navegador y las operaciones de la sesión. En Windows, desde la copia local:

    .\start-vigilio-mcp.ps1 -Origin 'https://vigilioyonatan.github.io' -CopyBrowserKey

Para el servidor de prueba reemplaza el origen por `http://127.0.0.1:8080`. Los demás sistemas pueden ejecutar `node vigilio-personal-mcp.mjs` con credenciales propias configuradas en el entorno.

| Variable del gateway | Uso |
| --- | --- |
| `VIGILIO_ORIGIN` | Origen exacto del navegador, sin la ruta del proyecto |
| `VIGILIO_BROWSER_KEY` | Credencial para vincular Agent Studio |
| `VIGILIO_AGENT_KEY` | Credencial Bearer del cliente MCP |
| `VIGILIO_PORT` | Puerto local, `8787` por defecto |
| `VIGILIO_HOSTS` | Hosts que acepta el gateway |

Las credenciales se configuran en el dispositivo. El navegador puede pedir permiso para acceder al gateway local.

## Verificación y publicación

    node --check sw.js
    node --check vigilio-personal-mcp.mjs

Para revisar la aplicación en el navegador, reproduce una plantilla, cambia entre Arrangement y Session, y confirma que el logo y el favicon siguen el tema del estudio. Para verificar la PWA, espera a que el service worker controle el sitio y recarga en modo sin conexión.

GitHub Pages sirve la raíz de `main`. Mantén la versión de `sw.js` sincronizada con la etiqueta `vigilio-release` de `index.html` al publicar una nueva versión de la aplicación.
