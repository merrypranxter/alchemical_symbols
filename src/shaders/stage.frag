#version 300 es
// stage.frag — Alchemical stage atmosphere
// Fractional Brownian motion noise drives color variation within each stage.
// Four palettes driven by u_color / u_accent / u_fog uniforms.
// Peacock tail iridescence: HSV spiral using FBM warp.
// Metal tint: modulate with active planetary metal color.
precision highp float;

in vec2 vUv;
uniform float u_time;
uniform vec3  u_color;        // base stage color
uniform vec3  u_accent;       // highlight / texture color
uniform vec3  u_fog;          // atmospheric fog (edges)
uniform float u_noise_scale;  // FBM spatial frequency
uniform float u_noise_speed;  // FBM animation speed
uniform float u_noise_amp;    // FBM strength
uniform float u_vignette;     // edge darkening 0→1
uniform float u_peacock;      // peacock tail blend 0→1
uniform float u_aspect;       // canvas width/height
uniform vec3  u_metal_tint;   // planetary metal hue
uniform float u_metal_active; // 0|1

out vec4 fragColor;

// --- Noise ---
vec2 hash2(vec2 p) {
    p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3)));
    return -1.0 + 2.0*fract(sin(p)*43758.5453);
}
float valueNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f*f*(3.0-2.0*f);
    return mix(
        mix(dot(hash2(i+vec2(0,0)),f-vec2(0,0)), dot(hash2(i+vec2(1,0)),f-vec2(1,0)), u.x),
        mix(dot(hash2(i+vec2(0,1)),f-vec2(0,1)), dot(hash2(i+vec2(1,1)),f-vec2(1,1)), u.x),
        u.y);
}
float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
        v += a * valueNoise(p);
        p  = p * 2.13 + vec2(1.7, 9.2);
        a *= 0.5;
    }
    return v;
}

// Domain-warped FBM for richer smoke/cloud texture
float warpedFbm(vec2 p, float t) {
    vec2 q = vec2(fbm(p + vec2(0.0, 0.0) + t * 0.12),
                  fbm(p + vec2(5.2, 1.3) - t * 0.09));
    vec2 r = vec2(fbm(p + 4.0*q + vec2(1.7, 9.2) + t * 0.08),
                  fbm(p + 4.0*q + vec2(8.3, 2.8) - t * 0.05));
    return fbm(p + 4.0*r);
}

// Peacock tail — iridescent rainbow from FBM warp angle
vec3 peacockTail(vec2 uv, float t) {
    float h = warpedFbm(uv * 2.5, t) * 6.28318;
    return 0.5 + 0.5 * vec3(cos(h), cos(h + 2.094395), cos(h + 4.188790));
}

void main() {
    vec2 centered = (vUv - 0.5) * vec2(u_aspect, 1.0);

    // Domain-warped noise for atmosphere
    vec2 np = centered * u_noise_scale + u_time * u_noise_speed * vec2(0.31, 0.73);
    float atmos = warpedFbm(np, u_time) * u_noise_amp;
    float atmos2 = fbm(np * 1.6 - u_time * 0.11) * u_noise_amp * 0.45;
    float combined = clamp(atmos + atmos2 * 0.5, 0.0, 1.0);

    // Base color interpolation
    vec3 col = mix(u_color, u_accent, combined);

    // Atmospheric fog blend toward edges
    float edgeDist = length(centered) * 0.65;
    float fogAmt = smoothstep(0.25, 1.0, edgeDist);
    col = mix(col, u_fog, fogAmt * 0.6);

    // Peacock tail iridescence
    if (u_peacock > 0.01) {
        vec3 pc = peacockTail(vUv, u_time);
        col = mix(col, pc * max(col, vec3(0.05)), u_peacock);
    }

    // Planetary metal tint
    if (u_metal_active > 0.01) {
        float metalN = fbm(centered * 2.2 + u_time * 0.18) * 0.5 + 0.5;
        vec3 tinted  = col * u_metal_tint * 2.2;
        col = mix(col, tinted, u_metal_active * metalN * 0.38);
    }

    // Vignette
    float vd  = length(vUv - 0.5);
    col      *= 1.0 - pow(vd * 1.85, 2.8) * u_vignette;

    // Film grain
    float grain = (fract(sin(dot(vUv * 1337.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.035;
    col += grain;

    fragColor = vec4(max(col, vec3(0.0)), 1.0);
}
