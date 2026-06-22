#version 300 es
// ouroboros.frag — serpent body shading
// Scale pattern + tube shading + head/tail fade.
precision highp float;

in vec2  vUv;
in float vRing;
in float vTube;

uniform vec3  u_color;          // stage base color (dark)
uniform vec3  u_accent;         // stage accent color (bright)
uniform float u_ouroboros_time;
uniform float u_tube_radius;

out vec4 fragColor;

void main() {
    // ---- Scale pattern ----
    // High-freq along body (vRing), low-freq around tube (vTube)
    float bodyFreq  = 55.0;
    float tubeFreq  = 8.0;
    float bodyPhase = vRing * bodyFreq - u_ouroboros_time * 2.2;
    float scaleBody = 0.5 + 0.5 * sin(bodyPhase);
    float scaleTube = 0.5 + 0.5 * sin(vTube * 6.28318 * tubeFreq);
    float scalePattern = pow(scaleBody * scaleTube, 1.4);

    // ---- Color ----
    // Interpolate from dark base to bright accent by scale highlight and position
    vec3 col = mix(u_color * 1.3, u_accent, clamp(scalePattern * 0.55 + vRing * 0.25, 0.0, 1.0));

    // Head glow: vRing near 0 (mouth open, eating tail at ~0.95)
    float headGlow = smoothstep(0.04, 0.0, vRing);
    col += headGlow * u_accent * 1.2;

    // ---- Tube shading (3D roundness) ----
    // vTube goes 0..1 around the tube; 0.5 = facing camera
    float rim = abs(vTube - 0.5) * 2.0;  // 0 at center, 1 at edge
    float tubeShade = 1.0 - pow(rim, 1.6) * 0.55;
    col *= tubeShade;

    // ---- Alpha: fade head and tail ----
    float alpha = 1.0;
    if (vRing < 0.03)  alpha = vRing / 0.03;
    if (vRing > 0.92)  alpha = (1.0 - vRing) / 0.08;
    alpha = clamp(alpha, 0.0, 1.0) * 0.94;

    fragColor = vec4(col, alpha);
}
