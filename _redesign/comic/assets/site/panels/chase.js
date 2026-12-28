/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A chase that runs through every window of the strip. First the bomb with the robot after it. Then the other way round:
// the robot runs for his life, because the dog has fetched the bomb and is bringing it back. With the fuse out, all three go for a walk.
import { smooth } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { Dog } from '../cast/dog.js';
import { Robot } from '../cast/robot.js';

const RUN = 2.3; // window widths don't matter to them: this is distance a second
const WALK = 0.7;
const BEHIND = { robot: 1.2, dog: 2.35 };
const BREAK = { first: 1.4, turn: 0.9, over: 3 }; // seconds of quiet
const LANE = 1.25; // how near they run

export class Chase {
  constructor(scene) {
    [this.bomb, this.robot, this.dog] = [new Bomb(false), new Robot(), new Dog()];
    this.all = [this.bomb, this.robot, this.dog];
    scene.add(...this.all);
    // these may stick out over the gutters between the windows. The rest stays inside them
    for (const one of this.all)
      one.traverse((m) => {
        if (!m.material) return;
        m.material = m.material.clone();
        m.material.uniforms.uOut = { value: 1 };
      });
    this.x = null; // where the leader is, or null while the strip is quiet
    this.back = false;
    this.rest = BREAK.first;
  }
  // straight into it, for a picture: the bomb gets to x after so many steps
  show(x, steps) {
    Object.assign(this, { x: x - (RUN * steps) / 12, back: false });
  }
  /* half: half the width of the strip. cuts: where its gutters are. size: how big they run. passed(from, to): the bomb has gone from one x to another */
  step(dt, S, t, { half, cuts, size, ready, passed }) {
    const calm = S.fuse === 'out';
    const far = half + 1.2;
    const gone = far + BEHIND.dog;
    if (this.x === null) {
      if (ready && (this.rest -= dt) < 0) this.x = this.back ? far : -far;
    } else if (!S.still) {
      const from = this.x;
      this.x += (this.back ? -1 : 1) * (calm ? WALK : RUN) * dt;
      const lead = this.back ? BEHIND.dog - 0.5 : 0; // the bomb comes last on the way back
      passed(from + lead, this.x + lead, calm);
      if (Math.abs(this.x) > gone) this.#over(calm);
    }
    const on = this.x !== null;
    for (const one of this.all) one.visible = on;
    if (!on) return;
    for (const one of this.all) one.scale.setScalar(size);
    if (this.back) this.#home(S, t, size);
    else this.#away(S, t, size, cuts, calm);
  }
  #over(calm) {
    this.x = null;
    this.back = !this.back && !calm;
    this.rest = this.back ? BREAK.turn : BREAK.over;
  }

  /* left to right: bomb, robot, dog */
  #away(S, t, size, cuts, calm) {
    const near = cuts.reduce((a, g) => Math.min(a, Math.abs(this.x - g)), 9);
    const thin = smooth(0.34, 0.05, near); // it has to squeeze through each gutter
    this.bomb.position.set(this.x, 0, LANE);
    this.bomb.rotation.y = calm ? 0.9 : 1.05;
    this.bomb.scale.set(size * (1 - 0.5 * thin), size * (1 + 0.3 * thin), size * (1 - 0.4 * thin));
    this.bomb.run(this.x * (calm ? 3.4 : 2.1), {
      walk: calm ? 0.45 : 1,
      burn: S.burn,
      lit: calm ? 0 : 1,
      spin: t * 6,
      grin: calm ? 0 : 0.8,
    });
    this.#robot(this.x - BEHIND.robot * size, 1, calm ? 'stroll' : 'chase', S, t);
    this.#dog(this.x - BEHIND.dog * size, 1, calm, false, S, t);
  }

  /* right to left: robot, dog, and the bomb in his teeth */
  #home(S, t, size) {
    this.#robot(this.x, -1, 'flee', S, t);
    this.#dog(this.x + (BEHIND.dog - 0.75) * size, -1, false, true, S, t);
    const held = this.dog.teeth();
    this.bomb.rotation.y = -0.75;
    this.bomb.position.set(held.x - 0.05 * size, held.y - 0.83 * size, held.z + 0.12);
    this.bomb.run(t * 3.4, {
      walk: 1,
      burn: S.burn,
      lit: 1,
      spin: t * 6,
      grin: 0,
      tilt: 0.12 * Math.sin(t * 9),
    });
  }

  #robot(x, way, how, S, t) {
    const { robot } = this;
    const calm = how === 'stroll';
    const stride = calm ? 0.16 : 0.34;
    const a = x * way * (calm ? 3.4 : 2.3) * Math.PI;
    const foot = (q) => [Math.max(0, Math.sin(a + q)) * stride * 0.7 + 0.1, Math.cos(a + q) * stride];
    const [left, right] = [foot(0), foot(Math.PI)];
    robot.position.set(x, 0, LANE - 0.1);
    robot.rotation.y = way * (calm ? 0.85 : 1.15);
    const sway = Math.sin(a);
    robot.pose({
      hip: [0, 0.47 + Math.abs(Math.cos(a)) * (calm ? 0.02 : 0.07), 0],
      lean: [{ stroll: 0.03, chase: 0.32, flee: 0.2 }[how], 0, 0.05 * sway],
      head: [calm ? 0 : -0.2, { stroll: -0.35, chase: -0.45, flee: 0.95 }[how], 0], // running away, he looks back
      hands: {
        stroll: [
          [-0.3, 0.45, 0.1 + 0.12 * Math.cos(a)],
          [0.3, 0.6, 0.32],
        ],
        chase: [
          [-0.2, 0.85 + 0.05 * sway, 0.52],
          [0.22, 0.78 - 0.05 * sway, 0.5],
        ],
        flee: [
          [-0.36, 1.05 + 0.08 * Math.sin(t * 17), 0.06],
          [0.36, 1.05 - 0.08 * Math.sin(t * 17), 0.06],
        ],
      }[how],
      hold: calm ? ['grip', 'grip'] : ['open', 'open'],
      feet: [
        [-0.11, ...left],
        [0.11, ...right],
      ],
      toe: [
        [Math.sin(a) * 1.2 * stride, 0, 0],
        [-Math.sin(a) * 1.2 * stride, 0, 0],
      ],
      face: {
        look: [{ stroll: -0.3, chase: 0.6, flee: 0.7 }[how], calm ? 0.1 : -0.1],
        mood: { stroll: 'glad', chase: 'open', flee: 'pinched' }[how],
        crack: S.boom,
      },
      wind: [0, 0.1, calm ? -0.3 : -1],
      wave: t * 4,
    });
    robot.carry(calm ? 1 : null, t);
  }

  #dog(x, way, calm, carrying, S, t) {
    this.dog.position.set(x, 0, LANE + 0.05);
    this.dog.rotation.y = way * 1.05;
    this.dog.pose({
      step: x * way * (calm ? 1.1 : 0.82),
      run: calm ? 0.45 : 1,
      head: carrying ? [-0.22, way * -0.1, 0] : [-0.08, way * -0.25, 0],
      flap: calm ? 0.1 : 0.35 + 0.3 * Math.sin(x * 5),
      wag: Math.sin(t * 13),
      open: carrying ? 0.35 : 0.8,
      face: { look: [0.3 * way, 0], mood: carrying ? 'glad' : 'open' },
    });
  }
}
