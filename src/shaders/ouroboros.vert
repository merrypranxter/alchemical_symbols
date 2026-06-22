#version 300 es
// ouroboros.vert — torus-path serpent that eats its own tail
// Geometry is built CPU-side in ouroboros.js from a circular path.
// This shader applies a gentle breathing pulse and aspect correction.
precision highp float;

layout(location=0) in vec3 a_position;
layout(location=1) in vec2 a_uv;      // x = ring position 0..1, y = tube cross-section 0..1

uniform float u_aspect;           // canvas width / height
uniform float u_ouroboros_time;   // time for animation

out vec2  vUv;
out float vRing;    // 0..1 position along ring circumference
out float vTube;    // 0..1 position around tube cross-section

void main() {
    vUv  = a_uv;
    vRing = a_uv.x;
    vTube = a_uv.y;

    // Subtle breathing pulse
    float pulse = 1.0 + sin(u_ouroboros_time * 0.75) * 0.018;
    // Slow undulation: shift the ring slightly in Z for depth
    float undulate = sin(a_uv.x * 6.28318 * 3.0 + u_ouroboros_time * 1.2) * 0.012;

    vec3 p = a_position * pulse;
    p.z   += undulate;

    p.x   /= u_aspect;  // aspect-correct to keep circular
    gl_Position = vec4(p, 1.0);
}
