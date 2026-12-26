/* MP6 filmje: az MP3 sávalapja, de a Q teher külpontossága 0,5 m. */
import teher from './teher.js';
import { M3, R3 } from './mp3.js';
export default (ctx) => teher(ctx, { ...M3, eq: -0.5, bd: 2, ref: { v: R3, key: 'ref' } });
