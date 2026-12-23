/* Phòng đèn: khuôn mặt là một bản đồ độ cao, bóng đổ được dò tia thật,
   nên bóng mũi, tam giác Rembrandt hay nửa mặt tối đều tự sinh ra từ vị trí đèn. */
(function () {
  'use strict';
  const W = 230, H = 290, N = W * H, SC = 100; // 100 px = 1 đơn vị
  const Z = new Float32Array(N).fill(-9), AL = new Float32Array(N * 3), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N), SPEC = new Float32Array(N);
  const g = (v) => Math.exp(-v), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  function headZ(x, y) {
    const w = .74 - .16 * ss(-.25, -1.05, y), q = 1 - (x / w) ** 2 - (y / 1.06) ** 2; if (q <= 0) return -9; const m = Math.abs(x); let z = .82 * Math.pow(q, .46);
    z += .27 * g((x / (.075 + .05 * ss(.2, -.22, y))) ** 2) * ss(.34, -.17, y) * ss(-.31, -.21, y);          // mũi
    z += .05 * g(((m - .1) / .05) ** 2 + ((y + .2) / .055) ** 2);                                            // cánh mũi
    z -= .15 * g(((m - .29) / .16) ** 2 + ((y - .13) / .095) ** 2);                                          // hốc mắt
    z += .085 * g(((m - .29) / .1) ** 2 + ((y - .11) / .06) ** 2);                                           // nhãn cầu
    z += .05 * g(((m - .27) / .2) ** 2 + ((y - .29) / .06) ** 2);                                            // gờ mày
    z += .06 * g(((m - .4) / .15) ** 2 + ((y + .12) / .15) ** 2);                                            // gò má
    z += .062 * g((x / .19) ** 2 + ((y + .43) / .038) ** 2) + .07 * g((x / .16) ** 2 + ((y + .53) / .042) ** 2) - .03 * g((x / .2) ** 2 + ((y + .478) / .014) ** 2); // môi
    z += .07 * g((x / .18) ** 2 + ((y + .8) / .1) ** 2); return z;
  }
  const at = (x, y) => { let z = headZ(x, y); if (y < -.7) { const nk = .1156 - x * x; if (nk > 0) z = Math.max(z, -.42 + Math.sqrt(nk)); const sh = -1.18 - .55 * x * x; if (y < sh) z = Math.max(z, -.34 + .42 * Math.sqrt(Math.max(0, Math.min(1, (sh - y) / .4)))); } return z; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = (i - W / 2) / SC, y = (H * .435 - j) / SC, k = j * W + i, z = at(x, y); Z[k] = z; if (z < -5) continue;
    const m = Math.abs(x), hair = z > -9 && y > -.75 && (y > .62 - .55 * m * m || m > .665 - .1 * ss(.2, -.8, y)), cloth = y < -1.18 - .3 * x * x;
    let c = [.62, .36, .23], sp = .22;
    if (cloth) { c = [.6, .56, .5]; sp = 0; } else if (hair) { c = [.028, .02, .017]; sp = .3; } else {
      const eye = ((m - .29) / .115) ** 2 + ((y - .11) / .047) ** 2;
      if (eye < 1) { const ir = ((m - .29) ** 2 + (y - .115) ** 2); c = ir < .0009 ? [.008, .006, .006] : ir < .0026 ? [.055, .028, .016] : [.7, .68, .65]; sp = .9; if (eye > .8 && y > .11) c = [.03, .02, .018]; }
      else if (((m - .28) / .19) ** 2 + ((y - .315 - (m - .28) * .06) / .028) ** 2 < 1) { c = [.06, .035, .025]; sp = 0; }
      else if ((x / .2) ** 2 + ((y + .48) / .088) ** 2 < 1) { c = [.45, .11, .09]; sp = .35; }
    }
    AL.set(c, k * 3); SPEC[k] = sp;
  }
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (Z[k] < -5) continue; const f = (a, b) => (Z[a] < -5 || Z[b] < -5) ? 0 : (Z[a] - Z[b]) * SC / 2; let dx = f(k + 1, k - 1), dy = f(k - W, k + W); if (Z[k + 1] < -5) dx = -3; if (Z[k - 1] < -5) dx = 3; const l = Math.hypot(dx, dy, 1); NX[k] = -dx / l; NY[k] = -dy / l; NZ[k] = 1 / l; }

  /* góc 0 = phía máy ảnh, dương = bên phải khung hình, 180 = sau lưng */
  const dirv = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
  function shadow(i, j, z, L) { const st = 3, x0 = i, y0 = j, dz = L[2] / SC * st; z += .018; for (let q = 1; q < 34; q++) { const x = (x0 + L[0] * st * q) | 0, y = (y0 - L[1] * st * q) | 0; if (x < 0 || y < 0 || x >= W || y >= H) return 1; z += dz; if (z > 1.25) return 1; if (Z[y * W + x] > z) return 0; } return 1; }
  function render(cv, p, fast) {
    const ctx = cv.getContext('2d'), im = ctx.createImageData(W, H), D = im.data, ls = [], K = window.SIM.kelvin, ww = K(p.wb);
    const add = (az, el, pow, soft, k) => { const n = fast || soft < .05 ? 1 : 5, c = K(k).map((v, i) => v / ww[i]); const off = [[0, 0], [1, .5], [-1, .5], [.5, -1], [-.5, -1]]; for (let q = 0; q < n; q++) ls.push({ L: dirv(az + off[q][0] * soft * 24, Math.max(-60, Math.min(88, el + off[q][1] * soft * 24))), p: pow / n, c, s: soft }); };
    add(p.az, p.el, p.pow, p.soft, p.k); if (p.rim) add(p.az > 0 ? -148 : 148, 32, 1.5, .1, p.k);
    if (p.refl !== 'none') { const c = { white: .2, silver: .42, gold: .4, black: 0 }[p.refl]; add(p.az > 0 ? p.under ? 0 : -62 : p.under ? 0 : 62, p.under ? -42 : -4, c * p.pow, 1, p.refl === 'gold' ? Math.min(p.k, 3900) : p.k); }
    const amb = p.refl === 'black' ? .008 : .028 * p.amb;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, o = k * 4; D[o + 3] = 255; let r, gg, b;
      if (Z[k] < -5) { const v = .035 + .05 * p.amb * (1 - Math.hypot(i / W - .5, j / H - .45)); r = v * .75; gg = v * .95; b = v; } else {
        r = gg = b = amb; let s = 0; for (const l of ls) { const wrap = l.s * .16, nl = (NX[k] * l.L[0] + NY[k] * l.L[1] + NZ[k] * l.L[2] + wrap) / (1 + wrap); if (nl <= 0) continue; const sh = shadow(i, j, Z[k], l.L); if (!sh) continue; const e = nl * l.p * 1.25; r += e * l.c[0]; gg += e * l.c[1]; b += e * l.c[2]; const hx = l.L[0], hy = l.L[1], hz = l.L[2] + 1, hl = Math.hypot(hx, hy, hz), nh = Math.max(0, (NX[k] * hx + NY[k] * hy + NZ[k] * hz) / hl); s += Math.pow(nh, 34 - 22 * l.s) * SPEC[k] * l.p * (1 - .55 * l.s) * .5; }
        r = r * AL[k * 3] + s; gg = gg * AL[k * 3 + 1] + s; b = b * AL[k * 3 + 2] + s;
      }
      const S = window.SIM.SRGB, q = (v) => S[(Math.min(1, v > .8 ? .8 + .2 * (1 - Math.exp(-(v - .8) / .2)) : v) * 4096) | 0]; D[o] = q(r); D[o + 1] = q(gg); D[o + 2] = q(b);
    }
    ctx.putImageData(im, 0, 0);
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
  window.LIGHT = { W, H, render, PRE, DEF: { az: 48, el: 42, soft: .35, pow: 1, k: 5500, wb: 5500, refl: 'none', under: false, rim: false, amb: 1 } };
})();
