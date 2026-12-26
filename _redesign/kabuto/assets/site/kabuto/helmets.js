/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stop with the posts: a helmet for each one, on a black table that has been polished until it is a mirror.
import * as T from '../kit/three.min.js';
import { whole } from '../kit/detail.js';
import { V } from '../kit/geo.js';
import { CRESTS } from './crests.js';
import { helmet, stand } from './helmet.js';
import { matter, TONE } from './matter.js';
import { Mirror } from './mirror.js';
import { Spring } from './spring.js';

const STEP = 400; // from one helmet to the next
export const TABLE = -200; // the table top, under the rims
const EDGE = 230; // how far the table comes forward
const SILK = [
  [0.0075, 0.0195, 0.083],
  [0.42, 0.03, 0.018],
  [0.72, 0.3, 0.05],
  [0.02, 0.09, 0.075],
  [0.3, 0.27, 0.2],
];
const WHITE = [0.3, 0.27, 0.2];
const BOWLS = [TONE.black, '#241a16', TONE.black, '#5e130c', TONE.black];

// `total` is how many posts there are altogether. A post keeps its crest when newer ones come, and no two neighbours have the same
export function helmets(flame, x, many, total = many) {
  const group = new T.Group(),
    stuff = matter(flame),
    list = [];
  group.position.x = x;
  for (let i = 0; i < many; i++) {
    const n = CRESTS.length,
      k = (n - ((total - i) % n)) % n,
      dye = SILK[k],
      place = new T.Group(),
      swing = new T.Group(),
      crest = new T.Group();
    const hat = helmet(flame, { tone: BOWLS[k], dye: (d) => (d > 0.7 && k !== 4 ? WHITE : dye) });
    crest.position.set(0, 70, 60);
    const made = new T.Mesh(whole(CRESTS[k]()), stuff);
    made.position.copy(crest.position).negate();
    crest.add(made);
    hat.add(crest);
    swing.add(hat);
    const foot = new T.Mesh(stand(170), stuff);
    foot.position.y = TABLE;
    place.add(swing, foot);
    place.position.x = (i - (many - 1) / 2) * STEP;
    swing.rotation.y = 0.12 - (place.position.x / STEP) * 0.16;
    group.add(place);
    const rock = new Spring({ stiff: 70, loss: 3 }),
      turn = new Spring({ stiff: 20, loss: 4 }),
      rest = swing.rotation.y;
    list.push({
      radius: 170,
      where: () => place.localToWorld(V(0, 70, 0)),
      rock,
      turn,
      nudge() {
        rock.kick(2.2);
        turn.kick(k % 2 ? 1.4 : -1.4);
      },
      tick(dt, t) {
        crest.rotation.set(rock.tick(dt) * 0.5, 0, rock.at * 0.32 + Math.sin(t * 0.7 + i * 2) * 0.004);
        swing.rotation.y = rest + turn.tick(dt);
      },
    });
  }
  const mirror = new Mirror(flame, { wide: Math.max(1, many) * STEP + 360, deep: EDGE * 2, x, y: TABLE });
  // the mirror works in the world's own places, so it stands outside the group
  return { group, list, mirror, step: STEP, edge: V(x, TABLE - 34, EDGE) };
}
