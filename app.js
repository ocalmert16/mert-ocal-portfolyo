// ---------------------------------------------------------------- words and projects
// q is the line shown when the pointer is on the box. page is an HTML file, files is a list of images; either can fill the box.
// All the words of the site, in two languages. The project pages keep their own.
const WORDS = {
  en: { pull: ['Pull the tape up', 'Go on, have a look.'], back: 'Put it back', end: 'Keep scrolling to put it back', tidyUp: 'Tidy up', leave: 'Swipe up here to leave', load: 'Looking for the good stuff...', wait: 'One second, finding the scissors.', open: 'Open box: ',
    koli0: 'Your coffee has plans after breakfast.', koli1: 'You just walked over a really good pattern.', koli2: 'Could you build an alphabet with four shapes?', koli3: 'Where would you wait for a friend in ancient İzmir?', koli4: 'What should we put in this one?', koli5: "It would've bugged me not to show you these.", koli6: 'Things nobody asked me to make.',
    empty: ["This one's empty.", "It's waiting for what I'll learn from you.", 'Meanwhile draw something, I left you the pens.'], wipe: 'Wipe it', vase: 'I never liked that vase anyway.', beer: 'There goes the evening.', duck: 'It floats, I promise.', clock: 'Time flies.', horse: 'Whoa.', pad: 'Game over.', spray: 'Mind your shoes.', tidy: 'I tidied up for you.' },
  tr: { pull: ['Bandı yukarı çek', 'Hadi, bir bak.'], back: 'Geri koy', end: 'Kaydırmaya devam et, çıksın', tidyUp: 'Topla', leave: 'Çıkmak için buradan yukarı kaydır', load: 'Güzel şeyleri arıyorum...', wait: 'Bir saniye, makası arıyorum.', open: 'Kutuyu aç: ',
    koli0: 'Kahvenin kahvaltıdan sonra da planları var.', koli1: 'Az önce çok iyi bir desenin üstünden geçtin.', koli2: 'Dört şekille alfabe yapılır mı?', koli3: "Antik İzmir'de arkadaşını nerede beklerdin?", koli4: 'Bunun içine ne koyalım?', koli5: 'Bunları göstermesem içimde kalırdı.', koli6: 'Kimse istemeden yaptığım işler.',
    empty: ['Bu kutu boş.', 'Sizden kazanacağım deneyimleri bekliyor.', 'O sırada bir şey çiz, kalemleri bıraktım.'], wipe: 'Sil', vase: 'O vazoyu zaten hiç sevmemiştim.', beer: 'Akşam da gitti.', duck: 'Suda yüzüyor, söz.', clock: 'Zaman uçuyor.', horse: 'Dur oğlum.', pad: 'Oyun bitti.', spray: 'Ayakkabılarına dikkat.', tidy: 'Senin için topladım.' } };
let say = WORDS.tr;      // the language the site opens in
// page: the folder in projects/. The box on the floor is the blue one. The empty box holds a sheet to draw on.
const PROJECTS = { koli0: { name: 'KOFFIRE', page: 'koffire' }, koli1: { name: 'GROVE', page: 'grove' }, koli2: { name: 'BRIKK', page: 'brikk' }, koli3: { name: 'MEMORİA', page: 'memoria' }, koli4: { name: 'NEXT', doodle: true }, koli5: { name: 'KARIŞIK İŞLER', page: 'odds' }, koli6: { name: 'MESAİ DIŞI', page: 'off', blue: true } };
const N = { peel: 30, open: 30 };                      // rendered frames
const $ = s => document.querySelector(s), W = 2400, H = 1500;    // the shelf picture in its own units
let g = $('#c').getContext('2d', { alpha: false }); const cv = $('#c'), CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const ss = t => (t = clamp(t), t * t * (3 - 2 * t)), ez = t => 1 - (1 - clamp(t)) ** 3, rnd = (a, b) => a + Math.random() * (b - a);

// ---------------------------------------------------------------- sound: small clicks by material, and the tape
let ac, out, tapeGain, tapeRate, penGain, side = 0;      // side: where on the shelf the sound comes from, -1 to 1
function audio() {
  if (ac) return ac.resume();
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const R = ac.sampleRate, end = ac.createDynamicsCompressor(); end.threshold.value = -14; end.ratio.value = 4; end.attack.value = .002; end.release.value = .12; end.connect(ac.destination);
  out = ac.createGain(); out.connect(end); const room = ac.createConvolver(), wet = ac.createGain(), ir = ac.createBuffer(2, R * .28, R); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / R * 22); } room.buffer = ir; wet.gain.value = .1; out.connect(room).connect(wet).connect(end);      // a little room around the clicks
  // Packing tape does not hiss, it lets go in thousands of tiny snaps: short bursts while it slips, near silence while it sticks.
  const n = R * 3, b = ac.createBuffer(1, n, R), d = b.getChannelData(0); let t = 0;
  while (t < n) { const slip = R * rnd(.016, .04), stick = R * rnd(.006, .026), force = rnd(.45, 1); for (let q = 0; q < slip;) { const k = Math.floor(t + q), a = force * rnd(.25, 1) * (1 - .55 * q / slip), z = R * rnd(.0002, .0007); for (let i = 0; i < z * 5 && k + i < n; i++) d[k + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / z); q += R / rnd(420, 1500); } t += slip + stick; }
  const s = ac.createBufferSource(); s.buffer = b; s.loop = true; tapeRate = s.playbackRate; const f = (type, hz, q, db) => { const k = ac.createBiquadFilter(); k.type = type; k.frequency.value = hz; k.Q.value = q; if (db) k.gain.value = db; return k; };
  tapeGain = ac.createGain(); tapeGain.gain.value = 0; s.connect(f('highpass', 650, .5)).connect(f('peaking', 2500, .9, 7)).connect(f('peaking', 5200, 1.2, 4)).connect(f('lowpass', 9500, .5)).connect(tapeGain); const body = ac.createGain(); body.gain.value = 1.5; s.connect(f('bandpass', 340, 1.1)).connect(body).connect(tapeGain); tapeGain.connect(end); s.start();      // the second branch is the box humming along
  penGain = ac.createGain(); penGain.gain.value = 0; s.connect(f('bandpass', 3400, 1.4)).connect(penGain).connect(end);
}
const tapeSound = v => { if (!ac) return; const t = ac.currentTime; tapeGain.gain.setTargetAtTime(v > 0 ? .12 + clamp(v) * .42 : 0, t, v > 0 ? .012 : .03); if (v > 0) tapeRate.setTargetAtTime(.62 + clamp(v) * .75, t, .04); };
const tapeCut = () => { if (!ac) return; const g = tapeGain.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .015); };      // the flaps are free: silence from here on
const penSound = v => { if (ac) penGain.gain.setTargetAtTime(v * .16, ac.currentTime, .03); };
// [frequency, decay in seconds, loudness] for each ringing part, then [noise tone, decay, loudness]
const MAT = {
  cardboard: [[[165, .045, .5], [290, .03, .25]], [900, .03, .5]], paper: [[[230, .03, .3]], [2600, .035, .45]],
  wood: [[[420, .05, .5], [910, .03, .25]], [1800, .008, .3]], metal: [[[1850, .16, .22], [3120, .11, .16], [4730, .07, .1]], [6000, .006, .3]],
  glass: [[[2350, .2, .2], [5100, .12, .1]], [8000, .004, .2]], ceramic: [[[1240, .1, .32], [2890, .06, .16]], [5000, .005, .25]],
  plastic: [[[760, .025, .4], [1620, .015, .22]], [3200, .008, .35]], stone: [[[560, .035, .45], [1330, .02, .25]], [2400, .01, .35]],
  rubber: [[[150, .06, .7]], [500, .02, .25]], canvas: [[[190, .06, .5]], [1100, .03, .35]], plant: [[], [4200, .09, .3]], felt: [[[260, .035, .4]], [900, .012, .2]],
};
function click(m, vol = 1, pitch = 1) {
  if (!ac) return; const t = ac.currentTime + .002, [tones, nz] = MAT[m], to = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (to.pan) to.pan.value = clamp(side, -1, 1) * .55; to.connect(out); setTimeout(() => to.disconnect(), 1500); pitch *= rnd(.95, 1.06);
  const env = (node, d, v) => { const q = ac.createGain(); q.gain.setValueAtTime(v * vol * .55, t); q.gain.exponentialRampToValueAtTime(1e-4, t + d * 5); node.connect(q).connect(to); node.start(t); node.stop(t + d * 5 + .02); };
  for (const [f, d, v] of tones) { const o = ac.createOscillator(); o.frequency.setValueAtTime(f * pitch * (m === 'rubber' ? 1.5 : 1), t); if (m === 'rubber') o.frequency.exponentialRampToValueAtTime(f * pitch * .7, t + .08); env(o, d, v); }
  const [f, d, v] = nz, n = Math.ceil(ac.sampleRate * (d * 5 + .02)), b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), bp = ac.createBiquadFilter(); s.buffer = b; bp.type = 'bandpass'; bp.frequency.value = f * pitch; bp.Q.value = .7; s.connect(bp);
  const q = ac.createGain(); q.gain.setValueAtTime(v * vol * .8, t); q.gain.exponentialRampToValueAtTime(1e-4, t + d * 5); bp.connect(q).connect(to); s.start(t);
}
// sound is always on; browsers let it start with the first click

// ---------------------------------------------------------------- pictures
// Files are fetched and unpacked off the main thread, so nothing stops while they arrive.
const im = {}; let got = 0, need = 1;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// The public site keeps every picture twice: AVIF for browsers that read it (sharper and about half the size) and WebP for the rest.
const AVIF = typeof AV === 'undefined' ? Promise.resolve(false) : (async () => { try { const i = new Image(); i.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKW1kYXQSAAoIGAA2iAhoNCAyExlHh4Yhh5555oAAAJBAyRxhQpY='; await i.decode(); return i.width > 0; } catch { return false; } })();
let quiet = 'high'; const VER = typeof AV === 'undefined' ? '' : '?v=' + AV, blob = (src, priority) => fetch(src + VER, { priority }).then(r => r.ok ? r.blob() : null).catch(() => null);
const files = {}, fetched = src => files[src] ||= src.startsWith('data:') ? Promise.resolve(null) : (q => AVIF.then(a => a && src.endsWith('.webp') && !/move/.test(src) ? blob(src.replace('.webp', '.avif'), q).then(b => b || blob(src, q)) : blob(src, q)))(quiet).then(b => { if (!b) delete files[src]; return b; });
async function picture(src) { const b = await fetched(src); if (b) try { return await createImageBitmap(b); } catch {} const i = new Image(); i.src = src; try { await i.decode(); } catch {} return i; }
const pic = (key, src) => im[key] ? Promise.resolve() : picture(src).then(i => { if (i.width) im[key] = i; got++; });
const LAMPS = ['globe0', 'globe1', 'globe2', 'mush0', 'mush1', 'arm'];
const cut = async (from, key, x, y, w, h) => { try { im[key] = await createImageBitmap(from, x, y, w, h); } catch { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(from, x, y, w, h, 0, 0, w, h); im[key] = c; } };
const seq = (k, n) => Array.from({ length: n }, (_, i) => k + i), sheetOf = (s, names) => pic('_' + s, `img/${s}.webp`).then(() => { const [w, h, n] = SHEET[s]; return Promise.all(names.map((k, i) => cut(im['_' + s], k, i % n * w, Math.floor(i / n) * h, w, h))); });
// a film is kept as one picture per row; cel() draws one frame of it
const rows = (s, n) => Promise.all(Array.from({ length: Math.ceil(n / SHEET[s][2]) }, (_, r) => pic(s + '_' + r, `img/${s}_${r}.webp`)));
const cel = (q, s, i, x, y, w, h) => { const [a, b, n] = SHEET[s]; let r = Math.floor(i / n), c = i % n; while (r > 0 && !im[s + '_' + r]) { r--; c = n - 1; } const p = im[s + '_' + r]; if (p) q.drawImage(p, c * a, 0, a, b, x, y, w, h); };
const first = () => [...['base', 'plate', 'front', 'tennis', 'basket'].map(n => pic(n, `img/${n}.webp`)), pic('id', IDMAP), sheetOf('lamps', LAMPS.map(l => 'off_' + l)), pic('_obj', 'img/objects.webp').then(() => Promise.all(OBJ.map(o => cut(im._obj, 'sp_' + o.n, o.u, o.v, o.pw, o.ph))))];
// ---- a box close up. The seven boxes are the same size, so the moving parts (tape, flaps, light) are shared and only the surroundings and the label change
const parts = {}, whole = {}, tape = v => parts['t' + v] ||= Promise.all([pic('peel' + v + '_0', `img/peel${v}_0.webp`), pic('tape' + v, `img/tape${v}.webp`)]);
const moving = v => parts[v] ||= tape(v).then(() => rows('peel' + v, 30)).then(() => Promise.all([rows('opena' + v, 30), rows('openl' + v, 30)])).then(async () => { whole[v] = true; wake(); const c = canvas(64, 64).getContext('2d'); shafts(); for (let i = 0; i < 7; i++) { await HUSH(0); beam(i / 6); }      // everything the opening needs goes to the graphics chip before it is asked for
  for (const k of ['opena', 'openl'].flatMap(q => [0, 1, 2, 3, 4].map(r => q + v + '_' + r))) { await HUSH(0); if (im[k]) c.drawImage(im[k], 0, 0, 64, 64); } });
const HUSH = ms => new Promise(r => { const go = () => busyNow() ? setTimeout(go, 150) : (window.requestIdleCallback || setTimeout)(() => r(), { timeout: 400 }); setTimeout(go, ms); });      // wait for a quiet moment
let near = null, nearing = null; const breath = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
function bring(o) { const n = o.n.slice(4); if (near === n) return nearing; near = n; return nearing = unpack(o, n).catch(e => { if (near === n) near = null; throw e; }); }
async function unpack(o, n) {     // the pictures of one box, ready on the graphics chip before the camera moves
  const v = PROJECTS[o.n].blue ? 'b' : ''; leaf(o.n); const all = await Promise.all(BIT(n).map(picture)); await tape(v); moving(v); if (near !== n) return; if (all.some(i => !i.width)) throw 0;
  const [close, light, move, ...film] = all, old = [im.close, im.light]; im.close = close; im.light = light; old.forEach(i => i?.close?.());
  const c = im.end && im.end.width === close.width ? im.end : canvas(close.width, close.height), q = c.getContext('2d'); q.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); q.drawImage(close, 0, 0, W, H); part(q, 'peel' + v, 0); im.end = c;
  if (!FLIGHT || FLIGHT.lost) { film.forEach((i, r) => { im['film_' + r]?.close?.(); im['film_' + r] = i; }); SHEET.film = SHEET['zoom' + n]; return; }
  for (const [k, i] of [['end', c], ['move', move], ...film.map((i, r) => ['r' + r, i])]) { if (near !== n) return; FLIGHT.put(k, i); i.close?.(); await breath(); }
}
const BIT = n => [`img/close${n}.webp`, `img/light${n}.webp`, `img/move${n}.webp`, ...[0, 1, 2, 3].map(r => `img/zoom${n}_${r}.webp`)], net = navigator.connection, SLIM = !!net && (net.saveData || /2g|3g/.test(net.effectiveType));
const later = async () => {      // nothing here may hold up what is on screen
  await HUSH(200); if (SLIM) while (S < .15) await new Promise(r => setTimeout(r, 300)); await softly(['peel_0', 'tape', 'peel_1', 'peel_2', 'peel_3', 'peel_4'].map(k => `img/${k}.webp`));
  while (rise < 1) await new Promise(r => setTimeout(r, 200)); PAPER?.warm(); for (const o of OBJ) if (!o.drop) { await HUSH(0); bake(o); } moving(''); await parts['']; if (SLIM) return;
  for (const n of [2, 0, 1, 3, 5, 6, 4]) { await HUSH(50); await softly(BIT(n)); leaf('koli' + n); }
  await softly(['tapeb', ...['peelb', 'openab', 'openlb'].flatMap(s => [0, 1, 2, 3, 4].map(r => s + '_' + r))].map(k => `img/${k}.webp`));
};
const softly = names => { quiet = 'low'; const p = names.map(fetched); quiet = 'high'; return Promise.all(p); };      // for later: what is needed now goes first
const leaves = {}; function leaf(k) { const p = PROJECTS[k].page; if (p && !leaves[p]) { leaves[p] = 1; const l = document.createElement('link'); l.rel = 'prefetch'; l.href = `projects/${p}/page.html${VER}`; document.head.append(l); } }
function part(q, k, i) { const v = k.slice(4), t = !i && k.startsWith('peel') && im['tape' + v]; if (t) return q.drawImage(t, TAPEBOX[0] * W, TAPEBOX[1] * H, TAPEBOX[2] * W, TAPEBOX[3] * H); const b = k.startsWith('peel') ? PEELBOX : OPENBOX; cel(q, k, i, b[0] * W, b[1] * H, b[2] * W, b[3] * H); }
let ids;

// ---------------------------------------------------------------- camera (the same numbers as the Blender camera)
const C0 = [.55, -8.1, 1.62], C1 = [.13, -1.76, 1.98], T0 = [0, 0, 1.41], T1 = [0, -.43, 1.40];
const v3 = { sub: (a, b) => a.map((x, i) => x - b[i]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm: a => { const l = Math.hypot(...a); return a.map(x => x / l); }, x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
const axes = z => { const e = ss(z), q = ez(z * 1.15), c = C0.map((v, i) => mix(v, C1[i], e)), t = T0.map((v, i) => mix(v, T1[i], q)), f = v3.norm(v3.sub(t, c)), r = v3.norm(v3.x(f, [0, 0, 1])); return { c, f, r, u: v3.x(r, f) }; };
const AX0 = axes(0), F = 55 / 36 * W;
function project(p, z = 0) { const a = z ? z.c ? z : axes(z) : AX0, d = v3.sub(p, a.c), k = F / v3.dot(d, a.f); return [W / 2 + v3.dot(d, a.r) * k, H / 2 - v3.dot(d, a.u) * k, k]; }
// where the front of box n is on screen during the zoom, and the move that lines one picture up with another
const RAD = Math.PI / 180;
const flight = (n, t) => { const B = BOXPOS.koli2, d = BOXPOS['koli' + n].slice(0, 3).map((v, i) => v - B[i]), e = ss(t), q = ez(t * 1.15), c = C0.map((v, i) => mix(v, C1[i] + d[i], e)), a = T0.map((v, i) => mix(v, T1[i] + d[i], q)), f = v3.norm(v3.sub(a, c)), r = v3.norm(v3.x(f, [0, 0, 1])); return { c, f, r, u: v3.x(r, f) }; };      // the camera on its way to box n
function corners(n, t) {
  const [bx, by, bz, rz] = BOXPOS['koli' + n], B = BOXPOS.koli2, d = [bx - B[0], by - B[1], bz - B[2]], e = ss(t), q = ez(t * 1.15), c = C0.map((v, i) => mix(v, C1[i] + d[i], e)), a = T0.map((v, i) => mix(v, T1[i] + d[i], q)), f = v3.norm(v3.sub(a, c)), r = v3.norm(v3.x(f, [0, 0, 1])), u = v3.x(r, f);
  const st = clamp(t / .2), sl = ss((t - .10) / .75), k = mix(1, 1.05 - .05 * sl, st), w = mix(rz, 5 * RAD, sl), co = Math.cos(w), si = Math.sin(w);
  return [[-.215, 0], [.215, 0], [-.215, .335]].map(([x, z]) => { const X = x * k, Y = -.17 * k, p = [bx + X * co - Y * si, by - .055 * st - .335 * sl + X * si + Y * co, bz + .012 * sl + z * k], v = v3.sub(p, c), m = F / v3.dot(v, f); return [W / 2 + v3.dot(v, r) * m, H / 2 - v3.dot(v, u) * m]; });
}
function align(n, from, to) { g.transform(...fit(n, from, to)); }
function fit(n, from, to) { const [a, b, c] = corners(n, from), [A, B, C] = corners(n, to), x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - a[0], y2 = c[1] - a[1], D = x1 * y2 - x2 * y1, m = i => { const p = B[i] - A[i], q = C[i] - A[i]; return [(p * y2 - q * y1) / D, (q * x1 - p * x2) / D]; }, [m11, m21] = m(0), [m12, m22] = m(1); return [m11, m12, m21, m22, A[0] - m11 * a[0] - m21 * a[1], A[1] - m12 * a[0] - m22 * a[1]]; }
function lift3(px, py, y) { const d = a => a.map((_, i) => AX0.f[i] + AX0.r[i] * (px - W / 2) / F - AX0.u[i] * (py - H / 2) / F), v = d(AX0.f), t = (y - C0[1]) / v[1]; return C0.map((c, i) => c + v[i] * t); }   // screen point back to a point at depth y

// ---------------------------------------------------------------- balls
const SH = 1.121, TOP = 2.101, GR = 9.81 * .8;
const ball = (kind, x, y, z, r, edge, e) => ({ kind, x, y, z, r, edge, e, home: [x, y, z], vx: 0, vy: 0, vz: 0, on: true, run: false, roll: Math.random() * 6 });
const BALLS = [[-1.11, -.13], [-1.045, -.10], [-1.18, -.15], [-1.03, -.03], [-1.10, -.055]].map(([x, y]) => ball('tennis', x, y, SH + .034, .034, -.25, .62));
BALLS.push(ball('tennis', -1.075, -.098, SH + .089, .034, -.25, .62)); const BB = ball('basket', .745, -.06, TOP + .121, .121, -.27, .66); BALLS.push(BB);
function push(b, delay = 0) { setTimeout(() => { if (!b.on || b.back) return; b.run = true; b.vx = b.kind === 'basket' ? rnd(-.02, .14) : rnd(-.22, .24); b.vy = b.kind === 'basket' ? -.62 : rnd(-.62, -.40); wake(); }, delay); }
const walls = b => { if (b.y < -1.12) { b.y = -1.12; b.vy *= -.25; } if (b.y > -.45 && b.z < .25) { b.y = -.45; b.vy *= -.4; } if (b.x > 1.52) { b.x = 1.52; b.vx *= -.5; } if (b.x < -1.95) { b.x = -1.95; b.vx *= -.5; } };
function stepBall(b, dt) {
  if (b.back) { b.back.t += dt / .7; const q = ss(b.back.t); [b.x, b.y, b.z] = b.home.map((h, i) => mix(b.back.p[i], h, q)); b.z += Math.sin(q * Math.PI) * .25; b.roll += dt * 9; if (b.back.t >= 1) { b.back = null; b.on = true; b.run = false; b.vx = b.vy = b.vz = 0; } return true; }
  if (!b.run) return false; const n = 6; dt = Math.min(dt, .04) / n;
  for (let i = 0; i < n; i++) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.roll -= b.vy * dt / b.r;
    if (b.on) { const s = (b.kind === 'basket' ? TOP : SH) + b.r; b.z = Math.max(s, b.z - .7 * dt); if (b.y < b.edge) b.on = false; }
    else { b.vz -= GR * dt; b.z += b.vz * dt; if (b.z < b.r) { b.z = b.r; const v = -b.vz; if (v > .4) { b.vz = v * b.e; b.vx *= .82; b.vy *= .74; click(b.kind === 'basket' ? 'rubber' : 'felt', clamp(v / 5, .05, 1) * (b.kind === 'basket' ? .9 : .4)); } else { b.vz = 0; b.vx *= 1 - 1.6 * dt; b.vy *= 1 - 1.6 * dt; } } walls(b); }
  }
  if (!b.on && b.vz === 0 && Math.hypot(b.vx, b.vy) < .012) b.run = false; return true;
}
// soft round shapes are painted once and stretched, instead of a new gradient every time
const disc = (stops, n = 256) => { const c = canvas(n, n), k = c.getContext('2d'), G = k.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [p, q] of stops) G.addColorStop(p, q); k.fillStyle = G; k.fillRect(0, 0, n, n); return c; };
const SOOT = disc([[0, '#000'], [.55, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]), MOTE = disc([[0, 'rgb(255,240,212)'], [.6, 'rgb(255,240,212)'], [1, 'rgba(255,240,212,0)']], 32);
let veil = 1; function shadow(x, y, z, w, view_) { if (z > 1) return; const [a, c, q] = project([x, y, 0], view_), r = w * q * (1 + z * 1.6); g.globalAlpha = .75 * (1 - z) ** 2 * veil; g.drawImage(SOOT, a + r * .15 - r * 1.35, c - r * .42, r * 2.7, r * .84); g.globalAlpha = veil; }
const shades = {}; function shade(kind, low) {      // light from above, dark below, cut to the ball
  const n = Math.round(low * 20), id = kind + n; if (shades[id]) return shades[id]; low = n / 20; const c = shades[id] = canvas(192, 192), k = c.getContext('2d'), sh = im[kind], s = sh.height, L = k.createRadialGradient(66, 52, 8, 90, 84, 118);
  L.addColorStop(0, `rgba(255,236,205,${.22 * low})`); L.addColorStop(.3, `rgba(20,10,4,${.10 / low - .08})`); L.addColorStop(.7, `rgba(10,5,2,${.42 / low - .06})`); L.addColorStop(1, 'rgba(0,0,0,.9)'); k.fillStyle = L; k.fillRect(0, 0, 192, 192); k.globalCompositeOperation = 'destination-in'; k.drawImage(sh, 0, 0, s, s, 0, 0, 192, 192); return c;
}
function drawBall(b, z, q = g) {
  const [x, y, k] = project([b.x, b.y, b.z], z), r = b.r * k, sh = im[b.kind]; if (!sh) return; const s = sh.height;
  if (!b.on) shadow(b.x, b.y, Math.max(0, b.z - b.r), b.r, z);
  const f = ((Math.floor(b.roll / (Math.PI * 2) * 24) % 24) + 24) % 24; q.drawImage(sh, f * s, 0, s, s, x - r, y - r, r * 2, r * 2); q.drawImage(shade(b.kind, b.on ? 1 : clamp(.62 + b.z * .3, .62, .9)), x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------- shelf objects
const FINGER = matchMedia('(pointer:coarse)');      // on a small screen the same share would be 3 pixels, so there it grows by at least 8
const byName = {}; OBJ.forEach((o, i) => { o.i = i; o.t = -9e9; o.lift = 0; byName[o.n] = o; o.near = []; o.box = o.a === 'box'; });
for (const a of OBJ) for (const b of OBJ) if (a !== b && b.d < a.d + .02 && b.x < a.x + a.w + 30 && b.x + b.w > a.x - 30 && b.y < a.y + a.h + 30 && b.y + b.h > a.y - 30) a.near.push(b);
const BOXES = OBJ.filter(o => o.box), DROPS = OBJ.filter(o => o.drop), lamp = {}; LAMPS.forEach(l => lamp[l] = { on: false, flick: 0 });
const LIFE = { wobble: 1, box: .8, ring: 1.3, drive: 1.5, pulse: .9, hop: .8, buzz: .5, swing: 1.4, nod: 1.3, flash: .7, lamp: .8, sway: 1.8, squash: .9 };
const spr = (o, x = o.x, y = o.y) => g.drawImage(im['sp_' + o.n], x, y, o.w, o.h);
function bake(o) {      // everything an object needs while it moves: the empty shelf behind it, the boards in front of it, and for boxes the lit version and its shadow
  if (o.hole) return; const D = im.plate.width / W, m = 6, s = im['sp_' + o.n], c = canvas((o.w + 2 * m) * D, (o.h + 2 * m) * D), k = c.getContext('2d'); k.scale(D, D);
  for (let a = 0; a < 8; a++) k.drawImage(s, m + 3 * Math.cos(a * .785), m + 3 * Math.sin(a * .785), o.w, o.h); k.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 2; i++) k.drawImage(c, 0, 0);
  k.globalCompositeOperation = 'source-in'; k.drawImage(im.plate, (o.x - m) * D, (o.y - m) * D, c.width, c.height, 0, 0, c.width, c.height); o.hole = c;
  const f = 26, x = Math.max(0, o.x - f), y = Math.max(0, o.y - f), w = Math.min(W - x, o.w + 2 * f), h = Math.min(H - y, o.h + 2 * f), F = im.front.width / W; o.rim = canvas(w * F, h * F); o.rimAt = [x, y, w, h]; o.rim.getContext('2d').drawImage(im.front, x * F, y * F, w * F, h * F, 0, 0, o.rim.width, o.rim.height);
  if (!o.box) return; const l = o.lit = canvas(s.width, s.height), q = l.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalCompositeOperation = 'lighter'; q.globalAlpha = .14; q.drawImage(s, 0, 0);
  const d = o.dim = canvas((o.w + 160) / 2, (o.h + 160) / 2), e = d.getContext('2d'); e.shadowColor = 'rgba(0,0,0,.8)'; e.shadowBlur = 17; e.shadowOffsetX = 2000; e.drawImage(s, 40 - 2000, 40, o.w / 2, o.h / 2);
}
function drawObj(o, now) {
  const t = (now - o.t) / 1000, L = LIFE[o.a] || 1, on = t < L; let r = 0, dx = 0, dy = 0, sx = 1, sy = 1, sk = 0, px = o.x + o.w / 2, py = o.y + o.h;
  if (on) {
    const f = (1 - t / L) ** 2, w = (hz, a) => Math.sin(t * hz * 6.283) * a * f, dir = o.dir || 1;
    if (o.a === 'wobble' || o.a === 'lamp' || o.a === 'nod') r = w(o.h > 200 ? 4.2 : 6, clamp(9 / Math.max(o.w, o.h) * 1.3, .018, .07)) * dir;
    if (o.a === 'nod') { dy = -Math.abs(w(2.2, 7)); sx = 1 + w(4.4, .018); }
    if (o.a === 'box') { r = w(6.5, .022) * dir; dy = -Math.abs(w(3.2, 7)); }
    if (o.a === 'ring') { r = w(17, .085); dx = w(23, 3); dy = -Math.abs(w(11, 5)); }
    if (o.a === 'buzz') { dx = w(26, 3.2); r = w(21, .012); }
    if (o.a === 'drive') { dx = -(Math.sin(Math.min(1, t / L) * Math.PI) ** 2) * 15; dy = -Math.abs(Math.sin(t * 60)) * 1.6 * f; }
    if (o.a === 'pulse') { const p = Math.exp(-((t * 5.2) % 1) * 5) * f; sx = 1 + p * .035; sy = 1 + p * .03; dx = w(30, 1.2); }
    if (o.a === 'hop') { r = w(5, .02) * dir; dy = -Math.abs(w(3.4, 9)); }
    if (o.a === 'swing') { px = o.x + o.w * .04; py = o.y + o.h * .97; r = w(3.2, .055); }
    if (o.a === 'flash') r = w(9, .03);
    if (o.a === 'sway') sk = w(1.9, .085) * dir;
  }
  if (o.lift > .003) { bake(o); const c = 1 + (FINGER.matches ? Math.max(.075, 8 * view.d / view.s / o.w) : .075) * o.lift, cx = o.x + o.w / 2, cy = o.y + o.h / 2; g.save(); g.translate(cx, cy + 12 - 7 * o.lift); g.scale(c, c); g.translate(0, -12 + dy); g.rotate(r); g.globalAlpha = o.lift; g.drawImage(o.dim, -o.w / 2 - 80, -o.h / 2 - 80 + 16 * o.lift, o.w + 160, o.h + 160); g.globalAlpha = 1; spr(o, -o.w / 2, -o.h / 2); g.globalAlpha = o.lift; g.drawImage(o.lit, -o.w / 2, -o.h / 2, o.w, o.h); g.restore(); return; }
  if (!on) return spr(o);
  g.save(); g.translate(px + dx, py + dy); if (sk) g.transform(1, 0, -sk, 1, 0, 0); g.rotate(r); g.scale(sx, sy); g.translate(-px, -py); spr(o); g.restore();
}
function touch(o, now) {
  o.t = now; o.dir = Math.random() < .5 ? -1 : 1; click(o.m, 1, o.h > 230 ? .8 : o.h < 70 ? 1.25 : 1);
  if (lamp[o.n]) { const l = lamp[o.n]; l.on = !l.on; l.flick = l.on ? now + 320 : 0; }
  if (o.a === 'flash') flash = now; wake();
}
let flash = -9999;

// ---------------------------------------------------------------- things that fall off the shelf
const BREAKS = { vase: 'ceramic', beer: 'glass' };
for (const o of DROPS) { const c = lift3(o.x + o.w / 2, o.y + o.h / 2, o.d), k = project(c)[2]; o.at = c; o.k = k; o.hw = o.w / 2 / k; o.hh = o.h / 2 / k; }
function drop(o, now) {
  click(o.m, .8); if (o.a === 'ring') for (let i = 1; i < 9; i++) setTimeout(() => click('metal', .32, 1.25), i * 62);
  const s = Math.random() < .5 ? -1 : 1; o.f = { p: [...o.at], v: [rnd(-.10, .10) + s * .05, rnd(-.95, -.75), rnd(.5, .8)], a: 0, w: s * rnd(1.6, 3.4), hits: 0, rest: false }; tidyUp(); wake();
}
const reach = (o, a) => Math.abs(Math.sin(a)) * o.hw + Math.abs(Math.cos(a)) * o.hh;
function shatter(o, now) {
  const f = o.f, nx = 4, ny = Math.max(3, Math.round(4 * o.h / o.w)), P = []; f.broken = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push([i / nx + (i % nx ? rnd(-.09, .09) : 0), j / ny + (j % ny ? rnd(-.07, .07) : 0)]);
  const q = (i, j) => P[j * (nx + 1) + i], add = t => { const c = [0, 1].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3), wx = (c[0] - .5) * 2 * o.hw, wz = (.5 - c[1]) * 2 * o.hh, ca = Math.cos(f.a), sa = Math.sin(f.a); f.broken.push({ t, c, x: f.p[0] + wx * ca - wz * -sa, y: f.p[1] + rnd(-.03, .03), z: Math.max(.01, f.p[2] + wz * ca - wx * sa), vx: wx * rnd(3, 9) + rnd(-.5, .5), vy: rnd(-.55, .35), vz: rnd(.3, 1.9) + wz * 2, a: f.a, w: rnd(-9, 9), sq: 1 }); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = q(i, j), b = q(i + 1, j), c = q(i + 1, j + 1), d = q(i, j + 1); if (Math.random() < .5) { add([a, b, c]); add([a, c, d]); } else { add([a, b, d]); add([b, c, d]); } }
  if (o.n === 'beer') { f.wet = 0; f.drops = Array.from({ length: 46 }, () => ({ x: f.p[0], y: f.p[1], z: .06, vx: rnd(-1.1, 1.1), vy: rnd(-.5, .4), vz: rnd(.6, 2.6), r: rnd(.003, .010), foam: Math.random() < .4 })); }
  for (let i = 0; i < 5; i++) setTimeout(() => click(BREAKS[o.n], i ? .35 : 1.2, rnd(.8, 1.6)), i * rnd(35, 70));
}
function stepDrop(o, dt, now) {
  const f = o.f; if (!f) return false;
  if (f.back != null) { f.back += dt / .75; if (f.back >= 1) { o.f = null; o.t = now; click(o.m, .5); } return true; }
  if (f.rest) return false; dt = Math.min(dt, .04); let live = false;
  if (f.broken) {
    for (const s of f.broken) { if (s.z <= .004 && !s.vz) continue; live = true; s.vz -= GR * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.a += s.w * dt; if (s.z < .004) { s.z = .004; if (-s.vz > .5) { s.vz *= -.28; s.vx *= .55; s.vy *= .5; s.w *= .4; } else s.vz = s.vx = s.vy = s.w = 0; } s.sq = mix(s.sq, s.z < .05 ? .45 : 1, .2); s.y = clamp(s.y, -1.02, -.45); }
    if (f.drops) { f.wet = Math.min(1, f.wet + dt * 1.5); if (f.wet < 1) live = true; for (const d of f.drops) if (d.z > 0) { live = true; d.vz -= GR * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z = Math.max(0, d.z + d.vz * dt); } }
    f.rest = !live; return true;
  }
  const n = 4; for (let i = 0; i < n; i++) {
    const h = dt / n; f.v[2] -= GR * h; for (let k = 0; k < 3; k++) f.p[k] += f.v[k] * h; f.a += f.w * h; f.p[1] = clamp(f.p[1], -.86, 9);
    const e = reach(o, f.a);
    if (f.p[2] < e) {
      f.p[2] = e; const v = -f.v[2];
      if (v > .35) { f.hits++; if (f.hits === 1) { if (BREAKS[o.n]) { shatter(o, now); return true; } } click(o.m, clamp(v / 5, .1, 1), rnd(.9, 1.1)); f.v[2] = v * (o.n === 'duck' ? .6 : .32); f.v[0] = f.v[0] * .8 + f.w * .03; f.v[1] *= .5; f.w = f.w * .6 + rnd(-1, 1); }
      else f.v[2] = 0;
    }
    if (f.hits) { const q = Math.PI / 2, tall = o.hh > o.hw * 1.25 && o.n !== 'duck', to = o.n === 'duck' ? Math.round(f.a / (2 * Math.PI)) * 2 * Math.PI : tall ? (Math.round((f.a - q) / Math.PI)) * Math.PI + q : Math.round(f.a / Math.PI) * Math.PI, near = clamp(1 - (f.p[2] - reach(o, f.a)) * 8); f.w += (to - f.a) * 90 * h * near; f.w *= 1 - 7 * h * near; f.v[0] *= 1 - 2 * h * near; f.v[1] *= 1 - 3 * h * near; if (near > .98 && Math.abs(f.w) < .05 && Math.abs(to - f.a) < .01 && Math.abs(f.v[2]) < .05) { f.a = to; f.p[2] = reach(o, to); f.rest = true; } }
  }
  return true;
}
function drawDrop(o, now, z = 0) {
  const f = o.f, s = im['sp_' + o.n];
  if (!f) { if (!z) return drawObj(o, now); const [x, y, k] = project(o.at, z), c = k / o.k; return g.drawImage(s, x - o.w * c / 2, y - o.h * c / 2, o.w * c, o.h * c); }
  const b = f.back == null ? 0 : ss(f.back), arc = Math.sin(b * Math.PI) * .18;
  if (f.broken) {
    if (f.wet) { const [x, y, k] = project([f.p[0], f.p[1] - .05, 0], z), r = .24 * k * ez(f.wet) * (1 - b); g.save(); g.translate(x, y); g.scale(1, .3); const G = g.createRadialGradient(-r * .2, -r * .3, 0, 0, 0, r); G.addColorStop(0, 'rgba(214,128,30,.75)'); G.addColorStop(.75, 'rgba(120,58,8,.7)'); G.addColorStop(.95, 'rgba(240,214,170,.45)'); G.addColorStop(1, 'rgba(240,214,170,0)'); g.fillStyle = G; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = r * (.82 + .1 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 5)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore(); }
    for (const p of [...f.broken].sort((a, c) => c.y - a.y)) {
      const wx = (p.c[0] - .5) * 2 * o.hw, wz = (.5 - p.c[1]) * 2 * o.hh, X = mix(p.x, o.at[0] + wx, b), Y = mix(p.y, o.at[1], b), Z = mix(p.z, o.at[2] + wz, b) + arc, [x, y, k] = project([X, Y, Z], z), c = k / o.k;
      g.save(); g.translate(x, y); g.scale(1, mix(p.sq, 1, b)); g.rotate(p.a * (1 - b)); g.scale(c, c); g.beginPath(); for (const [u, v] of p.t) g.lineTo((u - p.c[0]) * o.w, (v - p.c[1]) * o.h); g.clip(); g.drawImage(s, -p.c[0] * o.w, -p.c[1] * o.h, o.w, o.h); g.restore();
    }
    if (f.drops && b < .3) for (const d of f.drops) { const [x, y, k] = project([d.x, d.y, d.z], z); g.fillStyle = d.foam ? 'rgba(246,232,205,.9)' : 'rgba(226,140,34,.85)'; g.beginPath(); g.ellipse(x, y, d.r * k, d.r * k * (d.z > 0 ? 1 : .4), 0, 0, 7); g.fill(); } return;
  }
  const P = f.p.map((v, i) => mix(v, o.at[i], b)); P[2] += arc; const [x, y, k] = project(P, z), c = k / o.k, e = reach(o, f.a); if (!b) shadow(P[0], P[1], Math.max(0, P[2] - e), Math.abs(Math.cos(f.a)) * o.hw + Math.abs(Math.sin(f.a)) * o.hh * .9, z);
  g.save(); g.translate(x, y); g.rotate(f.a * (1 - b)); g.drawImage(s, -o.w * c / 2, -o.h * c / 2, o.w * c, o.h * c); g.restore();
}
const fallen = () => DROPS.filter(o => o.f && o.f.back == null).length + (BB.on || BB.back ? 0 : 1);
const tidyUp = () => $('#tidy').classList.toggle('on', fallen() > 0 && mode === 'shelf');
$('#tidy').onclick = () => { audio(); DROPS.forEach((o, i) => { if (o.f && o.f.back == null) setTimeout(() => { if (o.f) { o.f.back = 0; wake(); } }, i * 70); }); BALLS.forEach((b, i) => { if (!b.on) setTimeout(() => { b.run = false; b.back = { t: 0, p: [b.x, b.y, b.z] }; wake(); }, i * 50); }); setTimeout(() => { tidyUp(); }, 700); wake(); };

// ---------------------------------------------------------------- small talk
function talk(text, p, ms = 1900) { if (!text || mode !== 'shelf') return; const [a, b] = project(p), [x, y] = toPage(a, b - 46); bubble(text, x, y); clearTimeout(talk.t); talk.t = setTimeout(() => { if (!hover) $('#say').style.opacity = 0; said = null; }, ms); }
let said = null; function bubble(text, x, y) { const s = $('#say'); s.textContent = text; const w = s.offsetWidth / 2 + 10; s.style.left = clamp(x, w, innerWidth - w) + 'px'; s.style.top = clamp(y, s.offsetHeight + 12, innerHeight - 12) + 'px'; s.style.opacity = 1; said = text; }

// ---------------------------------------------------------------- state and view
let lay = 0, P = 0, lastP = 0, settled = false, hurry = false, slide = 0, mode = 'load', T = 0, S = 0, peel = 0, peelTo = 0, glare = 0, clock = 0, hover = null, drag = null, view = { s: 1, x: 0, y: 0, d: 1 }, raf = 0, last = 0, dir = 1, auto = false, nudge = 0, dropped = false;
const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
// How sharp the canvas is: the screen's own pixels, except while the camera flies or the light pours out. If a machine still falls behind, 'ease' lowers the resolution while things move and the shelf is drawn sharp again when it rests.
// One late frame proves nothing: only a long run of them does. And if fewer pixels do not help (a screen held at 30 frames, a battery saver), the picture goes back to full and stays there.
let ease = 1, pace = 16, run = 0, crisp = false, still_ = 0, good = 0, ups = 0, late = 0, before = 0;
function tempo(ms) {
  pace += (ms - pace) * .1; if (ms > 25) { late++; good = 0; } else { late = Math.max(0, late - 1); if (ms < 19) good++; }
  if (late > 14 && ease > .6 && before !== Infinity && mode !== 'zoom') { if (before && pace > before * .85) { ease = 1; before = Infinity; } else { before = pace; ease = Math.max(.6, ease * .8); } late = 0; good = 0; }
  else if (good > 150 && ease < 1 && ups < 4) { ease = Math.min(1, ease / .8); ups++; good = 0; before = 0; }
}
const busyNow = () => raf && (mode !== 'shelf' || run > 3) || performance.now() - scrolled.at < 350;
function res() {
  const w = cv.clientWidth, h = cv.clientHeight, most = mode === 'open' && (!settled || slide > 0 || dir < 0) ? 1440 : mode === 'zoom' || dir < 0 && mode !== 'shelf' ? 1600 : 2880, full = Math.min(devicePixelRatio || 1, 2, Math.max(1, most / w)), d = crisp ? full : Math.max(Math.min(full, .8), full * ease), a = Math.round(w * d), b = Math.round(h * d);
  if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } view.d = a / w;
}
function size() { stand = 0; res(); stage = null; scrolled(); keys(); wake(); }
// resting view: the whole shelf. start view: closer, looking at the top shelf under the curve
// the page opens on the words alone; when the bee has landed (or you start scrolling) the shelf comes up from below
let rise = CALM ? 1 : 0, rising = false; const riseUp = () => { if (!rising) { rising = true; wake(); } };
history.scrollRestoration = 'manual'; scrollTo(0, 0);
function shelfView() {
  const w = cv.width, h = cv.height, s = Math.min(w / 1950, h / H), see = w / s, cx = mix(1330, 1300, clamp((see - 1950) / 450)), top = (h - H * s) * .64, k = mix(1.42, 1, S), z = s * k, m = curve();
  return { s: z, x: w / 2 - mix(1180, cx, S) * z, y: mix(m * view.d + tall() * .06 * view.d - 437 * z, top, S) + (1 - ez(rise)) * h * .5 * (1 - S) };
}
function frame(fill) { const a = shelfView(), w = cv.width, h = cv.height, b = Math.max(a.s, Math.min(Math.max(w / W, h / H), w / 1480)); view.s = mix(a.s, b, fill); view.x = mix(a.x, (w - W * b) / 2, fill); view.y = mix(a.y, (h - H * b) / 2, fill); g.setTransform(view.s, 0, 0, view.s, view.x, view.y); }
const toStage = e => [(e.clientX * view.d - view.x) / view.s, ((e.clientY + past) * view.d - view.y) / view.s], toPage = (x, y) => [(x * view.s + view.x) / view.d, (y * view.s + view.y) / view.d];

// ---- the opening stands above the shelf (intro.js) and leaves as you scroll
let stand = 0; const tall = () => stand ||= $('#view').offsetHeight || innerHeight, curve = () => tall() * .925;
const REST = () => tall(); let past = 0;      // where the shelf comes to rest, and how far the page went on below it
function scrolled() { scrolled.at = performance.now(); const was = S; past = Math.max(0, -$('#view').getBoundingClientRect().top);
  S = clamp(scrollY / REST()); const p = $('#paper'); p.style.transform = `translateY(${-scrollY}px)`; p.style.visibility = S > .995 ? 'hidden' : '';  hover = null;
  if (S > .55 && !dropped && mode === 'shelf') { dropped = true; BALLS.slice(0, 6).forEach((b, i) => push(b, 250 + i * 90 + rnd(0, 160))); }
  if (S !== was || mode === 'load' || S < 1) wake();
}
const live = (o, now) => now - o.t < (LIFE[o.a] || 1) * 1000 || o.lift > .003;
addEventListener('scroll', () => { if (mode === 'shelf' || mode === 'load') { scrolled(); clearTimeout(scrolled.t); scrolled.t = setTimeout(keys, 120); } }, { passive: true }); addEventListener('resize', () => { size(); if (mode === 'open' || mode === 'peel' || mode === 'zoom') { const p = PROJECTS[cur.n]; if (p.doodle) drawDoodle(); $('#files iframe')?.contentWindow.postMessage({ boxView: Math.round(place().h) }, '*'); if (!settled) firstView(); } });

// The shelf at rest is painted once and kept. Each frame puts that picture down and draws only what moves on top.
let stage = null; function onto(c, k, draw) { const was = g; g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high'; try { draw(); } finally { g = was; } }
const rim = o => { bake(o); g.drawImage(o.rim, ...o.rimAt); };
function setStage(now) {
  const id = DROPS.map(o => o.f ? 1 : 0).join(''); if (stage?.id === id) return; const k = stage?.k || Math.min(im.base.width / W, Math.min(cv.width / 1950, cv.height / H) / (crisp ? 1 : ease) * 1.25), c = stage?.c || canvas(W * k, H * k), still = DROPS.filter(o => !o.f);
  onto(c, k, () => { g.drawImage(im.base, 0, 0, W, H); for (const o of [...still].sort((a, b) => b.d - a.d)) spr(o); still.forEach(rim); }); stage = { id, k, c, top: null };
}
let gloom = null; function dimmed() {      // the lamps that are off, as one picture
  const off = LAMPS.filter(l => !lamp[l].on), id = off.join(); if (!off.length) return null; if (gloom?.id !== id) { const c = gloom?.c || canvas(800, 500), k = c.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.fillStyle = '#fff'; k.fillRect(0, 0, 800, 500); k.globalCompositeOperation = 'multiply'; for (const l of off) k.drawImage(im['off_' + l], 0, 0, 800, 500); gloom = { id, c }; } return gloom.c;
}
function drawShelf(now) {
  setStage(now); frame(0); g.imageSmoothingQuality = 'low'; g.drawImage(stage.c, 0, 0, W, H);
  const act = OBJ.filter(o => !o.f && live(o, now));
  if (act.length) {
    for (const o of act) { bake(o); g.drawImage(o.hole, o.x - 6, o.y - 6, o.w + 12, o.h + 12); }
    const set = new Set(act); for (const o of act) o.near.forEach(n => { if (!n.f) set.add(n); });
    for (const o of [...set].filter(o => o.lift <= .003).sort((a, b) => b.d - a.d)) drawObj(o, now); for (const o of act) rim(o);
    for (const o of act) if (o.lift > .003) drawObj(o, now);
  }
  const loose = [...BALLS.map(b => [b.y, () => drawBall(b, 0)]), ...DROPS.filter(o => o.f).map(o => [o.f.p[1], () => drawDrop(o, now)])]; loose.sort((a, b) => b[0] - a[0]).forEach(l => l[1]());
  g.globalCompositeOperation = 'multiply'; const D = dimmed(); if (D) g.drawImage(D, 0, 0, W, H);
  for (const l of LAMPS) if (lamp[l].on && now < lamp[l].flick) { g.globalAlpha = Math.sin(now * .09 + l.length) + Math.sin(now * .053) > .2 ? .9 : .1; g.drawImage(im['off_' + l], 0, 0, W, H); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; edges(1);
  const f = (now - flash) / 420; if (f >= 0 && f < 1) { const o = byName.camera; glow(o.x + o.w * .62, o.y + o.h * .3, 520, (1 - f) ** 2, 'lighter'); }
}
function edges(al) {   // the floor fades out at the picture's edges
  g.globalAlpha = al; const m = 110, G0 = (x0, y0, x1, y1, a, b, c, d) => { const G = g.createLinearGradient(x0, y0, x1, y1); G.addColorStop(0, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(a, b, c, d); };
  G0(0, 0, m, 0, -2, 0, m + 2, H + 2); G0(W, 0, W - m, 0, W - m, 0, m + 2, H + 2); if (view.y + H * view.s < cv.height - 4) G0(0, H, 0, H - 120, 0, H - 120, W, 122); if (view.y > 4) G0(0, 0, 0, 60, 0, -2, W, 62); g.globalAlpha = 1;
}
function glow(x, y, r, a, op = 'screen', c = [255, 251, 242], sy = 1) { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(r, r * sy); const G = g.createRadialGradient(0, 0, 0, 0, 0, 1), k = c.join(); for (const [p, q] of [[0, 1], [.08, .82], [.2, .52], [.4, .24], [.65, .07], [1, 0]]) G.addColorStop(p, `rgba(${k},${clamp(q * a)})`); g.globalCompositeOperation = op; g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); }

// ---------------------------------------------------------------- the light in the box
// A short hold, a burst that overshoots, then a steady swell. The eye adapts: the flash is brighter than what follows.
const HOLD = .12, FLAPS = .56, OUT = .5, SLOW = 1.35, IN = .9;      // seconds: the wait, the flaps, when the paper starts, how long it takes out and back in
const light = t => t < HOLD ? .55 - .2 * ss(t / HOLD) : .35 + 2.3 * ss((t - HOLD) / .42) + 1.1 * Math.exp(-(((t - .56) / .14) ** 2));
const flapsAt = t => { const u = clamp((t - HOLD) / FLAPS), b = 1.15; return clamp(1 + (b + 1) * (u - 1) ** 3 + b * (u - 1) ** 2, 0, 1.0); };
let shaftsC; function shafts() {      // soft beams, blurred once
  if (shaftsC) return shaftsC; const a = document.createElement('canvas'), c = shaftsC = document.createElement('canvas'); a.width = a.height = c.width = c.height = 768; const k = a.getContext('2d'), q = c.getContext('2d'); let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; k.translate(384, 384);
  for (let i = 0; i < 44; i++) { const an = R() * 6.283, w = .015 + R() ** 2 * .10, l = 180 + R() * 200, G = k.createRadialGradient(0, 0, 0, 0, 0, l); G.addColorStop(0, `rgba(255,250,240,${.10 + R() * .16})`); G.addColorStop(1, 'rgba(255,247,232,0)'); k.fillStyle = G; k.beginPath(); k.moveTo(0, 0); k.arc(0, 0, l, an - w, an + w); k.fill(); }
  q.filter = 'blur(9px)'; q.drawImage(a, 0, 0); return c;
}
const beams = []; function beam(w) {      // a soft wedge of light, blurred once per colour
  const n = Math.round(w * 6); if (beams[n]) return beams[n]; const c = beams[n] = document.createElement('canvas'), k = c.getContext('2d'), s = 1 / 4; c.width = 750; c.height = 350; w = n / 6; const col = [255, 251 - 58 * w | 0, 242 - 128 * w | 0]; k.scale(s, s); k.translate(1500, 1360); const G = k.createLinearGradient(0, 0, 0, -1100); G.addColorStop(0, `rgba(${col},.95)`); G.addColorStop(.35, `rgba(${col},.42)`); G.addColorStop(1, `rgba(${col},0)`);
  k.filter = 'blur(11px)'; k.fillStyle = G; k.beginPath(); k.moveTo(-500, 0); k.lineTo(-1080, -1150); k.lineTo(1080, -1150); k.lineTo(500, 0); k.closePath(); k.fill(); return c;
}
let motes = []; function dust(t, a) {
  if (!motes.length) motes = Array.from({ length: 54 }, () => ({ x: rnd(-520, 520), y: rnd(-60, 260), v: rnd(40, 190), s: rnd(1.2, 4.2), p: Math.random() * 7, b: rnd(.35, 1) }));
  g.globalCompositeOperation = 'lighter'; for (const m of motes) { const q = (t * m.v + m.p * 90) % 620, y = 480 + m.y - q, x = 1200 + m.x * (1 + q / 900) + Math.sin(t * 1.3 + m.p) * 16, al = a * m.b * Math.sin(clamp(q / 620) * Math.PI) * (.6 + .4 * Math.sin(t * 5 + m.p * 3)); if (al < .02) continue; g.globalAlpha = al; g.drawImage(MOTE, x - m.s * 1.2, y - m.s * 1.2, m.s * 2.4, m.s * 2.4); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function drawGlare(t, q, now) {
  const I = light(t) * mix(1, .62, ss((slide > 0 ? 1 - slide : P) * 1.3)), x = 1200, y = mix(505, 640, ss(q)), warm = clamp(1 - (t - HOLD) / .7), col = [255, 251 - 58 * warm | 0, 242 - 128 * warm | 0], e = ss(q);
  glow(x, 560, 620 + 260 * Math.min(2, I), .30 * Math.min(1.6, I), 'screen', col, .62);                                        // spill around the opening
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = clamp(.42 * I * .5); g.drawImage(beam(warm), x - 1500, -760, 3000, 1400); g.restore();   // light in the air above the box
  glow(x, 740, 560 + 120 * I, .62 * Math.min(1.3, I), 'screen', col, .20);                                                         // the mouth of the box, where it is brightest
  dust(now / 1000, clamp(I * .5) * (1 - e * .8));
  if (q <= 0) return;
  const rr = 620 + 1900 * e, B = shafts(); g.save(); g.translate(x, y); g.globalAlpha = Math.min(.9, q * 1.5); g.rotate(now * .00004); g.drawImage(B, -rr, -rr, 2 * rr, 2 * rr); g.rotate(1 - now * .00009); g.globalAlpha *= .6; g.drawImage(B, -rr * .75, -rr * .75, 1.5 * rr, 1.5 * rr); g.restore();
  glow(x, y, 700 + 2300 * e, 1.15 * Math.min(1, q * 1.6), 'screen', [255, 252, 245], .72); glow(x, y, 900 + 1700 * e, .8 * q, 'screen', [255, 250, 240], .035);   // halo and the streak a lens would add
  const k = clamp((q - .15) / .8) ** 1.3; if (k) { g.save(); g.globalCompositeOperation = 'screen'; g.translate(x, y); g.scale(1430 * k, 970 * k); const G2 = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [p, a] of [[0, 1], [.58, 1], [.76, .8], [.9, .32], [1, 0]]) G2.addColorStop(p, `rgba(255,255,255,${a})`); g.fillStyle = G2; g.fillRect(-1, -1, 2, 2); g.restore(); }
  g.globalCompositeOperation = 'source-over';
}
function add(draw, a) { g.globalCompositeOperation = 'lighter'; while (a > .01) { g.globalAlpha = Math.min(1, a); draw(); a -= 1; } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
const layer = (p, a) => add(() => g.drawImage(p, 0, 0, W, H), a);
let ghost, gv, cur = null, V = '';
function snapshot(now) { res(); drawBlack(); drawShelf(now); gv = { ...view }; if (!ghost || ghost.width !== cv.width || ghost.height !== cv.height) ghost = canvas(cv.width, cv.height); ghost.getContext('2d').drawImage(cv, 0, 0); }
function drawClose(now) {
  g.imageSmoothingQuality = 'high'; const n = cur.n.slice(4);
  if (mode === 'zoom') {      // the camera flies in: rendered stops along the way, lined up on the box and dissolved into each other
    const e = ss(T); frame(e); g.imageSmoothingQuality = 'low'; const at = [0, ...KEYS, 1], i = Math.min(at.length - 2, Math.floor(T * (at.length - 1) + 1e-6)), f = clamp((T - at[i]) / (at[i + 1] - at[i]));
    const pose = k => align(n, at[k], T), shelf = a => { g.save(); g.globalAlpha = a; pose(0); g.drawImage(ghost, -gv.x / gv.s, -gv.y / gv.s, ghost.width / gv.s, ghost.height / gv.s); g.restore(); };
    if (!i) shelf(1);
    if (FLIGHT && !FLIGHT.lost) { const a = Math.max(1, i), p = FLIGHT.draw(a, i ? f : 0, fit(n, T, at[a]), fit(n, at[a], at[a + 1]), view, cv.width, cv.height, W, H, MOVES[n], !i); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = i ? 1 : f; g.drawImage(p, 0, 0); g.restore(); }
    else { if (i) { g.save(); pose(i); cel(g, 'film', i - 1, 0, 0, W, H); g.restore(); } if (f > .02) { g.save(); g.globalAlpha = f; pose(i + 1); i + 1 === at.length - 1 ? g.drawImage(im.end, 0, 0, W, H) : cel(g, 'film', i, 0, 0, W, H); g.restore(); } }
    veil = i ? 1 - ss((T - .3) / .45) : 0; if (veil > .01) { const A = flight(n, T); g.globalAlpha = veil; [...BALLS.map(b => [b.y, () => drawBall(b, A)]), ...DROPS.map(o => [o.f ? o.f.p[1] : o.d, () => drawDrop(o, now, A)])].sort((a, b) => b[0] - a[0]).forEach(l => l[1]()); g.globalAlpha = 1; } veil = 1;      // loose things are not in the film: they are placed by the same camera and fade as it gets close
    const old = 1 - ss((T - .03) / .09); if (i && old > .01) shelf(old); return;
  }
  frame(1); const push = mode === 'peel' ? peel * .018 : .018 * (1 - ss(clock / .5)) + (clock < HOLD ? .006 * Math.sin(clock * 90) * (clock / HOLD) : 0) - (clock > HOLD ? .012 * Math.exp(-(clock - HOLD) * 7) : 0);
  g.translate(W / 2, 560 - nudge * 14); g.scale(1 + push, 1 + push); g.translate(-W / 2, -560); g.drawImage(im.close, 0, 0, W, H);                                 // leaning in while you pull
  if (mode === 'peel') { part(g, 'peel' + V, Math.round(peel * 29)); glow(1200, mix(760, 520, peel), 170 + 330 * peel, .5 * peel * peel, 'screen', [255, 206, 140], .5); if (peel > .3) dust(now / 1000, (peel - .3) * .35); bars(); return; }
  const i = Math.round(clamp(T) * 29), I = light(clock) * mix(1, .62, ss((slide > 0 ? 1 - slide : P) * 1.3)); layer(im.light, I * .5 * SPILL[i]); part(g, 'opena' + V, i); if (SPILL[i] > .01) add(() => part(g, 'openl' + V, i), I * .33); { const t = g.getTransform(); bars(); g.setTransform(t); } drawGlare(clock, glare, now); if (!settled || slide > 0) paper(now);
}
function bars() { if (view.y > 4) { g.setTransform(view.s, 0, 0, view.s, view.x, view.y); const m = 190; for (const [a, b, y] of [[0, m, -4], [H, H - m, H - m]]) { const G = g.createLinearGradient(0, a, 0, b); G.addColorStop(0, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, y, W, m + 4); } } }

// ---------------------------------------------------------------- loop
const drawBlack = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); };
function tick(now) {
  raf = 0; const ms = now - last, dt = Math.min(.05, ms / 1000 || .016); last = now; let busy = false; if (mode === 'load') return;
  if (run > 4 && ms > 4) tempo(Math.min(ms, 80));
  res();
  drawBlack();
  if (mode === 'shelf' || mode === 'fetch') {
    if (S > .01) rising = true; if (rising && rise < 1) { rise = Math.min(1, rise + dt / 1.3); busy = true; if (rise >= 1) keys(); }
    for (const b of BALLS) if (stepBall(b, dt)) busy = true; for (const o of DROPS) if (stepDrop(o, dt, now)) busy = true;
    for (const o of OBJ) { if (o.box) { const to = hover === o ? 1 : 0; if (Math.abs(to - o.lift) > .002) { o.lift += (to - o.lift) * (1 - Math.exp(-dt * 14)); busy = true; } else o.lift = to; } if (now - o.t < 1900) busy = true; }
    if (now - flash < 450 || LAMPS.some(l => now < lamp[l].flick + 60)) busy = true; drawShelf(now); if (fallen() !== tick.n) { tick.n = fallen(); tidyUp(); }
  } else {
    if (mode === 'zoom') { for (const b of BALLS) stepBall(b, dt); for (const o of DROPS) stepDrop(o, dt, now); T = clamp(T + dt * dir / 1.05); if (dir > 0 && T >= 1) { mode = 'peel'; peel = peelTo = 0; busy = true; hint(); setTimeout(() => { if (cur && dir > 0 && mode === 'peel') { firstView(); page(PROJECTS[cur.n]); } }, 160); } else if (dir < 0 && T <= 0) { mode = 'shelf'; empty(); tidyUp(); document.documentElement.classList.remove('lock'); keys(); } }
    if (mode === 'peel') {
      if (dir < 0) { peelTo = 0; lay = Math.max(0, lay - dt / .95); peel = lay * lay * (3 - 2 * lay); if (lay <= 0) { mode = 'zoom'; T = 1; click('cardboard', .8, 1.2); } } else if (auto) peelTo = Math.min(1, peelTo + dt / 1.3);
      const was = peel, grip = .5 + .5 * Math.sin(peel * 95);                                                                    // tape lets go in small steps
      if (dir > 0) peel += (peelTo - peel) * (1 - Math.exp(-dt * (drag ? 18 + 20 * grip : 11 + 12 * grip))); if (dir > 0 && Math.abs(peelTo - peel) < .002) peel = peelTo; const v = Math.abs(peel - was) / dt * (dir < 0 ? .5 : 1); nudge += ((dir < 0 ? -.4 * peel : clamp((peelTo - peel) * 5, -1, 1)) - nudge) * .25; tapeSound(v > .02 && !lure.on ? dir < 0 ? .06 : .1 + v * .55 : 0);
      if (peel > .06) $('#hint').style.opacity = 0; if (dir > 0 && peel > .93 && !whole[V]) { peel = Math.min(peel, .96); busy = true; } if (dir > 0 && peel > .93 && whole[V]) { firstView(); page(PROJECTS[cur.n]); mode = 'open'; T = clock = glare = P = lastP = 0; settled = hurry = false; auto = false; drag = null; cv.style.cursor = ''; tapeCut(); navigator.vibrate?.(18); } if (peel !== was || auto || dir < 0 || Math.abs(nudge) > .01 || peel > .3) busy = true;
    }
    if (mode === 'open') {
      nudge *= .8; if (!settled && slide <= 0) {
        if (dir > 0) { clock += dt; T = flapsAt(clock); if (clock > OUT) { P = Math.min(1, P + dt / (hurry ? .55 : SLOW)); $('#sheet').classList.toggle('near', P > .3); if (P > .3) soft(true); } if (P >= 1) sheet(true); }
        else if (P > 0) { P = Math.max(0, P - dt / IN); if (P < .75) soft(false); } else { clock = Math.min(clock, 1.05) - dt * 1.05; T = flapsAt(clock); if (clock <= 0) { mode = 'peel'; peel = lay = 1; clock = 0; click('cardboard', .7); } }
      }
      glare = .52 * ss((clock - .36) / .5) * mix(1, .45, ss(P * 1.15)); lastP = P; if (settled) glare = .52 * mix(1, .45, 1 - slide);
      if (slide > 0) { slip(dt); busy = true; }
    }
    if (mode === 'zoom' || mode === 'open' && !settled || dir < 0 && mode !== 'shelf') busy = true; if (mode === 'shelf') { drawBlack(); drawShelf(now); } else drawClose(now); if (soft.due) shootHaze();
  }
  run = busy ? run + 1 : 0; if (busy) wake(); else if (ease < 1 && !crisp) { clearTimeout(still_); still_ = setTimeout(() => { if (!raf) { crisp = true; tick(performance.now()); crisp = false; } }, 220); }
}
function hint() { const [x, y] = toPage(W * .5 + 84, 985), h = $('#hint'); h.style.left = Math.min(x, innerWidth - h.offsetWidth - 10) + 'px'; h.style.top = y + 'px'; h.style.opacity = 1; lure.n = 0; lure(); }
let press = 0; const grown = o => new Promise(ok => { const t = performance.now(), w = setInterval(() => { if (o.lift > .97 || performance.now() - t > 600) { clearInterval(w); setTimeout(ok, 90); } }, 16); });
function openBox(o, now, sure) {
  if (!sure && (S < .985 || past > 6)) { openBox.next = o; scrollTo({ top: Math.ceil(REST()) + 2, behavior: 'smooth' }); const w = setInterval(() => { if (S >= .985 && past <= 6) { clearInterval(w); if (openBox.next === o && mode === 'shelf') openBox(o, performance.now()); } }, 60); setTimeout(() => { clearInterval(w); if (openBox.next === o && mode === 'shelf') { scrollTo(0, Math.ceil(REST()) + 1); scrolled(); openBox(o, performance.now(), true); } }, 1600); return; }
  const p = PROJECTS[o.n]; openBox.next = null; side = (o.x + o.w / 2) / W * 2 - 1; click('cardboard'); side = 0; mode = 'fetch'; const slow = setTimeout(() => { const [x, y] = toPage(o.x + o.w / 2, o.y - 24); bubble(say.wait, x, y); }, 350);
  if (FINGER.matches) { clearTimeout(press); hover = o; wake(); }
  Promise.all([bring(o), FINGER.matches && grown(o)]).then(() => {
    cur = o; clearTimeout(slow); clearTimeout(talk.t); $('#say').style.opacity = 0; now = performance.now(); fill(p); V = p.blue ? 'b' : ''; snapshot(now); hover = null; OBJ.forEach(q => { q.lift = 0; q.t = -9e9; }); document.documentElement.classList.add('lock'); dir = 1; T = glare = clock = P = lastP = slide = pull = 0; settled = hurry = false; mode = 'zoom'; auto = false; tidyUp(); cv.style.cursor = ''; last = now; wake();
  }).catch(() => { clearTimeout(slow); near = null; $('#say').style.opacity = 0; mode = 'shelf'; wake(); });      // a picture did not arrive: stay on the shelf
}
// ---------------------------------------------------------------- the paper: out of the box, onto the screen, and back
const place = () => { const r = $('#sheet').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
function paper(now) { if (!PAPER || !PAPER.ready()) return; const [x0, y0] = toPage(570, 757), [x1, y1] = toPage(1812, 765), p = slide > 0 ? 1 : P; PAPER.draw(p, place(), { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: (x1 - x0) * .74, slope: (y1 - y0) / (x1 - x0) }, clamp(light(clock) * .6), slide); }
function sheet(on) {
  const s = $('#sheet'); s.classList.toggle('on', on); if (!on) s.classList.remove('near'); s.inert = !on; settled = on;
  if (on) { P = 1; s.classList.toggle('last', !!PROJECTS[cur.n].doodle); soft(true); $('#page').scrollTop = rest = 0; halt(); edge.on = false; edge.last = performance.now(); tint(); slider(); $('#page').focus({ preventScroll: true }); setTimeout(() => { if (settled && slide <= 0) { PAPER?.clear(); wake(); } }, 420); }
}
// While a project is open the shelf behind it is out of focus and darker. One small softened copy, made once: nothing to redraw while you read.
const haze = $('#haze'); function soft(on) {
  if (on) return void (soft.on || (soft.due = true)); soft.due = false; if (soft.on) { soft.on = false; haze.classList.remove('on'); }
}
function shootHaze() {      // called when the picture behind is complete
  soft.due = false; soft.on = true; haze.classList.add('on');
  const w = haze.width = Math.ceil(innerWidth / 7), v = haze.height = Math.ceil(innerHeight / 7), k = haze.getContext('2d'), c = canvas(w, v), q = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(cv, 0, 0, w, v);
  for (const d of [1, 1.6, 2.6, 1]) { q.globalAlpha = 1; q.drawImage(haze, 0, 0); let n = 1; for (let a = 0; a < 6.2; a += .785) { q.globalAlpha = 1 / ++n; q.drawImage(haze, Math.cos(a) * d, Math.sin(a) * d); } k.drawImage(c, 0, 0); }
  k.fillStyle = 'rgba(0,0,0,.42)'; k.fillRect(0, 0, w, v);
}
// the scroll bar on the right edge of a project: always visible, so you see there is more below
const bar = $('#bar'), knob = bar.firstElementChild; let held = null;
function slider() {
  const p = $('#page'), h = bar.clientHeight, max = p.scrollHeight - p.clientHeight; bar.classList.toggle('on', max > 8); if (max <= 8) return;
  const k = Math.max(48, h * p.clientHeight / p.scrollHeight), at = clamp(p.scrollTop / max); knob.style.height = k + 'px'; knob.style.transform = `translateY(${at * (h - k)}px)`; bar.setAttribute('aria-valuenow', Math.round(at * 100)); slider.k = k; slider.max = max;
}
$('#page').addEventListener('scroll', () => { slider(); $('#sheet').classList.toggle('last', atEdge()); }, { passive: true }); let printed = ''; const inkOf = when => cur.n + when + Math.round(place().w) + 'x' + Math.round(place().h);
$('#page').addEventListener('scroll', () => { const p = $('#page'); if (!settled || slide > 0 || !PAPER || !cur || PROJECTS[cur.n].doodle || p.scrollTop + p.clientHeight < p.scrollHeight - innerHeight * .6) return; clearTimeout(edge.pre); edge.pre = setTimeout(() => { if (settled && slide <= 0 && printed !== inkOf('last')) { PAPER.clear(); lastView(); } }, 60); }, { passive: true }); new ResizeObserver(slider).observe($('#page')); new ResizeObserver(slider).observe($('#files'));
bar.addEventListener('pointerdown', e => { if (slide > 0) return; e.preventDefault(); const r = bar.getBoundingClientRect(), t = knob.getBoundingClientRect(), y = e.clientY; if (y < t.top || y > t.bottom) $('#page').scrollTop = clamp((y - r.top - slider.k / 2) / (r.height - slider.k)) * slider.max; held = { y, top: $('#page').scrollTop }; bar.setPointerCapture(e.pointerId); bar.classList.add('held'); });
bar.addEventListener('pointermove', e => { if (held) $('#page').scrollTop = held.top + (e.clientY - held.y) / (bar.clientHeight - slider.k) * slider.max; });
for (const n of ['pointerup', 'pointercancel']) bar.addEventListener(n, () => { held = null; bar.classList.remove('held'); edge.last = performance.now(); });
bar.addEventListener('wheel', e => { e.preventDefault(); const d = e.deltaY * (e.deltaMode ? 24 : 1); if (!shove(d, performance.now())) $('#page').scrollTop += d; }, { passive: false });
const imgs = {}, WIDTHS = [367, 600, 760, 880], wide = () => place().w >= 900, near_ = (l, v) => l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); function shot(when) {      // a picture of the page's first or last screen, from the closest window
  const k = cur && PROJECTS[cur.n], r = place(), n = wide() ? 'wide' : near_(WIDTHS, r.w); if (!k?.page) return null; const u = `img/${when}/${k.page}-${n}.webp`; imgs[u] ||= picture(u).then(i => imgs[u] = i); return imgs[u];
}
const withStrip = (c, r) => {      // the strip is on the paper too, so it does not blink away when the sheet starts to roll
  const b = $('#leave'), z = b.offsetHeight; if (!z) return c; const o = withStrip.c ||= canvas(1, 1), k = o.getContext('2d'), d = c.width / r.w, a = b.querySelector('svg').getBoundingClientRect(), t = b.querySelector('span').getBoundingClientRect(), f = getComputedStyle(b); o.width = c.width; o.height = c.height; k.drawImage(c, 0, 0); k.setTransform(d, 0, 0, d, 0, 0);
  k.fillStyle = f.backgroundColor; k.fillRect(0, r.h - z, r.w, z); k.fillStyle = k.strokeStyle = f.color; k.font = `${f.fontWeight} ${f.fontSize} Inktrap, monospace`; k.textBaseline = 'middle'; k.fillText(say.leave, t.left - r.x, r.h - z / 2); k.lineWidth = 2.4; k.lineCap = k.lineJoin = 'round'; k.translate(a.left - r.x, r.h - z / 2 - a.height / 2); k.stroke(new Path2D('M3 10l6-6 6 6M9 4v13')); return o;
};
function firstView() {      // the page's own first screen, printed on the paper
  const r = place(), k = cur && PROJECTS[cur.n]; printed = ''; if (!PAPER || !k) return; if (k.doodle) return PAPER.print(withStrip($('#doodle'), r), r.w, r.h);
  const i = shot('first'), go = i => cur && PROJECTS[cur.n] === k && i.width && (wide() ? PAPER.print(i, i.width, i.height) : PAPER.print(i, r.w, r.h)); i.width ? go(i) : i.then(go); shot('last');
}
const tail = canvas(1, 1); function lastView() {      // what is on screen at the end of the page: its last part and the small line under it
  if (!PAPER || !cur) return; if (PROJECTS[cur.n].doodle) return firstView(); if (printed === inkOf('last')) return; const r = place(), d = Math.min(devicePixelRatio || 1, 1.5), i = shot('last'), e = $('#end'), z = wide() ? 0 : e.offsetHeight, k = tail.getContext('2d'), c = getComputedStyle(e);
  tail.width = r.w * d; tail.height = r.h * d; k.scale(d, d); k.fillStyle = c.backgroundColor; k.fillRect(0, 0, r.w, r.h); if (i?.width) { const h = wide() ? r.h - z : i.height / i.width * r.w; k.drawImage(i, 0, r.h - z - h, r.w, h); }
  k.fillStyle = c.backgroundColor; k.fillRect(0, r.h - z, r.w, z); k.fillStyle = c.color; k.font = `${c.fontWeight} ${c.fontSize} Inktrap, monospace`; k.textAlign = 'center'; k.textBaseline = 'middle'; if (z) k.fillText(say.end, r.w / 2, r.h - z / 2); PAPER.print(tail, r.w, r.h); printed = i?.width ? inkOf('last') : '';
}
function tint() {      // the small line takes the colours of the page above it
  if (PROJECTS[cur.n].doodle) { $('#end').style.cssText = ''; return; }
  let b = 'rgb(246,244,239)'; try { const D = $('#files iframe').contentDocument, W2 = D.defaultView; for (const n of [D.body.lastElementChild, D.body, D.documentElement]) { const c = n && W2.getComputedStyle(n).backgroundColor; if (c && !/, 0\)$|transparent/.test(c)) { b = c; break; } } } catch {}
  const [x, y, z] = b.match(/[\d.]+/g).map(Number), e = $('#end'); e.style.backgroundColor = b; e.style.color = x * .3 + y * .59 + z * .11 > 120 ? 'rgb(70,70,66)' : 'rgb(190,190,184)';
}
// Scrolling on at the end of the page rolls the sheet up by itself, from the bottom, and drops it into the box. Scrolling the other way at any moment unrolls it again.
const ROLL = 1.3, edge = { on: false, sum: 0, turn: 0, last: 0, low: 1e9, armed: false, touch: null }; let pull = 0, speed = 0;
function atEdge() { const p = $('#page'); return p.scrollTop + p.clientHeight >= p.scrollHeight - 2; }
function rollUp(print) { if (!settled || pull > 0) return; if (!PAPER) return shut(); /* no 3D in this browser: the page simply goes back */ print(); pull = 1; speed = .1; if (slide <= 0) slide = .0005; edge.sum = edge.turn = 0; edge.on = false; $('#sheet').classList.add('lifted'); $('#say').style.opacity = 0; wake(); }
function shove(dy, now, held) {
  if (!dy) return false;
  if (mode === 'open' && dir < 0 && !settled) { edge.turn = dy < 0 ? edge.turn - dy : 0; if (edge.turn > 50) { edge.turn = 0; dir = 1; hurry = true; firstView(); wake(); } return true; }      // changed your mind while the box was closing
  if (!settled) return false;
  if (slide > 0) { if (dy * pull < 0) { edge.turn += Math.abs(dy); if (edge.turn > 14) { pull = -pull; edge.turn = 0; } } else { edge.turn = 0; speed = Math.min(2.2, speed + Math.abs(dy) * .0011); } wake(); return true; }
  if (dy <= 0 || !atEdge()) { edge.on = false; edge.last = now; return false; }
  if (!edge.on) { edge.on = true; edge.sum = 0; edge.low = 1e9; edge.armed = held || now - edge.last > 140; }      // the glide that brought you to the end does not count as a new push
  if (now - edge.last > 140 || dy > edge.low * 1.7 + 5) edge.armed = true; edge.low = Math.min(edge.low, dy); edge.last = now;
  if (edge.armed) { edge.sum += dy; if (edge.sum > (held ? 12 : 3)) rollUp(lastView); } return true;
}
function slip(dt) {
  speed += (1 - speed) * (1 - Math.exp(-dt * 5)); slide += pull * speed * dt / ROLL; soft(slide < .42);
  if (slide >= 1) { slide = pull = 0; P = lastP = 0; shut(true); } else if (slide <= 0) { slide = pull = 0; $('#sheet').classList.remove('lifted'); setTimeout(() => settled && slide <= 0 && PAPER && PAPER.clear(), 180); }
}
let stops = [], rest = 0, gliding = 0, finger = false, wait_ = 0;
const halt = () => { cancelAnimationFrame(gliding); gliding = 0; };
function glide(to) { const p = $('#page'), a = p.scrollTop, b = Math.min(to, p.scrollHeight - p.clientHeight), d = b - a; halt(); rest = b; if (Math.abs(d) < 2) return; if (CALM) return void (p.scrollTop = b); const t0 = performance.now(), T = clamp(260 + Math.abs(d) * .45, 260, 620);
  const go = now => { const t = clamp((now - t0) / T); p.scrollTop = a + d * (1 - (1 - t) ** 3); gliding = t < 1 && settled && slide <= 0 ? requestAnimationFrame(go) : 0; }; gliding = requestAnimationFrame(go); }
$('#page').addEventListener('scroll', () => { rest = $('#page').scrollTop; }, { passive: true });
addEventListener('keydown', e => { const k = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!k || !settled || slide > 0 || !stops.length) return; const p = $('#page'); e.preventDefault(); halt(); if (e.key[0] === 'A') p.scrollTop += k * 80; else glide(Math.max(0, p.scrollTop + k * p.clientHeight)); });
const touchEdge = (type, y) => { if (type === 'touchstart') { finger = true; halt(); } else if (type !== 'touchmove') { finger = false; } const now = performance.now(); if (type === 'touchstart') edge.touch = { y }; else if (type === 'touchmove' && edge.touch) { const dy = edge.touch.y - y; edge.touch.y = y; shove(dy, now, true); } else { edge.touch = null; edge.last = now; } };
$('#page').addEventListener('wheel', e => { if (e.ctrlKey) return; if (shove(e.deltaY * (e.deltaMode ? 24 : 1), performance.now())) e.preventDefault(); }, { passive: false });
for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) $('#page').addEventListener(n, e => { touchEdge(n, (e.touches[0] || e.changedTouches[0]).screenY); if (slide > 0 && e.cancelable) e.preventDefault(); }, { passive: false });
function closeBox() { if (settled && dir > 0 && PAPER) { audio(); if (pull < 0) pull = 1; else rollUp(atEdge() ? lastView : firstView); return; } shut(); }
function shut(rolled) {
  if (dir < 0 || mode === 'shelf' || mode === 'load' || mode === 'fetch') return; audio(); const was = settled; sheet(false); $('#sheet').classList.remove('lifted'); if (rolled) PAPER?.clear(); $('#say').style.opacity = 0; dir = -1; auto = false; drag = null; hover = null; hurry = false; edge.turn = 0;
  lay = clamp(peel); { const m = mode; mode = 'shelf'; const t = performance.now(); snapshot(t); mode = m; drawBlack(); drawClose(t); } $('#hint').style.opacity = 0; last = performance.now(); if (was && !PAPER) P = 0; wake();
}
const impatient = () => { if (mode === 'open' && dir > 0 && !settled && P > .05) hurry = true; };

// ---------------------------------------------------------------- project page inside the box
let filled; function fill(p) { $('#end').classList.toggle('over', !!p.doodle); $('#draw').hidden = !p.doodle; if (p.doodle) drawDoodle(); }
function page(p) { const f = $('#files'); if (filled === p && (f.firstChild || !p.page)) return; filled = p; f.textContent = ''; if (p.page) { const i = document.createElement('iframe'); i.src = `projects/${p.page}/page.html${VER}#vh=${Math.round(place().h)}`; i.title = p.name; i.scrolling = 'no'; i.allow = 'autoplay; fullscreen'; f.append(i); } }
let ahead_ = 0; function ahead() {      // one after another, from the top
  clearTimeout(ahead_); ahead_ = setTimeout(async () => { if (!settled) return ahead(); const f = $('#files iframe'); try { for (const i of f.contentDocument.querySelectorAll('img[loading=lazy]')) { if (!f.isConnected) return; i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); setTimeout(r, 8000); }); } } catch {} }, 500);
}
function empty() { soft(false); stops = []; $('#files').textContent = ''; filled = null; }      // the box is shut: stop films and sounds
addEventListener('message', e => {
  const i = $('#files iframe'), m = e.data; if (!i || e.source !== i.contentWindow || !m) return;
  if (m.boxPage === 'close') closeBox(); else if (m.boxPage > 0) i.style.height = Math.min(60000, Math.ceil(m.boxPage)) + 'px';
  if (m.boxPage > 0) { ahead(); const old = stops, y = rest; stops = m.stops || []; if (y > 0 && old.length > 1 && stops.length === old.length && stops[1] !== old[1] && settled && slide <= 0) { halt(); $('#page').scrollTop = y * stops[1] / old[1]; } } if (Math.abs(m.boxWheel) > 2) halt(); if (m.boxWheel) shove(m.boxWheel, performance.now()); if (m.boxTouch) touchEdge(m.boxTouch, m.y); if (m.boxScroll != null) $('#page').scrollTo({ top: i.offsetTop + m.boxScroll, behavior: CALM ? 'auto' : 'smooth' });
  if (m.boxKey) dispatchEvent(new KeyboardEvent('keydown', { key: m.boxKey, cancelable: true }));
});

// ---- the empty box: a blank sheet and four pens. What you draw stays in the box
const ink = { all: [], now: null, pen: '#111' }; try { ink.all = JSON.parse(localStorage.getItem('box-drawing') || '[]'); } catch {}
function drawDoodle() {
  const c = $('#doodle'), r = place(), d = Math.min(devicePixelRatio || 1, 2), k = c.getContext('2d'), w = r.w, h = r.h, f = Math.min(64, w * .066); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } k.setTransform(d, 0, 0, d, 0, 0); k.fillStyle = '#f6f4ef'; k.fillRect(0, 0, w, h);
  k.fillStyle = '#111'; k.textAlign = 'left'; k.font = `700 ${f}px Inktrap, monospace`; k.fillText(say.empty[0], w * .06, h * .07 + f, w * .88); let y = h * .07 + f; for (const [i, z] of [[1, .5], [2, .34]]) { const p = Math.min(Math.max(14, f * z), w * .88 / (say.empty[i].length * .602)); y += p * (i > 1 ? 1.9 : 1.55) + (i > 1 ? 0 : f * .12); k.font = `${i > 1 ? 500 : 700} ${p}px Inktrap, monospace`; k.fillText(say.empty[i], w * .06, y); }
  k.lineCap = k.lineJoin = 'round'; for (const s of ink.all) stroke(k, s, w, h);
}
function stroke(k, s, w, h) { const p = s.p; k.strokeStyle = s.c; k.lineWidth = s.w * w; k.beginPath(); k.moveTo(p[0][0] * w, p[0][1] * w); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; k.quadraticCurveTo(a[0] * w, a[1] * w, (a[0] + b[0]) / 2 * w, (a[1] + b[1]) / 2 * w); } k.lineTo(p.at(-1)[0] * w, p.at(-1)[1] * w + .1); k.stroke(); }
{
  const c = $('#doodle'), at = e => { const r = c.getBoundingClientRect(); return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.width).toFixed(4)]; }, keep = () => { try { localStorage.setItem('box-drawing', JSON.stringify(ink.all.slice(-160))); } catch {} };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) c.addEventListener(n, e => { if (ink.now || at(e.touches[0] || e.changedTouches[0])[1] * c.clientWidth > c.clientHeight * .24 && !edge.touch) e.stopPropagation(); }, { passive: true });      // a finger draws; from the words at the top it pulls the sheet instead
  c.addEventListener('pointerdown', e => { if (!settled || e.pointerType === 'touch' && at(e)[1] * c.clientWidth < c.clientHeight * .24) return; audio(); c.setPointerCapture(e.pointerId); ink.now = { c: ink.pen, w: .0055, p: [at(e)] }; ink.all.push(ink.now); drawDoodle(); });
  c.addEventListener('pointermove', e => { if (!ink.now) return; for (const q of e.getCoalescedEvents?.() || [e]) ink.now.p.push(at(q)); drawDoodle(); penSound(1); }); const stop = () => { if (ink.now) { ink.now = null; keep(); penSound(0); } }; c.addEventListener('pointerup', stop); c.addEventListener('pointercancel', stop);
  for (const b of document.querySelectorAll('#pens button[data-c]')) b.onclick = () => { ink.pen = b.dataset.c; document.querySelectorAll('#pens button').forEach(q => q.setAttribute('aria-pressed', q === b)); click('wood', .4, 1.5); };
  { const b = $('#leave'); let y = null; b.onclick = () => { if (settled && pull <= 0) closeBox(); }; b.onpointerdown = e => { y = e.clientY; }; b.onpointerup = e => { if (y !== null && Math.abs(e.clientY - y) < 12) b.onclick(); y = null; }; b.onpointercancel = () => { y = null; }; }      // the lift of the finger counts by itself: some browsers swallow the click right after a swipe
  $('#wipe').onclick = () => { ink.all = []; keep(); drawDoodle(); click('paper', .8); };
}

// ---------------------------------------------------------------- pointer and keys
const hitBall = (x, y) => [...BALLS].reverse().find(b => { const [a, c, k] = project([b.x, b.y, b.z]); return Math.hypot(a - x, c - y) < b.r * k + 7; });
const hitFallen = (x, y) => DROPS.find(o => { if (!o.f || o.f.back != null) return; const [a, c, k] = project(o.f.p); return Math.hypot(a - x, c - y) < Math.max(o.hw, o.hh) * k * (o.f.broken ? 1.3 : .9); });
const under = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return null; const v = ids[(Math.floor(y / 3) * 800 + Math.floor(x / 3)) * 4], o = v ? OBJ[v - 1] : null; return o && !o.f ? o : null; };
const hitObj = (x, y) => { let o = under(x, y); if (o) return o; for (const r of [7, 14]) for (let a = 0; a < 6.2; a += .785) if (o = under(x + Math.cos(a) * r, y + Math.sin(a) * r)) return o; return null; };   // thin things get a little margin
cv.addEventListener('pointermove', e => {
  const [x, y] = toStage(e);
  if (mode === 'shelf') { const b = hitBall(x, y) || hitFallen(x, y), o = b ? null : hitObj(x, y); cv.style.cursor = b || o ? 'pointer' : ''; const h = o && o.box ? o : null; if (h !== hover && e.pointerType !== 'touch') { hover = h; clearTimeout(bring.t); if (h) bring.t = setTimeout(() => { if (hover === h && mode === 'shelf') bring(h).catch(() => {}); }, 180); wake(); } }
  if (mode === 'open' && settled && e.pointerType !== 'touch') { cv.style.cursor = 'pointer'; bubble(say.back, e.clientX, e.clientY - 18); }
  if (mode === 'peel' && dir > 0) { if (drag) { const up = drag.y - e.clientY, ms = Math.max(1, e.timeStamp - drag.at); drag.v += ((drag.last - e.clientY) / ms * 1000 / innerHeight - drag.v) * .4; drag.at = e.timeStamp; drag.last = e.clientY; drag.far = Math.max(drag.far, Math.abs(up)); const k = up / (innerHeight * .4); peelTo = clamp(drag.p + (drag.p < .05 && k < .06 ? k * .45 : k - (drag.p < .05 ? .033 : 0))); wake(); } else cv.style.cursor = onTape(x, y) ? 'grab' : 'zoom-out'; }      // the first bit sticks
});
const onTape = (x, y) => Math.abs(x - 1195) < 190 && y > 250 && y < 1130;
// Pull anywhere on the box. It follows the hand; when you let go, the speed of the hand decides: a quick flick is enough to finish it, a small tug springs back.
cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || mode !== 'shelf' || !e.isPrimary) return; const [x, y] = toStage(e), o = hitBall(x, y) || hitFallen(x, y) ? null : hitObj(x, y) || nearBox(x, y); clearTimeout(press); if (o && o.box) press = setTimeout(() => { if (mode === 'shelf') { hover = o; bring(o).catch(() => {}); wake(); } }, 70); });      // 70 ms: a finger that only scrolls leaves the boxes alone
cv.addEventListener('pointerdown', e => { audio(); if (mode !== 'peel' || dir < 0) return; const [x, y] = toStage(e); calm(); drag = { y: e.clientY, p: peel, on: onTape(x, y), far: 0, v: 0, at: e.timeStamp, last: e.clientY }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; auto = false; });
cv.addEventListener('click', e => {
  audio(); const [x, y] = toStage(e), now = performance.now(); side = x / W * 2 - 1; if (mode === 'open' && dir > 0 && settled) return closeBox(); impatient(); if (mode !== 'shelf') return;
  const b = hitBall(x, y); if (b) { click(b.kind === 'basket' ? 'rubber' : 'felt', .9); if (b.on) push(b); else { b.run = true; b.vz = b.kind === 'basket' ? 3.1 : 2.4; b.vx += rnd(-.35, .35); b.vy += rnd(-.2, .25); } return wake(); }
  const l = hitFallen(x, y); if (l) { click(l.m, .8); if (!l.f.broken) { l.f.rest = false; l.f.v = [rnd(-.3, .3), rnd(-.15, .15), 1.9]; l.f.w = rnd(-4, 4); } return wake(); }
  const o = hitObj(x, y) || nearBox(x, y); if (o) o.box ? openBox(o, now) : o.drop ? drop(o, now) : touch(o, now);
});
// a fingertip is wider than the gap beside a box: a tap that lands just next to one still means that box
const nearBox = (x, y) => { if (!FINGER.matches) return null; const m = 9 * view.d / view.s; let best = null, d = m; for (const o of BOXES) { const q = Math.hypot(Math.max(o.x - x, 0, x - o.x - o.w), Math.max(o.y - y, 0, y - o.y - o.h)); if (q < d) { d = q; best = o; } } return best; };
const letGo = e => { if (!drag) return; const d = drag; drag = null; cv.style.cursor = 'grab'; if (mode !== 'peel' || dir < 0) return; if (d.far < 6 && !d.on && e?.type === 'pointerup') return closeBox(); peelTo = peelTo + (performance.now() - d.at < 90 || (e && e.timeStamp - d.at < 90) ? d.v * .28 : 0) > .5 ? 1 : 0; if (d.far < 6) lure(200); wake(); };
// nobody pulled yet: the loose corner lifts by itself a few times, without a sound
function lure(wait = 1500) { clearTimeout(lure.t); lure.t = setTimeout(() => { if (mode !== 'peel' || dir < 0 || drag || auto || peelTo > .02) return; lure.on = true; peelTo = .055; wake(); setTimeout(() => { if (!drag && !auto && lure.on) { peelTo = 0; wake(); } }, 260); setTimeout(() => { lure.on = false; }, 900); if ((lure.n = (lure.n || 0) + 1) < 4) lure(2600); }, wait); }
function calm() { clearTimeout(lure.t); lure.on = false; }
cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', letGo); cv.addEventListener('pointerleave', () => { clearTimeout(press); if (settled) $('#say').style.opacity = 0; if (hover && mode !== 'fetch') { hover = null; wake(); } });
addEventListener('keydown', e => { if (e.key === 'Escape') closeBox(); if ((e.key === 'Enter' || e.key === ' ') && mode === 'peel' && dir > 0) { audio(); calm(); auto = true; peelTo = peel; e.preventDefault(); wake(); } });
$('#shut').onclick = () => closeBox(); addEventListener('wheel', e => { impatient(); if (mode === 'open' && dir < 0) shove(e.deltaY, performance.now()); }, { passive: true });

function speak() {      // put the chosen language on the page
  $('#hint b').textContent = say.pull[0]; $('#hint small').textContent = say.pull[1]; $('#tidy').textContent = say.tidyUp; $('#shut').textContent = say.back; $('#end').textContent = say.end; $('#wipe').textContent = say.wipe; $('#leave span').textContent = say.leave; $('#loadt').textContent = say.load; document.documentElement.lang = say === WORDS.tr ? 'tr' : 'en'; keys();
}
speak();
function keys() { if (mode !== 'shelf') return; frame(0); $('#keys').textContent = ''; for (const o of BOXES) { const b = document.createElement('button'), [x, y] = toPage(o.x, o.y), k = view.s / view.d; b.setAttribute('aria-label', say.open + PROJECTS[o.n].name); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: o.w * k + 'px', height: o.h * k + 'px' }); b.onfocus = () => { hover = o; bring(o).catch(() => {}); wake(); }; b.onblur = () => { hover = null; wake(); }; b.onclick = () => { if (mode === 'shelf') { audio(); openBox(o, performance.now()); } }; $('#keys').append(b); } }

// ---------------------------------------------------------------- start
(async () => {
  size(); document.fonts?.load('700 20px Inktrap').then(() => document.fonts.load('500 20px Inktrap')); const a = first(); need = a.length; const t = setInterval(() => $('#pct').textContent = Math.round(got / need * 100) + '%', 80); await Promise.all(a); clearInterval(t);
  const c = document.createElement('canvas'); c.width = 800; c.height = 500; const k = c.getContext('2d', { willReadFrequently: true }); k.imageSmoothingEnabled = false; k.drawImage(im.id, 0, 0); ids = k.getImageData(0, 0, 800, 500).data; im.id.close?.(); im._obj.close?.();
  mode = 'shelf'; size(); $('#load').classList.add('off'); setTimeout(riseUp, 5000); last = performance.now(); wake();
  LAMPS.map(l => [Math.random(), l]).sort((x, y) => x[0] - y[0]).forEach(([, l], i) => setTimeout(() => { lamp[l].on = true; lamp[l].flick = performance.now() + 380; wake(); }, 250 + i * 170));   // lamps come on one by one
  (function flicker() { setTimeout(() => { const l = lamp[Math.random() < .5 ? 'globe0' : 'mush1']; if (l.on && mode === 'shelf' && !CALM) { l.flick = performance.now() + rnd(110, 420); wake(); } flicker(); }, rnd(1600, 5200)); })();
  later();
})();
