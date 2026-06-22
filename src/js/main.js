// main.js — Alchemical stage WebGL2 renderer
import { STAGES, lerpStage } from './stages.js';
import { METALS, metalTint, drawMetalSymbol } from './metals.js';
import { Ouroboros } from './ouroboros.js';

const canvas = document.getElementById('gl');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const gl = canvas.getContext('webgl2');
if (!gl) { document.body.innerHTML = '<p style="color:white;padding:40px">WebGL2 required</p>'; }
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

// ---- State ----
let stageIndex = 0;       // current stage 0-3
let stageT = 0;           // transition 0→1
let transitioning = false;
let targetStage = 0;
let autoPlay = false;
let autoTimer = 0;
let showOuroboros = true;
let showMetals = false;
let showEmblem = false;
let showPeacock = false;
let activeMetal = null;
let frameCount = 0;
let lastTime = 0;

const STAGE_DURATION = 8.0; // seconds per stage in auto-play

// ---- Shader sources ----
const STAGE_VS = `#version 300 es
in vec2 a_pos;
out vec2 vUv;
void main() { vUv = a_pos*0.5+0.5; gl_Position = vec4(a_pos,0,1); }`;

const STAGE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float u_time;
uniform vec3  u_color;
uniform vec3  u_accent;
uniform vec3  u_fog;
uniform float u_noise_scale;
uniform float u_noise_speed;
uniform float u_noise_amp;
uniform float u_vignette;
uniform float u_peacock;
uniform float u_aspect;
uniform vec3  u_metal_tint;
uniform float u_metal_active;
out vec4 fragColor;

// Hash + Value noise
vec2 hash2(vec2 p) {
  p = vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
  return -1.0+2.0*fract(sin(p)*43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(dot(hash2(i+vec2(0,0)),f-vec2(0,0)),
                 dot(hash2(i+vec2(1,0)),f-vec2(1,0)),u.x),
             mix(dot(hash2(i+vec2(0,1)),f-vec2(0,1)),
                 dot(hash2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p) {
  float v=0.0,a=0.5;
  for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.1+vec2(1.7,9.2);a*=0.5;}
  return v;
}

// Peacock tail: iridescent HSV-style color shift
vec3 peacock(vec2 uv, float t) {
  float h = fbm(uv*3.0 + t*0.3) * 6.28318;
  return 0.5+0.5*vec3(cos(h),cos(h+2.094),cos(h+4.188));
}

void main() {
  vec2 uv = vUv;
  vec2 centered = (uv - 0.5) * vec2(u_aspect, 1.0);

  // Atmospheric noise
  vec2 np = centered * u_noise_scale + u_time * u_noise_speed * vec2(0.3, 0.7);
  float n = fbm(np) * u_noise_amp;
  float n2 = fbm(np * 1.7 - u_time * 0.1) * u_noise_amp * 0.5;

  // Base surface color
  vec3 col = mix(u_color, u_accent, clamp(n + n2, 0.0, 1.0));

  // Fog blend at edges
  float fogMix = smoothstep(0.3, 0.9, length(centered)*0.7);
  col = mix(col, u_fog, fogMix * 0.5);

  // Peacock tail iridescence
  if (u_peacock > 0.01) {
    vec3 pc = peacock(uv, u_time);
    col = mix(col, pc, u_peacock);
  }

  // Metal tint overlay
  if (u_metal_active > 0.01) {
    float metalGlow = fbm(centered*2.0 + u_time*0.15) * 0.5 + 0.5;
    col = mix(col, col * u_metal_tint * 2.0, u_metal_active * metalGlow * 0.4);
  }

  // Vignette
  float d = length(uv - 0.5);
  col *= 1.0 - pow(d * 1.8, 2.5) * u_vignette;

  // Subtle grain
  float grain = (fract(sin(dot(uv*1000.0,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.04;
  col += grain;

  fragColor = vec4(max(col, vec3(0)), 1.0);
}`;

// Ouroboros shaders
const OURO_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_position;
layout(location=1) in vec2 a_uv;
uniform float u_aspect;
uniform float u_ouroboros_time;
out vec2 vUv;
out float vRing;  // u param along ring
void main() {
  vUv = a_uv;
  vRing = a_uv.x;
  // Gentle pulsing
  float pulse = 1.0 + sin(u_ouroboros_time * 0.8) * 0.015;
  vec3 p = a_position * pulse;
  p.x /= u_aspect;
  gl_Position = vec4(p, 1.0);
}`;

const OURO_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vRing;
uniform vec3  u_color;
uniform vec3  u_accent;
uniform float u_ouroboros_time;
uniform float u_tube_radius;
out vec4 fragColor;

void main() {
  // Scale pattern along serpent body
  float scaleFreq = 60.0;
  float scalePhase = vRing * scaleFreq - u_ouroboros_time * 2.0;
  float scales = 0.5 + 0.5 * sin(scalePhase);
  float crossScale = 0.5 + 0.5 * sin(vUv.y * 12.0 + vRing * 20.0);
  float scalePattern = scales * crossScale;

  // Color: interpolate accent (bright) to color (dark) by position along body
  float bodyT = vRing;
  // Head region: brighter
  float headGlow = smoothstep(0.98, 1.0, bodyT) + smoothstep(0.02, 0.0, bodyT);
  vec3 col = mix(u_color * 1.4, u_accent, clamp(scalePattern * 0.6 + bodyT * 0.4, 0.0, 1.0));
  col += headGlow * u_accent * 0.8;

  // Radial tube shading: brighter at center of tube face
  float tubeShade = 0.5 + 0.5 * cos(vUv.y * 6.28318);
  col *= 0.6 + tubeShade * 0.6;

  // Alpha: fade out at tail (u→1) and very tip of head (u→0)
  float alpha = 1.0;
  if (vRing > 0.92) alpha = (1.0 - vRing) / 0.08;
  if (vRing < 0.03) alpha = vRing / 0.03;
  alpha = clamp(alpha, 0.0, 1.0);

  fragColor = vec4(col, alpha * 0.92);
}`;

// Emblem shader (full-screen SDF symbol overlay)
const EMBLEM_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float u_time;
uniform vec3  u_accent;
uniform float u_aspect;
uniform int   u_emblem_type; // 0=caduceus 1=triangle 2=hexagram 3=cross
out vec4 fragColor;

float sdCircle(vec2 p, float r) { return length(p)-r; }
float sdBox(vec2 p, vec2 b) { vec2 d=abs(p)-b; return length(max(d,0.0))+min(max(d.x,d.y),0.0); }
float sdLine(vec2 p, vec2 a, vec2 b) {
  vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);
  return length(pa-ba*h);
}

float emblem(vec2 p) {
  float d = 1e5;
  if (u_emblem_type == 0) {
    // Alchemical triangle (fire: upward)
    float side = 0.38;
    d = min(d, sdLine(p, vec2(-side,-side*0.577), vec2(side,-side*0.577)));
    d = min(d, sdLine(p, vec2(-side,-side*0.577), vec2(0.0, side*1.155)));
    d = min(d, sdLine(p, vec2(side,-side*0.577),  vec2(0.0, side*1.155)));
  } else if (u_emblem_type == 1) {
    // Triangle + horizontal bar (earth)
    float side = 0.38;
    d = min(d, sdLine(p, vec2(-side, side*0.577), vec2(side, side*0.577)));
    d = min(d, sdLine(p, vec2(-side, side*0.577), vec2(0.0, -side*1.155)));
    d = min(d, sdLine(p, vec2(side,  side*0.577), vec2(0.0, -side*1.155)));
    d = min(d, sdLine(p, vec2(-side*0.5, 0.0), vec2(side*0.5, 0.0)));
  } else if (u_emblem_type == 2) {
    // Hexagram (Star of David / seal of Solomon)
    for (int i=0;i<6;i++) {
      float a = float(i)*1.0472; // pi/3
      vec2 pa = vec2(cos(a),sin(a))*0.35;
      vec2 pb = vec2(cos(a+2.094),sin(a+2.094))*0.35;
      vec2 pc = vec2(cos(a+4.188),sin(a+4.188))*0.35;
      d = min(d, sdLine(p, pa, pb));
    }
  } else {
    // Equal-arm cross (lapis / philosopher's stone)
    float w = 0.04, arm = 0.4;
    d = min(d, sdBox(p, vec2(arm, w)));
    d = min(d, sdBox(p, vec2(w, arm)));
    d = min(d, sdCircle(p, 0.42));
  }
  return d;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(u_aspect, 1.0);
  // Gentle rotation
  float rot = u_time * 0.04;
  float c = cos(rot), s = sin(rot);
  p = vec2(c*p.x-s*p.y, s*p.x+c*p.y);

  float d = emblem(p);
  float line_w = 0.008;
  float alpha = 1.0 - smoothstep(0.0, line_w, abs(d));
  // Subtle glow
  float glow = exp(-abs(d)*40.0) * 0.3;
  vec3 col = u_accent;
  fragColor = vec4(col, (alpha + glow) * 0.7);
}
`;

// ---- Shader compile utils ----
function compile(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  return s;
}
function link(vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
  return p;
}
function u(prog, name) { return gl.getUniformLocation(prog, name); }

const stageProg  = link(STAGE_VS, STAGE_FS);
const ouroProg   = link(OURO_VS, OURO_FS);
const emblemProg = link(STAGE_VS, EMBLEM_FS);

// Full-screen quad
const quadVAO = gl.createVertexArray();
gl.bindVertexArray(quadVAO);
const qbuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, qbuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindVertexArray(null);

const ouro = new Ouroboros(gl);

// ---- UI ----
document.querySelectorAll('.pill').forEach(btn => {
  btn.addEventListener('click', () => {
    const s = parseInt(btn.dataset.stage);
    if (s === 4) { autoPlay = !autoPlay; btn.classList.toggle('active'); return; }
    goToStage(s);
    document.querySelectorAll('.pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

document.querySelectorAll('.metal-sym').forEach(el => {
  el.addEventListener('click', () => {
    const key = el.dataset.metal;
    if (activeMetal === key) {
      activeMetal = null;
      document.querySelectorAll('.metal-sym').forEach(e => e.classList.remove('active'));
      document.getElementById('symbol-overlay').classList.remove('visible');
    } else {
      activeMetal = key;
      document.querySelectorAll('.metal-sym').forEach(e => e.classList.remove('active'));
      el.classList.add('active');
      const svg = document.querySelector('#symbol-overlay svg');
      drawMetalSymbol(svg, key);
      document.getElementById('symbol-overlay').classList.add('visible');
    }
  });
});

function goToStage(idx) {
  if (idx === stageIndex && !transitioning) return;
  targetStage = idx;
  transitioning = true;
  stageT = 0;
}

function updateStageUI() {
  const s = STAGES[stageIndex];
  document.getElementById('stage-name').textContent = s.name;
  document.getElementById('stage-desc').textContent = s.desc;
}
updateStageUI();

// Keyboard
window.addEventListener('keydown', e => {
  switch(e.key) {
    case ' ': goToStage((stageIndex+1)%4); break;
    case 'a': case 'A': autoPlay = !autoPlay; break;
    case 'o': case 'O': ouro.visible = !ouro.visible; break;
    case 'm': case 'M': showMetals = !showMetals; break;
    case 'e': case 'E': showEmblem = !showEmblem; break;
    case 'p': case 'P': showPeacock = !showPeacock; break;
  }
});

// ---- Render loop ----
function render(now) {
  requestAnimationFrame(render);
  const dt = Math.min((now - lastTime) * 0.001, 0.05);
  lastTime = now;
  const t = now * 0.001;

  // Auto-play
  if (autoPlay) {
    autoTimer += dt;
    if (autoTimer > STAGE_DURATION) {
      autoTimer = 0;
      goToStage((stageIndex+1)%4);
    }
  }

  // Stage transition
  if (transitioning) {
    stageT += dt * 0.6;  // transition speed
    if (stageT >= 1.0) {
      stageT = 0;
      stageIndex = targetStage;
      transitioning = false;
      updateStageUI();
    }
  }

  // Interpolated stage params
  const fromS = STAGES[stageIndex];
  const toS   = STAGES[transitioning ? targetStage : stageIndex];
  const sp    = lerpStage(fromS, toS, transitioning ? stageT : 0);
  const aspect = canvas.width / canvas.height;

  const W = canvas.width, H = canvas.height;
  gl.viewport(0, 0, W, H);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // --- Background stage atmosphere ---
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(stageProg);
  gl.bindVertexArray(quadVAO);
  gl.uniform1f(u(stageProg,'u_time'), t);
  gl.uniform3fv(u(stageProg,'u_color'),  sp.color);
  gl.uniform3fv(u(stageProg,'u_accent'), sp.accent);
  gl.uniform3fv(u(stageProg,'u_fog'),    sp.fog);
  gl.uniform1f(u(stageProg,'u_noise_scale'), sp.noise_scale);
  gl.uniform1f(u(stageProg,'u_noise_speed'), sp.noise_speed);
  gl.uniform1f(u(stageProg,'u_noise_amp'),   sp.noise_amp);
  gl.uniform1f(u(stageProg,'u_vignette'),    sp.vignette);
  gl.uniform1f(u(stageProg,'u_peacock'), showPeacock ? 0.7 : 0.0);
  gl.uniform1f(u(stageProg,'u_aspect'),  aspect);
  gl.uniform3fv(u(stageProg,'u_metal_tint'), activeMetal ? metalTint(activeMetal) : [0.5,0.5,0.5]);
  gl.uniform1f(u(stageProg,'u_metal_active'), activeMetal ? 1.0 : 0.0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  // --- Emblem overlay ---
  if (showEmblem) {
    gl.enable(gl.BLEND);
    gl.useProgram(emblemProg);
    gl.bindVertexArray(quadVAO);
    gl.uniform1f(u(emblemProg,'u_time'),   t);
    gl.uniform3fv(u(emblemProg,'u_accent'), sp.accent);
    gl.uniform1f(u(emblemProg,'u_aspect'),  aspect);
    gl.uniform1i(u(emblemProg,'u_emblem_type'), stageIndex);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // --- Ouroboros ---
  if (ouro.visible) {
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.useProgram(ouroProg);
    gl.uniform1f(u(ouroProg,'u_aspect'), aspect);
    gl.uniform3fv(u(ouroProg,'u_color'),  sp.color);
    gl.uniform3fv(u(ouroProg,'u_accent'), sp.accent);
    ouro.draw(ouroProg, t);
  }

  frameCount++;
}

requestAnimationFrame(render);

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});
