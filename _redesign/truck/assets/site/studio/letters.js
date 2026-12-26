/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On the studio's roof: a row of crates that spell the app's two words, or a round painted board with its picture when it has none.
// One goes down through the hatch before the other comes up.
import * as T from '../kit/three.min.js';
import { box, can, at, paint } from '../kit/geo.js';
import { clamp, mix, smooth as ease, TAU } from '../kit/shape.js';
import * as A from '../paint.js';
import { draw } from '../marks.js';
import { spelling } from '../words.js';
import { chromeM, enamel, solidM } from '../trucks/materials.js';
import { plane } from '../trucks/shapes.js';

const BLUE = { a: '#24489f', mid: '#1a3784', b: '#12297a', foot: '#0d1f66' };
function crate(letter, late) {
  const face = late ? '#ffb81c' : '#fbfaf2';
  const edge = late ? '#e08a00' : '#c8d6e6';
  const b = A.board(40, 40, 256, face, 7);
  A.sign(letter, 4, 3, 32, 34, {
    plain: true,
    ...BLUE,
    rim: face,
    block: edge,
    block2: edge,
    thick: 0.9,
    half: 1.5,
  });
  return enamel(b);
}
function round(app, i) {
  const [ring, deep, light] = [
    [A.RED, '#0c2f8e', '#fff1cf'],
    [A.COB, '#a30f1c', '#ffe27a'],
    [A.GRN, '#33104f', '#bff0ff'],
    [A.MAG, '#0a5a38', '#fff1cf'],
  ][i % 4];
  const b = A.board(100, 100, 512, ring, 11 + i);
  A.disc(50, 50, 47, A.YEL);
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * TAU;
    A.disc(50 + Math.cos(a) * 42, 50 + Math.sin(a) * 42, 4.6, k % 2 ? ring : A.W);
  }
  A.disc(50, 50, 36, A.K);
  A.disc(50, 50, 34.6, deep);
  A.ctx().fillStyle = light;
  draw(A.ctx(), app, 50, 50, 44);
  return enamel(b);
}

/* what stands there for one app: { group, tall, tick(t, wobble) } */
function crates(app, wide, most) {
  const { before, after } = spelling(app);
  const n = after.length;
  const large = (many) => Math.min(most, wide / (many * 1.07));
  const size = large(n);
  const short = large(before.length) / size; // the shorter word stands larger
  const group = new T.Group();
  const all = [...after].map((letter, i) => {
    const late = i >= before.length;
    const q = new T.Group();
    const wood = paint(box(size, size, size * 0.7, size * 0.12, 3), late ? '#ffb81c' : '#fbfaf2', 0.25);
    const f = new T.Mesh(plane(size * 0.8, size * 0.8), crate(letter, late));
    f.position.z = size * 0.352;
    q.add(new T.Mesh(wood, solidM), f);
    for (const o of q.children) o.castShadow = true;
    group.add(q);
    return { q, i, late };
  });
  const place = (i, of) => (i - (of - 1) / 2) * size * 1.07;
  return {
    group,
    tall: size * short,
    // k: how far the letters have got through their jump, 0 to 1; more: 1 when the longer word stands
    tick(t, k, more, shake) {
      const moving = k > 0 && k < 1;
      const on = more ? ease(0.3, 0.6, k) : 1 - ease(0.3, 0.6, k);
      group.scale.setScalar(mix(short, 1, on));
      for (const { q, i, late } of all) {
        const own = clamp(k * 1.25 - i * 0.05);
        const up = moving ? Math.sin(own * Math.PI) : 0;
        q.position.set(
          late ? place(i, n) : mix(place(i, before.length), place(i, n), on),
          size * 0.5 + shake + up * (1.5 + ((i * 37) % 5) * 0.16) * size * 2.2,
          0,
        );
        q.rotation.set(
          up * (i - n / 2) * 0.4,
          Math.sin(t * 2 + i) * 0.02,
          moving ? ease(0, 1, own) * TAU * (i % 2 ? 1 : -1) : Math.sin(t * 3.1 + i * 1.7) * 0.012,
        );
        q.scale.setScalar(late ? Math.max(0.001, on) : 1);
        q.visible = !late || on > 0.02;
      }
    },
  };
}
function badge(app, i, size, x) {
  const group = new T.Group();
  group.position.set(x, 0, 0.12);
  const post = new T.Mesh(at(can(0.018, 0.018, size * 0.5, 10), 0, size * 0.25, -0.03), chromeM);
  const turn = new T.Group();
  const front = new T.Mesh(new T.CircleGeometry(size, 48), round(app, i));
  const back = front.clone();
  front.position.z = 0.022;
  back.position.z = -0.022;
  back.rotation.y = Math.PI;
  const rim = new T.Mesh(at(can(size * 1.02, size * 1.02, 0.036, 48), 0, 0, 0, Math.PI / 2), chromeM);
  turn.position.y = size * 1.25;
  turn.add(front, back, rim);
  group.add(post, turn);
  group.traverse((o) => (o.castShadow = true));
  return {
    group,
    tall: size * 2.3,
    // the bang sets it spinning
    tick(t, k, more, shake) {
      turn.rotation.y = Math.sin(t * 1.3) * 0.09 + (k > 0 && k < 1 ? ease(0, 1, k) * TAU * 3 : 0);
      group.position.y = shake;
    },
  };
}

export class Letters {
  // truck: the studio's; wide: how much of its roof is theirs; most: the largest a crate can be; aside: left of the middle; list: every app, app: the one to begin with
  constructor(truck, { wide, most, aside, list, app }) {
    Object.assign(this, { wide, most, aside, list, stands: new Map(), out: 1, more: false, from: -9 });
    this.base = new T.Group();
    this.base.position.set(aside, truck.userData.roof + 0.02, -0.24);
    truck.add(this.base);
    this.show(app);
  }
  #stand(app) {
    if (!this.stands.has(app)) {
      const i = this.list.indexOf(app);
      const s = app.spell
        ? crates(app, this.wide, this.most)
        : badge(app, i, this.most * 0.88, -this.wide * 0.46 - this.aside);
      s.group.visible = false;
      this.base.add(s.group);
      this.stands.set(app, s);
    }
    return this.stands.get(app);
  }
  show(app) {
    this.next = app ?? null;
    if (!this.now && app) this.now = app;
  }
  // the bang throws the letters up, and they come down as the other word
  bang(t) {
    this.more = !this.more;
    this.from = t;
  }
  tick(dt, t, shake) {
    if (!this.now) return;
    const s = this.#stand(this.now);
    const leaving = this.next !== this.now;
    this.out = clamp(this.out + (leaving ? -dt * 3.2 : dt * 2.4));
    if (leaving && this.out === 0) {
      s.group.visible = false;
      this.now = this.next;
      this.more = false;
      this.from = -9;
      return;
    }
    s.group.visible = true;
    // up through the hatch with a little spring, straight down again
    const o = this.out;
    const rise = leaving ? ease(0, 1, o) : 1 - (1 - o) ** 3 * Math.cos(o * 7);
    this.base.position.y = this.base.userData.y ??= this.base.position.y;
    this.base.position.y -= (1 - rise) * (s.tall + 0.15);
    s.tick(t, clamp((t - this.from) / 1.9), this.more, shake);
  }
}
