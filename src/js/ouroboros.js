// ouroboros.js — Procedural serpent geometry + path animation
// The serpent that eats its own tail. Eternal return.

export class Ouroboros {
  constructor(gl) {
    this.gl = gl;
    this.segments = 180;   // path resolution
    this.tubeSegments = 12; // radial segments
    this.radius = 0.62;    // ring radius (NDC)
    this.tube = 0.045;     // tube radius
    this.animOffset = 0;   // tongue/scales phase
    this.visible = true;

    this._buildGeometry();
  }

  _buildGeometry() {
    const gl = this.gl;
    const S = this.segments, T = this.tubeSegments;
    const R = this.radius, r = this.tube;
    const TAU = Math.PI * 2;

    const verts = [];
    const indices = [];

    for (let i = 0; i <= S; i++) {
      const u = i / S;
      const angle = u * TAU;  // angle along the ring

      // Gap: serpent eats tail at u~=0.95-1.0, so taper tube radius
      let tr = r;
      // Head: u in [0, 0.04] — taper to point
      if (u < 0.04) tr = r * (u / 0.04);
      // Tail: u in [0.92, 1.0] — taper
      if (u > 0.92) tr = r * Math.max(0, (1.0 - u) / 0.08);

      const cx = R * Math.cos(angle);
      const cy = R * Math.sin(angle);

      for (let j = 0; j <= T; j++) {
        const v = j / T;
        const ta = v * TAU;
        // Tube profile: tangent space around ring
        const tx = -Math.sin(angle);
        const ty =  Math.cos(angle);
        const nx =  Math.cos(angle);
        const ny =  Math.sin(angle);
        const bz = 1.0; // bitangent = Z

        const px = cx + tr * (Math.cos(ta) * nx);
        const py = cy + tr * (Math.cos(ta) * ny);
        const pz = tr * Math.sin(ta);

        verts.push(px, py, pz, u, v);
      }
    }

    for (let i = 0; i < S; i++) {
      for (let j = 0; j < T; j++) {
        const a = i * (T+1) + j;
        const b = a + 1;
        const c = a + (T+1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

    this.ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
    this.indexCount = indices.length;

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.enableVertexAttribArray(0); // position
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); // uv
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bindVertexArray(null);
  }

  draw(prog, time) {
    if (!this.visible) return;
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_ouroboros_time'), time);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_tube_radius'), this.tube);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
  }

  destroy() {
    const gl = this.gl;
    gl.deleteBuffer(this.vbo);
    gl.deleteBuffer(this.ibo);
    gl.deleteVertexArray(this.vao);
  }
}
