<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.png">
    <img src="assets/brand/logo-light.png" width="96" height="70" alt="Vigilio logo">
  </picture>
</p>

<h1 align="center">Vigilio Studio</h1>

<p align="center">A digital audio workstation in your browser. Write MIDI patterns, design sounds, record, arrange, mix, and export in one studio.</p>

<p align="center">
  <strong><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/">Open Vigilio Studio</a></strong>
  · <a href="vigilio-produccion-musical.md">Production Guide (Spanish)</a>
  &middot; <a href="docs/audio-v181.md">Audio v181 (Spanish)</a>
  · <a href="skills/">Audio &amp; Video Skills (Spanish)</a>
  · <a href="#run-locally">Run Locally</a>
  · <a href="#demos">Demos</a>
  · <a href="#native-instruments">Instruments</a>
  · <a href="#make-music-with-ai-agents">AI and MCP</a>
</p>

![Vigilio Studio showing the DnB template in Arrangement with the transport and Piano Roll](media/arrangement.png)

## Vigilio Synth HD

- On OSC A, B or C, open **Forma**. **Motor FM** and **Filo PM** set up the selected oscillator in one undoable step. Play a new note after changing unison. The integer **Ratio** sets modulator cycles per carrier cycle. **Amount** sets depth and **WT POS** adds the second modulator harmonic. These are periodic two-partial modes. Use the separate B→A control for audio-rate cross-modulation.
- Try **Peine** or **Metal** under Spectral Morph. In **Width**, select a tuning and pan distribution. With four or more voices, compare center and edge weighting at the same level. **Matrix** shows the base value and the estimated sum of internal routes for the displayed voice before smoothing.
- **Global → Auto HD** sets Drive and output oversampling to 4× below 88.2 kHz, 2× from 88.2 kHz and 1× from 176.4 kHz. Existing settings stay unchanged. HD tables adapt cycle resolution to the modulation and limit harmonics by pitch and sample rate.
- In the resource panel, opt into **Preparar solo en alta carga** to prepare eligible clips on Play when the estimated overlap reaches 48 oscillator voices. The cache uses the selected memory budget, adds preparation time and repeats the same random take in loops. It does not replace the export or prepare live keyboard notes.
- Web Audio renders the audio graph. Classic analysis, HD cycles and HD unison rotation can use embedded WebAssembly SIMD with a JavaScript fallback. Developers can rebuild it with AssemblyScript 0.28.9 and `node tools/build-synth-vector.cjs`. Verify with `node tools/test-synth-hd.cjs`. To stress automatic preparation, run `tools/test-large-session.cjs` with `VD_LARGE=1`, `VD_DENSE=1` and `VD_SECONDS=10`.

## Vigilio Academy

Open **Tutorial** or press **Alt + U**. Start with **01 · Teoría musical** (156 lessons and 24 workshops) or **02 · Composición** (100 lessons). The Spanish floating guide compares two musical examples, lets you isolate layers and transpose, and checks answers and missing notes. Your progress stays in this browser.

**[Music theory](./theory.html)** — Open **Tutorial → 01 · Teoría musical → Curso · 156** directly in the floating panel. Choose a level and a lesson. **Talleres · 24** keeps the original Piano Roll workshops and their progress. The course includes 40 basic, 40 intermediate, 24 advanced and 40 senior lessons, followed by 12 production techniques. These revisit some topics from the floating guide. Each has synthesized A/B examples, blind listening and a block reconstruction task. Explore both clefs, meter and the circle of fifths. The editor opens with the piano roll lesson. The four end-of-level projects also check the current draft against explicit musical criteria. Drafts, notes and progress stay in this browser, separately from DAW projects. Use MIDI export to move your notes to another device. Open it once from the installed DAW while online for offline access.

For owners of the three original narrated HTML editions, run `python tools/update-theory-files.py <folder>` against a local copy. This backs up changed files beside the folder, adds links and updates three advanced exercises. The original recordings stay local.

**03 · Arreglo** (50 lessons), **03.5 · Diseño** (100) and **04 · Producción** (40) include 380 audio excerpts. Listen to A and B, answer the lesson question, identify a hidden version, then work through a topic-specific listening task. Isolate a section or compare pitch, level, attack, fade, tremolo, echo, filter or saturation changes. The upper waveform shows the source and the lower spectrum follows the processed output. These controls process the example only. The three final tasks are self-assessed. Some examples refer to the original course's software and require equivalent controls or external tools.

**05 · Mixing**, **06 · Mastering** and **07 · Remix** add 50 lessons each, with 300 excerpts across the three courses. Each lesson shows an estimated practice time. Compare A/B at matched RMS, inspect sample peak, crest factor and stereo correlation, and practice EQ, compression, width or rhythmic cuts. Measurements describe the source excerpts, not master output, LUFS or true peak. The guide checks the listening steps and leaves creative decisions to you.

Academy loads when you open Tutorial. Open each module you want while online. For 03 and 03.5, play an example to download just that lesson’s A/B pair. A controlling service worker caches the lessons and pairs you use for offline playback when storage allows. After an app update, reopen the modules you need. The older full packs remain available to previous releases. YouTube is optional and requires a connection. Select a reference in the lesson to load one embedded player at a time, or follow the direct link if embedding is unavailable.

For courses 01 and 02, preview audio uses a lightweight synth outside the project. **Insertar copia** adds the selected MIDI material to a new Synth track in a stopped 4/4 project. It uses your project tempo. The editor checks a specific note change. You evaluate the creative result by ear. Optional YouTube references need a connection.

## What You Can Do

| Area | Tools |
| --- | --- |
| Composition | Arrangement, Session, Piano Roll, automation, and MIDI and audio clip editing |
| Sound design | Vigilio Synth, Drum Rack, V-Sampler, and Andean and Latin instruments |
| Mixing | Buses, sends, effects chains, EQ Eight, Glue Comp, Saturator, and master metering |
| Recording and delivery | Audio recording, reversible Freeze, Bounce, WAV export, and stems |
| Library | Local files and folders, presets, auditioning, and portable `.vdawpack` project bundles |
| AI-assisted production | Command Palette and Agent Studio with an optional personal MCP gateway |

## Demos

The tutorials use the built-in drum and bass template. Click an animated preview to open the full video with audio from the DAW. The recordings have Spanish on-screen captions.

### 1. Edit MIDI in the Piano Roll

Open a clip, transpose the phrase up an octave, and use **Play Clip** to hear the edit in a loop.

<p align="center">
  <a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/01-piano-roll.webm"><img src="media/tutoriales/01-piano-roll.gif" width="840" alt="Transposing a MIDI clip in the Vigilio Studio Piano Roll"></a>
  <br><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/01-piano-roll.webm">Watch Piano Roll with audio</a>
</p>

### 2. Add a Hit in Drum Rack

Audition the pads, open **16 Steps**, enable a hit, and play the arrangement to hear it in context.

<p align="center">
  <a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/02-drum-rack.webm"><img src="media/tutoriales/02-drum-rack.gif" width="840" alt="Drum Rack step sequencer with a hit enabled"></a>
  <br><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/02-drum-rack.webm">Watch Drum Rack with audio</a>
</p>

### 3. Open Up a Reese Bass Filter

Open **Vigilio Synth**, drag **Cutoff**, and play the arrangement to hear how the change shapes the bass.

<p align="center">
  <a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/03-synth-filtro.webm"><img src="media/tutoriales/03-synth-filtro.gif" width="840" alt="Adjusting the filter cutoff on a Reese bass preset in Vigilio Synth"></a>
  <br><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/03-synth-filtro.webm">Watch Vigilio Synth with audio</a>
</p>

### 4. Compare EQ Eight and Export the Master

Open **EQ Eight** from the device chain, toggle bypass during playback, and download the master as a **48 kHz, 24-bit WAV**.

<p align="center">
  <a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/04-eq-y-exportacion.webm"><img src="media/tutoriales/04-eq-y-exportacion.gif" width="840" alt="EQ Eight open during a bypass comparison"></a>
  <br><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/04-eq-y-exportacion.webm">Watch EQ Eight and export with audio</a>
</p>

[Arrangement and Session overview](https://vigilioyonatan.github.io/vigilio-studio-daw/media/arrangement-session.webm) · [Piano Roll, Synth, and Mixer walkthrough](https://vigilioyonatan.github.io/vigilio-studio-daw/media/synth-y-mezcla.webm)

## Dark and Light Themes

From the top bar, open **More tools (⋮) → Themes**. The tutorial shows this as **Más herramientas (⋮) → Temas**. Choose **Light Mode** or **Grafito Studio**. The theme applies immediately, and the header logo and favicon adapt to match.

<p align="center">
  <a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/05-cambiar-tema.webm"><img src="media/tutoriales/05-cambiar-tema.gif" width="840" alt="Changing the DAW theme from the More tools menu"></a>
  <br><a href="https://vigilioyonatan.github.io/vigilio-studio-daw/media/tutoriales/05-cambiar-tema.webm">Watch how to switch themes</a>
</p>

| Grafito Studio | Light Mode |
| :---: | :---: |
| [![Mixer and Piano Roll in Grafito Studio](media/temas/grafito-studio.png)](media/temas/grafito-studio.png) | [![The same Mixer and Piano Roll in Light Mode](media/temas/light-mode.png)](media/temas/light-mode.png) |

## Sound banks

Open **Banco** in a device. Use **Escuchar** to audition a phrase and **A/B** to compare it with the track. Choose **Solo sonido** to keep your arrangement, **Solo demo MIDI** to keep your sound, or **Sonido + demo MIDI** for both.

![V-Andes Winds bank with Andean styles and editable parameters](media/native-bank.png)

- **174 Synth patches** and **339 instrument presets** including guitar, Andean winds and strings, keys, bass, percussion and sampler starters.
- **60 Drum Rack kits** with two grooves each. Switch A/B to hear a rhythmic variation.
- **120 effect presets** across 12 devices. Check the gain in context after loading, as preview levels are adjusted for comparison.
- Add a Huayno, Chicha or Neurofunk ensemble on new tracks routed to a bus at your project tempo.

### Audio alignment and project compatibility

Use **Agent Studio → Diagnóstico → Revisar rutas y fase** to check the active project without changing it. The **PDC** button in Device Chain opens the selected track. The report lists insert and bus delays in samples, filters targeted while off, and stored Drive settings with no Distortion in the Synth FX chain. These are configuration checks. Listen before enabling an effect that was intentionally left out.

| Control | What to listen for |
| --- | --- |
| Synth → Forma → Basic Shapes | Pick Sine, Tri, Saw or Square on a wavetable oscillator. Warp, modulation and FX still shape the result. |
| Synth → Global → Fase → Precisión | Compare a sustained low note with filter Mix at 50%. Re-trigger after changing the mode. |
| Saturator and Multiband → PDC, Live=WAV | Align the parallel signal paths and match oversampling between playback and WAV. Higher oversampling costs more CPU. |
| EQ Eight → Auto-G → 256 pt | Estimates average filter power on a logarithmic grid. Verify the gain by ear on the actual mix. |
| Glue Comp → Clean | New inserts start at 0 dB makeup. Classic retains its built-in gain behavior. |
| V-Sampler → Crossfade desde inicio del recorte | Prevent the loop crossfade from borrowing sound before the trim start. |

For an older project, keep the original file, change one setting at a time and export a copy. The read-only production query `audio.audit` accepts an optional `trackId`. Run `node tools/test-audio-precision.cjs` with Playwright to check the new signal paths, sample boundaries, diagnostics and Freeze timing.

### Modular sound design and level editing

- Open **Vigilio Synth → Matrix → Modular** on a fresh patch. Choose **Probar FM paralela**, play a note, then disable the rack and play it again. Up to eight slots can branch from the original voice (IN), an oscillator, a filter output or an earlier slot. The last slot feeds the amplitude envelope. Direct sends stay independent. Re-trigger the note to hear structural changes.
- Choose **Global → Matrix → Audio · voz** for native per-voice LFO and envelope signals on supported continuous parameters. Waveform changes, shared effects and externally automated routes retain their own scheduling. Use Adaptive for lower overhead on dense arrangements.
- On a track with **V-Rider**, play a continuous section in Arrangement, stop and choose **Historial → automatización**. This writes up to eight seconds of recent gain readings and a blend lane. At 100% **Lectura**, the curve replaces the automatic correction. Undo restores both lanes together.
- **V-Tape** approximates magnetic memory and playback head losses. Compare with Mix at zero, then increase Mix and match output levels. The existing Tape Knee transfer curve remains available independently.

## Native Instruments

**Natural** is enabled on new V-Woodwinds and V-Brass tracks. It shapes the attack, sustained breath and legato without moving MIDI events. Variation follows the note position so repeated exports are reproducible. Tracks saved before v186 open with Natural off. Switch it on next to **Probar** to hear it on the next note.

**V-Guitar Pro** is separate from V-Chicha Guitar. Choose **Pistas → + V-Guitar Pro → Ampliar**. The 24 physical profiles cover electric, steel-string and nylon instruments. The twelve-string model uses six paired courses. The native bank offers 72 starting patches.

- **Guitarra / Técnica** — Play the fretboard or MIDI keyboard. Set tuning, capo, pick point, pickup, damping and string response. Capo affects playable positions, keeping MIDI pitches intact. The 24 gestures are synthesized approximations. Pitch wheel has a ±2 semitone range. CC1 controls vibrato, CC11 expression and CC74 tone. Use the Piano Roll's Art, string, source pitch, bend and vibrato fields to override individual notes. The Tab editor suggests positions and lets you assign a string and fret. Verify unusual stretches and chords by hand.
- **Rasgueo** — Select the chord, inversion, pattern and grid. A step can target a subset of strings. For example, 123 plays only the three highest strings. Set an attack velocity or use 0 for the pattern accent. Patterns repeat within the bar. Audition and insert use the same generated notes. Insertion moves forward to avoid occupied clips. The track's MIDI effects, swing and tempo changes can affect arrangement playback.
- **Amp + Cab** — Choose an amp and cabinet independently. Direct Input bypasses the amp. Import up to two short mono or stereo WAV impulses (2 s and 4 MB each), then blend them. Restart playback to rebuild the chain after editing. Use the buttons to add existing effects in the device chain, where you can reorder them. V-Amp includes its own amp stage.
- **Galería** — Browse model illustrations by family or use the Instrumento list. The gallery renders one family at a time. Selecting a model keeps the other controls and sample bank unchanged.
- **Guitarra** — The illustrated overview follows the active strings and pickup selection. Play the fretboard below it. Capo updates the open notes and the available frets while preserving the MIDI pitch. Paired strings share one fret in the twelve-string model.
- **Muestras** — The three optional [Tonejs Instruments banks](https://github.com/nbrosowsky/tonejs-instruments/tree/622c2f1c32c8cfce4158ddc3eb26e518ddef37e5) by nbrosowsky load only on request. They provide 17 electric, 37 acoustic and 28 nylon MP3 recordings, one take per sampled pitch. Opening index.html directly requires selecting the matching archive in assets/guitar. Include the [credits](assets/guitar/CREDITS.txt) when redistributing these recordings under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Playback applies onset offsets, tuning and level calibration. A mislabeled nylon D5 was omitted.
- **Own recordings** — Import WAV or FLAC files such as E2_s6_palmMute_v2_rr1.wav. The optional tags specify the string, technique, velocity layer and take. Add _rel for key release. C4 is MIDI 60. Layers are ranked and mapped within each string and technique. Physical synthesis fills missing zones. Hybrid mixes the two engines. Presets save settings locally. Save a project package to include recordings and impulse responses.
- **Checks** — Run `node tools/test-guitar-pro.cjs` with Playwright Chromium to exercise the audio engine, panel, optional banks, IRs, MIDI insertion and portable packages.

**V-Piano** is a separate native instrument. Open **Pistas → + V-Piano → Banco** to audition 60 sounds across 12 models. The acoustic models synthesize decaying partials, coupled string beating, strike and release noise. Electric models use FM and a pickup stage with drive, tremolo and chorus. The modeled instruments work without downloading a sample bank. Legacy V-Cumbia Keys patches keep their original engine.

- **Performance** — Play softly and firmly to hear the change in attack. Set the curve to Personalizada and adjust Curva under Espacio. Use CC64 for sustain (1–63 partial damping, 64–127 hold), CC66 for sostenuto and CC67 for soft. Draw them in Piano Roll or record them over MIDI. Pedals are per channel. Repedal catches a releasing note within 75 ms. Open Afinación to adjust individual keys in cents. A4 defaults to 440 Hz.
- **C5 Stereo** — Under **Muestras** on a track without zones, choose **Cargar** to download the optional 10.3 MB bank. For a local copy, use **Abrir ZIP** and select [salamander-c5-v1.zip](assets/piano/salamander-c5-v1.zip). This sets Concert and 100% samples. The 90 stereo MP3 recordings at 48 kHz cover 30 roots and three velocity layers with blending at the boundaries. Save a project package to include the recordings. Loading C5 again on another track reuses the decoded audio. The bank and acoustic model calibration use [Salamander Grand Piano V3 by Alexander Holm](https://sfzinstruments.github.io/pianos/salamander/) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Include the [credits and modifications](assets/piano/CREDITS.txt) when sharing the samples.
- **Custom sounds** — Mis sonidos saves controls locally. Guardar referencia stores the current sound in A. Make changes and switch between A and B to audition them. Export a project package for portability. Muestras accepts WAV and FLAC files such as C4_v1_rr1.wav, C4_v1_rr2.wav, C4_v2_rr1.wav and C4_v1_rr1_rel.wav. The note range is A0–C8 with C4 = MIDI 60. Roots extend to the nearest mapped key. Velocity groups are ranked per root and divide the range evenly. Round robin alternates takes. Missing media falls back to synthesis. Recordings are decoded in memory, so start with a small set.
- **Rendering** — The 32/64/128/256 settings cap voice allocation per track. Actual real-time capacity depends on the machine, audio device and patch. Full offline renders connect voices in windows on the existing audio clock. Run `node tools/test-piano.cjs` with Playwright Chromium for pedal, mapping, audio and project checks.

**V-Orchestral Strings** synthesizes five solo strings, four sections and a full string ensemble. Open **Pistas → + V-Orchestral Strings → Banco** for 30 patches. Play at concert pitch. In Piano Roll use **Art** to override the track gesture on each note. Connect two notes for legato, portamento or a stepped glissando. The harmonic readout identifies matching open strings and partials 2–6. Other pitches use a soft approximation. CC2 or channel pressure controls bow pressure, CC11 expression, CC1 vibrato and CC74 bow position. Stereo spread applies to sections and ensemble. Run `node tools/test-orchestral-strings.cjs` for audio, bank, project, MIDI and panel checks.

**V-Woodwinds** offers eleven synthesized woodwinds at concert pitch. Open **Pistas → + V-Woodwinds → Banco** for 33 Jazz, Cámara and Funk patches. Play the same note on the four saxophones, two flutes, two clarinets or three double reeds to compare their tone. Use **Art** in Piano Roll to override the gesture on individual notes. **Trino** alternates with the note a half step or whole step above. Lower **Gesto** for a faster trill. CC2 and channel pressure control breath, CC11 controls expression, CC1 controls vibrato and CC74 controls brightness. Run `node tools/test-woodwinds.cjs` for the audio, pitch, MIDI, bank, responsive UI and save/load tests.

**V-Brass** adds eleven synthesized brass profiles at concert pitch. Choose **Pistas → + V-Brass → Banco** to try 33 editable Salsa, Bolero and Funk patches. The shaded keys indicate the suggested range. Select a note and use **Art** in Piano Roll for individual gestures. CC2 (breath) and channel pressure control dynamics and brightness, CC11 controls level, CC1 vibrato and CC74 tone. Pitch bend spans two semitones in either direction. The synth uses no external samples.

In a compact panel, switch between **Interpretación**, **Timbre** and **Fraseo**. Hold a note with Sustain and turn **Soplo** to hear both dynamics and brightness change. During arrangement playback a written MIDI control takes over at its first event on the note's channel. If a held note goes silent, check CC2, channel pressure and CC11.

Run `node tools/test-brass.cjs` for the sound bank, offline audio and project round trip. Run `node tools/test-brass-live.cjs` for sustained notes, expression, the transport and narrow layouts. Both use the studio's Playwright Chromium setup.

Open **Banco** in Vigilio Synth to audition 174 factory sounds across ten styles. Compare a candidate against your current patch with the same notes, change the eight macros, and save variations with a repeatable seed. Loading a factory patch can also insert its MIDI phrase and an optional effect. Colour Bass patches offer an editable MIDI guide for the Colour Resonator. Personal banks can be exported as JSON.

Agents can query `synth.bank` with a genre and a small limit, then load one ID with `synth.preset`. See the [production guide](vigilio-produccion-musical.md#banco-de-vigilio-synth) for examples.

Nine built-in instruments you can play and edit from MIDI tracks. Click any screenshot to open it at full size.

<table>
  <tr>
    <td width="50%">
      <a href="media/instrumentos/serum.png"><img src="media/instrumentos/serum.png" alt="Vigilio Synth panel with oscillators and modulation"></a>
      <p align="center"><strong>Vigilio Synth</strong><br>Wavetable, FM, granular, and spectral synthesis for basses, leads, and textures.</p>
    </td>
    <td width="50%">
      <a href="media/instrumentos/drum.png"><img src="media/instrumentos/drum.png" alt="Drum Rack with pads and step sequencer"></a>
      <p align="center"><strong>Drum Rack</strong><br>16 pads with drum synthesis, samples, layers, and a step sequencer.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="media/instrumentos/vguitar.png"><img src="media/instrumentos/vguitar.png" alt="V-Chicha Guitar with pickup and strumming controls"></a>
      <p align="center"><strong>V-Chicha Guitar</strong><br>Clean, chicha, psychedelic, and muted guitar tones, plus Spanish guitar.</p>
    </td>
    <td width="50%">
      <a href="media/instrumentos/vwinds.png"><img src="media/instrumentos/vwinds.png" alt="V-Andes Winds panel with the quena model selected"></a>
      <p align="center"><strong>V-Andes Winds</strong><br>Quena, zampoña, quenacho, antara, and toyo.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="media/instrumentos/vstrings.png"><img src="media/instrumentos/vstrings.png" alt="V-Andes Strings with the charango model selected"></a>
      <p align="center"><strong>V-Andes Strings</strong><br>Five-course charango and Andean harp.</p>
    </td>
    <td width="50%">
      <a href="media/instrumentos/vkeys.png"><img src="media/instrumentos/vkeys.png" alt="V-Cumbia Keys panel and keyboard controls"></a>
      <p align="center"><strong>V-Cumbia Keys</strong><br>Piano, organ, accordion, brass, cumbia villera lead, and strings.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="media/instrumentos/vbass.png"><img src="media/instrumentos/vbass.png" alt="V-Latin Bass with pickup and attack controls"></a>
      <p align="center"><strong>V-Latin Bass</strong><br>Fingerstyle and picked electric bass, plus synth bass.</p>
    </td>
    <td width="50%">
      <a href="media/instrumentos/vperc.png"><img src="media/instrumentos/vperc.png" alt="V-Percussion articulation map"></a>
      <p align="center"><strong>V-Percussion</strong><br>Güiro, timbales, congas, bongos, cowbell, bombo, and chajchas.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="media/instrumentos/vsampler.png"><img src="media/instrumentos/vsampler.png" alt="V-Sampler showing a sample and its note zone"></a>
      <p align="center"><strong>V-Sampler</strong><br>WAV multisampling with note and velocity zones, loops, and round robin.</p>
    </td>
    <td width="50%">
      <a href="media/instrumentos/amp.png"><img src="media/instrumentos/amp.png" alt="V-Amp with the amp, cabinet, and pedal chain"></a>
      <p align="center"><strong>V-Amp &amp; Pedalboard · Effect</strong><br>A guitar amp, cabinet, and pedal chain for shaping guitar tones.</p>
    </td>
  </tr>
</table>

## In-App Help

Hover over a control or reach it with the keyboard to read its purpose in **Info View**. Supported controls show their current and reference values. The **ⓘ** button in a device header opens its guide with a starting point and a listening exercise. Use the topic selector to browse the instruments, effects, and production tools.

### Editing and monitoring shortcuts

| Action | Control |
|---|---|
| Open the main menu | In compact mode, move to the top edge. Use **F10**, **Alt+M**, or **⋮ → Menú principal** on touch screens. |
| Select several track headers | **Ctrl/Cmd + click** toggles individual tracks. **Shift + click** selects a range. Use the **M · S · R** counter for group actions. |
| Audition one track temporarily | Hold **Alt** while pressing its **S** button. Release to restore the previous monitoring state. |
| Clear track solos | Click **S ×** or press **Alt+Shift+S**. Right-click **S** for Solo Safe or to recall the previous selection. |
| Edit a standard rotary control | Drag vertically, hold **Shift** for fine adjustments, or use **Alt + wheel**. Focus the knob and press **Enter** to type a value or **Home** to reset. |
| Automate a supported parameter | Right-click its control. **Shift + right-click** keeps the original menu. The **∿** button opens shape and block tools. |
| Edit a block | Drag the colored strip to move it, **Ctrl/Cmd + drag** to copy, or drag its right edge to stretch. Right-click to link, split or mute. |

**Read** plays the existing curves. **Touch** writes points when you adjust supported controls during Arrangement playback. **Latch** continues writing the last value until you stop, change modes or reach a block boundary. **Off** suspends live automation reading. Offline exports still use the saved curves. Track volume automation covers 0–100%. Clip following is optional and limited to moves and copies within the same track.

## Run Locally

You need a desktop browser and Python 3 to serve the app on localhost. The static app runs without a build step or package installation.

    git clone https://github.com/VigilioYonatan/vigilio-studio-daw.git
    cd vigilio-studio-daw
    python -m http.server 8080 --bind 127.0.0.1

Open [the local studio](http://127.0.0.1:8080/). Load a template, select a clip, and press **Play** to start the audio engine.

## Production tools

Open **Producción** from the menu, a clip editor or Ctrl+K. Select clips in Arrangement before opening Multiclip. Uncheck a layer to keep it visible without applying edits. Use the arrow in a Session slot to choose a follow action. **Resampling / Freeze** is also available from the device chain.

The default installation supports local monophonic melody and drum detection. Polyphonic transcription and 2, 4 or 6 stem separation require the optional local processor. The DAW does not start it or install Python packages automatically.

### Preparing large arrangements

Stop playback, set the cursor or loop and open the resource monitor. Use **Caché de sintes** to choose a temporary stereo PCM budget (64 MiB by default, up to 512 MiB), then **Preparar sintes desde el cursor**. Set 256 MiB for the 128-track test below. This is a limit on stored audio, not total RAM. Playback uses the buffer only for an unchanged, eligible clip with matching boundaries and sample rate. Random variation stays fixed during those repeats. Clear the cache to change its budget. Long releases that cannot fit use live synthesis. Export always renders the original.

Use **Actualizar clips modificados** to refresh changed synth clips. **Preparar antes de Play** optionally does this before Arrangement playback. It can delay startup. Preparation runs up to two offline renders concurrently, reserving space for releases. The monitor shows a shared soft budget for temporary PCM caches (synth budget plus 192 MiB). Editable pool audio, active graph references and total browser memory are outside this limit. Large stereo/mono WAV imports with a standard 16-byte format chunk and a final data chunk (8 MiB or more, PCM 16/24/32 or float 32) decode in blocks and retain editable PCM in memory.

**Preparación por plugin** reports cumulative main-thread creation and note scheduling time by track and device. The browser does not report per-plugin audio CPU. Compatible Arrangement loops reuse their strips, while complex routing, modulation and insert automation retain the separate-pass path.

### Synth tuning and touch

In **Vigilio Synth → Global**, DRIFT sets the maximum slow pitch deviation in cents for each tonal oscillator bank. Start with 1–3 cents on a pad. Unison voices in one bank move together and the dedicated sub stays fixed. Zero disables the extra nodes. VEL CURVE shapes amplitude only, with 100 for linear response, lower values for gentler dynamics and higher values for more contrast. Both controls take effect on new notes. HQ Basic Shapes with exact positions use the harmonic series for unwarped tones.

### Optional audio processor on Windows

1. Install 64-bit Python. Tested with Python 3.14. In the repository folder, run the following in PowerShell.

   ```powershell
   .\tools\start-vigilio-engine.ps1
   ```

2. Leave that terminal open. The first run installs packages into a dedicated environment under `%LOCALAPPDATA%\VigilioStudio\separation`. Demucs downloads the selected model on first use. Allow space for the Python environment, model cache and processing buffers.
3. Open Studio on localhost or the VigilioYonatan GitHub Pages site. Select an audio clip up to 120 seconds long. Choose **Producción → Separar stems** or **Audio a MIDI → Acordes / polifonía**. Allow local network access for this site when requested.
   - **Modelo → Demucs FT** is optional. Two stems use the vocal specialist alone. Four stems use four specialized models, requiring more memory, processing time and an initial download. Six stems use the standard 6s model. Restart the local processor after updating Studio. Compare results on the actual material.
   - Transcription checks weaker octave candidates against the audio and keeps overlapping pitches distinct. Quantizing polyphonic notes merges duplicate starts of the same pitch. Inspect the preview, particularly for very quiet bass notes.
4. Check the result before mixing. The separator estimates sources. The last stem includes the residual to preserve the sum. The original clip is muted. Stems are printed before track processing, so check sends and gain before comparing them. For MIDI, check octaves and false positives in the preview. The resulting instrument track starts muted.
5. Press Ctrl+C in the processor terminal when finished. Saved MIDI and audio remain usable without the processor.

The processor accepts one job at a time on `127.0.0.1:18742`. Audio stays on the machine. Closing the panel discards pending results. Inference already running can take time to finish. For longer tracks work on separate clips and check the joins. Model extraction accuracy varies by source. The browser checks both the channel layout and the expected byte count before inserting any tracks.

Freeze through an insert supports individual audio and instrument tracks in Arrangement. Use resampling for groups, layered instrument racks and tracks with external modulation. Leave enough tail for reverbs. Flatten converts the rendered section after confirmation and keeps the remaining inserts. Save a project copy before converting.

## Architecture and Files

Vigilio uses HTML, CSS, and JavaScript, with Web Audio for the engine and IndexedDB for browser storage. The service worker caches the core app at installation. Academy modules are cached on first use.

The main HTML file is about **3.5 MB uncompressed** and runs without installed packages or an application server. In a Windows Edge measurement of Vigilio v126 with the project idle, the JavaScript heap used **about 4 MiB** and the browser processes had a **combined working set of about 550 MiB**. Playback memory varies with the instruments, effects, and audio assets you load.

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Interface, sequencer, audio engine, and built-in instruments |
| [manifest.webmanifest](manifest.webmanifest) and [sw.js](sw.js) | PWA installation and application caching |
| [assets/brand/](assets/brand/) | Theme-aware logos, favicons, and installation icons |
| [vigilio-produccion-musical.md](vigilio-produccion-musical.md) | Music production guide and operation reference in Spanish |
| [vigilio-personal-mcp.mjs](vigilio-personal-mcp.mjs) | Local gateway for Agent Studio |
| [media/](media/) | Screenshots and videos captured from the studio |

## PWA and Projects

Install Vigilio from the app menu in a compatible browser. After the app finishes caching, you can reopen it offline. GitHub Pages, localhost, and a copy opened from disk each have their own storage. To move a session between them, export a `.vdawpack` from one location and import it in the other.

## Make Music with AI Agents

Give your agent the [music production skill](vigilio-produccion-musical.md) so it can use Vigilio's instruments, parameters, and musical operations. With **Agent Studio** and the local **MCP** gateway, a client such as Codex can inspect your session and propose editable changes, including creating tracks, writing notes, choosing instruments, and adjusting effects. You control permissions and review plans that require confirmation.

1. Open **Skill musical** in the toolbar and copy the guide for your agent.
2. Start the personal gateway with Node.js and pair the browser in **Agent Studio → Connections (Conexiones)**.
3. Use **Client configuration (Configuración del cliente)** to set up your MCP client, grant the permissions you need, and ask for a specific musical change.

> Create an eight-bar drum and bass groove at 174 BPM. Use Drum Rack for the kick, snare, and hats, and Vigilio Synth for a Reese bass. Keep the patterns as MIDI and show me the plan before applying it.

### Recreate audio from a reference

Start with the [Spanish setup guide and example prompt](skills/README.md). The [audio recreation skill](skills/vigilio-recrear-audio/SKILL.md) covers transcription, vocal chops, editable instrument layers, Drum Rack routing, arrangement and loudness-matched comparisons. Keep the whole folder together for its reference guides and two optional Python tools. The files run locally with your agent. Opening the DAW in a browser does not install them.

In the DAW, open **Skill musical → Ver** and choose one of the nine workshop topics. **Copiar ficha** copies only that example and its instructions, leaving your draft intact. After editing the [workshop source](skills/vigilio-recrear-audio/references/taller.md), run `node tools/test-musical-skill.cjs --sync` to refresh the standalone guide and embedded copy. Run `python tools/test-recreation-guide.py` to check reference links and media accounting.

### Record a vertical production video

Use the [Vigilio video editing skill](skills/vigilio-editar-video/SKILL.md) to show how a project sounds and plays. It covers instrument close-ups, synchronized Arrangement scrolling, short Piano Roll inserts, cover artwork, karaoke and export checks. See the [Spanish example prompt](skills/README.md#editar-un-video-vertical) to get started.

### Keep Agent Context Small

Call `query_production` with the read-only `help.lookup` operation to fetch just one guide or parameter.

    {"name":"help.lookup","args":{"id":"vguitar","lang":"en"}}
    {"name":"help.lookup","args":{"family":"synth","id":"F1cut","lang":"en"}}
    {"name":"help.lookup","args":{"query":"piano","lang":"en"}}

Use `search_parameters` with a family, a specific query, and a small page limit when you need more IDs. Reuse the IDs during the session, inspect only the track or device you will edit, and refresh the project revision before applying a batch if the project changed. Re-pair older remembered connections if the gateway has not published `help.lookup` to the client yet.

### Connect the MCP Gateway

On Windows, start the gateway from your local copy.

    .\start-vigilio-mcp.ps1 -Origin 'https://vigilioyonatan.github.io' -CopyBrowserKey

For the local test server, use `http://127.0.0.1:8080` as the origin. On other platforms, run `node vigilio-personal-mcp.mjs` with your own credentials set in the environment.

| Gateway variable | Purpose |
| --- | --- |
| `VIGILIO_ORIGIN` | Exact browser origin, without the project path |
| `VIGILIO_BROWSER_KEY` | Credential for pairing Agent Studio |
| `VIGILIO_AGENT_KEY` | Bearer credential for the MCP client |
| `VIGILIO_PORT` | Local port, defaults to `8787` |
| `VIGILIO_HOSTS` | Hosts accepted by the gateway |

Credentials are configured on your device. Your browser may ask for permission to access the local gateway.

## Verification and Deployment

    node --check sw.js
    node --check vigilio-personal-mcp.mjs
    node tools/test-release-assets.cjs

With Playwright and Chromium installed, run the audio and project round-trip checks. Run the benchmark separately on an idle machine.

    node tools/test-modular-rider.cjs
    node tools/test-synth-precision.cjs
    node tools/test-transport-load.cjs
    node tools/test-large-session.cjs
    node tools/bench-live-synth.cjs 4456a30
    node tools/test-studio-222.cjs
    node tools/test-studio-load.cjs

The studio checks cover factory effects, routing, editing and the 1366 × 768 layout. Set `VD_REALTIME=1` to compare an internal live capture with export, or leave it unset for the two offline paths. Set `VD_RATE` to 44100, 48000 or 96000. The test uses short signals, so report THD and folded-harmonic estimates separately from listening results.

Run the load test alone. It defaults to 128 prepared tracks at 48 kHz with distinct filter and detune settings, three unison oscillators and LFO modulation. It checks active tracks, unison and master signal mid-note. Set `VD_LIVE=1` to disable preparation or `VD_SHARED=1` to allow identical deterministic voices to share work. Do not compare those scenarios as equivalent workloads.

- Set `VD_SECONDS=3600` for cumulative checkpoints at 15, 30 and 60 minutes. Use `VD_TRACKS` for the track count. Record the actual buffer, elapsed time, clock drift, underruns, late events and cache size. Cache usage excludes the rest of the browser heap.
- Set `VD_STRICT=1` to fail on reported underruns, late events, unavailable underrun telemetry or clock drift at any checkpoint beyond the larger of 150 ms, two base buffers and 0.15% of elapsed time. The default mode collects measurements even on overloaded machines.
- Set `VD_AHEAD=1`, `VD_TRACKS=16` and `VD_SECONDS=13` to check rolling preparation and playback of the clip starting at 10 seconds in a non-looping project. Only that test fixes the reported hardware concurrency to four.
- Repeat with the target audio device before making claims about hardware stability. A Chromium test cannot verify the physical output.

The large-session test uses 128 instrument tracks and 8,192 clips. It checks cache invalidation, reports median UI timings and renders a short stereo loop. Set VD_LARGE=1 to also test prepared playback in test-large-session.cjs or to run a separate live 128-chain stress test in bench-live-synth.cjs. Set VD_SECONDS=300 with VD_LARGE=1 for a five-minute loop test. VD_ACTIVE=16 exercises inactive channels. VD_LIVE_SYNTH=1 skips preparation. Use VD_PROFILE=studio or VD_PROFILE=heavy to compare buffer settings. Set VD_FLAT_EQ=1 to verify that neutral mixer EQ banks are deferred. The report separates the initial 400 ms of playback, late events, loop boundary shifts, and the difference between the audio clock and wall time. Clock differences are not interchangeable with reported output interruptions. On a dedicated machine set VD_MAX_CUT_MS for the sustained playback interval and VD_MAX_CLOCK_DELTA_MS for the absolute difference between the clocks. Set VD_BASELINE_HTML to the previous index.html for a seeded stereo export comparison in test-transport-load.cjs. Run tools/test-vigilio-engine.py with the processor environment for model and reconstruction checks. It downloads all tested models on first use.

The optional Git commit selects a baseline HTML file. Each trial uses a real-time AudioContext in headless Chromium, one sustained three-unison voice, modulated filter and compressor per chain. CPU is measured in equivalent cores across browser processes. Windows memory totals include shared pages. A missing underrun counter is reported as null. These short runs do not establish a safe live track count for a hardware audio interface.

To check the browser experience, play a template, switch between Arrangement and Session, and verify that the header logo and favicon follow the studio theme. To test offline use, wait for the service worker to control the site, then reload while offline.

To regenerate the tutorials and gallery, install Playwright, Chromium, and FFmpeg. The [capture script](tools/record-demos.cjs) opens an isolated browser profile, verifies the demo actions, and writes the assets to `media/`.

    npm install --no-save --package-lock=false playwright
    npx playwright install chromium
    node tools/record-demos.cjs

GitHub Pages serves the root of `main`. Keep the version in `sw.js` in sync with the `vigilio-release` tag in `index.html` when publishing an application update.
