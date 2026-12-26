/* MP4 filmje: az MP3 sávalapja, de a talajvíz az alapsík alatt 1,4 m-rel van (γ′ lineáris átmenettel). */
import teher from './teher.js';
import { M3, R3 } from './mp3.js';
export default (ctx) => teher(ctx, { ...M3, water: 2.8, qp: [[18, 1.1], [18, 0.3]], gp: (Bp) => 10 + (18 - 10) * (1.4 / Bp - 0.5), ref: { v: R3, key: 'ref' } });
