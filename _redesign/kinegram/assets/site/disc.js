/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One disc: the same thing standing k times round it, each copy one step further on. Turn it by exactly m places between two flashes
// and it moves on the spot. The plaster never changes, only the disc turns. What stands on it is described in discs/.
import { whenVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { join, mesh } from './kit/geo.js';
import { TAU, clamp, rng, smooth } from './kit/shape.js';
import { fired, plaster, thin } from './plaster.js';
import { RC, platter, rimTexture } from './turntable.js';

const DROP = 3.3, // seconds from being thrown off the disc to standing on it again
  HOP = 0.75, // seconds a jump takes, all the way round
  HAPPY = 2.2, // and how long the pleasure lasts
  BLINK = 3.7, // seconds from one blink to the next
  SHUT = 0.16; // and how long the eyes stay shut
const AWAY = 1.15, // faster than this and they begin to lean outwards
  SNAP = 0.06, // this near a whole number of places, the disc is taken to be right
  IN_STEP = 0.12, // this near the right speed, a disc that was a blur is seen by its strobe again
  FASTEST = 3.2; // steps a flash. More than that and it only looks like less

const mod = (a, n) => ((a % n) + n) % n;
const inverse = (m, k) => {
  for (let i = 1; i < k; i++) if ((i * m) % k === 1) return i;
  return 1;
};

export class Disc {
  constructor(def, i, count) {
    Object.assign(this, { def, i, slots: [], faces: [], shows: [] });
    this.ang = this.shown = 0; // where it is, and where the last flash saw it
    this.v = 1; // steps for each flash: 1 is just right
    this.clock = i * 0.17; // flashes since the last one
    this.step = (TAU * def.m) / def.k;
    this.grow = 0; // the figures come up out of the disc
    this.thrown = this.hop = -1; // seconds since, or -1
    this.glad = 0;
    this.lids = BLINK;
    this.hold = null; // an angle to stop at
    this.adrift = false; // out of step: the light stays steady, and the figures are a blur
    this.wearing = null;
    this.haste = null; // how quickly it does what it is asked, when that is not the usual
    this.back = inverse(def.m, def.k);
    this.group = new T.Group();
    this.spin = new T.Group();
    const a = (i / count) * TAU,
      p = platter(def);
    this.group.position.set(RC * Math.sin(a), 0, RC * Math.cos(a));
    this.group.rotation.y = a;
    this.rim = new T.MeshPhysicalMaterial({ map: rimTexture(def), roughness: 0.55 });
    this.spin.add(mesh(fired(p.top), plaster), mesh(p.rim, this.rim));
    this.group.add(this.spin);
    for (const g of def.still?.() ?? []) this.group.add(mesh(fired(g), plaster));
  }

  /* which moment stands s flashes behind the front, and the other way round */
  moment(s) {
    return mod(-s * this.back, this.def.k);
  }
  slotOf(f) {
    for (let s = 0; s < this.def.k; s++) if (this.moment(s) === f) return s;
    return 0;
  }
  // the angle at which moment f is in front
  facing(f) {
    return (-this.slotOf(f) * TAU) / this.def.k;
  }

  #hinge(f) {
    const s = this.slotOf(f);
    if (!this.slots[s]) {
      const turn = new T.Group(),
        hinge = new T.Group();
      turn.rotation.y = (s * TAU) / this.def.k;
      hinge.position.set(0, this.def.lean[1], this.def.lean[0]);
      turn.add(hinge);
      this.spin.add(turn);
      this.slots[s] = { hinge, r: rng(s * 77 + 5)(), s };
    }
    return this.slots[s].hinge;
  }
  /* put a mesh at moment f. It is made where it stands on the disc, and hangs from a hinge at its feet */
  hang(f, m, show = null) {
    const box = new T.Group();
    box.position.set(0, -this.def.lean[1], -this.def.lean[0]);
    m.castShadow = m.receiveShadow = true;
    m.material = this.def.both ? thin : plaster;
    box.add(m);
    this.#hinge(f).add(box);
    if (show) this.shows.push({ box, show });
    if (show) box.visible = show === this.wearing;
    return m;
  }
  // A full ring of letters or coins is already playable if the
  // visitor scrolls straight to Apps. When each detailed figure
  // arrives, merge it into that hinge in the same draw call. join()
  // disposes the old geometry, including any buffers already uploaded.
  early() {
    if (!this.def.early) return;
    return (this.first ??= (async () => {
      this.row = [];
      await slowly(
        this,
        this.def.early((f, parts, show) => {
          this.row[f] = this.hang(f, new T.Mesh(join(parts)), show);
        }),
      );
      this.ready = true;
    })());
  }
  /* the pieces for moment f, and the pairs of eyes to choose from */
  fill(f, list, eyes, show) {
    const early = this.row?.[f];
    if (early) early.geometry = fired(join([early.geometry, list]));
    else this.hang(f, new T.Mesh(fired(join(list))), show);
    for (const [name, g] of Object.entries(eyes ?? {})) {
      const m = this.hang(f, new T.Mesh(fired(g)), show);
      m.castShadow = false;
      m.visible = name === 'open';
      this.faces.push({ name, m });
    }
  }
  /* A disc can have more than one set of figures: this says which of them it wears. */
  wear(show) {
    this.wearing = show;
    for (const it of this.shows) it.box.visible = it.show === show;
  }
  say(text) {
    if (text === (this.said ?? this.def.text)) return;
    this.said = text;
    rimTexture(this.def, text, this.rim.map);
  }
  look(name) {
    if (name === this.eyes) return false;
    this.eyes = name;
    for (const it of this.faces) it.m.visible = it.name === name;
    return this.faces.length > 0;
  }

  /* make everything on it, a little at a time, so the page can breathe in between */
  build(sculpt, fine) {
    return (this.made ??= (async () => {
      const { def } = this;
      if (def.early) await this.early();
      await slowly(
        this,
        def.slots((f, list, eyes, show) => this.fill(f, list, eyes, show), sculpt, fine),
      );
      this.row = null;
      if (this.stopped) return;
      if (def.odd)
        await slowly(
          this,
          def.odd((g) => this.spin.add(mesh(fired(g), def.both ? thin : plaster)), sculpt, fine),
        );
      this.ready = true;
    })());
  }

  // Reduced motion advances to a single, held pose. A second tap lands
  // the figures without leaving the animation loop running offscreen.
  pose(kind) {
    if (!this.ready) return false;
    this.raised = this.raised === kind ? null : kind;
    this.hop = this.raised === 'jump' ? 0.46 : -1;
    this.thrown = this.raised === 'burst' ? 0.72 : -1;
    this.look(this.raised ? 'happy' : 'open');
    for (const slot of this.slots) if (slot) this.#place(slot, 0);
    return true;
  }
  // Sets it going, faster or backwards. haste: how quickly it falls back into step
  push(by, haste) {
    this.v = clamp(this.v + by, -FASTEST, FASTEST);
    this.haste = haste;
    this.#loosen();
  }
  // Whoever was spinning it lets go
  release(haste = null) {
    this.haste = haste;
    this.#loosen();
  }
  #loosen() {
    this.adrift ||= this.ready && Math.abs(this.v - 1) > IN_STEP * 2;
  }
  throwOff() {
    if (this.thrown >= 0 || !this.ready) return false;
    this.thrown = 0;
    return true;
  }
  jump() {
    if (this.hop >= 0 || this.thrown >= 0 || !this.ready) return false;
    this.hop = 0;
    this.glad = HAPPY;
    return true;
  }

  /* One step of time. want: the speed it is asked for. strobe: whether there is one. held: whether somebody has a hand on it.
     Gives back { flash, fresh }: whether the strobe flashed, and whether there is anything new to see. */
  turn(dt, { want, strobe, held }) {
    const { F, k } = this.def;
    this.#drive(dt, want, held);
    this.ang += this.v * this.step * F * dt;
    this.clock += dt * F;
    const loose = !strobe || held || this.hold != null || Math.abs(this.v) < 0.3;
    let to = this.ang,
      flash = false;
    if (this.clock >= 1) {
      this.clock %= 1;
      flash = true;
      if (!loose) {
        to -= this.clock * this.v * this.step;
        if (Math.abs(this.v - Math.round(this.v)) < SNAP) {
          const place = TAU / k,
            off = to - Math.round(to / place) * place,
            pull = off * (Math.abs(off) < 0.01 ? 1 : 0.4);
          this.ang -= pull;
          to -= pull;
        }
      }
    }
    let fresh = false;
    if ((loose || flash) && Math.abs(this.shown - to) > 1e-4) {
      this.show(to);
      fresh = true;
    }
    return { flash, fresh: this.#stand(dt) || fresh };
  }
  show(a) {
    this.shown = this.spin.rotation.y = a;
  }
  #drive(dt, want, held) {
    if (held) {
      this.v = 0;
      this.hold = null;
    } else if (this.hold != null) {
      this.v *= Math.exp(-dt * 6);
      let off = this.hold - this.ang;
      off -= Math.round(off / TAU) * TAU;
      this.ang += off * (1 - Math.exp(-dt * 5));
    } else {
      const slowing = Math.abs(this.v) > Math.abs(want) + 0.2;
      this.v += (want - this.v) * (1 - Math.exp(-dt * (this.haste ?? (slowing ? 9 : 8))));
      if (Math.abs(this.v - want) < IN_STEP) this.adrift = false;
      if (Math.abs(this.v - want) < 0.012) {
        this.v = want;
        this.haste = null;
      }
    }
  }

  /* the eyes: ^ ^ while it is glad, and a blink now and then */
  #face(dt) {
    if (this.glad > 0) {
      this.glad -= dt;
      return this.look(this.glad > 0 ? 'happy' : 'open');
    }
    this.lids -= dt;
    if (this.lids < 0) this.lids = BLINK;
    return this.look(this.lids < SHUT ? 'shut' : 'open');
  }
  /* how the figures stand: up out of the disc, leaning when it is fast, jumping, or in the air */
  #stand(dt) {
    const fresh = this.#face(dt);
    if (this.ready && this.grow < 1) this.grow = Math.min(1, this.grow + dt * 1.6);
    const lean = clamp((Math.abs(this.v) - AWAY) * 0.13, 0, 0.42);
    if (this.thrown >= 0) this.thrown += dt;
    if (this.hop >= 0) this.hop += dt;
    if (lean === this.leaned && this.grow === this.grown && this.thrown < 0 && this.hop < 0) return fresh;
    this.leaned = lean;
    this.grown = this.grow;
    for (const slot of this.slots) if (slot) this.#place(slot, lean);
    if (this.thrown > DROP) this.thrown = -1;
    if (this.hop > HOP * 1.6) this.hop = -1;
    return true;
  }
  #place({ hinge, r, s }, lean) {
    const up = this.grow < 1 ? clamp(this.grow * 2 - r) : 1,
      size = up * up * (3 - 2 * up) * (1 + 0.22 * Math.sin(up * Math.PI));
    let [z, y] = this.def.lean,
      tip = lean,
      roll = 0,
      tall = 1;
    if (this.thrown >= 0) {
      const t = this.thrown,
        go = clamp((t - r * 0.18) / 1.15),
        back = smooth(1.7 + r * 0.5, 2.5 + r * 0.5, t),
        far = go * (1 - back);
      y += (3 * go * (1.02 - go) * 2 * (1 - back) + 1.2 * Math.sin(back * Math.PI)) * (0.7 + 0.5 * r);
      z += 2.1 * far * (0.7 + 0.5 * r);
      tip += (5.5 + 4 * r) * far;
      roll = 2 * (r - 0.5) * far;
    } else if (this.hop >= 0) {
      // it starts with whoever is in front and goes round both ways
      const { k } = this.def,
        front = mod(s + (this.shown / TAU) * k, k),
        late = Math.min(front, k - front) / k,
        t = clamp(this.hop / HOP - late * 1.1);
      y += 0.62 * Math.sin(t * Math.PI);
      tall = 1 + 0.12 * Math.sin(t * TAU);
      tip -= 0.1 * Math.sin(t * Math.PI);
    }
    hinge.scale.set(size, size * tall, size).max(TINY);
    hinge.position.set(0, y, z);
    hinge.rotation.set(tip, 0, roll);
  }
}
const TINY = new T.Vector3(0.001, 0.001, 0.001);

// run a maker that stops for breath, and for the sculptor
async function slowly(disc, maker) {
  let t = performance.now(),
    got;
  for (;;) {
    if (document.hidden) await whenVisible();
    if (disc.stopped) return;
    const { done, value } = maker.next(got);
    if (done) return;
    got = value?.then ? await value : undefined;
    if (performance.now() - t > 5) {
      await new Promise((go) => setTimeout(go, 0));
      t = performance.now();
    }
  }
}
