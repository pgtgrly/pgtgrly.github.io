/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last compartment opens onto a moonlit garden. It has one keeper.
import { sin, cos, random, paper, place, oval, wash, bloom, brush, line } from './paintbox.js';
import {
  black,
  dark,
  tarnish,
  amber,
  gleam,
  light,
  brass,
  lacquer,
  steel,
  disc,
  ring,
  flower,
  leaf,
  stone,
  rim,
  screw,
  rubbed,
  latch,
  shine,
} from './gild.js';
import { knuckle } from './wheelwork.js';
const arch = 'M-257 196V-27Q-257-248 0-248Q257-248 257-27V196Q257 232 221 232H-221Q-257 232-257 196Z';
function walls(c, r, front) {
  const wall = new Path2D();
  const x0 = -258,
    y0 = front ? 88 : 22;
  wall.moveTo(x0, y0);
  for (let x = x0; x < 258;) {
    const h = front ? 14 + r() * 67 : 24 + r() * 107;
    const w = 26 + r() * 46;
    const y = y0 - h;
    wall.lineTo(x, y);
    wall.lineTo(x + w * 0.61, y - r() * 42);
    wall.lineTo(x + w, y);
    wall.lineTo(x + w, y0);
    x += w;
  }
  wall.lineTo(258, 244);
  wall.lineTo(x0, 244);
  wall.closePath();
  brush(c, wall, front ? '#152540' : '#445576', front ? '#1a1d37' : '#6973ab', 4);
  c.save();
  c.clip(wall);
  for (let i = 0; i < 67; i++) {
    c.fillStyle = i % 2 ? '#ffc35e' : '#fff7ba';
    c.fillRect(-242 + r() * 485, 29 + r() * 101 - (front ? 49 : 116), 4 + r() * 7, 8 + r() * 12);
  }
  c.restore();
}
function garden(c) {
  c.translate(348, 314);
  const g = brass(c, -204, -258, 297, 245);
  const frame =
    'M-296 227V-44Q-296-253-57-268Q-14-267 0-298Q20-269 59-266Q293-255 293-44V227Q253 267 185 267H-185Q-252 267-296 227Z';
  rim(c, frame, g, g, 20);
  rim(c, arch, black, steel(c, -74, -224, 156, 185), 16);
  c.save();
  c.clip(new Path2D(arch));
  c.fillStyle = wash(c, -48, -208, 0, 109, '#061730', '#244076', '#9786c1', '#ef9583', '#ffa251');
  c.fillRect(-274, -258, 548, 520);
  const r = random(31749);
  for (let i = 0; i < 158; i++)
    disc(c, r() * 1.8 + 0.7, i % 5 ? '#f4f1b0' : '#ffddf5', null, 0, r() * 496 - 248, -240 + r() * 221);
  disc(c, 131, bloom(c, 0, -116, 131, '#ffdb77d1', '#f4c28f50', '#ffc69600'), null, 0, 0, -116);
  disc(c, 46, '#fffeda', null, 0, 0, -116);
  walls(c, r, false);
  walls(c, r, true);
  brush(c, 'M-230 209V66H230V244H-230Z', wash(c, 0, 78, 0, 220, '#0a3548', '#0a1a2f', '#262443'));
  for (let i = 0; i < 45; i++) {
    c.fillStyle = i % 3 ? '#6a7c88' : '#ffc994';
    c.fillRect(-65 + r() * 113, 81 + r() * 125, r() * 51, 1.2);
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const branch =
      'M288-113Q221-88 210-20Q173 2 157-34Q156-47 161-58Q142-43 153-9L126-9Q169 7 201-1Q172 31 174 76H237Q227-7 241-64Q236-137 313-103Z';
    brush(c, branch, '#0f202b');
    for (let i = 0; i < 54; i++) {
      const x = 126 + r() * 124,
        y = -128 + r() * 76;
      oval(c, x, y + (x - 195) * -0.46, 29, 32, i % 4 ? '#083740' : '#0b4e53');
    }
    for (let i = 0; i < 88; i++) {
      const x = 85 + r() * 169,
        y = -158 + r() * 94;
      oval(c, x, y + (x - 195) * -0.37, 4, 9, i % 3 ? '#157171' : '#0c5a62', -1 + r() * 2);
    }
    brush(c, 'M93 66Q123 36 175 78Q229 9 262 39V235H46Z', '#102531');
    for (let i = 0; i < 58; i++) {
      const x = 111 + r() * 149,
        y = 42 + r() * 163;
      oval(c, x, y, 8, 19, i % 3 ? '#103e47' : '#146066', -1 + r() * 2);
      if (i % 6 === 0) flower(c, x, y, 16, 5);
    }
    c.restore();
  }
  const cushion =
    'M-174 106 Q-170 127-118 125Q0 107 118 125Q163 127 181 106Q168 148 162 156Q172 166 180 198Q140 177 118 187Q0 222-133 184Q-156 178-177 198Q-175 161-163 154Z';
  rim(c, cushion, wash(c, 0, 120, 0, 203, '#ad2335', '#e04638', '#8a1d2b', '#4f1326'), g, 10);
  line(c, 'M-165 156Q0 184 167 156', amber, 5);
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    leaf(c, 75, -272, 0.5, 0.83, 1);
    leaf(c, 179, -234, 0.98, 0.87, -1);
    stone(c, 183, -209, 18);
    stone(c, 264, -133, 13, 'blue');
    knuckle(c, 283, -37, 125, 44);
    knuckle(c, 283, 146, 137, 44);
    screw(c, 266, 230, 16, 0.25);
    flower(c, 194, 247, 43, 10, false);
    c.restore();
  }
  rim(c, 'M-294 249H291L326 277H-325Z', g, g, 9);
  line(c, 'M-288 258H288', tarnish, 4);
  flower(c, 0, -260, 51, 8);
}
function shutter(c) {
  c.translate(1, 278);
  const g = brass(c, 19, -254, 205, 221);
  const leafShape = 'M9 191V-27Q9-239 253-239V223H46Q9 223 9 191Z';
  rim(c, leafShape, lacquer(c, -68, -144, 131, 224), g, 12);
  rim(c, 'M33 182V-13Q33-189 222-207V190H38Z', steel(c, -45, -153, 122, 198), g, 8);
  rim(c, 'M49 174V-2Q49-174 209-189V174Z', lacquer(c, 18, -88, 143, 104), g, 6);
  c.save();
  c.clip(new Path2D(leafShape));
  rubbed(c, 17, -248, 244, 477, 0.84);
  c.restore();
  leaf(c, 163, -9, -1.67, 0.89);
  leaf(c, 161, -10, -2, 0.79, -1);
  leaf(c, 171, -26, 1.48, 0.96);
  leaf(c, 158, -14, 1.99, 0.93, -1);
  for (let y = -188; y <= 212; y += 34) screw(c, 237, y, 7, y * 0.06);
  for (const y of [198, -67]) screw(c, 27, y, 10, 0.72);
  const handle = brass(c, 136, -32, 174, 37);
  disc(c, 60, handle, dark, 7, 168, -1);
  disc(c, 46, lacquer(c, 126, -54, 207, 42), dark, 4, 168, -1);
  ring(c, 33, 22, dark, 168, 31);
  ring(c, 33, 15, g, 168, 31);
  flower(c, 168, -3, 31, 9);
  for (const y of [-36, 145]) {
    const piece = new Path2D();
    piece.roundRect(2, y - 17, 97, 34, [9]);
    rim(c, piece, g, g, 6);
    stone(c, 79, y, 13, 'blue');
  }
}
function sleeper(c) {
  c.translate(148, 143);
  const ginger = wash(c, -71, -57, 0, 57, '#fff5c1', '#ffbe58', '#e77332', '#933624');
  oval(c, -12, 38, 98, 17, '#3c102074');
  oval(c, -16, 9, 75, 38, ginger, -0.18, dark, 4);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(-74 + i * 21, 4 - i * 6);
    c.rotate(-0.15);
    brush(c, 'M-6-7L8-14L4 14Z', tarnish);
    c.restore();
  }
  const face = 'M-4-40L-16-90L26-64Q45-70 65-58L105-86L93-34Q112 18 53 22Q-17 22-4-40Z';
  rim(c, face, ginger, amber, 5);
  brush(c, 'M-3-75L16-60L2-48Z M76-55L95-68L87-44Z', '#963733');
  brush(c, 'M21-61L31-45L33-65L45-43L52-64L59-47L64-57Q40-75 21-61Z', tarnish);
  oval(c, 39, -5, 34, 21, '#ffdf98');
  brush(c, 'M33-13L49-13Q42-1 33-13Z', dark, dark, 2);
  line(c, 'M41-6Q35 1 29-3M41-6Q48 3 55-4', dark, 2.8);
  for (const x of [4, 58]) {
    oval(c, x, 30, 27, 16, '#ffdd93', 0, dark, 4);
    line(c, `M${x - 5} 40v-9m11 9v-9`, tarnish, 2);
  }
  for (let i = -1; i <= 1; i++) {
    line(c, `M12 -5l-34 ${i * 11}M71 -5l34 ${i * 11}`, '#ffefb2', 2.8);
  }
}
const hinge = latch(0.93);
let art;
function prepare(s) {
  if (art) return;
  const d = s.low ? 0.78 : 1.15;
  art = {
    wall: paper(696, 628, garden, d),
    leaf: paper(263, 538, shutter, d),
    cat: paper(296, 207, sleeper, d),
  };
}
function project(c, angle, lean, n) {
  const width = 263;

  const tile = art.leaf;
  for (let i = 0; i < n; i++) {
    const from = i / n,
      to = (i + 1) / n;
    const a = 1 / (1 - from * lean),
      b = 1 / (1 - to * lean);
    const x = width * angle * from * a,
      y = width * angle * to * b;
    const dst = Math.abs(y - x);
    const k = (a + b) * 0.5;
    c.drawImage(tile, tile.width * from, 0, tile.width / n, tile.height, x, -278 * k, dst + 0.75, 538 * k);
  }
}
export const vault = {
  prepare,
  tap(s) {
    hinge.turn(s);
  },
  draw(s) {
    prepare(s);
    const { c, t, calm } = s,
      k = hinge.value(s);
    c.drawImage(art.wall, -348, -314, 696, 628);
    if (k > 0.06) {
      const wave = (calm ? 0.36 : sin(t * 2.2)) * 0.33;
      const breathe = calm ? 0 : cos(t * 2.7) * 2;
      c.save();
      c.translate(-12, 97 + breathe);
      place(c, -61, 14, wave, 1, () => {
        line(c, 'M0 0Q-64 35-65-44Q-65-69-85-56', dark, 27);
        line(c, 'M0 0Q-64 35-65-44Q-65-69-85-56', '#eb822e', 19);
        line(c, 'M-65-44Q-65-69-85-56', gleam, 18);
      });
      c.drawImage(art.cat, -148, -143, 296, 207);
      if (k < 0.77 || (!calm && cos(2.27 * t) > 0.98))
        line(c, 'M6-28Q13-17 28-27M58-27Q71-19 81-26', dark, 5);
      else
        for (const x of [15, 69]) {
          disc(c, 10, black, gleam, 2, x, -28);
          disc(c, 3, light, null, 1, x - 2, -32);
        }
      c.restore();
      shine(c, -21, -97, 14, calm ? 0.74 : 0.64 + 0.35 * sin(t * 2));
    }
    const a = k * 2.02;
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(-261, 0);
      const flat = cos(a);
      if (flat < 0) c.scale(-1, 1);
      const angle = Math.abs(flat),
        lean = sin(a) * 0.109;
      if (k === 0) c.drawImage(art.leaf, 0, -278, 263, 538);
      else if (k === 1) {
        // The open perspective is fixed. Save it once and share the same
        // narrow page between the two mirrors while the cat stirs.
        art.open ??= paper(
          136,
          606,
          (q) => {
            q.translate(0, 312);
            project(q, angle, lean, 67);
          },
          s.low ? 0.78 : 1.15,
        );
        c.drawImage(art.open, 0, -312, 136, 606);
      } else project(c, angle, lean, 19);
      const end = (263 * Math.abs(flat)) / (1 - sin(a) * 0.109);
      c.fillStyle = dark;
      c.fillRect(end - 3, -239, 6, 467);
      c.restore();
    }
    shine(c, -91, -36, 38, k > 0.1 ? 0 : calm ? 0.57 : 0.5 + 0.4 * sin(t * 2.51));
  },
};
