/* MP17 filmje: külpontossági határok és talpfeszültség. A függőleges erő és a nyomaték eredője e = M_k/V_k távolságra tolódik a középvonaltól;
   B/6 < e < B/3, ezért a trapézképlet húzást adna: a talp részben elválik, a nyomott részen háromszög alakú eloszlás alakul ki.
   A grafikon: felül az eredő helye a három tartományban, alatta a legnagyobb talpfeszültség a külpontosság függvényében. */
import { sm, lerp, win, clamp, fmt, C, world, stripFoot, loadArrow, ovh, timeline } from './lib.js';

export default function mp17(ctx) {
  const { L } = ctx, B = 1.5, b = 0.3, hf = 0.5, tf = 1.0, Gz = 220, Qz = 60, Mk = 95, Vk = Gz + Qz, e = Mk / Vk, b6 = B / 6, b3 = B / 3, hb = B / 2, yF = -tf, yT = yF + hf;
  const sTr = (x) => Vk / B * (1 + 6 * x / B), smin = Vk / B * (1 - 6 * e / B), strap = sTr(e), lc = 3 * (hb - e), smax = 2 * Vk / lc, Bp = B - 2 * e, sOf = (x) => (x <= b6 ? sTr(x) : 2 * Vk / (3 * (hb - x)));
  const T = timeline([['intro', 14], ['ecc', 15], ['lim', 15], ['trap', 16], ['tri', 18], ['eff', 13]], ['intro', 'ecc', 'lim', 'trap', 'tri', 'eff']);
  const X0 = -hb - 2.6, X1 = hb + 2.6, YB = yF - 1.9, W = world(ctx, { X0, X1, ZB: -3.2, YB, layers: [{ soil: 'sand' }] }), F = stripFoot(W, { B, h: tf, ts: hf, ww: b, wallH: tf - hf + 1.0, zf: 1 }), AV = loadArrow(W, { r: 0.9 });
  const key = (t, az, el, p) => ({ t, az, el, c: p[0], w: p[1], h: p[2] }), fr = (xl, xr, yt, yb, z = 0) => [[(xl + xr) / 2, (yt + yb) / 2, z], xr - xl, yt - yb];
  const PI = fr(-hb - 2.6, hb + 2.6, 2.9, yF - 1.5, -0.4), PC = fr(-hb - 2.0, hb + 2.2, 2.2, yF - 1.3), PB = fr(-hb - 1.5, hb + 1.7, yT + 0.8, yF - 1.55), PW = fr(-hb - 2.2, hb + 2.4, 2.4, yF - 1.6, -0.3);
  const cam = W.cam([key(0, -36, 23, PI), key(T.intro + 11.5, -22, 15, PI), key(T.ecc + 0.2, -22, 15, PI), key(T.ecc + 3, -10, 9, PC), key(T.lim - 0.4, -8, 9, PC), key(T.lim + 3, -5, 7, PB), key(T.eff - 0.4, -4, 7, PB), key(T.eff + 4.4, -14, 12, PW), key(T.eff + 13, -10, 11, PW)]);
  const vals = { Vk, e, b6, b3, smin, strap, lc, smax, Bp }, yTop = F.yTop, SC = 0.9 / smax, y0 = yF - 0.17, OR = '#C96A12', ORI = '#8A4A0C';
  /* az eredő pillanatnyi helye és a talpfeszültségi ábra állapota (0: trapézképlet, 1: háromszög) */
  const xV = (t) => e * sm(t, T.ecc + 8, T.ecc + 10), pTri = (t) => sm(t, T.tri + 2, T.tri + 6), x0t = -hb - smin / (12 * Vk * e / B ** 3);   // itt váltana előjelet a trapézképlet feszültsége

  function update(t, env) { cam(t, env); AV.drop(t, T.intro + 6.4, 0, yTop, 0); }

  function overlay(O, t) {
    const o = ovh(W, O), { S, tx, q4, n } = o, P = O.P, lk = n ? 0.9 : 1, U = ' kN/m';
    o.level(yF, n ? '' : L.as + ' ' + fmt(yF) + ' m', sm(t, T.intro + 3, T.intro + 4) * (1 - sm(t, T.lim + 0.4, T.lim + 1.4)), { gap: [-hb, hb] });
    const aD = win(t, T.intro + 2.4, T.intro + 13.4); O.dim(P(-hb, yF - 0.25, 1), P(hb, yF - 0.25, 1), 'B = ' + fmt(B, 1) + ' m', { side: 11, alpha: aD });
    /* terhek: függőleges erők és a nyomaték */
    const aLd = (t0) => sm(t, t0, t0 + 0.8) * (1 - sm(t, T.ecc + 1.4, T.ecc + 2.4));
    tx('G<sub>z,k</sub> = ' + fmt(Gz, 0) + U, P(-0.3, yTop + 1.25, 0), { align: 'right', weight: 800, color: '#9A3722', alpha: aLd(T.intro + 7.2), k: lk }); tx('Q<sub>z,k</sub> = ' + fmt(Qz, 0) + U, P(0.3, yTop + 1.25, 0), { weight: 800, color: C.bluei, alpha: aLd(T.intro + 8.2), k: lk });
    const aMo = sm(t, T.intro + 9.4, T.intro + 10.2) * (1 - sm(t, T.ecc + 9, T.ecc + 10)), cy = yT + 0.12, rr = 0.5, arc = []; for (let i = 0; i <= 20; i++) { const th = (155 - 130 * i / 20) * Math.PI / 180; arc.push(S(rr * Math.cos(th), cy + rr * Math.sin(th))); }
    if (aMo > 0.01) { O.poly(arc.slice(0, 20), { stroke: '#9A3722', width: 3, alpha: aMo, close: false }); O.arrow(arc[18], arc[20], { color: '#9A3722', width: 3, head: 11, alpha: aMo });
      tx('M<sub>k</sub> = ' + fmt(Mk, 0) + ' kNm/m', S(0.55, cy + 0.42), { weight: 800, color: '#9A3722', alpha: aMo, k: lk }); }
    /* az eredő a középvonaltól e távolságra tolódik */
    const aE = sm(t, T.ecc + 1.5, T.ecc + 2.5), xv = xV(t), aV = sm(t, T.ecc + 2, T.ecc + 2.9);
    O.line(S(0, yT + 0.25), S(0, yF - 1.25), { color: C.ax, dash: [8, 4, 2, 4], width: 1.2, alpha: aE });
    O.arrow(S(xv, yF + 0.9), S(xv, yF + 0.04), { color: C.red, width: 4, head: 11, alpha: aV }); tx('V<sub>k</sub> = ' + fmt(Vk, 0) + U, S(-hb - 0.15, yF + 0.45), { dy: 4, align: 'right', weight: 800, color: '#fff', box: C.red, alpha: aV * (1 - sm(t, T.lim + 0.4, T.lim + 1.4) * (1 - sm(t, T.eff + 5, T.eff + 6))) });
    /* a három hossz egymás alatt: e, B/6 és B/3 */
    const fD = 1 - sm(t, T.trap + 0.3, T.trap + 1.3), row = (y, x2, html, col, a) => O.dim(S(0, y), S(x2, y), html, { side: 11, color: col, alpha: a * fD, weight: 800, k: 0.95, at: 1, align: 'left', dx: 8, dy: -O.fs(0.95) });
    row(yF - 0.32, e, 'e = ' + fmt(e, 4) + ' m', C.red, sm(t, T.ecc + 10, T.ecc + 10.8));
    row(yF - 0.62, b6, 'B/6 = ' + fmt(b6, 2) + ' m', C.green, sm(t, T.lim + 2, T.lim + 2.8)); row(yF - 0.92, b3, 'B/3 = ' + fmt(b3, 2) + ' m', ORI, sm(t, T.lim + 5.5, T.lim + 6.3));
    /* belső mag (a talp középső harmada) és a B/3 határ */
    const aK = sm(t, T.lim + 2, T.lim + 3) * (1 - sm(t, T.eff + 0.4, T.eff + 1.4)); O.poly(q4(-b6, yF, b6, yF - 0.09), { fill: C.green, alpha: aK }); if (!n) tx(L.z1, S(-0.05, yF - 0.09), { dy: O.fs(1.15), align: 'right', weight: 800, color: C.green, alpha: aK * fD, k: 0.92 });
    const aB3 = sm(t, T.lim + 5.5, T.lim + 6.5) * (1 - sm(t, T.eff + 0.4, T.eff + 1.4)); [-b3, b3].forEach((xx) => O.line(S(xx, yF + 0.2), S(xx, yF), { color: C.red, width: 2.2, dash: [4, 3], alpha: aB3 }));
    /* talpfeszültség: előbb a trapézképlet szerint (a bal szélen húzás adódna), majd a háromszög alakú eloszlás */
    const pG = sm(t, T.trap + 2, T.trap + 5), p2 = pTri(t), aP = sm(t, T.trap + 1.6, T.trap + 2.4) * (1 - 0.6 * sm(t, T.eff + 0.4, T.eff + 1.4)), xz = lerp(x0t, hb - lc, p2), sR = lerp(strap, smax, p2) * pG;
    if (aP > 0.01) { O.line(S(-hb, y0), S(hb, y0), { color: C.ax, width: 1.1, alpha: aP });
      O.poly([S(xz, y0), S(hb, y0), S(hb, y0 - sR * SC)], { fill: 'rgba(201,106,18,.30)', stroke: OR, width: 1.8, alpha: aP });
      O.poly([S(-hb, y0), S(xz, y0), S(-hb, y0 - smin * SC * pG)], { fill: 'rgba(179,38,30,.40)', stroke: C.red, width: 1.8, alpha: aP * (1 - p2) });
      for (let i = 0; i < 6; i++) { const xx = xz + (hb - xz) * (i + 0.6) / 6, s = sR * (xx - xz) / (hb - xz); if (s * SC > 0.13) O.arrow(S(xx, y0 - s * SC + 0.03), S(xx, y0 - 0.02), { color: OR, width: 1.5, head: 5, alpha: aP * pG }); }
      tx('σ<sub>min</sub> = ' + fmt(smin, 1) + ' kPa', S(-hb - 0.12, y0 - 0.02), { dy: 4, align: 'right', weight: 800, color: '#fff', box: C.red, alpha: win(t, T.trap + 6, T.tri + 2.4), k: lk });
      if (!n) tx(L.ten, S(-hb - 0.12, y0 - 0.02), { dy: O.fs(2.1), align: 'right', weight: 800, color: C.red, alpha: win(t, T.trap + 9, T.tri + 2.4), k: 0.95 });
      tx(fmt(strap, 0) + ' kPa', S(hb + 0.1, y0 - strap * SC), { dy: 4, weight: 700, color: ORI, alpha: win(t, T.trap + 5, T.tri + 2.4), k: 0.92 }); }
    /* a talp elváló része, a nyomott szakasz hossza és a legnagyobb talpfeszültség */
    const aLf = sm(t, T.tri + 5.6, T.tri + 6.4); O.line(S(-hb, yF - 0.035), S(hb - lc, yF - 0.035), { color: C.red, width: 4.5, alpha: aLf, cap: 'butt' }); tx(L.lift, S(-hb - 0.1, yF - 0.02), { dy: 4, align: 'right', weight: 800, color: C.red, alpha: aLf * (1 - sm(t, T.eff + 5, T.eff + 6)), k: 0.95 });
    O.line(S(e, yF), S(e, y0 - sR * (e - xz) / (hb - xz) * SC), { color: C.red, width: 1.4, dash: [4, 3], alpha: aP * win(t, T.tri + 2, T.eff + 0.6) });
    const yD = y0 - smax * SC - 0.2, aLc = win(t, T.tri + 6.4, T.eff + 0.6); O.dim(S(hb - lc, yD), S(hb, yD), (n ? '' : L.comp + ': ') + fmt(lc, 3) + ' m', { side: 11, color: ORI, alpha: aLc, weight: 800, k: 0.95 });
    tx('σ<sub>max</sub> = ' + fmt(smax, 1) + ' kPa', S(hb + 0.12, y0 - smax * SC + 0.12), { dy: 4, weight: 800, color: '#fff', box: OR, alpha: sm(t, T.tri + 9, T.tri + 9.8) * (1 - sm(t, T.eff + 5, T.eff + 6)), k: lk });
    /* hatékony szélesség: az eredőre szimmetrikus */
    const aBp = sm(t, T.eff + 1.6, T.eff + 2.6); O.poly(q4(e - Bp / 2, yF, hb, yF - 0.12), { fill: C.green, alpha: aBp }); O.poly(q4(-hb, yF, e - Bp / 2, yF - 0.12), { fill: 'rgba(86,99,111,.5)', alpha: aBp });
    O.dim(S(e - Bp / 2, yF - 0.42), S(hb, yF - 0.42), 'B′ = ' + fmt(Bp, 3) + ' m', { side: 11, color: C.green, alpha: aBp * (1 - sm(t, T.eff + 5, T.eff + 6)), weight: 800, k: 1 });
    const pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3)); const aR = sm(t, T.eff + 6.4, T.eff + 7.4);
    tx('σ<sub>max</sub> = ' + fmt(smax, 1) + ' kPa', pv, { align: 'center', weight: 800, color: '#fff', box: OR, alpha: aR, k: n ? 0.95 : 1.15 }); tx('B/6 < e < B/3 · B′ = ' + fmt(Bp, 3) + ' m', pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: ORI, alpha: aR, k: n ? 0.92 : 1.05 });
  }

  function graph(g, t) {
    const x0 = 14, x1 = g.W - 14, H = g.H, bh = Math.min(24, H * 0.07), f = (m) => g.fs(m), k1 = clamp(g.W / 400, 0.86, 1), cx0 = x0 + 32, XM = hb, X = (v) => cx0 + (x1 - cx0) * v / XM;
    const yT1 = 0.045 * H + 10, yA = yT1 + 6, cy0 = yA + bh + f(3.4), cy1 = H - f(3.0), YM = 900, Y = (v) => cy1 - (cy1 - cy0) * v / YM;
    const tl = (s, y, a, o = {}) => g.text(s, o.right ? x1 : x0, y, { k: (o.k || 0.92) * k1, weight: o.w || 700, color: o.color || C.ax, halo: false, alpha: a, align: o.right ? 'right' : 'left' });
    /* az eredő helye: a külpontosság tengelye a három tartománnyal */
    const a1 = sm(t, T.ecc + 0.6, T.ecc + 1.6), aZ = sm(t, T.lim + 1.4, T.lim + 2.4), Z = [[0, b6, '#4E8F52', L.z1, 2], [b6, b3, C.goldf, L.z2, 5.5], [b3, hb, '#B5524B', L.z3, 8.5]];
    tl(L.ecc, yT1, a1); g.poly([[X(0), yA], [x1, yA], [x1, yA + bh], [X(0), yA + bh]], { fill: '#EDF0F2', alpha: a1 });
    Z.forEach(([xa, xb, col, nm, t0]) => { const a = sm(t, T.lim + t0, T.lim + t0 + 0.9); g.poly([[X(xa), yA], [X(xb), yA], [X(xb), yA + bh], [X(xa), yA + bh]], { fill: col, alpha: a }); g.text(nm, X((xa + xb) / 2), yA + bh / 2 + f(0.3), { k: 0.8 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a }); });
    [[0, '0'], [b6, 'B/6'], [b3, 'B/3'], [hb, 'B/2']].forEach(([v, s], i) => g.text(s, X(v), yA + bh + f(0.95), { k: 0.8, align: i === 0 ? 'left' : i === 3 ? 'right' : 'center', color: C.mute, halo: false, alpha: i === 0 || i === 3 ? a1 : aZ }));
    const xe = X(xV(t)), aM = sm(t, T.ecc + 2, T.ecc + 2.9); g.poly([[xe - 6, yA - 8], [xe + 6, yA - 8], [xe, yA + 1]], { fill: C.red, alpha: aM }); g.line([xe, yA + bh], [xe, yA + bh + 5], { color: C.red, width: 2.6, alpha: aM });   // jelölő a sáv fölött: a tartomány nevét nem takarja
    tl('e = ' + fmt(e, 4) + ' m', yT1, sm(t, T.ecc + 10, T.ecc + 10.8), { right: 1, color: C.red, w: 800, k: 0.98 });
    /* a legnagyobb talpfeszültség a külpontosság függvényében: B/6-ig a trapézképlet, utána a háromszög alakú eloszlás */
    const aG = sm(t, T.trap + 0.6, T.trap + 1.6); if (aG < 0.01) return;
    Z.forEach(([xa, xb, col]) => g.poly([[X(xa), cy0], [X(xb), cy0], [X(xb), cy1], [X(xa), cy1]], { fill: col, alpha: aG * 0.09 }));
    g.arrow([cx0, cy1], [x1 + 2, cy1], { color: C.ax, width: 1.3, head: 6, alpha: aG }); g.arrow([cx0, cy1], [cx0, cy0 - 8], { color: C.ax, width: 1.3, head: 6, alpha: aG });
    for (let v = 300; v <= YM; v += 300) { g.line([cx0 - 3, Y(v)], [cx0 + 3, Y(v)], { color: C.ax, width: 1, alpha: aG }); g.text(fmt(v, 0), cx0 - 6, Y(v) + f(0.3), { k: 0.8, align: 'right', color: C.ax, halo: false, alpha: aG }); }
    g.text('σ<sub>max</sub> [kPa]', cx0 + 8, cy0 - 2, { k: 0.86 * k1, color: C.ax, halo: false, alpha: aG }); g.text(L.gx, x1, cy1 + f(2.45), { k: 0.86 * k1, align: 'right', color: C.ax, halo: false, alpha: aG });
    [0, b6, b3, hb].forEach((v, i) => { g.line([X(v), cy1 - 3], [X(v), cy1 + 3], { color: C.ax, width: 1, alpha: aG }); g.text(fmt(v, 2), X(v), cy1 + f(1.15), { k: 0.8, align: i === 0 ? 'left' : i === 3 ? 'right' : 'center', color: C.ax, halo: false, alpha: aG }); });
    const line = (xa, xb, fn, p, st) => { const pts = []; for (let i = 0; i <= 30; i++) { const v = xa + (xb - xa) * p * i / 30, s = fn(v); if (s > YM) break; pts.push([X(v), Y(s)]); } if (pts.length > 1) g.poly(pts, { ...st, alpha: aG, close: false }); };
    const pA = sm(t, T.trap + 2, T.trap + 4.4), pD = sm(t, T.trap + 4.4, T.trap + 6), pT = sm(t, T.tri + 2, T.tri + 6);
    line(0, b6, sTr, pA, { stroke: '#3F7D3A', width: 2.6 }); line(b6, 0.56, sTr, pD, { stroke: C.mute, width: 1.6, dash: [5, 4] }); line(b6, 0.56, sOf, pT, { stroke: OR, width: 2.6 });
    if (!g.narrow) g.text(L.trp, X(0.56) + 4, Y(sTr(0.56)) + f(0.3), { k: 0.8 * k1, color: C.mute, halo: false, alpha: aG * pD, weight: 700 });
    /* az e-hez tartozó pont: előbb a trapézképlet 440 kPa-ja, majd a háromszög 454,5 kPa-ja */
    const aPt = sm(t, T.trap + 6, T.trap + 6.8), sv = lerp(strap, smax, pTri(t)), pp = [X(e), Y(sv)], dn = pTri(t) > 0.98; g.line([pp[0], cy1], pp, { color: C.red, width: 1.2, dash: [3, 3], alpha: aG * aPt }); g.dot(pp, { r: 5, color: dn ? OR : C.grey, alpha: aG * aPt });
    g.text((dn ? 'σ<sub>max</sub> = ' : '') + fmt(sv, dn ? 1 : 0) + ' kPa', pp[0] - 9, pp[1] - 7, { k: 0.92 * k1, align: 'right', weight: 800, color: dn ? ORI : C.greyi, alpha: aG * aPt });
  }
  return { update, overlay, graph, vals, ts: T.ts, T };
}
