/* MP13 filmje: sávalap agyagon – a drénezetlen (rövid távú) és a drénezett (hosszú távú) ellenállás közül a kisebb a mértékadó.
   A sablon a drénezetlen esetet viszi végig; a „dr” szakasz mellé teszi a drénezett mechanizmust és ellenállást, a „wid” szakasz B = 1,4 m-re szélesít. */
import teher, { solve, slipLine } from './teher.js';
import { sm, lerp, clamp, fmt, C } from './lib.js';

const BASE = { strip: true, B: 1.3, b: 0.3, hf: 0.6, tf: 1.1, gb: 25, Gz: 200, Qz: 70, gfill: 17, qp: [[17, 0.8], [18.5, 0.3]] }, DRN = { phi: 24, c: 15, gp: 18.5 };
export default (ctx) => {
  const D1 = solve({ ...BASE, ...DRN }), D2 = solve({ ...BASE, ...DRN, B: 1.4 }), hb = BASE.B / 2, yF = -BASE.tf, SD = slipLine(-hb, hb, yF, DRN.phi, 1);
  return teher(ctx, { ...BASE, cu: 80, GzL: 'G<sub>v,k</sub>', QzL: 'Q<sub>v,k</sub>', sd: 1, Fmax: 600, Smax: 600, reach: SD.len, depth: SD.depth,
    layers: [{ to: 0.8, soil: 'gravel', tag: 'γ = 17 kN/m³' }, { soil: 'clay', tag: 'c<sub>u</sub> = 80 kPa; φ′ = 24°, c′ = 15 kPa' }],
    alt: { cfg: { B: 1.4 }, seg: 'wid', t0: 2, t1: 4.5, tv: 9, tag: 'B = ' + fmt(1.4, 1) + ' m' },
    vals: () => ({ RdD: D1.Rd, RkAD: D1.RkA, twD: D1.tw, tdD: D1.td, tcD: D1.tc, NqD: D1.Nq, NcD: D1.Nc, NgD: D1.Ng, RdD2: D2.Rd, RkAD2: D2.RkA }),
    seq: (s) => s.concat([['dr', 20], ['wid', 15]]),
    fade: (t, T, p) => (p === 'fact' || p === 'res' ? 1 - sm(t, T.dr + 0.3, T.dr + 1.3) : 1),
    cams(K, T, P, key) { const PU = P.fr(-hb - 1.9, hb + 2.5, 0.9, yF - 1.7);   // a drénezetlen csúszólap kicsi: közelebbről nézzük, a drénezettnél tágul a kép
      return K.filter((k) => k.t < T.fact + 2).concat([key(T.fact + 3, -7, 8, PU), key(T.chk - 0.4, -5, 8, PU), key(T.chk + 3.6, -14, 12, P.PC), key(T.dr + 0.2, -12, 11, P.PC), key(T.dr + 3, -7, 8, P.PM), key(T.wid - 0.2, -6, 8, P.PM), key(T.wid + 3.6, -12, 10, P.PC), key(T.wid + 15, -8, 9, P.PC)]); },
    overlay(O, t, x) {
      const { T, o, R, L, yT } = x, { S, tx, n } = o, SP = (p) => S(p[0], p[1]), U = ' kN/m', lk = n ? 0.9 : 1;
      /* a drénezett mechanizmus a drénezetlen mellett: mélyebbre és messzebbre nyúlik */
      const gM = sm(t, T.dr + 2.4, T.dr + 6), aM = sm(t, T.dr + 2, T.dr + 3) * (1 - sm(t, T.wid + 0.3, T.wid + 1.3));
      if (aM > 0.01) { const all = [SD.far, SD.apex].concat(SD.sp, [SD.exit]), nP = Math.max(2, Math.round(all.length * gM));
        if (gM > 0.98) O.poly(all.concat([SD.edge]).map(SP), { fill: 'rgba(30,122,132,.13)', alpha: aM });
        O.poly(all.slice(0, nP).map(SP), { stroke: C.teal, width: 2.4, dash: [7, 4], alpha: aM, close: false });
        const mid = SD.sp[Math.round(SD.sp.length * 0.62)];
        tx(L.drn + ': R<sub>d</sub> = ' + fmt(D1.Rd, 0) + U, SP([mid[0], mid[1] + 0.34]), { dy: 4, align: 'center', weight: 800, color: '#fff', box: C.teal, alpha: aM * sm(t, T.dr + 11, T.dr + 11.8), k: lk });
        tx(L.und + ': R<sub>d</sub> = ' + fmt(R.Rd, 0) + U, S(hb + 0.25, yF - 0.36), { dy: 4, weight: 800, color: '#fff', box: C.red, alpha: aM * sm(t, T.dr + 13, T.dr + 13.8), k: lk }); }
      /* szélesítés: a két oldali toldás és az új szélesség */
      const a = sm(t, T.wid + 1.5, T.wid + 2.5), d = 0.05 * sm(t, T.wid + 2, T.wid + 4.5); if (a < 0.01) return;
      [[-hb - d, -hb], [hb, hb + d]].forEach(([x1, x2]) => O.poly(o.q4(x1, yT, x2, yF), { fill: 'rgba(63,125,58,.55)', stroke: C.green, width: 1.5, alpha: a }));
      O.dim(S(-hb - 0.05, yF - 0.3), S(hb + 0.05, yF - 0.3), 'B = ' + fmt(1.4, 1) + ' m', { side: 11, color: C.green, alpha: sm(t, T.wid + 4.5, T.wid + 5.5), weight: 800, k: 1 });
    },
    graph(g, t, x) {
      const { T, L, G } = x, { x0, x1, yC, yN, yT3, yB2, yV, bh, XF, XS, tl, bar, base, f, k1, p } = G, U = ' kN/m', a = sm(t, T.dr + 1, T.dr + 2); if (a < 0.01) return;
      /* a drénezett eset tényezői és tagjai a drénezetlen helyén */
      ['N<sub>q</sub> = ' + fmt(D1.Nq, 2), 'N<sub>c</sub> = ' + fmt(D1.Nc, 2), 'N<sub>γ</sub> = ' + fmt(D1.Ng, 2)].forEach((s, i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.92 * k1, weight: 800, color: C.teali, halo: false, alpha: a * sm(t, T.dr + 2 + i * 0.6, T.dr + 2.8 + i * 0.6) }));
      tl(L.drn + ': R<sub>k</sub>/A′ [kPa]', yT3, a, { color: C.teali }); base(yB2, a); let acc = 0;
      [[lerp(D1.tw, D2.tw, p), C.teal, 'γ′'], [D1.td, C.blue, 'q′'], [D1.tc, C.goldf, 'c′']].forEach(([v, col, nm], i) => { const pp = sm(t, T.dr + 6 + i * 1.2, T.dr + 7.4 + i * 1.2); bar(yB2, XS(acc), XS(acc + v * pp), col, a);
        g.text(fmt(v, 0), XS(acc + v / 2), yB2 + bh / 2 + f(0.34), { k: 0.86 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a * clamp(pp * 3 - 2) }); g.text(nm, XS(acc + v / 2), yB2 + bh + f(1.05), { k: 0.84 * k1, align: 'center', weight: 700, color: C.ax, halo: false, alpha: a * clamp(pp * 3 - 1) }); acc += v; });
      tl('= ' + fmt(lerp(D1.RkA, D2.RkA, p), 0) + ' kPa', yT3, a * sm(t, T.dr + 10, T.dr + 10.8), { right: 1, color: C.ink, w: 800, k: 0.98 });
      /* a drénezett tervezési ellenállás jele a közös tengelyen */
      const aF = sm(t, T.dr + 11, T.dr + 12), rd = lerp(D1.Rd, D2.Rd, p), xf = XF(rd); g.line([xf, yC - 3], [xf, yC + bh + 3], { color: C.teal, width: 2.4, alpha: aF });
      g.text(L.drn + ': R<sub>d</sub> = ' + fmt(rd, 0) + U, x0, yV + f(1.55), { k: 0.92 * k1, weight: 800, color: C.teali, halo: false, alpha: aF });
    } });
};
