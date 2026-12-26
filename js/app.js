(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], main = $('#main');
  const T = window.TOPICS, S = window.SCENES, SIM = window.SIM, LT = window.LIGHT, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư */ } } };
  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const topic = (id) => T.find((t) => t.id === id);
  const shot = (t, i) => { const a = t.shots[i]; return { n: a[0], c: a[1], g: a[2], m: a[3], f: a[4], s: a[5], how: a[6], at: a[7], id: t.id + '.' + i }; };
  const phone = (f) => f <= 13 ? '0.5x' : f <= 24 ? '1x' : f <= 35 ? '2x' : f <= 90 ? '3x' : '5x';
  const okId = (x) => typeof x === 'string' && /^[a-z]+\.\d+$/.test(x), arr = store.get('ks-list', []);
  let list = (Array.isArray(arr) ? arr : []).filter(okId), done = store.get('ks-done', {}) || {}, kit = store.get('ks-kit', {}) || {};

  /* ---------- Khung ngắm ---------- */
  const vb = (b) => b.join(' ');
  function finder(id, sh, still) {
    const f = S.frames(id, sh), cls = sh.g === 'low' ? ' low' : sh.g === 'high' && sh.f ? ' high' : sh.g === 'dutch' ? ' dutch' : '';
    return `<svg class="art${cls}" viewBox="${vb(still === 'end' ? f.e : f.s)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-s="${f.s}" data-e="${f.e}" data-m="${sh.m}">${S.art(id, f.top)}${sh.g === 'ots' ? `<g transform="translate(${f.s[0] - f.s[2] * .02} ${f.s[1] + f.s[3]})"><ellipse cx="0" cy="${-f.s[3] * .5}" rx="${f.s[2] * .15}" ry="${f.s[3] * .36}" fill="#1b1412"/><path d="M${-f.s[2] * .2} 200V${-f.s[3] * .16}Q0 ${-f.s[3] * .3} ${f.s[2] * .3} 200Z" fill="#26364a"/></g>` : ''}</svg>`;
  }
  const running = new WeakMap();
  function play(box) {
    const svg = $('.art', box); if (!svg) return; const s = svg.dataset.s.split(',').map(Number), e = svg.dataset.e.split(',').map(Number), still = s.join() === e.join();
    cancelAnimationFrame(running.get(box)); const dur = calm.matches ? 1 : 4200, t0 = performance.now(), bar = $('.bar i', box); box.classList.add('on');
    (function step(now) { const p = Math.max(0, Math.min(1, (now - t0) / dur)), k = still ? 0 : p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; svg.setAttribute('viewBox', s.map((v, i) => (v + (e[i] - v) * k).toFixed(1)).join(' ')); if (bar) bar.style.transform = `scaleX(${p})`; if (p < 1 && box.isConnected) running.set(box, requestAnimationFrame(step)); else box.classList.remove('on'); })(t0);
  }

  /* ---------- Sơ đồ đứng máy ---------- */
  function plan(sh) {
    const drone = !sh.f, half = Math.atan(23.4 / 2 / (sh.f || 16)), dist = { ews: 92, ws: 84, fs: 74, ms: 64, cu: 56, ecu: 48 }[sh.c], X = 85, Y = 30, cy = Y + dist, cam = (x, y, r = 0, o = 1) => `<g transform="translate(${x} ${y}) rotate(${r})" opacity="${o}"><rect x="-8" y="-5" width="16" height="12" rx="2.5" class="cam"/><rect x="-4" y="-10" width="8" height="6" class="cam"/></g>`;
    const len = dist + 14, w = Math.min(70, Math.tan(half) * len), arrow = (d) => `<path d="${d}" class="mv" marker-end="url(#ah)"/>`;
    let mv = '', c2 = '', camx = X, camy = cy, rot = 0;
    switch (sh.m) {
      case 'push': case 'fly': mv = arrow(`M${X + 15} ${cy + 4}V${cy - 27}`); break; case 'pull': case 'flyback': mv = arrow(`M${X + 15} ${cy - 24}V${cy + 6}`); break;
      case 'truck': case 'reveal': mv = arrow(`M${X - 34} ${cy + 15}H${X + 34}`); c2 = cam(X - 34, cy, 0, .35); break;
      case 'orbit': mv = arrow(`M${X - dist * .8} ${Y + dist * .6}A${dist} ${dist} 0 0 0 ${X + dist * .8} ${Y + dist * .6}`); break;
      case 'pan': mv = arrow(`M${X - 20} ${cy - 16}Q${X} ${cy - 28} ${X + 20} ${cy - 16}`); break;
      case 'follow': mv = arrow(`M${X + 15} ${cy + 4}V${cy - 27}`) + arrow(`M${X + 15} ${Y + 6}V${Y - 18}`); break; case 'lead': mv = arrow(`M${X + 15} ${cy - 24}V${cy + 6}`) + arrow(`M${X - 15} ${Y - 6}V${Y + 18}`); break;
    }
    if (sh.g === 'ots') { camx = X + 17; rot = -13; }
    const h = drone ? 24 : sh.g === 'top' ? 20 : sh.g === 'high' ? 34 : sh.g === 'low' ? 96 : 66, sx = sh.g === 'top' ? 272 : 212, ty = sh.g === 'top' ? 84 : sh.g === 'low' ? 56 : 68, ang = sh.g === 'top' ? 90 : Math.atan2(ty - h, 272 - sx) * 180 / Math.PI;
    const up = { tiltup: arrow('M196 84V50'), tiltdown: arrow('M196 50V84'), craneup: arrow(`M196 ${Math.min(92, h + 26)}V${Math.max(14, h - 16)}`), cranedown: arrow(`M196 ${Math.max(14, h - 16)}V${h + 24}`) }[sh.m] || '';
    return `<svg class="plan" viewBox="0 0 320 156" role="img" aria-label="Sơ đồ đứng máy: ${window.ANGLES[sh.g][0]}, ${window.MOVES[sh.m][0]}">
      <defs><marker id="ah" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" class="ahp"/></marker></defs>
      <path d="M${camx} ${cy}L${X - w} ${cy - len}H${X + w}Z" class="fov" /><circle cx="${X}" cy="${Y}" r="8" class="subj"/>${c2}${cam(sh.m === 'truck' || sh.m === 'reveal' ? X + 14 : camx, cy, rot)}${mv}
      <path d="M170 8V126" class="ax"/><path d="M182 108H312" class="gr"/><path d="M272 108V74M272 74m-6 0a6 6 0 1 1 12 0a6 6 0 1 1 -12 0" class="man"/>
      <g transform="translate(${sx} ${h}) rotate(${ang})"><path d="M0 0L64 -16V16Z" class="fov"/><rect x="-9" y="-6" width="14" height="12" rx="2.5" class="cam"/>${drone ? '' : ''}</g>${drone ? `<path d="M${sx - 17} ${h - 10}h12M${sx + 5} ${h - 10}h12M${sx - 11} ${h - 10}L${sx} ${h}L${sx + 11} ${h - 10}" class="prop"/>` : sh.g === 'top' ? '' : `<path d="M${sx - 3} ${h + 7}L${sx - 10} 108M${sx} ${h + 7}L${sx + 6} 108" class="leg"/>`}${up}
      <text x="85" y="149">Nhìn từ trên</text><text x="246" y="149">Nhìn ngang</text></svg>`;
  }

  const saved = (id) => list.includes(id);
  const saveBtn = (id) => `<button class="save" data-save="${id}" aria-pressed="${saved(id)}">${saved(id) ? 'Đã có trong bảng quay' : 'Thêm vào bảng quay'}</button>`;
  function shotRow(t, i) {
    const s = shot(t, i);
    return `<li class="shot" id="shot-${i}"><button class="finder" data-play aria-label="Phát chuyển động: ${esc(s.n)}">${finder(t.id, s)}<span class="fr"></span><span class="mvlab">${s.m === 'static' ? 'Giữ máy yên' : window.MOVES[s.m][0]}</span><span class="bar"><i></i></span></button>
      <div class="sbody"><h3>${i + 1}. ${esc(s.n)}</h3><p class="how">${esc(s.how)}</p>
      <dl><div><dt>Cỡ cảnh</dt><dd>${window.SIZES[s.c][0]}</dd></div><div><dt>Góc máy</dt><dd>${window.ANGLES[s.g][0]}</dd></div><div><dt>Thiết bị</dt><dd>${s.f ? `${s.f}mm, điện thoại ${phone(s.f)}` : 'Flycam'}</dd></div><div class="wide"><dt>Thông số</dt><dd>${esc(s.s)}</dd></div></dl>${saveBtn(s.id)}</div>${plan(s)}</li>`;
  }
  const photo = (id) => (window.PHOTOS || {})[id];
  const credit = (p) => `Ảnh: <a href="${p.page}" target="_blank" rel="noopener">${esc(p.artist)}</a>, ${p.licurl ? `<a href="${p.licurl}" target="_blank" rel="noopener">${esc(p.lic)}</a>` : esc(p.lic)}, qua Wikimedia Commons, đã thu nhỏ`;

  /* ---------- Trang ---------- */
  const HERO = [['ews', 'main', 'Toàn cảnh rộng', 'Ở đâu?'], ['ws', 'main', 'Toàn cảnh', 'Nơi này có gì?'], ['fs', 'person', 'Toàn thân', 'Ai đang ở đó?'], ['ms', 'person', 'Trung cảnh', 'Họ đang làm gì?'], ['cu', 'person', 'Cận cảnh', 'Họ cảm thấy ra sao?'], ['ecu', 'detail', 'Đặc tả', 'Chi tiết nào đáng nhớ?']];
  function home() {
    main.innerHTML = `<section class="hero"><div class="stage finder" id="stage"><svg class="art" viewBox="120 80 1360 765" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art('chua')}</svg><span class="fr"></span></div>
      <div class="hcol"><h1>Hôm nay bạn quay gì?</h1><p class="ask">Bấm từng cỡ cảnh để xem khung hình kể điều gì.</p><p id="hq" aria-live="polite"></p><div class="seg" role="group" aria-label="Đổi cỡ cảnh trong khung ngắm">${HERO.map((h, i) => `<button data-h="${i}" aria-pressed="${!i}">${h[2]}</button>`).join('')}</div>
      <label class="search"><span>Tìm chủ đề, shot hoặc dáng</span><input id="q" type="search" placeholder="biển, khói, vòng quanh, 56mm" autocomplete="off"></label></div></section>
      <div id="res" hidden></div><div id="groups"><section class="tools"><a href="#/tao-dang"><img src="img/dang-baba.jpg" alt="" width="900" height="1196"><span><b>Tạo dáng</b>12 trang phục, có lời nhắc chỉnh tay, chân, ánh mắt ngay trên tranh.</span></a><a href="#/mo-phong"><svg viewBox="560 150 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art('phodem')}</svg><span><b>Mô phỏng máy ảnh</b>Xoay khẩu, tốc, ISO, lens, flash rồi xem ảnh đổi ngay.</span></a><a href="#/phong-den"><canvas id="fc" width="${LT.W}" height="${LT.H}" aria-hidden="true"></canvas><span><b>Phòng đèn</b>Kéo đèn quanh khuôn mặt, xem bóng đổ và tấm hắt.</span></a><a href="#/phong-cach"><svg viewBox="240 120 1120 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art('tinhyeu')}</svg><span><b>Phong cách chụp</b>16 kiểu ảnh, cách đặt máy và nhiệt độ màu.</span></a></section>
      <nav class="gnav" aria-label="Nhóm chủ đề">${window.GROUPS.map(([g, n]) => `<button data-go="${g}">${n}</button>`).join('')}</nav>${window.GROUPS.map(([g, n]) => `<section class="grp" id="g-${g}"><h2>${n}</h2><div class="tiles">${T.filter((t) => t.g === g).map(tile).join('')}</div></section>`).join('')}</div>`;
    const go = (i) => { const h = HERO[i], f = S.frames('chua', { c: h[0], at: h[1], g: 'eye', m: 'static' }), svg = $('#stage .art'), a = svg.getAttribute('viewBox').split(' ').map(Number), t0 = performance.now(), d = calm.matches ? 1 : 900; $('#hq').textContent = h[3] + ' ' + window.SIZES[h[0]][1]; $$('[data-h]').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); cancelAnimationFrame(go.r); (function st(n) { const p = Math.max(0, Math.min(1, (n - t0) / d)), k = 1 - Math.pow(1 - p, 3); svg.setAttribute('viewBox', a.map((v, j) => v + (f.s[j] - v) * k).join(' ')); if (p < 1) go.r = requestAnimationFrame(st); })(t0); };
    $$('[data-h]').forEach((b) => b.onclick = () => go(+b.dataset.h)); go(0);
    LT.render($('#fc'), Object.assign({}, LT.DEF, LT.PRE[1]));
    $$('[data-go]').forEach((b) => b.onclick = () => $('#g-' + b.dataset.go).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }));
    $('#q').oninput = (e) => { const q = plain(e.target.value.trim()), box = $('#res'); $('#groups').hidden = !!q; box.hidden = !q; if (!q) return; const tp = T.filter((t) => plain(t.n + ' ' + t.s).includes(q)), sh = [], of = O.filter((o) => plain(o.n + ' ' + o.s).includes(q)), ps = O.flatMap((o) => o.p.map((p, i) => [o, i, p]).filter(([, , p]) => plain(p.join(' ')).includes(q))); T.forEach((t) => t.shots.forEach((_, i) => { const s = shot(t, i); if (plain([s.n, s.how, s.s, s.f ? s.f + 'mm' : 'flycam', window.MOVES[s.m][0], window.ANGLES[s.g][0], window.SIZES[s.c][0]].join(' ')).includes(q)) sh.push([t, i, s]); }));
      box.innerHTML = `${tp.length ? `<h2>Chủ đề</h2><div class="tiles">${tp.map(tile).join('')}</div>` : ''}${sh.length ? `<h2>${sh.length} shot phù hợp</h2><ul class="hits">${sh.slice(0, 40).map(([t, i, s]) => `<li><a href="#/chu-de/${t.id}/${i}"><b>${esc(s.n)}</b><span>${t.n}. ${window.SIZES[s.c][0]}, ${window.MOVES[s.m][0].toLowerCase()}, ${s.f ? s.f + 'mm' : 'flycam'}</span></a></li>`).join('')}</ul>` : ''}${of.length ? `<h2>Trang phục</h2><div class="tiles por">${of.map(oTile).join('')}</div>` : ''}${ps.length ? `<h2>${ps.length} dáng phù hợp</h2><ul class="hits">${ps.slice(0, 30).map(([o, i, p]) => `<li><a href="#/tao-dang/${o.id}/${i}"><b>${esc(p[0])}</b><span>${esc(o.n)}. ${esc(p[2])}</span></a></li>`).join('')}</ul>` : ''}${!tp.length && !sh.length && !of.length && !ps.length ? '<p>Chưa có shot nào khớp. Thử từ ngắn hơn, ví dụ “nước”, “đêm” hoặc “flycam”.</p>' : ''}`; };
  }
  const tile = (t) => { const p = photo(t.id); return `<a class="tile" href="#/chu-de/${t.id}">${p ? `<img src="img/${t.id}.jpg" alt="" loading="lazy" width="960" height="600">` : `<svg viewBox="200 90 1200 750" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art(t.id)}</svg>`}<b>${t.n}</b><span>${esc(t.s)}</span></a>`; };

  function topicPage(id, at) {
    const t = topic(id); if (!t) return home(); const p = photo(id), k = T.indexOf(t), nx = T[(k + 1) % T.length], of = O.filter((o) => o.links.includes(id));
    main.innerHTML = `<article><header class="cover">${p ? `<img src="img/${id}.jpg" alt="Ảnh thật minh hoạ chủ đề ${t.n}" width="960" height="600">` : `<svg viewBox="0 150 1600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art(id)}</svg>`}<div><a class="back" href="#/">Tất cả chủ đề</a><h1>${t.n}</h1><p>${esc(t.s)}</p></div></header>${p ? `<p class="cred">${credit(p)}</p>` : ''}
      <dl class="facts"><div><dt>Giờ đẹp</dt><dd>${esc(t.time)}</dd></div><div><dt>Nhiệt độ màu</dt><dd>${esc(t.k)}</dd></div><div><dt>Đèn và hắt sáng</dt><dd>${esc(t.light)}</dd></div><div><dt>Lưu ý tại chỗ</dt><dd>${esc(t.note)}</dd></div></dl>
      <div class="hrow"><h2>${t.shots.length} shot quay phim</h2><button id="all">Thêm cả ${t.shots.length} shot vào bảng quay</button></div><p class="hint">Chạm vào khung hình để xem máy chuyển động.</p><ol class="shots">${t.shots.map((_, i) => shotRow(t, i)).join('')}</ol>
      <section class="cut"><h2>Thứ tự dựng gợi ý</h2><p>${esc(t.cut)}</p></section>
      <h2>Chụp ảnh</h2><div class="tw"><table><thead><tr><th>Kiểu ảnh</th><th>Chế độ</th><th>Thông số</th><th>Tiêu cự APS-C</th><th>WB</th><th>Mẹo</th></tr></thead><tbody>${t.photos.map((r) => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}${i === 3 ? 'mm' : ''}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${of.length ? `<h2>Tạo dáng cho chủ đề này</h2><div class="tiles por">${of.map(oTile).join('')}</div>` : ''}<a class="next" href="#/chu-de/${nx.id}">Chủ đề tiếp theo: ${nx.n}</a></article>`;
    $('#all').onclick = () => { t.shots.forEach((_, i) => { const x = id + '.' + i; if (!saved(x)) list.push(x); }); save(); $$('[data-save]').forEach(sync); toast(`Đã thêm ${t.shots.length} shot vào bảng quay`); };
    if (at != null) { const el = $('#shot-' + at); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hit'); return true; } }
  }

  /* ---------- Tạo dáng ---------- */
  const O = window.OUTFITS, CU = window.CUES;
  const oTile = (o) => `<a class="tile" href="#/tao-dang/${o.id}"><img src="img/dang-${o.id}.jpg" alt="" loading="lazy" width="900" height="1196"><b>${esc(o.n)}</b><span>${esc(o.s)}</span></a>`;
  function posePage(id, at) {
    const o = O.find((x) => x.id === id);
    if (!o) {
      main.innerHTML = `<h1>Tạo dáng theo trang phục</h1><p class="lead">Chọn bộ đồ bạn sắp chụp. Mỗi bộ có một tranh đánh dấu chỗ cần chỉnh và 6 dáng để thử tại chỗ.</p><div class="tiles por">${O.map(oTile).join('')}</div>
      <h2>Dáng chưa ổn thì sửa gì trước</h2><p>Dùng được với mọi trang phục. Mỗi lần chỉ nhắc một điều, chụp thử rồi mới nhắc tiếp.</p><div class="tw"><table><thead><tr><th>Bạn thấy</th><th>Sửa thế nào</th><th>Nói với người mẫu</th></tr></thead><tbody>${window.POSEFIX.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>“${esc(r[2])}”</td></tr>`).join('')}</tbody></table></div>`;
      return;
    }
    const c = CU[id], nx = O[(O.indexOf(o) + 1) % O.length], tp = o.links.map(topic).filter(Boolean);
    main.innerHTML = `<article class="dang"><a class="back" href="#/tao-dang">Tất cả trang phục</a><h1>${esc(o.n)}</h1><p class="lead">${esc(o.s)}</p>
      <div class="dg"><figure><div class="dpic"><img src="img/dang-${id}.jpg" alt="Tranh ký hoạ: ${esc(c.t)}" width="900" height="1196">${c.h.map((h, i) => `<button type="button" class="dot" data-n="${i}" style="left:${h[0]}%;top:${h[1]}%" aria-label="${i + 1}. ${esc(h[2])}" aria-pressed="false">${i + 1}</button>`).join('')}</div><figcaption>${esc(c.t)}</figcaption></figure>
      <div><h2>Chỉnh dáng theo tranh</h2><p class="hint">Bấm số trên tranh để tới đúng lời nhắc.</p><ol class="cues">${c.h.map((h, i) => `<li data-c="${i}"><b>${esc(h[2])}</b><p>${esc(h[3])}</p><p class="fix">${esc(h[4])}</p></li>`).join('')}</ol></div></div>
      <dl class="facts"><div><dt>Nên biết</dt><dd>${esc(o.know)}</dd></div><div><dt>Chỗ chụp hợp</dt><dd>${esc(o.where)}</dd></div><div><dt>Chuẩn bị</dt><dd>${esc(o.wear)}</dd></div><div><dt>Tránh</dt><dd>${esc(o.avoid)}</dd></div></dl>
      <div class="hrow"><h2>6 dáng để thử</h2><button id="cpd" type="button">Chép 6 dáng</button></div><ul class="poses">${o.p.map((p, i) => `<li id="dang-${i}"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p><p class="cam2"><b>Đặt máy</b> ${esc(p[2])}</p></li>`).join('')}</ul>
      ${tp.length ? `<h2>Chụp ở đâu với bộ này</h2><div class="tiles">${tp.map(tile).join('')}</div>` : ''}<a class="next" href="#/tao-dang/${nx.id}">Trang phục tiếp theo: ${esc(nx.n)}</a></article>`;
    const pickCue = (i, go) => { $$('.dot').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $$('.cues li').forEach((l, k) => { l.classList.toggle('on', k === i); if (k === i && go) l.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' }); }); };
    $$('.dot').forEach((b) => b.onclick = () => pickCue(+b.dataset.n, true)); $$('.cues li').forEach((l) => l.onclick = () => pickCue(+l.dataset.c));
    $('#cpd').onclick = async () => { try { await navigator.clipboard.writeText(o.n + '\n' + o.p.map((p, i) => `${i + 1}. ${p[0]}\n   ${p[1]}\n   Đặt máy: ${p[2]}`).join('\n')); toast('Đã chép 6 dáng'); } catch { toast('Trình duyệt không cho chép'); } };
    const el = at && $('#dang-' + at); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hit'); return true; }
  }

  /* ---------- Chọn nhân vật ---------- */
  const DL = window.DOLL; if (DL) DL.cur = +store.get('ks-nv', 0) || 0;
  const who = () => DL && DL.ok ? seg('nv', 'Nhân vật', DL.LIST.map((c, i) => [i, c.n]), DL.cur) : '';
  const pick = (after) => $$('[data-g=nv] button').forEach((b) => b.onclick = () => { DL.cur = +b.dataset.v; store.set('ks-nv', DL.cur); $$('[data-g=nv] button').forEach((x) => x.setAttribute('aria-pressed', x === b)); after(); });

  /* ---------- Mô phỏng ---------- */
  let st = Object.assign({}, SIM.DEF);
  const MIS = [
    { n: 'Xoá phông chân dung', d: 'Nền mờ mịn, mặt đủ sáng, không rung.', set: { scn: 'ram', mode: 'M', fi: 7, ti: 6, ii: 3, mm: 24, d: 2.5, act: 0, flash: 'off', refl: 'none' }, ok: (r) => r.inf.dof < .16 && Math.abs(r.face) < .8 && r.shake < 1.6, tip: 'Dùng 56mm trở lên, f/1.4–2, rồi tăng tốc độ để bù sáng.' },
    { n: 'Cứu mặt khi ngược nắng', d: 'Giữ được trời, mặt vẫn sáng.', set: { scn: 'chieu', mode: 'M', fi: 5, ti: 5, ii: 0, mm: 56, d: 2.2, act: 0, flash: 'off', refl: 'none' }, ok: (r) => r.face > -.5 && r.face < 1 && r.hi < .14 && !r.cut, tip: 'Phơi sáng theo trời trước, sau đó bật flash hoặc tấm hắt bạc.' },
    { n: 'Đóng băng người chạy', d: 'Người đang chạy phải nét và đủ sáng.', set: { scn: 'ram', mode: 'M', fi: 6, ti: 9, ii: 0, mm: 35, d: 5, act: 5, flash: 'off', refl: 'none' }, ok: (r) => r.moveMm < 3 && Math.abs(r.face) < .9, tip: 'Từ 1/1000. Mở khẩu và tăng ISO để bù sáng.' },
    { n: 'Phố đèn lồng lung linh', d: 'Đèn thành đốm tròn lớn, mặt đủ sáng, ISO tối đa 1600.', set: { scn: 'dem', mode: 'M', fi: 6, ti: 8, ii: 3, mm: 30, d: 3, act: 0, flash: 'off', refl: 'none', kwb: 5600 }, ok: (r) => r.o.f <= 2 && st.mm >= 50 && r.o.iso <= 1600 && Math.abs(r.face) < 1, tip: 'Mở f/1.4, dùng 56mm, 1/60–1/125. Thử hạ WB còn 3400K.' },
    { n: 'Quay phim 24p giữa trưa', d: 'Giữ 1/50, f/2.8, mặt không cháy.', set: { scn: 'nang', mode: 'M', fi: 4, ti: 9, ii: 0, mm: 35, d: 2.5, nd: 0, act: 1.2, flash: 'off', refl: 'none' }, ok: (r) => Math.abs(r.o.t - .02) < .001 && r.o.f <= 2.8 && Math.abs(r.face) < .9, tip: 'Tốc độ và khẩu giữ nguyên. Chỉ còn cách gắn kính ND.' },
    { n: 'Flash và nền cùng màu', d: 'Phố đèn vàng, dùng flash nhưng mặt không bị xanh.', set: { scn: 'dem', mode: 'M', fi: 4, ti: 8, ii: 4, mm: 56, d: 2.2, flash: 'bounce', gel: false, kwb: 5500, act: 0, refl: 'none' }, ok: (r) => st.flash !== 'off' && st.gel && st.kwb <= 3700, tip: 'Gắn gel cam lên flash rồi hạ WB máy về khoảng 3200K.' }
  ];
  const rng = (id, lab, arr, i, fmt) => `<div class="ctl" data-c="${id}"><label for="c-${id}">${lab}</label><output>${fmt(arr[i])}</output><input type="range" id="c-${id}" min="0" max="${arr.length - 1}" value="${i}"></div>`;
  const seg = (id, lab, opts, v) => `<fieldset class="ctl sg" data-g="${id}"><legend>${lab}</legend>${opts.map(([k, n]) => `<button type="button" data-v="${k}" aria-pressed="${String(k) === String(v)}">${n}</button>`).join('')}</fieldset>`;
  const DIST = [.6, .8, 1, 1.3, 1.7, 2.2, 3, 4, 5, 7, 10, 15], KS = Array.from({ length: 41 }, (_, i) => 2000 + i * 200), EC = [-3, -2, -1.3, -.7, 0, .7, 1.3, 2, 3];
  let mis = -1;
  const start = (scn) => { const ev = SIM.SCN[scn].ev, dim = ev < 9, fi = dim ? 2 : 4, ii = dim ? 4 : 0; return { fi, ii, ti: SIM.near(SIM.T, SIM.F[fi] ** 2 / 2 ** (ev + Math.log2(SIM.ISO[ii] / 100))) }; }; // đo sáng đúng khi mở cảnh
  function simPage(scn) {
    mis = -1;
    if (scn && Object.hasOwn(SIM.SCN, scn)) st = Object.assign({}, SIM.DEF, { scn, kwb: Math.round((scn === 'chieu' ? 5600 : SIM.SCN[scn].k) / 200) * 200, ...start(scn) });
    main.innerHTML = `<h1>Mô phỏng máy ảnh</h1><p class="lead">Xoay từng thông số và xem ảnh thay đổi. Nền mờ, góc nhìn và phơi sáng được tính theo công thức quang học thật, cho lens và cảm biến bạn chọn.</p>
    <div class="sim"><div class="view"><div class="scr"><canvas id="cv" width="${SIM.W}" height="${SIM.H}" role="img" aria-label="Ảnh mô phỏng với thông số hiện tại"></canvas><span class="fr"></span><div class="lcd" id="lcd"><button type="button" data-q="mode" aria-label="Đổi chế độ chụp"></button>${[['ti', 'Tốc độ'], ['fi', 'Khẩu độ'], ['ii', 'ISO'], ['kwb', 'Nhiệt độ màu'], ['mm', 'Tiêu cự'], ['d', 'Khoảng cách']].map(([k, n]) => `<button type="button" data-q="${k}" aria-expanded="false" title="${n}: bấm để chọn, kéo ngang để đổi"></button>`).join('')}<button type="button" class="ev" data-q="ec" aria-expanded="false" title="Bù sáng"><span class="mt"><i></i></span><span id="evt"></span></button></div><div class="dial" id="dial" hidden></div></div><p class="hint tipq">Bấm một thông số dưới ảnh để chọn giá trị, hoặc kéo ngang ngay trên nó.</p>
      <div class="under"><canvas id="hs" width="192" height="54" role="img" aria-label="Biểu đồ sáng"></canvas><dl id="facts"></dl></div><ul id="adv" aria-live="polite"></ul></div>
      <div class="panel">${who()}${seg('scn', 'Cảnh', Object.entries(SIM.SCN).map(([k, v]) => [k, v.n]), st.scn)}${seg('mode', 'Chế độ chụp', [['P', 'P'], ['A', 'A'], ['S', 'S'], ['M', 'M']], st.mode)}
      ${rng('fi', 'Khẩu độ', SIM.F, st.fi, (v) => 'f/' + v)}${rng('ti', 'Tốc độ', SIM.T, st.ti, SIM.ts)}${rng('ii', 'ISO', SIM.ISO, st.ii, (v) => v)}${rng('ec', 'Bù sáng', EC, 4, (v) => (v > 0 ? '+' : '') + v + ' EV')}
      ${rng('mm', 'Tiêu cự', SIM.MM, SIM.MM.indexOf(st.mm), (v) => v + 'mm')}${rng('d', 'Khoảng cách', DIST, SIM.near(DIST, st.d), (v) => v + ' m')}${rng('kwb', 'Nhiệt độ màu', KS, Math.round((st.kwb - 2000) / 200), (v) => v + 'K')}
      <label class="ck"><input type="checkbox" id="keep"> Giữ người cùng cỡ khi đổi tiêu cự</label>
      <details open><summary>Đèn và hắt sáng</summary>${seg('flash', 'Flash', [['off', 'Tắt'], ['direct', 'Đánh thẳng'], ['bounce', 'Hắt trần'], ['soft', 'Softbox rời']], st.flash)}${seg('refl', 'Tấm hắt', [['none', 'Không'], ['white', 'Trắng'], ['silver', 'Bạc'], ['gold', 'Vàng'], ['black', 'Đen']], st.refl)}${rng('power', 'Công suất tay', [0, 1, 2, 3, 4, 5, 6, 7], st.power, (v) => '1/' + 2 ** v)}<div class="cks">${[['ttl', 'TTL tự tính'], ['hss', 'HSS'], ['gel', 'Gel cam CTO']].map(([k, n]) => `<label class="ck"><input type="checkbox" data-b="${k}"> ${n}</label>`).join('')}</div></details>
      <details><summary>Cảm biến, kính ND, chuyển động</summary>${seg('sensor', 'Cảm biến', Object.entries(SIM.SENSOR).map(([k, v]) => [k, v.n]), st.sensor)}${seg('nd', 'Kính ND', [[0, 'Không'], [3, 'ND8'], [4, 'ND16'], [6, 'ND64'], [10, 'ND1000']], st.nd)}${seg('act', 'Nhân vật', [[0, 'Đứng yên'], [1.2, 'Đi bộ'], [5, 'Chạy']], st.act)}<div class="cks">${[['tripod', 'Chân máy'], ['fore', 'Lá cây tiền cảnh'], ['zebra', 'Zebra'], ['autoIso', 'Auto ISO (khi ở M)']].map(([k, n]) => `<label class="ck"><input type="checkbox" data-b="${k}"> ${n}</label>`).join('')}</div></details></div></div>
      <section><h2>Bài tập</h2><p id="mst" aria-live="polite">Chọn một bài. Máy sẽ đặt sai thông số, bạn chỉnh lại cho đúng.</p><div class="mis">${MIS.map((m, i) => `<button data-mi="${i}" aria-pressed="false"><b>${m.n}</b><span>${m.d}</span></button>`).join('')}</div></section>`;
    let raf; const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
    const V = { fi: SIM.F, ti: SIM.T, ii: SIM.ISO, ec: EC, mm: SIM.MM, d: DIST, kwb: KS, power: [0, 1, 2, 3, 4, 5, 6, 7] }, FM = { fi: (v) => 'f/' + v, ti: SIM.ts, ii: (v) => v, ec: (v) => (v > 0 ? '+' : '') + v + ' EV', mm: (v) => v + 'mm', d: (v) => (Math.round(v * 10) / 10) + ' m', kwb: (v) => v + 'K', power: (v) => '1/' + 2 ** v };
    function put() { // đưa trạng thái lên các nút
      const o = SIM.solve(st), show = { fi: SIM.near(SIM.F, o.f), ti: SIM.near(SIM.T, o.t), ii: SIM.near(SIM.ISO, o.iso), ec: EC.indexOf(st.ec), mm: SIM.MM.indexOf(st.mm), d: SIM.near(DIST, st.d), kwb: Math.round((st.kwb - 2000) / 200), power: st.power };
      const lock = { fi: 'SP', ti: 'AP', ii: 'P', ec: 'M' }; for (const k in V) { const c = $(`[data-c=${k}]`), n = $('input', c); n.value = show[k]; $('output', c).textContent = FM[k](k === 'd' ? st.d : V[k][show[k]]); n.disabled = (lock[k] || '').includes(st.mode) || (k === 'ii' && st.autoIso && st.mode === 'M') || (k === 'power' && (st.ttl || st.flash === 'off')); c.classList.toggle('auto', n.disabled); n.setAttribute('aria-valuetext', $('output', c).textContent); }
      $$('[data-g]:not([data-g=nv])').forEach((g) => $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(st[g.dataset.g]) === b.dataset.v))); $$('[data-b]').forEach((b) => b.checked = !!st[b.dataset.b]);
    }
    function draw() {
      if (!$('#cv')) return; const r = SIM.render(st, $('#cv'), $('#hs')), o = r.o, I = r.inf, m = (v) => v === Infinity ? 'vô cực' : v < 1 ? Math.round(v * 100) + ' cm' : (Math.round(v * 10) / 10) + ' m';
      const metered = o.diff, ev = Math.max(-3, Math.min(3, metered)); $('[data-q=mode]').textContent = st.mode; const tx = { ti: SIM.ts(o.t), fi: 'f/' + o.f, ii: 'ISO ' + o.iso, kwb: st.kwb + 'K', mm: st.mm + 'mm', d: FM.d(st.d) }; for (const k in tx) $(`[data-q=${k}]`).textContent = tx[k]; $('.mt i').style.left = 50 + ev / 3 * 50 + '%'; $('#evt').textContent = `${ev >= 0 ? '+' : ''}${ev.toFixed(1)} EV`; $$('[data-q]').forEach((b) => b.classList.toggle('lk', b.dataset.q !== 'mode' && $(`[data-c=${b.dataset.q}] input`).disabled)); mark();
      $('#facts').innerHTML = [['Vùng nét', I.far === Infinity ? `${m(I.near)} tới vô cực` : `${m(I.near)} – ${m(I.far)} (dày ${m(I.dof)})`], ['Góc nhìn', `${Math.round(I.fov)}°, như ${I.eq}mm full-frame`], ['Tốc độ cầm tay an toàn', SIM.ts(I.safe) + ' trở lên']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      $('#adv').innerHTML = SIM.advise(st, r).map(([k, t]) => `<li class="${k}">${t}</li>`).join('');
      if (mis >= 0) { const w = MIS[mis].ok(r); $('#mst').innerHTML = w ? `<b class="win">Đạt.</b> ${MIS[mis].n}: thông số này dùng được ngoài thực tế.` : `<b>${MIS[mis].n}.</b> ${MIS[mis].d} Gợi ý: ${MIS[mis].tip}`; }
    }
    // bấm, kéo, lăn chuột hoặc phím mũi tên ngay trên thanh thông số dưới ảnh
    let open = ''; const inp = (k) => $(`[data-c=${k}] input`);
    const turn = (k, i) => { const n = inp(k); i = Math.max(0, Math.min(+n.max, i)); if (i !== +n.value) { n.value = i; n.oninput(); } };
    const free = (k) => { if (!inp(k).disabled) return true; toast(k === 'ec' ? 'Bù sáng chỉ dùng ở chế độ P, A, S' : `Máy đang tự chọn số này. Đổi sang chế độ M để tự chỉnh`); return false; };
    function mark() { const D = $('#dial'); if (!open) return; $$('button', D).forEach((b, i) => { const on = i === +inp(open).value; if (on && b.getAttribute('aria-pressed') !== 'true') D.scrollLeft = b.offsetLeft - D.clientWidth / 2 + b.offsetWidth / 2; b.setAttribute('aria-pressed', on); }); }
    const dial = (k) => { open = open === k ? '' : k; const D = $('#dial'); $$('[data-q]').forEach((b) => b.dataset.q !== 'mode' && b.setAttribute('aria-expanded', b.dataset.q === open)); D.hidden = !open; if (!open) return; D.innerHTML = V[open].map((v, i) => `<button type="button" data-i="${i}">${FM[open](v)}</button>`).join(''); $$('button', D).forEach((b) => b.onclick = () => turn(open, +b.dataset.i)); mark(); };
    $$('[data-q]').forEach((b) => { const k = b.dataset.q; if (k === 'mode') { b.onclick = () => { if (open) dial(open); $(`[data-g=mode] [data-v=${'PASM'['PASM'.indexOf(st.mode) + 1] || 'P'}]`).click(); }; return; }
      let x0 = null, i0 = 0, moved = false; b.onpointerdown = (e) => { x0 = e.clientX; i0 = +inp(k).value; moved = false; };
      b.onpointermove = (e) => { if (x0 === null) return; const dx = e.clientX - x0; if (!moved && Math.abs(dx) > 7) { moved = true; b.setPointerCapture(e.pointerId); if (!free(k)) x0 = null; } if (moved && x0 !== null) turn(k, i0 + Math.round(dx / 14)); };
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { x0 = null; }; b.onclick = () => { if (moved) { moved = false; return; } if (open === k || free(k)) dial(k); };
      b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); if (free(k)) turn(k, +inp(k).value + d); } };
      b.addEventListener('wheel', (e) => { e.preventDefault(); if (!inp(k).disabled) turn(k, +inp(k).value + (e.deltaY < 0 ? 1 : -1)); }, { passive: false }); });
    $$('[data-c] input').forEach((n) => n.oninput = () => { const k = n.closest('[data-c]').dataset.c, v = V[k][+n.value]; if (k === 'mm') { if ($('#keep').checked) st.d = Math.max(.5, Math.min(60, st.d * v / st.mm)); st.mm = v; } else st[k] = ['fi', 'ti', 'ii', 'power'].includes(k) ? +n.value : v; put(); queue(); });
    $$('[data-g]:not([data-g=nv]) button').forEach((b) => b.onclick = () => { const k = b.closest('[data-g]').dataset.g, o = SIM.solve(st); if (k === 'mode') { st.fi = SIM.near(SIM.F, o.f); st.ti = SIM.near(SIM.T, o.t); st.ii = SIM.near(SIM.ISO, o.iso); if (b.dataset.v === 'M') st.ec = 0; } st[k] = ['nd', 'act'].includes(k) ? +b.dataset.v : b.dataset.v; if (k === 'scn' && mis < 0) Object.assign(st, start(st.scn)); put(); queue(); });
    $$('[data-b]').forEach((b) => b.onchange = () => { st[b.dataset.b] = b.checked; put(); queue(); });
    $$('[data-mi]').forEach((b) => b.onclick = () => { mis = +b.dataset.mi; st = Object.assign({}, SIM.DEF, MIS[mis].set); $$('[data-mi]').forEach((x) => x.setAttribute('aria-pressed', x === b)); put(); queue(); $('.sim').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); });
    const load = () => { queue(); if (DL && DL.ok && !DL.ready) DL.when(queue); }; pick(load); put(); draw(); if (DL && DL.ok && !DL.ready) DL.when(queue);
  }

  /* ---------- Phòng đèn ---------- */
  let L = Object.assign({}, LT.DEF);
  function lightPage() {
    main.innerHTML = `<h1>Phòng đèn</h1><p class="lead">Kéo chấm đèn quanh nhân vật${DL && DL.ok ? ', kéo ngang trên ảnh để xoay nhân vật' : ''}. Bóng trên mặt được tính theo hướng đèn, nên bạn thấy đúng thứ sẽ xảy ra khi đánh đèn thật.</p>
    <div class="lab"><canvas id="lc" width="${LT.W}" height="${LT.H}" role="img" aria-label="Khuôn mặt dưới ánh đèn hiện tại"></canvas>
      <div><svg id="lp" viewBox="-130 -120 260 250" role="img" aria-label="Sơ đồ đèn nhìn từ trên xuống"><circle r="92" class="ring"/><g id="lbeam"></g><circle r="20" class="subj"/><path d="M-5 19L0 28L5 19Z" class="subj"/><g id="lrefl"></g><g transform="translate(0 112)"><rect x="-14" y="-7" width="28" height="17" rx="3" class="cam"/><rect x="-6" y="-14" width="12" height="8" class="cam"/></g><g id="lamp" tabindex="0" role="slider" aria-label="Góc đèn" aria-valuemin="-180" aria-valuemax="180"><circle r="24" fill="transparent"/><circle r="13" class="lamp"/></g></svg><p class="hint">Kéo chấm vàng, hoặc chọn nó rồi dùng phím mũi tên.</p></div>
      <div class="panel" id="lpan">${who()}${[['az', 'Hướng đèn', -180, 180, 1, '°'], ['el', 'Độ cao', -40, 80, 1, '°'], ['soft', 'Độ mềm', 0, 1, .05, ''], ['pow', 'Công suất', .25, 2, .05, ''], ['k', 'Màu đèn', 2600, 8000, 100, 'K'], ['wb', 'WB trên máy', 2600, 8000, 100, 'K'], ['amb', 'Sáng môi trường', 0, 4, .1, '']].map(([k, n, a, b, s]) => `<div class="ctl" data-l="${k}"><label for="l-${k}">${n}</label><output></output><input id="l-${k}" type="range" min="${a}" max="${b}" step="${s}"></div>`).join('')}
      ${seg('refl', 'Tấm hắt', [['none', 'Không'], ['white', 'Trắng'], ['silver', 'Bạc'], ['gold', 'Vàng'], ['black', 'Đen']], L.refl)}<div class="cks"><label class="ck"><input type="checkbox" data-lb="under"> Hắt từ dưới cằm</label><label class="ck"><input type="checkbox" data-lb="rim"> Thêm đèn ven</label>${DL && DL.ok ? '<label class="ck" id="hat"><input type="checkbox" data-lb="hat"> Đội mũ (mũ che bớt đèn)</label>' : ''}</div></div></div>
    <h2>Kiểu đánh đèn</h2><div class="pre">${LT.PRE.map((p, i) => `<button data-p="${i}" aria-pressed="false"><canvas width="${LT.W}" height="${LT.H}" aria-hidden="true"></canvas><b>${p.n}</b><span>${p.d}</span></button>`).join('')}</div>
    <section class="prose">${window.KNOW.find((k) => k.id === 'flash').h.replace(/<table>/g, '<div class="tw"><table>').replace(/<\/table>/g, '</table></div>')}</section>`;
    let raf, idle; const fm = { az: (v) => v === 0 ? 'chính diện' : Math.abs(v) + '° ' + (v > 0 ? 'phải' : 'trái'), el: (v) => v + '°', soft: (v) => v < .15 ? 'gắt' : v < .5 ? 'vừa' : 'mềm', pow: (v) => (v >= 1 ? '+' : '') + Math.log2(v).toFixed(1) + ' EV', k: (v) => v + 'K', wb: (v) => v + 'K', amb: (v) => v < .3 ? 'tối' : v < 1.8 ? 'ít' : 'nhiều' };
    const upd = () => {
      Object.keys(fm).forEach((k) => { const c = $(`[data-l=${k}]`); $('input', c).value = L[k]; $('output', c).textContent = fm[k](L[k]); }); $$('#lpan [data-g=refl] button').forEach((b) => b.setAttribute('aria-pressed', L.refl === b.dataset.v)); $$('[data-lb]').forEach((b) => b.checked = L[b.dataset.lb]);
      const a = L.az * Math.PI / 180, x = Math.sin(a) * 92, y = Math.cos(a) * 92, lamp = $('#lamp'); lamp.setAttribute('transform', `translate(${x} ${y})`); lamp.setAttribute('aria-valuenow', L.az); lamp.setAttribute('aria-valuetext', fm.az(L.az));
      const w = 6 + L.soft * 26, px = Math.cos(a), py = -Math.sin(a); $('#lbeam').innerHTML = `<path class="beam" d="M${x + px * w} ${y + py * w}L${px * 22} ${py * 22}L${-px * 22} ${-py * 22}L${x - px * w} ${y - py * w}Z"/><path class="sbx" d="M${x + px * w} ${y + py * w}L${x - px * w} ${y - py * w}"/>`;
      const ra = (L.under ? 0 : L.az > 0 ? -62 : 62) * Math.PI / 180, rx = Math.sin(ra) * 52, ry = Math.cos(ra) * 52, qx = Math.cos(ra) * 24, qy = -Math.sin(ra) * 24; $('#lrefl').innerHTML = L.refl === 'none' ? '' : `<path class="rf ${L.refl}" d="M${rx - qx} ${ry - qy}L${rx + qx} ${ry + qy}"/>`;
      cancelAnimationFrame(raf); clearTimeout(idle); raf = requestAnimationFrame(() => { const c = $('#lc'); if (!c) return; LT.render(c, L, true); idle = setTimeout(() => $('#lc') && LT.render($('#lc'), L), 140); });
    };
    const un = () => $$('[data-p]').forEach((b) => b.setAttribute('aria-pressed', false));
    $$('[data-l] input').forEach((n) => n.oninput = () => { L[n.closest('[data-l]').dataset.l] = +n.value; un(); upd(); }); $$('#lpan [data-g=refl] button').forEach((b) => b.onclick = () => { L.refl = b.dataset.v; un(); upd(); }); $$('[data-lb]').forEach((b) => b.onchange = () => { L[b.dataset.lb] = b.checked; un(); upd(); });
    const svg = $('#lp'), lamp = $('#lamp'); const mv = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); L.az = Math.round(Math.atan2(p.x, p.y) * 180 / Math.PI); un(); upd(); };
    lamp.onpointerdown = (e) => { e.preventDefault(); lamp.focus(); lamp.setPointerCapture(e.pointerId); lamp.onpointermove = mv; }; lamp.onpointerup = lamp.onpointercancel = () => lamp.onpointermove = null; lamp.onkeydown = (e) => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (!d) return; e.preventDefault(); L.az = ((L.az + d + 540) % 360) - 180; un(); upd(); };
    $$('[data-p]').forEach((b, i) => { b.onclick = () => { const p = LT.PRE[i]; L = Object.assign({}, LT.DEF, p, { hat: L.hat, turn: L.turn }); un(); b.setAttribute('aria-pressed', true); upd(); $('.lab').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); }; });
    const thumbs = () => $$('[data-p]').forEach((b, i) => setTimeout(() => b.isConnected && LT.render($('canvas', b), Object.assign({}, LT.DEF, LT.PRE[i])), 60 + i * 50));
    const hatOn = () => { const h = $('#hat'); if (h) h.hidden = !DL.LIST[DL.cur].hat; }; pick(() => { L.turn = 0; hatOn(); upd(); thumbs(); }); hatOn();
    if (DL && DL.ok) { const c = $('#lc'); let x0 = null, t0 = 0; c.classList.add('turn'); c.onpointerdown = (e) => { x0 = e.clientX; t0 = L.turn || 0; c.setPointerCapture(e.pointerId); }; c.onpointermove = (e) => { if (x0 !== null) { L.turn = t0 - (e.clientX - x0) * .01; upd(); } }; c.onpointerup = c.onpointercancel = () => { x0 = null; }; }
    thumbs(); upd();
  }

  /* ---------- Kiến thức ---------- */
  function knowPage(id) {
    main.innerHTML = `<h1>Thông số và chế độ chụp</h1><nav class="toc" aria-label="Mục trong trang"><a href="#/kien-thuc/che-do">Chế độ P A S M</a>${window.KNOW.map((k) => `<a href="#/kien-thuc/${k.id}">${k.n}</a>`).join('')}<a href="#/kien-thuc/chuyen-dong">Cỡ cảnh, góc, chuyển động</a></nav>
    <section class="prose" id="k-che-do"><h2>Chế độ chụp nào cho cảnh nào</h2><div class="tw"><table><thead><tr><th>Chế độ</th><th>Ai chọn gì</th><th>Dùng cho</th><th>Mẹo</th></tr></thead><tbody>${window.MODES.map((m) => `<tr><th scope="row">${m[0]}</th><td>${m[1]}</td><td>${m[2]}</td><td>${m[3]}</td></tr>`).join('')}</tbody></table></div></section>
    ${window.KNOW.map((k) => `<section class="prose" id="k-${k.id}"><h2>${k.n}</h2>${k.h.replace(/<table>/g, '<div class="tw"><table>').replace(/<\/table>/g, '</table></div>')}${k.sim ? `<a class="btn" href="#/mo-phong/${k.sim}">Thử trong mô phỏng</a>` : ''}</section>`).join('')}
    <section id="k-chuyen-dong"><h2>Cỡ cảnh, góc máy, chuyển động</h2><h3>Sáu cỡ cảnh</h3><div class="gl">${Object.entries(window.SIZES).map(([k, v]) => `<div><div class="finder">${finder('chua', { c: k, g: 'eye', m: 'static', at: k === 'ews' || k === 'ws' ? 'main' : 'person' })}<span class="fr"></span></div><b>${v[0]}</b><p>${v[1]}</p></div>`).join('')}</div>
    <h3>Chuyển động máy</h3><div class="gl">${Object.entries(window.MOVES).map(([k, v]) => `<div><button class="finder" data-play aria-label="Phát: ${v[0]}">${finder('dinh', { c: 'ws', g: 'eye', m: k, at: 'main' })}<span class="fr"></span><span class="bar"><i></i></span></button><b>${v[0]}</b><p>${v[1]}</p></div>`).join('')}</div>
    <h3>Góc máy</h3><div class="gl ang">${Object.entries(window.ANGLES).map(([k, v]) => `<div>${plan({ c: 'ms', g: k, m: 'static', f: 35 })}<b>${v[0]}</b><p>${v[1]}</p></div>`).join('')}</div></section>`;
    const ks = window.KELV, hex = (k) => { const c = SIM.kelvin(k), m = Math.max(...c); return `rgb(${c.map((v) => SIM.SRGB[(v / m * 4096) | 0]).join()})`; };
    $('#kstrip').innerHTML = `<div class="kst">${ks.map(([k, n]) => `<div style="background:${hex(k)}"><b>${k}K</b><span>${n}</span></div>`).join('')}</div>`;
    const pos = (v) => Math.log(v / 9) / Math.log(400 / 9) * 100; $('#lensbar').innerHTML = `<div class="lens">${window.LENSES.map((l) => `<div><b>${l[0]}</b><span class="tr"><i style="left:${pos(l[1])}%;width:${Math.max(1.6, pos(l[2]) - pos(l[1]))}%"></i></span><span>${l[3]}. ${l[4]}.</span></div>`).join('')}<div class="lx"><b></b><span class="tr">${[10, 16, 30, 56, 100, 200, 350].map((v) => `<em style="left:${pos(v)}%">${v}</em>`).join('')}</span><span>mm trên APS-C</span></div></div>`;
    const cp = [['Một phần ba', 'nui', 'M33.3 0V56M66.7 0V56M0 18.7H100M0 37.4H100'], ['Đối xứng', 'disan', 'M50 0V56'], ['Đường dẫn', 'thethao', 'M0 56L50 12L100 56'], ['Khung trong khung', 'lang', 'M36 56V30Q50 10 64 30V56'], ['Khoảng trống', 'dem', 'M0 34H100'], ['Ba lớp', 'bien', 'M0 26H100M0 43H100']]; $('#compo').innerHTML = `<div class="gl">${cp.map(([n, id2, d]) => `<div><div class="finder"><svg viewBox="100 60 1400 788" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art(id2)}</svg><svg class="ov" viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg></div><b>${n}</b></div>`).join('')}</div>`;
    if (id) { const el = $('#k-' + id); if (el) { el.scrollIntoView(); return true; } }
  }
  function stylePage() {
    main.innerHTML = `<h1>Phong cách chụp</h1><p class="lead">Chọn một phong cách trước khi đi, rồi đặt máy theo nó. Màu ở hình minh hoạ là phỏng theo, không phải bộ chỉnh màu.</p><div class="sty">${window.STYLES.map((s) => `<article><div class="finder"><svg style="filter:${s[2]}" viewBox="240 120 1120 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S.art(s[1])}</svg></div><h2>${s[0]}</h2><p>${s[5]}</p><dl><div><dt>Đặt máy</dt><dd>${s[3]}</dd></div><div><dt>WB</dt><dd>${s[4]}</dd></div><div><dt>Hợp với</dt><dd>${s[6]}</dd></div></dl></article>`).join('')}</div>`;
  }

  /* ---------- Bảng quay ---------- */
  function save() { store.set('ks-list', list); store.set('ks-done', done); store.set('ks-kit', kit); $('#cnt').textContent = list.length || ''; }
  function sync(b) { const on = saved(b.dataset.save); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Đã có trong bảng quay' : 'Thêm vào bảng quay'; }
  function listPage() {
    list = list.filter((x) => { const [a, b] = x.split('.'); return topic(a) && topic(a).shots[b]; }); const n = list.filter((x) => done[x]).length;
    main.innerHTML = `<h1>Bảng quay</h1>${list.length ? `<p class="lead" id="pg">Đã quay ${n} trên ${list.length} shot.</p><div class="acts"><button id="cp">Chép thành văn bản</button><button id="pr">In</button><button id="cl">Xoá cả bảng</button></div><ol class="run">${list.map((x, k) => { const [a, b] = x.split('.'), t = topic(a), s = shot(t, +b); return `<li class="${done[x] ? 'dn' : ''}"><label><input type="checkbox" data-d="${x}" ${done[x] ? 'checked' : ''}><span class="finder">${finder(a, s, 'end')}</span><span><b>${esc(s.n)}</b><small>${t.n}. ${window.SIZES[s.c][0]}, ${window.ANGLES[s.g][0].toLowerCase()}, ${window.MOVES[s.m][0].toLowerCase()}. ${s.f ? s.f + 'mm' : 'Flycam'}</small><small>${esc(s.s)}</small></span></label><span class="mvb"><button data-up="${k}" aria-label="Đưa ${esc(s.n)} lên" ${k ? '' : 'disabled'}>Lên</button><button data-rm="${x}" aria-label="Bỏ ${esc(s.n)}">Bỏ</button></span></li>`; }).join('')}</ol>` : '<p class="lead">Bảng đang trống. Mở một chủ đề rồi bấm “Thêm vào bảng quay” ở shot bạn cần.</p><a class="btn" href="#/">Chọn chủ đề</a>'}
    <h2>Kiểm tra đồ trước khi đi</h2><ul class="kit">${window.KIT.map((k, i) => `<li><label class="ck"><input type="checkbox" data-k="${i}" ${kit[i] ? 'checked' : ''}> ${k}</label></li>`).join('')}</ul><button id="kr">Bỏ chọn tất cả đồ</button><p class="hint">Bảng này chỉ lưu trên thiết bị bạn đang dùng.</p>`;
    $$('[data-d]').forEach((c) => c.onchange = () => { done[c.dataset.d] = c.checked; c.closest('li').classList.toggle('dn', c.checked); save(); $('#pg').textContent = `Đã quay ${list.filter((x) => done[x]).length} trên ${list.length} shot.`; });
    $$('[data-rm]').forEach((b) => b.onclick = () => { list = list.filter((x) => x !== b.dataset.rm); delete done[b.dataset.rm]; save(); listPage(); }); $$('[data-up]').forEach((b) => b.onclick = () => { const i = +b.dataset.up; [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); listPage(); }); $$('[data-k]').forEach((c) => c.onchange = () => { kit[c.dataset.k] = c.checked; save(); }); $('#kr').onclick = () => { kit = {}; save(); listPage(); };
    if (list.length) { $('#pr').onclick = () => print(); $('#cl').onclick = () => { if (confirm(`Xoá ${list.length} shot khỏi bảng quay?`)) { list = []; done = {}; save(); listPage(); } }; $('#cp').onclick = async () => { const tx = list.map((x, k) => { const [a, b] = x.split('.'), s = shot(topic(a), +b); return `${k + 1}. ${s.n} (${topic(a).n})\n   ${window.SIZES[s.c][0]}, ${window.ANGLES[s.g][0]}, ${window.MOVES[s.m][0]}, ${s.f ? s.f + 'mm' : 'Flycam'}\n   ${s.s}\n   ${s.how}`; }).join('\n'); try { await navigator.clipboard.writeText(tx); toast('Đã chép danh sách shot'); } catch { toast('Trình duyệt không cho chép. Hãy dùng nút In.'); } }; }
  }
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); }

  document.addEventListener('click', (e) => { const p = e.target.closest('[data-play]'); if (p) return play(p); const s = e.target.closest('[data-save]'); if (s) { const id = s.dataset.save; if (saved(id)) { list = list.filter((x) => x !== id); toast('Đã bỏ khỏi bảng quay'); } else { list.push(id); toast('Đã thêm vào bảng quay'); } save(); sync(s); } });
  function route(ev) {
    const [, a = '', b, c] = location.hash.split('/').map((x) => /^[a-z0-9-]*$/.test(x) ? x : ''); const pages = { '': home, 'chu-de': () => topicPage(b, c), 'tao-dang': () => posePage(b, c), 'mo-phong': () => simPage(b), 'phong-den': lightPage, 'kien-thuc': () => knowPage(b), 'phong-cach': stylePage, 'bang-quay': listPage };
    const kept = (Object.hasOwn(pages, a) ? pages[a] : home)(); $$('#nav a').forEach((l) => { const on = l.getAttribute('href') === '#/' + (a === 'chu-de' ? '' : a); if (on) { l.setAttribute('aria-current', 'page'); const n = $('#nav'); n.scrollLeft = l.offsetLeft - n.offsetLeft - 60; } else l.removeAttribute('aria-current'); });
    const h = $('h1', main); document.title = (a && h ? h.textContent + ' | ' : '') + 'Sổ tay cảnh quay'; if (kept !== true) scrollTo(0, 0); if (ev) main.focus({ preventScroll: true });
  }
  const root = document.documentElement, th = store.get('ks-theme', null); if (th) root.dataset.theme = th; const dark = () => root.dataset.theme === 'dark'; const lab = () => $('#theme').textContent = dark() ? 'Nền sáng' : 'Nền tối'; lab();
  $('#theme').onclick = () => { root.dataset.theme = dark() ? 'light' : 'dark'; store.set('ks-theme', root.dataset.theme); lab(); };
  $('.skip').onclick = (e) => { e.preventDefault(); main.focus(); };
  save(); addEventListener('hashchange', route); route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
