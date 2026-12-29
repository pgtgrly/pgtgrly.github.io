/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The satellite traces an inclined orbit. The dish trains on that orbit
   and the carrier returns in three diminishing packets. */
import { PI, sin, cos, ease, place, line, brush, oval, wash, bloom } from './paintbox.js';
import {
  butter,
  bone,
  aqua,
  brass,
  night,
  ring,
  beam,
  box,
  drum,
  steel,
  rust,
  stripe,
  pipe,
  lamp,
  meter,
  star,
} from './workshop.js';

function foot(c) {
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    pipe(c, 'M0-53L185 128L296 165', 23);
    box(c, 224, 138, 163, 52, 6, steel(c, 0, 144, 0, 192), night, 6);
    box(c, 251, 176, 107, 42, 5, '#214354', night, 6);
    drum(c, 286, 160, 27, 7);
    c.restore();
  }
  brush(c, 'M-82-182H92L167 71L203 160H-208L-167 71Z', steel(c, -160, 0, 140, 0), night, 8);
  box(c, -122, -119, 239, 89, 22, rust(c, 0, -122, 0, -38), night, 8);
  stripe(c, -78, -95, 156, 31);
  box(c, -159, -13, 313, 146, 14, '#9d3d2a', night, 6);
  box(c, -150, -23, 299, 138, 19, steel(c, 0, -29, 0, 115), night, 7);
  box(c, -133, -6, 265, 103, 8, '#17334c', night, 7);
  meter(c, -119, 15, 148, 22, 12);
  meter(c, -117, 47, 176, 22, 12);
  lamp(c, 89, 40, 22);
  box(c, -221, 132, 438, 81, 24, steel(c, 0, 132, 0, 214), night, 8);
  box(c, -197, 147, 397, 39, 6, '#9d3c23', night, 5);
  for (let i = 0; i < 14; i++) box(c, -178 + i * 26, 155, 18, 21, 2, '#26384a');
}
function dish(c) {
  const tint = wash(c, -255, -163, 193, 77, '#7fe3db', '#24708c', '#294a73', '#152139', '#d16b58');
  // The yoke and casing sit behind the parabolic rim.
  box(c, -101, 8, 205, 145, 23, rust(c, 0, 0, 0, 133), night, 7);
  for (let j = -3; j <= 3; j++)
    box(c, j * 27 - 8, 33, 16, 79, 3, steel(c, j * 26, 0, j * 26 + 16, 0), night, 3);
  const shell = 'M-297-77Q-222 113-32 122Q207 119 299-77Z';
  brush(c, shell, tint, night, 8);
  c.save();
  c.clip(new Path2D(shell));
  for (let j = -9; j < 10; j++) {
    const x = j * 30;
    line(c, `M${x} -68 Q${x * 0.815} 84 ${x * 0.334} 144`, j % 2 ? '#1a284c' : '#091933', 6);
    line(c, `M${x - 5} -68 Q${x * 0.823 - 5} 84 ${x * 0.34 - 6} 139`, '#ffd8a4a0', 2.9);
  }
  c.restore();
  oval(c, 0, -76, 301, 88, steel(c, 0, -160, 0, 7), 0, night, 7);
  oval(c, 0, -82, 290, 70, tint, 0, butter, 4);
  oval(c, 0, -82, 197, 41, null, 0, '#7ce4e3', 3);
  for (let j = -4; j <= 4; j++) line(c, `M0-63L${j * 58}-125`, '#49a0c6', 2.3);
  for (const sign of [-1, 1]) pipe(c, `M${186 * sign} -29L0-233`, 9);
  pipe(c, 'M0-39V-236', 14);
  box(c, -34, -236, 68, 69, 9, rust(c, -36, 0, 36, 0), night, 5);
  box(c, -48, -244, 95, 24, 7, steel(c, -48, 0, 36, 0), night, 5);
  lamp(c, 0, -250, 12, aqua);
}
function orbiter(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    pipe(c, 'M60 0H112', 12);
    box(c, 84, -56, 182, 112, 6, wash(c, 87, -56, 251, 52, '#3b67a0', '#122243', '#364989'), night, 5);
    box(c, 89, -51, 172, 102, 3, null, '#7ddbff', 2);
    for (let col = 0; col < 6; col++)
      for (let row = 0; row < 3; row++)
        box(c, 95 + col * 27, -47 + row * 32, 23, 28, 2, null, '#66abc6', 1.6);
    box(c, 257, -53, 8, 108, 3, brass, night, 2.3);
    c.restore();
  }
  box(c, -62, -56, 124, 120, 17, steel(c, -60, 0, 59, 0), night, 7);
  box(c, -51, -31, 103, 59, 10, rust(c, -52, 0, 51, 0), night, 6);
  for (let i = 0; i < 7; i++) box(c, -43 + i * 13, -19, 8, 37, 2, night);
  lamp(c, 11, -54, 12, butter);
  pipe(c, 'M-34-55L-60-112', 4, aqua);
  beam(c, 0, 64, 0, 96, 16);
  brush(c, 'M-83 122Q0 17 83 122Z', steel(c, 0, 71, 0, 128), night, 6);
  oval(c, 0, 122, 82, 12, '#214362', 0, night, 5);
  lamp(c, 0, 124, 8, aqua);
}
function truss(c) {
  box(c, -149, -78, 298, 136, 19, steel(c, -180, 4, 110, 17), night, 7);
  box(c, -121, -56, 242, 96, 15, '#283b59', night, 6);
  for (let i = 0; i < 7; i++) box(c, -109 + i * 33, -45, 21, 74, 5, i < 3 ? aqua : brass, night, 4);
}
function camp(c) {
  oval(c, 0, 345, 493, 54, '#16142d95');
  oval(c, 0, 337, 426, 32, '#0b1022b0');

  oval(c, -51, 314, 468, 70, '#111326a0');
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    place(c, 325, 275, 0.052, 0.91, () => truss(c));
    box(c, 205, 327, 247, 28, 7, steel(c, 0, 323, 0, 352), night, 5);
    pipe(c, 'M219 268Q198 129 310 229M134 205Q246 207 282 262', 8, brass);
    c.restore();
  }
  // A folding wind indicator on the radio shelter.
  pipe(c, 'M-379 211L-379 33', 9);
  brush(c, 'M-373 55L-242 32L-283 104L-375 122Z', '#f47b34', night, 5);
  brush(c, 'M-358 67L-299 56L-321 87L-355 95Z', butter);
  lamp(c, -379, 33, 10, brass);
  place(c, -32, 106, 0, 1, () => foot(c));
  beam(c, -46, 87, -129, -34, 77);
  drum(c, -46, 87, 39, 10);
}
export function receiver({ stamp }, k) {
  const base = stamp(1050, 813, k, camp);
  const reflector = stamp(628, 571, k, dish);
  const craft = stamp(561, 307, k, orbiter);
  return (c, t, age, active, still) => {
    const lock = still ? (active ? 1 : 0) : ease(age / 0.64) * (1 - ease((age - 3.6) / 1.12));
    const z = still ? (active ? 0.36 : 0) : sin(t * 0.43);
    const x = 319 + 60 * z,
      y = -323 - 38 * cos(z * 1.97);
    const pitch = 0.585 + 0.15 * lock + 0.064 * z + 0.084 * sin(t * 1.27) * (1 - lock);
    place(c, x, y, -0.106 - 0.18 * z, 0.54, () => {
      craft(c);
      ring(c, -32, -61, 92, bloom(c, -32, -61, 92, '#fff28cbf', '#fff1a900'));
      star(c, -32, -61, 28 + 6 * sin(t * 5.62), bone);
    });
    base(c);
    place(c, -129, -34, pitch, 1, () => {
      reflector(c, 0, -105);
      star(c, 0, -354, 15 + 14 * lock, butter);
      const rings = still ? (active ? 4 : 0) : 3;
      for (let i = 0; i < rings; i++) {
        const phase = still ? 0.17 + i * 0.25 : (t * 0.79 + i / rings) % 1;
        const edge = 42 + phase * 122;
        const dy = -358 - phase * 87;
        c.globalAlpha = (1 - phase) * (0.5 + 0.5 * lock);
        c.beginPath();
        c.arc(0, dy + edge * 0.74, edge, -PI * 0.72, -PI * 0.28);
        c.strokeStyle = aqua;
        c.lineWidth = 4 + 2 * lock;
        c.stroke();
      }
      c.globalAlpha = 1;
    });
    drum(c, -129, -34, 60, 12, -pitch);
    if (lock > 0) {
      for (let i = 0; i < 18; i++) {
        const r = still ? i / 18 : (t * 0.5 + i / 18) % 1;
        const px = sin(pitch) * 349 - 129,
          py = -34 - cos(pitch) * 349;
        const yLead = 70 * r;
        const X = px + (x - px) * r;
        const Y = py + (y - py) * r + yLead - sin(r * PI) * 8;
        ring(c, X, Y, 2 + 2 * lock, aqua);
      }
      ring(c, x, y, 144, bloom(c, x, y, 144, '#92ffff33', '#ffef7300'));
    }
  };
}
