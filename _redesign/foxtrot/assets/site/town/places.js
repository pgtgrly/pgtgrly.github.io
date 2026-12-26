/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The places the film stops at. Each stands on the table at its own angle, and the houses leave room for it.
import { KIND } from './cut.js';
import { crooked, pane, door, awning, chimney } from './houses.js';

const TAU = Math.PI * 2;
export const STEP = 0.86, // from one stop to the next, as a part of a turn round the table (radians)
  FIRST = -0.35;
export const STOPS = ['name', 'job', 'talks', 'studio', 'apps', 'writing', 'end']; // in the order of the film
export const angle = (k) => FIRST + k * STEP;
// how much of the street each stop needs for itself, in units to either side
export const ROOM = { job: 2.75, talks: 1.75, studio: 2.2, apps: 2.5 };

// the wall of pigeonholes: how many, how big one is, where the first one is
export const HOLES = { across: 32, down: 13, w: 0.148, h: 0.158, left: -0.148 * 16, low: 0.36 };

const hash = (i, j, k) => {
  const s = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
export const PAPERS = ['#f3e6c6', '#ecd3a0', '#e9b48c', '#bcd3bd'];
// what is in a pigeonhole: the colour of an envelope, or nothing
export const post = (i, j) => (hash(i, j, 1) < 0.07 ? null : PAPERS[Math.floor(hash(i, j, 2) * 4)]);

export const PLACES = {
  // the post office, with its whole front open
  job(b) {
    const { across, down, w, h, left, low } = HOLES,
      W = across * w,
      top = low + down * h,
      trim = '#efe2c2',
      wood = '#8a5a38';
    b.bend = crooked({ h: 3, top: 1.05, belly: -0.02 });
    b.quad([left, low, -0.2], [left + W, low, -0.2], [left + W, top, -0.2], [left, top, -0.2], '#3a2418', {
      kind: KIND.wood,
      nu: 6,
      nv: 4,
    });
    for (let j = 0; j <= down; j++)
      b.box(0, low + j * h - 0.009, -0.1, W, 0.018, 0.2, wood, { skip: 'blr', kind: KIND.wood, tint: 0.1 });
    for (let i = 0; i <= across; i++)
      b.box(left + i * w, low, -0.1, 0.018, top - low, 0.2, wood, {
        skip: 'btu',
        kind: KIND.wood,
        tint: 0.1,
      });
    // a letter in nearly every hole, leaning on its neighbour
    for (let i = 0; i < across; i++)
      for (let j = 0; j < down; j++) {
        const paper = post(i, j);
        if (!paper) continue;
        const x = left + (i + 0.5) * w,
          y = low + j * h + 0.012,
          t = (b.r() - 0.5) * 0.34,
          ew = w * (0.74 + 0.1 * b.r()),
          eh = h * (0.56 + 0.2 * b.r()),
          z = -0.05 - 0.05 * b.r(),
          c = Math.cos(t),
          s = Math.sin(t),
          p = (u, v) => [x + u * c - v * s * 0.6, y + v + Math.abs(s) * ew * 0.5 + u * s, z - v * 0.12];
        b.quad(p(-ew / 2, 0), p(ew / 2, 0), p(ew / 2, eh), p(-ew / 2, eh), paper, {
          kind: KIND.letter,
          tint: 0.05,
        });
      }
    for (const k of [-1, 1]) {
      b.box(k * (W / 2 + 0.17), 0, 0, 0.32, 3, 0.55, '#c9775a', { kind: KIND.brick, nv: 6 });
      b.box(k * (W / 2 + 0.17), 0, 0.02, 0.4, 0.26, 0.62, '#a89878', { kind: KIND.slab });
      b.box(k * (W / 2 + 0.17), top + 0.06, 0.03, 0.42, 0.09, 0.62, trim);
      pane(b, k * (W / 2 + 0.17), 1.1, 0.275, 0.13, 0.5, { lit: 0.9, arch: 0.04 });
    }
    b.box(0, 0, 0, W, low - 0.03, 0.42, '#b9604a', { kind: KIND.board, nu: 6 });
    b.box(0, low - 0.05, 0.05, W + 0.02, 0.055, 0.4, trim, { nu: 6 });
    // the beam over it, and a roof with an envelope on it
    b.box(0, top + 0.02, 0, W + 0.02, 0.3, 0.44, '#2f6f69', { nu: 8 });
    b.box(0, top + 0.32, 0.03, W + 0.86, 0.08, 0.66, trim, { nu: 8 });
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * (W + 0.7),
          e = 0.2 + 0.42 * Math.exp(-((x / 0.95) ** 4));
        return [x, top + 0.4 + v * e, 0.2];
      },
      W,
      0.5,
      '#d9a066',
      { nu: 40, nv: 2, kind: KIND.brick },
    );
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * (W + 0.78),
          e = 0.2 + 0.42 * Math.exp(-((x / 0.95) ** 4));
        return [x, top + 0.4 + e + 0.03, 0.3 - 0.3 * v];
      },
      W,
      0.3,
      '#9c4a35',
      { nu: 40 },
    );
    b.box(0, top + 0.5, 0.24, 0.62, 0.4, 0.05, '#f3e6c6', { skip: 'b', kind: KIND.letter });
    b.bend = null;
  },
  // a bandstand on wheels, on the street
  talks(b) {
    const w = 2.5,
      y = 0.44;
    b.box(0, y - 0.12, 0, w, 0.12, 1.05, '#8a5a38', { kind: KIND.wood, over: KIND.board, top: '#c98f5a' });
    b.box(0, y - 0.3, 0.44, w - 0.05, 0.2, 0.04, '#b8442f', { skip: 'b' });
    for (let i = 0; i < 9; i++)
      b.sheet(
        (u, v) => [((i + u) / 9 - 0.5) * w, y - 0.06 - 0.17 * v * Math.sin(Math.PI * u), 0.545],
        0.28,
        0.17,
        i % 2 ? '#2b7a73' : '#f3e6c6',
        { nu: 7, nv: 1 },
      );
    for (const x of [-0.85, 0.85])
      for (const z of [0.5, -0.45]) {
        for (let k = 0; k < 2; k++)
          b.sheet(
            (u, v) => {
              const r = 0.255 * v,
                a = u * TAU;
              return [x + Math.sin(a) * r, 0.255 + Math.cos(a) * r, z + 0.05 - 0.04 * k];
            },
            1.6,
            0.255,
            k ? '#5d3823' : '#d99a3c',
            { nu: 18, kind: KIND.wheel },
          );
        b.sheet(
          (u, v) => {
            const a = u * TAU;
            return [x + Math.sin(a) * 0.262, 0.255 + Math.cos(a) * 0.262, z + 0.06 - 0.07 * v];
          },
          1.6,
          0.07,
          '#5d3823',
          { nu: 18 },
        );
      }
    for (const x of [-1.17, 1.17]) {
      b.rod(
        [
          [x, y, -0.42],
          [x * 1.02, 1.1, -0.42],
          [x, 1.98, -0.42],
        ],
        0.045,
        '#d99a3c',
        { sides: 8 },
      );
      b.lump(x, 2.04, -0.42, 0.085, '#b8442f', { kind: KIND.metal, sides: 10, rough: 0 });
    }
    b.rod(
      Array.from({ length: 9 }, (_, i) => [
        (i / 8 - 0.5) * 2.34,
        1.96 + 0.17 * Math.sin((Math.PI * i) / 8),
        -0.42,
      ]),
      0.04,
      '#d99a3c',
      { sides: 8 },
    );
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      b.lump((t - 0.5) * 2.3, 1.99 + 0.17 * Math.sin(Math.PI * t), -0.36, 0.045, '#ffe3a4', {
        kind: KIND.glass,
        lit: 1.6,
        rough: 0,
        sides: 8,
      });
    }
  },
  // a square with nothing on it: this is where the clock comes down to
  studio(b) {
    for (const x of [-1.9, 1.9]) {
      b.box(x, 0, 0.1, 0.34, 0.62, 0.34, '#d9a066', { kind: KIND.brick });
      b.box(x, 0.62, 0.1, 0.44, 0.07, 0.44, '#efe2c2');
      b.lump(x, 0.83, 0.1, 0.15, '#efe2c2', { kind: KIND.wash, rough: 0, sides: 12 });
    }
    for (let i = 0; i < 6; i++)
      b.box(0, i * 0.055, 0.35 - i * 0.24, 2.6 - i * 0.12, 0.07, 0.3, '#d6c39a', {
        kind: KIND.slab,
        over: KIND.slab,
      });
  },
  // the picture palace
  apps(b) {
    const w = 3.9,
      h = 2.5,
      trim = '#efe2c2',
      [sw, sh, sy] = [SCREEN.w, SCREEN.h, SCREEN.y];
    b.bend = null;
    b.box(0, 0, -0.55, w, h, 1.1, '#b9604a', { kind: KIND.brick, nu: 5, nv: 5, skip: 'u' });
    for (const k of [-1, 1]) {
      b.box(k * (w / 2 - 0.12), 0, 0.02, 0.36, h + 0.25, 0.3, '#e4b57c', { nv: 5 });
      b.box(k * (w / 2 - 0.12), h + 0.25, 0.02, 0.46, 0.08, 0.4, trim);
      b.lump(k * (w / 2 - 0.12), h + 0.5, 0.02, 0.17, '#2f6f69', {
        kind: KIND.metal,
        sides: 12,
        rough: 0,
        flat: 1.25,
      });
      door(b, k * 1.28, 0.005, 0.4, 0.68, '#2f6f69');
    }
    pane(b, 0, 0.06, 0, 1.1, 0.5, { lit: 0.9, cross: [3, 0], sill: false });
    // the screen's frame, with bulbs all round
    b.quad(
      [-sw / 2, sy, 0.03],
      [sw / 2, sy, 0.03],
      [sw / 2, sy + sh, 0.03],
      [-sw / 2, sy + sh, 0.03],
      '#241812',
      {},
    );
    for (const [x, y, ww, hh] of [
      [0, sy - 0.11, sw + 0.22, 0.11],
      [0, sy + sh, sw + 0.22, 0.11],
      [-sw / 2 - 0.055, sy, 0.11, sh],
      [sw / 2 + 0.055, sy, 0.11, sh],
    ])
      b.box(x, y, 0.07, ww, hh, 0.14, '#d99a3c', { skip: 'b' });
    const bulb = (x, y) =>
      b.lump(x, y, 0.16, 0.034, '#ffe3a4', { kind: KIND.glass, lit: 1.7, rough: 0, sides: 7 });
    for (let i = 0; i <= 16; i++)
      for (const y of [sy - 0.055, sy + sh + 0.055]) bulb((i / 16 - 0.5) * (sw + 0.11), y);
    for (let i = 1; i < 10; i++)
      for (const x of [-sw / 2 - 0.055, sw / 2 + 0.055]) bulb(x, sy + (i / 10) * sh);
    awning(b, 0, 0.8, 0.1, 2.5, 0.42, 0.13, '#b8442f', '#f3e6c6', 17);
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * (w - 0.5),
          e = 0.16 + 0.34 * Math.cos((x / (w - 0.5)) * Math.PI) ** 0.8;
        return [x, h + v * e, 0.02];
      },
      w,
      0.5,
      '#e4b57c',
      { nu: 30, nv: 2 },
    );
    b.sheet(
      (u, v) => {
        const x = (u - 0.5) * (w - 0.4),
          e = 0.16 + 0.34 * Math.max(0, Math.cos((x / (w - 0.4)) * Math.PI)) ** 0.8;
        return [x, h + e + 0.02, 0.12 - 0.24 * v];
      },
      w,
      0.24,
      '#9c4a35',
      { nu: 30 },
    );
    chimney(b, 1.2, h, -0.6, 0.45);
  },
};
export const SCREEN = { w: 2.3, h: 1.42, y: 0.98 };
