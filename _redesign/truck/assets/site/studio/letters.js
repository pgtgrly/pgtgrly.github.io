/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On the studio's roof: a row of crates that spell the app's two words, or a round painted board with its picture when it has none.
// The round board is the painted face of the big roof sign, edged with chasing lamps.
import * as T from '../kit/three.min.js';
import { box, paint } from '../kit/geo.js';
import { clamp, mix, smooth as ease, TAU } from '../kit/shape.js';
import * as A from '../paint.js';
import { draw } from '../marks.js';
import { spelling } from '../words.js';
import { still } from '../page.js';
import { chromeM, enamel, PAINT_LIMIT, solidM, strip } from '../trucks/materials.js';
import { plane } from '../trucks/shapes.js';

// A rosette stands in for the roof sign if the catalogue is empty.
const rosette = {
  mark: 'M50 3L60 26L84 17L74 41L98 50L74 60L84 84L60 74L50 98L40 74L16 84L26 60L2 50L26 41L16 17L40 26Z',
};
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
  const b = A.board(100, 100, 384, ring, 11 + i);
  A.disc(50, 50, 47, A.YEL);
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * TAU;
    A.disc(50 + Math.cos(a) * 44, 50 + Math.sin(a) * 44, 3.65, k % 2 ? ring : A.W);
  }
  A.disc(50, 50, 40.5, A.K);
  A.disc(50, 50, 39.2, deep);
  // A loaded brush leaves a shallow relief under its last bright stroke.
  for (const [c, y] of [
    [A.K, 51.3],
    [ring, 50.3],
    [light, 49.4],
  ]) {
    A.ctx().fillStyle = c;
    draw(A.ctx(), app, 50, y, 67);
  }
  A.m.fillStyle = 'rgb(90,137,0)';
  A.m.fillRect(0, 0, 100, 100);
  A.m.fillStyle = 'rgb(195,110,21)';
  draw(A.m, app, 50, 49.4, 67);
  // Satin varnish keeps the edge of the mark in the direct sunset.
  const face = enamel(b, {
    clearcoat: 0.13,
    clearcoatRoughness: 0.35,
    metalness: 0.46,
    envMapIntensity: 0.72,
  });
  face.emissive.set('#fff6cf');
  face.emissiveMap = face.map;
  face.emissiveIntensity = 0.28;
  return face;
}

/* what stands there for one app: { group, tall, tick(t, wobble) } */
function crates(app, wide, most) {
  const { before, after } = spelling(app);
  const n = after.length;
  const large = (many) => Math.min(most, wide / (many * 1.07));
  const size = large(n);
  const short = large(before.length) / size; // the shorter word stands larger
  const group = new T.Group();
  // The roof has a raised lip. A sliding brass rack keeps all the
  // letters above it, including the shorter crates of an eight-letter word.
  const rack = wide * 0.065;
  const tray = new T.Mesh(paint(box(wide, rack, size * 0.74, rack * 0.19, 2), '#ce8525', 0.31, 0.65), solidM);
  group.add(tray);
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
      const scale = mix(short, 1, on);
      const lift = rack / scale;
      group.scale.setScalar(scale);
      tray.position.y = lift * 0.5;
      tray.scale.set((size * 1.07 * mix(before.length, n, on)) / wide, 1 / scale, 1);
      for (const { q, i, late } of all) {
        const own = clamp(k * 1.25 - i * 0.05);
        const up = moving ? Math.sin(own * Math.PI) : 0;
        q.position.set(
          late ? place(i, n) : mix(place(i, before.length), place(i, n), on),
          lift + size * 0.5 + shake + up * (1.5 + ((i * 37) % 5) * 0.16) * size * 2.2,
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
// The lamps and their fittings are the same for every paint job.
function crown(bomb, roof, aside) {
  const size = bomb.R * 1.32;
  const turn = new T.Group();
  turn.position.set(-aside, bomb.group.position.y - roof, -bomb.R * 1.5 + 0.33);
  const front = new T.Mesh(new T.CircleGeometry(size, 64), chromeM),
    trim = new T.Mesh(new T.TorusGeometry(size, size * 0.026, 8, 64), chromeM),
    bulbs = new T.InstancedMesh(new T.SphereGeometry(size * 0.045, 8, 6), new T.MeshBasicMaterial(), 24),
    matrix = new T.Matrix4(),
    glow = new T.Color('#fff5ad'),
    warm = new T.Color('#ed7518');
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    bulbs.setMatrixAt(i, matrix.makeTranslation(Math.cos(a) * size * 0.88, Math.sin(a) * size * 0.88, 0.007));
    bulbs.setColorAt(i, i % 3 ? warm : glow);
  }
  turn.add(front, trim, bulbs);
  turn.visible = false;
  let step = -1;
  return {
    turn,
    front,
    paint(app, surface) {
      step = -1;
      front.material = surface;
      turn.visible = !!app;
    },
    tick(t, k, shake, app, bang, lit) {
      const orbit = app.motion === 'orbit',
        magnet = app.motion === 'attract';
      const f = still ? 0 : 1 - k,
        wave = still ? (lit ? 1 : -1) : Math.sin(t * 1.7);
      turn.rotation.y = wave * 0.058 + f * f * (magnet ? 1.2 : -0.72);
      turn.rotation.z =
        wave * (orbit ? 0.14 : still ? 0.081 : 0.032) + (orbit ? -1 : 1) * f * f * 0.24 + shake;
      const pulse = still ? 0 : Math.sin(bang * Math.PI) * Math.sin(bang * TAU * 3);
      turn.scale.setScalar(1 - 0.28 * f * f + 0.061 * pulse);
      const head = still ? (lit ? 3 : 0) : Math.floor(t * 16 + bang * 36);
      if (step === head) return;
      step = head;
      for (let i = 0; i < 24; i++) {
        const n = magnet ? Math.abs(i - 12) : orbit ? i : -i;
        bulbs.setColorAt(i, (n + head + 24) % 6 < 2 ? glow : warm);
      }
      bulbs.instanceColor.needsUpdate = true;
    },
  };
}

export class Letters {
  // truck: the studio's; wide: how much of its roof is theirs; most: the largest a crate can be; aside: left of the middle; list: every app, app: the one to begin with
  constructor(truck, { wide, most, aside, list, app }) {
    Object.assign(this, { wide, most, aside, list, stands: new Map(), out: 1, more: false, from: -9 });
    this.base = new T.Group();
    const { roof, bomb } = truck.userData;
    this.bomb = bomb;
    this.base.position.set(aside, roof + 0.02, -0.24);
    this.sign = crown(bomb, roof + 0.02, aside);
    this.base.add(this.sign.turn);
    this.high = this.base.position.y;
    truck.add(this.base);
    if (!list.length) this.list = [rosette];
    this.show(app ?? rosette, true);
  }
  ready(i) {
    const app = this.list[i];
    if (!app || this.stands.has(app)) return;
    const s = spelling(app).before ? crates(app, this.wide, this.most) : round(app, i);
    if (s.group) {
      s.group.visible = false;
      this.base.add(s.group);
    }
    this.stands.set(app, s);
    if (this.stands.size > PAINT_LIMIT) {
      for (const [key, old] of this.stands) {
        if (key === this.now || key === app) continue;
        this.stands.delete(key);
        if (!old.group) {
          if (this.sign.front.material === old) this.sign.front.material = chromeM;
          strip(old);
        } else {
          old.group.removeFromParent();
          old.group.traverse((o) => {
            o.geometry?.dispose();
            if (o.material?.map) strip(o.material);
          });
        }
        break;
      }
    }
  }
  show(app, first = false) {
    if (!app || this.now === app) return;
    this.ready(this.list.indexOf(app));
    const old = this.stands.get(this.now),
      s = this.stands.get(app);
    if (old?.group) old.group.visible = false;
    this.now = app;
    this.out = first || still ? 1 : 0;
    this.more = false;
    this.from = -9;
    this.bomb.group.visible = !!s.group;
    this.sign.turn.visible = !s.group;
    if (s.group) s.group.visible = true;
    else this.sign.paint(app, s);
  }
  // Inactive paint jobs are parked off the mesh. Release their maps on a change of orientation too.
  dispose() {
    for (const s of this.stands.values()) {
      if (s.group || s === this.sign.front.material) continue;
      strip(s);
    }
    this.stands.clear();
  }
  // the bang throws the letters up, and they come down as the other word
  bang(t) {
    this.more = !this.more;
    this.from = t;
  }
  tick(dt, t, shake) {
    if (!this.now) return;
    const s = this.stands.get(this.now);
    this.out = clamp(this.out + dt * 3.7);
    const o = this.out,
      bang = clamp((t - this.from) / 1.9);
    this.base.position.y = this.high;
    if (s.group) {
      this.base.position.y -= (1 - o) ** 3 * Math.cos(o * 7) * (s.tall + 0.15);
      s.tick(t, bang, this.more, shake);
    } else this.sign.tick(t, o, shake, this.now, bang, this.more);
  }
}
