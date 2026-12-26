/* MP11 filmje: mélyen fekvő, előregyártott pilléralap elcsúszása – a talpsúrlódás és a teljes passzív földellenállás együtt sem elég. */
import csusz from './csusz.js';
import { fmt } from './lib.js';
const sv = (z) => 19.5 * Math.min(z, 2.05) + 10.5 * Math.max(0, z - 2.05), t2 = (d) => Math.tan(d * Math.PI / 180) ** 2;
export default (ctx) => csusz(ctx, { B: 0.95, L: 1.45, b: 0.4, hf: 0.95, tf: 3.0, Gz: 490, Qz: 610, Qx: 250, water: 2.05, sv, delta: 2 / 3 * 16,
  seg: [{ z1: 2.05, z2: 3.0, Ka: t2(29), Kr: t2(61) }], kaL: ['K<sub>a</sub>'], krL: ['K<sub>p</sub>'], rs: 'E<sub>p,k</sub>', dL: 'δ<sub>k</sub> = ⅔·16°', ead: 0, hdd: 2, tgd: 4, showS: true,
  layers: [{ to: 3.0, soil: 'fill', tag: 'γ = ' + fmt(19.5, 1) + ' kN/m³, φ = 32°, c = 0' }, { soil: 'clay', tag: 'φ = 16°, c = 40 kPa' }] });
