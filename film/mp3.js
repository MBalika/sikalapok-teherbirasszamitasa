/* MP3 filmje: külpontosan és ferdén terhelt sávalap, a talajvíz az alapsík fölött. Az M3 alapadatokat az MP4–MP7 is használja. */
import teher from './teher.js';
export const M3 = { strip: true, B: 1.3, b: 0.3, hf: 1.0, tf: 1.4, gb: 25, Gz: 250, Qz: 170, eq: -0.3, Hk: 30, Hdir: 1, gfill: 18, qp: [[18, 0.8], [9, 0.3], [10, 0.3]], gp: 10, phi: 26, c: 30, water: 0.8, sd: 1,
  layers: [{ to: 1.1, soil: 'fill', tag: 'γ = 18 kN/m³, γ<sub>sat</sub> = 19 kN/m³' }, { soil: 'sand', tag: 'γ<sub>sat</sub> = 20 kN/m³, φ = 26°, c = 30 kPa' }] };
export const R3 = 737.36;   // az MP3 tervezési ellenállása: ehhez hasonlít az MP4–MP7
export default (ctx) => teher(ctx, M3);
