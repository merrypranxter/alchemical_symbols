# Math Reference: alchemical_symbols

## Stage Color Progressions

The four stages of the *Magnum Opus* map to distinct color palettes:

| Stage | Base color (RGB) | Accent | Element | Planet |
|-------|-----------------|--------|---------|--------|
| Nigredo | (0.02, 0.02, 0.06) deep void black | (0.08, 0.04, 0.18) cold violet | Earth | Saturn ♄ |
| Albedo | (0.82, 0.85, 0.92) luminous white | (0.65, 0.78, 1.00) cool blue | Water | Moon ☽ |
| Citrinitas | (0.72, 0.52, 0.04) golden amber | (1.00, 0.88, 0.22) solar yellow | Fire | Sun ☉ |
| Rubedo | (0.62, 0.04, 0.04) deep crimson | (1.00, 0.22, 0.08) blood red | Fire | Sun ☉ |

## Atmospheric Noise: Domain-Warped FBM

The atmosphere shader uses **domain-warped Fractional Brownian Motion**:

```
q = vec2(fbm(p), fbm(p + offset))
r = vec2(fbm(p + 4q), fbm(p + 4q + offset2))
result = fbm(p + 4r)
```

This produces the swirling, cloud-like texture characteristic of smoke (Nigredo) and fire (Rubedo). The warp chain creates visual complexity from simple noise by feeding noise output back as coordinate offset.

Parameters per stage:
- `noise_scale`: spatial frequency (Rubedo highest = 4.0, Albedo lowest = 2.1)
- `noise_speed`: animation velocity (Rubedo = 0.30, Albedo = 0.12)
- `noise_amp`: contrast/strength (Nigredo = 0.9 — heavy smoke)

## Ouroboros Geometry

The serpent is a **torus-path tube mesh** built on a circular spine of radius R:

```
center(u) = (R·cos(2πu), R·sin(2πu), 0)

For each ring u, tube cross-section v:
  normal  = (cos(2πu), sin(2πu), 0)      — radial outward
  binormal = (0, 0, 1)                    — up
  p(u,v) = center(u) + r(u)·(cos(2πv)·normal + sin(2πv)·binormal)
```

Tube radius `r(u)` tapers at head (u→0) and tail (u→1) to create the eating gap:
- Head: `r = r_max · (u / 0.04)` for u < 0.04
- Tail: `r = r_max · (1-u) / 0.08` for u > 0.92

## SDF Emblems

Hermetic symbols drawn as **Signed Distance Fields** in the fragment shader:

| Stage | Symbol | Alchemical meaning |
|-------|--------|-------------------|
| Nigredo | △ Upward triangle | Fire / calcination — burning away the impure |
| Albedo | ▽ + bar | Water / dissolution — washing clean |
| Citrinitas | ✡ Hexagram | Conjunction — union of opposites (fire+water) |
| Rubedo | ⊕ Circled cross | Lapis Philosophorum — integration complete |

SDF line primitive: `sdLine(p, a, b) = length(p - a - clamp(dot(p-a, b-a)/dot(b-a, b-a), 0, 1)·(b-a))`

## Peacock's Tail (Cauda Pavonis)

The iridescent *cauda pavonis* effect that appears between Albedo and Citrinitas uses the FBM warp angle as a hue value:

```glsl
float h = warpedFbm(uv * 2.5, t) * TAU;
vec3 col = 0.5 + 0.5 * vec3(cos(h), cos(h + 2π/3), cos(h + 4π/3));
```

This produces a full-spectrum iridescence because the three channels are phase-shifted by 120°, tracing the full RGB color wheel as h varies.

## Planetary Metal Associations

| Planet | Metal | Color | Hex |
|--------|-------|-------|-----|
| ☉ Sun | Gold | Solar yellow | #ffd700 |
| ☽ Moon | Silver | Cool grey-white | #c0c8d0 |
| ♂ Mars | Iron | Blood red | #cc3322 |
| ♀ Venus | Copper | Warm brown | #b87333 |
| ☿ Mercury | Quicksilver | Neutral grey | #aaaaaa |
| ♃ Jupiter | Tin | Blue-grey | #8899aa |
| ♄ Saturn | Lead | Dark grey-blue | #444455 |

## References
- Jung, C.G. (1944). *Psychologie und Alchemie*. Zurich: Rascher.
- Fabricius, J. (1976). *Alchemy: The Medieval Alchemists and their Royal Art*.
- de Rola, S.K. (1973). *Alchemy: The Secret Art*.
- *Splendor Solis* (1582). Attributed to Salomon Trismosin.
- *Tabula Smaragdina* (Emerald Tablet), attr. Hermes Trismegistus.
