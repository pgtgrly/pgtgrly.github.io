/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Early 1970s. No processor and no memory: a few counters that say "white" or "black" while the beam goes by. One colour, big dots.
import { BALL, BAT, DASHES, chance, clamp } from '../place.js';
import { grid, per, sharp } from '../paper.js';

export function dots(stage) {
  let g, px, glow, tex;
  const block = (x, y, w, h) => {
    const [x0, y0, x1, y1] = [Math.max(0, x), Math.max(0, y), Math.min(g.w, x + w), Math.min(g.h, y + h)];
    for (let j = y0; j < y1; j++) px.fill(255, j * g.w + x0, j * g.w + Math.max(x0, x1));
  };
  // blocks around a point of the floor, w and h in metres
  const at = (view, x, z, w, h, least = 1) => {
    const [cx, cy] = view.flat(x, z);
    const [bw, bh] = [
      Math.max(least, sharp((w * view.s0) / g.dot)),
      Math.max(least, sharp((h * view.s0) / g.dot)),
    ];
    block(sharp(g.col(cx) - bw / 2), sharp(g.row(cy) - bh / 2), bw, bh);
  };

  return {
    size(view) {
      g = grid(view, per(view, 2, 1));
      px = new Uint8Array(g.w * g.h);
      glow = new Uint8Array(g.w * g.h);
      stage?.drop(tex);
      tex = stage?.texture(g.w, g.h, { one: true, mips: true, data: glow });
    },
    draw({ view, rally, lift = 0, bare = 0, jump = false }) {
      const { name } = view;
      px.fill(0);
      // the name is the score
      const bw = sharp(name.bw / g.dot);
      const row = (r) => sharp(g.row(name.y + r * name.bh)) - sharp(lift * g.row(view.top));
      // at the end everything goes out, block by block, until there is nothing left but two bars and a ball
      for (const b of name.blocks)
        if (chance(b.col, b.row) >= bare * 1.35)
          block(sharp(g.col(name.x)) + b.col * bw, row(b.row), bw, row(b.row + 1) - row(b.row));
      // the court: two lines, and a net of dashes
      const [y0, y1] = [sharp(g.row(view.top)), sharp(g.row(view.bottom))];
      const [x0, x1] = [
        sharp(g.col(view.flat(-view.X - 0.3, 0)[0])),
        sharp(g.col(view.flat(view.X + 0.3, 0)[0])),
      ];
      const gone = sharp(((x1 - x0) / 2) * clamp(bare * 1.6 - 0.6));
      block(x0 + gone, y0 - 1, x1 - x0 - gone * 2, 1);
      block(x0 + gone, y1, x1 - x0 - gone * 2, 1);
      const n = DASHES * 2 - 1;
      for (let i = 0; i < n; i += 2) {
        if (Math.abs(i / (n - 1) - 0.5) * 2 >= 1.02 - bare * 1.1) continue;
        const [a, b] = [i, i + 1].map((k) => sharp(y0 + 0.5 + ((y1 - y0 - 1) * k) / n));
        block(g.w / 2 - 1, a, 2, b - a);
      }
      // two players, one ball
      for (const bat of rally.bats)
        at(
          view,
          bat.side * (rally.X + 0.02),
          bat.z,
          BAT.thick * 2,
          BAT.half * 2 * (view.sy / view.s0) * 1.02,
          2,
        );
      const b = rally.ball;
      at(view, b.x, b.z, BALL * 1.9, BALL * 1.9, 2);
      // the dog, when it has something to do: a head, a body, a tail
      const d = rally.dog;
      if (d.does !== 'sits') {
        const [dx, dy] = view.flat(d.x, d.z);
        const [c, r] = [sharp(g.col(dx)), sharp(g.row(dy))];
        const s = d.dir;
        const wag = Math.floor(rally.t * 7) & 1;
        block(c - 2, r, 5, 2);
        block(s > 0 ? c + 2 : c - 3, r - 2, 2, 2);
        block(s > 0 ? c - 3 : c + 3, r - 1 - wag, 1, 1);
      }
      // the tube takes a moment to forget
      if (jump) glow.fill(0);
      for (let i = 0; i < px.length; i++) glow[i] = px[i] || glow[i] * 0.55;
      stage?.upload(tex, g.w, g.h, glow, { one: true, mips: true });
      return { tex, tube: 'mono', ...g.cover, ink: glow };
    },
  };
}
