/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A patang with a split bamboo spine, bowed cross spar and pasted tissue.
// Every printed sheet is cut at the wing edges, leaving the ribs luminous.
import words from './words.js';
import { PI, min, sin, random, paper, place, line, brush, oval, wash, spray } from './paintbox.js';
import { slab, ray } from './pol.js';
import { ribbons } from './thread.js';

const ink = '#3c1336',
  saffron = '#ffb300',
  rose = '#ba0b43',
  cream = '#fff9d8';
const shape = 'M0-376L432-46Q196 167 25 334L0 358L-25 334Q-196 167-432-46Z';
const bent = 'M-432-46C-238-324 238-324 432-46';
export const shades = {
  sun: ['#ee1740', '#ff481b', '#85215b', '#22246b', '#1d418f', '#922459'],
  pop: ['#ed375c', '#fb6623', '#f59a00', '#bd2070', '#8a0f45', '#f25b20'],
  orbit: ['#273a9a', '#176ca8', '#4a67c8', '#162160', '#230b40', '#3056a6'],
  attract: ['#ff6410', '#f51348', '#d7332f', '#b20837', '#b6262f', '#d73b53'],
  pour: ['#039da1', '#0d839f', '#0b648a', '#0ba19d', '#1c4383', '#075e88'],
};
export function flower(c, x, y, k, pink = false) {
  place(c, x, y, 0, k, () => {
    for (let n = 0; n < 8; n++) {
      c.rotate(PI / 4);
      brush(c, 'M0 0Q-26-22 0-49Q26-22 0 0Z', pink ? '#0b837e' : '#f99411', ink, 2.4);
      brush(c, 'M0-9Q-10-22 0-39Q10-22 0-9Z', cream);
      oval(c, 0, -15, 3, 5, pink ? saffron : rose);
      oval(c, 0, -55, 3.1, 3.1, cream);
    }
    oval(c, 0, 0, 20, 20, rose, 0, cream, 2.4);
    oval(c, 0, 0, 13, 13, saffron);
    oval(c, 0, 0, 8, 8, '#157891');
    oval(c, -2, -2, 4, 3, '#eefff0', -0.7);
  });
}
function fillets(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M-3-378L441-44L405-20L-3-334Z', '#770437e1');
    line(c, 'M3-365L421-46L390-20', cream, 3.7);
    line(c, 'M-3-338L403-29', saffron, 5.4);
    for (let j = 0; j < 21; j++) {
      place(c, 11 + j * 18, -347 + j * 13.65, 0.66, 1, () =>
        brush(c, 'M-9 0L0-6L9 0L0 6Z', j % 3 ? cream : saffron),
      );
    }
    brush(c, 'M0 370L434-44L406-63L0 310Z', '#782050');
    line(c, 'M2 344L421-49', saffron, 5);
    line(c, 'M4 315L406-63', cream, 3.4);
    for (let j = 0; j < 24; j++) {
      place(c, 4 + j * 17, 325 - j * 15.81, -0.73, 1, () =>
        brush(c, 'M-9 0L0-6L9 0L0 6Z', j % 3 ? saffron : cream),
      );
    }
    c.restore();
  }
}
function tissue(c, inks) {
  c.save();
  c.clip(new Path2D(shape));
  slab(c, -435, -384, 870, 750, wash(c, 84, -310, -35, 234, ...inks));
  brush(c, 'M0-376L-432-46L0 348Z', '#ffefa125');
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M432-46L0-376V-228Q242-236 432-46Z', '#ff9f157a');
    brush(c, 'M0-376L3-246L208-198Z', '#ffe63d58');
    brush(c, 'M439-44L12-14L16-20Z', '#f7d0889d');
    brush(c, 'M0 352L224 136L0 226Z', '#47065783');
    brush(c, 'M0 226L380-10L0 274Z', '#f21d5470');
    brush(c, 'M431-46L226 105L284 1L232-154Z', '#8e114768');
    line(c, 'M0-366L46-242L0-182', '#ffe79d90', 3);
    c.restore();
  }
  // Printed flecks and uneven fibrous streaks catch light along the folds.
  const r = random(725);
  spray(c, r, 2180, -430, -378, 862, 720, '#fff9dc45', 2.3);
  spray(c, r, 1580, -430, -378, 862, 720, '#2a0a4940', 1.8);
  for (let j = 0; j < 74; j++) {
    const x = r() * 796 - 398,
      y = -340 + r() * 642;
    ray(c, x, y, x + r() * 92 - 27, y + 12 - r() * 18, '#fff4cb4b', r() * 1.4 + 0.48);
  }
  fillets(c);
  brush(c, 'M-32-364L0-389L35-358L2-320Z', ink);
  line(c, bent, '#690827b3', 21);
  line(c, bent, '#d77c2a', 11);
  line(c, bent, '#fff9b2', 4.3);
  ray(c, 0, -376, 0, 345, '#3d073da9', 15);
  ray(c, -2, -376, -2, 345, '#feb047', 8);
  ray(c, -4, -376, -4, 345, '#fff6bc', 2);
  brush(c, 'M-52 314L0 250L52 314L0 366Z', '#ed142e', ink, 4);
  line(c, 'M-43 311L0 261L43 311', cream, 5);
  for (const x of [-1, 1]) {
    c.save();
    c.scale(x, 1);
    brush(c, 'M358-74L424-68L440-37L382 4Z', ink);
    line(c, 'M395-75L399-14M373-80L388 1', saffron, 3.7);
    c.restore();
  }
  c.restore();
  line(c, shape, ink, 6);
  line(c, shape, '#faae4b', 2.3);
  brush(c, 'M-8 331L-69 389L0 380L69 389L8 331Z', rose, ink, 4);
  brush(c, 'M0 329L-30 384L26 384Z', saffron);
  ray(c, 0, 337, 0, 380, cream, 3);
}
// Broad hand-cut lettering follows the two colours, with its own narrow keyline.
function letter(c, text, y, w, h) {
  if (!text) return;
  c.save();
  c.font = '400 150px "Kumar One"';
  c.textAlign = 'center';
  const m = c.measureText(text),
    cap = m.actualBoundingBoxAscent || 117;
  const k = min(1.15, w / m.width);
  c.translate(0, y);
  c.scale(k, min(h / cap, k * 1.44));
  c.lineWidth = 13;
  c.strokeStyle = ink;
  c.strokeText(text, 2, 9);
  c.fillStyle = ink;
  c.fillText(text, 2, 9);
  c.lineWidth = 9;
  c.strokeText(text, 0, 0);
  c.fillStyle = wash(c, 0, -cap, 0, 7, '#ffffd9', '#ffed9d', '#ffbe41');
  c.fillText(text, 0, 0);
  c.lineWidth = 1.4;
  c.strokeStyle = '#ffefa7';
  c.strokeText(text, 0, 0);
  c.restore();
}
let nameKite;
function cover(c) {
  tissue(c, shades.sun);
  const [first, ...rest] = String(words.name || '')
    .trim()
    .split(/\s+/);
  const last = rest.join(' ');
  for (const i of [-1, 1]) {
    flower(c, 330 * i, -45, 0.78, true);
    flower(c, 125 * i, -194, 0.55);
    place(c, 57 * i, 209, PI * 0.31 * i, 0.86, () =>
      brush(c, 'M0-26Q-27 2 0 39Q24 4 0-26Z', saffron, ink, 3),
    );
  }
  flower(c, 0, -264, 1.11);
  flower(c, 0, 232, 0.94, true);
  line(c, 'M-226 3Q0 14 226 3', '#ffbf2d', 4);
  line(c, 'M-205 9Q0 23 205 9', cream, 2);
  if (last) {
    letter(c, first, -23, 575, 123);
    letter(c, last, 126, 401, 107);
  } else letter(c, first, 32, 522, 132);
}
export function sheet(draw, d) {
  return paper(
    884,
    790,
    (c) => {
      c.translate(442, 390);
      draw(c);
    },
    d,
  );
}
export function hero(c, s) {
  // Keep one print through every gust and turn. Its backing need only
  // match the sharpness of the sky that receives it.
  nameKite ??= sheet(cover, s.low ? 0.68 : 1.21);
  place(c, 0, 347, 0, 1, () => ribbons(c, s.t));
  c.drawImage(nameKite, -442, -390, 884, 790);
}
const motifs = [
  ['#fa382f', '#ffbe19'],
  ['#56258f', '#dd357f'],
  ['#f09104', '#fff3a1'],
  ['#087e87', '#07b9bb'],
  ['#ea0b5f', '#fe6630'],
  ['#393375', '#fbca35'],
];
export function small(c, x, y, k, a, n, t) {
  const inks = motifs[n % motifs.length];
  place(c, x, y, a, k, () => {
    const z = sin(t * 4 + x * 0.1) * 7;
    brush(c, 'M0-47L52-6L0 41L-52-6Z', inks[0], ink, 1.8);
    brush(c, 'M0-46L52-6L0 41L-14 27Z', inks[1]);
    brush(c, n % 2 ? 'M-26-25L26 18L16 28L-36-17Z' : 'M-51-6L51-6L24 21H-20Z', n % 2 ? cream : inks[0]);
    brush(c, 'M0 34L14 48H-14Z', inks[0], ink, 1.1);
    line(c, 'M-50-6Q0-54 50-6M0-45V40', '#592534', 1.3);
    line(c, 'M-48-7Q0-53 49-6', cream, 0.72);
    c.beginPath();
    c.moveTo(0, 41);
    c.bezierCurveTo(0, 64, z - 22, 65, z - 14, 81);
    c.lineWidth = 3;
    c.strokeStyle = inks[0];
    c.stroke();
  });
}
export function face(c, colours) {
  tissue(c, colours);
  for (const x of [-1, 1]) {
    place(c, x * 306, -46, 0, 0.87, () => flower(c, 0, 0, 1));
  }
  for (const y of [-252, 240]) flower(c, 0, y, 0.8, true);
}
