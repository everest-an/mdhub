/* MDHUB hero sculpture: procedural chrome ribbon torus (raw WebGL, zero dependencies) */
(function () {
  "use strict";
  const canvas = document.getElementById("chromeCanvas");
  if (!canvas) return;
  const hero = canvas.closest(".hero") || canvas.parentElement;

  let gl = null;
  try {
    gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: "high-performance" }) ||
      canvas.getContext("experimental-webgl", { antialias: true, alpha: true });
  } catch (e) {
    gl = null;
  }
  if (!gl) {
    canvas.classList.add("webgl-failed");
    return;
  }

  // -------------------------------------------------------------------------
  // Math helpers
  // -------------------------------------------------------------------------
  function mat4Identity() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }
  function mat4Perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    const nf = 1 / (near - far);
    const out = new Float32Array(16);
    out[0] = f / aspect; out[5] = f; out[10] = (far + near) * nf; out[11] = -1; out[14] = 2 * far * near * nf;
    return out;
  }
  function mat4RotateX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function mat4RotateY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function mat4RotateZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function mat4Scale(s) { return new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]); }
  function mat4Translate(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }

  // -------------------------------------------------------------------------
  // Geometry: bundle of chrome tubes twisted into a ribbed torus ribbon
  // -------------------------------------------------------------------------
  function buildGeometry() {
    const positions = [];
    const normals = [];
    const indices = [];
    const STRANDS = 34;
    const SEGS = 190;
    const SIDES = 8;
    const R = 1.03;
    const HALF_W = 0.49;
    const HALF_T = 0.185;
    const TWIST = 2;
    const TAU = Math.PI * 2;

    function norm(v) {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      return [v[0] / l, v[1] / l, v[2] / l];
    }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

    for (let j = 0; j < STRANDS; j++) {
      const phi = (j / STRANDS) * TAU + 0.11;
      const tubeR = 0.025 + 0.011 * (0.5 + 0.5 * Math.sin(j * 2.37 + 0.8));
      const phase = 0.35 + (j % 2 ? 0.04 : -0.02);
      function pointAt(u) {
        const cu = Math.cos(u), su = Math.sin(u);
        const cx = R * cu, cy = R * su;
        const nx = cu, ny = su;
        const th = TWIST * u + phase;
        const ct = Math.cos(th), st = Math.sin(th);
        // E1 = radial * cos(th) + binormal * sin(th); E2 = -radial * sin(th) + binormal * cos(th)
        const e1x = nx * ct, e1y = ny * ct, e1z = st;
        const e2x = -nx * st, e2y = -ny * st, e2z = ct;
        const a = HALF_W;
        const b = HALF_T * (1 + 0.1 * Math.sin(j * 1.7 + u * 3));
        return [
          cx + e1x * a * Math.cos(phi) + e2x * b * Math.sin(phi),
          cy + e1y * a * Math.cos(phi) + e2y * b * Math.sin(phi),
          e1z * a * Math.cos(phi) + e2z * b * Math.sin(phi),
        ];
      }
      const base = positions.length / 3;
      const eps = 0.0025;
      for (let i = 0; i <= SEGS; i++) {
        const u = (i / SEGS) * TAU;
        const p = pointAt(u);
        const p0 = pointAt(u - eps);
        const p1 = pointAt(u + eps);
        const T = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
        let ref = [0, 0, 1];
        let U = cross(T, ref);
        if (Math.hypot(U[0], U[1], U[2]) < 0.05) U = cross(T, [0, 1, 0]);
        U = norm(U);
        const V = norm(cross(T, U));
        for (let k = 0; k < SIDES; k++) {
          const al = (k / SIDES) * TAU;
          const ca = Math.cos(al), sa = Math.sin(al);
          const nx = U[0] * ca + V[0] * sa;
          const ny = U[1] * ca + V[1] * sa;
          const nz = U[2] * ca + V[2] * sa;
          positions.push(p[0] + nx * tubeR, p[1] + ny * tubeR, p[2] + nz * tubeR);
          normals.push(nx, ny, nz);
        }
      }
      for (let i = 0; i < SEGS; i++) {
        for (let k = 0; k < SIDES; k++) {
          const a = base + i * SIDES + k;
          const b = base + i * SIDES + ((k + 1) % SIDES);
          const c = base + (i + 1) * SIDES + k;
          const d = base + (i + 1) * SIDES + ((k + 1) % SIDES);
          indices.push(a, c, b, b, c, d);
        }
      }
    }
    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      indices: new Uint16Array(indices),
    };
  }

  // -------------------------------------------------------------------------
  // Shaders
  // -------------------------------------------------------------------------
  const VERT = `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    uniform mat4 uProj;
    uniform mat4 uModel;
    uniform vec3 uCam;
    varying vec3 vN;
    varying vec3 vP;
    void main() {
      vec4 world = uModel * vec4(aPos, 1.0);
      vP = world.xyz;
      vN = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNormal;
      gl_Position = uProj * vec4(vP - uCam, 1.0);
    }
  `;
  const FRAG = `
    precision highp float;
    varying vec3 vN;
    varying vec3 vP;
    uniform vec3 uCam;
    uniform float uTime;

    vec3 env(vec3 d) {
      d = normalize(d);
      float y = d.y;
      // nearly black studio void
      vec3 col = mix(vec3(0.003, 0.003, 0.004), vec3(0.052, 0.054, 0.060), smoothstep(-0.8, 0.9, y));
      col += vec3(0.23, 0.235, 0.25) * pow(1.0 - abs(y), 14.0) * 0.5;
      // white strip lights
      float strips = smoothstep(0.88, 0.997, sin(d.x * 8.0 + d.y * 4.5 + 0.6) * 0.5 + 0.5);
      col += vec3(0.62, 0.65, 0.7) * strips * smoothstep(-0.3, 0.75, y) * 0.62;
      // main key softbox
      vec3 l1 = normalize(vec3(-0.55, 0.68, 0.48));
      float k1 = max(dot(d, l1), 0.0);
      col += vec3(0.95, 0.97, 1.0) * pow(k1, 9.0) * 1.95;
      col += vec3(1.0) * pow(k1, 60.0) * 4.6;
      // secondary softbox
      vec3 l2 = normalize(vec3(0.65, 0.32, 0.62));
      float k2 = max(dot(d, l2), 0.0);
      col += vec3(0.82, 0.87, 0.96) * pow(k2, 24.0) * 1.1;
      col += vec3(1.0) * pow(k2, 100.0) * 2.6;
      // floor bounce
      vec3 l3 = normalize(vec3(0.05, -0.82, 0.55));
      col += vec3(0.32, 0.36, 0.44) * pow(max(dot(d, l3), 0.0), 16.0) * 0.38;
      // selective electric blue reflection panels (grazing directions only)
      vec3 b1 = normalize(vec3(-0.9, -0.25, 0.25));
      col += vec3(0.03, 0.25, 1.0) * pow(max(dot(d, b1), 0.0), 26.0) * 0.95;
      vec3 b2 = normalize(vec3(0.15, 0.95, -0.25));
      col += vec3(0.06, 0.36, 1.0) * pow(max(dot(d, b2), 0.0), 56.0) * 0.8;
      vec3 b3 = normalize(vec3(0.85, 0.1, -0.4));
      col += vec3(0.04, 0.22, 1.0) * pow(max(dot(d, b3), 0.0), 44.0) * 0.7;
      return col;
    }

    void main() {
      vec3 N = normalize(vN);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCam - vP);
      float ndv = clamp(dot(N, V), 0.0, 1.0);
      vec3 R = reflect(-V, N);
      float fres = pow(1.0 - ndv, 5.0);
      // slight chromatic dispersion at grazing angles
      vec3 envCol;
      envCol.r = env(R + vec3(0.010, 0.0, 0.0) * (0.25 + fres)).r;
      envCol.g = env(R).g;
      envCol.b = env(R - vec3(0.013, 0.0, 0.0) * (0.25 + fres)).b;
      vec3 col = envCol * (0.46 + 0.54 * fres) + vec3(0.002);
      // sharp specular accents
      vec3 L1 = normalize(vec3(-0.4, 0.75, 0.6));
      vec3 L2 = normalize(vec3(0.65, 0.35, 0.6));
      col += vec3(1.0) * pow(max(dot(R, L1), 0.0), 110.0) * 3.2;
      col += vec3(0.78, 0.86, 1.0) * pow(max(dot(R, L2), 0.0), 140.0) * 2.4;
      // cool rim
      col += vec3(0.06, 0.28, 1.0) * pow(1.0 - ndv, 4.0) * 0.1;
      // tone map + gamma + contrast
      col = col / (1.0 + col * 0.78);
      col = pow(max(col, 0.0), vec3(0.4545));
      col = mix(col, smoothstep(0.0, 1.0, col), 0.55);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("[chrome] shader error", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { canvas.classList.add("webgl-failed"); return; }
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[chrome] link error", gl.getProgramInfoLog(prog));
    canvas.classList.add("webgl-failed");
    return;
  }
  gl.useProgram(prog);

  const geo = buildGeometry();
  const aPos = gl.getAttribLocation(prog, "aPos");
  const aNormal = gl.getAttribLocation(prog, "aNormal");
  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
  const normBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
  gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aNormal);
  gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);
  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

  const uProj = gl.getUniformLocation(prog, "uProj");
  const uModel = gl.getUniformLocation(prog, "uModel");
  const uCam = gl.getUniformLocation(prog, "uCam");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const CAM = [0, 0, 5.55];

  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let width = 0, height = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 760;
    width = Math.round(w * dpr);
    height = Math.round(h * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  window.addEventListener("resize", resize);
  resize();

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !reduced) requestAnimationFrame(frame);
    }, { threshold: 0.02 }).observe(canvas);
  }

  function draw(now) {
    resize();
    const aspect = width / Math.max(1, height);
    const fit = Math.min(1, Math.max(0.58, aspect / 0.96));
    const t = reduced ? 0 : now * 0.001;
    const yaw = (reduced ? 0 : t * 0.085) + pointer.x * 0.18;
    const pitch = -0.34 + pointer.y * 0.12 + (reduced ? 0 : Math.sin(t * 0.32) * 0.035);
    const roll = -0.34 + (reduced ? 0 : Math.sin(t * 0.21) * 0.03);
    let model = mat4RotateZ(roll);
    model = mat4Multiply(model, mat4RotateY(yaw));
    model = mat4Multiply(model, mat4RotateX(pitch));
    model = mat4Multiply(model, mat4Scale(fit * 0.99));
    const proj = mat4Perspective((31 * Math.PI) / 180, aspect, 0.1, 30);
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniformMatrix4fv(uProj, false, proj);
    gl.uniformMatrix4fv(uModel, false, model);
    gl.uniform3fv(uCam, CAM);
    gl.uniform1f(uTime, t);
    gl.drawElements(gl.TRIANGLES, geo.indices.length, gl.UNSIGNED_SHORT, 0);
  }

  let raf = 0;
  let started = false;
  function frame(now) {
    raf = 0;
    if (!visible) return;
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;
    draw(now);
    if (!reduced) raf = requestAnimationFrame(frame);
  }

  function start() {
    if (started) return;
    started = true;
    document.documentElement.classList.add("webgl-ready");
    if (reduced) draw(0);
    else raf = requestAnimationFrame(frame);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.addEventListener("pagehide", () => { if (raf) cancelAnimationFrame(raf); });
})();
