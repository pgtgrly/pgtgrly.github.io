/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Early 1980s. Colour has arrived, but only two colours to a square of eight dots: whoever walks through a square paints all of it with their own.
// There are eight colours, and only so many small figures fit on one line. One too many, and they take turns.
import { BALL, BAT, DASHES, TELLY, chance } from '../place.js';
import { grid, per, sharp } from '../paper.js';
import { ONE } from './sprites.js';

const [BLACK, BLUE, RED, GREEN, CYAN, YELLOW, WHITE] = [0, 1, 2, 4, 5, 6, 7];
const BRIGHT = 8;
const hex = (c) =>
  (255 << 24) |
  (parseInt(c.slice(4), 16) << 16) |
  (parseInt(c.slice(2, 4), 16) << 8) |
  parseInt(c.slice(0, 2), 16);
// black, blue, red, pink, green, cyan, yellow, white; then the same again, bright
const COLOURS =
  '08080c 2434b4 b8342c a03cb4 1e8a44 2c9cb4 c0a030 b8b8c0 101018 4058f0 f4584a e070f0 48d068 60e0f0 fce058 ffffff'
    .split(' ')
    .map(hex);
const AT_ONCE = 5; // figures on one line of the screen

export function cells(stage) {
  let g, dots, inks, papers, back, out, tex, wide, high, frame, seen;
  const square = (x, y) => (y >> 3) * wide + (x >> 3);
  const inside = (x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h;
  const dot = (x, y, ink) => {
    if (!inside(x, y)) return;
    dots[y * g.w + x] = 1;
    if (ink !== undefined) inks[square(x, y)] = ink;
  };
  const fill = (cx, cy, w, h, ink, paper, pattern) => {
    for (let y = Math.max(0, cy); y < Math.min(high, cy + h); y++)
      for (let x = Math.max(0, cx); x < Math.min(wide, cx + w); x++) {
        inks[y * wide + x] = ink;
        papers[y * wide + x] = paper;
        for (let j = 0; j < 8; j++)
          for (let i = 0; i < 8; i++)
            dots[(y * 8 + j) * g.w + x * 8 + i] = pattern?.(x * 8 + i, y * 8 + j) ? 1 : 0;
      }
  };
  // a figure: its dots, in one ink
  const put = ({ w, h, px }, x, y, ink, flip = false) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) if (px[j * w + (flip ? w - 1 - i : i)]) dot(x + i, y + j, ink);
  };
  const block = (x, y, w, h, ink) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, ink);
  };

  // wipe the squares that something is about to stand in
  const mask = (x, y, w, h) => {
    for (let j = Math.max(0, y >> 3) * 8; j < Math.min(g.h, ((y + h - 1) | 7) + 1); j++)
      dots.fill(0, j * g.w + (x & ~7), j * g.w + ((x + w - 1) | 7) + 1);
  };

  function room(view) {
    const col = (px) => Math.round(g.col(px) / 8);
    const row = (py) => Math.round(g.row(py) / 8);
    const foot = row(view.see(0, 0, view.wall.back)[1]);
    const [far, near] = [row(view.top), row(view.bottom)];
    // the wall: bricks
    fill(
      0,
      0,
      wide,
      foot,
      BLACK,
      RED,
      (x, y) => y % 8 === 7 || (x + (Math.floor(y / 8) % 2) * 8) % 16 === 15,
    );
    // the openings: evening, a few stars, a hill
    for (const gap of view.gaps) {
      const [a, b] = [-1, 1].map((s) => col(view.see(gap.x + (s * gap.w) / 2, 0, view.wall.back)[0]));
      fill(a, 0, b - a, foot, WHITE + BRIGHT, BLUE, (x, y) => chance(x, y) > 0.994);
      const hill = (x) => foot * 8 - 15 - Math.sin(x * 0.024 + 1) * 9 - Math.sin(x * 0.061) * 4;
      for (let cx = a; cx < b; cx++)
        for (let cy = 0; cy < foot; cy++) {
          const tops = [0, 3, 7].map((i) => hill(cx * 8 + i));
          if (cy * 8 + 7 < Math.min(...tops)) continue;
          if (cy * 8 > Math.max(...tops))
            fill(cx, cy, 1, 1, GREEN + BRIGHT, GREEN, (x, y) => (x * 3 + y * 5) % 11 === 0);
          else fill(cx, cy, 1, 1, GREEN, BLUE, (x, y) => y > hill(x));
        }
    }
    // in front of it: a strip of floor, the kerbs, the court, and us
    fill(0, foot, wide, far - foot, BLACK, BLACK);
    const stripes = (x, y) => (x + y) % 8 < 4;
    const [x0, x1] = [-1, 1].map((s) => col(view.flat(s * (view.X + 0.3), 0)[0]));
    fill(0, far, wide, near - far, BLACK, BLACK);
    fill(
      x0,
      far,
      x1 - x0,
      near - far,
      BLUE + BRIGHT,
      BLACK,
      (x, y) => (y % 16 === 15 && x % 2) || ((x + Math.floor(y / 16) * 40) % 96 === 0 && y % 2),
    );
    fill(x0, far - 1, x1 - x0, 1, BLACK, YELLOW + BRIGHT, stripes);
    fill(x0, near, x1 - x0, 1, BLACK, YELLOW + BRIGHT, stripes);
    fill(0, near + 1, wide, high - near - 1, BLACK, BLACK);
    const mid = g.w / 2;
    const long = (near - far) * 8;
    for (let i = 0; i < DASHES; i++) {
      const [a, b] = [2 * i, 2 * i + 1].map(
        (k) => far * 8 + Math.round((long * (k + 0.25)) / (DASHES * 2 - 0.5)),
      );
      block(mid - 1, a, 2, b - a, WHITE + BRIGHT);
    }
    back = { dots: dots.slice(), inks: inks.slice(), papers: papers.slice(), foot, far };
  }

  return {
    size(view) {
      g = grid(view, per(view, 4, 2), 8);
      [wide, high] = [g.w / 8, g.h / 8];
      dots = new Uint8Array(g.w * g.h);
      inks = new Uint8Array(wide * high);
      papers = new Uint8Array(wide * high);
      out = new Uint32Array(g.w * g.h);
      stage?.drop(tex);
      tex = stage?.texture(g.w, g.h, { mips: true, data: new Uint8Array(out.buffer) });
      frame = 0;
      room(view);
    },
    draw({ view, rally, lift = 0, calm = false }) {
      frame++;
      dots.set(back.dots);
      inks.set(back.inks);
      papers.set(back.papers);
      const { name } = view;
      // the name: every letter has its own squares
      const [bw, bh] = [sharp(name.bw / g.dot), sharp(name.bh / g.dot)];
      const top = sharp(g.row(name.y) - lift * back.far * 8);
      const left = g.w / 2 - sharp((name.cols * bw) / 2);
      const paints = [YELLOW, CYAN, WHITE];
      const at = (b) => [left + b.col * bw, top + b.row * bh];
      for (const b of name.blocks) mask(...at(b), bw, bh);
      for (const b of name.blocks) block(...at(b), bw, bh, paints[b.i % 3] + BRIGHT);
      // everybody who moves, from the back to the front
      const list = [];
      const [tx, ty, ts] = view.see(TELLY.x, 0, -view.Z - TELLY.back);
      const tv = { w: sharp((TELLY.w * ts) / g.dot), h: sharp((TELLY.h * 0.85 * ts) / g.dot) };
      const [tl, tt] = [sharp(g.col(tx) - tv.w / 2), sharp(g.row(ty) - tv.h)];
      for (let y = 0; y < tv.h; y++) for (let x = 0; x < tv.w; x++) dots[(tt + y) * g.w + tl + x] = 0;
      for (let y = tt >> 3; y <= (tt + tv.h - 1) >> 3; y++)
        for (let x = tl >> 3; x <= (tl + tv.w - 1) >> 3; x++)
          [inks[y * wide + x], papers[y * wide + x]] = [WHITE, BLACK];
      for (let i = 0; i < tv.w; i++) for (const y of [0, tv.h - 1]) dot(tl + i, tt + y);
      for (let i = 0; i < tv.h; i++) for (const x of [0, tv.w - 1]) dot(tl + x, tt + i);
      const small = (x, z) => [
        tl + sharp(tv.w / 2 + (x / rally.X) * (tv.w / 2 - 3)),
        tt + sharp(tv.h / 2 + (z / rally.Z) * (tv.h / 2 - 3)),
      ];
      for (const bat of rally.bats)
        for (const k of [-1, 0, 1]) dot(...((p) => [p[0], p[1] + k])(small(bat.side * rally.X, bat.z)));
      dot(...small(rally.ball.x, rally.ball.z));

      const d = rally.dog;
      const runs = d.does !== 'sits';
      const hound = runs ? ONE.runs[Math.floor(d.run * 5) & 1] : ONE.sits;
      const [dx, dy] = view.flat(d.x, d.z);
      list.push({
        z: d.z,
        art: hound,
        x: sharp(g.col(dx) - 8),
        y: (runs ? sharp(g.row(dy)) + 2 : back.far * 8 - 8) - hound.h,
        ink: GREEN + BRIGHT,
        flip: d.dir < 0,
      });
      for (const bat of rally.bats) {
        const f = -bat.side;
        const [bx, by] = view.flat(bat.side * (rally.X + 0.02), bat.z);
        const [w, h] = [sharp((BAT.thick * 2 * view.s0) / g.dot), sharp((BAT.half * 2 * view.sy) / g.dot)];
        list.push({
          z: bat.z,
          x: sharp(g.col(bx) - w / 2),
          y: sharp(g.row(by) - h / 2),
          w,
          h,
          ink: WHITE + BRIGHT,
        });
        const going = Math.abs(bat.v) > 0.3;
        const legs = ONE.legs[going ? 1 + (Math.floor(bat.run * 4) & 1) : 0];
        const y = sharp(g.row(by)) + 9 - 21 - (bat.glad > 0.3 && Math.floor(rally.t * 6) & 1 ? 3 : 0);
        const x = f > 0 ? sharp(g.col(bx) - w / 2) - 16 : sharp(g.col(bx) + w / 2);
        const ink = (f > 0 ? YELLOW : CYAN) + BRIGHT;
        list.push({ z: bat.z, art: ONE.botch, legs, x, y, ink, flip: f < 0, tall: 21 });
      }
      const b = rally.ball;
      const [px, py] = view.flat(b.x, b.z);
      const r = (BALL * view.s0) / g.dot;
      list.push({
        z: b.z,
        x: sharp(g.col(px) - r),
        y: sharp(g.row(py) - r),
        w: sharp(r * 2),
        h: sharp(r * 2),
        round: true,
        ink: WHITE + BRIGHT,
      });

      // how many figures the line already has. Whoever comes too late is not drawn, and next time somebody else is first.
      seen ??= new Uint8Array(2048);
      seen.fill(0);
      const turn = calm ? 0 : frame % list.length;
      for (let k = 0; k < list.length; k++) {
        const o = list[(k + turn) % list.length];
        const h = o.tall ?? o.art?.h ?? o.h;
        let full = false;
        for (let y = Math.max(0, o.y); y < o.y + h; y += 4) if (seen[y] >= AT_ONCE) full = true;
        if (full && !calm) continue;
        for (let y = Math.max(0, o.y); y < o.y + h; y++) seen[y]++;
        if (o.art) {
          put(o.art, o.x, o.y, o.ink, o.flip);
          if (o.legs) put(o.legs, o.x, o.y + o.art.h, o.ink, o.flip);
        } else if (o.round) {
          for (let j = 0; j < o.h; j++)
            for (let i = 0; i < o.w; i++)
              if (Math.hypot(i + 0.5 - o.w / 2, j + 0.5 - o.h / 2) < o.w / 2 + 0.1)
                dot(o.x + i, o.y + j, o.ink);
        } else block(o.x, o.y, o.w, o.h, o.ink);
      }

      for (let y = 0; y < g.h; y++) {
        const line = (y >> 3) * wide;
        for (let x = 0, i = y * g.w; x < g.w; x++, i++)
          out[i] = COLOURS[dots[i] ? inks[line + (x >> 3)] : papers[line + (x >> 3)]];
      }
      stage?.upload(tex, g.w, g.h, new Uint8Array(out.buffer), { mips: true });
      return { tex, tube: 'tube', ...g.cover, px: out };
    },
  };
}
