/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Mid 1980s to 1990. The picture is laid from tiles of eight dots by eight, each with three colours out of one of four boxes of paint, and a colour behind them all.
// People and things are sprites with three colours of their own. The background can roll along by itself, and half of it can stand still.
import { BALL, BAT, DASHES, TELLY, chance } from '../place.js';
import { grid, per, sharp } from '../paper.js';
import { THREE } from './sprites.js';

const hex = (c) =>
  (255 << 24) |
  (parseInt(c.slice(4), 16) << 16) |
  (parseInt(c.slice(2, 4), 16) << 8) |
  parseInt(c.slice(0, 2), 16);
const paint = (text) => text.split(' ').map(hex);
const BEHIND = hex('7cb8f8');
// four boxes of three
const OUT = [BEHIND, ...paint('f8f8f8 88d048 2c8048')];
const WALL = [BEHIND, ...paint('38182c b04c3c e88c5c')];
const WOOD = [BEHIND, ...paint('5c2c24 b06838 e09c58')];
const GREY = [BEHIND, ...paint('181428 f8f8f8 98a0c0')];
const SPRITE = {
  left: [0, ...paint('301420 f07828 f8d8a8')],
  right: [0, ...paint('0c2430 18a088 c8f0d0')],
  dog: [0, ...paint('10303c e87030 f0f0d8')],
  white: [0, ...paint('242038 a8acc8 ffffff')],
};
const AT_ONCE = 8; // tiles of sprites on one line

export function tiles(stage) {
  let g, back, sky, out, tex, frame, busy, lines;
  const dot = (x, y, c) => {
    if (x >= 0 && y >= 0 && x < g.w && y < g.h) out[y * g.w + x] = c;
  };
  const put = ({ w, h, px }, colours, x, y, flip, late) => {
    for (let j = 0; j < h; j++) {
      const line = y + j;
      if (line < 0 || line >= g.h) continue;
      // eight tiles to a line, and no more: whoever is late on this line is missing from it
      if (late && busy[line] + Math.ceil(w / 8) > AT_ONCE) continue;
      busy[line] += Math.ceil(w / 8);
      for (let i = 0; i < w; i++) {
        const c = px[j * w + (flip ? w - 1 - i : i)];
        if (c) dot(x + i, line, colours[c]);
      }
    }
  };

  // what a tile looks like: a number from 0 to 3 for a dot
  const brick = (x, y) => {
    const row = Math.floor(y / 8);
    const [i, j] = [(x + (row & 1) * 8) & 15, y & 7];
    if (j === 7 || i === 15) return 1;
    return j === 0 || i === 0 ? 3 : 2;
  };
  const board = (x, y) => {
    const row = Math.floor(y / 8);
    const [i, j] = [(x + (row % 3) * 32) % 96, y & 7];
    if (j === 7 || i === 95) return 1;
    const grain = (j === 2 || j === 5) && chance(Math.floor((x + row * 13) / 6), row * 8 + j) > 0.62;
    return grain ? 2 : j === 0 ? 3 : (row * 5) % 3 === 0 ? ((x + y) & 1 ? 3 : 2) : 3;
  };
  // a cloud and a tree are the same tiles in other colours: nobody will notice
  const puff = (x, y, w) => {
    const [i, j] = [((x % w) + w) % w, y];
    for (const [cx, cy, r] of [
      [14, 12, 9],
      [27, 8, 11],
      [41, 12, 8],
    ])
      if (Math.hypot(i - cx, j - cy) < r && j < 16)
        return j > 12 || Math.hypot(i - cx - 2, j - cy - 3) > r - 1.5 ? 2 : 1;
    return 0;
  };

  function room(view) {
    const { h, w } = g;
    const row = (py) => Math.round(g.row(py) / 8) * 8;
    const foot = row(view.see(0, 0, view.wall.back)[1]);
    const [far, near] = [row(view.top), row(view.bottom)];
    const gaps = view.gaps.map((gap) =>
      [-1, 1].map((s) => Math.round(g.col(view.see(gap.x + (s * gap.w) / 2, 0, view.wall.back)[0]) / 8) * 8),
    );
    const open = (x) => gaps.some(([a, b]) => x >= a && x < b);
    const [x0, x1] = [-1, 1].map((s) => Math.round(g.col(view.flat(s * (view.X + 0.3), 0)[0]) / 8) * 8);
    back = new Uint32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let c;
        if (y < foot) {
          if (open(x))
            c = 0; // the sky is drawn later: it rolls
          else {
            const edge = gaps.some(([a, b]) => (x >= a - 2 && x < a) || (x >= b && x < b + 2));
            c = edge ? WALL[1] : WALL[brick(x, y)];
          }
        } else if (y < far - 8) c = y < foot + 2 ? WOOD[1] : WOOD[board(x + 40, y)];
        else if (y >= near + 8) c = y < near + 10 ? WOOD[1] : WOOD[board(x + 40, y)];
        else if (x < x0 || x >= x1) c = WOOD[board(x + 40, y)];
        else if (y < far || y >= near) {
          const j = (y - (y < far ? far - 8 : near)) & 7;
          c = GREY[j === 0 || j === 7 || x === x0 || x === x1 - 1 ? 1 : j < 4 ? 2 : (x & 15) === 7 ? 1 : 3];
        } else {
          // the court: paler, ruled in squares of two tiles
          const [i, j] = [(x - x0) & 15, (y - far) & 15];
          const light = (((x - x0) >> 4) + ((y - far) >> 4)) & 1;
          c =
            i === 15 || j === 15
              ? WOOD[light ? 2 : 1]
              : i === 0 || j === 0
                ? WOOD[3]
                : light
                  ? WOOD[3]
                  : WOOD[(i + j) % 4 === 0 ? 3 : 2];
          if (y - far < 3) c = WOOD[1];
        }
        back[y * w + x] = c;
      }
    const long = near - far;
    for (let i = 0; i < DASHES; i++) {
      const [a, b] = [2 * i, 2 * i + 1].map(
        (k) => far + Math.round((long * (k + 0.25)) / (DASHES * 2 - 0.5)),
      );
      for (let y = a; y < b; y++)
        for (let x = w / 2 - 2; x < w / 2 + 2; x++)
          back[y * w + x] = GREY[y === b - 1 || x === w / 2 + 1 ? 3 : 2];
    }
    sky = { foot, far, gaps };
    lines = null;
  }

  // what is outside: three strips that roll at three speeds, by moving the start of each line
  function outside(t) {
    const { foot, gaps } = sky;
    const [far, mid, fast] = [t * 3, t * 7, t * 13].map(Math.floor);
    lines ??= Array.from({ length: 512 }, (_, x) => [
      Math.round(26 + Math.sin(x * 0.0491) * 7 + Math.sin(x * 0.1473) * 2),
      Math.round(11 + Math.sin(x * 0.0245 + 2) * 4),
    ]);
    for (const [a, b] of gaps)
      for (let x = Math.max(0, a); x < Math.min(g.w, b); x++) {
        const [h1] = lines[(x + mid) & 511];
        const [, h2] = lines[(x + fast) & 511];
        const wx = x + far;
        for (let y = 0; y < foot; y++) {
          const up = foot - y;
          let c = 0;
          if (up <= h2) c = up === h2 ? 2 : (x + fast + y * 3) % 7 === 0 ? 2 : 3;
          else if (up <= h1) c = up > h1 - 2 ? 2 : ((x + mid) >> 2) % 5 === (y >> 1) % 5 ? 3 : 2;
          else {
            const n = Math.floor(wx / 72);
            const top = 10 + Math.floor(chance(n, 7) * (foot - 66));
            const p = y >= top && y < top + 16 ? puff(wx, y - top, 72) : 0;
            c = p === 1 ? 1 : p === 2 ? 1 : 0;
            if (p === 2 && (x + y) & 1) c = 0;
          }
          out[y * g.w + x] = OUT[c];
        }
      }
  }

  return {
    size(view) {
      g = grid(view, per(view, 4, 2), 8);
      out = new Uint32Array(g.w * g.h);
      busy = new Uint8Array(g.h);
      stage?.drop(tex);
      tex = stage?.texture(g.w, g.h, { mips: true, data: new Uint8Array(out.buffer) });
      frame = 0;
      room(view);
    },
    draw({ view, rally, lift = 0, calm = false, t = 0 }) {
      frame++;
      out.set(back);
      outside(t);
      busy.fill(0);
      const { name } = view;
      // the name: blocks with a light edge and a dark one
      const [bw, bh] = [sharp(name.bw / g.dot), sharp(name.bh / g.dot)];
      const top = sharp(g.row(name.y) - lift * sky.far);
      const left = g.w / 2 - sharp((name.cols * bw) / 2);
      const has = new Set(name.blocks.map((b) => b.row * 99 + b.col));
      for (const pass of [0, 1])
        for (const b of name.blocks) {
          const [side, under] = [!has.has(b.row * 99 + b.col + 1), !has.has((b.row + 1) * 99 + b.col)];
          const [x, y] = [left + b.col * bw, top + b.row * bh];
          for (let j = 0; j < bh; j++)
            for (let i = 0; i < bw; i++)
              if (!pass) {
                if (y + j + 2 < sky.foot) dot(x + i + 1, y + j + 2, GREY[1]);
              } else dot(x + i, y + j, GREY[(under && j === bh - 1) || (side && i === bw - 1) ? 3 : 2]);
        }
      // the television stands with its back to the wall
      const [tx, ty, ts] = view.see(TELLY.x, 0, -view.Z - TELLY.back);
      const tv = { w: sharp((TELLY.w * ts) / g.dot), h: sharp((TELLY.h * 0.92 * ts) / g.dot) };
      const [tl, tt] = [sharp(g.col(tx) - tv.w / 2), Math.min(sky.far - 8, sharp(g.row(ty))) - tv.h];
      for (let j = 0; j < tv.h; j++)
        for (let i = 0; i < tv.w; i++) {
          const rim = !i || !j || i === tv.w - 1 || j === tv.h - 1;
          const glass = i > 1 && j > 1 && i < tv.w - 6 && j < tv.h - 3;
          dot(tl + i, tt + j, rim || glass ? WALL[1] : i >= tv.w - 6 && j % 3 === 0 ? WALL[1] : WALL[3]);
        }
      const [gw, gh] = [tv.w - 8, tv.h - 5];
      const on = (x, z) => [
        tl + 2 + sharp(gw / 2 + (x / rally.X) * (gw / 2 - 2) - 0.5),
        tt + 2 + sharp(gh / 2 + (z / rally.Z) * (gh / 2 - 1.5) - 0.5),
      ];
      for (const bat of rally.bats)
        for (const k of [0, 1]) dot(on(bat.side * rally.X, 0)[0], on(0, bat.z)[1] + k, GREY[2]);
      dot(...on(rally.ball.x, rally.ball.z), GREY[2]);

      // sprites, the nearest first; every other picture the other way round, so that nobody is missing for long
      const list = [];
      const d = rally.dog;
      const runs = d.does !== 'sits';
      const [dx, dy] = view.flat(d.x, d.z);
      const hound = runs ? THREE.runs[Math.floor(d.run * 4.5) & 1] : THREE.sits;
      list.push([
        hound,
        SPRITE.dog,
        sharp(g.col(dx) - 12),
        (runs ? sharp(g.row(dy)) + 3 : sky.far - 7) - hound.h,
        d.dir < 0,
      ]);
      for (const bat of rally.bats) {
        const f = -bat.side;
        const [bx, by] = view.flat(bat.side * (rally.X + 0.02), bat.z);
        const [w, h] = [sharp((BAT.thick * 2 * view.s0) / g.dot), sharp((BAT.half * 2 * view.sy) / g.dot)];
        const plank = {
          w,
          h,
          px: new Uint8Array(w * h).map((_, i) =>
            ((x, y) => (!x || !y || x === w - 1 || y === h - 1 ? 1 : x === w - 2 || y > h - 4 ? 2 : 3))(
              i % w,
              Math.floor(i / w),
            ),
          ),
        };
        list.push([plank, SPRITE.white, sharp(g.col(bx) - w / 2), sharp(g.row(by) - h / 2), false]);
        const legs = THREE.legs[Math.abs(bat.v) > 0.3 ? 1 + (Math.floor(bat.run * 4) & 1) : 0];
        const hop = bat.glad > 0.3 && Math.floor(rally.t * 6) & 1 ? 3 : 0;
        const x = f > 0 ? sharp(g.col(bx) - w / 2) - 21 : sharp(g.col(bx) + w / 2) - 3;
        const y = sharp(g.row(by)) + 10 - 29 - hop;
        const colours = bat.side < 0 ? SPRITE.left : SPRITE.right;
        list.push([THREE.botch, colours, x, y, f < 0], [legs, colours, x, y + THREE.botch.h, f < 0]);
      }
      const b = rally.ball;
      const [px, py] = view.flat(b.x, b.z);
      const r = (BALL * view.s0) / g.dot;
      const size = sharp(r * 2) + 1;
      const turn = Math.floor(b.x * 3) & 3;
      const round = {
        w: size,
        h: size,
        px: new Uint8Array(size * size).map((_, i) => {
          const [x, y] = [(i % size) + 0.5 - size / 2, Math.floor(i / size) + 0.5 - size / 2];
          const l = Math.hypot(x, y);
          if (l > size / 2) return 0;
          if (l > size / 2 - 1) return 1;
          const a = turn * 1.57 + 0.6;
          return Math.hypot(x - Math.cos(a) * 2, y - Math.sin(a) * 2) < 1.1 ? 2 : x + y > size * 0.32 ? 2 : 3;
        }),
      };
      list.unshift([round, SPRITE.white, sharp(g.col(px) - size / 2), sharp(g.row(py) - size / 2), false]);
      if (!calm && frame & 1) list.reverse();
      for (const [art, colours, x, y, flip] of list) put(art, colours, x, y, flip, !calm);
      stage?.upload(tex, g.w, g.h, new Uint8Array(out.buffer), { mips: true });
      return { tex, tube: 'tube', ...g.cover, px: out };
    },
  };
}
