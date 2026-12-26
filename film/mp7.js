/* MP7 filmje: az MP3 sávalapja 5°-os dőlésű alapsíkkal (talpdőlési tényezők). */
import teher from './teher.js';
import { M3, R3 } from './mp3.js';
export default (ctx) => teher(ctx, { ...M3, alpha: 5, td: 1, ref: { v: R3, key: 'ref' } });
