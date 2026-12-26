/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the small orange robot, in pieces like Fetch: head, body with arms, and feet.
import { sprite, hex } from './px.js';
const K = {
    k: hex('#2c1024'),
    Y: hex('#ffd68c'),
    O: hex('#ff9a3c'),
    o: hex('#d8601c'),
    R: hex('#8c3414'),
    E: hex('#101624'),
    e: hex('#28344c'),
    m: hex('#dcffd4'),
    M: hex('#8ce0a8'),
    c: hex('#ffe4a8'),
    W: hex('#ffffff'),
    S: hex('#a8b4b8'),
    s: hex('#5c6c78'),
    i: hex('#f4ecd8'),
    j: hex('#c8b898'),
    b: hex('#5c3424'),
  },
  P = (s) => sprite(s, K);
const HEAD = (a, b, c, d) =>
  P(`
...................ksk....
...................kSk....
..................kSsk....
.....kkkkkkkkkkkkkkSk.....
....kYYYYYYYYYOOOOOkk.....
...kYYOOOOOOOOOOOOOok.....
..kYOOkkkkkkkkkkkkOook....
..kYOkEEEEEEEEEEEEkOok....
kkkOOk${a}kOokkk..
kYkOOk${b}kOokOok.
kOkOOk${c}kOokOok.
kokOOk${d}kOokook.
kkkOOkEEEEEEEEEEEEkOokkk..
..kOOOkkkkkkkkkkkkOook....
..kooOOOOOOOOOOOOOoook....
...kkooooooooooooookk.....
.....kkkkkkkkkkkkkk.......`);
const heads = {
  open: HEAD('EEmmEEEEmmEE', 'EEmmEEEEmmEE', 'EEmmEEEEmmEE', 'EEmmEEEEmmEE'),
  shut: HEAD('EEEEEEEEEEEE', 'EEEEEEEEEEEE', 'EMMMEEEEMMME', 'EEEEEEEEEEEE'),
  glad: HEAD('EEEEEEEEEEEE', 'EEmEEEEEEmEE', 'EmEmEEEEmEmE', 'EEEEEEEEEEEE'),
};
const bodies = {
    rest: P(`
.......kkSSSSSkk..........
.....kkYOOOOOOookk........
....kYkOccccccOokok.......
....kOkOcWccccOokok.......
....kOkOccccccOokok.......
....kkkoOccccOookkk.......
......kooOOOOooRk.........
......kkkkkkkkkkk.........`),
    up: P(`
kkkk...kkSSSSSkk...kkkk...
kYOkkkkYOOOOOOookkkkYok...
.kkOOkkOccccccOokkOokk....
...kkkkOcWccccOokkkk......
......kOccccccOok.........
......koOccccOook.........
......kooOOOOooRk.........
......kkkkkkkkkkk.........`),
  },
  feet = {
    stand: P(`
......kOOok.kOOok.........
.....kOOOok.kOOOok........
.....kkkkkk.kkkkkk........`),
    sit: P(`
...kkkOOkkkkkOOkkk........
..kYOOOok...kYOOOok.......
..kkkkkkk...kkkkkkk.......`),
  };
export const tip = P(`
.kkkkkk.
kYYYYOOk
kYWWYOOk
kYWYYOok
kYYYOOok
kOOOOook
kOOooook
.kkkkkk.`);
export const mug = P(`
.kkkkkkkk....
kiiiiiiiik...
kbbbbbbbbkkk.
kWiiiiiijkik.
kWiiiiiijk.k.
kWiiiiiijkik.
kWiiiiijjkk..
kiiiijjjjk...
.kkkkkkkk....`);
/* he stands or sits with his feet at x, y. lit: the little lamp is back on its wire */
export function drawBotch(p, x, y, { face = 'shut', arms = 'rest', sit = true, lit = false, nod = 0 } = {}) {
  x = Math.round(x) - 12;
  y = Math.round(y);
  const f = sit ? feet.sit : feet.stand,
    top = y - f.h - 7;
  p.blit(f, x, y - f.h);
  p.blit(bodies[arms], x, top);
  p.blit(heads[face], x, top - 16 + nod);
  if (lit) p.blit(tip, x + 17, top - 22 + nod);
  return [x + 21, top - 18 + nod];
}
