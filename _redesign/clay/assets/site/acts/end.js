/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: nobody is filming any more, and the two of them have been left on the table with the box of mouths.
// Take one and Botch wears it, with the rest of the face to match.
import * as T from '../kit/three.min.js';
import { mix, smooth } from '../kit/shape.js';
import { lay } from './puppets.js';

const PLACES = {
  wide: { at: [-2.05, 1.42, -0.35], w: 2.6, h: 2.05, lean: -0.1, turn: 0.22 },
  phone: { at: [0, 3.75, -1.5], w: 3.47, h: 2.88, lean: -0.06, turn: 0 },
};
// what the rest of Botch does with each mouth, and what Fetch makes of it
const FACES = {
  smile: [
    { eyes: 'open', brows: [0.5, 0], head: [0, 0.1, 0.06] },
    { eyes: 'open', head: [-0.1, -0.5, 0.1] },
  ],
  grin: [
    {
      eyes: 'glad',
      brows: [1, 0.1],
      head: [-0.14, 0.05, -0.1],
      L: { at: [0.66, 1.25, 0.2], to: [0.3, 1, 0] },
      R: { at: [-0.66, 1.25, 0.2], to: [-0.3, 1, 0] },
    },
    { eyes: 'glad', mouth: 'open', head: [-0.25, -0.4, -0.1], ears: [0.6, -0.5], up: 0.1 },
  ],
  o: [
    {
      eyes: 'wide',
      brows: [1, 0.4],
      head: [-0.1, 0.2, 0],
      R: { at: [-0.12, 0.98, 0.56], to: [0.3, 0.9, 0.1], back: [0, 0, 1] },
    },
    { eyes: 'wide', head: [-0.15, -0.6, 0], ears: [0.9, -0.7] },
  ],
  flat: [
    { eyes: 'open', look: [0, 0], brows: [0, 0], head: [0, 0, 0] },
    { eyes: 'open', head: [0, 0, 0], look: [0, 0] },
  ],
  wobble: [
    { eyes: 'open', look: [-0.6, -0.4], brows: [0.6, 1], head: [0.12, -0.2, 0.05], squash: 0.95 },
    { eyes: 'open', head: [0.05, -0.7, 0.2], look: [-0.5, 0.2] },
  ],
  frown: [
    { eyes: 'open', brows: [-0.4, 1.1], head: [0.24, 0, -0.06], squash: 0.93, look: [0, -0.7] },
    { eyes: 'shut', head: [0.1, -0.9, 0.24], neck: [0, 0.02, 0.08] },
  ],
  smirk: [
    {
      eyes: 'open',
      look: [0.8, 0.1],
      brows: [0.8, -0.5],
      head: [-0.02, 0.35, -0.12],
      L: { at: [0.42, 0.52, 0.34], to: [-0.8, 0.1, 0.3] },
      R: { at: [-0.42, 0.52, 0.34], to: [0.8, 0.1, 0.3] },
    },
    { eyes: 'open', look: [-0.8, 0.2], head: [0, 0.35, 0.1] },
  ],
  whistle: [
    { eyes: 'open', look: [0.5, 0.9], brows: [0.9, 0.2], head: [-0.16, 0.45, 0.08] },
    { eyes: 'open', head: [-0.3, -0.2, 0.22], ears: [0.8, -0.4], look: [0, 0.8] },
  ],
};
const NAMES = Object.keys(FACES);
const lamps = (d, out) => out.setRGB(0.4 + 0.16 * d.y, 0.4 + 0.2 * d.y, 0.4 + 0.26 * d.y);

export class End {
  static set = 'end';
  static cast = ['botch', 'fetch'];
  static tones = ['#e9b13c', '#2b8a83', '#e25a1c'];
  static still = 1;
  constructor(film, root) {
    Object.assign(this, { film, root, n: 0, face: 'smile', at: -1 });
    this.picks = NAMES.map((name) => root.getObjectByName(`pick-${name}`));
    this.picks.forEach((g, i) => g.traverse((o) => (o.layers.set(2), (o.userData.pick = NAMES[i]))));
    this.homes = this.picks.map((g) => g.position.y);
    this.hats = ['hatB', 'hatF'].map((n) => root.getObjectByName(n));
  }
  rig(phone) {
    return {
      key: {
        at: [phone ? 2.6 : 3.4, 6.4, 5.4],
        to: [0.4, 0.8, 0.4],
        size: 0.55,
        wide: 58,
        power: 104,
        tone: [1, 0.86, 0.68],
        far: 22,
      },
      rim: {
        at: phone ? [-2.5, 5.2, -3.0] : [-4.9, 3.7, -3.4],
        to: [0.4, 0.9, 0],
        size: 0.4,
        wide: 66,
        power: 58,
        tone: [0.72, 0.86, 1],
        far: 16,
      },
      day: 0.85,
      sky: lamps,
      fill: [0.03, 0.028, 0.03],
      heart: [0, 1.4, -0.4],
      reach: 6,
    };
  }
  view(cam, t, phone) {
    const k = smooth(0, 1, t);
    if (phone) {
      cam.fov = 40;
      cam.position.set(0, mix(3.4, 4.1, k), mix(10.0, 10.9, k));
      cam.lookAt(0, 2.25, 0);
    } else {
      cam.fov = 30;
      cam.position.set(mix(0.28, 0, k), mix(2.0, 3.1, k), mix(8.3, 9.0, k));
      cam.lookAt(mix(0.13, 0.1, k), 1.32, 0);
    }
    return { sharp: cam.position.distanceTo(new T.Vector3(0, 1.3, 0.2)), open: 0.11, band: [164, 680, 12] };
  }
  sheets(phone) {
    const { at, w, h, lean, turn } = phone ? PLACES.phone : PLACES.wide,
      m = new T.Matrix4().compose(
        new T.Vector3(...at),
        new T.Quaternion().setFromEuler(new T.Euler(lean, turn, 0, 'YXZ')),
        new T.Vector3(1, 1, 1),
      );
    return {
      card: [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([x, y]) =>
        new T.Vector3((x * (w - 0.3)) / 2, (y * (h - 0.24)) / 2, 0.02).applyMatrix4(m).toArray(),
      ),
    };
  }
  wear(name) {
    if (name === this.face) return;
    this.next = name;
    this.at = 0;
    this.film.sound.play('swap');
  }
  swap() {
    this.wear(NAMES[(NAMES.indexOf(this.next ?? this.face) + 1) % NAMES.length]);
  }
  press(hand, hit) {
    let name = hit.object.userData.pick;
    if (!name) {
      // fingers are bigger than mouths: the nearest one will do
      const near = this.picks
        .map((g, i) => [hand.ray.ray.distanceToPoint(g.getWorldPosition(new T.Vector3())), NAMES[i]])
        .sort((a, b) => a[0] - b[0])[0];
      if (near[0] < 0.2) name = near[1];
    }
    if (name) this.wear(name);
    return !!name;
  }
  act(t, sure) {
    this.n++;
    const beat = this.n % 66,
      idle = beat > 54,
      turn = Math.round(t * 20);
    if (!sure && this.at < 0 && !idle && turn === this.was && !this.last) return false;
    this.was = turn;
    this.last = this.at >= 0 || idle;
    // a mouth takes six poses: the face is empty for two of them, and nobody likes that
    if (this.at === 3) this.face = this.next;
    const a = this.at,
      bare = a >= 1 && a < 3;
    if (a >= 0 && ++this.at > 7) this.at = -1;
    this.picks.forEach((g, i) => {
      g.visible = NAMES[i] !== this.face || bare;
      g.position.y = this.homes[i] + (NAMES[i] === this.next && a >= 0 && a < 3 ? 0.1 * (a + 1) : 0);
    });
    const phone = this.film.phone,
      [mine, theirs] = FACES[this.face],
      pop = a >= 3 ? [1, 1.1, 0.97, 1, 1][a - 3] : 1,
      sway = Math.sin(this.n * 0.7) * (idle ? 1 : 0);
    let b = lay(
      {
        at: phone ? [-0.62, 0, -0.1] : [0.62, 0, 0.1],
        turn: 0.1,
        up: 0.44,
        body: [0, 0, 0.02 * sway],
        L: { at: [0.5, 0.45, 0.2] },
        R: { at: [-0.5, 0.45, 0.2] },
        l: [0.2, 0.1, 0.06, 0.2],
        r: [-0.22, 0.1, 0.02, -0.25],
        look: [0, 0],
      },
      { ...mine, mouth: this.face },
    );
    b.squash = (b.squash ?? 1) * pop;
    b.head = b.head.map((v, i) => v + 0.05 * sway * (i === 2));
    if (idle && beat > 60 && beat < 63) b.eyes = 'shut';
    if (bare) b = lay(b, { eyes: 'wide', brows: [1, 0.8], look: [0, -0.9], head: [0.1, 0, 0] });
    this.film.botch.pose(b);
    if (bare) this.film.botch.swap('mouth', '');
    this.film.fetch.pose({
      at: phone ? [0.86, 0, 0.1] : [2.12, 0, 0.35],
      turn: -0.45,
      sit: 1,
      look: [0, 0],
      ...theirs,
      ...(bare ? { eyes: 'wide', head: [0, -0.8, 0], ears: [0.9, -0.7] } : {}),
      tail: [this.face === 'frown' ? 0 : Math.sin(this.n * 1.2) * 0.5, this.face === 'frown' ? 0.8 : 0.1],
    });
    // a hat for each of them, a little on one side
    const { botch, fetch } = this.film;
    for (const [hat, who, x, y, z, lean] of [
      [this.hats[0], botch, 0.18, 0.9, 0, -0.2],
      [this.hats[1], fetch, -0.08, 0.54, 0.02, 0.2],
    ]) {
      who.root.updateMatrixWorld(true);
      const { head } = who.parts;
      hat.position.set(x, y, z).applyMatrix4(head.matrixWorld);
      head
        .getWorldQuaternion(hat.quaternion)
        .multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, lean)));
    }
    return true;
  }
}
