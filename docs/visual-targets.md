# Visual Targets: alchemical_symbols

## Aesthetic Regimes

### Nigredo — Blackening
- **Look:** Deep, cold near-black with blue-violet tinges. Slow, heavy smoke. Dense, suffocating.
- **Feel:** The prima materia before transformation. Shadow work. Void.
- **Post FX:** Heavy vignette (0.85). Slow domain-warped smoke texture. Scale pattern on ouroboros barely visible.
- **Emblem:** Upward triangle (fire/calcination) — the burning-away.
- **Wow:** The ouroboros is almost invisible against the black, barely phosphorescent. Presence felt rather than seen.

### Albedo — Whitening
- **Look:** Luminous cold white, washes of pale blue. Light, airy, expansive.
- **Feel:** Soul washed clean. Morning mist. The moon reflecting in still water.
- **Post FX:** Minimal vignette (0.35). Soft, slow noise. High brightness.
- **Emblem:** Downward triangle + bar (water/dissolution) — the washing.
- **Wow:** The ouroboros glows bright silver-white against the pale background.

### Citrinitas — Yellowing
- **Look:** Rich golden amber warming to solar yellow-orange. Atmospheric, luminous.
- **Feel:** Dawn breaking. Solar wisdom arriving. The alchemist's candle flickering.
- **Post FX:** Medium vignette (0.50). Moderate noise. Warm smoke.
- **Emblem:** Hexagram (conjunction — fire meets water, the union).
- **Wow:** Peacock mode here is extraordinary — the warm golden base makes the iridescence deeply saturated.

### Rubedo — Reddening
- **Look:** Deep blood crimson to fierce red-orange. Heavy, primal, powerful.
- **Feel:** Completion. The philosopher's stone. The great work achieved. Volcanic.
- **Post FX:** Heavy vignette (0.65). Fast, turbulent noise. Fire-like.
- **Emblem:** Circled cross / ⊕ — the lapis philosophorum.
- **Wow:** The ouroboros blazes gold against the red — completion, the serpent triumphant.

### Peacock's Tail (Cauda Pavonis)
- Activated by pressing `P` or clicking the peacock key.
- Full-spectrum iridescence erupts across the surface — this historically appears *between* Albedo and Citrinitas.
- Works on all stages but is most striking on Nigredo (rainbow vs void) and Citrinitas (warm + cool contrast).

## Output Checklist
- [x] Stage backgrounds render with domain-warped FBM atmosphere
- [x] Stage transitions interpolate color, noise params, and vignette smoothly
- [x] Ouroboros ring renders as torus-path tube mesh with scale pattern
- [x] Ouroboros head/tail taper correctly, alpha fades at gap
- [x] SDF emblems render for all 4 stages with glow
- [x] Peacock tail iridescence effect working
- [x] Planetary metal symbols shown as SVG in overlay
- [x] Metal tint modulates atmosphere shader
- [x] Keyboard controls: Space, A, O, M, E, P
- [x] Auto-play cycles through all 4 stages
- [x] Smooth interpolation between adjacent stages
