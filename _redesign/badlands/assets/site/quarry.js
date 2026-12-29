/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* Agate around a hollow seam. The rock bed and its many inward-pointing
   crystals are cut once. The boring head travels on the exposed screw. */
import { PI, TAU, sin, cos, ease, place, random, spray, line, brush, oval, wash, bloom } from './paintbox.js';
import {
  brass,
  aqua,
  night,
  butter,
  bone,
  bolt,
  stripe,
  ring,
  drum,
  lamp,
  steel,
  rust,
  box,
  beam,
  meter,
  pipe,
  star,
} from './workshop.js';
const shale = '#462431';
function crystal(c, x, y, h, w, a, light) {
  place(c, x, y, a, 1, () => {
    c.scale(w, h);
    const body = light ? '#39cfcb' : '#12709e';
    const edge = light ? '#88fbe0' : '#47bfe0';
    const shadow = light ? '#338b9e' : '#27426c';
    const dark = light ? '#27577a' : '#1e3254';
    const top = light ? '#f5ffd0' : '#a6f4fc';
    brush(c, 'M-.48 .03L-.48-.73L-.08-1L.51-.71L.48 0Z', body);
    brush(c, 'M-.48-.73L-.08-1L.51-.71L.12-.57Z', edge);
    brush(c, 'M-.48-.73L-.08-1L.12-.57Z', top);
    brush(c, 'M.12-.57L.51-.71L.48 0L.09 .03Z', shadow);
    brush(c, 'M.21-.34L.49-.58L.48 .02L.09 .03Z', dark);
    brush(c, 'M-.48-.73L-.36-.63L-.31-.13L-.44-.25Z', edge);
    brush(c, 'M-.12-.24L-.22-.37L-.27-.62L-.05-.56Z', '#ffffff5c');
    brush(c, 'M-.28-.18L.11-.32L.39-.16L.48 0L-.48 .03Z', '#18396655');
  });
}
export function mineral(c, radius, seed, edge) {
  const rand = random(seed);
  const pts = [];
  for (let i = 0; i < 44; i++) {
    const a = (TAU * i) / 44;
    const r = radius * (0.89 + sin(a * 4) * 0.05 + sin(a * 7 + 0.8) * 0.04 + rand() * 0.091);
    pts.push([a, r]);
  }
  function outline(k, n) {
    const path = new Path2D();
    for (const [a, r] of pts) {
      const h = r * k + rand() * n;
      path.lineTo(h * cos(a), h * sin(a) * 0.81);
    }
    path.closePath();
    return path;
  }
  const crust = outline(1, 12);
  c.save();
  c.translate(11, 41);
  brush(c, crust, shale, night, 13);
  c.restore();
  brush(c, crust, wash(c, -120, -212, 60, 243, '#f7a34d', '#e16b34', '#b94529', '#80312b'), night, 7);
  for (let j = 0; j < 44; j++) {
    const [a, r] = pts[j],
      [b, s] = pts[(j + 1) % 44];
    c.fillStyle = j % 3 ? '#f5ab5960' : '#ffeaab82';
    c.beginPath();
    c.moveTo(cos(a) * r, 0.81 * sin(a) * r);
    c.lineTo(cos(b) * s, 0.81 * sin(b) * s);
    c.lineTo(cos(a - 0.036) * r * 0.69, 0.81 * sin(a - 0.036) * r * 0.69);
    c.closePath();
    c.fill();
  }
  c.save();
  c.clip(crust);
  spray(c, rand, 760, -radius, -radius * 0.84, 2 * radius, 1.7 * radius, '#411f2a59', 3.5);
  spray(c, rand, 760, -radius, -radius * 0.84, 2 * radius, 1.7 * radius, '#ffe58b79', 2.9);
  c.restore();
  const layers = [
    '#692636',
    '#ffddb3',
    '#ec864c',
    '#ffc765',
    '#983d33',
    '#fee894',
    '#bd442d',
    '#431f33',
    '#eb7750',
    '#ecaa71',
    '#654960',
    '#89d3c7',
    '#27598d',
    '#b6ffd9',
    '#338b8c',
    '#0f2d4c',
  ];
  for (let i = 0; i < layers.length; i++) {
    const k = 0.87 - 0.0167 * i - 0.019 * sin(i * 0.34);
    brush(c, outline(k, 7), layers[i]);
  }
  const cavity = outline(0.67, 7);
  brush(c, cavity, bloom(c, 66, 50, radius * 0.77, '#172741', '#081a33', '#297792'), edge, 5);
  c.save();
  c.clip(cavity);
  for (let j = 0; j < 33; j++) {
    const a = (j * TAU) / 33;
    const h = radius * (0.19 + rand() * 0.264);
    crystal(
      c,
      cos(a) * radius * 0.703,
      sin(a) * radius * 0.57,
      h,
      37 + rand() * 57,
      a - PI / 2 + 0.1 * (rand() - 0.5),
      j % 3,
    );
  }
  for (let j = 0; j < 39; j++) {
    const a = (j * TAU) / 39;
    const h = radius * (0.06 + rand() * 0.21);
    crystal(
      c,
      cos(a) * radius * 0.684,
      sin(a) * radius * 0.548,
      h,
      19 + rand() * 57,
      a - PI / 2 + 0.38 * (rand() - 0.5),
      j % 3 === 0,
    );
  }
  for (let j = 0; j < 29; j++) {
    const a = rand() * TAU;
    star(c, cos(a) * radius * 0.485, sin(a) * radius * 0.401, j % 5 === 0 ? 16 : 7, j % 2 ? aqua : bone);
  }
  c.restore();
}
// The carriage hangs from the left strut. Its sloping end terminates at
// the screw pivot. A hydraulic hose and a steel return loop run behind it.
function rack(c) {
  c.translate(389, 9);
  pipe(c, 'M-407 137Q-533 69-482-67C-466-126-540-296-431-301', 13, brass);
  pipe(c, 'M-433-212Q-504-367-273-359', 9, aqua);
  beam(c, -414, -283, -245, -397, 74, brass);
  beam(c, -423, -189, -245, -395, 34, aqua);
  box(c, -445, -302, 69, 542, 11, steel(c, -446, 0, -374, 0), night, 6);
  box(c, -428, -243, 31, 396, 8, night);
  box(c, -422, -225, 16, 367, 4, steel(c, -424, 0, -407, 0));
  for (let i = 0; i < 27; i++) {
    place(c, -413, -218 + i * 13, -0.27, 1, () => {
      box(c, -14, -3, 27, 8, 3, brass, night, 2);
    });
  }
  box(c, -459, -249, 96, 95, 9, rust(c, -459, 0, -364, 0), night, 6);
  stripe(c, -452, -214, 82, 24);
  bolt(c, -437, -234, 7, 1.4);
  bolt(c, -384, -234, 7, 0.41);
  drum(c, -413, -285, 41, 10);
  box(c, -459, -8, 107, 94, 9, steel(c, -462, 0, -363, 0), night, 6);
  meter(c, -449, 23, 83, 27, 6);
  for (let i = 0; i < 3; i++) lamp(c, -434 + 26 * i, 68, 6, i ? brass : aqua);
  brush(c, 'M-493 296V213L-443 117H-368L-307 219L-208 235V296Z', rust(c, -493, 117, -416, 296), night, 8);
  box(c, -506, 285, 260, 47, 12, steel(c, -513, 262, -513, 349), night, 8);
  box(c, -464, 330, 116, 45, 11, '#283448', night, 6);
  drum(c, -403, 227, 43, 11);
  box(c, -475, 293, 133, 22, 6, night);
  stripe(c, -472, 294, 127, 19);
}
function bed(c) {
  oval(c, 32, 287, 418, 70, '#0d1427a2');
  oval(c, 19, 297, 406, 54, '#2b1b2b');
  box(c, -439, 225, 887, 87, 20, steel(c, 0, 225, 0, 321), night, 9);
  box(c, -417, 268, 826, 28, 6, night);
  stripe(c, -383, 271, 298, 22);
  meter(c, 11, 270, 293, 26, 15);
  bolt(c, -392, 244, 9, 0.22);
  bolt(c, 376, 244, 9, 1.66);
  for (const x of [-348, 246]) box(c, x, 309, 109, 43, 7, '#293444', night, 5);
  // Depth gauge and carriage stand behind the seam.
  box(c, 271, -269, 88, 552, 11, steel(c, 278, 0, 354, 0), night, 8);
  for (let i = 0; i < 39; i++) box(c, 288, -250 + i * 13, 21 + (i % 5 ? 0 : 25), 4, 1, night);
  for (let j = 0; j < 5; j++) box(c, 344, -242 + j * 105, 22, 47, 6, brass, night, 4);
  place(c, 20, -12, -0.146, 1, () => mineral(c, 393, 1087, aqua));
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    brush(c, 'M214 278V224L296 154L372 158L406 233V274Z', rust(c, 0, 150, 0, 272), night, 7);
    brush(c, 'M228 242L308 176H354L373 198H303Z', butter);
    line(c, 'M259 250L310 213L351 220', night, 7);
    drum(c, 335, 229, 28, 7);
    c.restore();
  }
}
function shaft(c) {
  box(c, -62, -62, 132, 167, 19, steel(c, -62, 0, 68, 0), night, 8);
  box(c, -86, -80, 170, 102, 15, rust(c, -85, 0, 92, 0), night, 7);
  line(c, 'M-72-68H68L72-26', butter, 5);
  box(c, -72, -51, 144, 42, 8, night);
  for (let i = 0; i < 6; i++) box(c, -66 + i * 23, -46, 13, 32, 2, i < 5 ? aqua : brass);
  for (let j = 0; j < 4; j++) box(c, -62, 23 + 17 * j, 128, 9, 2, steel(c, -63, 0, 66, 0), night, 3);
  box(c, -53, 91, 108, 39, 6, '#283849', night, 6);
  box(c, -39, 113, 78, 42, 7, steel(c, -42, 0, 46, 0), night, 5);
  stripe(c, -31, 123, 62, 22);
  lamp(c, -63, -66, 8);
  bolt(c, 61, -65, 8, 1.31);
}
function bit(c, t) {
  const edge = steel(c, -22, 0, 26, 0);
  box(c, -19, 130, 38, 161, 6, edge, night, 4);
  const offset = (t * 94) % 26;
  c.save();
  box(c, -35, 141, 70, 144, 2);
  c.clip();
  const layer = wash(c, -32, 0, 32, 0, '#b34924', '#ffd680', '#e57033');
  for (let j = -1; j < 7; j++)
    place(c, 0, 144 + j * 26 + offset, -0.28, 1, () => {
      box(c, -31, -6, 62, 13, 6, layer, night, 3);
    });
  c.restore();
  brush(c, 'M-24 283H24L5 331H-5Z', edge, night, 6);
}
export function geode({ stamp }, k) {
  const piece = stamp(990, 764, k, bed);
  const pillar = stamp(402, 884, k, rack);
  const driver = stamp(210, 368, k, shaft);
  return (c, t, press, still) => {
    const struck = still ? (press >= 0 ? 1 : 0) : ease(press / 0.79) * (1 - ease((press - 1.64) / 0.84));
    const chip = still ? 0 : sin(t * 54) * struck;
    const progress = still ? 0 : sin(t * 1.91);
    const cX = 87 + 3.9 * chip,
      cY = 42 + 1.8 * chip;
    oval(c, 4, 375, 516, 46, '#101d3085');
    pillar(c, -389, -9);
    place(c, cX, cY, 0.009 * chip, 1, () => piece(c));
    // The feed block only slides along the axis of the screw.
    place(c, -296, -238, -0.901, 1, () => {
      const advance = struck * 81 + progress * 5;
      beam(c, 156, -60, 110, 149, 37);
      beam(c, 155, -60, 22, 86, 31);
      drum(c, 156, -60, 37, 8);
      pipeRig(c, advance, t);
      place(c, 0, advance, 0, 1, () => {
        bit(c, t + struck * 0.12);
        driver(c);
      });
    });
    const flash = still ? struck : struck * (0.7 + 0.29 * sin(63 * t));
    if (flash > 0.02) {
      const rad = 91 + 41 * flash;
      ring(c, 30, 7, rad, bloom(c, 30, 7, rad, '#a8ffe6cc', '#8ce6ff00'));
      star(c, 28, 8, 38 * flash, bone);
      for (let i = 0; i < 24; i++) {
        const a = i * 2.399;
        const u = still ? (i * 0.35) % 1 : (t * 2.2 + i * 0.257) % 1;
        const span = 55 + u * 153;
        place(c, 27 + cos(a) * span, 7 + sin(a) * span + u * u * 41, a, 1, () => {
          box(c, 0, -2, 15 + 11 * sin(i * 2.71), 5, 2, i % 2 ? aqua : butter);
        });
      }
    }
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7;
      star(c, cX + cos(a) * 157, cY + sin(a) * 124, 8 + 6 * sin(i + t * 2.42), bone);
    }
  };
}
function pipeRig(c, d, t) {
  box(c, 76, -87, 49, 224, 10, steel(c, 76, 0, 127, 0), night, 6);
  for (let i = 0; i < 10; i++) box(c, 92, -69 + i * 19, 24, 9, 2, night);
  box(c, 78, d - 21, 54, 48, 5, rust(c, 83, 0, 130, 0), night, 4);
  drum(c, 103, d, 23, 7, t);
}
