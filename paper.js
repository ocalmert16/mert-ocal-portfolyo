// The page as a sheet of paper: it comes out of the box rolled up, opens in the air and settles as the page.
// The same movement runs backwards when the page is pushed back in. Drawn with WebGL on its own see-through canvas.
const PAPER = (() => {
  const cv = document.querySelector('#pp'), gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const NX = 20, NY = 90, prog = gl.createProgram();
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(prog, o); };
  sh(gl.VERTEX_SHADER, `attribute vec3 p; attribute vec2 t; attribute float a; uniform vec2 v; uniform float D; varying vec2 uv; varying float an; varying float up; varying float w;
    void main(){ float k = D / (D - p.z); vec2 q = v * .5 + (p.xy - v * .5) * k; uv = t; an = a; up = t.y; w = 1. / k; gl_Position = vec4((q / v * 2. - 1.) * vec2(1., -1.) * w, -p.z / (D * 8.) * w, w); }`);
  sh(gl.FRAGMENT_SHADER, `precision highp float; varying vec2 uv; varying float an; varying float up; uniform sampler2D tx; uniform vec4 clip; uniform vec2 v; uniform float dpr, lamp, flat_, ink, keep; varying float w;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
    void main(){
      vec2 px = vec2(gl_FragCoord.x, v.y * dpr - gl_FragCoord.y) / dpr;                    // css pixels
      if (clip.w > .5 && px.y > clip.x + (px.x - clip.y) * clip.z) discard;                 // the front wall of the box hides the rest
      vec3 stock = vec3(.965, .958, .938), c = mix(stock, texture2D(tx, uv).rgb, ink); float grain = h(floor(uv * vec2(900., 620.))) - .5;
      if (!gl_FrontFacing) c = stock * .93 + (texture2D(tx, uv).rgb - .5) * .05;             // the back, with a little print showing through
      float s = sin(an), k = cos(an), sg = gl_FrontFacing ? 1. : -1., day = .50 + .46 * pow(abs(k), .8) + .08 * s * sg, near = exp(-max(0., up) * 2.6);
      vec3 warm = vec3(1., .93, .80) * lamp * (max(0., s * sg) * .34 + near * .34);
      vec3 lit = c * (day + warm) + grain * .012; lit = mix(lit, c, max(flat_, keep * (1. - smoothstep(0., .5, an)))); gl_FragColor = vec4(min(lit, 1.), 1.); }`);
  gl.linkProgram(prog); gl.useProgram(prog); const U = n => gl.getUniformLocation(prog, n), u = Object.fromEntries(['v', 'D', 'tx', 'clip', 'dpr', 'lamp', 'flat_', 'ink', 'keep'].map(n => [n, U(n)]));
  const V = new Float32Array((NX + 1) * (NY + 1) * 6), I = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  for (const [n, s, o] of [['p', 3, 0], ['t', 2, 12], ['a', 1, 20]]) { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 24, o); }
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.frontFace(gl.CCW);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const S = t => .5 - .5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t))), E = t => (t = Math.max(0, Math.min(1, t)), t * t * t * (t * (6 * t - 15) + 10)), mixn = (a, b, t) => a + (b - a) * t; let crop = [1, 1], src = null;
  return {
    // a picture for the front of the sheet, fitted to its width like the page itself
    print(im, rw, rh) { if (src !== im || im.getContext) { src = im; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, a = (rh / rw) / (h / w); crop = a <= 1 ? [1, a] : [1 / a, 1]; },
    ready: () => !!src,
    clear() { cv.style.visibility = 'hidden'; },      // nothing to show, nothing to blend over the page
    warm() { if (src) return;  cv.width = cv.height = 64; gl.viewport(0, 0, 64, 64); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.useProgram(prog); gl.drawElements(gl.TRIANGLES, 3, gl.UNSIGNED_SHORT, 0); },      // compile before it is needed
    wipe() { cv.style.visibility = 'visible'; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    // P 0 = inside the box, 1 = the page. r = the page's place, box = { x, y, w, slope } the mouth of the box, in css pixels
    draw(P, r, box, lamp, q = 0) {      // q: how far the finished page is rolled up again, 0 = flat, 1 = in the box
      const d = Math.min(devicePixelRatio || 1, 1.5) * ease, vw = innerWidth, vh = innerHeight; if (cv.width !== Math.round(vw * d) || cv.height !== Math.round(vh * d)) { cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); }
      if (P <= 0) return this.clear(); this.wipe();
      if (q > 0) return this.roll(q, r, box, lamp, d, vw, vh);
      const D = Math.max(vw, vh) * 1.5, k0 = Math.min(box.w / r.w, .82), rise = S(P / .56), fly = E((P - .47) / .53), k = k0 * Math.pow(1 / k0, fly), z0 = D * (1 - 1 / k);
      const inside = rise < .999, long = r.h * k0, bx = mixn(box.x, r.x + r.w / 2, fly);
      const open = S((P - .26) / .62), over = Math.exp(-(((P - .90) / .06) ** 2)) * .14, curl = 4.4 * (1 - open) - over, air = 1 - fly;
      const lean = -.12 * air * rise, wave = .30 * Math.sin(Math.PI * Math.min(1, P * 1.02)) * (1 - fly * .8), bow = .11 * air + .035 * Math.sin(P * 7) * air, turn = (.055 * Math.sin(P * 8.2 + .4) * air) * (inside ? rise * rise : 1), ct = Math.cos(turn), st = Math.sin(turn);
      // the shape from the side: angle, height and depth along the sheet
      const ds = r.h / NY, F = [], A = [], B = []; let y = 0, z = z0, top = 0;
      for (let j = 0; j <= NY; j++) { const s = j / NY, f = lean + curl * Math.pow(Math.max(0, (s - .18) / .82), 1.5) + wave * Math.sin(s * 5.2 - P * 9.5) * s; F.push(f); A.push(y); B.push(z); y -= Math.cos(f) * ds; z += Math.sin(f) * ds; top = Math.min(top, y); }
      const low = Math.max(box.y, box.y - rise * long - top * k0) + long * .06 * (1 - S((P - .38) / .09)), by = mixn(low, r.y + r.h, fly), X = vw / 2 + (bx - vw / 2) / k, Y = vh / 2 + (by - vh / 2) / k;
      let n = 0; for (let j = 0; j <= NY; j++) { const s = j / NY; for (let i = 0; i <= NX; i++) {
        const t = i / NX, c = 1 - (2 * t - 1) ** 2, tw = wave * .10 * (t - .5) * r.w * Math.sin(P * 6 + s * 2), ax = (t - .5) * r.w, ay = A[j];
        V[n++] = X + ax * ct - ay * st; V[n++] = Y + ax * st + ay * ct; V[n++] = B[j] - c * bow * r.w * .5 * (.35 + s) + tw * s; V[n++] = t * crop[0] + (1 - crop[0]) / 2; V[n++] = (1 - s) * crop[1]; V[n++] = F[j]; } }
      gl.useProgram(prog); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V); gl.uniform2f(u.v, vw, vh); gl.uniform1f(u.D, D); gl.uniform1f(u.dpr, d); gl.uniform1f(u.lamp, lamp * (1 - fly)); gl.uniform1f(u.flat_, E((P - .86) / .14)); gl.uniform1f(u.ink, 1); gl.uniform1f(u.keep, 0); gl.uniform4f(u.clip, box.y, box.x, box.slope, fly < .02 ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
    },
    // the bottom edge curls towards you and the sheet rolls itself up to the top; the roll then drops into the box
    roll(q, r, box, lamp, d, vw, vh) {
      const D = Math.max(vw, vh) * 1.5, L = r.h, a = Math.min(1, q / .62), up = a * a * (3 - 2 * a) * .35 + a * .65, t = Math.max(0, (q - .62) / .38), c = L * (1 - up), R0 = Math.min(46, L * .058), h = 3.2;
      const go = S(t / .62), fall = Math.pow(Math.max(0, (t - .06) / .94), 2.1), k0 = box.w * 1.12 / r.w, k = Math.pow(k0, go), cx = mixn(r.x + r.w / 2, box.x, go), y0 = r.y + R0 * .55 * go, y1 = box.y + R0 * k0 * 3.2, cy = mixn(y0, y1, fall), turn = Math.sin(t * 5.5) * .04 * (1 - t) + box.slope * t, ct = Math.cos(turn), st = Math.sin(turn);
      let n = 0; for (let j = 0; j <= NY; j++) { const s = (1 - j / NY) * L, over = s - c; let y = s, z = 0, f = 0;      // s is measured from the top of the page
        if (over > 0) { let th = over / R0; const R = Math.max(R0 * .35, R0 - h * th / 6.283); th = over / ((R0 + R) / 2); y = c + R * Math.sin(th); z = R0 - R * Math.cos(th); f = th; }
        for (let i = 0; i <= NX; i++) { const x = (i / NX - .5) * r.w * k, yy = y * k; V[n++] = cx + x * ct - yy * st; V[n++] = cy + x * st + yy * ct; V[n++] = z * k; V[n++] = i / NX * crop[0] + (1 - crop[0]) / 2; V[n++] = s / L * crop[1]; V[n++] = f; } }
      gl.useProgram(prog); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V); gl.uniform2f(u.v, vw, vh); gl.uniform1f(u.D, D); gl.uniform1f(u.dpr, d); gl.uniform1f(u.lamp, lamp * t); gl.uniform1f(u.flat_, 0); gl.uniform1f(u.keep, 1); gl.uniform1f(u.ink, 1); gl.uniform4f(u.clip, box.y, box.x, box.slope, t > 0 ? 1 : 0);
      gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
    }
  };
})();
