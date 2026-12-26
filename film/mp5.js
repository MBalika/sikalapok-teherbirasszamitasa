/* MP5 filmje: az MP3 sávalapja, de a vízszintes erő iránya megfordul (a két nyomaték összeadódik). */
import teher from './teher.js';
import { M3, R3 } from './mp3.js';
export default (ctx) => teher(ctx, { ...M3, Hdir: -1, ref: { v: R3, key: 'ref' } });
