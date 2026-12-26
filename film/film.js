/* Film a mintapéldákhoz – lejátszó: idővonal, vezérlők, 3D nézet (three.js), ráfektetett feliratréteg, szinkron grafikon.
   A jelenetet a film/<név>.js adja (data-film="<név>"). Minden megjelenő szöveg a HTML-ben van (lépések, képletek,
   címkék: .mpf-lab [data-k]), ezért a fordítás a szokásos úton megy; itt csak számformázás és rajzolás történik.
   A kép az idő tiszta függvénye (update(t)), így az idősáv bárhová húzható. Csak akkor rajzol, ha változik valami. */
import * as THREE from '../vendor/three/three.module.min.js';
export { THREE };

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const sm = (t, a, b) => { if (b <= a) return t >= a ? 1 : 0; const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const lerp = (a, b, u) => a + (b - a) * u;
export const win = (t, a, b, f = 0.7) => sm(t, a, a + f) * (1 - sm(t, b - f, b));   // a-nál megjelenik, b-nél eltűnik
export const EN = (document.documentElement.lang || '').toLowerCase().startsWith('en');
export const fmt = (v, d = 2) => { const s = Math.abs(v).toFixed(d); return (v < 0 && +s !== 0 ? '−' : '') + (EN ? s : s.replace('.', ',')); };

/* ---------- szöveg vászonra: <sub> valódi alsó index, <b> kövér; a formázás-őr jeleit (lágy kötőjel stb.) kiszűri ---------- */
const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const RC = new Map();
function runs(html) {
  let r = RC.get(html); if (r) return r; r = []; let sub = false, sup = false, b = false;
  const clean = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[\u00AD\u200B\u2060]/g, '').replace(/[\u00A0\u202F]/g, ' ').replace(/\u2011/g, '-');
  String(html).split(/(<\/?(?:sub|sup|b|strong)>)/i).forEach((p) => {
    if (!p) return; const m = /^<(\/)?(sub|sup|b|strong)>$/i.exec(p);
    if (m) { const k = m[2].toLowerCase(); if (k === 'sub') sub = !m[1]; else if (k === 'sup') sup = !m[1]; else b = !m[1]; }
    else { const s = clean(p.replace(/<[^>]+>/g, '')); if (s) r.push({ s, sub, sup, b }); }
  });
  RC.set(html, r); return r;
}
export function richW(ctx, html, size = 13, weight = 600) {
  let w = 0; for (const r of runs(html)) { ctx.font = `${r.b ? 800 : weight} ${r.sub || r.sup ? size * 0.7 : size}px ${FONT}`; w += ctx.measureText(r.s).width; } return w;
}
let REC = null, RTAG = '';   // ellenőrzéshez (tools/qa/film.py --scan): a kirajzolt feliratok befoglaló téglalapjai
export function rich(ctx, html, x, y, o = {}) {
  const size = o.size || 13, weight = o.weight || 600, a = o.alpha == null ? 1 : o.alpha; if (a <= 0.01 || !html) return 0;
  const w = richW(ctx, html, size, weight);
  if (REC && a * ctx.globalAlpha > 0.6 && !o.norec) { const bx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; REC.push([RTAG, Math.round(bx), Math.round(y - size), Math.round(w), Math.round(size * 1.25), String(html).replace(/<[^>]+>/g, ''), o.rot ? 1 : 0]); }
  ctx.save(); ctx.globalAlpha *= a; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }   // rot: elforgatás a horgonypont körül (pl. ferde vonal mentén futó felirat)
  const cx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  if (o.box) {   // kis hátlap (kiemelt értékhez)
    const px = size * 0.55, py = size * 0.42, bx = cx - px, by = y - size - py + size * 0.12, bw = w + 2 * px, bh = size + 2 * py + size * 0.1, rr = Math.min(8, bh / 2);
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, rr) : ctx.rect(bx, by, bw, bh);
    ctx.fillStyle = o.box; ctx.fill(); if (o.boxLine) { ctx.strokeStyle = o.boxLine; ctx.lineWidth = 1.2; ctx.stroke(); }
  }
  for (const pass of (o.halo === false || o.box ? [1] : [0, 1])) {
    let px = cx;
    for (const r of runs(html)) {
      const fs = r.sub || r.sup ? size * 0.7 : size, yy = y + (r.sub ? size * 0.25 : r.sup ? -size * 0.4 : 0);
      ctx.font = `${r.b ? 800 : weight} ${fs}px ${FONT}`;
      if (pass === 0) { ctx.strokeStyle = o.halo || 'rgba(255,255,255,.94)'; ctx.lineWidth = Math.max(3, size * 0.32); ctx.strokeText(r.s, px, yy); }
      else { ctx.fillStyle = o.color || '#1B2530'; ctx.fillText(r.s, px, yy); }
      px += ctx.measureText(r.s).width;
    }
  }
  ctx.restore(); return w;
}

/* ---------- rajzsegédek a feliratréteghez és a grafikonhoz (képpontban) ---------- */
function tools(ctx, W, H, base) {
  const fs = (k = 1) => base * k;
  const path = (pts, close) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath(); };
  const T = {
    ctx, W, H, fs,
    /* felirat; ha oldalt kicsit kilógna a képből, annyival beljebb kerül (fit: false kikapcsolja) */
    text(html, x, y, o = {}) {
      const size = fs(o.k || 1);
      if (html && !o.rot && o.fit !== false) { const w = richW(ctx, html, size, o.weight || 600), m = 3 + (o.box ? size * 0.6 : 0), xl = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, lo = m - xl, hi = xl + w - (W - m);
        if (lo > 0 && lo < w * 0.75) x += lo; else if (hi > 0 && hi < w * 0.75) x -= hi; }
      return rich(ctx, html, x, y, { size, ...o });
    },
    width(html, k = 1, weight = 600) { return richW(ctx, html, fs(k), weight); },
    poly(pts, o = {}) {
      const a = o.alpha == null ? 1 : o.alpha; if (a <= 0.01 || pts.length < 2) return; ctx.save(); ctx.globalAlpha *= a; path(pts, o.close !== false && !!o.fill || o.close);
      if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
      if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.width || 1.5; ctx.setLineDash(o.dash || []); ctx.lineJoin = 'round'; ctx.lineCap = o.cap || 'round'; ctx.stroke(); }
      ctx.restore();
    },
    line(a, b, o = {}) { T.poly([a, b], { stroke: o.color || '#1B2530', width: o.width, dash: o.dash, alpha: o.alpha, cap: o.cap }); },
    arrow(a, b, o = {}) {   // a → b, nyílheggyel b-nél
      const al = o.alpha == null ? 1 : o.alpha; if (al <= 0.01) return; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1) return;
      const ux = dx / l, uy = dy / l, hh = Math.min(o.head || 7, l * 0.6), hw = hh * 0.42, c = o.color || '#1B2530';
      T.poly([a, [b[0] - ux * hh * 0.8, b[1] - uy * hh * 0.8]], { stroke: c, width: o.width || 1.6, alpha: al, dash: o.dash, cap: 'butt' });
      T.poly([b, [b[0] - ux * hh - uy * hw, b[1] - uy * hh + ux * hw], [b[0] - ux * hh + uy * hw, b[1] - uy * hh - ux * hw]], { fill: c, alpha: al });
    },
    dot(p, o = {}) { const a = o.alpha == null ? 1 : o.alpha; if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(p[0], p[1], o.r || 4, 0, 6.2832);
      ctx.fillStyle = o.color || '#C8502E'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = o.ring || '#fff'; ctx.stroke(); ctx.restore(); },
    /* méretvonal a és b között, végjelekkel; a felirat a vonal mellett (side: merőleges eltolás képpontban, lehet negatív) */
    dim(a, b, html, o = {}) {
      const al = o.alpha == null ? 1 : o.alpha; if (al <= 0.01) return; const c = o.color || '#3A4753', dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, tk = 4.5;
      T.line(a, b, { color: c, width: 1.2, alpha: al });
      [a, b].forEach((p) => T.line([p[0] - nx * tk, p[1] - ny * tk], [p[0] + nx * tk, p[1] + ny * tk], { color: c, width: 1.2, alpha: al }));
      const f = o.at == null ? 0.5 : o.at, mx = a[0] + dx * f + nx * (o.side || 0), my = a[1] + dy * f + ny * (o.side || 0);   // at: a felirat helye a vonal mentén (0…1)
      T.text(html, mx + (o.dx || 0), my + (o.dy || 0) + fs(o.k || 0.92) * 0.36, { k: o.k || 0.92, align: o.align || 'center', color: o.tcolor || c, alpha: al, weight: o.weight || 600 });
    },
  };
  return T;
}

/* ---------- a lejátszó ---------- */
export async function mount(root) {
  if (root.__film) return root.__film;
  const q = (s) => root.querySelector(s), qa = (s) => [...root.querySelectorAll(s)];
  const LEN = +root.dataset.len, caps = qa('.mpf-cap'), T0 = caps.map((c) => +c.dataset.t0), dots = qa('.mpf-dot');
  const forms = qa('.mpf-cap [data-at], .mpf-cap [data-s]').map((el) => ({ el, cap: caps.indexOf(el.closest('.mpf-cap')), at: +el.closest('.mpf-cap').dataset.t0 + +(el.dataset.at || 0), on: null }));
  const heads = caps.map((c) => c.querySelector('h4'));
  const view = q('.mpf-view'), ovc = q('.mpf-ov'), grc = q('.mpf-graph canvas'), range = q('.mpf-range'), big = q('.mpf-big');
  let glc = q('.mpf-gl');
  const bPlay = q('.mpf-play'), bPause = q('.mpf-pause');
  const L = {}; qa('.mpf-lab [data-k]').forEach((e) => { L[e.dataset.k] = e.innerHTML; });

  /* a 3D rajzoló csak addig él, amíg a film a képernyő közelében van: egy oldalon sok film van, a böngésző viszont csak néhány WebGL-környezetet enged */
  let renderer = null, glTried = false;
  function glOn() {
    if (renderer) return; if (glTried && root.classList.contains('mpf-nogl')) return;
    if (glTried) { const n = glc.cloneNode(false); glc.replaceWith(n); glc = n; wireGL(); }   // új vászon: az elengedett környezet nem éled újra
    glTried = true;
    try { renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: true, powerPreference: 'low-power' }); renderer.setClearColor(0x000000, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
    catch (e) { renderer = null; root.classList.add('mpf-nogl'); }
    if (renderer && VW > 10) { renderer.setPixelRatio(DPR); renderer.setSize(VW, VH, false); }
  }
  function glOff() { if (!renderer) return; const r = renderer; renderer = null; try { r.dispose(); r.forceContextLoss(); } catch (e) { /* már elveszett */ } }
  function wireGL() { glc.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setPlay(false); if (renderer) { const r = renderer; renderer = null; try { r.dispose(); } catch (x) { /* – */ } } }); }
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1.5, 0.1, 120);
  const mod = await import(`./${root.dataset.film}.js`);
  const S = mod.default({ scene, camera, L, small: Math.min(window.innerWidth, window.innerHeight) < 700 });
  /* idő: a jelenet „jelenetidőben” van megírva, és megadja a szakaszai határait (S.ts: a lépések kezdete és a vége). A film a lépéseket a szöveg hosszához nyújtva
     játssza le: a lépések kezdete (data-t0) és a hossz (data-len) filmidőben áll. A képletek megjelenése: data-s = másodperc a lépés jelenetidejében, vagy data-at = filmidőben. */
  const TS = S.ts || (root.dataset.ts || '').split(',').filter(Boolean).map(Number), TF = S.ts ? T0.concat([LEN]) : (root.dataset.tf || '').split(',').filter(Boolean).map(Number);
  if (S.ts && TS.length !== TF.length) console.warn('film', root.dataset.film, 'lépések:', TF.length - 1, 'jelenetszakaszok:', TS.length - 1);
  const warp = (x) => { if (TF.length < 2 || TS.length !== TF.length) return x; let i = 0; while (i < TF.length - 2 && x >= TF[i + 1]) i++; const d = TF[i + 1] - TF[i]; return d > 1e-9 ? TS[i] + (x - TF[i]) * (TS[i + 1] - TS[i]) / d : TS[i + 1]; };
  for (const f of forms) if (f.el.dataset.s != null && TS.length === TF.length && f.cap >= 0) { const i = f.cap, k = (TF[i + 1] - TF[i]) / ((TS[i + 1] - TS[i]) || 1); f.at = TF[i] + Math.min(+f.el.dataset.s * k, TF[i + 1] - TF[i] - 0.4); }

  let t = 0, playing = false, speed = 1, yaw = 0, last = 0, raf = 0, VW = 0, VH = 0, GW = 0, GH = 0, DPR = 1, active = -1, seeking = false;

  function ui() {
    let i = 0; T0.forEach((v, j) => { if (t >= v - 1e-6) i = j; });
    if (i !== active) { active = i; caps.forEach((c, j) => c.classList.toggle('on', j === i)); dots.forEach((d, j) => { d.classList.toggle('on', j === i); d.classList.toggle('done', j < i); }); }
    for (const f of forms) { const on = t >= f.at - 1e-6; if (on !== f.on) { f.on = on; f.el.classList.toggle('on', on); } }
    if (!seeking) range.value = t;
  }
  function draw() {
    if (VW && VH) view3d();
    const g = grc.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, GW, GH);
    if (GW && GH) { RTAG = 'gr'; const Gt = tools(g, GW, GH, Math.max(10.5, Math.min(13, 12.5 * GW / 430))); Gt.narrow = GW < 400; S.graph(Gt, warp(t)); }
    ui();
  }
  function view3d() {
    RTAG = 'ov'; const ts = warp(t);
    S.update(ts, { aspect: VW / VH, yaw, narrow: VW < 470 });
    if (renderer) renderer.render(scene, camera);
    const c = ovc.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, VW, VH);
    const v = new THREE.Vector3(), O = tools(c, VW, VH, Math.max(10.5, Math.min(14.5, 13 * VW / 640)));
    O.P = (x, y, z) => { v.set(x, y, z).project(camera); return [(v.x + 1) / 2 * VW, (1 - v.y) / 2 * VH]; }; O.narrow = VW < 470;
    /* a lépés címe a kép bal felső sarkában (a lépés első másodperceiben), a legutóbb megjelent képlet a kép alján */
    let ci = 0; T0.forEach((x, j) => { if (t >= x - 1e-6) ci = j; });
    const aT = win(t, T0[ci] - 0.01, T0[ci] + 3.2, 0.5);
    O.avoid = aT > 0.01 && heads[ci] ? [0, 0, 12 + O.fs() * 1.2 + O.width(heads[ci].innerHTML, 1.05, 700), 12 + O.fs(2.3), aT] : null;   // a jelenet feliratai a cím alatt elhalványulnak
    S.overlay(O, ts);
    RTAG = 'ui';
    if (aT > 0.01 && heads[ci]) O.text(heads[ci].innerHTML, 12 + O.fs() * 0.55, 12 + O.fs(1.5), { k: 1.05, weight: 700, color: '#fff', box: 'rgba(18,54,62,.92)', alpha: aT });
    let cur = null; for (const f of forms) if (f.cap === ci && t >= f.at - 1e-6) cur = f;
    if (cur) {
      const html = cur.el.innerHTML, a = sm(t, cur.at, cur.at + 0.45), pad = 11; let k = 1.04; const maxW = VW - 2 * pad - 22, w0 = O.width(html, k, 600); if (w0 > maxW) k *= maxW / w0;
      const fz = O.fs(k), w = O.width(html, k, 600), bw = w + 2 * pad + 4, bh = fz * 2.0, bx = (VW - bw) / 2, by = VH - bh - 9;
      c.save(); c.globalAlpha = a; c.beginPath(); c.roundRect ? c.roundRect(bx, by, bw, bh, 8) : c.rect(bx, by, bw, bh); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.strokeStyle = 'rgba(27,37,48,.16)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#E0523A'; c.fillRect(bx, by + 6, 3, bh - 12); c.restore();
      O.text(html, bx + pad + 4, by + bh / 2 + fz * 0.36, { k, weight: 600, halo: false, alpha: a });
    }
  }
  function fit() {
    const r = view.getBoundingClientRect(), g = grc.parentElement.getBoundingClientRect(); if (r.width < 10 && g.width < 10) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2); VW = r.width; VH = r.height; GW = g.width; GH = g.height;
    if (VW > 10) { if (renderer) { renderer.setPixelRatio(DPR); renderer.setSize(VW, VH, false); } ovc.width = Math.round(VW * DPR); ovc.height = Math.round(VH * DPR); camera.aspect = VW / VH; camera.updateProjectionMatrix(); }
    grc.width = Math.round(GW * DPR); grc.height = Math.round(GH * DPR); draw();
  }
  function setPlay(p) {
    if (p === playing) return; playing = p; root.classList.toggle('mpf-playing', p); bPlay.hidden = p; bPause.hidden = !p;
    if (p) { root.classList.add('mpf-started'); last = performance.now(); raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf);
  }
  function tick(now) {
    if (!playing) return; t += Math.min(0.1, (now - last) / 1000) * speed; last = now;
    if (t >= LEN) { t = LEN; draw(); setPlay(false); return; }
    draw(); raf = requestAnimationFrame(tick);
  }
  const seek = (v) => { t = clamp(v, 0, LEN); if (t > 0) root.classList.add('mpf-started'); draw(); };
  const play = () => { if (t >= LEN - 0.01) t = 0; glOn(); setPlay(true); };

  bPlay.addEventListener('click', play); bPause.addEventListener('click', () => setPlay(false)); big.addEventListener('click', play);
  q('.mpf-prev').addEventListener('click', () => { const c = T0.filter((v) => v < t - 1.5).pop(); seek(c == null ? 0 : c); });
  q('.mpf-next').addEventListener('click', () => { const c = T0.find((v) => v > t + 0.01); seek(c == null ? LEN : c); });
  q('.mpf-re').addEventListener('click', () => { seek(0); setPlay(true); });
  dots.forEach((d, i) => d.addEventListener('click', () => { seek(T0[i]); setPlay(true); }));
  qa('.mpf-sp button').forEach((b) => b.addEventListener('click', () => { speed = +b.dataset.sp; qa('.mpf-sp button').forEach((x) => x.classList.toggle('on', x === b)); }));
  range.addEventListener('input', () => { seeking = true; seek(+range.value); });
  range.addEventListener('change', () => { seeking = false; });
  root.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') return;   // a gombok és az idősáv a saját billentyűiket kezelik
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playing ? setPlay(false) : play(); }
    else if (e.key === 'ArrowRight') q('.mpf-next').click(); else if (e.key === 'ArrowLeft') q('.mpf-prev').click();
  });
  /* a 3D nézet vízszintes húzással forgatható; a függőleges húzás az oldalt görgeti (touch-action: pan-y) */
  let drag = null;
  view.addEventListener('pointerdown', (e) => { if (e.target === big || big.contains(e.target)) return; drag = { x: e.clientX, yaw }; view.setPointerCapture(e.pointerId); view.classList.add('drag'); });
  view.addEventListener('pointermove', (e) => { if (!drag) return; yaw = clamp(drag.yaw - (e.clientX - drag.x) * 0.006, -1.1, 1.1); if (!playing) draw(); });
  const up = () => { drag = null; view.classList.remove('drag'); }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('dblclick', () => { yaw = 0; draw(); });

  if ('ResizeObserver' in window) { const ro = new ResizeObserver(fit); ro.observe(view); ro.observe(grc.parentElement); } else window.addEventListener('resize', fit);
  wireGL();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) setPlay(false); })).observe(root);
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { glOn(); draw(); } else glOff(); }), { rootMargin: '500px 0px' }).observe(root);
  } else glOn();
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPlay(false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw());
  root.classList.add('mpf-ready'); fit();
  return (root.__film = { seek, play, pause: () => setPlay(false), get t() { return t; }, LEN, draw, setYaw(v) { yaw = v; draw(); }, vals: S.vals || null, ts: TS, tf: TF, forms: forms.map((f) => [f.cap, +f.at.toFixed(2)]), get gl() { return !!renderer; }, glOn, glOff,
    scan(x) { REC = []; seek(x); const r = REC; REC = null; return { W: VW, H: VH, GW, GH, boxes: r }; } });
}
