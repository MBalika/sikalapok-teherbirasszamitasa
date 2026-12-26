/* MP1 filmje: drénezett sávalap ellenőrzése; B = 1,1 m-rel nem felel meg, B = 1,3 m-re szélesítve megfelel. */
import teher from './teher.js';
import { sm, fmt, C } from './lib.js';
export default (ctx) => teher(ctx, { strip: true, B: 1.1, b: 0.3, hf: 0.6, tf: 1.1, gb: 25, Gz: 220, Qz: 70, gfill: 17, qp: [[17, 0.8], [18, 0.3]], gp: 18, phi: 24, c: 12, GzL: 'G<sub>v,k</sub>', QzL: 'Q<sub>v,k</sub>',
  layers: [{ to: 0.8, soil: 'gravel', tag: 'γ = 17 kN/m³' }, { soil: 'sand', tag: 'γ = 18 kN/m³, φ = 24°, c = 12 kPa' }],
  alt: { cfg: { B: 1.3 }, seg: 'wid', t0: 2, t1: 4.5, tv: 9, tag: 'B = ' + fmt(1.3, 1) + ' m' },
  seq: (s) => s.concat([['wid', 15]]),
  cams: (K, T, P, key) => K.filter((k) => k.t < T.chk + 3).concat([key(T.chk + 3.6, -12, 10, P.PC), key(T.wid + 15, -8, 9, P.PC)]),
  overlay(O, t, x) { const { T, o, yF, yT, hb } = x, a = sm(t, T.wid + 1.5, T.wid + 2.5), d = 0.1 * sm(t, T.wid + 2, T.wid + 4.5); if (a < 0.01) return;
    [[-hb - d, -hb], [hb, hb + d]].forEach(([x1, x2]) => O.poly(o.q4(x1, yT, x2, yF), { fill: 'rgba(63,125,58,.55)', stroke: C.green, width: 1.5, alpha: a }));
    O.dim(o.S(-hb - 0.1, yF - 0.3), o.S(hb + 0.1, yF - 0.3), 'B = ' + fmt(1.3, 1) + ' m', { side: 11, color: C.green, alpha: sm(t, T.wid + 4.5, T.wid + 5.5), weight: 800, k: 1 }); } });
