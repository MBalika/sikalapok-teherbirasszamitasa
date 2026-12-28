/* MP14 filmje: jó teherbírású kavicson álló sávalap, alatta 1,0 m-rel puha agyag. Az első ellenőrzés (mintha a kavics lefelé is folytatódna) megfelel;
   a teher 2 : 1 hajlással szétterül a puha réteg tetejéig, és az oda képzelt fiktív alap (B* = B + Δz) a puha rétegen már nem felel meg. */
import teher, { solve, slipLine } from './teher.js';
import { sm, win, clamp, fmt, C } from './lib.js';

const DZ = 1.0, CF = { strip: true, B: 1.6, b: 0.3, hf: 0.6, tf: 1.0, gb: 25, Gz: 240, Qz: 80, gfill: 19, qp: [[19, 1.0]], gp: 19, phi: 35, c: 0 };
export default (ctx) => {
  const R1 = solve(CF), hb = CF.B / 2, yF = -CF.tf, yS = yF - DZ, Bs = CF.B + DZ, hs = Bs / 2, s0 = R1.Vd / CF.B, sz = s0 * CF.B / Bs;
  /* a fiktív alap: a puha réteg paramétereivel, D* = D + Δz mélységben; a terhe a V_d */
  const R2 = solve({ strip: true, B: Bs, b: Bs, hf: 0, tf: CF.tf + DZ, gb: 0, Gz: 0, gfill: 0, qp: [[19, CF.tf + DZ]], gp: 18, phi: 16, c: 4 }), F2 = { Rd: R2.Rd, Vd: R1.Vd, ok: R2.Rd >= R1.Vd };
  const S2 = slipLine(-hs, hs, yS, 16, 1), SM = 300;
  return teher(ctx, { ...CF, GzL: 'G<sub>v,k</sub>', QzL: 'Q<sub>v,k</sub>', sd: 1, noVerdict: true, depth: DZ + S2.depth + 0.3,
    layers: [{ to: CF.tf + DZ, soil: 'gravel', tag: 'γ = 19 kN/m³, φ = 35°, c = 0' }, { soil: 'soft', tag: 'γ = 18 kN/m³, φ = 16°, c = 4 kPa' }],
    vals: () => ({ s0, sz, Bs, q2: R2.q, Nq2: R2.Nq, Nc2: R2.Nc, Ng2: R2.Ng, tw2: R2.tw, td2: R2.td, tc2: R2.tc, RkA2: R2.RkA, Rd2: R2.Rd }),
    seq: (s) => s.concat([['spr', 17], ['fic', 22], ['fin', 12]]),
    fade: (t, T, p) => (p === 'mech' || p === 'q' || p === 'fact' || p === 'res' ? 1 - sm(t, T.spr + 0.3, T.spr + 1.3) : p === 'chk' ? 1 - sm(t, T.fic + 15, T.fic + 16) : p === 'vd' ? 1 - sm(t, T.spr + 1.4, T.spr + 2.2) : 1),
    cams(K, T, P, key) { const PS = P.fr(-hb - 2.3, hb + 2.7, 0.5, yS - 1.3), PF = P.fr(-hs - 1.2, hs + S2.len + 0.5, 0.9, yS - S2.depth - 0.5);
      return K.filter((k) => k.t < T.chk + 13).concat([key(T.spr + 0.2, -14, 12, P.PW), key(T.spr + 3, -6, 8, PS), key(T.fic - 0.4, -5, 8, PS), key(T.fic + 4, -6, 8, PF), key(T.fin - 0.4, -5, 8, PF), key(T.fin + 3.4, -14, 12, P.PW), key(T.fin + 12, -10, 11, P.PW)]); },
    overlay(O, t, x) {
      const { T, o, R, L } = x, { S, tx, q4, n } = o, SP = (p) => S(p[0], p[1]), lk = n ? 0.9 : 1;
      /* az első ellenőrzés eredménye: a talp alatti rétegre megfelel */
      x.verdict(R, sm(t, T.chk + 4.4, T.chk + 5.4) * (1 - sm(t, T.spr + 0.3, T.spr + 1.3)), { msg: L.ok1 + ' ✓' });
      /* teherszétterülés 2 : 1 hajlással a puha réteg tetejéig */
      const aS = sm(t, T.spr + 1.6, T.spr + 2.4) * (1 - 0.6 * sm(t, T.fic + 4, T.fic + 5)), pS = sm(t, T.spr + 2.4, T.spr + 6), yb = yF - DZ * pS, hw = hb + DZ * pS / 2;
      if (aS > 0.01) { O.poly([S(-hb, yF), S(hb, yF), S(hw, yb), S(-hw, yb)], { fill: 'rgba(201,106,18,.20)', alpha: aS }); [[-1], [1]].forEach(([k]) => O.line(S(k * hb, yF), S(k * hw, yb), { color: '#C96A12', width: 1.8, dash: [6, 4], alpha: aS }));
        for (let i = 0; i < 5; i++) { const xx = -hb + CF.B * (i + 0.5) / 5; O.arrow(S(xx, yF - 0.04), S(xx, yF - 0.34), { color: '#C96A12', width: 1.8, head: 6, alpha: aS * (1 - sm(t, T.spr + 9, T.spr + 10)) }); }
        tx('σ<sub>z,0</sub> = ' + fmt(s0, 1) + ' kPa', S(-hb - 0.15, yF - 0.2), { dy: 4, align: 'right', weight: 800, color: '#fff', box: '#C96A12', alpha: win(t, T.spr + 2, T.spr + 9.6), k: lk });
        if (!n) tx('2 : 1', S(hb + DZ / 4 + 0.12, yF - DZ / 2), { dy: 4, weight: 800, color: '#8A4A0C', alpha: aS * sm(t, T.spr + 5.6, T.spr + 6.4), k: 0.95 }); }
      /* a fiktív alap a puha réteg tetején */
      const aF = sm(t, T.spr + 6, T.spr + 7);
      if (aF > 0.01) { O.poly(q4(-hs, yS + 0.05, hs, yS - 0.05), { fill: '#C96A12', alpha: aF }); O.dim(S(-hs, yS - 0.38), S(hs, yS - 0.38), 'B* = ' + fmt(Bs, 1) + ' m', { side: 11, color: '#8A4A0C', alpha: aF * (1 - sm(t, T.fic + 4.4, T.fic + 5.4)), weight: 800, k: 1 });
        const aZ = sm(t, T.spr + 10, T.spr + 11) * (1 - 0.6 * sm(t, T.fic + 4, T.fic + 5)); for (let i = 0; i < 7; i++) { const xx = -hs + Bs * (i + 0.5) / 7; O.arrow(S(xx, yS + 0.36), S(xx, yS + 0.07), { color: '#C96A12', width: 1.8, head: 6, alpha: aZ }); }
        tx('σ<sub>z</sub> = ' + fmt(sz, 1) + ' kPa', S(-hs - 0.15, yS + 0.2), { dy: 4, align: 'right', weight: 800, color: '#fff', box: '#C96A12', alpha: win(t, T.spr + 10, T.fic + 4.4), k: lk });
        if (!n) tx(L.fict, S(hs + 0.15, yS), { dy: -6, weight: 800, color: '#8A4A0C', alpha: aF * (1 - sm(t, T.fic + 1.4, T.fic + 2.4)), k: 0.95 }); }
      /* a fiktív alap leterhelése és törési mechanizmusa a puha rétegben */
      const aQ = sm(t, T.fic + 1.6, T.fic + 2.4), xe = Math.min(x.X1 - 0.1, hs + Math.max(2.4, S2.len));
      if (aQ > 0.01) { O.poly(q4(hs, 0, xe, yS), { fill: 'rgba(169,120,28,.26)', stroke: C.gold, width: 1.1, alpha: aQ * (1 - 0.5 * sm(t, T.fin + 0.4, T.fin + 1.4)) });
        tx('q*′ = ' + fmt(R2.q, 0) + ' kPa', S(hs + 1.3, 0), { dy: -O.fs(0.9), align: 'center', weight: 800, color: '#fff', box: C.gold, alpha: aQ * (1 - sm(t, T.fin + 0.4, T.fin + 1.4)) }); }
      const gM = sm(t, T.fic + 5.4, T.fic + 9.4), aM = sm(t, T.fic + 5, T.fic + 6), bad = sm(t, T.fic + 16, T.fic + 17);
      if (aM > 0.01) { const all = [S2.far, S2.apex].concat(S2.sp, [S2.exit]), nP = Math.max(2, Math.round(all.length * gM));
        if (gM > 0.98) { O.poly(all.concat([S2.edge]).map(SP), { fill: 'rgba(179,38,30,' + (0.08 + 0.12 * bad) + ')', alpha: aM }); O.line(SP(S2.apex), SP(S2.edge), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aM * 0.8 }); O.line(SP(S2.edge), SP(S2.sp[S2.sp.length - 1]), { color: C.ink, width: 1.1, dash: [4, 3], alpha: aM * 0.8 }); }
        O.poly(all.slice(0, nP).map(SP), { stroke: bad > 0.5 ? C.red : C.ink, width: 2.2 + 1.8 * bad, alpha: aM, close: false });
        const mid = S2.sp[Math.round(S2.sp.length * 0.55)]; tx('R*<sub>k</sub>/A* = ' + fmt(R2.RkA, 0) + ' kPa', SP([(S2.edge[0] + mid[0]) / 2 + 0.2, (yS + mid[1]) / 2 + 0.1]), { dy: 4, align: 'center', weight: 800, color: '#fff', box: C.grey, alpha: win(t, T.fic + 10, T.fin + 1), k: lk }); }
      x.verdict(F2, sm(t, T.fin + 2, T.fin + 3), { rl: 'R*<sub>d</sub>', vl: 'V*<sub>d</sub>' });
    },
    graph(g, t, x) {
      const { T, L, R, G } = x, { x0, x1, yT2, yC, yN, yT3, yB2, yV, bh, XF, tl, bar, base, f, k1 } = G, U = ' kN/m';
      /* az első ellenőrzés mérlege, majd a szétterülés adatai */
      g.text(L.ok1 + ' (' + fmt(R.util * 100, 0) + ' %)', x0, yV, { k: 1.0 * k1, weight: 800, color: C.green, halo: false, alpha: sm(t, T.chk + 4.4, T.chk + 5.4) * (1 - sm(t, T.fic + 15, T.fic + 16)) });
      const aS = sm(t, T.spr + 1.4, T.spr + 2.2) * (1 - sm(t, T.fic + 0.3, T.fic + 1.3));
      [['σ<sub>z,0</sub> = ' + fmt(s0, 1) + ' kPa', 2], ['B* = ' + fmt(Bs, 1) + ' m', 6], ['σ<sub>z</sub> = ' + fmt(sz, 1) + ' kPa', 10]].forEach(([s, t0], i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.9 * k1, weight: 800, color: '#8A4A0C', halo: false, alpha: aS * sm(t, T.spr + t0, T.spr + t0 + 0.8) }));
      /* a második ellenőrzés: a puha réteg tényezői és a fiktív alap fajlagos ellenállása (saját léptékben) */
      const a2 = sm(t, T.fic + 1.4, T.fic + 2.2); if (a2 < 0.01) return;
      ['N<sub>q</sub> = ' + fmt(R2.Nq, 2), 'N<sub>c</sub> = ' + fmt(R2.Nc, 2), 'N<sub>γ</sub> = ' + fmt(R2.Ng, 2)].forEach((s, i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.92 * k1, weight: 800, color: C.ink, halo: false, alpha: a2 * sm(t, T.fic + 5 + i * 0.6, T.fic + 5.8 + i * 0.6) }));
      const XS2 = (v) => x0 + (x1 - x0) * v / SM; tl(L.fict + ': R*<sub>k</sub>/A* [kPa]', yT3, a2); base(yB2, a2); let acc = 0;
      [[R2.tw, C.teal, 'γ′'], [R2.td, C.blue, 'q*′'], [R2.tc, C.goldf, 'c']].forEach(([v, col, nm], i) => { const pp = sm(t, T.fic + 10 + i * 1.2, T.fic + 11.4 + i * 1.2); bar(yB2, XS2(acc), XS2(acc + v * pp), col, a2);
        g.text(fmt(v, 0), XS2(acc + v / 2), yB2 + bh / 2 + f(0.34), { k: 0.86 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a2 * clamp(pp * 3 - 2) }); g.text(nm, XS2(acc + v / 2), yB2 + bh + f(1.05), { k: 0.84 * k1, align: 'center', weight: 700, color: C.ax, halo: false, alpha: a2 * clamp(pp * 3 - 1) }); acc += v; });
      tl('= ' + fmt(R2.RkA, 0) + ' kPa', yT3, a2 * sm(t, T.fic + 14, T.fic + 14.8), { right: 1, color: C.ink, w: 800, k: 0.98 });
      /* a fiktív alap tervezési ellenállása ugyanazon a tengelyen, mint a teher */
      const a3 = sm(t, T.fic + 16, T.fic + 17), pR = sm(t, T.fic + 16.4, T.fic + 19); bar(yC, XF(0), XF(R2.Rd * pR), C.red, a3); [G.yA, yC].forEach((y) => g.line([XF(R.Vd), y - 3], [XF(R.Vd), y + bh + 3], { color: C.ink, width: 1.6, dash: [4, 2], alpha: a3 }));
      tl('R*<sub>d</sub> = ' + fmt(R2.Rd, 0) + U, yT2, sm(t, T.fic + 18.4, T.fic + 19.2), { right: 1, color: C.red, w: 800, k: 0.98 });
      g.text(L.no + ' (' + fmt(R.Vd / R2.Rd * 100, 0) + ' %)', x0, yV, { k: 1.08 * k1, weight: 800, color: C.red, halo: false, alpha: sm(t, T.fin + 2, T.fin + 3) });
    } });
};
