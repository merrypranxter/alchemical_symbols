# alchemical_symbols

> *nigredo → albedo → citrinitas → rubedo. the great work as color progression.*

An alchemical stage visualization tracing the classical **Magnum Opus**: four stages of transformation rendered as WebGL2 atmospheric shaders, with an animated Ouroboros, SDF hermetic emblems, and planetary metal symbol overlays.

## Running

Open `index.html` directly in any modern browser. No build step required.

```bash
# Or serve over HTTP for module imports
npx serve .
python3 -m http.server 8080
```

## Controls

| Key | Action |
|-----|--------|
| `Space` | Advance to next stage |
| `A` | Toggle auto-play (cycles all 4 stages) |
| `O` | Toggle Ouroboros animation |
| `M` | Show/hide planetary metal symbols (sidebar) |
| `E` | Toggle hermetic emblem overlay |
| `P` | Peacock's tail iridescence effect |
| Click a stage pill | Jump to that stage |
| Click a planet symbol | Apply metal tint to atmosphere |

## The Four Stages

| Stage | Latin | Color | Operation |
|-------|-------|-------|----------|
| **Nigredo** | *putrefactio* | void black | calcination — burning to ash |
| **Albedo** | *ablutio* | luminous white | dissolution — washing clean |
| **Citrinitas** | *illuminatio* | solar gold | conjunction — sun rising |
| **Rubedo** | *multiplicatio* | blood red | integration — philosopher's stone |

## Project Structure

```
src/
  js/
    main.js       — WebGL2 setup, render loop, stage transitions, UI
    stages.js     — stage definitions (colors, noise params, metadata)
    metals.js     — planetary metal symbols + SVG path generators + tints
    ouroboros.js  — procedural torus-path serpent geometry
  shaders/
    stage.vert    — full-screen quad pass-through
    stage.frag    — domain-warped FBM atmosphere + peacock tail + metal tint
    ouroboros.vert— serpent geometry with breathing pulse + aspect correction
    ouroboros.frag— scale pattern + tube shading + head/tail fade
    emblem.frag   — SDF hermetic symbols (triangle, hexagram, circled cross)
docs/
    math-reference.md  — stage math, noise equations, SDF primitives, references
    visual-targets.md  — aesthetic descriptions per stage
```

## The Ouroboros

The serpent eating its own tail is built as a torus-path tube mesh. The tube radius tapers at the head and tail to create the eating gap. Scale patterns in the fragment shader animate along the body. The head glows bright in the stage accent color.

## Emblems

Each stage maps to a classical alchemical symbol drawn as a **Signed Distance Field** in the fragment shader — no textures, pure math:
- Nigredo → △ upward triangle (fire / calcination)
- Albedo → ▽ + bar (water / dissolution)
- Citrinitas → ✡ hexagram (conjunction / union of opposites)
- Rubedo → ⊕ circled cross (lapis philosophorum)

## Acknowledgments

Classical alchemical tradition, *The Emerald Tablet*, Carl Jung's *Psychologie und Alchemie*, *Splendor Solis* (1582).
