/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sorting house. The valve works in the gap between two letters.
// Once the mail passes the gate its destination is fixed.
import { paper, brush, oval, TAU, sin, cos } from './paintbox.js';
import {
  copper,
  brass,
  enamel,
  plate,
  rail,
  bolt,
  lamp,
  night,
  ivory,
  rust,
  amber,
  needle,
} from './metal.js';
import { Duct } from './duct.js';
import { tube, shine, slide } from './glass.js';
import { towers, lift, blower, guard } from './crown.js';
import { frontage } from './lettering.js';

const SKY = new Duct(
  [
    [-303, 10],
    [-303, -253],
    [303, -253],
    [303, 12],
  ],
  44,
);
const INBOX = new Duct(
  [
    [-340, 637],
    [-340, 115],
    [-119, 115],
  ],
  69,
  115,
);
const EXPRESS = new Duct(
  [
    [-119, 115],
    [336, 115],
    [336, 637],
  ],
  69,
  119,
);
const LOCAL = new Duct(
  [
    [-119, 115],
    [37, 115],
    [37, 341],
    [244, 341],
    [244, 637],
  ],
  69,
  78,
);
const LANES = [EXPRESS, LOCAL],
  PASS = INBOX.length;
const BEARING = -47;
const W = 1024,
  H = 1032;

function grant(c) {
  c.save();
  c.translate(BEARING, 115);
  for (let i = -1; i <= 1; i += 2) {
    plate(c, i * 57 - 14, -44, 31, 88, copper(c, 0, -43, 0, 86), 9, night, 2);
    plate(c, i * 61 - 7, -49, 14, 98, brass(c, 0, -48, 0, 96), 6, rust, 1.4);
  }
  oval(c, 1, 5, 68, 68, night);
  oval(c, 0, 0, 68, 68, brass(c, -48, -66, 71, 126), 0, rust, 2.5);
  oval(c, 0, 0, 56, 56, enamel(c, -30, -44, 51, 88), 0, night, 2);
  oval(c, 0, 0, 41, 41, night, 0, ivory, 1.4);
  for (let j = 0; j < 12; j++) bolt(c, 62 * cos((TAU * j) / 12), 62 * sin((TAU * j) / 12), 3);
  c.restore();
}

function head(c, s) {
  c.save();
  c.translate(BEARING, 115);
  const a = s.switch * 1.23;
  lamp(c, 50, -34, 8, s.route === 0);
  lamp(c, 35, 49, 8, s.route === 1);
  c.rotate(a);
  brush(c, 'M-28 -8H6V-22L34 0L6 22V8H-28Z', brass(c, 0, -28, 0, 46), amber, 1.5);
  c.restore();
}

function sockets(c) {
  for (const x of [-340, 244, 336]) {
    for (let j = 0; j < 3; j++) {
      rail(c, x - 43 - j, 552 + j * 11, 86 + 2 * j, 14, j % 2);
    }
    plate(c, x - 24, 581, 48, 32, copper(c, x - 24, 0, 48, 0));
  }
  for (let j = 0; j < 4; j++) rail(c, -471 - j * 11, 591 + j * 10, 942 + j * 22, 12, j !== 2);
}

export function station(sharp, name) {
  const make = (art) =>
    paper(
      W,
      H,
      (c) => {
        c.translate(W * 0.5, 398);
        art(c);
      },
      sharp,
    );
  return {
    fans: blower(sharp),
    crest: paper(
      742,
      360,
      (c) => {
        c.translate(371, 320);
        tube(c, SKY);
      },
      sharp,
    ),
    back: make((c) => {
      shine(c, SKY, [0.11, 0.34, 0.67, 0.89]);
      towers(c);
      lift(c);
      tube(c, INBOX);
      tube(c, EXPRESS);
      tube(c, LOCAL);
    }),
    panel: paper(
      1024,
      808,
      (c) => {
        c.translate(512, 173);
        guard(c);
        shine(c, INBOX, [0.13, 0.39, 0.688, 0.89]);
        shine(c, EXPRESS, [0.276, 0.514, 0.72, 0.888]);
        shine(c, LOCAL, [0.298, 0.524, 0.771]);
        sockets(c);
        grant(c);
        frontage(c, name);
      },
      sharp,
    ),
  };
}

export function valve() {
  return {
    route: 0,
    switch: 0,
    air: 0,
    track: 0,
    letters: Array.from({ length: 4 }, (_, i) => ({ x: 231 + i * 412, to: i % 2 })),
  };
}
export function route(s, calm) {
  s.route = 1 - s.route;
  if (calm) {
    s.switch = s.route;
    s.track += 190;
    for (const letter of s.letters) {
      letter.x = (letter.x + 379) % 1648;
      if (letter.x > PASS && letter.x < PASS + 491) letter.to = s.route;
    }
  } else s.air = 1;
}
export function pressurise(s, dt) {
  s.air *= Math.exp(-2.45 * dt);
  s.switch += (s.route - s.switch) * (1 - Math.exp(-14 * dt));
  const speed = 234 + 522 * s.air;
  s.track += dt * speed;
  for (const letter of s.letters) {
    const before = letter.x;
    letter.x += dt * speed;
    if (letter.x >= PASS && before < PASS) letter.to = s.route;
    if (letter.x > PASS + 1050) letter.x -= 4 * 412;
  }
}

function move(c, b, t, s, mail) {
  const x = ((s.track * 0.89 + 255) % (SKY.length + 90)) - 45;
  slide(c, SKY, x, mail[1]);
  slide(c, SKY, ((x + 680) % (SKY.length + 90)) - 45, mail[0]);
  c.drawImage(b.back, -W * 0.5, -398, W, H);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 146, 263);
    c.rotate(side * (t * 1.4 + s.track * 0.003));
    c.drawImage(b.fans, -59, -59, 118, 118);
    c.restore();
  }
  needle(c, -25, 259, 31, 0.4 + 0.6 * sin(t * 2.27) + s.air * 0.87);
  c.save();
  c.beginPath();
  c.rect(-455, 40, 910, 525);
  c.clip();
  for (const letter of s.letters) {
    const out = letter.x - PASS;
    const duct = out >= 0 ? LANES[letter.to] : INBOX;
    slide(c, duct, out >= 0 ? out : letter.x, mail[letter.to], false, s.air > 0.3);
  }
  c.restore();
}

export function order(c, b, t, s, mail) {
  c.drawImage(b.crest, -371, -320, 742, 360);
  move(c, b, t, s, mail);
  c.drawImage(b.panel, -512, -173, 1024, 808);
  plate(c, -503, 631, 1006, 8, night);
  rail(c, -501, 626, 1002, 11, true);
  head(c, s);
}
