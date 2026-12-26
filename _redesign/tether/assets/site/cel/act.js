/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Acting: turns what a body is doing into the drawing for this moment. The place moves at full speed; the drawing changes 24 times a second, or 12 when nothing much happens.
const FRAME = 1 / 24;
const SLICE = 1 / 60;
const TAU = Math.PI * 2;
const mix = (a, b, k) => a + (b - a) * k;
const hold = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** Something loose that is always late: an ear, a tail, an antenna. */
class Loose {
  constructor(stiff, damp, far) {
    Object.assign(this, { stiff, damp, far, x: 0, y: 0, vx: 0, vy: 0 });
  }
  step(dt, tx, ty) {
    this.vx += ((tx - this.x) * this.stiff - this.vx * this.damp) * dt;
    this.vy += ((ty - this.y) * this.stiff - this.vy * this.damp) * dt;
    this.x = hold(this.x + this.vx * dt, -this.far, this.far);
    this.y = hold(this.y + this.vy * dt, -this.far, this.far);
    return [this.x, this.y];
  }
}

class Actor {
  constructor(pair, name) {
    this.pair = pair;
    this.name = name;
    this.b = pair[name];
    this.flat = 1; // squash, 1 at rest
    this.vflat = 0;
    this.cycle = 0;
    this.clock = Math.random();
    this.age = 0;
    this.still = 0;
    this.blink = 2;
    this.seed = 0;
    this.pose = null;
    this.dust = []; // puffs to be shown: { at, much }
    this.sits = false; // the last picture of the film
    this.waves = 0; // seconds left of saying hello
  }

  /** How the lead pulls, seen from this one: [forwards, up, how hard]. */
  tug() {
    const u = this.pair.lead.pulls()[this.name === 'robot' ? 'a' : 'b'];
    return [u[0] * this.b.face, u[1], this.pair.taut ? this.pair.pull[this.name] : 0];
  }

  step(dt, happy) {
    if (dt > SLICE * 1.01) {
      // springs must not be asked about a long time at once
      const n = Math.ceil(dt / SLICE);
      for (let i = 0; i < n; i++) this.step(dt / n, happy);
      return;
    }
    const { b } = this;
    this.age += dt;
    this.happy = happy;
    if (b.landed > 3) {
      this.vflat -= hold(b.landed / 14, 0.15, 1) * 5.5;
      if (b.landed > 6) this.dust.push({ at: [b.x, b.y], much: hold(b.landed / 16, 0.3, 1) });
    }
    b.landed = 0;
    if (b.leapt) {
      this.vflat += 2.6;
      this.dust.push({ at: [b.x, b.y], much: 0.35 });
      b.leapt = false;
    }
    this.vflat += ((1 - this.flat) * 520 - this.vflat * 26) * dt;
    this.flat = hold(this.flat + this.vflat * dt, 0.68, 1.24);
    if (b.ground) this.cycle += (Math.abs(b.vx) / this.stride(Math.abs(b.vx))) * dt;
    this.still = b.ground && Math.abs(b.vx) < 0.4 ? this.still + dt : 0;
    this.loosen(dt);
    this.clock += dt;
    const busy = !b.ground || Math.abs(b.vx) > 1 || Math.abs(this.flat - 1) > 0.03 || b.climb;
    if (this.pose && this.clock < (busy ? FRAME : FRAME * 2) - 1e-4) return;
    this.clock = 0;
    this.seed = (this.seed + 1) % 3;
    if (this.age > this.blink + 0.12) this.blink = this.age + 1.6 + ((this.age * 7.3) % 3);
    this.open = this.age > this.blink ? 0 : 1;
    this.pose = this.draw();
  }

  /** A point of the drawing, in the world. */
  place([x, y]) {
    const { b, pose } = this;
    const [c, s] = [Math.cos(pose?.turn ?? 0), Math.sin(pose?.turn ?? 0)];
    return [b.x + b.face * (x * c - (y - 0.5) * s), b.y + 0.5 + x * s + (y - 0.5) * c];
  }

  /** Where the other one is, for the eyes: forwards and up, each -1…1. */
  gaze() {
    const o = this.pair[this.pair.other(this.name)];
    const dx = (o.x - this.b.x) * this.b.face;
    const dy = o.y - this.b.y;
    const far = Math.hypot(dx, dy) || 1;
    return this.still > 0.5
      ? [hold(dx / far, -0.8, 1), hold(dy / far, -1, 1)]
      : [0.7, hold(this.b.vy * 0.08, -0.7, 0.7)];
  }

  eyes(mood) {
    const [x, y] = this.gaze();
    return { x, y, open: this.open, mood: mood ?? (this.happy ? 'glad' : undefined) };
  }
}

/** One foot of a walk or run: `k` is where in its round it is; it stands for the first `down` of it. */
const tread = (k, reach, lift, down) => {
  const t = ((k % 1) + 1) % 1;
  if (t < down) return [mix(reach, -reach, t / down), 0, 0];
  const u = (t - down) / (1 - down);
  return [
    mix(-reach, reach, u * u * (3 - 2 * u)),
    Math.sin(u * Math.PI) * lift * (1.15 - 0.3 * u),
    mix(-0.9, 0.35, u),
  ];
};

export class BotchActor extends Actor {
  /** Another line that he hauls in, as { at: [x, y] }: an island with an app on it. */
  tow = null;

  constructor(pair) {
    super(pair, 'robot');
    this.mast = new Loose(260, 11, 0.13);
    this.haul = 0;
    this.lean = 0;
    this.busy = 0; // 0…1 while he is mending
  }

  tug() {
    if (!this.tow) return super.tug();
    const [dx, dy] = [(this.tow.at[0] - this.b.x) * this.b.face, this.tow.at[1] - this.b.y - 0.5];
    const far = Math.hypot(dx, dy) || 1;
    return [dx / far, dy / far, 40];
  }

  /** Where he holds the lead. */
  get grip() {
    const h = this.pose?.hands ?? [0, [0.22, 0.44]];
    return this.place(this.firm || this.hangs ? [(h[0][0] + h[1][0]) / 2, (h[0][1] + h[1][1]) / 2] : h[1]);
  }

  stride(v) {
    return 0.62 + v * 0.13;
  }

  loosen(dt) {
    const { b } = this;
    this.mast.step(dt, hold(-b.vx * b.face * 0.018, -0.1, 0.1), hold(-b.vy * 0.006, -0.05, 0.05));
    const [fx, , hard] = this.tug();
    const firm = b.ground && hard > 7 && Math.abs(b.vx) < 2.5;
    const want = firm
      ? -Math.sign(fx || 1) * hold(0.35 + hard / 70, 0, 1)
      : hold((b.vx * b.face) / 4.9, -0.4, 1) * 0.55;
    this.lean += (want - this.lean) * (1 - Math.exp(-dt * 11));
    this.pulls = this.pair.hauling || !!this.tow;
    if (this.pulls && firm) this.haul += dt * 1.9;
    this.firm = firm;
    this.waves = Math.max(0, this.waves - dt);
  }

  draw() {
    const { b, lean } = this;
    const speed = Math.abs(b.vx) / 4.9;
    const [fx, fy, hard] = this.tug();
    const p = {
      squash: this.flat,
      lean,
      bob: 0,
      head: [0, 0, 0],
      feet: null,
      hands: null,
      eyes: this.eyes(),
      mast: [this.mast.x, this.mast.y],
      coil: 0,
      seed: this.seed,
      turn: 0,
    };
    const breath = Math.sin(this.age * 2.4);
    this.hangs = !b.ground && !b.climb && this.pair.taut && hard > 4;
    if (b.climb) {
      const k = b.climb.t;
      p.feet = [
        [-0.12, 0.02 + 0.2 * k, -0.5],
        [0.1, 0.1 + 0.16 * Math.sin(k * 9), 0.3],
      ];
      p.hands = [
        [0.3, 0.72 - 0.5 * k],
        [0.38, 0.7 - 0.5 * k],
      ];
      p.head = [0.03, 0.02, -0.1];
      p.eyes.y = 0.8;
    } else if (this.hangs) {
      // hanging: leaning back from the lead, so that it runs up past his face
      p.turn = hold(-Math.atan2(fx, Math.max(0.2, fy)), -1, 1) * 0.8 + 0.16;
      const kick = Math.sin(this.age * 7);
      p.feet = [
        [-0.1 - 0.05 * kick, -0.07, -0.5 - 0.2 * kick],
        [0.08 + 0.06 * kick, -0.04, -0.3 + 0.3 * kick],
      ];
      const over = this.pair.hauling ? Math.sin(this.age * 9) * 0.09 : 0;
      p.hands = [
        [0.37, 0.47 + over],
        [0.39, 0.6 - over],
      ];
      p.bob = 0.02;
      p.head = [-0.06, 0, 0.13];
      p.eyes.y = 0.9;
      if (hard > 120) p.eyes.mood = 'wide';
    } else if (!b.ground) {
      const up = hold(b.vy / 8, -1, 1);
      p.feet =
        up > 0
          ? [
              [-0.2, 0.1 * up + 0.02, -0.8 * up],
              [0.13, 0.14 * up, 0.2],
            ]
          : [
              [-0.13, -0.02, -0.25],
              [0.16, 0.05, 0.35],
            ];
      p.hands =
        up > 0
          ? [
              [-0.2, 0.32],
              [0.33, 0.56],
            ]
          : [
              [-0.28, 0.6 - 0.1 * up],
              [0.34, 0.66],
            ];
      p.head = [0.02, up * 0.02, -0.12 * up];
      p.lean = 0.3 * hold(b.vx * b.face, -1, 1);
      if (b.vy < -9) p.eyes.mood = 'wide';
    } else if (this.firm) {
      const dir = Math.sign(fx || 1);
      const s = Math.sin(this.haul * TAU);
      const pull = this.pulls ? 1 : 0;
      p.feet =
        dir > 0
          ? [
              [0.0 + 0.03 * pull * s, 0, 0.1],
              [0.3, 0.02, 0.35],
            ]
          : [
              [-0.28, 0.02, -0.3],
              [0.05, 0, 0],
            ];
      const reach = [0.2 + 0.13 * hold(fx) + 0.02, 0.44 + 0.1 * fy];
      p.hands = [
        [reach[0] - 0.09 + 0.11 * pull * s, reach[1] - 0.02],
        [reach[0] + 0.05 - 0.11 * pull * s, reach[1] + 0.02],
      ];
      p.head = [-0.02, -0.015, 0.1 * dir + 0.03 * pull * s];
      p.eyes = { x: 0.8, y: fy * 0.8, open: pull && s > 0.2 ? 0 : this.open };
    } else if (speed > 0.08) {
      const reach = 0.13 + 0.17 * Math.min(1, speed);
      const lift = 0.07 + 0.12 * speed;
      const down = 0.56 - 0.14 * speed;
      p.feet = [this.cycle, this.cycle + 0.5].map((k, i) => {
        const [x, y, t] = tread(k, reach, lift, down);
        return [x + (i ? 0.04 : -0.04) - lean * 0.04, y, t * speed];
      });
      const beat = Math.cos(this.cycle * 2 * TAU + 0.6);
      p.bob = 0.028 * speed * beat + 0.012;
      p.head = [
        0.015,
        0.012 * Math.cos(this.cycle * 2 * TAU - 0.5),
        -0.07 * speed + 0.045 * Math.sin(this.cycle * TAU),
      ];
      const swing = Math.sin(this.cycle * TAU);
      p.hands = [
        [-0.12 + 0.17 * swing * speed, 0.27 + 0.05 * Math.abs(swing)],
        [0.22, 0.44],
      ];
    } else {
      p.feet = [
        [-0.1, 0, 0],
        [0.1, 0.008, 0],
      ];
      p.bob = 0.007 * breath;
      p.head = [0, 0.006 * Math.sin(this.age * 2.4 - 0.7), 0.05 * (this.gaze()[1] > 0.4 ? 1 : 0)];
      p.hands = [
        [-0.23, 0.2 + 0.008 * breath],
        [0.22, 0.42 + 0.006 * breath],
      ];
      if (this.sits) {
        // on the edge, with the one mug they have
        p.bob = -0.15 + 0.006 * breath;
        p.feet = [
          [0.2, 0.02, 0.9],
          [0.31, 0.03, 1.1],
        ];
        const sip = Math.max(0, Math.sin(this.age * 0.7)) ** 8;
        p.mug = [0.27, 0.3 + 0.2 * sip];
        p.hands = [
          [p.mug[0] - 0.06, p.mug[1] - 0.02],
          [p.mug[0] + 0.05, p.mug[1]],
        ];
        p.head = [0, -0.01, 0.06 + 0.1 * sip];
        p.eyes = { x: 0.8, y: 0.25, open: sip > 0.4 ? 0 : this.open, mood: 'glad' };
        p.lean = 0.1;
      } else if (this.waves > 0) {
        const s = Math.sin(this.age * 14);
        p.hands = [
          [-0.36 + 0.05 * s, 0.84 + 0.02 * s],
          [0.22, 0.42],
        ];
        p.head = [0, 0.01, 0.07 + 0.03 * s];
        p.eyes.mood = 'glad';
      } else if (this.busy) {
        const s = Math.abs(Math.sin(this.age * 15));
        p.hands = [
          [0.3, 0.22 + 0.34 * s],
          [0.32, 0.18],
        ];
        p.lean = 0.5;
        p.head = [0.04, -0.02, -0.12 - 0.05 * s];
        p.eyes = { x: 0.7, y: -0.9, open: s < 0.2 ? 0 : 1 };
      }
    }
    return p;
  }
}

export class FetchActor extends Actor {
  constructor(pair) {
    super(pair, 'dog');
    this.ear = new Loose(240, 9, 0.2);
    this.tail = new Loose(300, 9, 0.2);
    this.tilt = 0;
  }

  /** The ring on his collar. */
  get grip() {
    const p = this.pose ?? { pitch: 0, bob: 0, head: [0, 0] };
    const [x, y] = [0.23 + p.head[0] * 0.5, 0.13 + p.head[1] * 0.5];
    return this.place([
      x * Math.cos(p.pitch) - y * Math.sin(p.pitch),
      0.34 + p.bob + x * Math.sin(p.pitch) + y * Math.cos(p.pitch),
    ]);
  }

  stride(v) {
    return 0.75 + v * 0.2;
  }

  loosen(dt) {
    const { b } = this;
    this.barks = Math.max(0, (this.barks ?? 0) - dt);
    const v = b.vx * b.face;
    this.ear.step(dt, hold(-v * 0.018, -0.16, 0.06), hold(-b.vy * 0.016 + v * 0.008, -0.12, 0.2));
    const wag =
      (this.still > 0.2 || this.happy) && b.ground
        ? Math.sin(this.age * (this.happy ? 26 : 15)) * (this.happy ? 0.1 : 0.045)
        : 0;
    this.tail.step(
      dt,
      hold(-v * 0.008, -0.1, 0.05) + wag,
      hold(-b.vy * 0.014 - Math.abs(v) * 0.01, -0.18, 0.16),
    );
    const slope = b.ground ? Math.atan2(-b.ground[0] * b.face, b.ground[1]) : 0;
    const want = b.ground ? slope : hold(b.vy * 0.055, -0.55, 0.5);
    this.tilt += (want - this.tilt) * (1 - Math.exp(-dt * (b.ground ? 18 : 12)));
  }

  draw() {
    const { b } = this;
    const speed = Math.abs(b.vx) / 8;
    const [fx, fy, hard] = this.tug();
    const p = {
      squash: this.flat,
      stretch: 1 / Math.sqrt(this.flat),
      pitch: this.tilt,
      bob: 0,
      legs: null,
      head: [0, 0, 0],
      ear: [this.ear.x, this.ear.y],
      tail: [this.tail.x, this.tail.y],
      eyes: this.eyes(),
      jaw: 0,
      seed: this.seed,
      turn: 0,
    };
    const G = 0.035; // how high a paw is when it stands
    const wants = this.pair.wants?.[this.name]?.move ?? 0;
    if (b.climb) {
      const k = b.climb.t;
      p.pitch = 0.9 - 0.8 * k;
      p.legs = [
        [0.3, 0.5 - 0.4 * k],
        [-0.1, 0.05 + 0.1 * Math.sin(k * 14)],
        [0.36, 0.52 - 0.42 * k],
        [-0.02, 0.05 + 0.1 * Math.cos(k * 14)],
      ];
      p.eyes.y = 0.8;
    } else if (!b.ground && this.pair.taut && hard > 4) {
      // hanging by his harness, running on air
      const paddle = (o) => Math.sin(this.age * 10 + o) * 0.06;
      p.turn = hold(-Math.atan2(fx, Math.max(0.3, fy)), -1, 1) * 0.6;
      p.pitch = 0.1 + 0.04 * Math.sin(this.age * 3);
      p.legs = [
        [0.22 + paddle(0), 0.05],
        [-0.26 + paddle(2), 0.02],
        [0.28 + paddle(3), 0.07],
        [-0.18 + paddle(5), 0.03],
      ];
      p.eyes.y = 0.7;
    } else if (!b.ground) {
      const up = hold(b.vy / 9, -1, 1);
      const long = 1 + 0.1 * Math.min(1, speed);
      p.stretch *= long;
      p.squash /= long;
      p.legs = [
        [mix(0.3, 0.46, Math.max(0, up)), mix(0.03, 0.3, hold(up * 0.5 + 0.5))],
        [mix(-0.2, -0.5, hold(up * 0.6 + 0.4)), mix(0.14, 0.02, hold(up * 0.5 + 0.5))],
        [mix(0.36, 0.42, Math.max(0, up)), mix(0.06, 0.38, hold(up * 0.5 + 0.5))],
        [mix(-0.13, -0.44, hold(up * 0.6 + 0.4)), mix(0.17, 0.07, hold(up * 0.5 + 0.5))],
      ];
      p.head = [0.02, 0.02, -this.tilt * 0.4];
      p.jaw = 0.4;
    } else if (speed > 0.06 || (wants && this.pair.taut)) {
      // from a trot to a gallop; and scrabbling, when the lead will not let him
      const stuck = wants && speed < 0.15;
      if (stuck) this.cycle += 0.16;
      const run = stuck ? 0.5 : hold((speed - 0.25) / 0.45);
      const off = [0.5, 0.08, 0.62, 0].map((g, i) => mix([0, 0.5, 0.5, 0][i], g, run));
      const reach = mix(0.1, 0.24, Math.max(speed, stuck ? 0.5 : 0));
      const lift = 0.06 + 0.1 * run;
      const base = [0.2, -0.24, 0.27, -0.16];
      p.legs = off.map((o, i) => {
        const [x, y] = tread(this.cycle + o, reach, lift, mix(0.55, 0.36, run));
        return [base[i] + x, G + y];
      });
      const beat = this.cycle * TAU;
      p.bob = run * 0.05 * Math.sin(beat + 1.2);
      p.pitch += run * 0.13 * Math.sin(beat + 2.6) - (stuck ? 0.1 : 0);
      const long = 1 + run * 0.09 * Math.cos(beat + 0.4);
      p.stretch *= long;
      p.squash /= Math.sqrt(long);
      p.head = [0.03 * run, -0.035 * run + 0.02 * Math.sin(beat), -0.05];
      p.jaw = run * 0.6;
    } else if (this.barks > 0) {
      const s = Math.max(0, Math.sin(this.barks * 20));
      p.legs = [
        [0.22, G],
        [-0.24, G],
        [0.29, G + 0.008],
        [-0.15, G + 0.008],
      ];
      p.pitch = 0.1 + 0.08 * s;
      p.head = [0.03 * s, 0.05 + 0.03 * s, 0.22];
      p.jaw = 0.2 + 0.8 * s;
    } else if (this.digs) {
      // head down, front paws going like mad
      const paw = (o) => Math.sin(this.age * 34 + o);
      p.pitch = -0.3 + 0.03 * paw(0);
      p.legs = [
        [0.24 + 0.09 * paw(0), G + 0.05 * Math.max(0, paw(1.5))],
        [-0.24, G],
        [0.28 + 0.09 * paw(3.1), G + 0.05 * Math.max(0, paw(4.6))],
        [-0.14, G + 0.008],
      ];
      p.head = [0.03, -0.06 + 0.012 * paw(0), -0.3];
    } else if ((this.still > 2.2 || this.sits) && !this.pair.hauling) {
      // sits and waits
      const k = this.sits ? 1 : hold((this.still - 2.2) * 4);
      p.pitch = 0.5 * k;
      p.bob = -0.075 * k;
      p.legs = [
        [mix(0.2, 0.14, k), G],
        [mix(-0.24, -0.1, k), G],
        [mix(0.27, 0.2, k), G],
        [mix(-0.15, -0.02, k), G],
      ];
      p.head = [-0.02, 0.05 * k, 0.04 + 0.12 * Math.max(0, Math.sin(this.age * 0.9)) ** 6];
    } else {
      p.legs = [
        [0.2, G],
        [-0.24, G],
        [0.27, G + 0.008],
        [-0.15, G + 0.008],
      ];
      p.bob = 0.006 * Math.sin(this.age * 3.4);
      p.head = [0, 0.008 * Math.sin(this.age * 3.4 - 0.6), 0];
    }
    return p;
  }
}
