/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Blown glass figures. Hot overlaps and a clear lip reproduce a reflection
// of the same pair of furnace windows on the front of each bead.
import { place, oval, line, brush, wash, bloom, sin, cos, paper } from './paintbox.js';
const char = '#261423';
const snow = '#fff7df';
const orange = ['#fff67f', '#ff9824', '#cb4114', '#820f19'];
const teal = ['#48b5a3', '#125f5f', '#092c3b', '#130b1c'];
const milk = ['#fffbe3', '#fff2ce', '#ffc784', '#b45232'];
function bead(c, x, y, w, h, inks, a = 0) {
  place(c, x, y, a, 1, () => {
    const r = Math.max(w, h);
    oval(c, 0, 0, w, h, bloom(c, -w * 0.32, -h * 0.42, r * 1.49, ...inks), 0, char, 2.5);
    oval(c, -w * 0.3, -h * 0.58, w * 0.24, h * 0.13, '#ffffd4c7', -0.29);
    oval(c, -w * 0.6, -h * 0.31, w * 0.072, h * 0.095, '#fffbd9');
    oval(c, w * 0.31, h * 0.62, w * 0.31, h * 0.049, '#ffc065b5', -0.42);
  });
}
function face(c, x, y, w, h, dog) {
  place(c, x, y, 0, 1, () => {
    oval(c, 0, 0, w + 3, h + 3, '#2a1422', 0, '#ff902a', 1.8);
    oval(c, 0, 0, w, h, bloom(c, w * 0.19, -h * 0.92, w * 1.46, '#365268', '#0b2435', '#0a1325', '#173342'));
    const a = dog ? 0.12 : 0.187;
    for (const k of [-1, 1]) {
      oval(c, w * 0.34 * k, 0, w * a, h * 0.51, '#fff9cb');
      oval(c, w * 0.34 * k, 0, w * a * 0.79, h * 0.43, '#e1ffff');
    }
    oval(c, -w * 0.51, -h * 0.56, w * 0.29, h * 0.083, '#9efff970', -0.38);
    oval(c, w * 0.57, h * 0.52, w * 0.34, h * 0.048, '#f988466f', -0.4);
  });
}
function robot(c) {
  // An armoured apron, heel guards and the bent orange signal aerial.
  for (const d of [-1, 1]) {
    bead(c, 33 * d, 92, 25, 38, teal);
    bead(c, 36 * d, 115, 32, 17, orange);
  }
  bead(c, 0, 53, 58, 69, orange);
  brush(
    c,
    'M-50 25 Q0 9 49 24 L40 91 Q0 108 -44 90Z',
    wash(c, -50, 27, 52, 89, '#8e4a30', '#642b24', '#360f1c'),
    char,
    4,
  );
  line(c, 'M-39 34L-34 82Q0 94 31 83L35 33', '#f87a38', 2.5);
  c.fillStyle = '#a84420';
  c.fillRect(-22, 54, 41, 21);
  line(c, 'M-29 51H21', '#ffa050', 3);
  bead(c, -52, 49, 19, 44, orange, 0.57);
  bead(c, -61, 76, 25, 25, teal);
  bead(c, 52, 34, 22, 27, teal, 0.8);
  line(c, 'M-11 -104L-22 -137L-3 -149L-13 -183', char, 12);
  line(c, 'M-10 -104L-21 -137L-2 -149L-12 -183', '#ff8029', 6);
  bead(c, -13, -184, 13, 13, orange);
  bead(c, -89, -42, 18, 36, orange, -0.08);
  bead(c, 88, -40, 14, 34, orange);
  bead(c, 0, -49, 94, 86, orange);
  face(c, 8, -46, 75, 61);
  // An iridescent stripe across the visor.
  line(c, 'M-75 -94Q-8 -130 65 -99', '#ffe160', 5);
  line(c, 'M-80 -91Q-16 -122 71 -93', '#fffed6', 1.4);
  for (const x of [-63, 67]) bead(c, x, 3, 6, 6, milk);
}
function dog(c) {
  line(c, 'M37 83Q112 69 79 34L64 28L74 12', char, 12);
  line(c, 'M37 83Q112 69 79 34L64 28L74 12', '#3a9e8f', 6);
  bead(c, 74, 10, 10, 10, orange);
  bead(c, 2, 72, 59, 42, milk, 0.32);
  bead(c, 39, 83, 25, 33, teal);
  for (const d of [-1, 1]) {
    bead(c, d * 32 - 8, 99, 15, 31, milk);
    bead(c, d * 32 - 13, 119, 23, 13, milk);
  }
  bead(c, -17, 29, 57, 38, teal, 0.35);
  bead(c, -21, 28, 58, 19, orange, 0.14);
  bead(c, -42, 34, 13, 15, milk);
  bead(c, -27, -28, 73, 61, milk);
  face(c, -48, -33, 45, 35, true);
  bead(c, 32, -23, 24, 51, teal, -0.54);
  bead(c, 17, -55, 14, 16, teal, -0.53);
  bead(c, -73, 1, 29, 18, milk);
  bead(c, -90, -8, 14, 10, teal);
  line(c, 'M-82 8Q-68 23 -55 6', char, 3.7);
}
function penguin(c) {
  bead(c, -25, 54, 24, 10, orange, 0.16);
  bead(c, 22, 54, 25, 10, orange, -0.17);
  bead(c, 0, 3, 48, 55, teal);
  bead(c, 0, 14, 32, 40, milk);
  bead(c, -43, 8, 12, 31, teal, 0.49);
  bead(c, 42, 5, 12, 33, teal, -0.79);
  bead(c, -3, -40, 46, 39, teal);
  for (const d of [-1, 1]) {
    oval(c, -4 + 15 * d, -38, 15, 21, snow);
    oval(c, -5 + 14 * d, -41, 6, 9, char);
    oval(c, -7 + 14 * d, -45, 1.9, 2.8, snow);
  }
  bead(c, -3, -24, 15, 8, orange);
}
function figure(draw, size, high, d) {
  return paper(
    size,
    high,
    (c) => {
      c.translate(size / 2, high - 141);
      draw(c);
    },
    d,
  );
}
let crew;
export function prepare(low) {
  if (crew) return;
  const d = low ? 0.9 : 1.46;
  crew = { bot: figure(robot, 234, 354, d), dog: figure(dog, 249, 259, d) };
}
export function workers(s, rush, turn) {
  const { c } = s;
  prepare(s.low);
  const w = s.calm ? 0 : s.t;
  place(c, -248, 47, 0.082 + 0.055 * sin(w * 0.94) + rush * 0.079, 1.07, () => {
    c.drawImage(crew.bot, -117, -213, 234, 354);
  });
  place(c, 258, 45, -0.058 - 0.084 * sin(w * 1.21) - rush * 0.084, 1.02, () => {
    c.drawImage(crew.dog, -124.5, -118, 249, 259);
  });
  if (s.app?.guest === 'fizz') {
    crew.fizz ??= figure(penguin, 155, 236, s.low ? 0.9 : 1.65);
    place(c, 279 - rush * 13, -97 - rush * 19 + cos(w * 1.66) * 6, -0.2 + turn * 0.08, 0.87, () => {
      c.drawImage(crew.fizz, -77.5, -95, 155, 236);
    });
  }
}
export function tongs(c, rush) {
  // A lever on the hinged ladle reaches the robot's hand.
  const x = -211 - rush * 7,
    y = 77 - 12 * rush;
  const plate = 'M-116 -250L-160 -251Q-195 -186 -162 -136L-151 -134Q-171 -190 -116 -250Z';
  brush(c, plate, wash(c, -212, -248, -155, -137, '#ffe996', '#af4416', '#ffbd36'), char, 2.5);
  line(c, 'M-154 -139L-114 -184L-116 -235', '#f8681a', 7);
  line(c, 'M-156 -139L-116 -184L-118 -235', '#ffd25f', 2);
  bead(c, -155, -137, 14, 14, teal);
  c.beginPath();
  c.moveTo(x - 9, y);
  c.lineTo(-157, 51);
  c.lineTo(-137, -89);
  c.lineTo(-155, -141);
  c.lineWidth = 11;
  c.strokeStyle = char;
  c.stroke();
  c.lineWidth = 6;
  c.strokeStyle = '#f47d28';
  c.stroke();
  c.lineWidth = 2;
  c.strokeStyle = '#ffbc2c';
  c.stroke();
  bead(c, -157, 51, 12, 12, orange);
  bead(c, -137, -89, 10, 10, milk);
  bead(c, -158, -141, 6, 6, milk);
  // Fetch grips the brake below the tray.
  line(c, 'M141 98L172 131L214 122L224 83', char, 12);
  line(c, 'M141 98L172 131L214 122L224 83', '#ffc039', 5);
  bead(c, 145, 98, 11, 11, orange);
}
