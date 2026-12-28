/* MP15 filmje: a sávalap szükséges alapozási mélysége. A teher tervezési érték (benne az önsúly), a szélesség adott; a teherbírási képletben
   a mélység az ismeretlen → elsőfokú egyenlet (a szélességi tag állandó, a mélységi tag a mélységgel arányos). A 3D alaptest a próbamélységet követi. */
import { sm, lerp, win, clamp, fmt, C, world, stripFoot, loadArrow, ovh, timeline } from './lib.js';
import { Nfac, slipLine, GR } from './teher.js';

export default function mp15(ctx) {
  const { L } = ctx, Vd = 300, B = 1.0, b = 0.3, hf = 0.5, phi = 28, g0 = 18.5, [Nq, , Ng] = Nfac(phi), Rk = Vd * GR, w = 0.5 * g0 * B * Ng, k = g0 * Nq, D = (Rk / B - w) / k, D0 = 0.8, Da = Math.max(0.8, Math.ceil(D * 10 - 1e-9) / 10), Rd = (w + k * Da) * B / GR;
  const RkOf = (d) => (w + k * d) * B, hb = B / 2;
  const T = timeline([['intro', 14], ['cond', 11], ['fact', 12], ['eq', 26], ['res', 14]], ['intro', 'cond', 'fact', 'eq', 'res']);
  /* a pillanatnyi (próba)mélység: a fagyhatárról indul, a szükséges értékig süllyed, a végén a választott mélységre áll */
  const Dt = (t) => lerp(lerp(D0, D, sm(t, T.eq + 13, T.eq + 20)), Da, sm(t, T.res + 1.4, T.res + 3.4)), SLa = slipLine(-hb, hb, -Da, phi, 1);
  const X0 = -hb - 2.7, X1 = hb + SLa.len + 0.9, YB = -Da - SLa.depth - 0.7;
  const W = world(ctx, { X0, X1, ZB: -3.2, YB, layers: [{ soil: 'sand' }] }), F = stripFoot(W, { B, h: Da, ts: hf, ww: b, wallH: Da - hf + 1.3, zf: 1 }), AV = loadArrow(W, { r: 0.9 });
  const key = (t, az, el, p) => ({ t, az, el, c: p[0], w: p[1], h: p[2] }), fr = (xl, xr, yt, yb, z = 0) => [[(xl + xr) / 2, (yt + yb) / 2, z], xr - xl, yt - yb];
  const PI = fr(-3.2, 3.4, 2.9, -Da - 1.6, -0.4), PC = fr(-2.8, 3.2, 2.0, -Da - 1.4), PM = fr(X0 + 0.4, X1 - 0.2, 0.9, YB - 0.1), PW = fr(-3.0, 4.2, 2.6, YB + 0.4, -0.3);
  const cam = W.cam([key(0, -36, 23, PI), key(T.intro + 11.5, -22, 15, PI), key(T.cond + 0.2, -22, 15, PI), key(T.cond + 3, -12, 10, PC), key(T.fact - 0.4, -9, 9, PC), key(T.fact + 3, -7, 8, PM), key(T.res - 0.4, -6, 8, PM), key(T.res + 4.6, -16, 13, PW), key(T.res + 14, -12, 12, PW)]);
  const vals = { Vd, Rk, Nq, Ng, w, k, D, Da, Rd }, yTop0 = F.yTop;

  function update(t, env) { cam(t, env); const up = Da - Dt(t); F.g.position.y = up; AV.drop(t, T.intro + 6.4, 0, yTop0 + up, 0); }

  function overlay(O, t) {
    const o = ovh(W, O), { S, tx, q4, n } = o, P = O.P, d = Dt(t), yF = -d, yTop = yTop0 + (Da - d), done = sm(t, T.eq + 20, T.eq + 21), fin = sm(t, T.res + 3.4, T.res + 4.2);
    /* az alapsík (a próbamélységgel együtt mozog) és a talaj */
    o.level(yF, n ? '' : L.as + ' ' + fmt(yF) + ' m', sm(t, T.intro + 3, T.intro + 4), { gap: [-hb, hb] });
    o.layerTag(yF - (n ? 0.5 : 0.75), L.so1, n ? '' : 'γ = ' + fmt(g0, 1) + ' kN/m³, φ = ' + phi + '°, c = 0', sm(t, T.intro + 4, T.intro + 5) * (1 - sm(t, T.cond + 0.4, T.cond + 1.4)));
    /* méretek: a szélesség adott, a mélység ismeretlen */
    const aD = win(t, T.intro + 2.4, T.intro + 13.4), xd = hb + (n ? 0.5 : 1.1), aQm = sm(t, T.intro + 2.4, T.intro + 3.4) * (1 - sm(t, T.eq + 12, T.eq + 13));
    O.dim(P(-hb, yF - 0.25, 1), P(hb, yF - 0.25, 1), 'B = ' + fmt(B, 1) + ' m', { side: 11, alpha: aD });
    O.dim(S(xd, 0), S(xd, yF), 'D = ?', { side: -7, align: 'left', alpha: aQm, weight: 800, color: C.sti, k: 1.05 });
    O.dim(S(xd, 0), S(xd, yF), 'D = ' + fmt(d, 2) + ' m', { side: -7, align: 'left', alpha: sm(t, T.eq + 13, T.eq + 14) * (1 - fin), weight: 800, color: done > 0.5 ? C.green : C.sti, k: 1.05 });
    O.dim(S(xd, 0), S(xd, yF), 'D = ' + fmt(Da, 1) + ' m', { side: -7, align: 'left', alpha: fin, weight: 800, color: C.green, k: 1.05 });
    tx('V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', P(-0.3, yTop + 1.25, 0), { align: 'right', weight: 800, color: '#9A3722', alpha: sm(t, T.intro + 7.2, T.intro + 8) * (1 - sm(t, T.cond + 5.5, T.cond + 6.5)), k: n ? 0.9 : 1 });
    /* a méretezési feltétel: mekkora ellenállás kell az alapsíkon */
    const aC = sm(t, T.cond + 5, T.cond + 6) * (1 - sm(t, T.fact + 0.3, T.fact + 1.3));
    for (let i = 0; i < 6; i++) { const x = -hb + B * (i + 0.5) / 6; O.arrow(S(x, yF - 0.55), S(x, yF - 0.05), { color: C.green, width: 2.2, head: 7, alpha: aC }); }
    tx('R<sub>k</sub> = ' + fmt(Rk, 0) + ' kN/m', S(0, yF - 0.65), { dy: O.fs(1.3), align: 'center', weight: 800, color: '#fff', box: C.green, alpha: aC });
    const aV = sm(t, T.cond + 1.4, T.cond + 2.3) * (1 - sm(t, T.fact + 0.3, T.fact + 1.3) * (1 - sm(t, T.res + 0.5, T.res + 1.5))); O.arrow(S(0, yF + 0.75), S(0, yF + 0.05), { color: C.red, width: 4, head: 11, alpha: aV });
    tx('V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', S(-hb - 0.15, yF + 0.4), { dy: 4, align: 'right', weight: 800, color: '#fff', box: C.red, alpha: aV });
    /* a törési mechanizmus a pillanatnyi alapsík alatt */
    const gM = sm(t, T.fact + 3.2, T.fact + 9), aM = sm(t, T.fact + 3, T.fact + 4), SL = slipLine(-hb, hb, yF, phi, 1), SP = (p) => S(p[0], p[1]);
    if (aM > 0.01) { const all = [SL.far, SL.apex].concat(SL.sp, [SL.exit]), nP = Math.max(2, Math.round(all.length * gM));
      if (gM > 0.98) { O.poly(all.concat([SL.edge]).map(SP), { fill: 'rgba(30,122,132,.16)', alpha: aM }); O.line(SP(SL.apex), SP(SL.edge), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aM * 0.8 }); O.line(SP(SL.edge), SP(SL.sp[SL.sp.length - 1]), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aM * 0.8 }); }
      O.poly(all.slice(0, nP).map(SP), { stroke: done > 0.5 ? C.green : C.ink, width: 2.2 + 1.6 * done, alpha: aM, close: false }); }
    /* a leterhelés a mélységgel együtt nő: q′ = γ·D */
    const aQ = sm(t, T.eq + 1.4, T.eq + 2.4) * (1 - 0.5 * sm(t, T.res + 5, T.res + 6)), xe = Math.min(X1 - 0.1, hb + Math.max(2.4, SL.len));
    if (aQ > 0.01) { O.poly(q4(hb, 0, xe, yF), { fill: 'rgba(169,120,28,.30)', stroke: C.gold, width: 1.1, alpha: aQ });
      for (let i = 0; i < 8; i++) { const x = hb + (xe - hb) * (i + 0.5) / 8; O.arrow(S(x, yF + 0.3), S(x, yF + 0.03), { color: C.goldi, width: 1.4, head: 5, alpha: aQ * sm(t, T.eq + 3, T.eq + 4) }); }
      tx('q′ = γ·D = ' + fmt(g0 * d, 1) + ' kPa', S(hb + 1.5, 0), { dy: -O.fs(0.9), align: 'center', weight: 800, color: '#fff', box: C.gold, alpha: sm(t, T.eq + 3, T.eq + 3.8) * (1 - sm(t, T.res + 5, T.res + 6)) }); }
    /* a pillanatnyi mélységhez tartozó ellenállás */
    const aT = sm(t, T.eq + 9, T.eq + 10) * (1 - sm(t, T.res + 5, T.res + 6));
    tx('R<sub>k</sub> = ' + fmt(RkOf(d), 0) + ' kN/m', S(hb + (n ? 1.3 : 0.95), yF - Math.min(0.9, SL.depth * 0.55)), { dy: 4, align: 'center', weight: 800, color: '#fff', box: done > 0.5 ? C.green : C.grey, alpha: aT });
    /* az eredmény */
    const pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3)); const a1 = win(t, T.eq + 21, T.res + 1.2), a2 = sm(t, T.res + 5.4, T.res + 6.4), big = { align: 'center', weight: 800, color: '#fff', k: n ? 0.95 : 1.15 };
    tx(L.need + ': D = ' + fmt(D, 2) + ' m', pv, { ...big, box: C.teal, alpha: a1 });
    tx(L.adp + ': D = ' + fmt(Da, 1) + ' m', pv, { ...big, box: C.green, alpha: a2 }); tx('R<sub>d</sub> = ' + fmt(Rd, 1) + ' kN/m > V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: C.green, alpha: sm(t, T.res + 9, T.res + 10), k: n ? 0.92 : 1.05 });
  }

  /* ---- grafikon: felül a tervezési teher és a szükséges karakterisztikus ellenállás; alul az R_k(D) egyenes és a szükséges érték metszéspontja ---- */
  function graph(g, t) {
    const x0 = 14, x1 = g.W - 14, H = g.H, bh = Math.min(22, H * 0.065), f = (m) => g.fs(m), k1 = clamp(g.W / 400, 0.86, 1), XF = (v) => x0 + (x1 - x0) * v / 500;
    const yT1 = 0.045 * H + 10, yA = yT1 + 6, yT2 = yA + bh + f(1.45), yC = yT2 + 6, yN = yC + bh + f(2.3);
    const tl = (s, y, a, o = {}) => g.text(s, o.right ? x1 : x0, y, { k: (o.k || 0.92) * k1, weight: o.w || 700, color: o.color || C.ax, halo: false, alpha: a, align: o.right ? 'right' : 'left' });
    const bar = (y, v, fill, a) => { g.poly([[x0, y], [x1, y], [x1, y + bh], [x0, y + bh]], { fill: '#EDF0F2', alpha: a }); if (v > 0.5) g.poly([[x0, y], [XF(v), y], [XF(v), y + bh], [x0, y + bh]], { fill, alpha: a }); };
    const a1 = sm(t, T.cond + 0.6, T.cond + 1.6), a2g = sm(t, T.cond + 4.6, T.cond + 5.6);
    tl(L.g1 + ' [kN/m]', yT1, a1); bar(yA, Vd * sm(t, T.cond + 1.4, T.cond + 3), C.red, a1); tl('V<sub>d</sub> = ' + fmt(Vd, 0) + ' kN/m', yT1, sm(t, T.cond + 2.6, T.cond + 3.4), { right: 1, color: C.red, w: 800, k: 0.98 });
    tl(L.g4 + ' [kN/m]', yT2, a2g); bar(yC, Rk * sm(t, T.cond + 5.4, T.cond + 7.4), C.green, a2g); tl('R<sub>k</sub> = ' + fmt(Rk, 0) + ' kN/m', yT2, sm(t, T.cond + 7, T.cond + 7.8), { right: 1, color: C.green, w: 800, k: 0.98 });
    g.text('×' + fmt(GR, 1), XF((Vd + Rk) / 2), yC + bh / 2 + f(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: sm(t, T.cond + 7, T.cond + 7.8) });
    const aN = sm(t, T.fact + 0.6, T.fact + 1.6) * (1 - sm(t, T.eq + 0.2, T.eq + 1.2) * (g.narrow ? 1 : 0));
    ['N<sub>q</sub> = ' + fmt(Nq, 2), 'N<sub>γ</sub> = ' + fmt(Ng, 2), 'c = 0'].forEach((s, i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.92 * k1, weight: 800, color: i < 2 ? C.ink : C.mute, halo: false, alpha: aN * sm(t, T.fact + 2 + i * 2.4, T.fact + 2.8 + i * 2.4) }));
    /* az R_k(D) egyenes: a tengelymetszet a szélességi tag, a meredekség γ·N_q·B */
    const aG = sm(t, T.eq + 0.6, T.eq + 1.6), cx0 = x0 + 34, cx1 = x1 - 8, cy0 = (g.narrow ? yN - f(0.6) : yN + f(1.6)), cy1 = H - f(3.0), XM = 1.5, YM = 600, X = (v) => cx0 + (cx1 - cx0) * v / XM, Y = (v) => cy1 - (cy1 - cy0) * v / YM;
    if (aG > 0.01) { g.arrow([cx0, cy1], [cx1 + 6, cy1], { color: C.ax, width: 1.3, head: 6, alpha: aG }); g.arrow([cx0, cy1], [cx0, cy0 - 8], { color: C.ax, width: 1.3, head: 6, alpha: aG });
      for (let v = 0; v <= XM + 1e-6; v += 0.5) { g.line([X(v), cy1 - 3], [X(v), cy1 + 3], { color: C.ax, width: 1, alpha: aG }); g.text(fmt(v, 1), X(v), cy1 + f(1.15), { k: 0.8, align: 'center', color: C.ax, halo: false, alpha: aG }); }
      for (let v = 200; v <= YM; v += 200) { g.line([cx0 - 3, Y(v)], [cx0 + 3, Y(v)], { color: C.ax, width: 1, alpha: aG }); g.text(fmt(v, 0), cx0 - 6, Y(v) + f(0.3), { k: 0.8, align: 'right', color: C.ax, halo: false, alpha: aG }); }
      g.text(L.gx, cx1, cy1 + f(2.45), { k: 0.86 * k1, align: 'right', color: C.ax, halo: false, alpha: aG }); g.text('R<sub>k</sub> [kN/m]', cx0 + 8, cy0 - 2, { k: 0.86 * k1, color: C.ax, halo: false, alpha: aG });
      /* a szélességi tag (D = 0-nál is megvan), majd a mélységgel növekvő rész */
      const aW = sm(t, T.eq + 7, T.eq + 8); g.poly([[X(0), Y(0)], [X(XM), Y(0)], [X(XM), Y(w * B)], [X(0), Y(w * B)]], { fill: 'rgba(30,122,132,.16)', alpha: aG * aW }); g.dot([X(0), Y(w * B)], { r: 4, color: C.teal, alpha: aG * aW });
      g.text(L.wt + ': ' + fmt(w * B, 0) + ' kN/m', X(0) + 8, Y(w * B) + f(1.15), { k: 0.84 * k1, weight: 700, color: C.teali, halo: false, alpha: aG * aW });
      const pc = sm(t, T.eq + 8.4, T.eq + 12), xe = XM * pc; if (pc > 0.01) g.line([X(0), Y(w * B)], [X(xe), Y(Math.min(YM, RkOf(xe)))], { color: C.teal, width: 2.4, alpha: aG });
      const aL = sm(t, T.eq + 12, T.eq + 13); g.line([cx0, Y(Rk)], [cx1, Y(Rk)], { color: C.green, width: 1.6, dash: [6, 4], alpha: aL }); g.text('R<sub>k</sub> = ' + fmt(Rk, 0), cx0 + 8, Y(Rk) - 6, { k: 0.88 * k1, weight: 800, color: C.green, halo: false, alpha: aL });
      const aP = sm(t, T.eq + 13, T.eq + 13.8), d = Dt(t), pp = [X(d), Y(RkOf(d))], dn = sm(t, T.eq + 20, T.eq + 21); g.line([pp[0], pp[1]], [pp[0], cy1], { color: C.sti, width: 1.2, dash: [3, 3], alpha: aP }); g.dot(pp, { r: 5, color: dn > 0.5 ? C.green : C.st, alpha: aP });
      g.text('D = ' + fmt(d, 2) + ' m', pp[0] + 9, cy1 - f(0.7), { k: 0.92 * k1, weight: 800, color: dn > 0.5 ? C.green : C.sti, halo: false, alpha: aP }); }
  }
  return { update, overlay, graph, vals, ts: T.ts, T };
}
