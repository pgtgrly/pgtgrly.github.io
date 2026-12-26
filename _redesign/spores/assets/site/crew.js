/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as this sea made them: a copper diver and his copper dog, long enough on board for vines to move in.
import * as T from './kit/three.min.js';
import { Puppet, ROBOT_POSES, FETCH_POSES, towards } from './kit/mascot.js';
import { rng, TAU } from './kit/shape.js';
import { V, at, ball, box, can, paint, painted, pipe, ring, turn } from './kit/geo.js';

const COPPER = '#c4703a';
const DARK = '#7c3f22';
const BRASS = '#d9a441';
const OAK = '#7a5230';
const IVORY = '#efe2c4';
const TEAL = '#2f7d74';
const LEAF = ['#3c8f4a', '#69b04a', '#2c6f45'];
const PETAL = ['#ff8fa3', '#fff0d0', '#ffc24a'];
const EYES = '#dff7d2';

// copper that has been out in the weather: green in the hollows, bright where it is touched
const weathered = () =>
  painted({
    key: 'weathered',
    coat: 0.25,
    head: 'float gr(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,o);n+=w.x*w.y*w.z*fract(sin(dot(i+o,vec3(12.98,78.23,37.72)))*43758.5);}return n;}',
    frag: 'float old=gr(vO*5.)*.6+gr(vO*13.)*.4;old=smoothstep(.5,.68,old)*step(.3,pm);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.46,.38),old*.75);pm*=1.-old*.7;pr=mix(pr,.85,old);',
  });

const copper = (g, tone = COPPER) => paint(g, tone, 0.34, 0.85);
const brass = (g) => paint(g, BRASS, 0.28, 0.9);
const rubber = (g, tone = DARK) => paint(g, tone, 0.75, 0);
const glow = (g, tone = EYES, k = 2.2) => paint(g, tone, 0.3, 0, k);
const both = (f) => [-1, 1].flatMap(f);

// a ring of bolts round a window
const bolts = (n, r, size, z) =>
  Array.from({ length: n }, (_, i) =>
    brass(at(ball(size, 8, 6), Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r, z)),
  );
// a handful of leaves, and a flower now and then, sitting on a round thing
function sprouts(seed, n, place, size = 0.1) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = place(r);
    const turnBy = [r() * 0.9 - 0.2, r() * TAU, r() * 0.8 - 0.4];
    if (i % 6 === 5)
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        out.push(
          paint(
            at(
              ball(size * 0.34, 8, 6),
              p.x + Math.cos(a) * size * 0.4,
              p.y + 0.03,
              p.z + Math.sin(a) * size * 0.4,
              0,
              0,
              0,
              [1, 0.5, 1],
            ),
            PETAL[i % 3],
            0.6,
          ),
        );
      }
    else out.push(paint(at(ball(size, 8, 6), p.x, p.y, p.z, ...turnBy, [0.42, 0.13, 1]), LEAF[i % 3], 0.6));
  }
  return out;
}
const eyes = (gap, w, h) => ({
  open: both((s) => glow(at(box(w, h, 0.02, 0.012), s * gap, 0, 0))),
  happy: both((s) =>
    [-1, 1].map((k) =>
      glow(at(box(w * 1.25, w * 0.45, 0.02, 0.01), s * gap + k * w * 0.4, 0, 0, 0, 0, k * -0.75)),
    ),
  ),
  shut: both((s) => glow(at(box(w * 1.6, w * 0.38, 0.02, 0.01), s * gap, 0, 0))),
});

export function makeBotch() {
  const p = new Puppet(ROBOT_POSES, { mat: weathered(), seed: 3 });
  // a small oak barrel with copper hoops, and a porthole with a lamp in it
  p.add(
    'body',
    null,
    [0, 0.42, 0],
    [
      paint(
        turn(
          [
            [0.2, 0],
            [0.31, 0.03],
            [0.385, 0.3],
            [0.31, 0.6],
            [0.2, 0.63],
          ],
          26,
        ),
        OAK,
        0.8,
      ),
      ...[0.09, 0.5].map((y) => copper(at(ring(0.345, 0.032, 30, 8), 0, y, 0, Math.PI / 2))),
      brass(at(ring(0.17, 0.04, 26, 8), 0, 0.31, 0.385)),
      glow(at(ball(0.155, 20, 12), 0, 0.31, 0.37, 0, 0, 0, [1, 1, 0.4]), '#ffd79a', 0.75),
      copper(at(can(0.15, 0.2, 0.14, 24), 0, 0.67, 0)),
      ...both((s) => brass(at(ball(0.115, 16, 10), s * 0.36, 0.47, 0))),
    ],
  );
  // the diver’s helmet: a copper globe, a wide dark window, a small one on each side where ears would be
  p.add(
    'head',
    'body',
    [0, 0.72, 0],
    [
      copper(at(ball(0.62, 36, 24), 0, 0.5, 0, 0, 0, 0, [1.04, 0.86, 0.94])),
      copper(at(can(0.42, 0.47, 0.1, 32), 0, 0.02, 0)),
      ...bolts(14, 0.45, 0.03, 0).map((g) => at(g, 0, 0.04, 0, Math.PI / 2)),
      brass(at(box(0.98, 0.7, 0.16, 0.2, 5), 0, 0.5, 0.5)),
      paint(at(box(0.84, 0.56, 0.12, 0.16, 5), 0, 0.5, 0.545), '#0c1513', 0.08, 0.1),
      ...both((s) => [
        brass(at(ring(0.17, 0.045, 22, 8), s * 0.63, 0.47, -0.02, 0, Math.PI / 2)),
        paint(at(ball(0.15, 16, 10), s * 0.61, 0.47, -0.02, 0, 0, 0, [0.35, 1, 1]), '#17332e', 0.1),
      ]),
      ...sprouts(
        5,
        30,
        (r) => {
          const a = 2.1 + r() * 2.6;
          const h = r() ** 0.6 * 0.95;
          return V(
            Math.cos(a) * h * 0.52,
            0.52 + Math.sqrt(1 - h * h * 0.8) * 0.53,
            -0.1 + Math.sin(a) * h * 0.42,
          );
        },
        0.12,
      ),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.19, 0.12, 0.27)))
    p.add(name, 'head', [0, 0.51, 0.615], pieces, 'glow');
  // the aerial is a stalk now, and its tip a seed pod that glows
  p.add(
    'antenna',
    'head',
    [-0.24, 0.98, -0.05],
    [
      paint(
        pipe(
          [V(0, 0, 0), V(-0.03, 0.2, 0), V(-0.15, 0.38, 0.02), V(-0.16, 0.5, 0.03)],
          (t) => 0.035 - t * 0.014,
          8,
          14,
        ),
        LEAF[2],
        0.6,
      ),
      glow(at(ball(0.1, 16, 12), -0.16, 0.58, 0.03, 0, 0, 0, [0.85, 1.15, 0.85]), '#ff9a3c', 1.5),
      paint(at(ball(0.11, 10, 6), -0.27, 0.36, 0, 0.3, 0.4, 0.5, [1, 0.14, 0.5]), LEAF[1], 0.6),
    ],
  );
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    p.add(
      'arm' + side,
      'body',
      [s * 0.4, 0.48, 0],
      [
        rubber(at(new T.CapsuleGeometry(0.085, 0.17, 6, 14), 0, -0.13, 0)),
        copper(at(can(0.105, 0.105, 0.07, 18), 0, -0.26, 0)),
      ],
    );
    p.add(
      'fore' + side,
      'arm' + side,
      [0, -0.27, 0],
      [
        rubber(at(new T.CapsuleGeometry(0.08, 0.12, 6, 14), 0, -0.1, 0)),
        copper(at(can(0.1, 0.12, 0.08, 18), 0, -0.2, 0)),
        rubber(at(ball(0.12, 16, 12), 0, -0.29, 0.01), '#3b2a20'),
      ],
    );
    // boots with lead soles, a little too big
    p.add(
      'leg' + side,
      'body',
      [s * 0.19, 0.04, 0],
      [
        rubber(at(can(0.13, 0.13, 0.26, 18), 0, -0.12, 0)),
        copper(at(can(0.15, 0.15, 0.05, 18), 0, -0.19, 0)),
        rubber(at(box(0.3, 0.19, 0.44, 0.09, 4), 0, -0.29, 0.07), '#4a2f1f'),
        paint(at(box(0.32, 0.07, 0.46, 0.025, 2), 0, -0.385, 0.07), '#54595c', 0.5, 0.7),
      ],
    );
  }
  p.add(
    'mug',
    'foreR',
    [0, -0.28, 0.1],
    [
      paint(at(can(0.17, 0.15, 0.27, 26), 0, 0.03, 0.12), IVORY, 0.35),
      copper(at(ring(0.168, 0.016, 26, 6), 0, 0.165, 0.12, Math.PI / 2)),
      paint(at(can(0.145, 0.145, 0.01, 22), 0, 0.168, 0.12), '#4b2a1a', 0.15),
      paint(at(ring(0.085, 0.028, 20, 8), 0.18, 0.03, 0.12), IVORY, 0.35),
    ],
  );
  // the slow match he lights the mortar with
  const match = p.add(
    'match',
    'foreL',
    [0, -0.3, 0.02],
    [
      paint(at(can(0.022, 0.026, 1.0, 10), 0, 0, 0.42, Math.PI / 2), OAK, 0.8),
      glow(at(ball(0.05, 12, 8), 0, 0, 0.94), '#ff7a2a', 3),
    ],
  );
  match.visible = false;
  return p;
}

export function makeFetch() {
  const p = new Puppet(FETCH_POSES, { mat: weathered(), seed: 5 });
  p.add(
    'body',
    null,
    [0, 0.62, 0],
    [
      copper(at(new T.CapsuleGeometry(0.25, 0.52, 8, 22), 0, 0, 0, Math.PI / 2), TEAL),
      paint(at(box(0.5, 0.2, 0.86, 0.1, 4), 0, 0.17, -0.02), IVORY, 0.5),
      ...[-0.27, 0.3].map((z) => brass(at(ring(0.258, 0.028, 28, 8), 0, 0, z))),
      copper(at(can(0.16, 0.19, 0.26, 20), 0, 0.17, 0.48, 0.75), TEAL),
      // rope for a collar, with a ship’s bell
      paint(at(ring(0.19, 0.05, 26, 8), 0, 0.2, 0.52, Math.PI / 2 + 0.75), '#d8432b', 0.9),
      brass(
        at(
          turn(
            [
              [0.02, 0.09],
              [0.05, 0.08],
              [0.06, 0.02],
              [0.085, -0.02],
              [0, -0.02],
            ],
            16,
          ),
          0,
          0.02,
          0.7,
        ),
      ),
      ...both((s) => [
        brass(at(box(0.05, 0.2, 0.07, 0.015), s * 0.255, -0.02, -0.02)),
        brass(at(box(0.05, 0.07, 0.2, 0.015), s * 0.255, -0.02, -0.02)),
      ]),
      ...sprouts(9, 13, (r) => V((r() - 0.5) * 0.36, 0.28, -0.36 + r() * 0.5), 0.09),
    ],
  );
  p.add(
    'head',
    'body',
    [0, 0.3, 0.6],
    [
      paint(at(ball(0.31, 28, 18), 0, 0.24, 0.04, 0, 0, 0, [0.98, 0.92, 0.94]), IVORY, 0.45),
      brass(at(box(0.5, 0.33, 0.1, 0.12, 4), 0, 0.29, 0.25)),
      paint(at(box(0.42, 0.25, 0.08, 0.09, 4), 0, 0.29, 0.28), '#0c1513', 0.08, 0.1),
      paint(at(box(0.34, 0.2, 0.36, 0.09, 4), 0, 0.06, 0.38), IVORY, 0.45),
      copper(at(box(0.3, 0.06, 0.3, 0.025, 2), 0, -0.05, 0.36), TEAL),
      rubber(at(ball(0.07, 14, 10), 0, 0.17, 0.555, 0, 0, 0, [1, 0.75, 0.7]), '#1d2a28'),
    ],
  );
  for (const [name, pieces] of Object.entries(eyes(0.105, 0.075, 0.15)))
    p.add(name, 'head', [0, 0.3, 0.338], pieces, 'glow');
  // his ears are two big leaves, and his tail a tendril that never stops
  p.add(
    'ear',
    'head',
    [0, 0.44, -0.02],
    both((s) => [
      paint(at(ball(0.2, 14, 10), s * 0.31, -0.16, -0.03, 0, 0, s * 0.18, [0.16, 1.05, 0.62]), LEAF[2], 0.6),
      paint(at(can(0.012, 0.018, 0.34, 6), s * 0.345, -0.16, -0.03, 0, 0, s * 0.18), LEAF[1], 0.6),
    ]),
  );
  p.add(
    'antenna',
    'head',
    [0.08, 0.5, 0],
    [
      paint(at(can(0.016, 0.022, 0.16, 8), 0, 0.07, 0), LEAF[2], 0.6),
      glow(at(ball(0.07, 14, 10), 0, 0.19, 0), '#ff9a3c', 1.5),
    ],
  );
  const curl = Array.from({ length: 9 }, (_, i) => V(0, 0.09 * i, -0.14 * Math.sin(i * 0.5) - 0.1));
  p.add(
    'tail',
    'body',
    [0, 0.08, -0.42],
    [
      paint(
        pipe([V(0, 0, 0), ...curl], (t) => 0.05 - t * 0.026, 9, 26),
        LEAF[0],
        0.55,
      ),
      ...sprouts(3, 7, (r) => curl[2 + Math.floor(r() * 6)].clone().add(V((r() - 0.5) * 0.08, 0, 0)), 0.07),
    ],
  );
  for (const [end, z] of [
    ['F', 0.34],
    ['B', -0.34],
  ])
    for (const [side, s] of [
      ['L', -1],
      ['R', 1],
    ])
      p.add(
        'leg' + end + side,
        'body',
        [s * 0.18, -0.1, z],
        [
          brass(at(ball(0.1, 16, 10), 0, 0, 0)),
          copper(at(can(0.06, 0.05, 0.4, 14), 0, -0.22, 0), TEAL),
          rubber(at(box(0.16, 0.11, 0.24, 0.045, 3), 0, -0.465, 0.05), IVORY),
        ],
      );
  return p;
}

/* The two of them on board. Places are in the ship's own space: x towards the bow, z towards you. */
const DAY = 2; // the stop where the mortar is
const NIGHT = 3; // the stop with the chart
export class Crew {
  constructor(w, ship, { deck, rail }) {
    Object.assign(this, { w, ship });
    this.botch = makeBotch();
    this.fetch = makeFetch();
    this.group = new T.Group();
    this.group.add(this.botch.group, this.fetch.group);
    const small = w.narrow;
    this.post = small ? V(1.5, rail(1.5).y, rail(1.5).z - 0.05) : V(4.4, deck(4.4) + 0.95, -0.9); // on a barrel by the mortar; on the rail on a phone
    this.botch.group.position.copy(this.post);
    this.botch.group.scale.setScalar(small ? 0.62 : 0.98);
    this.prow = small ? V(-1.35, rail(-1.35).y, rail(-1.35).z - 0.05) : V(10.1, 3.74, 0);
    this.ahead = small ? 0.5 : Math.PI / 2 - 0.3;
    this.size = small ? 0.62 : 0.95;
    Object.assign(this, { restless: 3, up: false, glance: 0.2 });
    this.for = { botch: 0, fetch: 0 }; // seconds left of a passing mood
  }
  // somebody clicked: was it one of them?
  poke(ray) {
    for (const who of ['fetch', 'botch']) {
      const at_ = this[who].group.localToWorld(V(0, who === 'botch' ? 1.1 : 0.7, 0));
      if (ray.distanceToPoint(at_) > this[who].group.scale.x * 1.05) continue;
      this.act(who, who === 'botch' ? 'wave' : 'bow', 2.4);
      return who;
    }
    return null;
  }
  act(who, pose, seconds) {
    this[who].pose(pose);
    this.for[who] = seconds;
  }
  // the mortar: he holds the match to it, then it goes off
  light() {
    this.botch.joints.match.visible = true;
    this.act('botch', 'hold', 1.1);
  }
  bang() {
    this.botch.joints.match.visible = false;
    this.act('botch', 'cheer', 3.2);
    this.act('fetch', 'bow', 3.2);
  }
  update(dt, u, { shot = null } = {}) {
    const { botch, fetch, w } = this;
    for (const who of ['botch', 'fetch']) this.for[who] = Math.max(0, this.for[who] - dt);
    if (!this.for.botch) {
      botch.pose('mug');
      botch.joints.match.visible = false;
    }
    const lighting = botch.joints.match.visible;
    botch.group.rotation.y = lighting ? 1.25 : 0.42;
    const ray = w.pointing() && !w.still ? w.ray() : null;
    const looked =
      shot ?? (ray && ray.at(ray.origin.distanceTo(this.group.localToWorld(this.post.clone())) * 0.8, V()));
    if (looked && !lighting) towards(botch, looked);
    else botch.look(0.15 * Math.sin(w.t * 0.4), 0);
    botch.tick(dt);
    if (Math.abs(u - NIGHT) < 0.55) this.#watchMoths();
    else this.#lookOut(dt, u);
    fetch.tick(dt);
  }
  // at night he sits on the chart with his back to you, and follows the moths
  #watchMoths() {
    const { fetch, ship, w } = this;
    const tall = w.narrow;
    fetch.group.position.set(ship.table.x + (tall ? 0.62 : 0.5), ship.table.y, tall ? 1.08 : -0.78);
    fetch.group.scale.setScalar(tall ? 0.4 : 0.56);
    fetch.group.rotation.y = Math.PI - 0.25;
    if (!this.for.fetch) fetch.pose('sit');
    towards(fetch, w.grow.lure);
  }
  // by day he is the lookout, up on the prow
  #lookOut(dt, u) {
    const { fetch, w } = this;
    const away = Math.abs(u - DAY) > 0.6;
    fetch.group.position.copy(this.prow);
    fetch.group.scale.setScalar(this.size);
    fetch.group.rotation.y = this.ahead;
    if (this.for.fetch) return;
    this.restless -= dt;
    if (this.restless < 0) {
      this.restless = 3 + w.rand() * 5;
      this.up = !this.up;
      this.glance = w.rand() < 0.4 ? -0.9 : (w.rand() - 0.5) * 0.8; // now and then he looks round to see if Botch is still there
    }
    fetch.pose(this.up || away ? 'stand' : 'sit');
    fetch.look(this.glance, 0.1);
  }
}
