/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pleated paper globes. Stamped letters and wooden collars move with the silk, tassels lag behind.
import { paper, oval, line, brush, wash, bloom, spray, random, sin, cos, place } from './paintbox.js';
// Even at the widest stop a puppet's frame is less than a screen wide.
// The smaller display budget can sample these panels directly. Keep text,
// medallions and the small hanging lamps on their own sharper stamps.
export const low = document.documentElement.hasAttribute('data-low-power');
export function panel(w, h, paint, detail) {
  return paper(w, h, paint, low ? 0.78 : detail);
}
const tones = [
  ['#fffad2', '#ffdb65', '#ff8335', '#eb3224', '#8f103a'],
  ['#fffde9', '#ffeb94', '#ffb32e', '#fc5e20', '#952437'],
  ['#fff1c9', '#ffc984', '#ff6e51', '#e12547', '#700c52'],
  ['#f1ffed', '#afffe2', '#28d7b7', '#027f91', '#293461'],
  ['#fffacd', '#e7e1fe', '#ab87ff', '#715dcc', '#221858'],
];
export const edging = '#ffc351';
export const vermilion = '#852039';
export const ember = '#ffbf51';
export function light(c, x, y, d, tone = 0, a = 1) {
  c.save();
  c.globalAlpha *= a;
  c.drawImage(halos[tone], x - d, y - d, d * 2, d * 2);
  c.restore();
}
const halos = ['#ff771e', '#ffbd43', '#ff4367', '#4bd8dd', '#9e77f8'].map((gold) =>
  paper(150, 150, (c) => {
    oval(c, 75, 75, 75, 75, bloom(c, 75, 75, 75, gold + 'e7', gold + '62', gold + '1e', gold + '00'));
  }),
);
function globe(tone, density = 1.84) {
  const f = tones[tone],
    r = random(803 + tone);
  const body = new Path2D(
    'M-21 -48C-36 -44 -48 -26 -48 -1C-48 22 -38 42 -21 48Q0 52 21 48C39 42 48 22 48 -1C48 -24 37 -43 21 -48Q0 -53 -21 -48',
  );
  return paper(
    112,
    130,
    (c) => {
      c.translate(56, 65);
      c.save();
      c.clip(body);
      brush(c, body, bloom(c, 1, -3, 53, ...f));
      const rays = new Path2D();
      for (let i = -8; i <= 8; i++) {
        const y = i * 5.45;
        rays.moveTo(-52, y);
        rays.quadraticCurveTo(0, y + 10, 52, y);
      }
      line(c, rays, '#570c3596', 1.11);
      c.translate(0, 1.12);
      line(c, rays, '#ffebb496', 0.64);
      c.translate(0, -1.12);
      const hoops = new Path2D();
      for (let i = -4; i <= 4; i++) {
        const x = sin(i * 0.315) * 49;
        hoops.moveTo(x * 0.37, -49);
        hoops.bezierCurveTo(x * 1.23, -30, x * 1.23, 30, x * 0.37, 49);
      }
      line(c, hoops, '#780e2527', 0.79);
      spray(c, r, 650, -48, -49, 96, 98, '#57192837', 0.55);
      spray(c, r, 350, -48, -49, 96, 98, '#fff8bb8a', 0.7);
      brush(
        c,
        'M-48 -9Q-44 19 -36 21Q-27 26 -15 2Q-32 17 -48 -9 M48 -9Q44 19 36 21Q27 26 15 2Q32 17 48 -9',
        '#ffed944c',
      );
      c.restore();
      line(c, body, '#f78930', 0.74);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(1, side);
        brush(
          c,
          'M-24 44Q0 49 24 44L21 53Q0 57 -21 53Z',
          wash(c, -21, 44, 21, 44, '#431634', '#a83830', '#651f20', '#2e1331'),
          edging,
          0.95,
        );
        line(c, 'M-23 48Q0 52 23 48 M-21 51Q0 55 21 51', edging, 0.85);
        for (let i = -2; i <= 2; i++) oval(c, i * 7, 47, 1.06, 0.7, '#ffea9a');
        c.restore();
      }
      brush(c, 'M-5 -56L-2 -61H2L5 -56Z', '#832226', edging, 0.9);
      oval(c, 0, 57, 4.3, 3.2, edging, 0, '#6a152b');
    },
    density,
  );
}
const lamps = [];
const large = [];
const fringe = paper(
  38,
  56,
  (c) => {
    c.translate(19, 0);
    line(c, 'M0 0V16', edging, 1.85);
    brush(
      c,
      'M-3 13Q-4 29 -11 45Q-3 51 12 47Q5 28 3 12Z',
      wash(c, -8, 34, 10, 32, '#be1233', '#ff6424', '#ffb831', '#d42146'),
      vermilion,
      0.7,
    );
    line(c, 'M-2 16Q-1 27 -6 47M1 13Q1 25 2 49M2 17Q6 34 7 48', edging, 0.67);
    oval(c, 0, 10, 5.7, 4.8, bloom(c, 1, 9, 5, '#fffdb9', '#ff9926', '#7a0d2a'), 0, edging, 1.2);
  },
  1.62,
);
export function hang(c, x, y, r, a, ink, swish = 0, tone = 0, tassel = true) {
  place(c, x, y, a, r / 56, () => {
    if (tassel) place(c, 0, 57, swish, 1, () => c.drawImage(fringe, -19, 0, 38, 56));
    const image = r > 132 ? (large[tone] ??= globe(tone, 3.53)) : (lamps[tone] ??= globe(tone));
    c.drawImage(image, -56, -65, 112, 130);
    if (ink) ink(c);
  });
}
export function tassel(c, x, y, swish, k) {
  place(c, x, y, swish, k, () => c.drawImage(fringe, -19, 0, 38, 56));
}
export function tide(t, phase) {
  return sin(1.34 * t + phase) * 0.61 + cos(1.97 * t + phase * 1.3) * 0.39;
}
