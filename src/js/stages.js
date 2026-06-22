// stages.js — Nigredo / Albedo / Citrinitas / Rubedo definitions

export const STAGES = [
  {
    id: 'nigredo',
    name: 'Nigredo',
    latin: 'nigredo — putrefactio — mortificatio',
    desc: 'blackening — putrefaction — the shadow work',
    // Base color: deep void black with cold blue tinge
    color: [0.02, 0.02, 0.06],
    accent: [0.08, 0.04, 0.18],
    fog: [0.0, 0.0, 0.02],
    noise_scale: 3.2,
    noise_speed: 0.18,
    noise_amp: 0.9,
    vignette: 0.85,
    smoke: true,
    // Alchemical operation: calcination — reduction to ash
    symbol: 'skull',
    element: 'earth',
    planet: 'saturn',
  },
  {
    id: 'albedo',
    name: 'Albedo',
    latin: 'albedo — ablutio — purificatio',
    desc: 'whitening — purification — the soul washed clean',
    color: [0.82, 0.85, 0.92],
    accent: [0.65, 0.78, 1.0],
    fog: [0.6, 0.65, 0.72],
    noise_scale: 2.1,
    noise_speed: 0.12,
    noise_amp: 0.4,
    vignette: 0.35,
    smoke: false,
    symbol: 'moon',
    element: 'water',
    planet: 'moon',
  },
  {
    id: 'citrinitas',
    name: 'Citrinitas',
    latin: 'citrinitas — illuminatio — xanthosis',
    desc: 'yellowing — solar illumination — dawning wisdom',
    color: [0.72, 0.52, 0.04],
    accent: [1.0, 0.88, 0.22],
    fog: [0.45, 0.28, 0.02],
    noise_scale: 2.8,
    noise_speed: 0.22,
    noise_amp: 0.65,
    vignette: 0.5,
    smoke: false,
    symbol: 'sun',
    element: 'fire',
    planet: 'sun',
  },
  {
    id: 'rubedo',
    name: 'Rubedo',
    latin: 'rubedo — multiplicatio — lapis philosophorum',
    desc: 'reddening — integration — the philosopher\'s stone',
    color: [0.62, 0.04, 0.04],
    accent: [1.0, 0.22, 0.08],
    fog: [0.35, 0.02, 0.02],
    noise_scale: 4.0,
    noise_speed: 0.3,
    noise_amp: 0.75,
    vignette: 0.65,
    smoke: true,
    symbol: 'phoenix',
    element: 'fire',
    planet: 'sun',
  },
];

export function lerpStage(a, b, t) {
  const lerp = (x, y, f) => x + (y - x) * f;
  const lerpArr = (x, y, f) => x.map((v, i) => lerp(v, y[i], f));
  return {
    color:       lerpArr(a.color,  b.color,  t),
    accent:      lerpArr(a.accent, b.accent, t),
    fog:         lerpArr(a.fog,    b.fog,    t),
    noise_scale: lerp(a.noise_scale, b.noise_scale, t),
    noise_speed: lerp(a.noise_speed, b.noise_speed, t),
    noise_amp:   lerp(a.noise_amp,   b.noise_amp,   t),
    vignette:    lerp(a.vignette,    b.vignette,     t),
  };
}
