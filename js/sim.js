/* Mô phỏng máy ảnh.
   Tính trong không gian ánh sáng tuyến tính, phối cảnh thật theo mét:
   phơi sáng (EV), vòng nhoè (CoC), góc nhìn, nhoè chuyển động, rung tay, nhiễu, flash, cân bằng trắng. */
(function () {
  'use strict';
  const W = 480, H = 320, N = W * H;
  const LIN = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  const SRGB = new Uint8ClampedArray(4097); for (let i = 0; i <= 4096; i++) { const c = i / 4096; SRGB[i] = 255 * (c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055); }

  const F = [1.2, 1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
  const T = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 160, 1 / 125, 1 / 100, 1 / 60, 1 / 50, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8, 15, 30];
  const ISO = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];
  const MM = [10, 16, 18, 24, 30, 35, 50, 56, 70, 85, 100, 135, 200, 350];
  const SENSOR = { apsc: { n: 'APS-C (Sony)', h: 15.6, crop: 1.5, noise: 1 }, ff: { n: 'Full-frame', h: 24, crop: 1, noise: .66 }, m43: { n: 'Micro Four Thirds', h: 13, crop: 2, noise: 1.3 }, phone: { n: 'Điện thoại', h: 6.9, crop: 3.5, noise: 2.3 } };
  const ts = (t) => t >= .4 ? `${Math.round(t * 10) / 10}s`.replace('.', ',') : `1/${Math.round(1 / t)}`;

  /* ev: độ sáng cảnh. sub: chủ thể tối hơn cảnh bao nhiêu stop. k: màu ánh sáng. dir: hướng sáng */
  const SCN = {
    nang: { n: 'Trưa nắng', ev: 15, sub: 0, k: 5300, dir: .8, shade: .28, sky: ['#5b97cf', '#cfe3ec'], hill: '#7f9fae', g: '#b59c72', amb: 1 },
    ram: { n: 'Bóng râm', ev: 12, sub: 0, k: 7200, dir: .25, shade: .7, sky: ['#b9c6cc', '#e6ebea'], hill: '#93a6a6', g: '#9a937f', amb: 1 },
    chieu: { n: 'Ngược nắng chiều', ev: 13, sub: -2.3, k: 4000, dir: 0, shade: 1, rim: 1, sky: ['#92a4c2', '#ffe3b4'], hill: '#a89aa6', g: '#a08c5c', amb: 1, sun: 1 },
    chua: { n: 'Trong điện chùa', ev: 6, sub: 0, k: 3200, dir: -.7, shade: .3, sky: ['#3a261c', '#5c3d29'], hill: '#4b3021', g: '#4a3224', amb: .55, lights: 'nen' },
    dem: { n: 'Phố đèn lồng đêm', ev: 5, sub: -.4, k: 3000, dir: .6, shade: .32, sky: ['#070b1c', '#1a2140'], hill: '#10162c', g: '#2b2530', amb: .4, lights: 'long' },
    xanh: { n: 'Giờ xanh thành phố', ev: 7, sub: -.6, k: 4600, dir: -.5, shade: .45, sky: ['#23407c', '#a6a2c4'], hill: '#2b3a63', g: '#3b4460', amb: .7, lights: 'pho' }
  };

  function kelvin(K) { // màu vật đen, trả về tuyến tính, chuẩn hoá theo G
    const t = K / 100; let r, g, b;
    r = t <= 66 ? 255 : 329.7 * Math.pow(t - 60, -.1332); g = t <= 66 ? 99.47 * Math.log(t) - 161.1 : 288.1 * Math.pow(t - 60, -.0755); b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5 * Math.log(t - 10) - 305;
    const f = (x) => LIN[Math.max(6, Math.min(255, Math.round(x)))]; const G = f(g); return [f(r) / G, 1, f(b) / G];
  }

  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
  const mk = () => new Float32Array(N * 4); const bg = mk(), mid = mk(), sub = mk(), fg = mk(), tmp = mk();

  function grab(buf) { const d = cx.getImageData(0, 0, W, H).data; for (let i = 0; i < N * 4; i += 4) { const a = d[i + 3] / 255; buf[i] = LIN[d[i]] * a; buf[i + 1] = LIN[d[i + 1]] * a; buf[i + 2] = LIN[d[i + 2]] * a; buf[i + 3] = a; } }
  function box(src, dst, r, horiz) { // tổng trượt, kẹp ở mép
    const n1 = horiz ? H : W, n2 = horiz ? W : H, s1 = horiz ? W * 4 : 4, s2 = horiz ? 4 : W * 4, inv = 1 / (2 * r + 1);
    for (let i = 0; i < n1; i++) for (let c = 0; c < 4; c++) {
      const o = i * s1 + c; let sum = src[o] * (r + 1); const last = o + (n2 - 1) * s2;
      for (let j = 1; j <= r; j++) sum += src[o + Math.min(j, n2 - 1) * s2];
      for (let j = 0; j < n2; j++) { const p = o + j * s2; dst[p] = sum * inv; sum += (j + r + 1 < n2 ? src[p + (r + 1) * s2] : src[last]) - (j - r >= 0 ? src[p - r * s2] : src[o]); }
    }
  }
  function defocus(buf, diam) { let r = (diam / 2 - 1) / 2; if (diam < 1.2) return; const passes = r < 1 ? 1 : 3; r = Math.max(1, Math.min(120, Math.round(r))); for (let k = 0; k < passes; k++) { box(buf, tmp, r, true); box(tmp, buf, r, false); } }
  function motion(buf, px) { const r = Math.min(220, Math.round(px / 2)); if (r < 1) return; box(buf, tmp, r, true); buf.set(tmp); }

  /* ---- vẽ các lớp, đơn vị mét, gốc ở mặt đất ---- */
  const CAMY = 1.38;
  function world(p) { cx.setTransform(p, 0, 0, -p, W / 2, H / 2 + CAMY * p); }
  const E = (x, y, a, b, c, rot = 0) => { cx.fillStyle = c; cx.beginPath(); cx.ellipse(x, y, a, b, rot, 0, 7); cx.fill(); };
  const R = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
  const P = (c, pts) => { cx.fillStyle = c; cx.beginPath(); pts.forEach((q, i) => q.length === 2 ? (i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])) : q.length === 4 ? cx.quadraticCurveTo(...q) : cx.bezierCurveTo(...q)); cx.closePath(); cx.fill(); };

  function paintFar(s, ppmFar, name) {
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H);
    const g = cx.createLinearGradient(0, 0, 0, H * .56); g.addColorStop(0, s.sky[0]); g.addColorStop(1, s.sky[1]); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (s.sun) { const q = cx.createRadialGradient(W * .7, H * .3, 4, W * .7, H * .3, 150); q.addColorStop(0, '#fffdf2'); q.addColorStop(.2, '#fff0c8'); q.addColorStop(1, 'rgba(255,230,180,0)'); cx.fillStyle = q; cx.fillRect(0, 0, W, H); }
    world(ppmFar * 40); // núi: 40 đơn vị phóng đại, ở rất xa
    const city = name === 'xanh';
    if (name !== 'chua') { if (city) for (let i = -14; i < 14; i++) R(i * .92, 0, .8, 2 + ((i * 37) % 11 + 11) % 11 * .32, s.hill); else P(s.hill, [[-40, 0], [-40, 3], [-22, 6, -12, 2.6], [-6, 6.4, 1, 3], [8, 5.6, 15, 2.8], [24, 5, 40, 2.4], [40, 0]]); }
    const y = H / 2; const gg = cx.createLinearGradient(0, y, 0, H); gg.addColorStop(0, s.sky[1]); gg.addColorStop(.12, s.g); gg.addColorStop(1, s.g); cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = gg; cx.fillRect(0, y, W, H - y);
  }
  function paintTemple(s, p, name) {
    world(p);
    if (name === 'chua') { for (let i = -6; i <= 6; i++) { R(i * 2.3 - .2, 0, .4, 7, '#7d1f1a'); R(i * 2.3 + .5, .6, 1.3, 3.4, i % 2 ? '#8a5a2c' : '#6a3a22'); } R(-20, 4.6, 40, .5, '#b8791f'); E(0, 2.6, .9, 1.2, '#d9a441'); E(0, 3.9, .5, .6, '#e7bb5c'); R(-1.6, 0, 3.2, 1.5, '#8e2a20'); return; }
    R(-9, 0, 18, .5, '#a59d8e'); R(-7.6, .5, 15.2, 3.4, name === 'dem' ? '#5a2a20' : '#7a3a2c');
    for (let i = 0; i < 6; i++) { R(-7.6 + i * 3 - .18, .5, .4, 3.4, '#8e2a20'); if (i < 5) R(-7 + i * 3, .6, 2, 2.6, name === 'dem' || name === 'xanh' ? '#f0b152' : '#4a2117'); }
    P(name === 'dem' ? '#3b2420' : '#8a4633', [[-10.6, 5], [-9, 3.8, -7, 3.8], [7, 3.8], [9, 3.8, 10.6, 5], [7.5, 5.2, 5, 6.8], [-5, 6.8], [-7.5, 5.2, -10.6, 5]]);
    R(-5.2, 6.7, 10.4, .35, '#c9a227');
    P(name === 'dem' ? '#3b2420' : '#8a4633', [[-6.4, 8.3], [-5, 7.2, -4, 7.2], [4, 7.2], [5, 7.2, 6.4, 8.3], [4.6, 8.4, 3, 9.5], [-3, 9.5], [-4.6, 8.4, -6.4, 8.3]]);
  }
  function paintMid(s, p, name) {
    world(p); if (name === 'chua') { R(-3.4, 0, .34, 6, '#7d1f1a'); R(3.1, 0, .34, 6, '#7d1f1a'); return; }
    const c = { dem: '#14231f', xanh: '#22364a', chieu: '#5c6a3e' }[name] || '#4a7a48';
    [[-4.2, 1], [4.6, 1.2]].forEach(([x, k]) => { R(x - .12, 0, .24, 2.4 * k, '#5b4532'); for (let i = 0; i < 9; i++) E(x + Math.sin(i * 2.4) * .95 * k, 2.8 * k + Math.cos(i * 1.7) * .7, .62, .5, i % 2 ? c : c + 'dd'); });
    if (name !== 'xanh') { R(-9, 2.95 + .7, 18, .02, '#33251d'); }
    [[-1.9, 3.1], [-.65, 2.85], [.75, 2.9], [2, 3.15]].forEach(([x, y], i) => { E(x, y, .19, .18, ['#d8402c', '#e3a93a', '#d8402c', '#3f8a7a'][i]); R(x - .01, y - .42, .02, .25, '#c9a227'); });
  }
  function paintPerson(p) {
    world(p); const sk = '#d9a37b', hair = '#241814', ao = '#f1ece2';
    P(hair, [[-.07, 1.67], [-.165, 1.5, -.13, 1.08], [.12, 1.08], [.165, 1.5, .07, 1.67]]);
    P('#e9e2d5', [[-.13, .9], [-.17, .05], [.17, .05], [.13, .9]]);
    P(ao, [[-.05, 1.37], [-.2, 1.33, -.205, 1.24], [-.15, 1.05, -.135, .98], [-.2, .6, -.18, .22], [0, .18, .18, .22], [.2, .6, .135, .98], [.15, 1.05, .205, 1.24], [.2, 1.33, .05, 1.37]]);
    P(ao, [[-.19, 1.3], [-.27, 1.1, -.24, .84], [-.19, .84], [-.19, 1.05, -.14, 1.18]]); P(ao, [[.19, 1.3], [.27, 1.1, .24, .84], [.19, .84], [.19, 1.05, .14, 1.18]]);
    E(-.215, .8, .026, .045, sk); E(.215, .8, .026, .045, sk);
    P('#c98f68', [[-.045, 1.46], [-.045, 1.36], [.045, 1.36], [.045, 1.46]]); P(ao, [[-.06, 1.4], [-.07, 1.33], [.07, 1.33], [.06, 1.4], [0, 1.375, -.06, 1.4]]);
    P(sk, [[-.082, 1.56], [-.086, 1.47, -.035, 1.425], [0, 1.408, .035, 1.425], [.086, 1.47, .082, 1.56], [.08, 1.66, 0, 1.665], [-.08, 1.66, -.082, 1.56]]);
    E(-.083, 1.53, .012, .022, sk); E(.083, 1.53, .012, .022, sk);
    P(hair, [[-.092, 1.53], [-.115, 1.69, 0, 1.695], [.115, 1.69, .092, 1.53], [.075, 1.62, .015, 1.645], [-.06, 1.63, -.092, 1.53]]);
    [-1, 1].forEach((m) => { E(m * .034, 1.545, .0135, .0065, '#fbf6f0'); E(m * .034, 1.545, .0066, .0066, '#1d120d'); E(m * .034 + .002, 1.5475, .0017, .0017, '#fff'); cx.strokeStyle = '#2b1a13'; cx.lineWidth = .0035; cx.beginPath(); cx.moveTo(m * .018, 1.567); cx.quadraticCurveTo(m * .036, 1.576, m * .054, 1.564); cx.stroke(); cx.lineWidth = .0024; cx.beginPath(); cx.moveTo(m * .02, 1.548); cx.quadraticCurveTo(m * .034, 1.557, m * .05, 1.546); cx.stroke(); });
    cx.strokeStyle = '#b07652'; cx.lineWidth = .003; cx.beginPath(); cx.moveTo(.004, 1.54); cx.quadraticCurveTo(.007, 1.515, .013, 1.503); cx.quadraticCurveTo(0, 1.494, -.012, 1.502); cx.stroke();
    P('#b8483c', [[-.026, 1.469], [-.01, 1.478, 0, 1.473], [.01, 1.478, .026, 1.469], [0, 1.447, -.026, 1.469]]);
    E(-.052, 1.505, .017, .011, 'rgba(214,110,90,.25)'); E(.052, 1.505, .017, .011, 'rgba(214,110,90,.25)');
  }
  function paintFg(p) { world(p); for (let i = 0; i < 6; i++) { cx.save(); cx.translate(-.3 + i * .022, 1.18 + i * .055); cx.rotate(-.5 + i * .33); E(.05, 0, .075, .02, i % 2 ? '#4f8a45' : '#6aa352'); cx.restore(); } E(-.19, 1.27, .03, .028, '#e4576a'); E(-.24, 1.42, .026, .025, '#e4576a'); }

  const LIGHTS = {
    long: Array.from({ length: 34 }, (_, i) => ({ x: (((i * 73) % 190) / 190 - .5) * (8 + (i * 5) % 14) * (i % 3 ? .5 : 1.3), y: 1.1 + ((i * 41) % 34) / 10, d: 6 + (i * 5) % 14, c: [[9, 3, .8], [9, 5.5, 1.6], [7, 2, .7], [3, 6, 4]][i % 4] })),
    nen: Array.from({ length: 22 }, (_, i) => ({ x: (((i * 61) % 90) / 90 - .5) * (i % 3 ? 4.5 : 9), y: .8 + ((i * 29) % 16) / 10, d: 5 + (i * 3) % 8, c: [8, 4.4, 1.2] })),
    pho: Array.from({ length: 40 }, (_, i) => ({ x: (((i * 97) % 400) / 400 - .5) * (20 + (i * 7) % 30) * (i % 3 ? .5 : 1.4), y: i % 5 === 0 ? .7 : .6 + ((i * 31) % 90) / 10, d: 18 + (i * 7) % 30, c: [[8, 5.5, 2.4], [8, 6.6, 4], [3, 5, 8], [9, 2, 1]][i % 4], v: i % 5 === 0 ? 9 : 0 }))
  };

  const DEF = { scn: 'chieu', mode: 'M', fi: 4, ti: 2, ii: 0, mm: 56, d: 2.2, sensor: 'apsc', kwb: 5600, ec: 0, nd: 0, act: 0, tripod: false, fore: false, flash: 'off', power: 4, ttl: true, hss: false, gel: false, refl: 'none', zebra: false };
  const near = (arr, v) => arr.reduce((b, x, i) => Math.abs(Math.log2(x / v)) < Math.abs(Math.log2(arr[b] / v)) ? i : b, 0);

  function solve(st) { // chế độ chụp tự chọn thông số còn lại
    const s = SCN[st.scn]; let f = F[st.fi], t = T[st.ti], iso = ISO[st.ii]; const evT = s.ev - st.nd - st.ec;
    const need = () => Math.log2(f * f / t) - Math.log2(iso / 100) - evT; // >0: thiếu sáng
    if (st.mode === 'A') t = T[near(T, f * f / Math.pow(2, evT + Math.log2(iso / 100)))];
    if (st.mode === 'S') f = F[near(F, Math.sqrt(t * Math.pow(2, evT + Math.log2(iso / 100))))];
    if (st.mode === 'P') { iso = evT > 9 ? 100 : 1600; f = evT > 13 ? 8 : evT > 10 ? 5.6 : 2.8; t = T[near(T, f * f / Math.pow(2, evT + Math.log2(iso / 100)))]; }
    if (st.mode === 'M' && st.autoIso) { iso = 100; const n = need(); iso = ISO[near(ISO, 100 * Math.pow(2, Math.max(0, n)))]; }
    const set = Math.log2(f * f / t) - Math.log2(iso / 100); return { f, t, iso, diff: s.ev - st.nd - set };
  }
  function info(st, o) {
    const se = SENSOR[st.sensor], coc = se.h / 24 * .03, hyp = st.mm * st.mm / (o.f * coc) + st.mm, s = st.d * 1000;
    const nearD = s * (hyp - st.mm) / (hyp + s - 2 * st.mm), farD = s >= hyp ? Infinity : s * (hyp - st.mm) / (hyp - s);
    return { near: nearD / 1000, far: farD / 1000, dof: (farD - nearD) / 1000, hyp: hyp / 1000, eq: Math.round(st.mm * se.crop), fov: 2 * Math.atan(se.h * 1.5 / (2 * st.mm)) * 180 / Math.PI, safe: 1 / (st.mm * se.crop) };
  }
  function flashE(st, o) { // 1 = đúng sáng trên chủ thể
    if (st.flash === 'off') return { e: 0, max: 0, p: 0 };
    const mod = { direct: [st.d, 1], bounce: [st.d + 1.6, .32], soft: [1.2, .22] }[st.flash]; let max = Math.pow(36 / (o.f * mod[0]), 2) * o.iso / 100 * mod[1] / Math.pow(2, st.nd);
    if (o.t < 1 / 160 && st.hss) max *= Math.min(1, o.t * 160 * .5);
    const e = st.ttl ? Math.min(1, max) : max / Math.pow(2, st.power); return { e, max, p: e / max };
  }

  function render(st, canvas, hist) {
    const s = SCN[st.scn], se = SENSOR[st.sensor], o = solve(st), fl = flashE(st, o), pxmm = H / se.h, ppm = (d) => st.mm / (d * se.h) * H;
    const coc = (D) => (st.mm / o.f) * Math.abs(st.d - D) / D * st.mm / (st.d * 1000 - st.mm) * pxmm; // đường kính vòng nhoè, px
    const inside = st.scn === 'chua', Dt = st.d + (inside ? 9 : 26), Dm = st.d + (inside ? 4 : 7);
    paintFar(s, ppm(900), st.scn); paintTemple(s, ppm(Dt), st.scn); grab(bg); defocus(bg, coc(Dt));
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); paintMid(s, ppm(Dm), st.scn); grab(mid); defocus(mid, coc(Dm));
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); paintPerson(ppm(st.d)); grab(sub); motion(sub, st.act * o.t * ppm(st.d));
    if (st.fore) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); paintFg(ppm(.55)); grab(fg); defocus(fg, coc(.55)); }
    for (let i = 0; i < N * 4; i += 4) { const a = 1 - mid[i + 3]; for (let c = 0; c < 3; c++) bg[i + c] = bg[i + c] * a + mid[i + c]; }

    const amb = Math.pow(2, o.diff), wl = kelvin(s.k), wf = kelvin(st.gel ? 3200 : 5500), ww = kelvin(st.kwb);
    const ga = [0, 1, 2].map((c) => amb * wl[c] / ww[c] * 1.0), gf = [0, 1, 2].map((c) => fl.e * wf[c] / ww[c]);
    const fallBg = st.flash === 'soft' ? .012 : Math.pow(st.d / Dm, 2) * .8;
    const cut = st.flash !== 'off' && o.t < 1 / 160 && !st.hss ? H * Math.max(.12, Math.min(1, o.t * 160)) : H; // dải đen khi vượt tốc độ đồng bộ
    for (let y = 0; y < H; y++) { const fOn = y < cut ? 1 : 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; for (let c = 0; c < 3; c++) bg[i + c] *= ga[c] * (s.amb < 1 ? s.amb : 1) + gf[c] * fallBg * fOn; } }

    if (s.lights) for (const L of LIGHTS[s.lights]) { // đốm sáng: năng lượng trải đều trên đĩa nhoè
      const D = st.d + L.d, p = ppm(D), r = Math.max(1.3, coc(D) / 2), k = Math.min(1, Math.pow(2.2 / r, 1.25)), tr = L.v ? L.v * o.t * p : 0, n = Math.min(3000, Math.max(1, Math.ceil(tr / Math.max(1, r * .7)))), X0 = W / 2 + L.x * p, Y0 = H / 2 - (L.y - CAMY) * p;
      for (let q = 0; q < n; q++) { const X = X0 + (n > 1 ? tr * q / n - tr / 2 : 0); if (X < -r || X > W + r) continue; const kk = k / Math.sqrt(n) * 2.4; for (let y = Math.max(0, Math.floor(Y0 - r)); y <= Math.min(H - 1, Y0 + r); y++) for (let x = Math.max(0, Math.floor(X - r)); x <= Math.min(W - 1, X + r); x++) { const q2 = ((x - X) ** 2 + (y - Y0) ** 2) / (r * r); if (q2 <= 1) { const e = kk * (r > 3 ? .75 + .5 * q2 : 1), i = (y * W + x) * 4; for (let c = 0; c < 3; c++) bg[i + c] += L.c[c] * e * amb * .16 * (c === 2 ? 1 / Math.max(.3, ww[2]) : c ? 1 : 1 / ww[0]); } } }
    }
    const pd = ppm(st.d), subA = Math.pow(2, s.sub), rf = { none: 0, white: .15, silver: .33, gold: .3, black: -.16 }[st.refl], rc = st.refl === 'gold' ? [1.25, 1, .55] : [1, 1, 1], shift = Math.max(1, Math.round(pd * .0045)) * 4;
    for (let y = 0; y < H; y++) { const fOn = y < cut ? 1 : 0; for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, a = sub[i + 3]; if (a > 0) {
        const wy = CAMY - (y - H / 2) / pd, half = wy > 1.4 ? .088 : .2, u = Math.max(-1, Math.min(1, (x - W / 2) / pd / half));
        const lit = .5 + .5 * Math.max(-1, Math.min(1, u * s.dir * 2.1 + .15)), am = subA * (s.shade + (1.08 - s.shade) * lit);
        const fill = rf >= 0 ? rf * (1 - lit * .6) * (s.rim ? .9 : .6 + .4 * s.shade) : rf * (1 - lit), fm = st.flash === 'soft' ? .32 + .8 * Math.max(0, Math.min(1, .55 - u * .62)) : st.flash === 'direct' ? 1.05 - .22 * u * u : .92 - .1 * u * u;
        const rim = s.rim ? 1.1 * Math.max(0, a - (x > 2 && x < W - 4 ? Math.min(sub[i + 3 - shift] ?? 1, sub[i + 3 + shift] ?? 1) : 1)) : 0;
        for (let c = 0; c < 3; c++) sub[i + c] *= ga[c] * (Math.max(.05, am + fill * rc[c]) + rim) + gf[c] * fm * fOn;
        for (let c = 0; c < 3; c++) bg[i + c] = bg[i + c] * (1 - a) + sub[i + c];
      }
      if (st.fore) { const b = fg[i + 3]; if (b > 0) for (let c = 0; c < 3; c++) bg[i + c] = bg[i + c] * (1 - b) + fg[i + c] * (ga[c] * subA + gf[c] * 2.2 * fOn); }
    } }
    const shake = st.tripod ? 0 : .03 * st.mm * o.t / (st.sensor === 'phone' ? 5 : 3) * pxmm; motion(bg, shake); if (shake > 3) { box(bg, tmp, Math.min(40, Math.round(shake / 6)) || 1, false); bg.set(tmp); }

    const ctx = canvas.getContext('2d'), img = ctx.createImageData(W, H), D = img.data, hs = new Uint32Array(64), sig = .0042 * Math.sqrt(o.iso / 100) * se.noise; let seed = 1234567, hi = 0, lo = 0;
    const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
    for (let i = 0, k = 0; i < N * 4; i += 4, k++) {
      const v = (bg[i] + bg[i + 1] + bg[i + 2]) / 3, nz = sig * Math.sqrt(Math.min(1, v) + .02) * 2.2, g1 = rnd() + rnd() + rnd() - 1.5; let L = 0; const top = Math.max(bg[i], bg[i + 1], bg[i + 2]), wh = top > .85 ? Math.min(1, (top - .85) / 2.6) : 0;
      for (let c = 0; c < 3; c++) { let q = bg[i + c] * (1 - wh) + top * wh + nz * (g1 + .8 * (rnd() - .5)); q = q < 0 ? 0 : q > .78 ? .78 + .22 * (1 - Math.exp(-(q - .78) / .22)) : q; const b = SRGB[(q * 4096) | 0]; D[i + c] = b; L += b * [.3, .59, .11][c]; }
      D[i + 3] = 255; hs[Math.min(63, L >> 2)]++; if (L > 250) { hi++; if (st.zebra && ((k % W) + ((k / W) | 0)) % 10 < 4) D[i] = D[i + 1] = D[i + 2] = 20; } if (L < 5) lo++;
    }
    ctx.putImageData(img, 0, 0);
    if (hist) { const h = hist.getContext('2d'), w = hist.width, hh = hist.height, m = Math.max(...hs.slice(1, 63), 1); h.clearRect(0, 0, w, hh); h.fillStyle = getComputedStyle(hist).color; for (let i = 0; i < 64; i++) { const v = Math.min(1, hs[i] / m) * hh; h.fillRect(i * w / 64, hh - v, w / 64 + .5, v); } }
    const face = o.diff + s.sub, faceTot = Math.log2(Math.pow(2, face) * (1 + Math.max(0, rf) * .9 / subA * (s.rim ? 1 : .4)) + fl.e);
    return { o, fl, inf: info(st, o), hi: hi / N, lo: lo / N, face: faceTot, moveMm: st.act * o.t * ppm(st.d), shake, cut: cut < H, s };
  }

  function advise(st, r) { // nhận xét bằng lời
    const out = [], o = r.o, a = (k, t) => out.push([k, t]);
    if (r.face > 1) a('bad', `Mặt dư sáng khoảng ${r.face.toFixed(1)} stop. Tăng tốc độ, khép khẩu hoặc hạ ISO.`); else if (r.face < -1) a('bad', `Mặt thiếu sáng khoảng ${(-r.face).toFixed(1)} stop.${r.s.rim ? ' Đang ngược nắng: bật flash, dùng tấm hắt hoặc bù sáng dương.' : ' Mở khẩu, chậm tốc hoặc tăng ISO.'}`); else a('ok', 'Khuôn mặt đủ sáng.');
    if (r.hi > .12) a('warn', `${Math.round(r.hi * 100)}% khung hình cháy trắng. Bật zebra để thấy vùng đó.`);
    if (r.moveMm > 5) a('warn', `Người đang chuyển động nhoè khoảng ${Math.round(r.moveMm)} điểm ảnh. Muốn nét, tăng tới ${st.act > 3 ? '1/1000' : '1/250'}.`); else if (st.act) a('ok', 'Tốc độ đủ nhanh để giữ nét người đang chuyển động.');
    if (r.shake > 1.6) a('warn', `Rung tay làm nhoè ảnh. Dùng chân máy hoặc nhanh hơn ${ts(r.inf.safe)}.`);
    if (o.iso >= 6400) a('warn', `ISO ${o.iso} đã thấy rõ hạt. Mở khẩu hoặc thêm đèn để hạ ISO.`);
    if (r.cut) a('bad', 'Tốc độ nhanh hơn tốc độ đồng bộ flash 1/160 nên một phần ảnh không nhận flash. Hạ về 1/160 hoặc bật HSS.');
    if (st.flash !== 'off' && r.fl.max < .9) a('warn', 'Flash đã hết công suất. Lại gần, mở khẩu hoặc tăng ISO.');
    if (st.flash === 'direct') a('warn', 'Flash thẳng cho mặt phẳng và bóng gắt. Thử hắt trần hoặc softbox.');
    const dk = r.s.k - st.kwb; if (Math.abs(dk) > 1100) a('info', dk < 0 ? `Đặt ${st.kwb}K cao hơn ánh sáng thật (${r.s.k}K) nên ảnh ngả vàng.` : `Đặt ${st.kwb}K thấp hơn ánh sáng thật (${r.s.k}K) nên ảnh ngả xanh.`);
    if (o.f >= 16) a('info', `f/${o.f} trên cảm biến nhỏ bắt đầu mềm nét do nhiễu xạ. f/8 thường đủ.`);
    if (st.mm < 24 && st.d < 1.2) a('info', 'Góc rộng đứng quá gần làm phóng to phần ở gần máy. Lùi lại, dùng tiêu cự 35–56.');
    return out;
  }
  window.SIM = { W, H, F, T, ISO, MM, SENSOR, SCN, DEF, ts, solve, info, render, advise, kelvin, near, SRGB, LIN };
})();
