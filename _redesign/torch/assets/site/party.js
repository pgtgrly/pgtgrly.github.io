/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The four who came down with you. Only ever seen as shadows, thrown by the lantern the last of them carries. And a fifth.
import * as T from './kit/three.min.js';

// each in a square of 100 (two metres), feet on the bottom edge, seen from behind
const BODY =
  'M45,27C41,28.500 38,30 37,34C36,43 36,52 36.500,60L39.500,60.500L41,47L39,80H61L59,47L60.500,60.500L63.500,60C64,52 64,43 63,34C62,30 59,28.500 55,27Z';
const LEGS = 'M42,76H58L57,99H43Z';
const head = (y) =>
  `M50,${y}C54.500,${y} 56,${y + 4} 55.500,${y + 7}C55,${y + 11} 53,${y + 13.5} 50,${y + 13.5}C47,${y + 13.5} 45,${y + 11} 44.500,${y + 7}C44,${y + 4} 45.500,${y} 50,${y}ZM47,${y + 9}H53V${y + 19}H47Z`;
export const WHO = {
  // a wide hat and a long coat
  hat: [
    head(12),
    BODY,
    LEGS,
    'M34,17.500C39,16.500 43,15.500 44,14.500C43.500,8 46,6.500 50,8C54,6.500 56.500,8 56,14.500C57,15.500 61,16.500 66,17.500C60,20 40,20 34,17.500Z',
  ],
  // tall, with a measuring staff in the left hand
  staff: [
    head(5),
    'M45,20C41,21.500 38,23 37,27L31,40L29.500,47L32.500,48.500L40,37L39.500,56L40,80H60L60,42L61,54L64,53.500C64,44 64,34 63,27C62,23 59,21.500 55,20Z',
    LEGS,
    'M29,3H31.500V99H29Z',
  ],
  // a head just over a tall pack with a blanket rolled on top
  pack: [
    head(15),
    'M36.500,32C36,31 64,31 63.500,32L64.500,64C64,68 36,68 35.500,64Z',
    'M35,26.500C33,26.500 33,33 35,33H65C67,33 67,26.500 65,26.500Z',
    'M40,60H60L61,80H39Z',
    LEGS,
  ],
  // a headscarf, one hand on the hip
  scarf: [
    'M50,14C55,14 57.500,19 57,24L59.500,33L51,31L41,33.500L43,24C42.500,19 45,14 50,14Z',
    'M45,30C41,31.500 38,34 37,38L30.500,51L38,60L40.500,58L36,51L41,45L39,70L37,84H63L60.500,66L60.500,46L61.500,62L64.500,61.500C64.500,53 64,44 63,38C61,33 59,31 55,30Z',
    'M41,80H59L58,99H42Z',
  ],
  // and somebody who is none of them: a head taller, arms at the sides, no clothes to speak of
  him: [
    'M50,-1C54,-1 56,3 55.500,7C55,11 53,13 50,13C47,13 45,11 44.500,7C44,3 46,-1 50,-1ZM47,9H53V19H47Z',
    'M46,17C41,18 37,19.500 36.500,24C35.500,34 36,46 37,58L40,59L40.500,40L42,62L43,99H49L50,70L51,99H57L58,62L59.500,40L60,59L63,58C64,46 64.500,34 63.500,24C63,19.500 59,18 54,17Z',
  ],
};
const S = 256;
// up to four of them in one picture, a channel each
export function silhouettes(names) {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true });
  const out = new Uint8Array(S * S * 4);
  names.forEach((name, i) => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, S, S);
    x.scale(S / 100, S / 100);
    x.fillStyle = '#fff';
    for (const d of WHO[name]) x.fill(new Path2D(d));
    const p = x.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++)
      for (let a = 0; a < S; a++) out[((S - 1 - y) * S + a) * 4 + i] = p[(y * S + a) * 4 + 3];
  });
  const t = new T.DataTexture(out, S, S);
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
