/* MP8 filmje: pilléralap (B = 2,0 m, L = 1,5 m) vízszintes erővel, a talajvíz az alapsík fölött; a mértékadó B irány. */
import teher from './teher.js';
export default (ctx) => teher(ctx, { strip: false, B: 2.0, L: 1.5, b: 0.4, hf: 1.2, tf: 1.6, gb: 25, Gz: 1000, Hk: 100, Hdir: 1, HQ: true, HL: 'Q<sub>x,k</sub>', gfill: 18, qp: [[18, 1.0], [9, 0.5], [10, 0.1]], gp: 10, phi: 32, c: 0, water: 1.0,
  layers: [{ to: 1.5, soil: 'fill', tag: 'γ = 18 kN/m³, γ<sub>sat</sub> = 19 kN/m³' }, { soil: 'gravel', tag: 'γ<sub>sat</sub> = 20 kN/m³, φ = 32°, c = 0' }] });
