/* Jelenetsablon: síkalap talajtörési ellenállásának ellenőrzése (drénezett vagy drénezetlen eset), sáv- vagy pilléralap.
   A számítás az oldal levezetéseit követi (első generációs Eurocode 7, D melléklet; DA-2*: γ_G = 1,35, γ_Q = 1,5, γ_R = 1,4).
   cfg: { strip, B, L, b, hf (az alaptest magassága), tf (az alapsík mélysége), gb, Gz, Qz, eq (előjeles: a Q helye a tengelytől), Hk, Hdir (+1 jobbra, −1 balra), HQ (a vízszintes erő esetleges),
          layers: [{ to, soil, tag }, { soil, tag }], gfill (a leterhelő talaj térfogatsúlya), qp: [[γ, t], …] (a q′ tagjai a tereptől lefelé), gp (γ′; függvény is lehet: B′ → γ′),
          phi, c | cu, alpha (az alapsík dőlése fokban), water (a talajvíz mélysége a terep alatt), sd (a V_d tizedesei), ref: { v, key } (másik példa R_d értéke),
          alt: { cfg, seg, t0, t1, tv, tag } (változat, pl. szélesebb alap), seq, cams, overlay, graph, update, vals,
          VdL (a teher jele, ha nem V_d), noVerdict (a megfelelőséget a jelenet maga írja ki: ext.verdict), fade: (t, T, rész) → 0…1 szorzó a sablon részeire
          ('mech', 'q', 'vd', 'bp', 'verdict' a képen; 'load', 'vdl', 'chk', 'fact', 'res', 'verdict' a grafikonon), rdd (az R_d tizedesei a grafikonon), reach és depth (a talajtömb legalább ekkora törési alakzatra készül), layers[].ty (a rétegcímke helye) }
   A kiegészítő rajzolók (overlay, graph) az ext-ben megkapják a sablon segédeit: ext.verdict(Q, a, { rl, vl, msg }) és ext.G (a grafikon elrendezése és rajzolói). */
import { THREE, sm, lerp, win, clamp, fmt, C, world, padFoot, stripFoot, loadArrow, ovh, timeline, niceMax } from './lib.js';

export const GG = 1.35, GQ = 1.5, GR = 1.4;
export const nd = (v, max = 2) => { for (let d = 0; d < max; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6) return d; return max; };
export function Nfac(phi) { if (phi <= 0) return [1, 2 + Math.PI, 0]; const t = Math.tan(phi * Math.PI / 180), Nq = Math.exp(Math.PI * t) * Math.tan((45 + phi / 2) * Math.PI / 180) ** 2; return [Nq, (Nq - 1) / t, 2 * (Nq - 1) * t]; }
/* a megoldás: terhek, külpontosság, hasznos szélesség, tényezők, a teherbírási képlet három tagja */
export function solve(c) {
  const strip = c.strip !== false, LL = strip ? 1 : c.L, t = c.tf - c.hf, Gf = (strip ? (c.B - c.b) : (c.B * LL - c.b * c.b)) * t * c.gfill, Gb = c.B * LL * c.hf * c.gb;
  const Gk = c.Gz + Gf + Gb, Vd = GG * Gk + GQ * (c.Qz || 0), Vk = Gk + (c.Qz || 0), Hk = c.Hk || 0, e = (Hk || c.eq ? ((c.Hdir || 1) * Hk * c.hf + (c.Qz || 0) * (c.eq || 0)) / Vk : 0);
  const Bp = c.B - 2 * Math.abs(e), A = Bp * LL, q = c.qp.reduce((a, [g, th]) => a + g * th, 0), und = c.cu != null, phi = und ? 0 : c.phi, [Nq, Nc, Ng] = Nfac(phi), tp = Math.tan(phi * Math.PI / 180), gp = typeof c.gp === 'function' ? c.gp(Bp) : c.gp;
  let sg = 1, sq = 1, sc = 1, ig = 1, iq = 1, ic = 1, bq = 1, bc = 1, f = 0, m = 2, tw, td, tc;
  if (und) { tw = 0; td = q; tc = (2 + Math.PI) * c.cu; }
  else { if (!strip) { const r = Bp / LL; sg = 1 - 0.3 * r; sq = 1 + r * Math.sin(phi * Math.PI / 180); sc = (sq * Nq - 1) / (Nq - 1); m = (2 + r) / (1 + r); }
    if (Hk) { f = Hk / (Vk + A * c.c / tp); ig = (1 - f) ** (m + 1); iq = (1 - f) ** m; ic = (iq * Nq - 1) / (Nq - 1); }
    if (c.alpha) { const a = c.alpha * Math.PI / 180; bq = (1 - a * tp) ** 2; bc = bq - (1 - bq) / (Nc * tp); }
    tw = 0.5 * gp * Bp * Ng * sg * ig * bq; td = q * Nq * sq * iq * bq; tc = c.c * Nc * sc * ic * bc; }
  const RkA = tw + td + tc, Rk = RkA * A, Rd = Rk / GR;
  return { Gf, Gb, Gk, Vd, Vk, Hk, e, eabs: Math.abs(e), Bp, A, q, gp, Nq, Nc, Ng, sg, sq, sc, ig, iq, ic, bq, bc, f, m, tw, td, tc, RkA, Rk, Rd, ok: Rd >= Vd, util: Vd / Rd, und, phi, strip, LL };
}
/* csúszólap a hasznos szélesség alatt (Prandtl-féle mechanizmus): ék, logaritmikus spirál, passzív ék az alapsíkig; dir: merre tör ki */
export function slipLine(xl, xr, yb, phi, dir = 1) {
  const p = phi * Math.PI / 180, a = Math.PI / 4 + p / 2, Bp = xr - xl, r0 = Bp / (2 * Math.cos(a)), r1 = r0 * Math.exp(Math.PI / 2 * Math.tan(p)), mx = (x) => (dir > 0 ? x : xl + xr - x);
  const apex = [(xl + xr) / 2, yb - Bp / 2 * Math.tan(a)], sp = []; for (let i = 0; i <= 24; i++) { const th = Math.PI / 2 * i / 24, r = r0 * Math.exp(th * Math.tan(p)), ang = Math.PI + a + th; sp.push([mx(xr + r * Math.cos(ang)), yb + r * Math.sin(ang)]); }
  const len = 2 * r1 * Math.cos(Math.PI / 4 - p / 2);
  return { apex, sp, exit: [mx(xr + len), yb], edge: [dir > 0 ? xr : xl, yb], far: [dir > 0 ? xl : xr, yb], len, depth: Math.max(Bp / 2 * Math.tan(a), ...sp.map((q) => yb - q[1])), a };
}

export default function teher(ctx, cfg) {
  const { L } = ctx, R = solve(cfg), { strip, LL, und } = R, { B, b, hf, tf } = cfg, hb = B / 2, yF = -tf, yT = yF + hf, hd = cfg.Hdir || 1, dir = cfg.dir || hd, xr = R.e, hasE = Math.abs(R.e) > 1e-6, hasH = R.Hk > 0, sd = cfg.sd || 0, U = strip ? ' kN/m' : ' kN', VL = cfg.VdL || 'V<sub>d</sub>', fd = (p, t) => (cfg.fade ? cfg.fade(t, T, p) : 1);
  const SL = slipLine(xr - R.Bp / 2, xr + R.Bp / 2, yF, R.phi, dir), vals = { ...R, EXIT: SL.len };
  const ALT = cfg.alt ? { ...cfg.alt, R: solve({ ...cfg, ...cfg.alt.cfg }) } : null; if (ALT) Object.assign(vals, { Vd2: ALT.R.Vd, RkA2: ALT.R.RkA, Rd2: ALT.R.Rd, Gk2: ALT.R.Gk, tw2: ALT.R.tw });
  if (cfg.vals) Object.assign(vals, cfg.vals(R));
  const rich3 = hasH || cfg.alpha || !strip, seq = [['intro', 14], ['load', 16], hasE && ['ecc', 16], ['qg', 15], ['fact', rich3 ? 19 : 14], ['res', 20], ['chk', 13]].filter(Boolean);
  const T = timeline(cfg.seq ? cfg.seq(seq) : seq, ['intro', 'load', 'ecc', 'qg', 'fact', 'res', 'chk']);
  /* ---- a jelenet ---- */
  const reach = Math.max(SL.len, cfg.reach || 0) + 1.0, X0 = dir > 0 ? -hb - 2.7 : -hb - reach, X1 = dir > 0 ? hb + reach : hb + 2.7, YB = yF - Math.max(Math.max(SL.depth, cfg.depth || 0) + 0.7, 1.6), ZB = strip ? -3.2 : -(LL / 2 + 1.8);
  const lay = cfg.layers.map((l, i) => (i < cfg.layers.length - 1 ? { y: -l.to, soil: l.soil } : { soil: l.soil }));
  const W = world(ctx, { X0, X1, ZB, YB, layers: lay }), F = strip ? stripFoot(W, { B, h: tf, ts: hf, ww: b, wallH: tf - hf + 1.0, zf: 1 }) : padFoot(W, { B, L: LL, h: tf, ts: hf, cw: b, colH: tf - hf + 1.0 });
  const AG = loadArrow(W, { r: 0.9 }), AQ = cfg.Qz ? loadArrow(W, { r: 0.8, color: 0x2c6fb0 }) : null;
  const key = (t, az, el, p) => ({ t, az, el, c: p[0], w: p[1], h: p[2] }), fr = (xl, xr2, yt, yb, z = 0) => [[(xl + xr2) / 2, (yt + yb) / 2, z], xr2 - xl, yt - yb];
  const PI = fr(-hb - 2.9, hb + 2.9, 2.9, yF - 1.5, -0.4), PC = fr(-hb - 2.4, hb + 2.6, 2.3, yF - 1.2), PM = fr(Math.min(-hb - 1.6, X0 + 0.2), Math.max(hb + 1.6, X1 - 0.2), 0.9, YB - 0.1), PB = fr(-hb - 1.7, hb + 1.9, yT + 1.3, yF - 1.0), PW = fr(Math.min(-hb - 2.4, X0 + 0.4), Math.max(hb + 2.4, X1 - 0.4), 2.6, YB + 0.2, -0.3), az = dir > 0 ? 1 : -1, tq = hasE ? T.ecc : T.qg;
  let K = [key(0, -36 * az, 23, PI), key(T.intro + 11.5, -22 * az, 15, PI), key(T.load + 0.2, -22 * az, 15, PI), key(T.load + 3, -12 * az, 10, PC), key(tq - 0.4, -10 * az, 10, PC)];
  if (hasE) K.push(key(T.ecc + 2.8, -6 * az, 8, PB), key(T.qg - 0.4, -5 * az, 8, PB));
  K.push(key(T.qg + 2.8, -9 * az, 9, PC), key(T.fact - 0.4, -8 * az, 9, PC), key(T.fact + 3, -7 * az, 8, PM), key(T.chk - 0.4, -5 * az, 8, PM), key(T.chk + 3.6, -16 * az, 13, PW), key(T.chk + 13, -12 * az, 12, PW));
  if (cfg.cams) K = cfg.cams(K, T, { PI, PW, PC, PM, PB, fr }, key); K.sort((a, c2) => a.t - c2.t); const cam = W.cam(K);
  const pA = (t) => (ALT ? sm(t, T[ALT.seg] + ALT.t0, T[ALT.seg] + ALT.t1) : 0), fA = (t) => (ALT ? 1 - sm(t, T[ALT.seg] + 0.3, T[ALT.seg] + 1.3) : 1);
  const ext = { T, W, F, R, SL, L, cfg, yF, yT, hb, xr, X0, X1, YB, dir, vals, ALT, pA, fA };
  const yTop = F.yTop, xq = cfg.eq || 0, sQ = xq < 0 ? -1 : 1, dyB = cfg.alpha ? Math.tan(cfg.alpha * Math.PI / 180) * hb : 0;

  function update(t, env) { cam(t, env); AG.drop(t, T.intro + 6.4, 0, yTop, 0); if (AQ) AQ.drop(t, T.intro + 7.4, xq, yTop + (xq ? 0 : 1.5), 0); if (cfg.update) cfg.update(t, env, ext); }

  function overlay(O, t) {
    const o = ovh(W, O), { S, tx, q4, n } = o, P = O.P; ext.o = o; ext.O = O;
    /* ferde alapsík: a talp a vízszintes erő felőli oldalon mélyebb */
    if (dyB) { const aI = sm(t, T.intro + 2.4, T.intro + 3.4); O.poly([S(-hd * hb, yF + 0.01), S(0, yF + 0.01), S(-hd * hb, yF - dyB)], { fill: '#C9CDD1', stroke: C.grey, width: 1, alpha: aI }); O.poly([S(0, yF - 0.01), S(hd * hb, yF - 0.01), S(hd * hb, yF + dyB)], { fill: '#D8C79B', alpha: aI });
      O.line(S(-hd * hb, yF - dyB), S(hd * hb, yF + dyB), { color: C.ink, width: 1.8, alpha: aI }); const pa = S(hd * hb, yF + dyB), aA = win(t, T.intro + 9.6, T.load + 0.6) + win(t, T.fact + 13.4, T.res + 0.6);
      O.line(pa, S(hd * (hb + 1.2), yF + dyB), { color: C.ax, width: 1, dash: [5, 4], alpha: aA }); O.line(pa, S(hd * (hb + 1.2), yF + dyB + 1.2 * Math.tan(cfg.alpha * Math.PI / 180)), { color: C.ink, width: 1.2, dash: [5, 4], alpha: aA });
      tx('α = ' + fmt(cfg.alpha, 0) + '°', S(hd * (hb + 1.3), yF + dyB), { dy: -2, align: hd > 0 ? 'left' : 'right', weight: 800, color: C.sti, alpha: aA }); }
    /* szintek, rétegek, talajvíz */
    o.level(yF, n ? '' : L.as + ' ' + fmt(yF) + ' m', sm(t, T.intro + 3, T.intro + 4), { gap: [-hb, hb] });
    const aLy = sm(t, T.intro + 4, T.intro + 5) * (1 - sm(t, T.load + 0.4, T.load + 1.4)); cfg.layers.forEach((l, i) => { const y = l.ty != null ? l.ty : i ? Math.min(-cfg.layers[i - 1].to, i === cfg.layers.length - 1 ? yF : 0) - (n ? 0.27 : 0.5) : cfg.water != null && cfg.water < 0.95 ? -0.2 : -0.42; o.layerTag(y, L['so' + (i + 1)] || '', n ? '' : l.tag || '', aLy); });
    if (cfg.water != null) { const yW = -cfg.water, aW = sm(t, T.intro + 5, T.intro + 6); O.poly([S(X0, yW), S(X1, yW), S(X1, YB), S(X0, YB)], { fill: 'rgba(44,111,176,.12)', alpha: aW });
      if (yW > yF) { O.line(S(X0, yW), S(-hb, yW), { color: C.blue, width: 1.6, alpha: aW }); O.line(S(hb, yW), S(X1, yW), { color: C.blue, width: 1.6, alpha: aW }); } else O.line(S(X0, yW), S(X1, yW), { color: C.blue, width: 1.6, alpha: aW });
      const xw = -hb - 1.5, pw = S(xw, yW); O.poly([[pw[0] - 7, pw[1] - 12], [pw[0] + 7, pw[1] - 12], [pw[0], pw[1] - 1]], { fill: C.blue, alpha: aW }); tx(L.tv, S(xw - 0.2, yW), { dy: -6, align: 'right', k: 0.86, weight: 700, color: C.bluei, alpha: aW * win(t, T.intro + 5, T.load + 0.6) * (n ? 0 : 1) }); }
    /* méretek és terhek */
    const aD = win(t, T.intro + 2.4, T.intro + 13.4), zf = strip ? F.zf : LL / 2;
    O.dim(P(-hb, yF - 0.25, zf), P(hb, yF - 0.25, zf), 'B = ' + fmt(B, Math.max(1, nd(B))) + ' m', { side: 11, alpha: aD });
    if (!strip) O.dim(P(hb + 0.22, yF, -LL / 2), P(hb + 0.22, yF, LL / 2), 'L = ' + fmt(LL, Math.max(1, nd(LL))) + ' m', { side: -9, align: 'left', alpha: aD });
    O.dim(S(hb + (n ? 0.5 : 1.25), 0), S(hb + (n ? 0.5 : 1.25), yF), fmt(tf, Math.max(1, nd(tf))) + ' m', { side: -7, align: 'left', alpha: aD * (strip || n ? 1 : 0) }); O.dim(S(hb + 0.4, yT), S(hb + 0.4, yF), 'h = ' + fmt(hf, Math.max(1, nd(hf))) + ' m', { side: -7, align: 'left', alpha: aD * (n || !strip ? 0 : 1) });
    const lk = n ? 0.9 : 1, aLd = (t0) => sm(t, t0, t0 + 0.8) * (1 - sm(t, T.load + 9.5, T.load + 10.5));
    tx((cfg.GzL || 'G<sub>z,k</sub>') + ' = ' + fmt(cfg.Gz, 0) + U, P(-sQ * 0.3, yTop + 1.25, 0), { align: sQ > 0 ? 'right' : 'left', weight: 800, color: '#9A3722', alpha: aLd(T.intro + 7.2), k: lk });
    if (cfg.Qz) tx((cfg.QzL || 'Q<sub>z,k</sub>') + ' = ' + fmt(cfg.Qz, 0) + U, P(xq + sQ * 0.32, yTop + (xq ? 1.05 : 2.6), 0), { align: sQ > 0 ? 'left' : 'right', weight: 800, color: C.bluei, alpha: aLd(T.intro + 8.2), k: lk });
    if (xq) O.dim(P(0, yTop + 0.18, 0), P(xq, yTop + 0.18, 0), 'e<sub>q</sub> = ' + fmt(Math.abs(xq), 1) + ' m', { side: -9, alpha: win(t, T.intro + 9, T.load + 1), color: C.bluei, weight: 700 });
    if (hasH) { const aH = sm(t, T.intro + 8.6, T.intro + 9.6) * (1 - sm(t, T.qg, T.qg + 1)), colH = cfg.HQ ? C.blue : C.st, yH = yT + 0.07; O.arrow(S(-hd * (b / 2 + 1.0), yH), S(-hd * (b / 2 + 0.04), yH), { color: colH, width: 4, head: 11, alpha: aH });
      tx((cfg.HL || 'G<sub>x,k</sub>') + ' = ' + fmt(R.Hk, 0) + U, S(-hd * (b / 2 + (n ? 0.75 : 0.6)), yH), { dy: -10, align: 'center', weight: 800, color: cfg.HQ ? C.bluei : '#9A3722', alpha: aH * (1 - sm(t, T.load + 0.2, T.load + 1.2) * (1 - sm(t, tq + 1.5, tq + 2.5))), k: lk }); }
    /* terhelési oldal: a leterhelő talaj és az alaptest súlya, majd a tervezési teher */
    const aG = win(t, T.load + 1.4, T.load + 9.4), aB = win(t, T.load + 4.4, T.load + 9.4);
    [[-hb, -b / 2], [b / 2, hb]].forEach(([x1, x2]) => O.poly(q4(x1, 0, x2, yT), { fill: 'rgba(169,120,28,.38)', stroke: C.gold, width: 1.4, alpha: aG })); tx('G<sub>f,k</sub> = ' + fmt(R.Gf, 1) + U, S(hb + 0.12, yT / 2), { dy: 4, weight: 800, color: C.goldi, alpha: aG * sm(t, T.load + 2.2, T.load + 3), k: lk });
    O.poly(q4(-hb, yT, hb, yF), { fill: 'rgba(86,99,111,.42)', stroke: C.grey, width: 1.4, alpha: aB }); tx('G<sub>b,k</sub> = ' + fmt(R.Gb, 1) + U, S(hb + 0.12, (yT + yF) / 2), { dy: 4, weight: 800, color: C.greyi, alpha: aB * sm(t, T.load + 5.2, T.load + 6), k: lk });
    const tV = T.load + 11.4, aV = sm(t, tV, tV + 0.9) * (1 - sm(t, T.res + 0.5, T.res + 1.5) * (1 - sm(t, T.chk + 0.5, T.chk + 1.5))) * fd('vd', t), xV = hasE ? xr * sm(t, T.ecc + 8, T.ecc + 10) : 0;
    O.arrow(S(xV, yF + 0.95), S(xV, yF + 0.05), { color: C.red, width: 4, head: 11, alpha: aV });
    tx(VL + ' = ' + fmt(R.Vd, sd) + U, S(-dir * (hb + 0.15), yF + 0.5), { dy: 4, align: dir > 0 ? 'right' : 'left', weight: 800, color: '#fff', box: C.red, alpha: aV * fA(t) });
    /* külpontosság és hasznos (dolgozó) szélesség */
    if (hasE) { const aE = sm(t, T.ecc + 1.5, T.ecc + 2.5) * (1 - sm(t, T.res + 0.5, T.res + 1.5)), aM = win(t, T.ecc + 2, T.ecc + 9.6);
      if (hasH) O.dim(S(hd * (hb + 0.3), yT), S(hd * (hb + 0.3), yF), 'h = ' + fmt(hf, 1) + ' m', { side: -hd * 7, align: hd > 0 ? 'left' : 'right', alpha: aM, weight: 700 });
      if (xq) { O.line(S(xq, yTop), S(xq, yF + 0.04), { color: C.blue, width: 1.6, dash: [5, 3], alpha: aM }); O.dim(S(0, yF + 0.26), S(xq, yF + 0.26), 'e<sub>q</sub>', { side: -8, color: C.bluei, alpha: aM, weight: 700 }); }
      O.line(S(0, yT + 0.25), S(0, yF - 0.5), { color: C.ax, dash: [8, 4, 2, 4], width: 1.2, alpha: aE });
      tx('e<sub>B</sub> = ' + fmt(R.eabs, cfg.ed || 3) + ' m', S(xr / 2, yF - 0.3), { dy: O.fs(1.0), align: 'center', weight: 800, color: C.red, alpha: sm(t, T.ecc + 9.4, T.ecc + 10.2) * (1 - sm(t, T.ecc + 12, T.ecc + 13)) });
      const aBp = sm(t, T.ecc + 11.4, T.ecc + 12.4) * fd('bp', t); O.poly(q4(xr - R.Bp / 2, yF, xr + R.Bp / 2, yF - 0.13), { fill: C.green, alpha: aBp }); O.poly(q4(xr > 0 ? -hb : xr + R.Bp / 2, yF, xr > 0 ? xr - R.Bp / 2 : hb, yF - 0.13), { fill: 'rgba(86,99,111,.5)', alpha: aBp });
      O.dim(S(xr - R.Bp / 2, yF - 0.5), S(xr + R.Bp / 2, yF - 0.5), 'B′ = ' + fmt(R.Bp, cfg.bd || 3) + ' m', { side: 11, color: C.green, alpha: aBp * (1 - sm(t, T.qg + 0.4, T.qg + 1.4)), weight: 800, k: 1 }); }
    /* geosztatikus nyomás az alapsíkon: a hasznos felület melletti talaj súlya */
    const aQ = sm(t, T.qg + 1.4, T.qg + 2.4) * (1 - 0.55 * sm(t, T.res + 0.5, T.res + 1.5)) * fd('q', t), xs = dir * hb, xe2 = dir > 0 ? Math.min(X1 - 0.1, hb + Math.max(2.2, SL.len)) : Math.max(X0 + 0.1, -hb - Math.max(2.2, SL.len));
    if (aQ > 0.01) { let yy = 0; cfg.qp.forEach(([g, th], i) => { const a = aQ * sm(t, T.qg + 1.6 + i * 2.2, T.qg + 2.4 + i * 2.2); O.poly(q4(Math.min(xs, xe2), yy, Math.max(xs, xe2), yy - th), { fill: ['rgba(169,120,28,.30)', 'rgba(120,120,170,.34)', 'rgba(90,110,150,.40)'][i % 3], stroke: C.gold, width: 1.1, alpha: a });
        if (!n && th >= 0.28) tx(fmt(g, nd(g)) + '·' + fmt(th, Math.max(1, nd(th))), S(xs + dir * 1.1, yy - th / 2), { dy: 4, align: 'center', weight: 700, color: C.goldi, alpha: a * (1 - sm(t, T.fact + 0.4, T.fact + 1.4)), k: 0.92 }); yy -= th; });
      const na = 8; for (let i = 0; i < na; i++) { const x = xs + (xe2 - xs) * (i + 0.5) / na; O.arrow(S(x, yF + 0.32), S(x, yF + 0.03), { color: C.goldi, width: 1.4, head: 5, alpha: aQ * sm(t, T.qg + 7, T.qg + 8) }); }
      tx((und ? 'q = ' : 'q′ = ') + fmt(R.q, nd(R.q)) + ' kPa', S(xs + dir * 1.25, 0), { dy: -O.fs(0.9), align: 'center', weight: 800, color: '#fff', box: C.gold, alpha: sm(t, T.qg + 8, T.qg + 8.8) * (1 - sm(t, T.res + 0.5, T.res + 1.5)) });
      if (!und) tx('γ′ = ' + fmt(R.gp, Math.min(1, nd(R.gp))) + ' kN/m³', S(xr, yF - 0.75), { dy: 4, align: 'center', weight: 800, color: C.teali, alpha: win(t, T.qg + 10.6, T.fact + 1) }); }
    /* a törési mechanizmus a hasznos szélesség alatt: ék, spirál, passzív ék */
    const gM = sm(t, T.fact + 3.2, T.fact + 9), aMch = sm(t, T.fact + 3, T.fact + 4) * fd('mech', t), SP = (q2) => S(q2[0], q2[1]);
    if (aMch > 0.01) { const all = [SL.far, SL.apex].concat(SL.sp, [SL.exit]), nP = Math.max(2, Math.round(all.length * gM)), line = all.slice(0, nP).map(SP);
      const aT = [sm(t, T.res + 2, T.res + 3), sm(t, T.res + 7, T.res + 8), sm(t, T.res + 12, T.res + 13)], fT = 1 - sm(t, T.chk + 0.3, T.chk + 1.3);
      if (gM > 0.98) { O.poly([SL.far, SL.apex].concat(SL.sp, [SL.exit, SL.edge]).map(SP), { fill: 'rgba(30,122,132,' + (0.10 + 0.20 * aT[0]) + ')', alpha: aMch }); O.line(SP(SL.apex), SP(SL.edge), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aMch * 0.8 }); O.line(SP(SL.edge), SP(SL.sp[SL.sp.length - 1]), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aMch * 0.8 }); }
      O.poly(line, { stroke: aT[2] > 0.5 || (und && aT[0] > 0.5) ? C.gold : C.ink, width: 2.2 + 2.2 * (und ? aT[0] : aT[2]), alpha: aMch, close: false });
      if (!und && !n) tx('45° + φ/2', SP([SL.far[0] + dir * 0.42, yF - 0.16]), { dy: O.fs(1.0), align: dir > 0 ? 'left' : 'right', k: 0.85, weight: 700, color: C.ink, alpha: win(t, T.fact + 5, T.res + 1) });
      /* a három tag: a törőtest súlya (γ′), a leterhelés (q′) és a kohézió a csúszólapon (c) */
      const mid = SL.sp[Math.round(SL.sp.length * 0.55)], k2 = n ? 0.9 : 1;
      tx('γ′: ' + fmt(R.tw, cfg.td || 0) + ' kPa', SP([(SL.edge[0] + mid[0]) / 2 + dir * 0.2, (yF + mid[1]) / 2 + 0.15]), { dy: 4, align: 'center', weight: 800, color: '#fff', box: C.teal, alpha: (und ? 0 : aT[0]) * fT, k: k2 });
      tx((und ? 'q: ' : 'q′: ') + fmt(R.td, cfg.td || 0) + ' kPa', SP([(SL.edge[0] + SL.exit[0]) / 2, yF + 0.52]), { dy: 4, align: 'center', weight: 800, color: '#fff', box: C.blue, alpha: aT[1] * fT, k: k2 });
      if (R.tc > 0.5) tx((und ? 'c<sub>u</sub>: ' : 'c: ') + fmt(R.tc, cfg.td || 0) + ' kPa', SP(SL.sp[Math.round(SL.sp.length * 0.3)]), { dx: -dir * 10, dy: O.fs(1.6), align: dir > 0 ? 'right' : 'left', weight: 800, color: '#fff', box: C.gold, alpha: aT[und ? 0 : 2] * fT, k: k2 }); }
    /* megfelelőség */
    const verdict = (Q, a, v = {}) => { if (a < 0.01) return; const ok = Q.ok, pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3)); tx(v.line || (v.rl || 'R<sub>d</sub>') + ' = ' + fmt(Q.Rd, 0) + U + (ok ? ' > ' : ' < ') + (v.vl || 'V<sub>d</sub>') + ' = ' + fmt(Q.Vd, 0) + U, pv, { align: 'center', weight: 800, color: '#fff', box: v.box || (ok ? C.green : C.red), alpha: a, k: n ? 0.95 : 1.15 });
      tx(v.msg || (ok ? L.ok + ' ✓' : L.no), pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: v.box || (ok ? C.green : C.red), alpha: a, k: n ? 1 : 1.2 }); };
    ext.verdict = verdict; ext.pv = () => { const pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3)); return pv; };
    if (!cfg.noVerdict) { verdict(R, sm(t, T.chk + 4.4, T.chk + 5.4) * fA(t) * fd('verdict', t)); if (ALT) verdict(ALT.R, sm(t, T[ALT.seg] + ALT.tv, T[ALT.seg] + ALT.tv + 1)); }
    if (cfg.overlay) cfg.overlay(O, t, ext);
  }

  /* ---- grafikon: felül a tervezési teher és alatta, ugyanazon a tengelyen, a tervezési ellenállás; középen a tényezők és a teherbírási képlet tagjai ---- */
  const Fmax = cfg.Fmax || niceMax(Math.max(R.Vd, R.Rd, ALT ? ALT.R.Rd : 0, cfg.ref ? cfg.ref.v : 0) * 1.06, [300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000]), Smax = cfg.Smax || niceMax(Math.max(R.RkA, ALT ? ALT.R.RkA : 0) * 1.04, [200, 300, 400, 500, 600, 800, 1000, 1200, 1500]);
  function graph(g, t) {
    const x0 = 14, x1 = g.W - 14, H = g.H, bh = Math.min(26, H * 0.075), p = pA(t), M = (k) => (ALT ? lerp(R[k], ALT.R[k], p) : R[k]), Q = p > 0.5 ? ALT.R : R, k1 = clamp(g.W / 400, 0.86, 1), f = (m) => g.fs(m);
    const yT1 = 0.045 * H + 10, yA = yT1 + 6, yT2 = yA + bh + f(1.45), yC = yT2 + 6, yN = Math.max(0.44 * H, yC + bh + f(2.7)), yT3 = 0.66 * H, yB2 = yT3 + 6, yV = 0.90 * H, XF = (v) => x0 + (x1 - x0) * v / Fmax, XS = (v) => x0 + (x1 - x0) * v / Smax;
    const bar = (y, xa, xb, fill, a) => { if (a > 0.01 && xb - xa > 0.5) g.poly([[xa, y], [xb, y], [xb, y + bh], [xa, y + bh]], { fill, alpha: a }); }, base = (y, a) => g.poly([[x0, y], [x1, y], [x1, y + bh], [x0, y + bh]], { fill: '#EDF0F2', alpha: a });
    const dec = fmt(1.5, 1)[1], tl = (s, y, a, o = {}) => g.text(s, o.right ? x1 : x0, y, { k: (o.k || 0.92) * k1, weight: o.w || 700, color: o.color || C.ax, halo: false, alpha: a, align: o.right ? 'right' : 'left' });
    /* 1. a tervezési teher összetétele */
    const a1 = sm(t, T.load + 0.6, T.load + 1.6) * fd('load', t); tl(L.g1 + ' [' + U.trim() + ']', yT1, a1); base(yA, a1);
    const p1 = sm(t, T.load + 1.4, T.load + 3), p2 = sm(t, T.load + 2.2, T.load + 4), p3 = sm(t, T.load + 5.2, T.load + 7), p4 = sm(t, T.load + 8, T.load + 10), v1 = GG * cfg.Gz, v2 = GG * M('Gf'), v3 = GG * M('Gb'), v4 = GQ * (cfg.Qz || 0);
    bar(yA, XF(0), XF(v1 * p1), '#B4432B', a1); bar(yA, XF(v1), XF(v1 + v2 * p2), C.goldf, a1); bar(yA, XF(v1 + v2), XF(v1 + v2 + v3 * p3), C.grey, a1); bar(yA, XF(v1 + v2 + v3), XF(v1 + v2 + v3 + v4 * p4), C.blue, a1);
    g.text('1' + dec + '35·G<sub>k</sub>', XF((v1 + v2 + v3) * 0.5), yA + bh / 2 + f(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a1 * clamp(p3 * 3 - 2) }); if (v4 > Fmax * 0.12) g.text('1' + dec + '5·Q<sub>k</sub>', XF(v1 + v2 + v3 + v4 * 0.5), yA + bh / 2 + f(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a1 * clamp(p4 * 3 - 2) });
    tl(VL + ' = ' + fmt(M('Vd'), sd) + U, yT1, sm(t, T.load + 11.4, T.load + 12.3) * fd('load', t) * fd('vdl', t), { right: 1, color: C.red, w: 800, k: 0.98 });
    /* 2. a tervezési ellenállás ugyanazon a tengelyen */
    const a3 = sm(t, T.chk + 0.4, T.chk + 1.4) * fd('chk', t), pR = sm(t, T.chk + 1.4, T.chk + 4), ok = Q.ok; tl(L.g3 + ' [' + U.trim() + ']', yT2, a1, { color: a3 > 0.5 ? C.ax : C.mute }); base(yC, a1); bar(yC, XF(0), XF(M('Rd') * pR), ok ? C.green : C.red, a3);
    const st = Fmax <= 500 ? 100 : Fmax <= 1000 ? 200 : 500; for (let v = 0; v <= Fmax + 1e-6; v += st) g.text(fmt(v, 0), XF(v), yC + bh + f(0.95), { k: 0.78, align: v === 0 ? 'left' : v > Fmax - 1 ? 'right' : 'center', color: C.mute, halo: false, alpha: a1 });
    [yA, yC].forEach((y) => g.line([XF(M('Vd')), y - 3], [XF(M('Vd')), y + bh + 3], { color: C.ink, width: 1.6, dash: [4, 2], alpha: a3 }));
    tl('R<sub>d</sub> = ' + fmt(M('Rd'), cfg.rdd || 0) + U, yT2, sm(t, T.chk + 3.6, T.chk + 4.4) * fd('chk', t), { right: 1, color: ok ? C.green : C.red, w: 800, k: 0.98 });
    if (cfg.ref) { const aF = sm(t, T.chk + 6.4, T.chk + 7.4), xf = XF(cfg.ref.v); g.line([xf, yC - 3], [xf, yC + bh + 3], { color: C.bluei, width: 2, alpha: aF }); g.text(L[cfg.ref.key] + ': R<sub>d</sub> = ' + fmt(cfg.ref.v, 0) + U, x0, yV + f(1.55), { k: 0.92 * k1, weight: 800, color: C.bluei, halo: false, alpha: aF }); }
    /* 3. tényezők és a teherbírási képlet tagjai */
    const a2r = sm(t, T.fact + 0.6, T.fact + 1.6) * fd('res', t), a2 = sm(t, T.fact + 0.6, T.fact + 1.6) * fd('fact', t), fa = (i) => sm(t, T.fact + 2 + i * 2.4, T.fact + 2.8 + i * 2.4), fl = und ? ['N<sub>c</sub> = 2 + π = ' + fmt(R.Nc, 2)] : ['N<sub>q</sub> = ' + fmt(R.Nq, 2), 'N<sub>c</sub> = ' + fmt(R.Nc, 2), 'N<sub>γ</sub> = ' + fmt(R.Ng, 2)];
    fl.forEach((s, i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.92 * k1, weight: 800, color: C.ink, halo: false, alpha: fa(i) * a2 }));
    const extra = []; if (!strip) extra.push('s<sub>q</sub> = ' + fmt(R.sq, 2), 's<sub>c</sub> = ' + fmt(R.sc, 2), 's<sub>γ</sub> = ' + fmt(R.sg, 2)); if (R.f) extra.push('i<sub>q</sub> = ' + fmt(R.iq, 3), 'i<sub>c</sub> = ' + fmt(R.ic, 3), 'i<sub>γ</sub> = ' + fmt(R.ig, 3)); if (cfg.alpha) extra.push('b<sub>q</sub> = ' + fmt(R.bq, 3), 'b<sub>c</sub> = ' + fmt(R.bc, 3), 'b<sub>γ</sub> = ' + fmt(R.bq, 3));
    extra.forEach((s, i) => { const row = Math.floor(i / 3), t0 = T.fact + 9.4 + row * (extra.length > 3 ? 3.6 : 0) + (i % 3) * 0.5; g.text(s, x0 + (x1 - x0) * (i % 3) / 3, yN + f(1.5) * (1 + row), { k: 0.88 * k1, weight: 700, color: C.sti, halo: false, alpha: sm(t, t0, t0 + 0.8) * a2 }); });
    tl((und ? 'σ<sub>t</sub> = ' : '') + 'R<sub>k</sub>/A′ [kPa]', yT3, a2r); base(yB2, a2r);
    const terms = und ? [[M('tc'), C.goldf, '(2 + π)·c<sub>u</sub>'], [M('td'), C.blue, 'q']] : [[M('tw'), C.teal, 'γ′'], [M('td'), C.blue, 'q′'], [M('tc'), C.goldf, 'c']]; let acc = 0;
    terms.forEach(([v, col, nm], i) => { const pp = sm(t, T.res + 2 + i * 5, T.res + 4 + i * 5); bar(yB2, XS(acc), XS(acc + v * pp), col, a2r); if (v > Smax * 0.06) g.text(fmt(v, cfg.td || 0), XS(acc + v / 2), yB2 + bh / 2 + f(0.34), { k: 0.86 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: clamp(pp * 3 - 2) * fd('res', t) });
      if (v > Smax * 0.035) g.text(nm, XS(acc + v / 2), yB2 + bh + f(1.05), { k: 0.84 * k1, align: 'center', weight: 700, color: C.ax, halo: false, alpha: clamp(pp * 3 - 1) * fd('res', t) }); acc += v; });
    tl('= ' + fmt(M('RkA'), 0) + ' kPa', yT3, sm(t, T.res + 16, T.res + 16.8) * fd('res', t), { right: 1, color: C.ink, w: 800, k: 0.98 });
    /* 4. megfelelőség */
    g.text((ALT && p > 0.5 ? ALT.tag + ': ' : '') + (ok ? L.ok + ' ✓' : L.no) + ' (' + fmt(M('Vd') / M('Rd') * 100, 0) + ' %)', x0, yV, { k: 1.08 * k1, weight: 800, color: ok ? C.green : C.red, halo: false, alpha: (cfg.noVerdict ? 0 : 1) * fd('verdict', t) * sm(t, T.chk + 4.4, T.chk + 5.4) * (ALT ? 1 - win(t, T[ALT.seg] + ALT.t0 - 0.6, T[ALT.seg] + ALT.tv) : 1) });
    if (cfg.graph) { ext.G = { g, x0, x1, H, bh, yT1, yA, yT2, yC, yN, yT3, yB2, yV, XF, XS, Fmax, Smax, tl, bar, base, f, k1, dec, p, M }; cfg.graph(g, t, ext); }
  }
  return { update, overlay, graph, vals, ts: T.ts, T };
}
