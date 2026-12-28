/* MP18 filmje: pilléralap két, egymásra merőleges vízszintes erővel – az eredő mindkét irányban külpontos.
   A 3D képen az alapsík „átvilágítva” látszik: az eredő döféspontja és a körülötte szimmetrikus hatékony alapfelület (B′ × L′);
   a grafikonon ugyanez alaprajzban, mellette a számított értékek, a végén a teherbírási képlet tagjai és a megfelelőség.
   Tengelyek: x = a B oldal iránya (a H_B erő jobbra mutat), z = az L oldal iránya (a H_L erő a nézőtől elfelé mutat). */
import { sm, win, clamp, fmt, C, world, padFoot, loadArrow, ovh, timeline } from './lib.js';
import { Nfac, GG, GR } from './teher.js';

export default function mp18(ctx) {
  const { L } = ctx, B = 2.2, LL = 1.8, b = 0.4, hf = 1.2, tf = 1.5, Gz = 1000, HB = 90, HL = 50, phi = 32, gp = 19, QP = [[18, 0.3], [19, 1.2]], hb = B / 2, hl = LL / 2, yF = -tf, yT = yF + hf, U = ' kN';
  const Gf = (B * LL - b * b) * (tf - hf) * 18, Gb = B * LL * hf * 25, Gk = Gz + Gf + Gb, Vd = GG * Gk, eB = HB * hf / Gk, eL = HL * hf / Gk, Bp = B - 2 * eB, Lp = LL - 2 * eL, A = Bp * Lp, bw = Math.min(Bp, Lp), r = bw / Math.max(Bp, Lp);
  const [Nq, , Ng] = Nfac(phi), sn = Math.sin(phi * Math.PI / 180), sg = 1 - 0.3 * r, sq = 1 + r * sn, H = Math.hypot(HB, HL), f = H / Gk, m = (2 + r) / (1 + r), ig = (1 - f) ** (m + 1), iq = (1 - f) ** m, q = QP.reduce((a, [g, th]) => a + g * th, 0);
  const tw = 0.5 * gp * bw * Ng * sg * ig, td = q * Nq * sq * iq, RkA = tw + td, Rk = RkA * A, Rd = Rk / GR, vals = { Gf, Gb, Gk, Vd, eB, eL, Bp, Lp, A, r, Nq, Ng, sg, sq, H, f, m, ig, iq, q, tw, td, RkA, Rk, Rd };
  const T = timeline([['intro', 15], ['load', 16], ['ecc', 18], ['eff', 17], ['fact', 19], ['res', 17], ['chk', 13]], ['intro', 'load', 'ecc', 'eff', 'fact', 'res', 'chk']);
  const X0 = -hb - 3.0, X1 = hb + 3.0, YB = yF - 1.7, W = world(ctx, { X0, X1, ZB: -(hl + 1.8), YB, layers: [{ y: -0.3, soil: 'fill' }, { soil: 'gravel' }] }), F = padFoot(W, { B, L: LL, h: tf, ts: hf, cw: b, colH: tf - hf + 1.0 }), AG = loadArrow(W, { r: 0.9 });
  const key = (t, az, el, p) => ({ t, az, el, c: p[0], w: p[1], h: p[2] }), fr = (xl, xr, yt, yb, z = 0) => [[(xl + xr) / 2, (yt + yb) / 2, z], xr - xl, yt - yb];
  const PI = fr(-hb - 2.9, hb + 2.9, 2.9, yF - 1.7, -0.4), PC = fr(-hb - 2.2, hb + 2.4, 2.2, yF - 1.2), PX = fr(-hb - 1.5, hb + 1.8, yT + 1.5, yF - 1.3), PW = fr(-hb - 2.5, hb + 2.5, 2.6, yF - 1.5, -0.3);
  const cam = W.cam([key(0, -36, 23, PI), key(T.intro + 12.5, -22, 15, PI), key(T.load + 0.2, -22, 15, PI), key(T.load + 3, -12, 10, PC), key(T.ecc - 0.4, -10, 10, PC), key(T.ecc + 3.4, -27, 31, PX), key(T.fact + 8, -25, 29, PX), key(T.res - 0.4, -22, 26, PX), key(T.res + 3.4, -12, 11, PC), key(T.chk - 0.4, -10, 10, PC), key(T.chk + 3.6, -16, 13, PW), key(T.chk + 13, -12, 12, PW)]);
  const yTop = F.yTop, yH = yT + 0.07, RED = '#9A3722', xr = (t) => eB * sm(t, T.ecc + 4, T.ecc + 6), zr = (t) => -eL * sm(t, T.ecc + 9, T.ecc + 11);

  function update(t, env) { cam(t, env); AG.drop(t, T.intro + 6.4, 0, yTop, 0); }

  function overlay(O, t) {
    const o = ovh(W, O), { S, tx, q4, n } = o, P = O.P, lk = n ? 0.9 : 1, R4 = (xa, za, xb, zb) => [P(xa, yF, za), P(xb, yF, za), P(xb, yF, zb), P(xa, yF, zb)];
    o.level(yF, n ? '' : L.as + ' ' + fmt(yF) + ' m', sm(t, T.intro + 3, T.intro + 4) * (1 - sm(t, T.ecc + 0.4, T.ecc + 1.4) * (1 - sm(t, T.res + 2, T.res + 3))), { gap: [-hb, hb] });
    const aLy = sm(t, T.intro + 4, T.intro + 5) * (1 - sm(t, T.load + 0.4, T.load + 1.4)); o.layerTag(-0.1, L.so1, '', aLy); o.layerTag(yF - 0.25, L.so2, n ? '' : 'γ = 19 kN/m³, φ = 32°, c = 0', aLy);
    /* méretek és terhek */
    const aD = win(t, T.intro + 2.4, T.intro + 14.4); O.dim(P(-hb, yF - 0.25, hl), P(hb, yF - 0.25, hl), 'B = ' + fmt(B, 1) + ' m', { side: 11, alpha: aD }); O.dim(P(hb + 0.22, yF, -hl), P(hb + 0.22, yF, hl), 'L = ' + fmt(LL, 1) + ' m', { side: -9, align: 'left', alpha: aD });
    tx('G<sub>z,k</sub> = ' + fmt(Gz, 0) + U, P(-0.3, yTop + 1.25, 0), { align: 'right', weight: 800, color: RED, alpha: sm(t, T.intro + 7.2, T.intro + 8) * (1 - sm(t, T.load + 9.5, T.load + 10.5)), k: lk });
    const aH = sm(t, T.intro + 8.6, T.intro + 9.6) * (1 - sm(t, T.res + 0.3, T.res + 1.3)), aHl = win(t, T.intro + 9.4, T.load + 1.2) + win(t, T.ecc + 1.5, T.eff + 0.6);
    O.arrow(S(-(b / 2 + 1.05), yH), S(-(b / 2 + 0.04), yH), { color: RED, width: 4, head: 11, alpha: aH }); O.arrow(P(0, yH, b / 2 + 1.05), P(0, yH, b / 2 + 0.04), { color: RED, width: 4, head: 11, alpha: aH });
    tx('H<sub>B,k</sub> = ' + fmt(HB, 0) + U, S(-(b / 2 + 0.6), yH), { dy: -10, align: 'center', weight: 800, color: RED, alpha: aHl, k: lk }); tx('H<sub>L,k</sub> = ' + fmt(HL, 0) + U, P(0, yH, b / 2 + 1.1), { dy: O.fs(1.35), align: 'center', weight: 800, color: RED, alpha: aHl, k: lk });
    /* terhelési oldal: a feltöltés és az alaptest súlya, majd a tervezési teher */
    const aG = win(t, T.load + 1.4, T.load + 9.4), aB = win(t, T.load + 4.4, T.load + 9.4);
    [[-hb, -b / 2], [b / 2, hb]].forEach(([x1, x2]) => O.poly(q4(x1, 0, x2, yT), { fill: 'rgba(169,120,28,.38)', stroke: C.gold, width: 1.4, alpha: aG })); tx('G<sub>f,k</sub> = ' + fmt(Gf, 1) + U, S(hb + 0.12, yT / 2), { dy: 4, weight: 800, color: C.goldi, alpha: aG * sm(t, T.load + 2.2, T.load + 3), k: lk });
    O.poly(q4(-hb, yT, hb, yF), { fill: 'rgba(86,99,111,.42)', stroke: C.grey, width: 1.4, alpha: aB }); tx('G<sub>b,k</sub> = ' + fmt(Gb, 1) + U, S(hb + 0.12, (yT + yF) / 2), { dy: 4, weight: 800, color: C.greyi, alpha: aB * sm(t, T.load + 5.2, T.load + 6), k: lk });
    /* az alapsík átvilágítva: a talp körvonala, a tengelyek, az eredő döféspontja és a hatékony alapfelület */
    const aX = sm(t, T.ecc + 1.5, T.ecc + 2.5) * (1 - sm(t, T.res + 0.3, T.res + 1.3)), xv = xr(t), zv = zr(t), aEf = sm(t, T.eff + 1.6, T.eff + 2.6) * (1 - 0.65 * sm(t, T.res + 0.3, T.res + 1.3));
    if (aX > 0.01) { O.poly(R4(-hb, -hl, hb, hl), { fill: 'rgba(255,255,255,.22)', stroke: C.ink, width: 1.6, alpha: aX });
      O.line(P(-hb - 0.25, yF, 0), P(hb + 0.25, yF, 0), { color: C.ax, dash: [8, 4, 2, 4], width: 1.1, alpha: aX }); O.line(P(0, yF, -hl - 0.25), P(0, yF, hl + 0.25), { color: C.ax, dash: [8, 4, 2, 4], width: 1.1, alpha: aX }); }
    if (aEf > 0.01) { O.poly(R4(-hb, -hl, eB - Bp / 2, hl), { fill: 'rgba(86,99,111,.45)', alpha: aEf }); O.poly(R4(eB - Bp / 2, -eL + Lp / 2, hb, hl), { fill: 'rgba(86,99,111,.45)', alpha: aEf });
      O.poly(R4(eB - Bp / 2, -hl, hb, -eL + Lp / 2), { fill: 'rgba(63,125,58,.42)', stroke: C.green, width: 2, alpha: aEf });
      const aDm = aX * aEf; O.dim(P(eB - Bp / 2, yF, hl + 0.24), P(hb, yF, hl + 0.24), 'B′ = ' + fmt(Bp, 3) + ' m', { side: 11, color: C.green, alpha: aDm * sm(t, T.eff + 2, T.eff + 2.8), weight: 800, k: 1 });
      O.dim(P(hb + 0.24, yF, -hl), P(hb + 0.24, yF, -eL + Lp / 2), 'L′ = ' + fmt(Lp, 3) + ' m', { side: -9, align: 'left', color: C.green, alpha: aDm * sm(t, T.eff + 6, T.eff + 6.8), weight: 800, k: 1 }); }
    const aHd = win(t, T.ecc + 2, T.ecc + 12.5); O.dim(S(-hb - 0.3, yT), S(-hb - 0.3, yF), 'h = ' + fmt(hf, 1) + ' m', { side: 7, align: 'right', alpha: aHd * aX, weight: 700 });
    /* a tervezési teher az eredő döféspontjában */
    const tV = T.load + 11.4, aV = sm(t, tV, tV + 0.9) * (1 - sm(t, T.res + 0.5, T.res + 1.5) * (1 - sm(t, T.chk + 0.5, T.chk + 1.5)));
    O.arrow(P(xv, yF + 0.95, zv), P(xv, yF + 0.05, zv), { color: C.red, width: 4, head: 11, alpha: aV }); O.dot(P(xv, yF, zv), { r: 5, color: C.red, alpha: aX });
    tx('V<sub>d</sub> = ' + fmt(Vd, 1) + U, S(-hb - 0.15, yF + 0.5), { dy: 4, align: 'right', weight: 800, color: '#fff', box: C.red, alpha: aV * (1 - win(t, T.ecc + 1.2, T.res + 1)) });
    if (!n) tx(L.rp, P(xv, yF, zv), { dx: 10, dy: O.fs(1.5), weight: 700, color: C.red, alpha: win(t, T.ecc + 11.5, T.eff + 1.2), k: 0.9 });
    /* a két vízszintes erő eredője */
    const aR = win(t, T.fact + 10.5, T.res + 0.6), kk = 1.25 / HB; O.arrow(P(-(b / 2 + 0.04) - HB * kk * 0.8, yH, HL * kk * 0.8 + 0.12), P(-(b / 2 + 0.04), yH, 0.12), { color: C.red, width: 5, head: 13, alpha: aR });
    tx('H<sub>k</sub> = ' + fmt(H, 1) + U, P(-(b / 2 + 0.04) - HB * kk * 0.8, yH, HL * kk * 0.8 + 0.12), { dx: -8, dy: O.fs(1.4), align: 'center', weight: 800, color: '#fff', box: C.red, alpha: aR, k: lk });
    /* geosztatikus nyomás és a fajlagos ellenállás két tagja */
    const aQ = sm(t, T.res + 1.6, T.res + 2.4) * (1 - 0.5 * sm(t, T.chk + 0.5, T.chk + 1.5)), xe = hb + 2.3; if (aQ > 0.01) { let yy = 0; QP.forEach(([, th], i) => { O.poly(q4(hb, yy, xe, yy - th), { fill: ['rgba(169,120,28,.30)', 'rgba(120,120,170,.34)'][i], stroke: C.gold, width: 1.1, alpha: aQ }); yy -= th; });
      for (let i = 0; i < 7; i++) { const x = hb + (xe - hb) * (i + 0.5) / 7; O.arrow(S(x, yF + 0.32), S(x, yF + 0.03), { color: C.goldi, width: 1.4, head: 5, alpha: aQ }); }
      tx('q′ = ' + fmt(q, 1) + ' kPa', S(hb + 1.2, 0), { dy: -O.fs(0.9), align: 'center', weight: 800, color: '#fff', box: C.gold, alpha: aQ * (1 - sm(t, T.chk + 0.5, T.chk + 1.5)) }); }
    const fT = 1 - sm(t, T.chk + 0.3, T.chk + 1.3); O.poly(q4(eB - Bp / 2, yF, hb, yF - 0.13), { fill: C.green, alpha: sm(t, T.res + 2, T.res + 3) });
    tx('γ′: ' + fmt(tw, 0) + ' kPa', S(eB, yF - 0.55), { dy: 4, align: 'center', weight: 800, color: '#fff', box: C.teal, alpha: sm(t, T.res + 6, T.res + 6.8) * fT, k: lk }); tx('q′: ' + fmt(td, 0) + ' kPa', S(hb + 1.2, yF + 0.55), { dy: 4, align: 'center', weight: 800, color: '#fff', box: C.blue, alpha: sm(t, T.res + 10, T.res + 10.8) * fT, k: lk });
    /* megfelelőség */
    const aC = sm(t, T.chk + 4.4, T.chk + 5.4), pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3));
    tx('R<sub>d</sub> = ' + fmt(Rd, 0) + U + ' > V<sub>d</sub> = ' + fmt(Vd, 0) + U, pv, { align: 'center', weight: 800, color: '#fff', box: C.green, alpha: aC, k: n ? 0.95 : 1.15 }); tx(L.ok + ' ✓', pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: C.green, alpha: aC, k: n ? 1 : 1.2 });
  }

  /* ---- grafikon: felül a tervezési teher és az ellenállás; középen az alaprajz az eredő döféspontjával és a hatékony alapfelülettel, mellette az értékek; a végén a képlet tagjai ---- */
  function graph(g, t) {
    const x0 = 14, x1 = g.W - 14, HH = g.H, bh = Math.min(26, HH * 0.075), k1 = clamp(g.W / 400, 0.86, 1), ff = (mm) => g.fs(mm), dec = fmt(1.5, 1)[1], FM = 3000, SM = 1200, XF = (v) => x0 + (x1 - x0) * v / FM, XS = (v) => x0 + (x1 - x0) * v / SM;
    const yT1 = 0.045 * HH + 10, yA = yT1 + 6, yT2 = yA + bh + ff(1.45), yC = yT2 + 6, yN = Math.max(0.44 * HH, yC + bh + ff(2.7)), yT3 = 0.66 * HH + (g.narrow ? ff(1.2) : 0), yB2 = yT3 + 6, yV = 0.92 * HH;
    const bar = (y, xa, xb, fill, a) => { if (a > 0.01 && xb - xa > 0.5) g.poly([[xa, y], [xb, y], [xb, y + bh], [xa, y + bh]], { fill, alpha: a }); }, base = (y, a) => g.poly([[x0, y], [x1, y], [x1, y + bh], [x0, y + bh]], { fill: '#EDF0F2', alpha: a });
    const tl = (s, y, a, o = {}) => g.text(s, o.right ? x1 : x0, y, { k: (o.k || 0.92) * k1, weight: o.w || 700, color: o.color || C.ax, halo: false, alpha: a, align: o.right ? 'right' : 'left' });
    /* 1. a tervezési teher, 2. a tervezési ellenállás ugyanazon a tengelyen */
    const a1 = sm(t, T.load + 0.6, T.load + 1.6), p1 = sm(t, T.load + 1.4, T.load + 3), p2 = sm(t, T.load + 2.2, T.load + 4), p3 = sm(t, T.load + 5.2, T.load + 7), v1 = GG * Gz, v2 = GG * Gf, v3 = GG * Gb;
    tl(L.g1 + ' [kN]', yT1, a1); base(yA, a1); bar(yA, XF(0), XF(v1 * p1), '#B4432B', a1); bar(yA, XF(v1), XF(v1 + v2 * p2), C.goldf, a1); bar(yA, XF(v1 + v2), XF(v1 + v2 + v3 * p3), C.grey, a1);
    g.text('1' + dec + '35·G<sub>k</sub>', XF((v1 + v2 + v3) * 0.5), yA + bh / 2 + ff(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a1 * clamp(p3 * 3 - 2) }); tl('V<sub>d</sub> = ' + fmt(Vd, 1) + U, yT1, sm(t, T.load + 11.4, T.load + 12.3), { right: 1, color: C.red, w: 800, k: 0.98 });
    const a3 = sm(t, T.chk + 0.4, T.chk + 1.4), pR = sm(t, T.chk + 1.4, T.chk + 4); tl(L.g3 + ' [kN]', yT2, a1, { color: a3 > 0.5 ? C.ax : C.mute }); base(yC, a1); bar(yC, XF(0), XF(Rd * pR), C.green, a3);
    for (let v = 0; v <= FM + 1e-6; v += 1000) g.text(fmt(v, 0), XF(v), yC + bh + ff(0.95), { k: 0.78, align: v === 0 ? 'left' : v > FM - 1 ? 'right' : 'center', color: C.mute, halo: false, alpha: a1 });
    [yA, yC].forEach((y) => g.line([XF(Vd), y - 3], [XF(Vd), y + bh + 3], { color: C.ink, width: 1.6, dash: [4, 2], alpha: a3 })); tl('R<sub>d</sub> = ' + fmt(Rd, 0) + U, yT2, sm(t, T.chk + 3.6, T.chk + 4.4), { right: 1, color: C.green, w: 800, k: 0.98 });
    /* 3. alaprajz (a néző felőli oldal alul): az eredő döféspontja, a hatékony alapfelület és a két erő eredője */
    const aP = sm(t, T.ecc + 0.6, T.ecc + 1.6) * (1 - sm(t, T.res + 0.3, T.res + 1.3));
    if (aP > 0.01) { const py0 = yC + bh + ff(2.3), py1 = HH - ff(0.9), pw = (x1 - x0) * 0.64, s = Math.min((py1 - py0) / (LL + 1.25), pw / (B + 1.2)), cx = x0 + pw / 2 + 0.28 * s, cy = (py0 + py1) / 2 - 0.12 * s, PXp = (x) => cx + x * s, PZ = (z) => cy + z * s, rc = (xa, za, xb, zb) => [[PXp(xa), PZ(za)], [PXp(xb), PZ(za)], [PXp(xb), PZ(zb)], [PXp(xa), PZ(zb)]];
      g.text(L.pl, x0, py0 + ff(0.2), { k: 0.84 * k1, weight: 700, color: C.mute, halo: false, alpha: aP }); g.poly(rc(-hb, -hl, hb, hl), { fill: '#D9DDE1', stroke: C.ink, width: 1.5, alpha: aP });
      const aEf = sm(t, T.eff + 1.6, T.eff + 2.6); g.poly(rc(eB - Bp / 2, -hl, hb, -eL + Lp / 2), { fill: 'rgba(63,125,58,.32)', stroke: C.green, width: 1.8, dash: [6, 3], alpha: aP * aEf });
      g.line([PXp(-hb - 0.12), PZ(0)], [PXp(hb + 0.12), PZ(0)], { color: C.ax, dash: [8, 3, 2, 3], width: 0.9, alpha: aP }); g.line([PXp(0), PZ(-hl - 0.12)], [PXp(0), PZ(hl + 0.12)], { color: C.ax, dash: [8, 3, 2, 3], width: 0.9, alpha: aP });
      g.poly(rc(-b / 2, -b / 2, b / 2, b / 2), { fill: '#9AA3AA', stroke: C.ink, width: 1.1, alpha: aP });
      g.arrow([PXp(-hb - 0.62), PZ(0)], [PXp(-b / 2 - 0.03), PZ(0)], { color: RED, width: 3, head: 9, alpha: aP }); g.text('H<sub>B,k</sub>', PXp(-hb - 0.62), PZ(0) - 6, { k: 0.84 * k1, weight: 800, color: RED, halo: false, alpha: aP });
      g.arrow([PXp(0), PZ(hl + 0.5)], [PXp(0), PZ(b / 2 + 0.03)], { color: RED, width: 3, head: 9, alpha: aP }); g.text('H<sub>L,k</sub>', PXp(0) + 7, PZ(hl + 0.5) + ff(0.1), { k: 0.84 * k1, weight: 800, color: RED, halo: false, alpha: aP });
      g.text('B = ' + fmt(B, 1) + ' m', PXp(0), PZ(-hl) - 6, { k: 0.8 * k1, align: 'center', color: C.ax, halo: false, alpha: aP });
      const aRk = sm(t, T.fact + 10.5, T.fact + 11.5), kv = 0.0085; g.arrow([PXp(0), PZ(0)], [PXp(HB * kv), PZ(-HL * kv)], { color: C.red, width: 3.4, head: 10, alpha: aP * aRk }); g.text('H<sub>k</sub>', PXp(HB * kv) + 5, PZ(-HL * kv) - 3, { k: 0.86 * k1, weight: 800, color: C.red, alpha: aP * aRk });
      g.dot([PXp(xr(t)), PZ(zr(t))], { r: 4.5, color: C.red, alpha: aP * sm(t, T.ecc + 2, T.ecc + 3) });
      /* a számított értékek az alaprajz mellett */
      const lx = x0 + pw + 8, rows = [['e<sub>B</sub> = ' + fmt(eB, 4) + ' m', T.ecc + 6.5, C.red], ['e<sub>L</sub> = ' + fmt(eL, 4) + ' m', T.ecc + 11.5, C.red], ['B′ = ' + fmt(Bp, 3) + ' m', T.eff + 2, C.green], ['L′ = ' + fmt(Lp, 3) + ' m', T.eff + 6, C.green],
        ['A′ = ' + fmt(A, 3) + ' m²', T.eff + 10, C.green], ['L′/B′ = ' + fmt(r, 3), T.eff + 13.5, C.ink], ['H<sub>k</sub> = ' + fmt(H, 1) + U, T.fact + 10.5, C.red]], rh = Math.min(ff(1.7), (py1 - py0 - ff(1.2)) / rows.length);
      rows.forEach(([sx, t0, col], i) => g.text(sx, lx, py0 + ff(1.4) + rh * (i + 0.7), { k: 0.9 * k1, weight: 800, color: col, halo: false, alpha: aP * sm(t, t0, t0 + 0.8) })); }
    /* 4. tényezők és a teherbírási képlet tagjai */
    const a2 = sm(t, T.res + 1.2, T.res + 2.2);
    [['N<sub>q</sub> = ' + fmt(Nq, 2), 'N<sub>γ</sub> = ' + fmt(Ng, 2), 'm = ' + fmt(m, 3)], ['s<sub>q</sub> = ' + fmt(sq, 3), 's<sub>γ</sub> = ' + fmt(sg, 3), 'f = ' + fmt(f, 4)], ['i<sub>q</sub> = ' + fmt(iq, 3), 'i<sub>γ</sub> = ' + fmt(ig, 3)]].forEach((rw, j) => rw.forEach((sx, i) =>
      g.text(sx, x0 + (x1 - x0) * i / 3, yN + ff(1.5) * j, { k: (j ? 0.88 : 0.92) * k1, weight: j ? 700 : 800, color: j ? C.sti : C.ink, halo: false, alpha: a2 * sm(t, T.res + 1.4 + j * 0.5, T.res + 2.2 + j * 0.5) })));
    tl('R<sub>k</sub>/A′ [kPa]', yT3, a2); base(yB2, a2); let acc = 0;
    [[tw, C.teal, 'γ′', 6], [td, C.blue, 'q′', 10]].forEach(([v, col, nm, t0]) => { const pp = sm(t, T.res + t0, T.res + t0 + 2); bar(yB2, XS(acc), XS(acc + v * pp), col, a2);
      g.text(fmt(v, 0), XS(acc + v / 2), yB2 + bh / 2 + ff(0.34), { k: 0.86 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: clamp(pp * 3 - 2) }); g.text(nm, XS(acc + v / 2), yB2 + bh + ff(1.05), { k: 0.84 * k1, align: 'center', weight: 700, color: C.ax, halo: false, alpha: clamp(pp * 3 - 1) }); acc += v; });
    tl('= ' + fmt(RkA, 0) + ' kPa', yT3, sm(t, T.res + 13.5, T.res + 14.3), { right: 1, color: C.ink, w: 800, k: 0.98 });
    g.text(L.ok + ' ✓ (' + fmt(Vd / Rd * 100, 0) + ' %)', x0, yV, { k: 1.08 * k1, weight: 800, color: C.green, halo: false, alpha: sm(t, T.chk + 4.4, T.chk + 5.4) });
  }
  return { update, overlay, graph, vals, ts: T.ts, T };
}
