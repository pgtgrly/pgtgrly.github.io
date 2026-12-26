/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is written by the road: the names on the milestones, and the boards over the tea shops.
import * as T from '../kit/three.min.js';
import { body, font } from '../faces.js';
import * as A from '../paint.js';
import { enamel } from '../trucks/materials.js';

const NEXT = ['Tea', 'Blog', 'Studio', 'Tea', 'Games', 'Talks', 'Home'];

export const signs = {
  stone(i) {
    const b = A.board(58, 84, 256, '#f6f3ea', 1);
    const c = A.ctx();
    c.clearRect(0, 0, 58, 84);
    c.fillStyle = '#16181d';
    c.textAlign = 'center';
    c.font = font(15, 700, body);
    c.fillText(NEXT[i % NEXT.length], 29, 38);
    c.font = font(22, 700, body);
    c.fillText(String((i % 5) + 1), 29, 64);
    const map = new T.CanvasTexture(b.paint);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    return new T.MeshStandardMaterial({ map, transparent: true, roughness: 0.6 });
  },
  shops: () =>
    ['TEA', 'HOT TEA', 'TEA'].map((says, i) => {
      const b = A.board(230, 52, 1024, [A.RED, A.COB, A.GRN][i], 20 + i);
      A.surround('petals', 0, 0, 230, 52, 6, A.NAVY, A.YEL, A.RED);
      A.garden(8, 8, 214, 36, [[64, 0, 102, 52]], { size: 15, n: 12 });
      A.sign(says, 66, 8, 98, 35, { thick: 1.1 });
      return enamel(b);
    }),
};
