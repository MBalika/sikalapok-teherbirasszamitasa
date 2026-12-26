/* MP10 filmje: pilléralap elcsúszása – aktív földnyomás és vízszintes pillérteher ↔ talpsúrlódás és nyugalmi földnyomás a homlokoldalon. */
import csusz from './csusz.js';
const sv = (z) => 18 * Math.min(z, 1) + 9 * Math.max(0, Math.min(z, 1.5) - 1) + 10 * Math.max(0, z - 1.5), t2 = (d) => Math.tan(d * Math.PI / 180) ** 2, sn = (d) => Math.sin(d * Math.PI / 180);
export default (ctx) => csusz(ctx, { B: 2.0, L: 1.5, b: 0.4, hf: 1.2, tf: 1.6, Gz: 320, Qx: 100, water: 1.0, sv, delta: 28,
  seg: [{ z1: 0.4, z2: 1.0, Ka: t2(30), Kr: 1 - sn(30) }, { z1: 1.0, z2: 1.5, Ka: t2(30), Kr: 1 - sn(30) }, { z1: 1.5, z2: 1.6, Ka: t2(31), Kr: 1 - sn(28) }],
  kaL: ['K<sub>a1</sub>', 'K<sub>a2</sub>'], krL: ['K<sub>0;1</sub>', 'K<sub>0;2</sub>'], kaI: [0, 2], rs: 'E<sub>0,k</sub>', dL: 'δ<sub>k</sub> = φ = 28°', ead: 2, hdd: 1,
  layers: [{ to: 1.5, soil: 'fill', tag: 'γ = 18 kN/m³, φ = 30°, c = 0' }, { soil: 'sand', tag: 'γ<sub>sat</sub> = 20 kN/m³, φ = 28°, c = 0' }] });
