/* MP2 filmje: az MP1 sávalapja kötött agyagon, drénezetlen esetben (φ_u = 0, c_u = 150 kPa). */
import teher from './teher.js';
export default (ctx) => teher(ctx, { strip: true, B: 1.1, b: 0.3, hf: 0.6, tf: 1.1, gb: 25, Gz: 220, Qz: 70, gfill: 17, qp: [[17, 0.8], [18, 0.3]], cu: 150, GzL: 'G<sub>v,k</sub>', QzL: 'Q<sub>v,k</sub>',
  layers: [{ to: 0.8, soil: 'gravel', tag: 'γ = 17 kN/m³' }, { soil: 'clay', tag: 'φ<sub>u</sub> = 0°, c<sub>u</sub> = 150 kPa' }] });
