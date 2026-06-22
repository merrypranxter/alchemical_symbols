#version 300 es
// stage.vert — full-screen quad pass-through
// The alchemical atmosphere is computed entirely in the fragment shader.
// Position is NDC [-1,1]; UV is derived as (pos*0.5+0.5).
in vec2 a_pos;
out vec2 vUv;
void main() {
    vUv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
}
