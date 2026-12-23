// The camera's way to a box. 24 rendered stops, and between two stops every pixel travels along a small motion map,
// so the picture in between is a real in-between instead of two pictures on top of each other.
// The pictures live on the graphics chip before the camera starts; nothing is loaded on the way.
const FLIGHT = (() => {
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 5760) return null;
  const V = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }', F = `precision highp float;
  uniform sampler2D A, B, M; uniform vec3 view; uniform vec2 size, W, move; uniform float f, first; const vec2 D = vec2(1. / 960., 1. / 600.); uniform mat3 toA, AB; uniform vec4 ra, rb, rm;
  vec3 at(sampler2D t, vec4 r, vec2 u, vec2 px) { u = clamp(u, px, 1. - px); return texture2D(t, r.xy + u * r.zw).rgb; }
  vec3 pick(sampler2D t, vec4 r, vec2 u, vec2 px) {      // the frames are small: a light sharpening on the way up, held inside what the neighbours allow
    vec3 c = at(t, r, u, px), a = at(t, r, u + vec2(D.x, 0.), px), b = at(t, r, u - vec2(D.x, 0.), px), d = at(t, r, u + vec2(0., D.y), px), e = at(t, r, u - vec2(0., D.y), px);
    vec3 lo = min(c, min(min(a, b), min(d, e))), hi = max(c, max(max(a, b), max(d, e))); return clamp(c + (c - (a + b + d + e) * .25) * 1.1, lo, hi); }
  float soft(vec2 u) { vec2 e = smoothstep(vec2(0.), vec2(.05), u) * smoothstep(vec2(0.), vec2(.05), 1. - u); return e.x * e.y; }
  void main() {
    vec2 q = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - view.xy) / view.z, a = (toA * vec3(q, 1.)).xy;
    vec2 m = (texture2D(M, rm.xy + clamp(a / W, vec2(.006), vec2(.994)) * rm.zw).rg * 255. - 128.) * move.x * move.y;
    vec2 ua = (a - f * m) / W, ub = (AB * vec3(a + (1. - f) * m, 1.)).xy / W; vec2 n = a / W, in2 = smoothstep(vec2(-.004), vec2(.012), n) * smoothstep(vec2(-.004), vec2(.012), 1. - n); float sa = mix(in2.x * in2.y, soft(ua), first), sb = soft(ub), wa = (1. - f) * sa + 1e-4, wb = f * sb + 1e-5;
    vec3 c = (pick(A, ra, ua, vec2(.0008)) * wa + pick(B, rb, ub, vec2(.0008)) * wb) / (wa + wb); float al = clamp(max(sa, sb) * 1.02, 0., 1.); gl_FragColor = vec4(c * al, al);
  }`;
  const prog = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(h)); return null; } gl.attachShader(prog, h); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null; gl.useProgram(prog); const u = {}; for (const n of ['A', 'B', 'M', 'view', 'size', 'W', 'move', 'f', 'first', 'toA', 'AB', 'ra', 'rb', 'rm']) u[n] = gl.getUniformLocation(prog, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = {}; let lost = false; cv.addEventListener('webglcontextlost', () => { lost = true; });
  const mat = m => [m[0], m[1], 0, m[2], m[3], 0, m[4], m[5], 1];
  return {
    cv, get lost() { return lost; },
    put(k, im) { const t = tex[k] ||= gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); },
    // stop i (1..24), 25 is the finished close-up; f runs from stop i to the next one
    draw(i, f, toA, AB, view, w, h, W, H, reach, first) {
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
      const at = k => k > 24 ? ['end', [0, 0, 1, 1]] : ['r' + Math.floor((k - 1) / 6), [(k - 1) % 6 / 6, 0, 1 / 6, 1]], bind = (n, k, s) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.uniform1i(s, n); }, [a, ra] = at(i), [b, rb] = at(i + 1);
      bind(0, a, u.A); bind(1, b, u.B); bind(2, 'move', u.M); gl.uniform4fv(u.ra, ra); gl.uniform4fv(u.rb, rb); gl.uniform4f(u.rm, (i - 1) % 6 / 6, Math.floor((i - 1) / 6) / 4, 1 / 6, 1 / 4); gl.uniform3f(u.view, view.x, view.y, view.s); gl.uniform2f(u.size, w, h); gl.uniform2f(u.W, W, H); gl.uniform2f(u.move, reach, 1); gl.uniform1f(u.f, f); gl.uniform1f(u.first, first ? 1 : 0); gl.uniformMatrix3fv(u.toA, false, mat(toA)); gl.uniformMatrix3fv(u.AB, false, mat(AB)); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
    }
  };
})();
