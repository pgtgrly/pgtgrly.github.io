/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name, at dusk. Its letters are the ground. One red piece hangs in the tree, the other has been blown over to the next stop.
import { setRows } from '../letters.js';
import { rest, go, leap, mend } from './goals.js';

/** How the letters stand on a wide window and on a phone. */
const LOOK = {
  wide: { tall: 2.5, wide: 1, gap: 0.27, x: 1.45, foot: 1.9, drop: 4.05, over: 1.4, crooked: 1 },
  slim: { tall: 3.2, wide: 0.49, gap: 0.16, x: 0.45, foot: 3.6, drop: 4.5, over: 0.5, crooked: 0.55 },
};
export const GAP = 4.5; // to the next stop: only Fetch can jump it

export const top = (letter, x) => {
  let best = -Infinity;
  letter.solid.forEach(([ax, ay], i) => {
    const [bx, by] = letter.solid[(i + 1) % letter.solid.length];
    if (Math.min(ax, bx) > x || Math.max(ax, bx) < x || ax === bx) return;
    best = Math.max(best, ay + ((by - ay) * (x - ax)) / (bx - ax));
  });
  return best;
};

export const buildName = (name, slim) => {
  const look = LOOK[slim ? 'slim' : 'wide'];
  const words = name.trim().split(/\s+/);
  const rows = words.map((text, i) => ({
    text,
    x: look.x,
    y: look.foot + look.drop * (words.length - 1 - i),
    ...look,
    x0: look.x,
  }));
  const long = (r) => {
    const l = setRows([{ ...r, x: 0 }], 0);
    return l.at(-1).x + l.at(-1).width;
  };
  const right = look.x + long(rows[0]);
  rows.slice(1).forEach((r) => (r.x = Math.max(look.x, right + look.over - long(r))));
  rows.forEach((r, i) => (r.x = i ? r.x : look.x));
  const letters = setRows(rows, look.crooked);
  let k = 0;
  const lines = words.map((w) => letters.slice(k, (k += [...w].length)));
  const first = lines[0][0];
  const second = lines[0][1] ?? first;
  const brow = lines[0].at(-1); // the end of the upper row, where Fetch is let down
  const last = lines.at(-1).at(-1);
  const foot = lines.at(-1);
  const at = (l, u) => l.x + l.width * u;
  const on = (l, u) => [at(l, u), top(l, at(l, u))];

  const x1 = Math.max(...last.solid.map((p) => p[0]));
  const y1 = top(last, x1 - 0.7);
  const broken = [];
  const pieces = [];
  const caught = [at(first, 0.66), top(first, at(first, 0.66)) + (slim ? 1.75 : 1.95)];
  // what is missing: a part that can come off, best of all in the lower row
  const spare = [...foot.slice(0, -1), ...lines[0]].find((l) => l.bits.length && l !== last);
  if (spare) {
    pieces.push({ id: 'bar', at: caught, bit: spare.bits[0].shape });
    broken.push({ id: 'bar', at: on(spare, 0.5), needs: 'bar', bit: spare.bits[0].shape });
    spare.bits[0].gone = 'bar';
  }
  const tongue = last.bits[0];
  const far = x1 + GAP;
  pieces.push({ id: 'tongue', at: [far + 1.1, y1 + 0.32], bit: tongue?.shape });
  broken.push({
    id: 'gangway',
    at: on(last, 0.72),
    needs: 'tongue',
    bit: tongue?.shape,
    gives: { planks: [{ from: [x1 - 0.32, y1 - 0.03], to: [far + 0.1, y1 - 0.03] }] },
  });
  if (tongue) tongue.gone = 'gangway';

  const edge = Math.max(...brow.solid.map((p) => p[0]));
  const below = top(last, Math.min(x1 - 0.4, edge + 0.35));
  const drop = brow !== last && words.length > 1;
  const hang = drop ? below + (slim ? 0.9 : 0.62) : 0;
  const goals = [
    rest(1.1),
    spare && leap(caught[0], 'bar'),
    rest(0.35),
    go('dog', at(brow, 0.88)),
    go('robot', at(brow, 0.16)),
    go('dog', at(brow, 0.88)),
    rest(0.25),
    ...(drop
      ? [
          {
            say: 'Fetch is let down',
            lead: 'dog',
            want: (w) => ({
              move: w.pair.dog.x < edge + 0.3 ? 0.6 : 0,
              down: w.pair.dog.y > hang && w.pair.dog.x > edge,
            }),
            second: (w) => ({ pull: !w.pair.taut && w.pair.long > w.pair.lead.length() + 0.15 }),
            until: (w) => !w.pair.dog.ground && w.pair.taut && w.pair.dog.y <= hang,
          },
          rest(1.5, 'tableau'),
          {
            say: 'and lands',
            lead: 'dog',
            want: (w) => ({
              down: w.pair.dog.x < x1 - 0.45,
              move: Math.max(-1, Math.min(1, at(last, 0.6) - w.pair.dog.x)),
            }),
            until: (w) => !!w.pair.dog.ground,
          },
          {
            say: 'and makes room',
            lead: 'dog',
            want: (w) => (w.pair.dog.x > at(last, 0.3) ? { move: -0.7 } : {}),
            until: (w) => w.pair.dog.x <= at(last, 0.32),
          },
          {
            say: 'Botch comes down',
            lead: 'robot',
            want: (w) => {
              const b = w.pair.robot;
              if (b.ground && b.y > below + 1)
                return {
                  move: 1,
                  jump:
                    b.wall === 1 ||
                    (b.x < edge - 0.5 && w.shapes.floor(b.x + 0.45, b.y + 0.4, 1) === null) ||
                    (!b.ground && b.vy > 0),
                };
              return {
                move: b.x < edge + 0.3 ? 0.5 : b.x > Math.min(x1 - 0.45, edge + 0.45) ? -0.7 : 0,
                jump: b.vy > 0,
              };
            },
            until: (w) => !!w.pair.robot.ground && w.pair.robot.y < below + 0.5,
          },
        ]
      : [rest(1, 'tableau')]),
    ...(spare ? [go('dog', at(spare, 0.32)), ...mend(at(spare, 0.62), 'bar', -1), rest(0.6)] : []),
    go('dog', at(last, 0.8)),
    go('robot', at(last, 0.5)),
    {
      say: 'Fetch jumps over',
      lead: 'dog',
      want: (w) => {
        const d = w.pair.dog;
        if (d.ground && d.x > at(last, 0.5) && !w.run) return { move: -0.7 };
        w.run = 1;
        return { move: 1, jump: d.x > x1 - 0.5 };
      },
      until: (w) => w.pieces.find((p) => p.id === 'tongue').held && !!w.pair.dog.ground,
    },
    rest(0.3),
    {
      say: 'and back',
      lead: 'dog',
      want: (w) => {
        const d = w.pair.dog;
        if (d.x < x1 - 0.7) return {};
        return { move: d.x < x1 - 0.2 ? -0.4 : -1, jump: d.x < far + 0.35 };
      },
      until: (w) => w.pair.dog.x < x1 && !!w.pair.dog.ground,
    },
    ...mend(at(last, 0.6), 'gangway', -1),
    rest(0.9),
  ].filter(Boolean);

  return {
    name: 'name',
    x0: look.x - 1,
    x1: far,
    floor: y1,
    letters,
    solids: letters.map((l) => ({ points: l.solid })),
    robot: on(second, 0.4),
    dog: on(first, 0.3),
    pieces,
    broken,
    parts: [{ goals }],
    next: [far, y1],
    edge: [x1, y1],
    tree: { at: on(first, slim ? 0.3 : 0.27), size: slim ? 0.95 : 1.15 },
    // what the camera shows while the page rests here: a window [x0, x1] by [y0, y1] that must be in the picture
    home: slim
      ? { x: [look.x - 0.3, right + look.over + 0.72], y: [-5.02, 15.58] }
      : { x: [0.4, right + look.over + 1.1], y: [-0.35, 11.65] },
  };
};
