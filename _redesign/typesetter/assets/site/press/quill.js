/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A quill that writes on its own. It draws one long flourish in red on the black sheet, thick on the way down and thin on the way up,
// and then it waits at the end of it.
//
//   const q = quill({ s, touch });  q.fit(play); q.write(page, t); q.tick(dt); q.put(b, down)
import { clamp, mix, smooth } from './ease.js';
import { round } from './round.js';

const CREAM = { tint: [1, 0.93, 0.8], gloss: 0.25, wear: 0, simple: true, r: 1.2 },
  // where it goes, in shares of the room it has
  WAY = [
    [0.05, 0.47],
    [0.13, 0.2],
    [0.24, 0.12],
    [0.27, 0.32],
    [0.18, 0.44],
    [0.2, 0.22],
    [0.4, 0.09],
    [0.52, 0.25],
    [0.43, 0.43],
    [0.37, 0.24],
    [0.54, 0.08],
    [0.66, 0.2],
    [0.6, 0.38],
    [0.52, 0.27],
    [0.64, 0.12],
    [0.8, 0.32],
  ];

export function quill({ s, touch }) {
  let way = null,
    page = null,
    gone = 0, // px
    drawn = 0;
  const at = (px) => way[clamp(Math.floor(px / 4), 0, way.length - 1)];
  function draw() {
    const until = Math.min(gone / 4, way.length - 1);
    for (; drawn <= until; drawn++) {
      const [x, y, a] = way[drawn],
        [px, py] = way[Math.max(0, drawn - 1)],
        end = Math.min(1, drawn / 14, (way.length - drawn) / 22),
        across = (4.6 + 6.4 * Math.max(0, Math.sin(a)) ** 1.4) * mix(0.6, 1, end) * s.e,
        many = Math.ceil(12 / across);
      for (let i = 1; i <= many; i++)
        touch(page, mix(px, x, i / many), mix(py, y, i / many), { across, kind: 2, much: 1 });
    }
  }
  return {
    write(its, t) {
      page = its;
      const { play } = its.forme;
      way = round(WAY.map(([x, y]) => [play.x + x * play.w, play.y + y * play.h]));
      gone = t > 3 ? 1e6 : -230 * s.e;
      drawn = 0;
      if (t > 3) draw();
    },
    tick(dt) {
      if (!way || !page.ready) return;
      gone += dt * 330 * s.e;
      draw();
    },
    put(b, down) {
      if (!way) return;
      const [x, y] = at(gone),
        { e, time } = s,
        writes = gone > 0 && gone < way.length * 4,
        waits = smooth((gone - way.length * 4) / 90),
        long = clamp(page.forme.play.h * 0.55, 120 * e, 270 * e),
        off = gone < 0 ? -gone * 0.6 : 0;
      b.save();
      b.move(x + off, y + down - off * 0.7 - waits * 9 * e, -4 * e - waits * 12 * e - off * 0.4);
      b.turn('z', 0.62 + 0.12 * waits + (writes ? 0.09 * Math.sin(time * 19) : 0.05 * Math.sin(time * 1.3)));
      b.turn('x', -0.34);
      b.rod(0, 0, 0, 0, -long, 0, 1.7 * e, { ...CREAM, tint: [0.92, 0.72, 0.45], gloss: 0.6 });
      b.rod(0, 0, 0, 0, -long * 0.09, 0, 2.1 * e, { ...CREAM, tint: [0.5, 0.06, 0.03], gloss: 0.9 });
      const many = 20;
      for (let i = 0; i < many; i++) {
        const t = i / (many - 1),
          full = Math.sin(clamp(t * 0.93 + 0.07) * Math.PI) ** 0.6,
          bend = 0.03 * Math.sin(time * 2.1 + t * 5);
        for (const side of [-1, 1]) {
          const w = long * (side > 0 ? 0.19 : 0.13) * full;
          b.save();
          b.move(0, -long * mix(0.27, 0.99, t), 0);
          b.turn('y', side * (0.34 + bend));
          b.turn('z', side * -0.62);
          b.block((side * w) / 2, 0, 0, w, long * 0.052, 1.6 * e, CREAM);
          b.restore();
        }
      }
      b.restore();
    },
  };
}
