/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Red oxide siding and whitewash. The black railing casts a thin
// shadow all the way along the upper wall of the tower.
import { brush, line, oval, wash, bloom, sin, cos, random, PI } from './paintbox.js';
import { navy, mist, orange, chalk, teal, pillow } from './ice.js';

const iron = '#102441',
  rust = '#832437';
const red = (c, w) => wash(c, -w, 0, w, 0, '#6e2a4a', '#ea513c', '#d53e31', '#96213b', '#551f43', '#361937');

function windowpane(c, x, y, w, h) {
  c.save();
  c.translate(x, y);
  c.scale(w / 17, h / 30);
  pillow(c, -11, -17, 22, 33, '#46789b', 3, 0);
  pillow(c, -9, -15, 18, 30, wash(c, 0, -15, 0, 15, '#ffe8a7', '#ffd77c', '#de7f33'), 3, 3, iron);
  line(c, 'M-8 -2L8 -2M0 -14L0 14', iron, 2);
  line(c, 'M-12 17L12 17', mist, 3);
  oval(c, 0, -1, 32, 42, bloom(c, 0, -1, 41, '#ffe26b9b', '#ff8d345c', '#ffa53700'));
  c.restore();
}
function entrance(c) {
  brush(c, 'M-19 0V-40A19 19 0 0 1 19 -40V0Z', teal(c, -12, -47, 16, 58), iron, 4);
  brush(c, 'M-13 -38A13 13 0 0 1 13 -38Z', '#ffca6c', iron, 1.7);
  for (let i = -14; i < 18; i += 7) {
    c.save();
    c.translate(i, 0);
    line(c, 'M0 -35L0 0', '#0825409d', 1);
    c.restore();
  }
  oval(c, 10, -19, 2.8, 3.2, '#f6aa45', 0, iron, 1.2);
  pillow(c, -21, -4, 42, 6, '#567493', 1, 1);
  pillow(c, -23, 2, 46, 6, '#2d4669', 1, 1);
  pillow(c, -26, 8, 52, 6, '#102543', 1, 1);
  oval(c, 0, 15, 33, 2, '#102544a0');
}
function deck(c, y, width, depth) {
  c.save();
  c.translate(0, y);
  c.scale(width / 68, depth / 12);
  brush(c, 'M-68 -7Q0 10 68 -7V5Q0 22 -68 5Z', teal(c, -68, -9, 136, 18), iron, 2.8);
  line(c, 'M-68 -6Q0 13 68 -6', mist, 2.9);
  c.restore();
}
function gallery(c) {
  for (const i of [-51, -31, 31, 51]) {
    c.save();
    c.translate(i, 0);
    c.scale(Math.sign(i), 1);
    line(c, 'M1 -315L7 -345L-9 -345L-4 -314', iron, 4);
    c.restore();
  }
  deck(c, -350, 72, 14);
  deck(c, -312, 57, 8);
  for (let i = 0; i <= 12; i++) {
    const a = (i * PI) / 12,
      x = cos(a) * 67,
      y = -348 + sin(a) * 7;
    c.fillStyle = iron;
    c.fillRect(x - 1.4, y - 34, 2.8, 33);
  }
  line(c, 'M-69 -384Q0 -369 69 -384M-68 -367Q0 -352 68 -367', iron, 3.1);
  line(c, 'M-69 -385Q0 -371 69 -385', '#99c4d6', 1.7);
}
function roof(c) {
  pillow(c, -38, -423, 76, 83, red(c, 38), 3, 3);
  pillow(
    c,
    -34,
    -418,
    68,
    53,
    wash(c, -34, -418, 34, -364, '#995140', '#f39247', '#ffc576', '#ffb155', '#bd5d34'),
    3,
    3,
  );
  for (let i = -2; i <= 2; i++) {
    const x = sin(i * 0.61) * 35;
    c.fillStyle = iron;
    c.fillRect(x - 1.5, -419, 3, 57);
  }
  brush(c, 'M-52 -425Q-51 -442 -26 -456Q-9 -468 0 -477Q9 -468 26 -456Q50 -443 52 -425Z', red(c, 52), iron, 3);
  line(c, 'M-29 -425Q-32 -451 0 -473Q20 -457 29 -426M0 -473V-425', iron, 2.5);
  line(c, 'M-53 -425Q-50 -444 -27 -455Q-9 -465 -2 -475M-48 -421H46', mist, 5);
  line(c, 'M0 -484V-518M-10 -508H9', iron, 3.4);
  oval(c, 0, -480, 6, 11, orange(c, -6, -493, 12, 22), 0, iron, 2);
  deck(c, -422, 48, 8);
}
function cylinder(c) {
  const wall = new Path2D('M-50 -330L-83 -3Q0 15 83 -3L50 -330Z');
  brush(
    c,
    wall,
    wash(c, -82, 0, 82, 0, '#72a2c9', '#fff9de', '#daedef', '#7facbf', '#5278a4', '#173460'),
    iron,
    3.6,
  );
  c.save();
  c.clip(wall);
  for (let j = 0; j < 3; j++) {
    c.save();
    c.translate(0, -291 + 106 * j);
    brush(c, 'M-90 -1Q0 30 90 -1V48Q0 80 -90 48Z', red(c, 55 + 12 * j), rust, 2);
    c.restore();
  }
  const r = random(945);
  for (let j = 0; j < 1450; j++) {
    const x = 88 - 176 * r(),
      y = -332 * r();
    c.fillStyle = r() < 0.69 ? '#09203f23' : '#fff7e533';
    c.fillRect(x, y, 11 * r() + 1, 0.3 + r() * 1.62);
  }
  brush(c, 'M-59 -315Q0 -301 59 -315L59 -257Q0 -269 -59 -285Z', '#0c204f80');
  c.restore();
  windowpane(c, -18, -245, 21, 34);
  windowpane(c, -17, -146, 21, 34);
  c.save();
  c.translate(-16, 3);
  entrance(c);
  c.restore();
  roof(c);
  gallery(c);
}
export function tower(c) {
  c.save();
  c.translate(-96, -73);
  oval(c, 15, 5, 149, 23, '#05183856');
  cylinder(c);
  c.restore();
}

function lodge(c) {
  c.fillStyle = '#552440';
  c.fillRect(12, -89, 192, 89);
  c.fillStyle = '#7e2d3a';
  c.fillRect(108, -161, 28, 78);
  pillow(c, 105, -168, 34, 10, mist, 2, 2);
  brush(c, 'M209 0L209 -88L166 -136L121 -88L121 0Z', '#b94b3d', iron, 2);
  for (let j = 1; j < 13; j++) {
    const y = -j * 7;
    c.fillStyle = '#140f3161';
    c.fillRect(12, y, 196, 1.8);
  }
  brush(c, 'M0 -84L46 -137L166 -137L114 -84Z', chalk(c, 58, -136, 44, 57), navy, 2.5);
  line(c, 'M-2 -83L114 -83L166 -137L218 -83', iron, 7);
  line(c, 'M0 -87L113 -87L166 -142L215 -88', mist, 6);
  for (let j = 0; j < 6; j++) {
    c.save();
    c.translate(115 + j * 17, 0);
    brush(c, 'M0 -84L3 -69L5 -84Z', '#bfecf2');
    c.restore();
  }
  for (const x of [30, 66, 98, 138, 195]) windowpane(c, x, -54, 15, 29);
  windowpane(c, 166, -97, 16, 21);
  c.translate(166, -3);
  c.scale(0.69, 0.85);
  entrance(c);
}
export function outpost(c) {
  c.save();
  c.translate(6, -73);
  oval(c, 109, 4, 172, 17, '#0719325f');
  lodge(c);
  c.restore();
}
