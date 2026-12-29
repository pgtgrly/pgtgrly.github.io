/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: Botch and Fetch, large and near, on a platform; behind them the app hangs like a red star, so heavy that the grid bends under it.
import { block, show } from '../solid.js';
import { turned, seenBy } from '../eye.js';
import { net } from '../ground.js';
import { draw } from '../crew.js';
import { bomb } from '../bomb.js';

const FLOOR = -2.4;
const LEAPS = 4.2; // seconds Fetch takes to come up to you and go back
const SPINS = 1.9; // seconds Botch's head takes to go round once
const REACH = 70; // lines: so near to one of them a press is meant for it
const DEEP = 9; // how far the grid hangs through under the bomb
const PLACES = {
  wide: {
    botch: [2.95, 0, 0.35],
    fetch: [1, 0, -0.2],
    stage: [2.1, 1.9],
    bomb: { at: [1.5, 5.15, 17], r: 3.4, turn: 0.12 },
  },
  slim: {
    botch: [0.62, 0, 0.35],
    fetch: [-0.72, 0, -0.2],
    stage: [0, 1.75],
    bomb: { at: [-1.7, 3.5, 17], r: 2, turn: -0.1 },
  },
};

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class Studio {
  constructor(slim) {
    this.slim = slim;
    this.act = null; // what one of the two is doing: { who, t }
    this.spots = {}; // where they are in the picture
    this.news = []; // what there is to hear
    this.p = PLACES[slim ? 'slim' : 'wide'];
    this.middle = slim ? 0 : 1.7; // where to stand when there are no words beside it
    const [mid, half] = this.p.stage;
    const cut = 0.5;
    this.stage = block(
      [
        [
          [-half + cut, -1.25],
          [half - cut, -1.25],
          [half, -0.8],
          [half, 0.9],
          [half - cut, 1.35],
          [-half + cut, 1.35],
          [-half, 0.9],
          [-half, -0.8],
        ],
      ],
      0.22,
    );
    // lying down: its outline goes into the depth
    for (const f of this.stage.faces) f.loops = f.loops.map((l) => l.map(([x, y, z]) => [x + mid, -z, y]));
    const top = this.stage.faces.find((f) => f.loops[0].length === 8).loops[0].map(([x, , z]) => [x, 0, z]);
    this.edge = [...top, top[0]];
  }

  /** Somebody pressed at this lamp. */
  press([x, y], still = false) {
    const near = Object.entries(this.spots)
      .map(([who, at]) => [who, Math.hypot((x - at[0]) * at[2], y - at[1])])
      .sort((a, b) => a[1] - b[1])[0];
    if (!near || near[1] > REACH || (this.act && !still)) return;
    if (still && this.act?.who === near[0]) {
      this.act = null;
      return;
    }
    const pose = near[0] === 'fetch' ? LEAPS * 0.5 : SPINS * 0.31;
    this.act = { who: near[0], t: still ? pose : 0 };
    this.news.push(near[0]);
  }

  step(dt) {
    if (this.act && (this.act.t += dt) > (this.act.who === 'fetch' ? LEAPS : SPINS)) this.act = null;
  }

  get title() {
    return this.slim
      ? { at: [0, -0.78, -1.9], high: 0.24, most: 4.2 }
      : { at: [1.75, -0.2, -1.6], high: 0.18, most: 7 };
  }

  /** alone: there are no words beside it. */
  eye(lean, alone) {
    const slim = this.slim;
    return {
      at: [lean[0] * 0.75 + (slim ? 0 : 0.1), 1.35 + lean[1] * 0.35, slim ? -7.4 : -4.9],
      yaw: lean[0] * -0.15,
      pitch: (slim ? 0 : -0.03) - lean[1] * 0.06,
      lens: 0.5,
      lift: slim ? (alone ? 0.06 : 0.27) : 0.06,
      glass: 6,
      unit: 0.4,
    };
  }

  /** How far the grid hangs through: the bomb is above the deepest place. */
  sag(x, z) {
    const { at, r } = this.p.bomb;
    const d2 = ((x - at[0]) ** 2 + (z - at[2]) ** 2) / (r * r * 5);
    return FLOOR - DEEP / (1 + d2 * d2 * 0.6 + d2);
  }

  draw(tube, { time = 0 } = {}) {
    net(tube, {
      from: [-45, -3],
      to: [51, 51],
      step: 1.5,
      high: (x, z) => this.sag(x, z),
      level: 2,
      fine: 1,
    });
    show(tube, this.stage, {}, { body: (lit) => 0.35 + lit * 1.5 });
    const see = seenBy(tube.eye);
    this.edge.map(see).reduce((a, b) => (tube.wire(a, b, 3, { thick: 2 }), b));
    if (!this.table?.sun(tube, this.p.bomb, time, this.act)) bomb(tube, { ...this.p.bomb, time });
    const { slim, act } = this;
    const spin = act?.who === 'botch' ? smooth(0, 1, act.t / SPINS) * 2 * Math.PI : 0;
    const leap = act?.who === 'fetch' ? Math.sin(Math.PI * smooth(0, 1, act.t / LEAPS)) ** 0.8 : 0;
    const botch = draw(
      tube,
      'botch',
      { at: this.p.botch, way: turned(slim ? 0.25 : 0.42) },
      {
        armL: [0, 0, -0.25 - (spin ? 1.9 * Math.sin(spin / 2) : 0)],
        armR: [0, 0, 2.45 + 0.2 * Math.sin(time * 2.2)],
        head: [0.12 + spin, 0.02, 0.07],
      },
    );
    // Fetch comes right up to the glass, nose first
    const [x, y, z] = this.p.fetch;
    const nose = [slim ? 0 : 0.35, 0.42, -2.35];
    const fetch = draw(
      tube,
      'fetch',
      {
        at: [x + (nose[0] - x) * leap, y + nose[1] * leap, z + (nose[2] - z) * leap],
        way: turned((slim ? -0.6 : -0.5) * (1 - leap), leap * 0.12),
      },
      {
        head: [0.45 * (1 - leap), 0.05, -0.16 + 0.12 * leap * Math.sin(time * 7)],
        tail: [0, 0, 0.35 * Math.sin(time * (act ? 11 : 5))],
      },
    );
    const { eye } = tube;
    for (const [who, frames] of Object.entries({ botch, fetch })) {
      const [a, b, c] = seenBy(eye, frames.body)([0, 0.4, 0]);
      this.spots[who] = [eye.cx + (eye.fx * a) / c, eye.cy - (eye.fy * b) / c, eye.fy / eye.fx];
    }
  }
}
