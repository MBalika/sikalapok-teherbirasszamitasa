/* MP16 filmje: pilléralap vízszintes esetleges erővel – előbb a talajtörés (a sablon viszi végig, mint az MP8-nál), utána az elcsúszás:
   H_d = 1,5·Q_x,k ↔ talpsúrlódás az állandó függőleges teherből; a végén a két kihasználtság egymás mellett. */
import teher from './teher.js';
import { sm, win, clamp, fmt, C } from './lib.js';
import { EN } from './film.js';

const GRH = 1.1, QX = 80, DELTA = 32;
export default (ctx) => {
  const tg = Math.tan(DELTA * Math.PI / 180), Hd = 1.5 * QX;
  return teher(ctx, { strip: false, B: 1.6, L: 1.8, b: 0.4, hf: 1.2, tf: 1.5, gb: 25, Gz: 800, Hk: QX, Hdir: 1, HQ: true, HL: 'Q<sub>x,k</sub>', gfill: 18, qp: [[18, 0.3], [19, 1.2]], gp: 19, phi: 32, c: 0, sd: 1, ed: 4,
    layers: [{ to: 0.3, soil: 'fill', tag: '', ty: -0.1 }, { soil: 'gravel', tag: 'γ = 19 kN/m³, φ = 32°, c = 0' }],
    vals: (R) => ({ Hd, tgd: tg, RdS: R.Gk * tg / GRH, uB: R.Vd / R.Rd, uS: Hd / (R.Gk * tg / GRH) }),
    seq: (s) => s.concat([['sl', 20], ['sum', 12]]),
    fade: (t, T, p) => 1 - sm(t, T.sl + 0.3, T.sl + 1.3),
    cams(K, T, P, key) { const PS = P.fr(-0.8 - 1.9, 0.8 + 1.9, -0.3 + 1.2, -1.5 - 1.2);
      return K.filter((k) => k.t < T.chk + 13).concat([key(T.sl + 0.2, -15, 12, P.PW), key(T.sl + 3, -6, 8, PS), key(T.sum - 0.4, -5, 8, PS), key(T.sum + 3.4, -14, 12, P.PW), key(T.sum + 12, -10, 11, P.PW)]); },
    overlay(O, t, x) {
      const { T, o, R, L, yF, yT, hb, vals } = x, { S, tx, n } = o, U = ' kN', lk = n ? 0.9 : 1, B = 2 * hb;
      /* elcsúszás: a vízszintes tervezési teher, a függőleges állandó teher és a talpsúrlódás */
      const aH = sm(t, T.sl + 2, T.sl + 2.9) * (1 - 0.5 * sm(t, T.sum + 0.4, T.sum + 1.4)); O.arrow(S(-hb * 0.75, yF + 0.24), S(hb * 0.75, yF + 0.24), { color: C.red, width: 4.5, head: 12, alpha: aH });
      tx('H<sub>d</sub> = ' + fmt(Hd, 0) + U, S(0, yF + 0.24), { dy: -12, align: 'center', weight: 800, color: '#fff', box: C.red, alpha: aH, k: lk });
      const aV = win(t, T.sl + 5, T.sum + 0.4); O.arrow(S(0, yT - 0.06), S(0, yF + 0.5), { color: C.ink, width: 3.5, head: 10, alpha: aV }); tx('V′<sub>k</sub> = ' + fmt(R.Gk, 1) + U, S(0.14, yT - 0.42), { dy: 4, weight: 800, color: C.ink, alpha: aV, k: lk });
      const aF = sm(t, T.sl + 8, T.sl + 9) * (1 - 0.5 * sm(t, T.sum + 0.4, T.sum + 1.4)); for (let i = 0; i < 5; i++) { const xx = hb - B * (i + 0.15) / 5; O.arrow(S(xx, yF - 0.09), S(xx - B * 0.14, yF - 0.09), { color: C.green, width: 2.4, head: 7, alpha: aF }); }
      tx('R<sub>d</sub> = ' + fmt(vals.RdS, 1) + U, S(0, yF - 0.2), { dy: O.fs(1.9), align: 'center', weight: 800, color: '#fff', box: C.green, alpha: sm(t, T.sl + 11, T.sl + 11.8) * (1 - sm(t, T.sum + 0.4, T.sum + 1.4)), k: lk });
      /* a két ellenőrzés mérlege */
      const aE = sm(t, T.sum + 2, T.sum + 3), pv = x.pv(), pc = (v) => fmt(v * 100, 0) + ' %';
      tx(L.bf + ': ' + pc(vals.uB) + ' · ' + L.sl + ': ' + pc(vals.uS), pv, { align: 'center', weight: 800, color: '#fff', box: C.green, alpha: aE, k: n ? 0.95 : 1.12 }); tx(L.ok + ' ✓', pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: C.green, alpha: aE, k: n ? 1 : 1.2 });
    },
    graph(g, t, x) {
      const { T, L, vals, G } = x, { x0, x1, yT1, yA, yT2, yC, yN, yT3, yB2, yV, bh, tl, bar, base, f, k1, dec } = G, U = ' kN', a = sm(t, T.sl + 1.2, T.sl + 2.2); if (a < 0.01) return;
      const FM = 600, XH = (v) => x0 + (x1 - x0) * v / FM, pH = sm(t, T.sl + 2, T.sl + 4), pR = sm(t, T.sl + 11, T.sl + 13.5);
      /* a vízszintes tervezési teher és alatta, ugyanazon a tengelyen, az elcsúszási ellenállás */
      tl(L.h1 + ' [kN]', yT1, a); base(yA, a); bar(yA, XH(0), XH(Hd * pH), C.blue, a); g.text('1' + dec + '5·Q<sub>x,k</sub>', XH(Hd) + 8, yA + bh / 2 + f(0.34), { k: 0.84 * k1, weight: 800, color: C.bluei, halo: false, alpha: a * clamp(pH * 3 - 2) });
      tl('H<sub>d</sub> = ' + fmt(Hd, 0) + U, yT1, a * sm(t, T.sl + 3.4, T.sl + 4.2), { right: 1, color: C.red, w: 800, k: 0.98 });
      tl(L.h2 + ' [kN]', yT2, a); base(yC, a); bar(yC, XH(0), XH(vals.RdS * pR), C.green, a); for (let v = 0; v <= FM + 1e-6; v += 100) g.text(fmt(v, 0), XH(v), yC + bh + f(0.95), { k: 0.78, align: v === 0 ? 'left' : v > FM - 1 ? 'right' : 'center', color: C.mute, halo: false, alpha: a });
      [yA, yC].forEach((y) => g.line([XH(Hd), y - 3], [XH(Hd), y + bh + 3], { color: C.ink, width: 1.6, dash: [4, 2], alpha: a * sm(t, T.sl + 3.4, T.sl + 4.2) }));
      tl('R<sub>d</sub> = ' + fmt(vals.RdS, 1) + U, yT2, a * sm(t, T.sl + 12.6, T.sl + 13.4), { right: 1, color: C.green, w: 800, k: 0.98 });
      ['δ<sub>k</sub> = φ = ' + DELTA + '°', (EN ? 'tan' : 'tg') + ' δ<sub>k</sub> = ' + fmt(tg, 4), 'γ<sub>R;h</sub> = ' + fmt(GRH, 1)].forEach((s, i) => g.text(s, x0 + (x1 - x0) * i / 3, yN, { k: 0.9 * k1, weight: 800, color: C.ink, halo: false, alpha: a * sm(t, T.sl + 7 + i * 0.6, T.sl + 7.8 + i * 0.6) }));
      /* a két kihasználtság egymás alatt */
      const aU = sm(t, T.sum + 0.6, T.sum + 1.6), h2 = bh * 0.8, XU = (v) => x0 + (x1 - x0) * Math.min(1, v); tl(L.ut + ' [%]', yT3, aU);
      [[vals.uB, L.bf, C.teal, 1.4], [vals.uS, L.sl, C.green, 3.2]].forEach(([u, nm, col, t0], i) => { const y = yB2 + i * (h2 + 4), pp = sm(t, T.sum + t0, T.sum + t0 + 1.6); g.poly([[x0, y], [x1, y], [x1, y + h2], [x0, y + h2]], { fill: '#EDF0F2', alpha: aU });
        if (pp > 0.01) g.poly([[x0, y], [XU(u * pp), y], [XU(u * pp), y + h2], [x0, y + h2]], { fill: col, alpha: aU }); g.text(nm + ': ' + fmt(u * 100, 0) + ' %', XU(u) + 8, y + h2 / 2 + f(0.32), { k: 0.84 * k1, weight: 800, color: C.ink, halo: false, alpha: aU * clamp(pp * 3 - 2) }); });
      g.text(L.ok + ' ✓', x0, yV, { k: 1.08 * k1, weight: 800, color: C.green, halo: false, alpha: sm(t, T.sum + 5, T.sum + 6) });
    } });
};
