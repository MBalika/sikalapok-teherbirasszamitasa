/* MP9 filmje: a sávalap szükséges szélessége. A teher tervezési érték (benne az önsúly), a talajvíz az alapsíkon; a teherbírási képletben
   a dolgozó szélesség az ismeretlen → másodfokú egyenlet. A 3D alaptest szélessége és a törési mechanizmus a próbaszélességet követi. */
import { sm, lerp, win, clamp, fmt, C, world, stripFoot, loadArrow, ovh, timeline } from './lib.js';
import { Nfac, slipLine, GR } from './teher.js';

export default function mp9(ctx) {
  const { L } = ctx, Vd = 255, eB = 0.02, b = 0.3, tf = 1.65, hf = 0.55, phi = 30, gp = 10, q = 19 * 1.65, [Nq, , Ng] = Nfac(phi), Rk = Vd * GR, a2 = 0.5 * gp * Ng, b2 = q * Nq, D = Math.sqrt(b2 * b2 + 4 * a2 * Rk);
  const Bp = (-b2 + D) / (2 * a2), Bneg = (-b2 - D) / (2 * a2), B = Bp + 2 * eB, B0 = 1.2, yF = -tf, yT = yF + hf, RkOf = (x) => a2 * x * x + b2 * x;
  const T = timeline([['intro', 14], ['cond', 11], ['qg', 14], ['fact', 12], ['eq', 24], ['res', 13]], ['intro', 'cond', 'qg', 'fact', 'eq', 'res']);
  const Bt = (t) => lerp(B0, B, sm(t, T.eq + 11, T.eq + 18)), SL0 = slipLine(-B0 / 2, B0 / 2, yF, phi, 1);
  const X0 = -B0 / 2 - 2.7, X1 = B0 / 2 + SL0.len + 0.9, YB = yF - SL0.depth - 0.7;
  const W = world(ctx, { X0, X1, ZB: -3.2, YB, layers: [{ y: -tf, soil: 'fill' }, { soil: 'sand' }] }), F = stripFoot(W, { B, h: tf, ts: hf, ww: b, wallH: tf - hf + 1.0, zf: 1 }), AV = loadArrow(W, { r: 0.9 });
  const key = (t, az, el, p) => ({ t, az, el, c: p[0], w: p[1], h: p[2] }), fr = (xl, xr, yt, yb, z = 0) => [[(xl + xr) / 2, (yt + yb) / 2, z], xr - xl, yt - yb];
  const PI = fr(-3.3, 3.5, 2.9, yF - 1.5, -0.4), PC = fr(-2.9, 3.3, 2.0, yF - 1.3), PM = fr(X0 + 0.4, X1 - 0.2, 0.9, YB - 0.1), PE = fr(-2.3, 4.6, 0.9, YB + 0.2), PW = fr(-3.0, 4.4, 2.6, YB + 0.5, -0.3);
  const cam = W.cam([key(0, -36, 23, PI), key(T.intro + 11.5, -22, 15, PI), key(T.cond + 0.2, -22, 15, PI), key(T.cond + 3, -12, 10, PC), key(T.fact - 0.4, -9, 9, PC), key(T.fact + 3, -7, 8, PM), key(T.eq + 9, -6, 8, PM), key(T.eq + 19, -6, 8, PE), key(T.res - 0.4, -6, 8, PE), key(T.res + 3.6, -16, 13, PW), key(T.res + 13, -12, 12, PW)]);
  const vals = { Vd, Rk, q, gp, Nq, Ng, a2, b2, Bp, Bneg, B }, yTop = F.yTop;

  function update(t, env) { cam(t, env); const s = Bt(t) / B; [0, 2, 4].forEach((i) => { F.g.children[i].scale.x = s; }); AV.drop(t, T.intro + 6.4, 0, yTop, 0); }

  function overlay(O, t) {
    const o = ovh(W, O), { S, tx, q4, n } = o, P = O.P, bt = Bt(t), hb = bt / 2, bp = bt - 2 * eB, done = sm(t, T.eq + 18, T.eq + 19);
    /* szintek, rétegek, talajvíz az alapsíkon */
    const aW = sm(t, T.intro + 5, T.intro + 6); O.poly([S(X0, yF), S(X1, yF), S(X1, YB), S(X0, YB)], { fill: 'rgba(44,111,176,.12)', alpha: aW }); O.line(S(X0, yF), S(-hb, yF), { color: C.blue, width: 1.6, alpha: aW }); O.line(S(hb, yF), S(X1, yF), { color: C.blue, width: 1.6, alpha: aW });
    const pw = S(-B0 / 2 - 1.5, yF); O.poly([[pw[0] - 7, pw[1] - 12], [pw[0] + 7, pw[1] - 12], [pw[0], pw[1] - 1]], { fill: C.blue, alpha: aW });
    tx(L.tva + (n ? '' : ' (' + fmt(yF) + ' m)'), S(-B0 / 2 - 1.7, yF), { dy: -6, align: 'right', k: 0.86, weight: 700, color: C.bluei, alpha: aW * win(t, T.intro + 5, T.cond + 0.6) });
    const aLy = sm(t, T.intro + 4, T.intro + 5) * (1 - sm(t, T.cond + 0.4, T.cond + 1.4)); o.layerTag(-0.5, L.so1, n ? '' : 'γ = 19 kN/m³', aLy); o.layerTag(yF - (n ? 0.3 : 0.5), L.so2, n ? '' : 'γ<sub>sat</sub> = 20 kN/m³, φ = 30°, c = 0', aLy);
    /* méretek: a szélesség még ismeretlen */
    const aD = win(t, T.intro + 2.4, T.intro + 13.4), aB = sm(t, T.intro + 2.4, T.intro + 3.4) * (1 - sm(t, T.cond + 4.2, T.cond + 5.2));
    O.dim(P(-hb, yF - 0.25, 1), P(hb, yF - 0.25, 1), 'B = ?', { side: 11, alpha: aB, weight: 800, color: C.sti, k: 1.05 });
    O.dim(S(B0 / 2 + (n ? 0.5 : 1.1), 0), S(B0 / 2 + (n ? 0.5 : 1.1), yF), fmt(tf, 2) + ' m', { side: -7, align: 'left', alpha: aD });
    tx('V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', P(-0.3, yTop + 1.25, 0), { align: 'right', weight: 800, color: '#9A3722', alpha: sm(t, T.intro + 7.2, T.intro + 8) * (1 - sm(t, T.cond + 5.5, T.cond + 6.5)), k: n ? 0.9 : 1 });
    /* a méretezési feltétel: mekkora ellenállás kell az alapsíkon */
    const aC = sm(t, T.cond + 5, T.cond + 6) * (1 - sm(t, T.qg + 0.3, T.qg + 1.3));
    for (let i = 0; i < 6; i++) { const x = -hb + bt * (i + 0.5) / 6; O.arrow(S(x, yF - 0.55), S(x, yF - 0.05), { color: C.green, width: 2.2, head: 7, alpha: aC }); }
    tx('R<sub>k</sub> = ' + fmt(Rk, 0) + ' kN/m', S(0, yF - 0.65), { dy: O.fs(1.3), align: 'center', weight: 800, color: '#fff', box: C.green, alpha: aC });
    const aV = sm(t, T.cond + 1.4, T.cond + 2.3) * (1 - sm(t, T.fact + 0.3, T.fact + 1.3) * (1 - sm(t, T.res + 0.5, T.res + 1.5))); O.arrow(S(eB, yF + 0.95), S(eB, yF + 0.05), { color: C.red, width: 4, head: 11, alpha: aV });
    tx('V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', S(-hb - 0.15, yF + 0.5), { dy: 4, align: 'right', weight: 800, color: '#fff', box: C.red, alpha: aV });
    /* geosztatikus nyomás az alapsíkon */
    const aQ = sm(t, T.qg + 1.4, T.qg + 2.4) * (1 - 0.55 * sm(t, T.eq + 0.5, T.eq + 1.5)), xe = Math.min(X1 - 0.1, hb + 3.0);
    if (aQ > 0.01) { O.poly(q4(hb, 0, xe, yF), { fill: 'rgba(169,120,28,.30)', stroke: C.gold, width: 1.1, alpha: aQ }); if (!n) tx('19·' + fmt(1.65, 2), S(hb + 1.2, yF / 2), { dy: 4, align: 'center', weight: 700, color: C.goldi, alpha: aQ * (1 - sm(t, T.fact + 0.4, T.fact + 1.4)), k: 0.92 });
      for (let i = 0; i < 8; i++) { const x = hb + (xe - hb) * (i + 0.5) / 8; O.arrow(S(x, yF + 0.32), S(x, yF + 0.03), { color: C.goldi, width: 1.4, head: 5, alpha: aQ * sm(t, T.qg + 4, T.qg + 5) }); }
      tx('q′ = ' + fmt(q, 2) + ' kPa', S(hb + 1.3, 0), { dy: -O.fs(0.9), align: 'center', weight: 800, color: '#fff', box: C.gold, alpha: sm(t, T.qg + 5, T.qg + 5.8) * (1 - sm(t, T.eq + 0.5, T.eq + 1.5)) });
      tx('γ′ = ' + fmt(gp, 0) + ' kN/m³', S(0, yF - 0.7), { dy: 4, align: 'center', weight: 800, color: C.teali, alpha: win(t, T.qg + 9, T.fact + 1) }); }
    /* a törési mechanizmus a pillanatnyi dolgozó szélesség alatt */
    const gM = sm(t, T.fact + 3.2, T.fact + 9), aM = sm(t, T.fact + 3, T.fact + 4), SL = slipLine(eB - bp / 2, eB + bp / 2, yF, phi, 1), SP = (p) => S(p[0], p[1]);
    if (aM > 0.01) { const all = [SL.far, SL.apex].concat(SL.sp, [SL.exit]), nP = Math.max(2, Math.round(all.length * gM));
      if (gM > 0.98) { O.poly(all.concat([SL.edge]).map(SP), { fill: 'rgba(30,122,132,.16)', alpha: aM }); O.line(SP(SL.apex), SP(SL.edge), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aM * 0.8 }); O.line(SP(SL.edge), SP(SL.sp[SL.sp.length - 1]), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aM * 0.8 }); }
      O.poly(all.slice(0, nP).map(SP), { stroke: done > 0.5 ? C.green : C.ink, width: 2.2 + 1.6 * done, alpha: aM, close: false }); }
    /* a próbaszélesség és a hozzá tartozó ellenállás */
    const aT = sm(t, T.eq + 8, T.eq + 9) * (1 - sm(t, T.res + 0.4, T.res + 1.4)); O.poly(q4(eB - bp / 2, yF, eB + bp / 2, yF - 0.13), { fill: done > 0.5 ? C.green : C.st, alpha: aT + sm(t, T.res + 0.4, T.res + 1.4) });
    O.dim(S(eB - bp / 2, yF - 0.5), S(eB + bp / 2, yF - 0.5), 'B′ = ' + fmt(bp, 2) + ' m', { side: 11, color: done > 0.5 ? C.green : C.sti, alpha: aT, weight: 800, k: 1 });
    tx('R<sub>k</sub> = ' + fmt(RkOf(bp), 0) + ' kN/m', S(eB + bp / 2 + (n ? 1.4 : 0.9), yF - Math.min(1.1, SL.depth * 0.55)), { dy: 4, align: 'center', weight: 800, color: '#fff', box: done > 0.5 ? C.green : C.grey, alpha: aT });
    /* az eredmény */
    const aR = sm(t, T.res + 1.4, T.res + 2.4); O.dim(P(-B / 2, yF - 0.3, 1), P(B / 2, yF - 0.3, 1), 'B = ' + fmt(B, 2) + ' m', { side: 11, alpha: aR, weight: 800, color: C.green, k: 1.05 });
    const pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3)); tx(L.need + ': B = ' + fmt(B, 2) + ' m', pv, { align: 'center', weight: 800, color: '#fff', box: C.green, alpha: sm(t, T.res + 4.4, T.res + 5.4), k: n ? 0.95 : 1.15 });
  }

  /* ---- grafikon: felül a tervezési teher és a szükséges karakterisztikus ellenállás; alul az R_k(B′) görbe és a szükséges érték metszéspontja ---- */
  function graph(g, t) {
    const x0 = 14, x1 = g.W - 14, H = g.H, bh = Math.min(22, H * 0.065), f = (m) => g.fs(m), k1 = clamp(g.W / 400, 0.86, 1), XF = (v) => x0 + (x1 - x0) * v / 400;
    const yT1 = 0.045 * H + 10, yA = yT1 + 6, yT2 = yA + bh + f(1.45), yC = yT2 + 6, yN = yC + bh + f(2.3);
    const tl = (s, y, a, o = {}) => g.text(s, o.right ? x1 : x0, y, { k: (o.k || 0.92) * k1, weight: o.w || 700, color: o.color || C.ax, halo: false, alpha: a, align: o.right ? 'right' : 'left' });
    const bar = (y, v, fill, a) => { g.poly([[x0, y], [x1, y], [x1, y + bh], [x0, y + bh]], { fill: '#EDF0F2', alpha: a }); if (v > 0.5) g.poly([[x0, y], [XF(v), y], [XF(v), y + bh], [x0, y + bh]], { fill, alpha: a }); };
    const a1 = sm(t, T.cond + 0.6, T.cond + 1.6), a2g = sm(t, T.cond + 4.6, T.cond + 5.6);
    tl(L.g1 + ' [kN/m]', yT1, a1); bar(yA, Vd * sm(t, T.cond + 1.4, T.cond + 3), C.red, a1); tl('V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', yT1, sm(t, T.cond + 2.6, T.cond + 3.4), { right: 1, color: C.red, w: 800, k: 0.98 });
    tl(L.g4 + ' [kN/m]', yT2, a2g); bar(yC, Rk * sm(t, T.cond + 5.4, T.cond + 7.4), C.green, a2g); tl('R<sub>k</sub> = ' + fmt(Rk, 0) + ' kN/m', yT2, sm(t, T.cond + 7, T.cond + 7.8), { right: 1, color: C.green, w: 800, k: 0.98 });
    g.text('×' + fmt(GR, 1), XF((Vd + Rk) / 2), yC + bh / 2 + f(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: sm(t, T.cond + 7, T.cond + 7.8) });
    const aN = sm(t, T.fact + 0.6, T.fact + 1.6) * (1 - sm(t, T.eq + 0.2, T.eq + 1.2) * (g.narrow ? 1 : 0));
    ['N<sub>q</sub> = ' + fmt(Nq, 2), 'N<sub>γ</sub> = ' + fmt(Ng, 2), 'c = 0'].forEach((s, i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.92 * k1, weight: 800, color: i < 2 ? C.ink : C.mute, halo: false, alpha: aN * sm(t, T.fact + 2 + i * 2.4, T.fact + 2.8 + i * 2.4) }));
    /* az R_k(B′) görbe */
    const aG = sm(t, T.eq + 0.6, T.eq + 1.6), cx0 = x0 + 34, cx1 = x1 - 8, cy0 = (g.narrow ? yN - f(0.6) : yN + f(1.6)), cy1 = H - f(3.0), XM = 1.2, YM = 900, X = (v) => cx0 + (cx1 - cx0) * v / XM, Y = (v) => cy1 - (cy1 - cy0) * v / YM;
    if (aG > 0.01) { g.arrow([cx0, cy1], [cx1 + 6, cy1], { color: C.ax, width: 1.3, head: 6, alpha: aG }); g.arrow([cx0, cy1], [cx0, cy0 - 8], { color: C.ax, width: 1.3, head: 6, alpha: aG });
      for (let v = 0; v <= XM + 1e-6; v += 0.2) { g.line([X(v), cy1 - 3], [X(v), cy1 + 3], { color: C.ax, width: 1, alpha: aG }); g.text(fmt(v, 1), X(v), cy1 + f(1.15), { k: 0.8, align: 'center', color: C.ax, halo: false, alpha: aG }); }
      for (let v = 300; v <= YM; v += 300) { g.line([cx0 - 3, Y(v)], [cx0 + 3, Y(v)], { color: C.ax, width: 1, alpha: aG }); g.text(fmt(v, 0), cx0 - 6, Y(v) + f(0.3), { k: 0.8, align: 'right', color: C.ax, halo: false, alpha: aG }); }
      g.text(L.gx, cx1, cy1 + f(2.45), { k: 0.86 * k1, align: 'right', color: C.ax, halo: false, alpha: aG }); g.text('R<sub>k</sub> [kN/m]', cx0 + 8, cy0 - 2, { k: 0.86 * k1, color: C.ax, halo: false, alpha: aG });
      const pc = sm(t, T.eq + 2, T.eq + 7), pts = []; for (let i = 0; i <= 48; i++) { const v = XM * i / 48 * pc; pts.push([X(v), Y(Math.min(YM, RkOf(v)))]); if (RkOf(v) > YM) break; } g.poly(pts, { stroke: C.teal, width: 2.4, alpha: aG, close: false });
      const aL = sm(t, T.eq + 7, T.eq + 8); g.line([cx0, Y(Rk)], [cx1, Y(Rk)], { color: C.green, width: 1.6, dash: [6, 4], alpha: aL }); g.text('R<sub>k</sub> = ' + fmt(Rk, 0), cx1, Y(Rk) - 6, { k: 0.88 * k1, align: 'right', weight: 800, color: C.green, halo: false, alpha: aL });
      const aP = sm(t, T.eq + 8.6, T.eq + 9.4), bp = Bt(t) - 2 * eB, pp = [X(bp), Y(RkOf(bp))], dn = sm(t, T.eq + 18, T.eq + 19); g.line([pp[0], pp[1]], [pp[0], cy1], { color: C.sti, width: 1.2, dash: [3, 3], alpha: aP }); g.dot(pp, { r: 5, color: dn > 0.5 ? C.green : C.st, alpha: aP });
      g.text('B′ = ' + fmt(bp, 2) + ' m', pp[0] + 9, cy1 - f(0.7), { k: 0.92 * k1, weight: 800, color: dn > 0.5 ? C.green : C.sti, halo: false, alpha: aP });
      g.text('B = B′ + 2·e<sub>B</sub> = ' + fmt(B, 2) + ' m', cx0 + 16, cy0 + f(2.6), { k: 1.0 * k1, weight: 800, color: C.green, halo: false, alpha: sm(t, T.res + 1.4, T.res + 2.4) }); }
  }
  return { update, overlay, graph, vals, ts: T.ts, T };
}
