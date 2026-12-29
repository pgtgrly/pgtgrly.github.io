/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: Botch and Fetch stand at the edge of the last platform with their backs to us, and look at the name, which has become small and far. Below it lies a sea of short bright lines. Then the mirror runs down, see scene.js.
import { block, show } from '../solid.js';
import { turned, seenBy } from '../eye.js';
import { dice } from '../ground.js';
import { draw } from '../crew.js';

const SEA = -3.6;
const FAR = 13; // the name hangs so much further off than at the start
const HIGH = { wide: 2.5, slim: 2.6 }; // and so much higher
const LOOKS = 3.2; // seconds they look round to you

export class End {
  /** name: the first place, whose letters we see again. */
  constructor(slim, { name }) {
    this.slim = slim;
    this.round = 0; // seconds since they began to turn round
    this.name = name;
    this.news = []; // what there is to hear
    const chance = dice(12);
    // each a flat line on the water: [x, z, how long, when it glints]
    this.waves = Array.from({ length: 460 }, () => {
      const z = 5 + 75 * chance() ** 1.7;
      return [(chance() * 2 - 1) * (6 + z * 0.95), z, 0.5 + chance() * (0.8 + z * 0.035), chance() * 6.28];
    });
    this.stage = block(
      [
        [
          [-9, 0],
          [9, 0],
          [9, 0.3],
          [-9, 0.3],
        ],
      ],
      2.6,
    );
    this.crew = slim
      ? { botch: [0.5, -2.5, 7.4], fetch: [-0.68, -2.5, 7.3], stage: [0, -2.8, 5.4] }
      : { botch: [2.75, -1.7, 5.9], fetch: [1.35, -1.7, 5.8], stage: [6.3, -2, 4.2] };
    this.title = slim
      ? { at: [0, 2.6, 7], high: 0.6, most: 3 }
      : { at: [-0.6, -1.45, 6], high: 0.34, most: 4 };
    this.middle = slim ? 0 : 0.6; // where to stand when there are no words beside it
  }

  eye(lean) {
    const { slim } = this;
    return {
      at: [lean[0] * 0.9, 0.3 + lean[1] * 0.45, 0],
      yaw: lean[0] * -0.07,
      pitch: lean[1] * -0.05,
      lens: slim ? 0.56 : 0.5,
      push: slim ? 0 : 0.1,
      lift: slim ? 0.14 : 0.04,
      glass: 13,
      unit: 0.12,
    };
  }

  /** Pressed: they turn round to you for a moment. */
  press(_lamp, still = false) {
    if (this.round) {
      if (still) this.round = 0;
      return;
    }
    this.round = still ? LOOKS / 2 : 0.001;
    this.news.push('look');
  }

  step(dt, here) {
    if (here > 1.6 && here - dt <= 1.6) this.press();
    if (this.round && (this.round += dt) > LOOKS) this.round = 0;
  }

  draw(tube, { time = 0 }) {
    const { slim } = this;
    const see = seenBy(tube.eye);
    for (const [x, z, long, when] of this.waves) {
      const s = 1.35 + 1.1 * Math.sin(when + time * 0.5) - z * 0.012;
      const y = SEA + 0.12 * Math.sin(time * 0.6 + x * 0.4 + z * 0.3);
      // under the name the water catches its light
      const under = Math.exp(-((x / (4 + z * 0.12)) ** 2)) * (z > 12 ? 1 : z / 12);
      if (s + under > 0.5)
        tube.wire(see([x - long, y, z]), see([x + long, y, z]), s + under * 1.6, { lit: true });
    }
    // the letters, as they hung at the start
    const { eye } = tube;
    tube.eye = { ...eye, at: [eye.at[0], eye.at[1] - HIGH[slim ? 'slim' : 'wide'], eye.at[2] - FAR] };
    this.name.letterings(tube, Infinity);
    tube.eye = eye;
    const { botch, fetch, stage } = this.crew;
    show(tube, this.stage, { at: stage }, { body: (lit) => 0.25 + lit * 1.1 });
    const edge = [-9, 9].map((x) => see([stage[0] + x, stage[1] + 0.3, stage[2] + 2.6]));
    tube.wire(...edge, 3);
    const look = 0.12 * Math.sin(time * 0.35);
    const back = Math.sin((Math.PI * this.round) / LOOKS) ** 0.5; // how far their heads have come round
    draw(
      tube,
      'botch',
      { at: botch, way: turned(Math.PI + 0.1) },
      {
        head: [look - back * 2.5, 0.16 * (1 - back), 0.05],
        armL: [0, 0, -0.2],
        armR: [0, 0, 0.22 + back * 2.1],
      },
    );
    draw(
      tube,
      'fetch',
      { at: fetch, way: turned(Math.PI - 0.25) },
      { head: [0.15 - look + back * 2.4, 0.12 * (1 - back), 0.1], tail: [0, 0, 0.4 * Math.sin(time * 4)] },
    );
  }
}
