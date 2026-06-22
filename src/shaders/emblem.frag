#version 300 es
// emblem.frag — SDF hermetic emblem overlay
// Each alchemical stage maps to a classical symbol drawn as a signed distance field:
//   0 Nigredo     — upward triangle (fire / calcination)
//   1 Albedo      — downward triangle + bar (water / dissolution)
//   2 Citrinitas  — hexagram (union of opposites / conjunction)
//   3 Rubedo      — circled cross (lapis / philosopher's stone)
// All symbols gently rotate and glow in the stage's accent color.
precision highp float;

in vec2 vUv;
uniform float u_time;
uniform vec3  u_accent;
uniform float u_aspect;
uniform int   u_emblem_type;

out vec4 fragColor;

// ---- SDF primitives ----
float sdLine(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p-a, ba = b-a;
    float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0);
    return length(pa - ba*h);
}
float sdCircle(vec2 p, float r) { return length(p) - r; }
float sdBox(vec2 p, vec2 b) {
    vec2 d = abs(p)-b;
    return length(max(d,0.0)) + min(max(d.x,d.y),0.0);
}

// ---- Emblems ----
float emblemNigredo(vec2 p) {
    // Upward triangle (fire)
    float s = 0.36;
    float h = s * 1.1547;  // equilateral height / 2
    float d = 1e5;
    d = min(d, sdLine(p, vec2(-s, -h*0.5), vec2( s, -h*0.5)));
    d = min(d, sdLine(p, vec2(-s, -h*0.5), vec2( 0,  h*1.0)));
    d = min(d, sdLine(p, vec2( s, -h*0.5), vec2( 0,  h*1.0)));
    return d;
}
float emblemAlbedo(vec2 p) {
    // Downward triangle + horizontal bar (water)
    float s = 0.36, h = s * 1.1547 * 0.5;
    float d = 1e5;
    d = min(d, sdLine(p, vec2(-s,  h), vec2( s,  h)));
    d = min(d, sdLine(p, vec2(-s,  h), vec2( 0, -h*2.0)));
    d = min(d, sdLine(p, vec2( s,  h), vec2( 0, -h*2.0)));
    // Horizontal bar (earth variant)
    d = min(d, sdLine(p, vec2(-s*0.55, 0.0), vec2(s*0.55, 0.0)));
    return d;
}
float emblemCitrinitas(vec2 p) {
    // Hexagram — two interlocked triangles
    float s = 0.34, h = s * 1.1547 * 0.5;
    float d = 1e5;
    // Upward
    d = min(d, sdLine(p, vec2(-s,-h), vec2(s,-h)));
    d = min(d, sdLine(p, vec2(-s,-h), vec2(0, h*2.0)));
    d = min(d, sdLine(p, vec2( s,-h), vec2(0, h*2.0)));
    // Downward (offset)
    d = min(d, sdLine(p, vec2(-s, h), vec2(s, h)));
    d = min(d, sdLine(p, vec2(-s, h), vec2(0,-h*2.0)));
    d = min(d, sdLine(p, vec2( s, h), vec2(0,-h*2.0)));
    return d;
}
float emblemRubedo(vec2 p) {
    // Circled equal-arm cross (philosopher's stone / lapis)
    float w = 0.035, arm = 0.38, r = 0.44;
    float d = 1e5;
    d = min(d, sdBox(p, vec2(arm, w)));
    d = min(d, sdBox(p, vec2(w, arm)));
    d = min(d, abs(sdCircle(p, r)));  // outline of circle only
    return d;
}

void main() {
    vec2 p = (vUv - 0.5) * vec2(u_aspect, 1.0);

    // Gentle rotation
    float rot = u_time * 0.035;
    float c = cos(rot), s = sin(rot);
    p = vec2(c*p.x - s*p.y, s*p.x + c*p.y);

    float d;
    if      (u_emblem_type == 0) d = emblemNigredo(p);
    else if (u_emblem_type == 1) d = emblemAlbedo(p);
    else if (u_emblem_type == 2) d = emblemCitrinitas(p);
    else                          d = emblemRubedo(p);

    // Anti-aliased line
    float lineW = 0.007;
    float alpha = 1.0 - smoothstep(0.0, lineW, abs(d));
    // Wide glow
    float glow  = exp(-abs(d) * 28.0) * 0.25;
    // Pulsing brightness
    float pulse = 0.8 + 0.2 * sin(u_time * 1.1);

    vec3 col = u_accent * pulse;
    fragColor = vec4(col, clamp(alpha + glow, 0.0, 1.0) * 0.75);
}
