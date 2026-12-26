/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paint on the wood. Printed as it was then: a few flat inks through a screen, one after the other, black last.
// Pale details go over the black. Each ink is one channel of a picture, so the shader can keep its edges sharp however near you come.
import {
  ARCH,
  BOMB,
  CARD,
  REELS,
  SEARCH,
  bumpers,
  flippers,
  inserts,
  islands,
  lanes,
  rails,
  targets,
} from './table.js';
import { arc, belt } from './mesh.js';
import { letter } from './letters.js';
import { botch, fetch } from './crew.js';

const { PI, cos, sin } = Math;
export const FIELD = { x: -10.3, z: -21.3, w: 20.6, h: 42.6 }; // what the pictures cover
// in the order they are printed; the shader has their colours in the same order
export const INKS = ['navy', 'teal', 'mustard', 'orange', 'red', 'cream', 'black', 'insert', 'light'];
const CHANNEL = ['#f00', '#0f0', '#00f'];

const path = (c, pts, close = true) => {
  c.beginPath();
  pts.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)));
  if (close) c.closePath();
};
const disc = (c, x, z, r) => {
  c.beginPath();
  c.arc(x, z, r, 0, PI * 2);
};
const star = (c, x, z, a, b, n, turn = 0) =>
  path(
    c,
    Array.from({ length: n * 2 }, (_, i) => {
      const t = turn + (i * PI) / n;
      const r = i % 2 ? b : a;
      return [x + cos(t) * r, z + sin(t) * r];
    }),
  );

// the lamps in the wood. Each letter has two bulbs, the rest one
export const lamps = [
  ...lanes.map((l) => ({ x: l.x, z: l.z - 0.62, second: 1.3, tint: 'amber', big: 1 })),
  ...inserts.map((i) => ({ x: i.x, z: i.z, second: 0, tint: i.tint, big: 0 })),
];

// the outline of a small lamp's plastic
function insert(c, it, fat = 0) {
  const r = it.r + fat;
  if (it.shape === 'round') return disc(c, it.x, it.z, r);
  c.save();
  c.translate(it.x, it.z);
  c.rotate(it.turn);
  path(c, [
    [0, -r * 1.35],
    [r * 0.95, r * 0.75],
    [0, r * 0.4 + fat * 0.4],
    [-r * 0.95, r * 0.75],
  ]);
  c.restore();
}

// the five stripes that run round the whole table: [ink, from, to] measured from the navy field outwards
const STRIPES = [
  ['cream', 0, 0.2],
  ['orange', 0.2, 0.56],
  ['mustard', 0.56, 0.92],
  ['cream', 0.92, 1.06],
  ['teal', 1.06, 1.4],
];
// their way: a line, and how far out from it
function way(side, off) {
  const r = 8.2 + off;
  const out = side < 0 ? arc(ARCH.x, ARCH.z, r, -PI / 2, -PI, 40) : arc(ARCH.x, ARCH.z, r, -PI / 2, 0, 40);
  // down the side, then in a long bend to the middle
  const bend = (t) => {
    const k = Math.min(1, Math.max(0, t));
    return k * k * (3 - 2 * k);
  };
  for (let i = 1; i <= 60; i++) {
    const t = i / 60;
    const z = ARCH.z + t * 31;
    const x = r - bend((t - 0.42) / 0.5) * (r - 1.0 - off * 0.8) * 0.94;
    out.push([side * x + bend((t - 0.42) / 0.5) * -0.7, z]);
  }
  return out;
}

// stripes round the arch, down the sides and into the middle
function stripes(ink) {
  for (const side of [-1, 1])
    for (const [name, a, b] of STRIPES)
      ink(name, (c) => {
        path(c, [...way(side, a), ...way(side, b).reverse()]);
        c.fill();
      });
  for (const side of [-1, 1])
    for (const [, a] of [...STRIPES, [0, 1.4]])
      ink('black', (c) => {
        c.lineWidth = 0.05;
        path(c, way(side, a), false);
        c.stroke();
      });
}

// the edge of the dark field
const EDGE = [
  ...arc(ARCH.x, ARCH.z, 8.2, PI, PI * 2, 60),
  [8.2, -8.2],
  ...arc(6.9, -8.2, 1.3, 0, PI / 2, 10),
  ...arc(-6.9, -8.2, 1.3, PI / 2, PI, 10),
];
// the dark field the name stands in
function field(ink) {
  // it is left open in rays, and there the wood shows
  ink('navy', (c) => {
    path(c, EDGE);
    c.clip();
    const [step, half] = [0.165, 0.03];
    for (let i = -10; i < 10; i++) {
      const a = -PI / 2 + i * step + (i < -2 || i > 2 ? -0.01 : half);
      const b = -PI / 2 + (i + 1) * step - (i < -3 || i > 1 ? -0.01 : half);
      path(c, [
        [0, 1.5],
        [cos(a) * 30, 1.5 + sin(a) * 30],
        [cos(b) * 30, 1.5 + sin(b) * 30],
      ]);
      c.fill();
    }
    // the rays end at the panel beside GARG
    const [x, z, w] = CARD;
    c.fillRect(-9, z, 9 + x + w, 6);
    c.fillRect(-4, -8, 1.95, 3);
  });
}

// the panel beside GARG: on a large screen the page writes in it, on a small one it holds two faces
function panel(ink) {
  const [x, z, w, h] = CARD;
  ink('cream', (c) => {
    c.lineWidth = 0.06;
    c.beginPath();
    c.roundRect(x, z, w, h, 0.32);
    c.stroke();
  });
}

// a sun low in the middle, with the three bumpers in it
function sun(ink) {
  ink('mustard', (c) => {
    disc(c, 0, -2.6, 6.55);
    c.save();
    c.clip();
    c.fillRect(-8, -6.88, 16, 12);
    c.restore();
  });
  ink('orange', (c) => {
    c.save();
    c.beginPath();
    c.rect(-8, -6.88, 16, 12);
    c.clip();
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12;
      path(c, [
        [0, -2.6],
        [cos(a - 0.065) * 6.55, -2.6 + sin(a - 0.065) * 6.55],
        [cos(a + 0.065) * 6.55, -2.6 + sin(a + 0.065) * 6.55],
      ]);
      c.fill();
    }
    c.restore();
  });
  ink('black', (c) => {
    c.lineWidth = 0.07;
    c.save();
    c.beginPath();
    c.rect(-8, -6.88, 16, 14);
    c.clip();
    disc(c, 0, -2.6, 6.55);
    c.stroke();
    c.restore();
    path(c, EDGE);
    c.stroke();
  });
}

// a star round the foot of each bumper
function stars(ink) {
  for (const b of bumpers) {
    ink('navy', (c) => {
      star(c, b.x, b.z, 2.55, 2.05, 16);
      c.fill();
    });
    ink('cream', (c) => {
      star(c, b.x, b.z, 2.38, 1.9, 16);
      c.arc(b.x, b.z, 1.72, 0, PI * 2);
      c.fill('evenodd');
    });
    ink('red', (c) => {
      disc(c, b.x, b.z, 1.72);
      c.fill();
    });
    ink('black', (c) => {
      c.lineWidth = 0.06;
      star(c, b.x, b.z, 2.55, 2.05, 16);
      c.stroke();
      disc(c, b.x, b.z, 1.72);
      c.stroke();
    });
  }
}

// the letters: a block of shade, a pale edge, and the hole the plastic sits in
function name(ink) {
  for (const l of lanes) {
    ink('orange', (c) => {
      for (let i = 0; i < 8; i++) letter(c, l.letter, l.x + i * 0.022, l.z + i * 0.03, 0.075);
    });
    ink('cream', (c) => letter(c, l.letter, l.x, l.z, 0.075));
    ink('black', (c) => letter(c, l.letter, l.x, l.z, 0.018));
    ink('insert', (c) => letter(c, l.letter, l.x, l.z));
  }

  // the slots the wires stand in
  for (const l of lanes)
    ink('black', (c) => {
      c.beginPath();
      c.roundRect(l.x - 0.075, l.z + 1.24, 0.15, 1.08, 0.07);
      c.fill();
    });
}

// the two of them beside GARG, where there are no words
function crew(ink) {
  botch({ ink, x: -5.82, z: -9.8, size: 0.66, bust: true });
  fetch({ ink, x: -3.82, z: -9.6, size: 0.6, bust: true });
}

// the studio's mark in the wood, and the bomb stands on it: an orange disc in an ivory ring
function mark(ink, knock) {
  const { x, z, disc: r } = BOMB;
  knock((c) => {
    disc(c, x, z, r + 0.36);
    c.fill();
  });
  ink('cream', (c) => {
    disc(c, x, z, r + 0.36);
    c.arc(x, z, r - 0.02, 0, PI * 2);
    c.fill('evenodd');
  });
  ink('orange', (c) => {
    disc(c, x, z, r);
    c.fill();
  });
  ink('black', (c) => {
    c.lineWidth = 0.07;
    disc(c, x, z, r + 0.36);
    c.stroke();
    disc(c, x, z, r);
    c.stroke();
  });
}

// a dark panel for the lamps in rows, and a frame for the drums under it
function search(ink) {
  const [x, z, w, h] = SEARCH;
  ink('navy', (c) => {
    c.beginPath();
    c.roundRect(x, z, w, h, 0.42);
    c.fill();
  });
  ink('cream', (c) => {
    c.lineWidth = 0.06;
    c.beginPath();
    c.roundRect(x + 0.14, z + 0.14, w - 0.28, h - 0.28, 0.3);
    c.stroke();
  });
  const frame = (name, by) =>
    ink(name, (c) => {
      const [a, b] = [(REELS.wide * REELS.n) / 2 + by, REELS.high / 2 + by];
      c.beginPath();
      c.roundRect(REELS.x - a, REELS.z - b, a * 2, b * 2, 0.06 + by);
      c.fill();
    });
  frame('navy', 0.34);
  frame('red', 0.26);
  frame('cream', 0.14);
  frame('black', 0.07);
}

// under the islands and beside the targets: plain dark, so that the lamps there have something to shine on
function grounds(ink) {
  for (const { pegs } of islands)
    ink('navy', (c) => {
      path(c, belt(pegs.map(([x, z]) => [x, z, 0.42])));
      c.fill();
    });
  ink('red', (c) => {
    c.beginPath();
    c.roundRect(-8.3, targets[0].z - 0.75, 0.42, targets.at(-1).z - targets[0].z + 1.5, 0.2);
    c.fill();
  });
}

// round the small lamps
function rims(ink) {
  for (const it of inserts) {
    ink('cream', (c) => {
      insert(c, it, 0.13);
      c.fill();
    });
    ink('black', (c) => {
      insert(c, it, 0.13);
      c.lineWidth = 0.045;
      c.stroke();
      insert(c, it, 0.025);
      c.fill();
    });
    ink('insert', (c) => {
      insert(c, it);
      c.fill();
    });
  }
}

// two long tongues that lead to the flippers
function tongues(ink) {
  for (const [line, f] of [
    [rails.left, flippers[0]],
    [rails.right, flippers[1]],
  ])
    ink('red', (c) => {
      const [, , [x, z]] = line;
      path(c, [
        [x, z - 0.35],
        [f.x, f.z - 0.5],
        [f.x - f.side * 0.5, f.z],
      ]);
      c.fill();
    });
}

// prints every ink. k: dots to the inch. words: leave the place beside GARG plain, the page writes there
export function print(k, words) {
  const w = Math.round(FIELD.w * k);
  const h = Math.round(FIELD.h * k);
  const sheets = [0, 1, 2].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d', { alpha: false });
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    c.setTransform(k, 0, 0, k, -FIELD.x * k, -FIELD.z * k);
    c.globalCompositeOperation = 'lighter';
    c.lineJoin = c.lineCap = 'round';
    return c;
  });
  const ink = (name, draw) => {
    const i = INKS.indexOf(name);
    const c = sheets[(i / 3) | 0];
    c.save();
    c.fillStyle = c.strokeStyle = CHANNEL[i % 3];
    draw(c);
    c.restore();
  };

  // takes away all the inks that are there
  const knock = (draw) => {
    for (const c of sheets) {
      c.save();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#000';
      draw(c);
      c.restore();
    }
  };

  stripes(ink);
  field(ink);
  panel(ink);
  sun(ink);
  stars(ink);
  name(ink);
  mark(ink, knock);
  search(ink);
  if (!words) crew(ink);
  grounds(ink);
  rims(ink);
  tongues(ink);
  return sheets.map((c) => c.canvas);
}

// which lamp is under which piece of plastic: number of the lamp, plus one, times four
export function numbers(k) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(FIELD.w * k);
  canvas.height = Math.round(FIELD.h * k);
  const c = canvas.getContext('2d', { alpha: false });
  c.setTransform(k, 0, 0, k, -FIELD.x * k, -FIELD.z * k);
  const shade = (i) => {
    const v = (i + 1) * 4;
    c.fillStyle = c.strokeStyle = `rgb(${v},${v},${v})`;
  };
  lanes.forEach((l, i) => {
    shade(i);
    c.fillRect(l.x - 1.02, l.z - 1.45, 2.04, 2.9);
  });
  inserts.forEach((it, i) => {
    shade(lanes.length + i);
    disc(c, it.x, it.z, it.r * 1.45);
    c.fill();
  });
  return canvas;
}
