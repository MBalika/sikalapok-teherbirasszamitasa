/* Közös építőkészlet a mintapélda-filmek jeleneteihez: talajtömb rétegekkel (középen elmetszve), alaptestek, teher, kamera,
   a feliratréteg és a grafikon segédei. A jelenetek (jaky.js, kogler.js, kany.js …) ebből építkeznek; a lejátszó a film.js. */
import { THREE, sm, lerp, win, clamp, fmt } from './film.js';
export { THREE, sm, lerp, win, clamp, fmt };

export const C = { st: '#C8502E', sti: '#A63D20', red: '#B3261E', ink: '#1B2530', mute: '#56636F', ax: '#3A4753', teal: '#1E7A84', teali: '#0F5560',
  gold: '#A9781C', goldf: '#C99A3A', goldi: '#7A560F', blue: '#2C6FB0', bluei: '#1D4F85', grey: '#56636F', greyi: '#3F4C57', lvl: '#4F5D69', green: '#3F7D3A' };

/* talajfajták: a metszet színe és mintája, a grafikon sávszíne, a réteghatár vonalszíne */
export const SOIL = {
  sand: { base: '#EFE2B8', dots: ['#CDB877', '#D9C68D', '#BFA864'], n: 520, band: '#F8F0D6', line: 0x9c7b47, ink: '#6B5A2E' },
  clay: { base: '#E4CC9F', dots: ['#B8935A', '#C9A873', '#A98450'], n: 300, dash: 1, band: '#F1E0BE', line: 0x9c7b47, ink: '#6B5A2E' },
  soft: { base: '#D9CBB9', dots: ['#B6A48E', '#C6B6A2', '#A3917B'], n: 340, dash: 1, band: '#EAE0D2', line: 0x8d7c66, ink: '#5F5344' },
  gravel: { base: '#E6DCC6', dots: ['#A8977A', '#C0B093', '#8C7C62'], n: 240, big: 1, band: '#F0E9D9', line: 0x8d7c66, ink: '#5F5344' },
  rock: { base: '#BDB8AF', dots: ['#96918A', '#A8A39B', '#847F78'], n: 230, dash: 1, big: 1, band: '#D3CFC8', line: 0x6f6a63, ink: '#4A463F' },
  fill: { base: '#D8B78C', dots: ['#B8935F', '#C7A574', '#A47E4E'], n: 460, band: '#EAD4B4', line: 0x8a6a3e, ink: '#5E4520' },
};
export function tex(base, dots, n, dash, big, seed = 11) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; const x = rnd() * 256, y = rnd() * 256;
    if (dash) g.fillRect(x, y, (big ? 9 : 4) + rnd() * (big ? 14 : 7), big ? 1.8 : 1.3); else { g.beginPath(); g.arc(x, y, (big ? 1.5 : 0.5) + rnd() * (big ? 2.4 : 1.2), 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const soilTex = (k) => { const s = SOIL[k]; return tex(s.base, s.dots, s.n, s.dash, s.big); };
function brickTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#C9BDB0'; g.fillRect(0, 0, 256, 256);
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, cols = ['#B5553C', '#BF6046', '#A94E37', '#C46A4E'];
  for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { g.fillStyle = cols[Math.floor(rnd() * 4)]; g.fillRect(i * 64 + (r % 2 ? 32 : 0) + 2, r * 32 + 2, 60, 28); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---- talajtömb: X0…X1 széles, a metszet síkja z = 0, hátrafelé ZB-ig tart, alja YB; layers: [{ y: a réteg alja (terepszint = 0), soil }] ---- */
export function world(ctx, o) {
  const { scene, camera, small } = ctx, { X0, X1, ZB, YB } = o, W = { ...o, scene, camera, small }, WX = X1 - X0, WZ = -ZB, mx = (X0 + X1) / 2, y0 = o.top || 0;
  const add = (m, x, y, z, ry = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m); return m; };
  const face = (w, hh, t, lit) => { const m = t.clone(); m.needsUpdate = true; m.repeat.set(w / 1.6, hh / 1.6); return new THREE.Mesh(new THREE.PlaneGeometry(w, hh), lit ? new THREE.MeshLambertMaterial({ map: m }) : new THREE.MeshBasicMaterial({ map: m })); };
  const edge = (pts, col, parent) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color: col })); (parent || scene).add(l); return l; };
  let top = y0;
  o.layers.forEach((l, i) => {
    const bot = i === o.layers.length - 1 ? YB : l.y, H = top - bot, T = soilTex(l.soil), yc = (top + bot) / 2;
    add(face(WX, H, T), mx, yc, 0); add(face(WZ, H, T, 1), X0, yc, ZB / 2, -Math.PI / 2); add(face(WZ, H, T, 1), X1, yc, ZB / 2, Math.PI / 2);   // a metszet megvilágítás nélkül: a színe állandó
    if (i < o.layers.length - 1) edge([[X0, bot, ZB], [X0, bot, 0.004], [X1, bot, 0.004], [X1, bot, ZB]], SOIL[l.soil].line);
    top = bot;
  });
  const TG = tex('#8DB06A', ['#7A9F58', '#9CBE78', '#6F9550', '#A6C683'], 2400);
  W.ground = add(face(WX, WZ, TG, 1), mx, y0, ZB / 2, 0, -Math.PI / 2); W.ground.receiveShadow = true;
  edge([[X0, y0, ZB], [X0, y0, 0.004], [X1, y0, 0.004], [X1, y0, ZB]], 0x5d7f43);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcdbf9f, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(-5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  const r = Math.max(7, WX * 0.75); Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 34 }); sun.shadow.bias = -0.0006; scene.add(sun);
  Object.assign(W, { add, face, edge, WX, WZ, mx, soilTex, conc: new THREE.MeshLambertMaterial({ color: 0xc9ced5 }), concCut: new THREE.MeshBasicMaterial({ color: 0xb7bec7 }), lm: new THREE.LineBasicMaterial({ color: 0x55616d }) });
  /* kamera: kulcsállások (t, az, el: irányszög és emelkedés fokban, c: célpont, w, h: a látandó szélesség és magasság méterben) */
  const TV = new THREE.Vector3();
  W.cam = (K) => (t, env) => {
    let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++; const a = K[i], b = K[i + 1], u = sm(t, a.t, b.t), k = env.narrow ? 0.9 : 1;
    const az = lerp(a.az, b.az, u) * Math.PI / 180 + env.yaw, el = lerp(a.el, b.el, u) * Math.PI / 180, w = lerp(a.w, b.w, u) * k, hh = lerp(a.h, b.h, u) * (env.narrow ? 0.94 : 1);
    const tf = 2 * Math.tan(camera.fov * Math.PI / 360), d = Math.max(w / env.aspect, hh) / tf * 1.07;
    TV.set(lerp(a.c[0], b.c[0], u), lerp(a.c[1], b.c[1], u) - 0.05 * d * tf, lerp(a.c[2], b.c[2], u));   // alul hely marad a képlet-feliratnak
    camera.position.set(TV.x + d * Math.sin(az) * Math.cos(el), TV.y + d * Math.sin(el), TV.z + d * Math.cos(az) * Math.cos(el)); camera.lookAt(TV); camera.updateMatrixWorld();
  };
  return W;
}

const edges = (W, g, geo, x, y, z) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), W.lm); l.position.set(x, y, z); g.add(l); return l; };
const ghostMat = (col = 0xc9ced5) => new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: 0.2, depthWrite: false });

/* pilléralap: talplemez (a metszet mögötti fele tömör, az elülső fele áttetsző) és vasbeton oszlop */
export function padFoot(W, { B, L, h, ts = 0.45, x = 0, colH = 1.3, cw = 0.4 }) {
  const g = new THREE.Group(); W.scene.add(g); const yF = -h, c = W.conc;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(B, ts, L / 2 + 0.012), [c, c, c, c, W.concCut, c]); slab.position.set(x, yF + ts / 2, -L / 4 + 0.006); g.add(slab);
  const col = new THREE.Mesh(new THREE.BoxGeometry(cw, colH, cw), c); col.position.set(x, yF + ts + colH / 2, 0); col.castShadow = true; g.add(col);
  const gh = new THREE.Mesh(new THREE.BoxGeometry(B, ts, L / 2), ghostMat()); gh.position.set(x, yF + ts / 2, L / 4 + 0.012); g.add(gh);
  edges(W, g, new THREE.BoxGeometry(B, ts, L + 0.024), x, yF + ts / 2, 0.012); edges(W, g, new THREE.BoxGeometry(cw, colH, cw), x, yF + ts + colH / 2, 0);
  return { g, x, B, L, h, ts, yF, yTop: yF + ts + colH, zf: L / 2 };
}
/* sávalap: a talp és rajta a fal a tömb teljes mélységében fut; a metszet előtt zf hosszú áttetsző darab jelzi a folytatást */
export function stripFoot(W, { B, h, ts = 0.45, x = 0, wallH = 1.3, ww = 0.38, zf = 1 }) {
  const g = new THREE.Group(); W.scene.add(g); const yF = -h, c = W.conc, Lb = -W.ZB;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(B, ts, Lb + 0.012), [c, c, c, c, W.concCut, c]); slab.position.set(x, yF + ts / 2, -Lb / 2 + 0.006); g.add(slab);
  const bt = brickTex(), bm = (rx, ry) => { const m = bt.clone(); m.needsUpdate = true; m.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: m }); };
  const wm = [bm(Lb / 1.0, wallH / 0.6), bm(Lb / 1.0, wallH / 0.6), bm(ww / 1.0, 0.5), bm(ww, 0.5), new THREE.MeshBasicMaterial({ color: 0xb9644b }), bm(ww / 1.0, wallH / 0.6)];
  const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wallH, Lb + 0.012), wm); wall.position.set(x, yF + ts + wallH / 2, -Lb / 2 + 0.006); wall.castShadow = true; g.add(wall);
  const g1 = new THREE.Mesh(new THREE.BoxGeometry(B, ts, zf), ghostMat()); g1.position.set(x, yF + ts / 2, zf / 2 + 0.012); g.add(g1);
  const g2 = new THREE.Mesh(new THREE.BoxGeometry(ww, wallH, zf), ghostMat(0xc77a62)); g2.position.set(x, yF + ts + wallH / 2, zf / 2 + 0.012); g.add(g2);
  edges(W, g, new THREE.BoxGeometry(B, ts, Lb + zf), x, yF + ts / 2, (zf - Lb) / 2); edges(W, g, new THREE.BoxGeometry(ww, wallH, Lb + zf), x, yF + ts + wallH / 2, (zf - Lb) / 2);
  return { g, x, B, L: null, h, ts, yF, yTop: yF + ts + wallH, zf, strip: true };
}
/* tehernyíl (lefelé mutat, a hegye a helyi origóban); drop(): kis túllendüléssel érkezik */
export function loadArrow(W, { len = 0.9, color = 0xb4432b, r = 1 } = {}) {
  const g = new THREE.Group(), am = new THREE.MeshLambertMaterial({ color, transparent: true });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * r, 0.075 * r, len, 20), am); shaft.position.y = 0.42 * r + len / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.21 * r, 0.44 * r, 24), am); head.rotation.x = Math.PI; head.position.y = 0.22 * r;
  g.add(shaft, head); shaft.castShadow = head.castShadow = true; W.scene.add(g);
  /* t0-tól 1,6 s alatt érkezik meg az (x, y, z) pontra */
  const drop = (t, t0, x, y, z = 0) => { const d = sm(t, t0, t0 + 1.6), back = 1 + 2.2 * Math.pow(d - 1, 3) + 1.2 * Math.pow(d - 1, 2); g.visible = t > t0 - 0.05; am.opacity = sm(t, t0, t0 + 0.6); g.position.set(x, y + (1 - back) * 2.6, z); };
  return { g, am, drop, top: 0.42 * r + len };
}

/* ---- a feliratréteg segédei egy képkockára: a metszet síkjára (z = 0) vetített pontok, feliratok, szintvonalak ---- */
export function ovh(W, O) {
  const S = (x, y) => O.P(x, y, 0.03), n = O.narrow;
  /* felirat a p képpontnál; a kép alsó és felső szélénél elhalványul, hogy ne látsszon félbevágva */
  const tx = (html, p, o = {}) => { const y = p[1] + (o.dy || 0), fz = O.fs(o.k || 1); let f = o.keep ? 1 : clamp((O.H - 4 - y) / 9) * clamp((y - fz * 0.95) / 7);
    if (f > 0.02 && html && !o.keep) { const w = O.width(html, o.k || 1, o.weight || 600), x = p[0] + (o.dx || 0), xl = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, av = O.avoid;
      if (Math.max(-xl, xl + w - O.W) > w * 0.25) return 0;                                 // oldalt félig kilógó felirat nem látszik (a kicsit kilógót a rajzoló beljebb tolja)
      if (av && y - fz < av[3] && xl < av[2] && xl + w > av[0]) f *= 1 - av[4]; }          // a lépéscím alatt elhalványul
    return f < 0.02 ? 0 : O.text(html, p[0] + (o.dx || 0), y, f < 1 ? { ...o, alpha: (o.alpha == null ? 1 : o.alpha) * f } : o); };
  const q4 = (xa, ya, xb, yb) => [S(xa, ya), S(xb, ya), S(xb, yb), S(xa, yb)];
  /* bal oldali címke az (x, y) pontnál; ha az kilóg a képből, a kép bal szélénél áll meg, ugyanazon a vízszintes vonalon (a távlat miatt a vonal ferde) */
  const stickAt = (x, y, d = 8) => { const p = S(x, y); if (p[0] >= d) return p; const r = S(W.X1, y), f = (d - p[0]) / ((r[0] - p[0]) || 1); return [d, p[1] + (r[1] - p[1]) * f]; };
  const slope = (y) => { const a = S(W.X0, y), b = S(W.X1, y); return Math.atan2(b[1] - a[1], b[0] - a[0]); };   // a szintvonal dőlése a képen: a szint felirata ezzel párhuzamos
  /* szaggatott szintvonal a metszeten (gap: [x0, x1] kihagyás, pl. az alaptest), bal szélén a szint neve */
  const level = (y, html, a, o = {}) => { const g = o.gap, st = { dash: o.dash || [5, 4], color: o.color || C.lvl, width: o.width || 1.1, alpha: a * 0.85 };
    if (o.noline) { /* csak a felirat */ } else if (g) { O.line(S(W.X0, y), S(g[0], y), st); O.line(S(g[1], y), S(W.X1, y), st); } else O.line(S(W.X0, y), S(W.X1, y), st);
    if (html && !(n && !o.always)) tx(html, stickAt(W.X0 + 0.14, y), { dy: -5, k: 0.86, color: o.tcolor || '#36434E', alpha: a, rot: slope(y), weight: o.weight }); };
  /* rétegcímke a bal szélen: név félkövéren, alatta egy adatsor */
  const layerTag = (y, name, sub, a) => { const p = stickAt(W.X0 + 0.5, y, 14); tx(name, p, { weight: 800, alpha: a }); if (sub && !n) tx(sub, p, { dy: O.fs(1.25), k: 0.9, color: C.ax, alpha: a }); };
  return { S, tx, q4, stickAt, slope, level, layerTag, n, P: O.P };
}

/* ---- grafikon: vízszintesen egy mennyiség (pl. feszültség), lefelé a mélység; jobb oldalt keskeny oszlop a rétegenkénti értékeknek ---- */
export const niceMax = (v, steps = [10, 20, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 500, 600, 800, 1000]) => steps.find((s) => s >= v) || Math.ceil(v / 100) * 100;
export const tickStep = (m) => (m <= 20 ? 5 : m <= 50 ? 10 : m <= 100 ? 25 : m <= 200 ? 50 : m <= 500 ? 100 : 200);
export function depthChart(g, o) {
  const W = g.W, H = g.H, ML = o.ML || 36, MT = o.MT || 40, MB = o.MB == null ? 58 : o.MB, CW = o.col === 0 ? 0 : Math.max(108, W * (o.col || 0.32));
  const x0 = ML, x1 = W - CW - 12, y0 = MT, y1 = H - MB, cx0 = x1 + 14, cx1 = W - 12, X = (s) => x0 + (x1 - x0) * s / o.SX, Y = (z) => y0 + (y1 - y0) * z / o.ZM, right = CW ? cx1 : x1;
  let top = 0; (o.bands || []).forEach((b, i, arr) => { const bot = i === arr.length - 1 ? o.ZM : Math.min(b.z, o.ZM); if (bot <= top) return;
    g.poly([[x0, Y(top)], [right, Y(top)], [right, Y(bot)], [x0, Y(bot)]], { fill: SOIL[b.soil].band }); if (i < arr.length - 1 && b.z < o.ZM) g.line([x0, Y(bot)], [right, Y(bot)], { color: '#B2925A', width: 1 });
    if (b.label) g.text(b.label, x1 - 5, Y(bot) - 7, { k: 0.86, align: 'right', color: SOIL[b.soil].ink, halo: false, alpha: b.alpha == null ? 1 : b.alpha }); top = bot; });
  if (CW) g.poly([[x1 + 5, y0], [x1 + 9, y0], [x1 + 9, y1], [x1 + 5, y1]], { fill: '#fff' });
  g.arrow([x0, y0], [x1 + 3, y0], { color: C.ax, width: 1.3, head: 6 }); g.arrow([x0, y0], [x0, y1 + 7], { color: C.ax, width: 1.3, head: 6 });
  g.text(o.xlab, x1, y0 - 23, { k: 0.9, align: 'right', color: C.ax, halo: false }); g.text(o.zlab || 'z [m]', 4, y0 - 23, { k: 0.9, color: C.ax, halo: false });
  const st = o.step || tickStep(o.SX), hide = o.hide || (() => 1);
  for (let v = 0; v <= o.SX + 1e-6; v += st) { const al = hide(v); g.line([X(v), y0 - 3], [X(v), y0 + 3], { color: C.ax, width: 1, alpha: al }); g.text(fmt(v, o.xdec || 0), X(v), y0 - 7, { k: 0.86, align: v > o.SX - 1e-6 ? 'right' : 'center', color: C.ax, halo: false, alpha: al }); }
  (o.zticks || []).forEach((z) => g.text(fmt(z), x0 - 5, Y(z) + 4, { k: 0.86, align: 'right', color: C.ax, halo: false }));
  return { X, Y, x0, x1, y0, y1, cx0, cx1, W, H };
}
/* vízszintes összegző sáv a grafikon alján: szakaszok (v: érték, p: 0…1 előrehaladás, fill), skála max-ig, fölötte felirat */
export function sumBar(g, x0, x1, by, max, parts, label, o = {}) {
  const a = o.alpha == null ? 1 : o.alpha, sx = (v) => x0 + (x1 - x0) * v / max; if (a <= 0.01) return;
  g.poly([[x0, by], [x1, by], [x1, by + 13], [x0, by + 13]], { fill: '#E9EDF0', alpha: a });
  let acc = 0; parts.forEach((p) => { if (p.p > 0.001) g.poly([[sx(acc), by], [sx(acc + p.v * p.p), by], [sx(acc + p.v * p.p), by + 13], [sx(acc), by + 13]], { fill: p.fill, alpha: a }); acc += p.v; });
  const st = o.step || tickStep(max); for (let v = 0; v <= max + 1e-6; v += st) g.text(fmt(v, 0), sx(v), by + 13 + g.fs(1.0), { k: 0.8, align: v === 0 ? 'left' : v > max - 1e-6 ? 'right' : 'center', color: C.mute, halo: false, alpha: a });
  (o.marks || []).forEach((m) => { if (m.a <= 0.01) return; g.line([sx(m.v), by - 4], [sx(m.v), by + 17], { color: m.color || C.ink, width: 1.6, dash: [3, 2], alpha: m.a }); g.text(m.label, sx(m.v), by - 7, { k: 0.82, align: m.align || 'center', color: m.color || C.ink, halo: false, alpha: m.a, weight: 700 }); });
  if (label) g.text(label, x0, by - 6, { weight: 800, color: o.color || C.ink, halo: false, alpha: a, k: o.k || 1 });
}
/* lépcsős időtábla: seq = [['név', hossz], …] → T.név = a szakasz kezdete; T.ts = a határok (a lejátszó ehhez igazítja a lépéseket); a hiányzó szakasz kezdete végtelen */
export function timeline(seq, names = []) {
  const T = {}, ts = [0]; let t = 0; names.forEach((n) => { T[n] = Infinity; });
  seq.forEach(([n, d]) => { T[n] = t; t += d; ts.push(t); }); T.ts = ts; T.end = t; return T;
}
