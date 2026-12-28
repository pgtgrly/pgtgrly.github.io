/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio mixes the pigment with a toothed comb. Each coloured film
// echoes the outline of the previous one, right down to Fetch's tail.
import { border, flecks, metal } from './illuminate.js';
import { brush, line, min, oval, place, wash } from './paintbox.js';
const gold = '#ffdf87',
  navy = '#081c33',
  ivory = '#ffefc6',
  teal = '#145468';
const amber = '#ff8137';
const orange = (c) => wash(c, -152, 0, 160, -98, '#9a2719', '#fa551a', '#ffa835', '#ff6123', '#981e1c');

function wire(c, shape, width, bright = gold) {
  line(c, shape, navy, width + 12);
  line(c, shape, bright, width);
  line(c, shape, ivory, width * 0.22);
}
function eye(c, x, y, k) {
  oval(c, x, y, 17 * k, 40 * k, '#5cdbce', 0, navy, 4);
  oval(c, x, y - 3 * k, 13 * k, 34 * k, '#fff5c9');
  oval(c, x + k, y - 14 * k, 7 * k, 13 * k, '#fffeec');
}
function botch(c) {
  wire(c, 'M-31 -82L-52 -143L-113 -135L-132 -191', 12);
  oval(c, -132, -192, 24, 24, orange(c), 0, navy, 7);
  oval(c, -139, -202, 7, 5, ivory, -0.9);
  const foot = 'M-30 192C-24 285 -116 308 -123 276Q-131 251 -92 230L-84 180Z';
  brush(c, foot, orange(c), navy, 9);
  wire(c, 'M-106 246Q-81 258 -76 278', 6);
  brush(c, 'M32 187C39 273 117 315 138 271Q144 244 101 225L86 166Z', orange(c), navy, 9);
  wire(c, 'M123 238Q96 247 93 270', 7);
  const torso = 'M-79 76C-173 211 -66 251 49 228C130 211 109 139 73 77Z';
  brush(c, torso, orange(c), navy, 12);
  line(c, 'M-84 94Q-153 264 65 210', gold, 6);
  oval(c, 2, 184, 44, 26, teal, -0.1, navy, 8);
  for (let i = 0; i < 3; i++) oval(c, -19 + i * 19, 187 - i * 2, 4, 10, ivory, -0.2);
  for (const side of [-1, 1]) {
    oval(c, side * 153, 7, 24, 46, orange(c), 0, navy, 9);
    oval(c, side * 154, 3, 10, 26, gold);
  }
  const head =
    'M-150 22C-170 -90 -72 -151 28 -134C171 -117 169 -42 155 45C145 124 63 156 -45 132C-114 118 -143 84 -150 22Z';
  line(c, head, gold, 18);
  brush(c, head, orange(c), navy, 11);
  line(c, 'M-119 -75C-57 -141 76 -138 119 -56', ivory, 6);
  line(c, 'M-134 15C-126 88 -26 126 33 121', gold, 7);
  const face = 'M-98 35C-122 -57 -46 -94 54 -80C137 -69 148 -19 128 51C95 132 -77 119 -98 35Z';
  brush(c, face, wash(c, -2, -108, 0, 118, '#227985', navy, '#072134'), navy, 12);
  line(c, face, '#fbb44c', 4);
  line(c, 'M-72 -15Q-63 -57 -6 -59', '#65bfc0', 5);
  eye(c, 0, 11, 1);
  eye(c, 78, 10, 1);
  oval(c, -44, 50, 17, 6, '#de6241');
  oval(c, 103, 47, 12, 5, '#de6241');
  wire(c, 'M-91 153Q-164 182 -152 133L-162 94', 25, teal);
  oval(c, -163, 73, 37, 41, orange(c), 0, navy, 10);
  wire(c, 'M-183 56Q-172 76 -150 74', 6);
}
function fetch(c) {
  wire(c, 'M112 160L156 198L209 153L181 111L228 40', 9);
  oval(c, 228, 40, 16, 16, amber, 0, navy, 6);
  const milk = wash(c, 42, -153, -40, 210, '#ffffff', '#ffdb9b', '#fffada', '#f6c383');
  brush(c, 'M-61 54C-137 191 -11 275 143 212C178 181 152 70 23 36Z', milk, navy, 12);
  oval(c, 121, 164, 40, 55, teal, -0.27, navy, 7);
  line(c, 'M91 160Q180 117 118 207', gold, 4.4);
  oval(c, 73, 220, 64, 34, milk, -0.1, navy, 11);
  line(c, 'M48 227L48 239M67 227L67 245', '#a55e36', 5);
  oval(c, -8, 176, 33, 62, milk, -0.24, navy, 10);
  oval(c, -8, 223, 50, 27, milk, -0.12, navy, 10);
  line(c, 'M-39 223L-39 238M-19 225L-19 242', '#a55e36', 5);
  brush(c, 'M-111 74Q-3 145 88 51L84 99Q-25 178 -116 110Z', orange(c), navy, 8);
  oval(c, -45, 131, 20, 24, gold, 0, navy, 6);
  const head = 'M-117 52Q-206 -143 -11 -131C94 -129 146 -78 120 21C92 117 -58 117 -117 52Z';
  line(c, head, gold, 20);
  brush(c, head, milk, navy, 12);
  line(c, 'M-97 -105C-76 -83 -32 -129 25 -108', '#deac76', 6);
  const face = 'M-132 -25Q-125 -87 -40 -77Q47 -71 34 10Q12 67 -84 50Q-135 44 -132 -25Z';
  brush(c, face, wash(c, -57, -85, -26, 24, '#167c83', navy), navy, 8);
  eye(c, -97, -18, 0.59);
  eye(c, -40, -15, 0.65);
  oval(c, -109, 47, 64, 38, milk, 0.24, navy, 8);
  oval(c, -151, 24, 27, 20, navy, -0.23);
  oval(c, -156, 18, 9, 5, '#9bdad4', -0.3);
  line(c, 'M-128 66Q-88 79 -82 47', navy, 6);
  const ear = 'M61 -87C110 -185 233 26 143 87C102 109 59 74 71 6Q86 -59 61 -87Z';
  brush(c, ear, wash(c, 43, -67, 154, 81, '#19505f', '#2aaeae', teal), navy, 10);
  line(c, 'M90 -82C105 -42 67 53 117 63Q164 66 157 10', gold, 5);
  line(c, 'M120 -47Q102 8 127 26', '#b8efc8', 5);
}
function rake(c) {
  const wood = metal(c, 357, 702, 644, 904);
  wire(c, 'M341 767Q379 732 431 734M650 752Q610 739 573 734', 21, teal);
  for (let i = -6; i <= 6; i++) {
    const x = 500 + 19 * i;
    wire(c, 'M' + x + ' 803v91', 7);
  }
  brush(c, 'M369 833V783Q369 765 389 765H611Q631 766 631 783V833Z', wood, navy, 9);
  line(c, 'M387 811H613', navy, 7);
  for (let i = -1; i <= 1; i++) oval(c, 500 + 70 * i, 789, 8, 8, navy);
  oval(c, 426, 737, 34, 43, orange(c), 0, navy, 10);
  oval(c, 577, 740, 36, 40, ivory, 0, navy, 9);
  line(c, 'M571 711L572 734M592 714L594 733', '#b57130', 5);
}
export function studio(c, w, h) {
  flecks(c, w, h);
  const unit = min(w, h);
  place(c, w / 2, h / 2, 0, unit / 1000, () => {
    c.translate(-500, -500);
    brush(
      c,
      'M74 802Q228 889 432 888Q722 945 929 741Q822 990 488 939C235 930 174 912 74 802Z',
      '#052838bc',
      gold,
      4,
    );
    place(c, 266, 612, -0.17, 1.01, () => botch(c));
    place(c, 731, 658, 0.16, 1.01, () => fetch(c));
    rake(c);
  });
  border(c, w, h);
}
