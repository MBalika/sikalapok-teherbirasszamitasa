/* Jelenetsablon: pilléralap ellenőrzése vízszintes elcsúszásra (GEO, drénezett eset): aktív földnyomás + vízszintes teher ↔ talpsúrlódás + földellenállás.
   A számítás az oldal levezetését követi: a földnyomási szorzók három tizedesre kerekítve, a tervezési teher a kiírt (kerekített) E_a,k-val; γ_G = 1,35, γ_Q = 1,5, γ_R;h = 1,1.
   cfg: { B, L, b, hf, tf, Gz, Qz (csak látszik, az elcsúszásnál elhanyagoljuk), Qx, layers: [{ to, soil, tag }, { soil, tag }], water, sv: z → σ′_v, seg: [{ z1, z2, Ka, Kr }] (az alaptest magasságában),
          kaL: […] és krL: […] (a szorzók jele), rs (a földellenállás eredőjének jele), ead, hdd, sd (tizedesek), delta (fok), dL (a δ_k felirata), showS (a feszültségek kiírása a képen) } */
import { sm, lerp, win, clamp, fmt, C, world, padFoot, loadArrow, ovh, timeline, niceMax } from './lib.js';
import { EN } from './film.js';

export const GG = 1.35, GQ = 1.5, GRH = 1.1;
export function solveS(c) {
  const k3 = (v) => Math.round(v * 1000) / 1000, seg = c.seg.map((s) => ({ ...s, Ka: k3(s.Ka), Kr: k3(s.Kr), s1: c.sv(s.z1), s2: c.sv(s.z2) })), E = (k) => seg.reduce((a, s) => a + s[k] * (s.s1 + s.s2) / 2 * (s.z2 - s.z1), 0) * c.L;
  const EaX = E('Ka'), p10 = 10 ** (c.ead == null ? 2 : c.ead), Ea = Math.round(EaX * p10) / p10, Er = E('Kr'), Hd = GG * Ea + GQ * c.Qx, tgd = Math.tan(c.delta * Math.PI / 180), Rd = c.Gz * tgd / GRH, Rpd = Er / GRH, sum = Rd + Rpd;
  const zc = (k) => { let m = 0, a = 0; seg.forEach((s) => { const p1 = s[k] * s.s1, p2 = s[k] * s.s2, h = s.z2 - s.z1, ar = (p1 + p2) / 2 * h, z = s.z1 + h * (p1 + 2 * p2) / (3 * (p1 + p2) || 1); a += ar; m += ar * z; }); return m / a; };
  return { seg, EaX, Ea, Er, Hd, tgd, Rd, Rpd, sum, ok: sum >= Hd, util: Hd / sum, zA: zc('Ka'), zR: zc('Kr'), maxA: Math.max(...seg.map((s) => s.Ka * s.s2)), maxR: Math.max(...seg.map((s) => s.Kr * s.s2)) };
}

export default function csusz(ctx, cfg) {
  const { L } = ctx, R = solveS(cfg), { B, b, hf, tf } = cfg, LL = cfg.L, hb = B / 2, yF = -tf, yT = yF + hf, sd = cfg.sd == null ? 1 : cfg.sd, hdd = cfg.hdd == null ? 1 : cfg.hdd, ead = cfg.ead == null ? 2 : cfg.ead, U = ' kN';
  const T = timeline([['intro', 14], ['hd', 19], ['fric', 15], ['pas', 17], ['chk', 13]], ['intro', 'hd', 'fric', 'pas', 'chk']);
  const sA = 0.5 / R.maxA, sR = Math.min(sA, 1.5 / R.maxR), wR = R.maxR * sR, X0 = -hb - 3.2, X1 = hb + Math.max(3.2, wR + 1.9), YB = yF - 1.6, ZB = -(LL / 2 + 1.8);
  const lay = cfg.layers.map((l, i) => (i < cfg.layers.length - 1 ? { y: -l.to, soil: l.soil } : { soil: l.soil }));
  const W = world(ctx, { X0, X1, ZB, YB, layers: lay }), F = padFoot(W, { B, L: LL, h: tf, ts: hf, cw: b, colH: tf - hf + 1.0 }), AG = loadArrow(W, { r: 0.9 }), AQ = cfg.Qz ? loadArrow(W, { r: 0.8, color: 0x2c6fb0 }) : null;
  const key = (t, az, el, p) => ({ t, az, el, c: p[0], w: p[1], h: p[2] }), fr = (xl, xr, yt, yb, z = 0) => [[(xl + xr) / 2, (yt + yb) / 2, z], xr - xl, yt - yb];
  const PI = fr(-hb - 2.9, hb + 2.9, 2.9, yF - 1.5, -0.4), PA = fr(-hb - 2.7, hb + 1.5, yT + 1.5, yF - 1.0), PB = fr(-hb - 1.8, hb + 1.8, yT + 1.1, yF - 1.2), PR = fr(-hb - 1.3, hb + Math.max(2.6, wR + 1.6), yT + 1.5, yF - 1.0), PW = fr(-hb - 2.7, hb + Math.max(2.7, wR + 1.5), Math.min(2.6, yT + 3.2), yF - 1.3, -0.3);
  const cam = W.cam([key(0, -36, 23, PI), key(T.intro + 11.5, -22, 15, PI), key(T.hd + 0.2, -22, 15, PI), key(T.hd + 3, -9, 9, PA), key(T.fric - 0.4, -8, 9, PA), key(T.fric + 3, -5, 8, PB), key(T.pas - 0.4, -5, 8, PB), key(T.pas + 3, -8, 9, PR), key(T.chk - 0.4, -8, 9, PR), key(T.chk + 3.6, -14, 12, PW), key(T.chk + 13, -10, 11, PW)]);
  const vals = { Ea: R.Ea, EaX: R.EaX, Er: R.Er, Hd: R.Hd, tgd: R.tgd, Rd: R.Rd, Rpd: R.Rpd, sum: R.sum }; R.seg.forEach((s, i) => { vals['Ka' + (i + 1)] = s.Ka; vals['Kr' + (i + 1)] = s.Kr; });
  vals.sa1 = R.seg[0].Ka * R.seg[0].s1; vals.sa2 = R.seg[R.seg.length - 1].Ka * R.seg[R.seg.length - 1].s2; vals.sr1 = R.seg[0].Kr * R.seg[0].s1; vals.sr2 = R.seg[R.seg.length - 1].Kr * R.seg[R.seg.length - 1].s2;
  const yTop = F.yTop, xq = cfg.Qz ? 0 : 0, zf = LL / 2, nd1 = (v) => (Math.abs(v - Math.round(v)) < 1e-6 ? 0 : 1);
  /* a földnyomási ábra sarokpontjai a metszeten: side = −1 a hátoldal (aktív), +1 a homlokoldal (ellenállás) */
  const diag = (k, side, sc) => { const p = [[side * hb, -R.seg[0].z1]]; R.seg.forEach((s) => { p.push([side * (hb + s[k] * s.s1 * sc), -s.z1], [side * (hb + s[k] * s.s2 * sc), -s.z2]); }); p.push([side * hb, -R.seg[R.seg.length - 1].z2]); return p; };
  const DA = diag('Ka', -1, sA), DR = diag('Kr', 1, sR), at = (k, z) => { const s = R.seg.find((q) => z <= q.z2 + 1e-9) || R.seg[R.seg.length - 1]; return s[k] * lerp(s.s1, s.s2, clamp((z - s.z1) / (s.z2 - s.z1))); };

  function update(t, env) { cam(t, env); AG.drop(t, T.intro + 6.4, 0, yTop, 0); if (AQ) { AQ.drop(t, T.intro + 7.4, 0, yTop + 1.5, 0); AQ.am.opacity *= 1 - 0.8 * sm(t, T.fric + 2, T.fric + 3); } }

  function overlay(O, t) {
    const o = ovh(W, O), { S, tx, q4, n } = o, P = O.P, lk = n ? 0.9 : 1, SP = (p) => S(p[0], p[1]);
    /* szintek, rétegek, talajvíz */
    o.level(yF, n ? '' : L.as + ' ' + fmt(yF) + ' m', sm(t, T.intro + 3, T.intro + 4) * (1 - sm(t, T.hd + 0.4, T.hd + 1.4)), { gap: [-hb, hb] });
    const aLy = sm(t, T.intro + 4, T.intro + 5) * (1 - sm(t, T.hd + 0.4, T.hd + 1.4)); cfg.layers.forEach((l, i) => { const y = i ? Math.min(-cfg.layers[i - 1].to, yF) - (n ? 0.27 : 0.5) : cfg.water < 0.95 ? -0.2 : -0.42; o.layerTag(y, L['so' + (i + 1)] || '', n ? '' : l.tag || '', aLy); });
    const yW = -cfg.water, aW = sm(t, T.intro + 5, T.intro + 6); O.poly([S(X0, yW), S(X1, yW), S(X1, YB), S(X0, YB)], { fill: 'rgba(44,111,176,.12)', alpha: aW }); O.line(S(X0, yW), S(-hb, yW), { color: C.blue, width: 1.6, alpha: aW }); O.line(S(hb, yW), S(X1, yW), { color: C.blue, width: 1.6, alpha: aW });
    const xw = -hb - 2.0, pw = S(xw, yW); O.poly([[pw[0] - 7, pw[1] - 12], [pw[0] + 7, pw[1] - 12], [pw[0], pw[1] - 1]], { fill: C.blue, alpha: aW }); tx(L.tv, S(xw - 0.2, yW), { dy: -6, align: 'right', k: 0.86, weight: 700, color: C.bluei, alpha: aW * win(t, T.intro + 5, T.hd + 0.6) * (n ? 0 : 1) });
    /* méretek és terhek */
    const aD = win(t, T.intro + 2.4, T.intro + 13.4); O.dim(P(-hb, yF - 0.25, zf), P(hb, yF - 0.25, zf), 'B = ' + fmt(B, 2).replace(/0$/, '') + ' m', { side: 11, alpha: aD }); O.dim(P(hb + 0.22, yF, -zf), P(hb + 0.22, yF, zf), 'L = ' + fmt(LL, 2).replace(/0$/, '') + ' m', { side: -9, align: 'left', alpha: aD });
    O.dim(S(hb + (n ? 0.5 : 1.3), yT), S(hb + (n ? 0.5 : 1.3), yF), 'h = ' + fmt(hf, 2).replace(/0$/, '') + ' m', { side: -7, align: 'left', alpha: aD });
    const aLd = (t0) => sm(t, t0, t0 + 0.8) * (1 - sm(t, T.hd + 0.4, T.hd + 1.4));
    tx('G<sub>z,k</sub> = ' + fmt(cfg.Gz, 0) + U, P(-0.3, yTop + 1.25, 0), { align: 'right', weight: 800, color: '#9A3722', alpha: aLd(T.intro + 7.2), k: lk }); if (cfg.Qz) tx('Q<sub>z,k</sub> = ' + fmt(cfg.Qz, 0) + U, P(0.32, yTop + 2.6, 0), { weight: 800, color: C.bluei, alpha: aLd(T.intro + 8.2), k: lk });
    const yH = yT + 0.07, aH = sm(t, T.intro + 8.6, T.intro + 9.6) * (1 - 0.6 * sm(t, T.fric + 0.3, T.fric + 1.3) * (1 - sm(t, T.chk + 0.5, T.chk + 1.5))); O.arrow(S(-b / 2 - 1.1, yH), S(-b / 2 - 0.04, yH), { color: C.blue, width: 4, head: 11, alpha: aH });
    tx('Q<sub>x,k</sub> = ' + fmt(cfg.Qx, 0) + U, S(-b / 2 - (n ? 0.8 : 0.65), yH), { dy: -10, align: 'center', weight: 800, color: C.bluei, alpha: aH * (1 - sm(t, T.fric + 0.3, T.fric + 1.3)), k: lk });
    /* aktív földnyomás az alaptest hátoldalán */
    const aA = sm(t, T.hd + 1.5, T.hd + 2.5) * (1 - 0.45 * sm(t, T.fric + 0.3, T.fric + 1.3)); O.poly(DA.map(SP), { fill: 'rgba(200,80,46,.30)', stroke: C.st, width: 1.6, alpha: aA });
    for (let i = 0; i < 5; i++) { const z = lerp(R.seg[0].z1, R.seg[R.seg.length - 1].z2, (i + 0.5) / 5), w = at('Ka', z) * sA; if (w > 0.06) O.arrow(S(-hb - w, -z), S(-hb - 0.02, -z), { color: C.st, width: 1.6, head: 6, alpha: aA * sm(t, T.hd + 2.4, T.hd + 3.2) }); }
    if (cfg.showS && !n) { const a = win(t, T.hd + 4, T.fric + 0.4); tx(fmt(vals.sa1, 2), S(-hb - vals.sa1 * sA - 0.08, yT), { dy: 14, align: 'right', k: 0.86, weight: 700, color: C.sti, alpha: a }); tx(fmt(vals.sa2, 2) + ' kPa', S(-hb - vals.sa2 * sA - 0.08, yF), { dy: 12, align: 'right', k: 0.86, weight: 700, color: C.sti, alpha: a }); }
    tx('E<sub>a,k</sub> = ' + fmt(R.Ea, ead) + U, S(-hb - R.maxA * sA - 0.15, -R.zA), { dy: 4, align: 'right', weight: 800, color: C.sti, alpha: sm(t, T.hd + 6, T.hd + 6.8) * (1 - sm(t, T.fric + 0.3, T.fric + 1.3) * (1 - (n ? 0 : sm(t, T.chk + 0.5, T.chk + 1.5)))), k: lk });
    /* a vízszintes tervezési teher az alapsíkon */
    const back = n ? 0 : sm(t, T.chk + 0.5, T.chk + 1.5), aHd = sm(t, T.hd + 13, T.hd + 13.9) * (1 - sm(t, T.fric + 0.3, T.fric + 1.3) * (1 - back)); O.arrow(S(-hb * 0.75, yF + 0.22), S(hb * 0.75, yF + 0.22), { color: C.red, width: 4.5, head: 12, alpha: aHd });
    tx('H<sub>d</sub> = ' + fmt(R.Hd, hdd) + U, S(0, yF + 0.22), { dy: -12, align: 'center', weight: 800, color: '#fff', box: C.red, alpha: aHd, k: lk });
    /* talpsúrlódás */
    const aV = win(t, T.fric + 1.5, T.pas + 0.4); O.arrow(S(0, yT - 0.06), S(0, yF + 0.08), { color: C.ink, width: 3.5, head: 10, alpha: aV }); tx('V′<sub>k</sub> = ' + fmt(cfg.Gz, 0) + U, S(0.12, (yT + yF) / 2), { dy: 4, weight: 800, color: C.ink, alpha: aV, k: lk });
    const aF = sm(t, T.fric + 5, T.fric + 6) * (1 - 0.4 * sm(t, T.pas + 0.3, T.pas + 1.3)); for (let i = 0; i < 5; i++) { const x = hb - B * (i + 0.15) / 5; O.arrow(S(x, yF - 0.09), S(x - B * 0.14, yF - 0.09), { color: C.green, width: 2.4, head: 7, alpha: aF }); }
    tx('R<sub>d</sub> = ' + fmt(R.Rd, sd) + U, S(0, yF - 0.2), { dy: O.fs(1.9), align: 'center', weight: 800, color: '#fff', box: C.green, alpha: sm(t, T.fric + 8, T.fric + 8.8), k: lk });
    /* földellenállás az alaptest homlokoldalán */
    const aR = sm(t, T.pas + 2.5, T.pas + 3.5); O.poly(DR.map(SP), { fill: 'rgba(30,122,132,.28)', stroke: C.teal, width: 1.6, alpha: aR });
    for (let i = 0; i < 5; i++) { const z = lerp(R.seg[0].z1, R.seg[R.seg.length - 1].z2, (i + 0.5) / 5), w = at('Kr', z) * sR; if (w > 0.06) O.arrow(S(hb + w, -z), S(hb + 0.02, -z), { color: C.teal, width: 1.6, head: 6, alpha: aR * sm(t, T.pas + 3.4, T.pas + 4.2) }); }
    if (cfg.showS && !n) { const a = win(t, T.pas + 5, T.chk + 0.4); tx(fmt(vals.sr1, 2), S(hb + vals.sr1 * sR + 0.08, yT), { dy: -4, k: 0.86, weight: 700, color: C.teali, alpha: a }); tx(fmt(vals.sr2, 2) + ' kPa', S(hb + vals.sr2 * sR + 0.08, yF), { dy: 12, k: 0.86, weight: 700, color: C.teali, alpha: a, align: 'right' }); }
    const xl = hb + wR + 0.15, a8 = sm(t, T.pas + 8, T.pas + 8.8), a11 = sm(t, T.pas + 11, T.pas + 11.8);
    tx(cfg.rs + ' = ' + fmt(R.Er, 1) + U, S(xl, -R.zR), { dy: -O.fs(0.5), weight: 800, color: C.teali, alpha: a8 * (1 - sm(t, T.chk + 0.3, T.chk + 1.3)), k: lk }); tx('R<sub>p;d</sub> = ' + fmt(R.Rpd, sd) + U, S(xl, -R.zR), { dy: O.fs(1.5), weight: 800, color: '#fff', box: C.teal, alpha: a11, k: lk });
    /* megfelelőség */
    const aC = sm(t, T.chk + 4.4, T.chk + 5.4), pv = P(0, yTop + 0.9, 0); pv[1] = Math.max(pv[1], O.fs(2.3));
    tx((n ? '' : 'R<sub>d</sub> + R<sub>p;d</sub> = ') + fmt(R.sum, sd) + U + (R.ok ? ' > ' : ' < ') + 'H<sub>d</sub> = ' + fmt(R.Hd, hdd) + U, pv, { align: 'center', weight: 800, color: '#fff', box: R.ok ? C.green : C.red, alpha: aC, k: n ? 0.95 : 1.12 });
    tx(R.ok ? L.ok + ' ✓' : L.no, pv, { dy: O.fs(n ? 2.0 : 2.3), align: 'center', weight: 800, color: R.ok ? C.green : C.red, alpha: aC, k: n ? 1 : 1.2 });
  }

  /* ---- grafikon: felül a vízszintes tervezési teher és alatta, ugyanazon a tengelyen, az ellenállás; középen a szorzók; széles nézetben a két földnyomási ábra ---- */
  const Fmax = niceMax(Math.max(R.Hd, R.sum) * 1.06, [200, 300, 400, 500, 600, 800, 1000]);
  function graph(g, t) {
    const x0 = 14, x1 = g.W - 14, H = g.H, bh = Math.min(26, H * 0.075), k1 = clamp(g.W / 400, 0.86, 1), f = (m) => g.fs(m), dec = fmt(1.5, 1)[1], XF = (v) => x0 + (x1 - x0) * v / Fmax;
    const yT1 = 0.045 * H + 10, yA = yT1 + 6, yT2 = yA + bh + f(1.45), yC = yT2 + 6, yN = Math.max(0.42 * H, yC + bh + f(2.7)), yV = 0.92 * H;
    const bar = (y, xa, xb, fill, a) => { if (a > 0.01 && xb - xa > 0.5) g.poly([[xa, y], [xb, y], [xb, y + bh], [xa, y + bh]], { fill, alpha: a }); }, base = (y, a) => g.poly([[x0, y], [x1, y], [x1, y + bh], [x0, y + bh]], { fill: '#EDF0F2', alpha: a });
    const tl = (s, y, a, o = {}) => g.text(s, o.right ? x1 : x0, y, { k: (o.k || 0.92) * k1, weight: o.w || 700, color: o.color || C.ax, halo: false, alpha: a, align: o.right ? 'right' : 'left' }), inb = (s, x, y, a) => g.text(s, x, y + bh / 2 + f(0.34), { k: 0.84 * k1, align: 'center', weight: 800, color: '#fff', halo: false, alpha: a });
    const a1 = sm(t, T.hd + 0.6, T.hd + 1.6), pE = sm(t, T.hd + 6, T.hd + 8), pQ = sm(t, T.hd + 10, T.hd + 12.5), v1 = GG * R.Ea, v2 = GQ * cfg.Qx;
    tl(L.h1 + ' [kN]', yT1, a1); base(yA, a1); bar(yA, XF(0), XF(v1 * pE), C.st, a1); bar(yA, XF(v1), XF(v1 + v2 * pQ), C.blue, a1); inb('1' + dec + '5·Q<sub>x,k</sub>', XF(v1 + v2 / 2), yA, a1 * clamp(pQ * 3 - 2));
    tl('H<sub>d</sub> = ' + fmt(R.Hd, hdd) + U, yT1, sm(t, T.hd + 13, T.hd + 13.9), { right: 1, color: C.red, w: 800, k: 0.98 });
    const a3 = sm(t, T.fric + 0.6, T.fric + 1.6), pR = sm(t, T.fric + 8, T.fric + 10), pP = sm(t, T.pas + 11, T.pas + 13); tl(L.h2 + ' [kN]', yT2, a1, { color: a3 > 0.5 ? C.ax : C.mute }); base(yC, a1);
    bar(yC, XF(0), XF(R.Rd * pR), C.green, a3); bar(yC, XF(R.Rd), XF(R.Rd + R.Rpd * pP), C.teal, a3); if (R.Rd > Fmax * 0.16) inb('R<sub>d</sub>', XF(R.Rd / 2), yC, a3 * clamp(pR * 3 - 2)); if (R.Rpd > Fmax * 0.16) inb('R<sub>p;d</sub>', XF(R.Rd + R.Rpd / 2), yC, a3 * clamp(pP * 3 - 2));
    const st = Fmax <= 500 ? 100 : 200; for (let v = 0; v <= Fmax + 1e-6; v += st) g.text(fmt(v, 0), XF(v), yC + bh + f(0.95), { k: 0.78, align: v === 0 ? 'left' : v > Fmax - 1 ? 'right' : 'center', color: C.mute, halo: false, alpha: a1 });
    const aM = sm(t, T.hd + 13, T.hd + 13.9); [yA, yC].forEach((y) => g.line([XF(R.Hd), y - 3], [XF(R.Hd), y + bh + 3], { color: C.ink, width: 1.6, dash: [4, 2], alpha: aM }));
    const sumA = sm(t, T.chk + 1.4, T.chk + 2.2); tl((pP > 0.5 ? 'R<sub>d</sub> + R<sub>p;d</sub> = ' + fmt(R.sum, sd) : 'R<sub>d</sub> = ' + fmt(R.Rd, sd)) + U, yT2, sm(t, T.fric + 9.6, T.fric + 10.4), { right: 1, color: sumA > 0.5 ? (R.ok ? C.green : C.red) : C.green, w: 800, k: 0.98 });
    /* szorzók */
    const row = (i, parts, t0) => parts.forEach((s, j) => g.text(s, x0 + (x1 - x0) * j / Math.max(3, parts.length), yN + f(1.6) * i, { k: 0.9 * k1, weight: 800, color: [C.sti, C.ink, C.teali][i], halo: false, alpha: sm(t, t0 + j * 0.6, t0 + 0.8 + j * 0.6) }));
    row(0, cfg.kaL.map((s, i) => s + ' = ' + fmt(R.seg[cfg.kaI ? cfg.kaI[i] : i].Ka, 3)).concat(['E<sub>a,k</sub> = ' + fmt(R.Ea, ead) + U]), T.hd + 1.5);
    row(1, [cfg.dL, (EN ? 'tan' : 'tg') + ' δ<sub>k</sub> = ' + fmt(R.tgd, cfg.tgd || 3), 'γ<sub>R;h</sub> = ' + fmt(GRH, 1)], T.fric + 5);
    row(2, cfg.krL.map((s, i) => s + ' = ' + fmt(R.seg[cfg.kaI ? cfg.kaI[i] : i].Kr, 3)).concat([cfg.rs + ' = ' + fmt(R.Er, 1) + U]), T.pas + 2);
    /* a két földnyomási ábra a mélység mentén (széles nézetben) */
    if (!g.narrow) { const cy0 = yN + f(1.6) * 2 + f(2.4), cy1 = yV - f(2.6), cxm = (x0 + x1) / 2, z1 = R.seg[0].z1, z2 = R.seg[R.seg.length - 1].z2, Y = (z) => cy0 + (cy1 - cy0) * (z - z1) / (z2 - z1), wm = (x1 - x0) / 2 - 62, kA = wm * 0.55 / R.maxA, kR = Math.min(kA, wm / R.maxR);
      const aAx = sm(t, T.hd + 1.5, T.hd + 2.5), aRr = sm(t, T.pas + 2.5, T.pas + 3.5); if (cy1 - cy0 > 40) { g.line([cxm, cy0 - 6], [cxm, cy1 + 6], { color: C.ax, width: 1.4, alpha: aAx });
        g.text(fmt(-z1, nd1(z1) ? 2 : 1) + ' m', cxm, cy0 - 10, { k: 0.8, align: 'center', color: C.mute, halo: false, alpha: aAx }); g.text(fmt(-z2, nd1(z2) ? 2 : 1) + ' m', cxm, cy1 + f(1.5), { k: 0.8, align: 'center', color: C.mute, halo: false, alpha: aAx });
        const pl = (k, side, kk) => { const p = [[cxm, Y(z1)]]; R.seg.forEach((s) => p.push([cxm + side * s[k] * s.s1 * kk, Y(s.z1)], [cxm + side * s[k] * s.s2 * kk, Y(s.z2)])); p.push([cxm, Y(z2)]); return p; };
        g.poly(pl('Ka', -1, kA), { fill: 'rgba(200,80,46,.30)', stroke: C.st, width: 1.5, alpha: aAx }); g.poly(pl('Kr', 1, kR), { fill: 'rgba(30,122,132,.28)', stroke: C.teal, width: 1.5, alpha: aRr });
        const d2 = cfg.showS ? 2 : 1, aAv = sm(t, T.hd + 4, T.hd + 4.8), aRv = sm(t, T.pas + 5, T.pas + 5.8);
        g.text(fmt(vals.sa1, d2), cxm - vals.sa1 * kA - 6, Y(z1) - 4, { k: 0.84, align: 'right', weight: 700, color: C.sti, halo: false, alpha: aAv }); g.text(fmt(vals.sa2, d2) + ' kPa', cxm - vals.sa2 * kA - 6, Y(z2) - 3, { k: 0.84, align: 'right', weight: 700, color: C.sti, halo: false, alpha: aAv });
        g.text(fmt(vals.sr1, d2), cxm + vals.sr1 * kR + 6, Y(z1) - 4, { k: 0.84, weight: 700, color: C.teali, halo: false, alpha: aRv }); g.text(fmt(vals.sr2, d2) + ' kPa', cxm + vals.sr2 * kR + 6, Y(z2) - 3, { k: 0.84, weight: 700, color: C.teali, halo: false, alpha: aRv });
        g.text(L.d1, x0, cy1 + f(1.5), { k: 0.84 * k1, weight: 700, color: C.sti, halo: false, alpha: aAx }); g.text(L.d2, x1, cy1 + f(1.5), { k: 0.84 * k1, weight: 700, align: 'right', color: C.teali, halo: false, alpha: aRr }); } }
    /* megfelelőség */
    g.text((R.ok ? L.ok + ' ✓' : L.no) + ' (' + fmt(R.util * 100, 0) + ' %)', x0, yV, { k: 1.08 * k1, weight: 800, color: R.ok ? C.green : C.red, halo: false, alpha: sm(t, T.chk + 4.4, T.chk + 5.4) });
  }
  return { update, overlay, graph, vals, ts: T.ts, T };
}
