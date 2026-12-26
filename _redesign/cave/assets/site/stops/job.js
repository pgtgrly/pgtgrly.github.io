/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day job: a herd, and one animal in it that somebody was looking for. A few finger marks lead to it.
import { Sheet } from '../hand/sheet.js';
import { pack, picture } from '../stone/paint.js';
import { beast } from '../beasts/herd.js';
import { say } from '../heard.js';

// where each one runs in the picture, how large, what it is and how much yellow earth is in its red: far ones are small and high up
const HERD = [
  [0.08, 0.8, 0.24, 'horse', 0.1],
  [0.33, 0.83, 0.25, 'bison', 0],
  [0.6, 0.82, 0.24, 'horse', 0.5],
  [0.87, 0.8, 0.26, 'bison', 0.1],
  [0.02, 0.5, 0.33, 'bison', 0],
  [0.3, 0.52, 0.32, 'horse', 0.25],
  [0.7, 0.45, 0.36, 'ibex', 1, 'this one'],
  [0.52, 0.1, 0.44, 'bison', 0.1],
  [0.14, 0.12, 0.45, 'horse', 0],
  [0.9, 0.08, 0.42, 'horse', 0.1],
];
export function job({ u, at, tall, fine }) {
  const { pic } = at;
  const k = Math.min(1, pic.w / 1.5) * (tall ? 0.92 : 1);
  const all = HERD.map(([x, y, size, kind, earth, one], i) => {
    const place = { at: [pic.x + (x - 0.5) * pic.w * 0.92, pic.y + y * pic.h * 0.86], size: size * k };
    return Object.assign(
      beast(u, kind, { ...place, order: one ? 12 : 1 + i, fine, earth, late: (i * 0.37) % 1 }),
      { one: Boolean(one) },
    );
  });
  const it = all.find((b) => b.one);
  const box = [pic.x - pic.w * 0.62, pic.y - 0.08, pic.w * 1.24, pic.h + 0.16];
  const marks = picture(u, null, box, 14);
  marks.visible = false;
  marks.own.from.value.set(box[0], pic.y, 9);
  return {
    meshes: [...all, marks],
    beasts: all,
    bulges: all.flatMap((b) => b.bulges.slice(0, 3)),
    tap(x, y) {
      // the one on top first
      const b = [...all].sort((p, q) => q.renderOrder - p.renderOrder).find((p) => p.hit(x, y));
      if (!b?.flee(pic.w * 1.5)) return Boolean(b);
      // and those beside it start as well
      if (!b.one)
        for (const o of all)
          if (o !== b && !o.one && Math.hypot(o.middle[0] - b.middle[0], o.middle[1] - b.middle[1]) < 0.45)
            setTimeout(() => o.flee(pic.w * 1.5), 90 + Math.random() * 260);
      say('herd', { x });
      return true;
    },
    paint: [
      ...['bison', 'horse', 'ibex'].map(
        (kind) => () => all.filter((b) => b.kind === kind).forEach((b) => b.paint()),
      ),
      () => {
        const red = new Sheet(Math.round(1000 * fine), box, 210);
        // the ends of three fingers, wiped along on the way past, no two alike
        const { r } = red;
        const [ex, ey] = [it.home.x + it.home.z * 0.16, it.home.y + it.home.w * 0.28];
        const from = [pic.x - pic.w * 0.3, ey - 0.1];
        for (let i = 0; i < 7; i++) {
          const f = (i + r() * 0.5) / 7;
          const [x, y] = [
            from[0] + (ex - from[0]) * f,
            from[1] + (ey - from[1]) * f + Math.sin(f * 5) * 0.035 + (r() - 0.5) * 0.03,
          ];
          const [l, a] = [0.022 + r() * 0.035, 0.25 + r() * 0.6];
          red.line(
            [
              [x, y],
              [x + Math.cos(a) * l, y + Math.sin(a) * l],
            ],
            0.021 + r() * 0.008,
            (q) => 1.15 - q * 0.75,
            1,
          );
        }
        marks.own.map.value = pack([red]);
        marks.visible = true;
      },
    ],
  };
}
