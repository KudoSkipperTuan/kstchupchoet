/* Phòng đèn: dùng nhân vật 3D (doll.js). Máy không có WebGL2 thì dùng bản vẽ dưới đây.
   Khối mặt là một bản đồ độ cao, bóng đổ được dò tia thật.
   Ánh sáng tính ở cỡ nhỏ rồi làm mềm, sau đó nhân lên bản vẽ nét gấp đôi. */
(function () {
  'use strict';
  const W = 230, H = 290, N = W * H, SC = 100, OW = W * 2, OH = H * 2; // 100 px = 1 đơn vị
  function flat() {
  const FS = .78, CX = W / 2, CY = 124, k0 = FS / .122;
  const pic = document.createElement('canvas'); pic.width = OW; pic.height = OH;
  const pc = pic.getContext('2d', { willReadFrequently: true }); pc.setTransform(k0 * 2, 0, 0, k0 * 2, CX * 2, (CY + 203 * k0) * 2); window.FIG.model(pc);
  const px = pc.getImageData(0, 0, OW, OH).data, lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const g = (v) => Math.exp(-v), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const AL = new Float32Array(OW * OH * 3), SP = new Float32Array(OW * OH), M = new Uint8Array(N); let Z = new Float32Array(N).fill(-9);
  for (let k = 0; k < OW * OH; k++) { for (let c = 0; c < 3; c++) AL[k * 3 + c] = lin(px[k * 4 + c]) * .8; SP[k] = AL[k * 3] < .07 ? .13 : .05; }
  function height(i, j) {
    const u = (i - CX) / FS, v = (j - CY) / FS, m = Math.abs(u), x = (i - CX) / SC; let z = -.3 + .1 * g(((m - 100) / 26) ** 2);
    const w = 106 - 54 * ss(10, 122, v), q = 1 - (u / w) ** 2 - ((v + 10) / 134) ** 2;
    if (q > 0) {
      let f = .74 * Math.pow(q, .5);
      f += .12 * g((u / (7 + 7 * ss(10, 52, v))) ** 2) * ss(-14, 48, v) * ss(66, 54, v);  // mũi
      f -= .05 * g(((m - 35) / 24) ** 2 + ((v - 8) / 17) ** 2);                          // hốc mắt
      f += .03 * g(((m - 48) / 22) ** 2 + ((v - 44) / 20) ** 2);                         // gò má
      f += .03 * g((u / 19) ** 2 + ((v - 80) / 9) ** 2) + .035 * g((u / 20) ** 2 + ((v - 108) / 11) ** 2); // môi, cằm
      z = Math.max(z, f);
    }
    if (v > 80) { const nk = .1 - x * x; if (nk > 0) z = Math.max(z, -.3 + Math.sqrt(nk)); const y = (v - 158 - 22 * x * x) / 60; if (y > 0) z = Math.max(z, -.24 + .4 * Math.sqrt(Math.min(1, y)) - .12 * x * x); }
    return z;
  }
  for (let k = 0; k < N; k++) { const i = k % W, j = (k / W) | 0; if (px[(j * 2 * OW + i * 2) * 4 + 3] > 100) { M[k] = 1; Z[k] = height(i, j); } }
  // làm mềm một lớp dữ liệu, chỉ lấy điểm nằm trong người
  function soften(A, n, R) {
    for (let pass = 0; pass < 2; pass++) { const st = pass ? W : 1, len = pass ? H : W, rows = pass ? W : H, B = new Float32Array(A.length), wt = pass ? soften.w : M, nw = new Float32Array(N);
      for (let a = 0; a < rows; a++) for (let b = 0; b < len; b++) { const k = pass ? b * W + a : a * W + b; let sw = 0; for (let d = -R; d <= R; d++) { if (b + d < 0 || b + d >= len) continue; const q = k + d * st, w = wt[q] * (R + 1 - Math.abs(d)); if (!w) continue; sw += w; for (let c = 0; c < n; c++) B[k * n + c] += A[q * n + c] * w; } if (sw) for (let c = 0; c < n; c++) B[k * n + c] /= sw; nw[k] = sw ? 1 : 0; }
      A = B; soften.w = nw; }
    return A;
  }
  { const s = soften(Z, 1, 3); for (let k = 0; k < N; k++) Z[k] = M[k] ? s[k] : -9; }
  const NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (!M[k]) continue; const at = (a, b) => { a = Math.max(0, Math.min(W - 1, a)); b = Math.max(0, Math.min(H - 1, b)); const q = b * W + a; return M[q] ? Z[q] : Z[k] - .03; }; const cl = (v) => Math.max(-2.2, Math.min(2.2, v)), dx = cl((at(i + 1, j) - at(i - 1, j)) * SC / 2), dy = cl((at(i, j - 1) - at(i, j + 1)) * SC / 2), l = Math.hypot(dx, dy, 1); NX[k] = -dx / l; NY[k] = -dy / l; NZ[k] = 1 / l; }

  /* góc 0 = phía máy ảnh, dương = bên phải khung hình, 180 = sau lưng */
  const dirv = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
  function shadow(i, j, z, L, pen) { const st = 3, dz = L[2] / SC * st; let ov = 0; z += .02; for (let q = 1; q < 34; q++) { const x = (i + L[0] * st * q) | 0, y = (j - L[1] * st * q) | 0; if (x < 0 || y < 0 || x >= W || y >= H) break; z += dz; if (z > 1.1) break; const d = Z[y * W + x] - z; if (d > ov) { ov = d; if (ov >= pen) return 0; } } return 1 - ov / pen; }
  function render(cv, p, fast) {
    const ctx = cv.getContext('2d'), im = ctx.createImageData(OW, OH), D = im.data, ls = [], K = window.SIM.kelvin, ww = K(p.wb);
    const add = (az, el, pow, soft, k) => { const n = fast || soft < .05 ? 1 : 5, c = K(k).map((v, i) => v / ww[i]); const off = [[0, 0], [1, .5], [-1, .5], [.5, -1], [-.5, -1]]; for (let q = 0; q < n; q++) ls.push({ L: dirv(az + off[q][0] * soft * 24, Math.max(-60, Math.min(88, el + off[q][1] * soft * 24))), p: pow / n, c, s: soft }); };
    add(p.az, p.el, p.pow, p.soft, p.k); if (p.rim) add(p.az > 0 ? -148 : 148, 32, 1.5, .1, p.k);
    if (p.refl !== 'none') { const c = { white: .24, silver: .44, gold: .42, black: 0 }[p.refl]; add(p.az > 0 ? p.under ? 0 : -62 : p.under ? 0 : 62, p.under ? -42 : -4, c * p.pow, 1, p.refl === 'gold' ? Math.min(p.k, 3900) : p.k); }
    const amb = p.refl === 'black' ? .035 : .07 + .06 * p.amb, tint = [1.08, .98, .97]; let E = new Float32Array(N * 4);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i; if (!M[k]) continue; const o = k * 4, sky = amb * (.8 + .3 * NY[k] + .15 * NZ[k]); for (let c = 0; c < 3; c++) E[o + c] = sky * tint[c];
      for (const l of ls) {
        const d = NX[k] * l.L[0] + NY[k] * l.L[1] + NZ[k] * l.L[2]; if (d < -.35) continue; const sh = shadow(i, j, Z[k], l.L, .05 + .1 * l.s); if (!sh) continue;
        for (let c = 0; c < 3; c++) { const w = .06 + l.s * .2 + (c ? 0 : .07), e = (d + w) / (1 + w); if (e > 0) E[o + c] += e * sh * l.p * 1.12 * l.c[c]; } // đỏ lan xa hơn một chút như da thật
        const hx = l.L[0], hy = l.L[1], hz = l.L[2] + 1, nh = Math.max(0, (NX[k] * hx + NY[k] * hy + NZ[k] * hz) / Math.hypot(hx, hy, hz)); E[o + 3] += Math.pow(nh, 26 - 14 * l.s) * l.p * sh * (1 - .5 * l.s);
      }
    }
    E = soften(E, 4, 3);
    const S = window.SIM.SRGB, q = (v) => S[(Math.min(1, v > .7 ? .7 + .3 * (1 - Math.exp(-(v - .7) / .3)) : v) * 4096) | 0], bt = [.98, 1, 1.03];
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
      const k = y * OW + x, o = k * 4, a = px[o + 3] / 255, fx = Math.min(W - 1.001, x / 2), fy = Math.min(H - 1.001, y / 2), i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, b = (j * W + i) * 4, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, sm = (c) => E[b + c] * w0 + E[b + 4 + c] * w1 + E[b + W * 4 + c] * w2 + E[b + W * 4 + 4 + c] * w3;
      const bg = (.05 + .1 * p.amb) * (1.15 - .9 * Math.hypot(x / OW - .5, y / OH - .4)), s = a ? sm(3) * SP[k] : 0;
      for (let c = 0; c < 3; c++) D[o + c] = q(bg * bt[c] * (1 - a) + (a ? (sm(c) * AL[k * 3 + c] + s) * a : 0)); D[o + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }
  return render; }
  let old;
  function render(cv, p, fast) {
    const d = window.DOLL; if (!d || !d.ok) return (old = old || flat())(cv, p, fast);
    if (!d.ready) { if (!cv.waiting) { cv.waiting = true; d.when(() => { cv.waiting = false; if (cv.isConnected) render(cv, cv.want, false); }); } cv.want = Object.assign({}, p); const x = cv.getContext('2d'); x.fillStyle = '#4a4450'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#fff'; x.font = '600 26px Roboto, Arial, sans-serif'; x.textAlign = 'center'; x.fillText('Đang dựng nhân vật…', cv.width / 2, cv.height / 2); return; }
    d.lab(cv, p, fast);
  }
  const PRE = [
    { n: 'Rembrandt', az: 48, el: 42, soft: .35, refl: 'none', d: 'Đèn lệch 45–50 độ, cao 40 độ. Có tam giác sáng nhỏ ở má tối. Hợp chân dung có chiều sâu, nghệ nhân, người lớn tuổi.' },
    { n: 'Loop (bóng vòng)', az: 32, el: 32, soft: .5, refl: 'white', d: 'Bóng mũi ngắn chéo xuống một bên. Kiểu dễ dùng nhất, hợp hầu hết khuôn mặt.' },
    { n: 'Butterfly (cánh bướm)', az: 0, el: 48, soft: .3, refl: 'none', d: 'Đèn thẳng trước mặt, cao. Bóng nhỏ dưới mũi, gò má rõ. Hợp chân dung nữ, làm đẹp.' },
    { n: 'Clamshell (vỏ sò)', az: 0, el: 42, soft: .8, refl: 'silver', under: true, d: 'Đèn trên, tấm hắt bạc ngay dưới cằm. Da mịn, mắt có hai đốm sáng.' },
    { n: 'Split (chia đôi)', az: 90, el: 8, soft: .1, refl: 'black', d: 'Đèn vuông góc, nửa mặt tối hẳn. Kịch tính, hợp nhạc rock, thể thao, vai phản diện.' },
    { n: 'Ven sau', az: 145, el: 30, soft: .1, refl: 'white', rim: true, d: 'Đèn phía sau vẽ viền tóc và vai. Thêm tấm hắt trắng phía trước để thấy mặt.' },
    { n: 'Cửa sổ', az: 70, el: 18, soft: 1, refl: 'white', d: 'Nguồn lớn và mềm ở bên hông. Kéo rèm trắng để mềm hơn, tấm trắng ở phía tối.' },
    { n: 'Flash thẳng trên máy', az: 0, el: 6, soft: 0, refl: 'none', d: 'Mặt phẳng, da bóng, không có khối. Chỉ dùng khi cố tình lấy kiểu ảnh tiệc thập niên 90.' }
  ];
  window.LIGHT = { W: OW, H: OH, render, PRE, DEF: { az: 48, el: 42, soft: .35, pow: 1, k: 5500, wb: 5500, refl: 'none', under: false, rim: false, amb: 1 } };
})();
