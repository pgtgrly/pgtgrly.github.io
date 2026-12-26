/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things: what the beasts carry, build, read and set fire to. [width, height, how to paint it], the foot at the bottom.
import { poly, rng, TAU, mix, PIG } from './pen.js';
import { versal } from './hand.js';
const ALL = 'M-50,-50H2000V2000H-50Z',
  rr = (x, y, w, h, r) => {
    const q = new Path2D();
    q.roundRect(x, y, w, h, r);
    return q;
  },
  circ = (x, y, r) => {
    const q = new Path2D();
    q.arc(x, y, r, 0, TAU);
    return q;
  };
// the studio's mark, as the studio draws it
const MARK = [
    [
      'white',
      'M63.5 32C63.5 49.4 49.4 63.5 32 63.5C14.6 63.5 0.5 49.4 0.5 32C0.5 14.6 14.6 0.5 32 0.5C49.4 0.5 63.5 14.6 63.5 32Z',
    ],
    ['#ff5a1f', 'M58 32C58 46.4 46.4 58 32 58C17.6 58 6 46.4 6 32C6 17.6 17.6 6 32 6C46.4 6 58 17.6 58 32Z'],
  ],
  BODY =
    'M45 36C45 45.1 37.6 52.5 28.5 52.5C19.4 52.5 12 45.1 12 36C12 26.9 19.4 19.5 28.5 19.5C37.6 19.5 45 26.9 45 36Z',
  CAP =
    'M36.9 15.6L43.2 19.5C44 20 44.3 21.1 43.8 22L41.6 25.3C41.1 26.2 40 26.4 39.2 25.9L32.9 22C32 21.5 31.8 20.4 32.3 19.5L34.4 16.1C35 15.3 36.1 15 36.9 15.6Z',
  FUSE =
    'M37.5 18.7Q37.8 18.2 38.3 17.4Q39.6 15.2 40.1 14.7Q41 14 42.6 14.1Q44.6 14.3 46.8 14Q47.4 13.9 47.9 14.3Q48.4 14.7 48.5 15.3Q48.6 15.9 48.2 16.4Q47.8 16.9 47.2 17Q44.7 17.4 42.4 17.1Q42.1 17.1 42 17.1Q41.7 17.5 40.9 18.9Q40.4 19.7 40.1 20.2Q39.8 20.8 39.2 20.9Q38.6 21.1 38.1 20.8Q37.5 20.4 37.4 19.8Q37.2 19.2 37.5 18.7Z',
  SHINE =
    'M16.2 31.5Q17.8 27 22 24.7Q22.5 24.3 23.2 24.5Q23.8 24.7 24.1 25.2Q24.5 25.8 24.3 26.5Q24.1 27.1 23.5 27.4Q20.4 29.2 19.2 32.6Q19 33.2 18.4 33.5Q17.8 33.8 17.1 33.6Q16.5 33.3 16.2 32.7Q16 32.1 16.2 31.5Z',
  CRACK = 'M40.3 26.6L38.5 30.2L34.8 30.1L32.4 33.8L32.4 33.8L35.2 30.9L39.2 31.7L42.4 28.1Z',
  STAR =
    'M48.8 8.1L48.8 12.4L52.5 10.2Q53.2 9.9 53.9 10.1Q54.6 10.3 55 10.9Q55.3 11.5 55.1 12.3Q55 13 54.3 13.4L50.6 15.5L54.3 17.6Q55 18 55.1 18.7Q55.3 19.5 55 20.1Q54.6 20.7 53.9 20.9Q53.2 21.1 52.5 20.8L48.8 18.6L48.8 22.9Q48.8 23.6 48.3 24.2Q47.7 24.7 47 24.7Q46.3 24.7 45.7 24.2Q45.2 23.6 45.2 22.9L45.2 18.6L41.5 20.8Q40.8 21.1 40.1 20.9Q39.4 20.7 39 20.1Q38.7 19.5 38.9 18.7Q39 18 39.7 17.6L43.4 15.5L39.7 13.4Q39 13 38.9 12.3Q38.7 11.5 39 10.9Q39.4 10.3 40.1 10.1Q40.8 9.9 41.5 10.2L45.2 12.4L45.2 8.1Q45.2 7.4 45.7 6.8Q46.3 6.3 47 6.3Q47.7 6.3 48.3 6.8Q48.8 7.4 48.8 8.1Z';
const pennon = (a, b, dk) => (s) => {
  s.shape('M2,6 C50,-4 90,18 196,8 L150,28 L198,52 C100,58 50,44 2,56 Z', a, {
    dark: dk,
    w: 2.2,
    s: 5,
    in: () => {
      s.fill('M2,24 C50,14 90,34 160,28 C90,40 50,28 2,38 Z', b);
      s.hatch(ALL, [4, 4, 180, 56], 40, 16, 0.05, 'ink', 1.1, { a: 0.3 });
    },
  });
  s.fill('M10,22 m-1,9 a8,8 0 1 0 16,0 a8,8 0 1 0 -16,0', 'gold');
};
const bookFront = (pig, dark) => (s) => {
  s.shape('M8,16 L112,6 L112,150 L8,160 Z', pig, { dark, lit: 'white', w: 2.8, s: 7, da: 0.4 });
  s.line('M18,26 L103,18 L103,140 L18,149 Z', 'gold', 3);
};
// a book shut, facing you, with a label big enough for its name
const tome = (pig, dark) => (s) => {
  s.shape(rr(4, 4, 262, 182, 10), pig, {
    dark,
    lit: 'white',
    w: 3.4,
    s: 8,
    da: 0.45,
    in: () => s.hatch(ALL, [4, 4, 266, 186], 120, 16, 0.5, dark, 1.4, { a: 0.4 }),
  });
  for (const [x, y, a] of [
    [6, 6, 0],
    [264, 6, 1.571],
    [264, 184, 3.1416],
    [6, 184, -1.571],
  ])
    s.at(x, y, 1, a, () => {
      s.shape('M2,2 H44 C36,10 34,18 24,24 C18,34 10,36 2,44 Z', 'gold', { w: 2.2 });
      s.dot(13, 13, 3.4, dark);
    });
  s.shape(rr(25, 27, 220, 136, 6), '#f3e7cc', { dark: 'brown', w: 2.2, s: 5, da: 0.2 });
  s.line(rr(31, 33, 208, 124, 3), 'red', 1.6);
};
// an open book, standing up so that you can read it. The words are put on it by the page itself
const codex = (cover) => (s) => {
  s.shape(
    'M6,20 C70,6 128,8 160,22 C192,8 250,6 314,20 L314,184 C250,172 192,174 160,190 C128,174 70,172 6,184 Z',
    cover,
    { dark: 'ink', w: 3, s: 5, da: 0.3 },
  );
  for (const [x, f] of [
    [160, -1],
    [160, 1],
  ]) {
    const e = f < 0 ? 14 : 306,
      d = `M${x},${26} C${x + f * 32},12 ${x + f * 92},10 ${e},22 L${e},176 C${x + f * 92},164 ${x + f * 32},166 ${x},182 Z`;
    s.shape(d, '#f3e7cc', { dark: 'brown', w: 1.8, s: 10, da: 0.16 });
  }
  s.line('M160,24 V182', 'brown', 5, { a: 0.3, soft: true });
  s.line('M160,24 V182', 'ink', 1.2);
  s.line('M152,190 q8,10 16,0', 'ink', 2);
  s.fill('M284,18 l12,1 v52 l-6,-7 l-6,6 Z', 'red');
  s.line('M284,18 l12,1 v52 l-6,-7 l-6,6 Z', 'ink', 1.1);
};
// the hand that has held all of it the whole time
const SKIN = { p: '#bb7b4d', dark: 'brown', lit: '#f0c79c' },
  finger = (s, y, x0, x1, h, k) => {
    const d = `M${x1 + 8},${y - h * 0.42} C${mix(x0, x1, 0.66)},${y - h * 0.72} ${mix(x0, x1, 0.3)},${y - h * 0.62} ${x0 + h * 0.3},${y - h * 0.46} C${x0 - h * 0.34},${y - h * 0.34} ${x0 - h * 0.3},${y + h * 0.42} ${x0 + h * 0.34},${y + h * 0.48} C${mix(x0, x1, 0.35)},${y + h * 0.62} ${mix(x0, x1, 0.7)},${y + h * 0.5} ${x1 + 8},${y + h * 0.52} Z`;
    s.shape(d, SKIN.p, { dark: SKIN.dark, lit: SKIN.lit, w: 3, s: h * 0.24, da: 0.34, lb: 0.34 });
    s.line(
      `M${mix(x0, x1, 0.46)},${y - h * 0.34} q6,${h * 0.3} 0,${h * 0.58} M${mix(x0, x1, 0.52)},${y - h * 0.3} q5,${h * 0.26} 0,${h * 0.5}`,
      'brown',
      1.6,
      { a: 0.7 },
    );
    s.shape(
      `M${x0 - h * 0.02},${y - h * 0.2} C${x0 - h * 0.22},${y - h * 0.1} ${x0 - h * 0.2},${y + h * 0.16} ${x0 + h * 0.02},${y + h * 0.22} C${x0 + h * 0.24},${y + h * 0.16} ${x0 + h * 0.24},${y - h * 0.16} ${x0 - h * 0.02},${y - h * 0.2} Z`,
      '#f0cba6',
      { dark: 'brown', w: 1.4, s: 2 },
    );
  };
export const PROPS = {
  lance: [
    420,
    40,
    (s) => {
      s.shape('M8,17 L330,14 L330,26 L8,23 Z', 'red', { dark: 'wine', w: 2.2 });
      const q = new Path2D();
      for (let i = 0; i < 14; i++) {
        const x = 14 + i * 23;
        q.moveTo(x, 23);
        q.lineTo(x + 9, 15);
        q.lineTo(x + 16, 15);
        q.lineTo(x + 7, 24);
        q.closePath();
      }
      s.fill(q, 'white');
      s.line('M8,17 L330,14 L330,26 L8,23 Z', 'ink', 2.2);
      s.shape('M326,8 L346,12 L410,20 L346,28 L326,32 Z', 'gold', { w: 2.4 });
      s.shape('M84,4 C98,8 104,14 104,20 C104,26 98,32 84,36 C90,26 90,14 84,4 Z', 'gold', { w: 2.2 });
    },
  ],
  lance2: [
    420,
    40,
    (s) => {
      s.shape('M8,17 L330,14 L330,26 L8,23 Z', 'lapis', { dark: 'night', w: 2.2 });
      const q = new Path2D();
      for (let i = 0; i < 14; i++) {
        const x = 14 + i * 23;
        q.moveTo(x, 23);
        q.lineTo(x + 9, 15);
        q.lineTo(x + 16, 15);
        q.lineTo(x + 7, 24);
        q.closePath();
      }
      s.fill(q, 'lemon');
      s.line('M8,17 L330,14 L330,26 L8,23 Z', 'ink', 2.2);
      s.shape('M326,8 L346,12 L410,20 L346,28 L326,32 Z', 'gold', { w: 2.4 });
      s.shape('M84,4 C98,8 104,14 104,20 C104,26 98,32 84,36 C90,26 90,14 84,4 Z', 'gold', { w: 2.2 });
    },
  ],
  shield: [
    120,
    150,
    (s) => {
      s.shape('M10,12 C40,18 80,18 110,12 C114,70 100,118 60,142 C20,118 6,70 10,12 Z', 'gold', {
        w: 3,
        in: () => {
          s.fill('M20,22 C46,27 74,27 100,22 C102,70 92,108 60,128 C28,108 18,70 20,22 Z', 'red');
          s.line('M20,22 C46,27 74,27 100,22 C102,70 92,108 60,128 C28,108 18,70 20,22 Z', 'ink', 1.6);
          s.fill('M52,46 C60,42 68,46 69,54 C70,76 66,98 60,112 C54,98 50,76 51,54 Z', 'lemon');
          s.line('M52,58h9 M60,70h8 M53,82h8', 'ochre', 2);
          s.line(
            'M60,46 C52,34 44,34 42,28 M60,46 C60,34 60,32 60,26 M60,46 C68,34 76,34 78,28',
            'leaf',
            4.5,
          );
        },
      });
    },
  ],
  apple: [
    60,
    64,
    (s) => {
      s.line('M30,18 C30,10 34,6 40,3', 'ink', 4);
      s.shape('M30,18 C46,8 58,22 55,38 C52,54 40,62 30,57 C20,62 8,54 5,38 C2,22 14,8 30,18 Z', 'red', {
        dark: 'wine',
        lit: 'coral',
        w: 2.6,
        s: 8,
        da: 0.42,
      });
      s.line('M14,28 C11,34 11,40 14,46', 'white', 3, { a: 0.9 });
      s.shape('M32,12 C38,2 50,2 56,6 C52,14 42,17 32,12 Z', 'leaf', { dark: 'moss', w: 1.8 });
    },
  ],
  flagR: [200, 60, pennon('red', 'lemon', 'wine')],
  flagB: [200, 60, pennon('lapis', 'white', 'night')],
  flagG: [200, 60, pennon('green', 'straw', 'moss')],
  rope: [
    8,
    120,
    (s) => {
      s.line('M4,0 V120', 'ink', 6);
      s.line('M4,0 V120', 'straw', 3.2);
      s.line('M4,0 V120', 'brown', 3.2, { dash: [2, 6] });
    },
  ],
  pole: [
    20,
    300,
    (s) => {
      s.fill('M5,8H15V300H5Z', 'white');
      const q = new Path2D();
      for (let i = -1; i < 16; i++) {
        q.moveTo(5, 20 + i * 20);
        q.lineTo(15, 10 + i * 20);
        q.lineTo(15, 20 + i * 20);
        q.lineTo(5, 30 + i * 20);
        q.closePath();
      }
      s.clip('M5,8H15V300H5Z', () => s.fill(q, 'red'));
      s.line('M5,8H15V300H5Z', 'ink', 2);
      s.shape(circ(10, 8, 7), 'gold', { w: 2 });
    },
  ],
  ladder: [
    60,
    300,
    (s) => {
      const q = new Path2D();
      for (let i = 0; i < 13; i++) {
        q.moveTo(10, 14 + i * 23);
        q.lineTo(50, 14 + i * 23);
      }
      s.line(q, 'ink', 8);
      s.line(q, 'straw', 4.4);
      s.line('M10,2V298 M50,2V298', 'ink', 10);
      s.line('M10,2V298 M50,2V298', 'ochre', 6);
      s.line('M8,4V296 M48,4V296', 'straw', 1.6);
    },
  ],
  block: [
    80,
    56,
    (s) => {
      s.shape('M4,8 L74,4 L77,50 L6,53 Z', 'stone', {
        dark: 'brown',
        w: 2.6,
        s: 7,
        da: 0.3,
        in: () => s.hatch(ALL, [4, 4, 76, 52], 40, 9, 0.8, 'brown', 1.2, { a: 0.5 }),
      });
    },
  ],
  jib: [
    260,
    230,
    (s) => {
      const L = (d, w) => {
        s.line(d, 'ink', w + 4);
        s.line(d, 'ochre', w);
        s.line(d, 'straw', w * 0.25, { a: 0.9 });
      };
      L('M40,228 V60', 12);
      L('M40,150 L150,60', 7);
      L('M10,96 L236,26', 11);
      L('M10,96 L40,60', 6);
      s.shape(circ(232, 30, 13), 'red', { dark: 'wine', w: 2.4 });
      s.dot(232, 30, 4, 'gold');
      s.shape(circ(40, 66, 9), 'gold', { w: 2 });
    },
  ],
  wheel: [
    160,
    160,
    (s) => {
      const c = 80;
      s.line(circ(c, c, 70), 'ink', 14);
      s.line(circ(c, c, 70), 'ochre', 9.5);
      s.line(circ(c, c, 73), 'straw', 1.6);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI,
          x = Math.cos(a) * 68,
          y = Math.sin(a) * 68;
        s.line(
          poly([
            [c - x, c - y],
            [c + x, c + y],
          ]),
          'ink',
          7,
        );
        s.line(
          poly([
            [c - x, c - y],
            [c + x, c + y],
          ]),
          'ochre',
          4,
        );
      }
      const q = new Path2D();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        q.moveTo(c + Math.cos(a) * 58, c + Math.sin(a) * 58);
        q.lineTo(c + Math.cos(a) * 65, c + Math.sin(a) * 65);
      }
      s.line(q, 'ink', 2.4);
      s.shape(circ(c, c, 10), 'gold', { w: 2.2 });
    },
  ],
  sail: [
    110,
    380,
    (s) => {
      s.line('M22,378 V6', 'ink', 10);
      s.line('M22,378 V6', 'brown', 6);
      s.shape('M26,20 L98,28 L98,270 L26,276 Z', 'white', {
        dark: 'grey',
        w: 2.6,
        s: 9,
        da: 0.4,
        in: () => {
          s.fill('M26,60 L98,66 V108 L26,104 Z M26,152 L98,156 V198 L26,196 Z', 'red');
        },
      });
      const q = new Path2D();
      for (let i = 0; i < 8; i++) {
        q.moveTo(26, 48 + i * 32);
        q.lineTo(98, 54 + i * 31);
      }
      q.moveTo(62, 24);
      q.lineTo(62, 273);
      s.line(q, 'ink', 2, { a: 0.85 });
    },
  ],
  barrow: [
    170,
    110,
    (s) => {
      s.line('M22,58 L104,62 L160,40', 'ink', 11);
      s.line('M22,58 L104,62 L160,40', 'ochre', 7);
      s.shape('M34,56 L26,20 L118,14 L108,58 Z', 'brown', {
        dark: 'ink',
        w: 2.6,
        in: () => s.line('M26,32 L116,26 M30,44 L112,42', 'ink', 1.6),
      });
      for (const [x, y] of [
        [36, 6],
        [66, 2],
        [92, 4],
        [52, -8],
      ])
        s.shape(`M${x},${y + 8} h26 v14 h-26 Z`, 'stone', { dark: 'brown', w: 2 });
      s.line(circ(44, 84, 20), 'ink', 9);
      s.line(circ(44, 84, 20), 'ochre', 5.5);
      s.line('M44,64 V104 M24,84 H64', 'ink', 4);
      s.line('M118,60 L126,102', 'ink', 8);
      s.line('M118,60 L126,102', 'ochre', 5);
    },
  ],
  pots: [
    150,
    60,
    (s) => {
      for (const [x, p, d] of [
        [24, 'lapis', 'night'],
        [70, 'red', 'wine'],
        [116, 'green', 'moss'],
      ]) {
        s.shape(
          `M${x - 18},22 C${x - 22},44 ${x - 14},56 ${x},56 C${x + 14},56 ${x + 22},44 ${x + 18},22 Z`,
          'white',
          { dark: 'brown', w: 2.2, s: 5 },
        );
        const e = new Path2D();
        e.ellipse(x, 21, 18, 7, 0, 0, TAU);
        s.shape(e, p, { dark: d, w: 2, s: 2 });
      }
      s.line('M70,20 L92,-6', 'ink', 5);
      s.line('M70,20 L92,-6', 'straw', 2.6);
    },
  ],
  quill: [
    90,
    120,
    (s) => {
      s.line('M8,116 L40,56', 'ink', 4);
      s.line('M8,116 L40,56', 'white', 2);
      s.shape('M34,68 C24,40 50,6 86,2 C84,34 66,66 38,72 Z', 'white', {
        dark: 'lapis',
        w: 2,
        s: 5,
        da: 0.3,
        in: () => {
          s.line('M34,72 C48,44 62,24 84,4', 'ink', 1.4);
          s.hatch(ALL, [30, 4, 84, 70], 46, 12, -0.2, 'lapis', 1.2, { a: 0.5 });
        },
      });
    },
  ],
  brush: [
    30,
    150,
    (s) => {
      s.line('M15,52 V148', 'ink', 7);
      s.line('M15,52 V148', 'red', 4);
      s.shape('M9,40H21V58H9Z', 'gold', { w: 1.8 });
      s.shape('M9,40 C6,24 12,14 15,2 C18,14 24,24 21,40 Z', 'brown', { dark: 'ink', w: 1.8 });
      s.fill('M11,20 C12,12 14,8 15,2 C17,10 18,14 20,22 Z', 'gold');
    },
  ],
  codexR: [320, 200, codex('red')],
  codexB: [320, 200, codex('lapis')],
  codexG: [320, 200, codex('green')],
  tomeR: [270, 190, tome('red', 'wine')],
  tomeB: [270, 190, tome('lapis', 'night')],
  tomeG: [270, 190, tome('green', 'moss')],
  tomeP: [270, 190, tome('plum', 'ink')],
  tomeO: [270, 190, tome('ochre', 'brown')],
  shutR: [120, 164, bookFront('red', 'wine')],
  shutB: [120, 164, bookFront('lapis', 'night')],
  // one of three great cloths. The words on it belong to the page
  cloth: [
    420,
    230,
    (s) => {
      const d =
        'M10,12 C80,24 130,8 210,16 C290,24 340,8 410,12 L406,196 C390,210 376,196 360,206 C344,216 330,200 312,208 C296,216 280,200 262,208 C246,216 228,200 210,208 C192,216 176,200 160,208 C142,216 126,200 108,208 C92,216 76,200 60,206 C44,212 28,198 14,196 Z';
      s.shape(d, '#f5e9cf', {
        dark: 'brown',
        w: 3,
        s: 12,
        da: 0.16,
        in: () => {
          s.hatch(ALL, [10, 10, 410, 210], 60, 60, 1.57, 'brown', 1.2, { a: 0.14 });
        },
      });
      s.clip(d, () => {
        s.line('M22,30 C84,40 130,24 210,32 C290,40 340,24 398,30 L394,182 L26,182 Z', 'red', 9);
        s.line('M22,30 C84,40 130,24 210,32 C290,40 340,24 398,30 L394,182 L26,182 Z', 'gold', 3);
      });
      const q = new Path2D();
      for (let i = 0; i < 12; i++) {
        const x = 24 + i * 33.6;
        q.moveTo(x, 8);
        q.lineTo(x, 22);
      }
      s.line(q, 'ink', 5);
      s.line(q, 'gold', 2.8);
    },
  ],
  tent: [
    260,
    300,
    (s) => {
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = -1 + (2 * i) / n,
          b = -1 + (2 * (i + 1)) / n,
          bend = (u) => 130 + u * 112 * Math.sqrt(1 - 0.1 * u * u);
        s.shape(
          `M130,28 C${130 + a * 30},70 ${130 + a * 86},104 ${bend(a)},126 L${bend(b)},126 C${130 + b * 86},104 ${130 + b * 30},70 130,28 Z`,
          i % 2 ? 'white' : 'lapis',
          { dark: i % 2 ? 'grey' : 'night', w: 2, s: 5 },
        );
        s.shape(
          `M${130 + a * 104},132 L${130 + a * 96},296 L${130 + b * 96},296 L${130 + b * 104},132 Z`,
          i % 2 ? 'lapis' : 'white',
          { dark: i % 2 ? 'night' : 'grey', w: 2, s: 5 },
        );
        const m = (bend(a) + bend(b)) / 2,
          w = (bend(b) - bend(a)) / 2;
        s.shape(`M${m - w},124 H${m + w} V138 Q${m},${156} ${m - w},138 Z`, i % 2 ? 'gold' : 'red', {
          w: 1.8,
        });
      }
      s.fill('M112,296 L128,190 L146,296 Z', 'night');
      s.line('M112,296 L128,190 L146,296', 'ink', 2.2);
      s.shape(circ(130, 22, 9), 'gold', { w: 2.2 });
    },
  ],
  rail: [
    200,
    70,
    (s) => {
      for (const x of [12, 100, 188]) {
        s.line(`M${x},8 V68`, 'ink', 11);
        s.line(`M${x},8 V68`, 'white', 7);
        s.dot(x, 7, 7, 'ink');
        s.dot(x, 7, 5.4, 'gold');
      }
      for (const [y, p] of [
        [22, 'red'],
        [44, 'green'],
      ]) {
        s.line(`M0,${y} H200`, 'ink', 12);
        s.line(`M0,${y} H200`, p, 8);
        s.line(`M0,${y - 2} H200`, 'white', 1.4, { dash: [8, 6] });
      }
    },
  ],
  // the studio's room: five bays, one for each letter
  arcade: [
    900,
    330,
    (s) => {
      const n = 5,
        m = 30,
        bw = (900 - 2 * m) / n,
        spring = 150;
      s.shape('M8,60 H892 V324 H8 Z', 'blush', { dark: 'rose', w: 3, s: 10, da: 0.35 });
      for (let i = 0; i < n; i++) {
        const x0 = m + i * bw + 14,
          x1 = m + (i + 1) * bw - 14,
          c = (x0 + x1) / 2,
          r = (x1 - x0) / 2,
          d = `M${x0},414 V${spring} C${x0},${spring - r * 0.62} ${c - r * 0.42},${spring - r * 1.02} ${c},${spring - r * 1.16} C${c + r * 0.42},${spring - r * 1.02} ${x1},${spring - r * 0.62} ${x1},${spring} V324 Z`;
        s.fill(d, i % 2 ? 'wine' : 'lapis');
        s.clip(d, () => {
          const g = s.a.createLinearGradient(0, 60, 0, 324);
          g.addColorStop(0, i % 2 ? '#4a0f0c' : '#101d4c');
          g.addColorStop(1, i % 2 ? '#b3402c' : '#4a72bd');
          s.a.fillStyle = g;
          s.a.fillRect(x0, 40, x1 - x0, 290);
          const q = new Path2D();
          for (let a = 0; a < 7; a++)
            for (let b = 0; b < 12; b++) {
              const x = x0 + (a + (b % 2) / 2) * 22,
                y = 70 + b * 22;
              q.moveTo(x + 2.6, y);
              q.arc(x, y, 2.6, 0, TAU);
            }
          s.fill(q, 'gold');
          s.line(d, 'ink', 16, { a: 0.35, soft: true });
        });
        s.line(d, 'ink', 11);
        s.line(d, 'gold', 7.5);
        s.line(d, 'ink', 1.6);
      }
      for (let i = 0; i <= n; i++) {
        const x = m + i * bw;
        s.shape(`M${x - 9},${spring + 14} H${x + 9} V306 H${x - 9} Z`, i % 2 ? 'green' : 'white', {
          dark: i % 2 ? 'moss' : 'grey',
          w: 2.4,
          s: 5,
          in: () => {
            if (i % 2) s.hatch(ALL, [x - 9, 160, x + 9, 306], 30, 18, 0.9, 'leaf', 1.6, { a: 0.8 });
          },
        });
        s.shape(
          `M${x - 17},${spring - 8} H${x + 17} L${x + 10},${spring + 16} H${x - 10} Z M${x - 15},304 H${x + 15} V324 H${x - 15} Z`,
          'gold',
          { w: 2.4 },
        );
        s.shape(circ(x, spring - 48, 12), 'lapis', { dark: 'night', w: 2 });
        s.dots(
          [
            [x, spring - 53],
            [x - 5, spring - 44],
            [x + 5, spring - 44],
          ],
          3,
          'gold',
        );
      }
      s.shape('M2,44 H898 V66 H2 Z', 'gold', { w: 2.4 });
      const t = new Path2D();
      for (let i = 0; i < 23; i++) t.rect(6 + i * 39, 14, 24, 32);
      s.shape(t, 'blush', { dark: 'rose', w: 2.4, s: 5 });
    },
  ],
  roof: [
    900,
    60,
    (s) => {
      s.fill('M0,0H900V60H0Z', 'lapis');
    },
  ],
  // ink has gone off
  burst: [
    300,
    300,
    (s) => {
      const r = rng(9),
        star = (R, k, n) =>
          poly(
            Array.from({ length: n * 2 }, (_, i) => {
              const a = (i / n / 2) * TAU,
                q = R * (i % 2 ? k : 1) * (0.86 + 0.28 * r());
              return [150 + Math.cos(a) * q, 150 + Math.sin(a) * q];
            }),
            1,
          );
      s.shape(star(140, 0.62, 15), 'red', { dark: 'wine', lit: 'coral', w: 3 });
      s.shape(star(108, 0.62, 13), 'coral', { dark: 'red', w: 2.4 });
      s.shape(star(80, 0.6, 11), 'gold', { w: 2.4 });
      s.shape(star(46, 0.6, 9), 'white', { dark: 'lemon', w: 2 });
    },
  ],
  soot: [
    260,
    260,
    (s) => {
      const r = rng(4),
        a = s.a,
        g = a.createRadialGradient(130, 130, 10, 130, 130, 124);
      g.addColorStop(0, '#1a1013dd');
      g.addColorStop(0.5, '#1a101388');
      g.addColorStop(1, '#1a101300');
      a.fillStyle = g;
      a.fillRect(0, 0, 260, 260);
      const q = new Path2D();
      for (let i = 0; i < 150; i++) {
        const t = r() * TAU,
          d = 30 + 90 * Math.sqrt(r()),
          l = 6 + 22 * r();
        q.moveTo(130 + Math.cos(t) * d, 130 + Math.sin(t) * d);
        q.lineTo(130 + Math.cos(t) * (d + l), 130 + Math.sin(t) * (d + l));
      }
      s.a.strokeStyle = PIG.ink;
      s.a.globalAlpha = 0.5;
      s.a.lineWidth = 1.6;
      s.a.stroke(q);
      s.a.globalAlpha = 1;
    },
  ],
  puff: [
    120,
    120,
    (s) => {
      const d =
        'M24,86 C4,82 6,56 24,54 C20,32 46,22 58,34 C70,14 100,26 96,48 C116,52 114,82 94,84 C88,102 62,104 56,94 C44,104 26,100 24,86 Z';
      s.shape(d, 'ash', { dark: 'grey', w: 2.6, s: 8 });
      s.line(
        'M40,66 C44,54 58,54 60,64 C60,72 50,72 50,66 M72,56 C78,48 90,52 88,62 M62,86 C70,90 78,86 80,78',
        'ink',
        2,
        { a: 0.7 },
      );
    },
  ],
  flake: [40, 40, (s) => s.fill('M4,6 L20,3 L36,8 L38,22 L33,37 L18,35 L5,38 L2,20 Z', 'gold')],
  // writing too small to read
  scrawl: [
    280,
    90,
    (s) => {
      const r = rng(21),
        q = new Path2D(),
        b = new Path2D();
      for (let j = 0; j < 5; j++) {
        let x = 14 + (j ? 0 : 22) + 10 * r();
        const end = 266 - 40 * r(),
          y = 14 + j * 16;
        while (x < end) {
          const w = 8 + 20 * r(),
            t = j < 2 ? b : q;
          t.moveTo(x, y);
          for (let u = 3; u < w; u += 3) t.lineTo(x + u, y + (u % 2 ? -1 : 1) * (1.5 + 2.4 * r()));
          x += w + 7;
        }
      }
      s.line(b, 'wine', 3.2);
      s.line(q, 'ink', 2.4, { a: 0.8 });
      s.dot(20, 13, 7, 'lapis');
    },
  ],
  star: [
    64,
    64,
    (s) =>
      s.at(-29, 8, 1.3, 0, () => {
        s.line(STAR, 'ink', 3.4);
        s.fill(STAR, 'white');
        s.fill(circ(47, 15.5, 2.4), '#ff5a1f');
      }),
  ],
  mark: [
    128,
    128,
    (s) =>
      s.at(0, 0, 2, 0, () => {
        for (const [c, d] of MARK) s.fill(d, c);
        s.line(MARK[0][1], 'gold', 1.6);
        s.line(MARK[0][1], 'ink', 0.5);
        s.line(MARK[1][1], 'ink', 0.5);
      }),
  ],
  bomb: [
    128,
    128,
    (s) =>
      s.at(0, 0, 2, 0, () => {
        for (const d of [BODY, CAP, FUSE]) s.line(d, 'white', 3.2);
        for (const d of [BODY, CAP, FUSE]) s.fill(d, '#111215');
        s.fill(SHINE, '#3b3e47');
        s.fill(CRACK, 'white');
        s.hatch(BODY, [14, 26, 44, 52], 40, 5, 1.0, '#4a4d58', 0.5, { a: 0.8 });
      }),
  ],
  // bagpipe music, as music was written down: square
  neume1: [
    40,
    70,
    (s) => {
      s.shape('M8,44 L30,40 V58 L8,62 Z', 'ink', { w: 1 });
      s.line('M30,42 V8', 'ink', 3);
    },
  ],
  neume2: [
    64,
    74,
    (s) => {
      s.shape('M6,22 L24,18 V34 L6,38 Z M34,46 L54,42 V58 L34,62 Z', 'red', { dark: 'wine', w: 1.6 });
      s.line('M24,20 V52 M34,28 V60', 'red', 2.6);
    },
  ],
  neume3: [
    50,
    50,
    (s) => {
      s.shape('M25,8 L42,25 L25,42 L8,25 Z', 'ink', { w: 1 });
    },
  ],
  dizzy: [
    44,
    44,
    (s) => {
      s.shape(
        poly(
          Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * TAU - 1.57,
              r = i % 2 ? 9 : 20;
            return [22 + Math.cos(a) * r, 22 + Math.sin(a) * r];
          }),
          1,
        ),
        'gold',
        { w: 2 },
      );
    },
  ],
  stone1: [
    80,
    50,
    (s) => {
      s.shape('M6,40 C2,24 16,8 38,8 C60,6 76,22 74,38 C70,46 12,48 6,40 Z', 'ash', {
        dark: 'brown',
        w: 2.4,
        s: 7,
        da: 0.35,
        in: () => {
          s.hatch(ALL, [8, 20, 74, 46], 36, 9, 0.8, 'brown', 1.2, { a: 0.5 });
          s.line('M18,22 C26,14 36,13 46,14', 'white', 2.6, { a: 0.9 });
        },
      });
    },
  ],
  stone2: [
    60,
    40,
    (s) => {
      s.shape('M5,30 C4,16 18,5 34,7 C50,8 58,20 55,31 C48,38 10,38 5,30 Z', 'blush', {
        dark: 'brown',
        w: 2.2,
        s: 6,
        da: 0.35,
        in: () => {
          s.hatch(ALL, [6, 16, 54, 36], 24, 8, 0.8, 'brown', 1.1, { a: 0.5 });
          s.line('M14,18 C20,12 28,11 34,12', 'white', 2.2, { a: 0.9 });
        },
      });
    },
  ],
  handBack: [
    420,
    420,
    (s) => {
      s.shape(
        'M250,420 C246,380 240,352 246,318 C214,300 196,256 200,206 C202,170 216,140 240,128 C276,112 318,128 336,166 C352,204 350,262 330,304 C330,344 334,384 338,420 Z',
        SKIN.p,
        { dark: 'brown', lit: SKIN.lit, w: 3.2, s: 14, da: 0.3 },
      );
    },
  ],
  handFront: [
    420,
    420,
    (s) => {
      for (const [y, x0, h] of [
        [176, 118, 44],
        [218, 108, 47],
        [261, 114, 45],
        [301, 130, 39],
      ])
        finger(s, y, x0, 316, h);
      s.shape(
        'M300,140 C330,150 352,190 350,240 C350,276 342,300 332,318 C334,350 336,384 340,420 L246,420 C246,384 244,356 250,330 C276,336 296,322 300,300 C312,250 296,200 286,170 Z',
        SKIN.p,
        { dark: 'brown', lit: SKIN.lit, w: 3.2, s: 13, da: 0.32, lb: 0.3 },
      );
      s.clip(
        'M302,146 C330,150 352,190 350,240 C350,276 342,300 332,318 V420 H246 V330 C290,330 306,250 302,146 Z',
        () => s.hatch(ALL, [250, 150, 350, 420], 90, 16, 1.5, 'brown', 1.4, { a: 0.45 }),
      );
      s.shape(
        'M318,206 C300,176 262,134 226,112 C208,102 192,112 196,130 C204,156 238,184 262,212 C280,232 300,240 316,236 Z',
        SKIN.p,
        { dark: 'brown', lit: SKIN.lit, w: 3.2, s: 10, da: 0.34, lb: 0.34 },
      );
      s.shape(
        'M206,116 C198,118 196,128 202,136 C210,142 220,140 222,132 C222,122 214,114 206,116 Z',
        '#f0cba6',
        { dark: 'brown', w: 1.5, s: 2 },
      );
      s.line('M258,152 q-6,12 -14,16 M266,160 q-5,10 -12,16', 'brown', 1.8, { a: 0.7 });
    },
  ],
  cuff: [
    300,
    460,
    (s) => {
      s.shape('M8,460 L62,34 C110,48 200,48 240,34 L292,460 Z', 'lapis', {
        dark: 'night',
        lit: 'sky',
        w: 3.2,
        s: 14,
        da: 0.4,
        in: () => {
          const q = new Path2D();
          for (let j = 0; j < 16; j++)
            for (let i = 0; i < 10; i++) {
              const x = 14 + i * 30 + (j % 2) * 15,
                y = 70 + j * 26;
              for (let k = 0; k < 3; k++) {
                const a = -1.571 + (k * TAU) / 3,
                  cx = x + Math.cos(a) * 5,
                  cy = y + Math.sin(a) * 5;
                q.moveTo(cx + 4, cy);
                q.arc(cx, cy, 4, 0, TAU);
              }
            }
          s.fill(q, 'gold');
          s.line('M96,50 C84,190 76,330 62,460 M206,50 C214,190 226,330 236,460', 'night', 9, {
            a: 0.35,
            soft: true,
          });
          s.line('M150,50 C152,190 150,330 154,460', 'night', 6, { a: 0.3, soft: true });
          s.hatch(ALL, [20, 50, 280, 460], 150, 34, 1.5, 'night', 1.8, { a: 0.6 });
        },
      });
      s.shape(
        'M52,40 C44,18 60,4 78,14 C96,2 114,8 124,18 C140,6 164,6 176,18 C190,6 210,6 224,16 C242,6 258,18 250,40 C240,58 214,52 206,56 C184,64 164,56 150,60 C128,64 112,56 94,58 C78,56 60,58 52,40 Z',
        'white',
        {
          dark: 'grey',
          w: 2.8,
          s: 8,
          da: 0.4,
          in: () => {
            s.hatch(ALL, [50, 6, 252, 58], 70, 10, 1.4, 'grey', 1.3, { a: 0.7 });
            s.line('M84,26 l3,12 M128,30 l2,12 M170,28 l-2,12 M214,28 l-3,12', 'ink', 4.5);
          },
        },
      );
    },
  ],
};
// the game's tiles: golden, round at the corners, the letters navy. The last two are only ruled, until something happens
export const tile = (ch, done) => [
  130,
  130,
  (s) => {
    const g = versal(ch, { k: ch === 'T' ? 0.8 : ch === 'E' ? 0.7 : 0.76, t: 0.17, res: 150 }),
      k = 84,
      x = (130 - g.w * k) / 2,
      b = rr(5, 5, 120, 120, 24);
    s.shape(b, 'white', { dark: 'ochre', w: 3, s: 7, da: 0.3 });
    if (done) {
      const i = rr(13, 13, 104, 104, 18);
      s.fill(i, 'gold');
      s.line(i, 'ink', 1.8);
      s.at(x, 22, k, 0, () => {
        s.line(g.path, 'ink', 0.07);
        s.fill(g.path, 'navy', { rule: 'evenodd' });
        s.clip(
          g.path,
          () => {
            s.line(g.path, 'white', 0.06);
            s.line(g.path, 'navy', 0.034);
          },
          'evenodd',
        );
      });
    } else {
      const i = rr(13, 13, 104, 104, 18);
      s.line(i, 'brown', 1.6, { a: 0.8 });
      s.line('M14,24 H116 M14,106 H116 M14,65 H116 M65,14 V116 M26,14 V116 M104,14 V116', 'red', 0.9, {
        a: 0.7,
      });
      s.line(circ(65, 65, 42), 'brown', 0.9, { a: 0.6 });
      s.at(x, 22, k, 0, () => s.line(g.path, 'ink', 0.03));
    }
  },
];
