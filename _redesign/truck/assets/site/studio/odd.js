/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Strange consequences. Sound the horn behind the studio's truck and one of three things happens, each in turn.
import { V } from '../kit/geo.js';
import { smooth as ease, TAU } from '../kit/shape.js';
import { say } from '../page.js';
import { spelling } from '../words.js';

const LONG = 7;
const [FLOATS, TURNS, GOES_OFF] = [0, 1, 2];
const SAID = [
  'The truck floats away on a string, thinks about it, and comes back.',
  'The world turns over once.',
  'It goes off. It was full of marigolds.',
];

export function odd(w, { flowers, letters }) {
  let times = 0;
  const at = V();
  const it = {
    now: null, // { kind, t }
    up: 0, // how far the truck has floated, 0 to 1
    over: 0, // how far the world has turned, in radians
    size: 1, // the bomb's
    get k() {
      return it.now ? it.now.t / LONG : null;
    },
    // while the truck or the world is somewhere else, its words can't be read
    get busy() {
      return it.up > 0.03 || (it.over > 0.04 && it.over < TAU - 0.04);
    },
    start() {
      const { before, after } = spelling(letters.now);
      if (w.calm) {
        letters.bang(w.t - 2);
        say(
          before
            ? `The roof spells ${letters.more ? after : before}.`
            : 'The lights on the roof change places.',
        );
        return true;
      }
      if (it.now) return false;
      it.now = { kind: ++times % 3, t: 0 };
      letters.bang(w.t + 0.35);
      const spelt = letters.more ? [before, after] : [after, before];
      const word = before ? ` The bang turned ${spelt[0]} into ${spelt[1]}.` : '';
      say(SAID[it.now.kind] + word);
      if (it.now.kind === GOES_OFF) {
        const p = w.cur.position;
        flowers.burst(at.set(p.x, w.cur.userData.roof + p.y + 0.6, p.z - 0.5));
      }
      return true;
    },
    stop() {
      Object.assign(it, { now: null, up: 0, over: 0, size: 1 });
    },
    // cur has just been put on the road: move it from there
    tick(dt) {
      Object.assign(it, { up: 0, over: 0, size: 1 });
      if (!it.now) return;
      it.now.t += dt;
      if (it.now.t > LONG) return it.stop();
      const { k } = it;
      if (it.now.kind === TURNS) it.over = ease(0.06, 0.72, k) * TAU;
      if (it.now.kind === GOES_OFF) it.size = k < 0.05 ? 1 + k * 5 : k < 0.1 ? 0 : ease(0.3, 0.75, k);
      if (it.now.kind !== FLOATS) return;
      it.up = ease(0.04, 0.5, k) * (1 - ease(0.62, 0.98, k));
      it.size = 1 + it.up * 0.45;
      const { position: p, rotation: r } = w.cur;
      p.y += it.up * 3.2;
      p.z -= it.up * 2.2;
      r.z += Math.sin(w.t * 1.3) * 0.12 * it.up;
      r.x -= it.up * 0.16;
    },
  };
  return it;
}
