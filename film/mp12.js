/* MP12 filmje: mekkora esetleges teher engedhető meg? Az állandó teher ismert, a tervezési ellenállás az esetleges tehertől nem függ:
   a kettő különbsége a tartalék, ebből adódik Q_max, a megengedhető érték pedig lefelé kerekítve 180 kN/m. */
import teher, { GQ } from './teher.js';
import { sm, win, fmt, C, loadArrow } from './lib.js';

const QA = 180;   // a megengedhető (lefelé kerekített) esetleges teher
export default (ctx) => {
  let AQ = null;
  return teher(ctx, { strip: true, B: 1.5, b: 0.3, hf: 0.6, tf: 1.1, gb: 25, Gz: 200, gfill: 17, qp: [[17, 0.8], [18.5, 0.3]], gp: 18.5, phi: 26, c: 8, GzL: 'G<sub>v,k</sub>', sd: 1, rdd: 1, noVerdict: true,
    VdL: '1' + fmt(1.5, 1)[1] + '35·G<sub>k</sub>', Fmax: 800,
    layers: [{ to: 0.8, soil: 'gravel', tag: 'γ = 17 kN/m³' }, { soil: 'sand', tag: 'γ = ' + fmt(18.5, 1) + ' kN/m³, φ = 26°, c = 8 kPa' }],
    vals: (R) => ({ Qmax: (R.Rd - R.Vd) / GQ, Qa: QA, Vd2: R.Vd + GQ * QA, VG: R.Vd }),
    seq: (s) => s.concat([['qmax', 17]]),
    fade: (t, T, p) => (p === 'vd' || p === 'vdl' ? 1 - sm(t, T.qmax + 10.4, T.qmax + 11) : 1),
    cams: (K, T, P, key) => K.filter((k) => k.t < T.chk + 13).concat([key(T.qmax + 17, -10, 11, P.PW)]),
    update(t, env, x) { if (!AQ) AQ = loadArrow(x.W, { r: 0.8, color: 0x2c6fb0 }); AQ.drop(t, x.T.intro + 7.4, 0, x.F.yTop + 1.5, 0); },
    overlay(O, t, x) {
      const { T, o, F, R, L, vals } = x, { tx, n } = o, yTop = F.yTop, lk = n ? 0.9 : 1, U = ' kN/m', pv = x.pv(), big = { align: 'center', weight: 800, color: '#fff', k: n ? 0.95 : 1.15 };
      /* az ismeretlen esetleges teher a fal tetején */
      tx('Q<sub>v,k</sub> = ?', O.P(0.3, yTop + 1.25, 0), { weight: 800, color: C.bluei, alpha: sm(t, T.intro + 8.2, T.intro + 9) * (1 - sm(t, T.load + 9.5, T.load + 10.5)), k: lk });
      /* a végén a tervezési teher már az esetleges teherrel együtt áll az alapsíkon */
      const aN = sm(t, T.qmax + 11, T.qmax + 11.8), { S } = o, hb = x.hb, yF = x.yF; O.arrow(S(0, yF + 0.95), S(0, yF + 0.05), { color: C.red, width: 4, head: 11, alpha: aN }); tx('V<sub>d</sub> = ' + fmt(vals.Vd2, 1) + U, S(-hb - 0.15, yF + 0.5), { dy: 4, align: 'right', weight: 800, color: '#fff', box: C.red, alpha: aN });
      /* a tartalék, a legnagyobb, majd a megengedhető teher */
      const a1 = win(t, T.chk + 4.4, T.qmax + 4.6), a2 = win(t, T.qmax + 5, T.qmax + 10.6), a3 = sm(t, T.qmax + 11, T.qmax + 12);
      tx('R<sub>d</sub> = ' + fmt(R.Rd, 1) + U + ' > ' + x.cfg.VdL + ' = ' + fmt(R.Vd, 1) + U, pv, { ...big, box: C.teal, alpha: a1 }); tx(L.resv, pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: C.teali, alpha: a1, k: n ? 1 : 1.2 });
      tx('Q<sub>max</sub> = ' + fmt(vals.Qmax, 1) + U, pv, { ...big, box: C.blue, alpha: a2 });
      tx(L.adm + ': Q<sub>v,k</sub> = ' + fmt(QA, 0) + U, pv, { ...big, box: C.green, alpha: a3 }); tx('V<sub>d</sub> = ' + fmt(vals.Vd2, 1) + U + ' < R<sub>d</sub> = ' + fmt(R.Rd, 1) + U, pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: C.green, alpha: sm(t, T.qmax + 13, T.qmax + 14), k: n ? 0.92 : 1.05 });
    },
    graph(g, t, x) {
      const { T, R, L, vals, G } = x, { x0, yA, yN, yV, bh, XF, f, k1, dec } = G, U = ' kN/m';
      /* az esetleges teher sávja: először a teljes tartalékot kitölti (Q_max), majd a lefelé kerekített értékre húzódik vissza */
      const p = sm(t, T.qmax + 2, T.qmax + 5), back = sm(t, T.qmax + 11, T.qmax + 13), xe = XF(R.Vd + (GQ * (vals.Qmax + (QA - vals.Qmax) * back)) * p);
      if (p > 0.01) { g.poly([[XF(R.Vd), yA], [xe, yA], [xe, yA + bh], [XF(R.Vd), yA + bh]], { fill: C.blue }); g.text('1' + dec + '5·Q', (XF(R.Vd) + xe) / 2, yA + bh / 2 + f(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: sm(p, 0.7, 1) }); }
      G.tl('V<sub>d</sub> = ' + fmt(vals.Vd2, 1) + U, G.yT1, sm(t, T.qmax + 11, T.qmax + 11.8), { right: 1, color: C.red, w: 800, k: 0.98 });
      g.text('Q<sub>max</sub> = ' + fmt(vals.Qmax, 1) + U, x0, yN + f(1.7), { k: 0.98 * k1, weight: 800, color: C.bluei, halo: false, alpha: sm(t, T.qmax + 5, T.qmax + 5.8) });
      g.text(L.adm + ': Q<sub>v,k</sub> = ' + fmt(QA, 0) + U, x0, yV, { k: 1.08 * k1, weight: 800, color: C.green, halo: false, alpha: sm(t, T.qmax + 11, T.qmax + 12) });
    } });
};
