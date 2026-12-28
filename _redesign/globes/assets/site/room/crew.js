/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, carved from limewood and painted, with brass pins for joints. Botch builds small things and Fetch keeps an eye on it.
// Outside the window stands a second Botch, as large as this one is to the last globe, doing exactly what he does.

import { painted, V } from '../kit/geo.js';

import { fetch, robot, towards } from '../kit/mascot.js';
import { solid } from './props.js';
import { Tiny } from '../tiny/parts.js';
import { BENCH, DOOR, LAST, ROOM, SMALL, TABLE, outOfGlobe } from './plan.js';

// knife marks and thin paint: the wood shows where hands have been
const carved = () =>
  painted({
    coat: 0.18,
    vary: 0.1,
    key: 'carved',
    frag: 'float lineW=.5+.5*sin(vO.y*46.+sin(vO.x*11.)*2.+sin(vO.z*9.)*2.);diffuseColor.rgb=mix(diffuseColor.rgb*(.86+.14*lineW),vec3(.5,.31,.16)*(.7+.3*lineW),smoothstep(.62,.8,.5+.5*sin(vO.x*3.1+1.)*sin(vO.y*2.7)*sin(vO.z*4.1+2.)));pr=clamp(pr+.12*lineW,.2,.9);',
  });
const WAITS = [ROOM.left - 11, ROOM.floor, DOOR.z - 0.4]; // Fetch, in the passage of the store room
const STAYS = 1.6; // seconds at the shelf
const FAR = [98, -42, 23]; // where the one outside stands while you look out of the window
const STEEL = '#b9bfc2';

// a loupe on his forehead, and tweezers with a tree in them
function kit(mat) {
  const loupe = new Tiny(1);
  loupe
    .ring(0.2, 0.035, 0, 0, 0, '#c9963a', { metal: 1, rough: 0.3, rx: 0 })
    .cyl(0.19, 0.05, 0, 0, -0.02, '#26343a', { rx: Math.PI / 2, rough: 0.05 });
  loupe.tube(
    [
      [-0.2, 0.05, 0],
      [-0.5, 0.05, -0.25],
      [-0.6, 0.02, -0.55],
    ],
    0.03,
    '#3b2417',
  );
  const l = solid(loupe, mat);
  l.position.set(0.24, 0.93, 0.47);
  l.rotation.x = -0.5;
  const tool = new Tiny(2);
  for (const s of [-1, 1])
    tool.tube(
      [
        [0, 0, 0],
        [s * 0.03, 0, 0.3],
        [s * 0.012, 0, 0.62],
      ],
      0.018,
      STEEL,
      { metal: 1, rough: 0.3 },
    );
  tool.at(0, 0.36, 0.62, () => tool.pine(0, 0, 0.3), {});
  const t = solid(tool, mat);
  t.position.set(0, -0.3, 0.05);
  t.rotation.x = 1.2;
  return { l, t };
}

export class Crew {
  constructor(w) {
    this.w = w;
    const mat = carved();
    const make = () => {
      const b = robot({ mat, mug: false, seed: 2 });
      const { l, t } = kit(mat);
      b.joints.head.add(l);
      b.joints.foreR.add(t);
      b.tool = t;
      return b;
    };
    this.botch = make();
    this.fetch = fetch({ mat, seed: 3 });
    this.scale = w.narrow ? 1.5 : 1.75;
    this.botch.group.scale.setScalar(this.scale);
    this.fetch.group.scale.setScalar(this.scale * 0.92);
    this.giant = make();
    this.giant.group.scale.setScalar(this.scale / SMALL);
    this.giant.group.traverse((o) => (o.castShadow = o.receiveShadow = false));
    w.scene.add(this.botch.group, this.fetch.group, this.giant.group);
    this.where = [];
    this.run = null; // Fetch on his way through the store room
  }
  put(p, [x, y, z], turn) {
    p.group.position.set(x, y, z);
    p.group.rotation.y = turn;
  }
  // where the two are at each part of the way. They only move while nobody can see them do it
  home(u) {
    const { narrow } = this.w;
    const T = TABLE;
    const at = u > 3.9 ? 'last' : u > 2.5 ? 'sill' : u > 1.5 ? 'store' : 'table';
    const tall = this.w.W / this.w.H < 0.9;
    if (this.stroll || (this.stay && u > 2.5) || (at === this.at && (at !== 'table' || tall === this.tall)))
      return;
    this.tall = tall;
    const size = at === 'table' ? (tall ? 0.88 : 1.32) : this.scale;
    this.botch.group.scale.setScalar(size);
    this.fetch.group.scale.setScalar(size * 0.92);
    this.stay = false;
    this.at = at;
    const bench = (x, z) => [x, BENCH.y, z];
    const desk =
      at === 'table'
        ? tall
          ? bench(T.x + 1.63, 8.12)
          : bench(T.x + 4, 6)
        : narrow
          ? bench(T.x + 1.63, 8.12)
          : bench(T.x + 4.9, T.z + 0.6);
    if (at === 'last') {
      this.put(this.botch, bench(LAST.x + 3.2, LAST.z + 0.7), -1.32);
      this.put(this.fetch, bench(LAST.x - 3.6, LAST.z + (narrow ? 1.6 : 0.5)), 1);
      this.botch.pose('hold');
      this.fetch.pose('sit');
    } else if (at === 'sill') {
      // out of your way
      this.put(this.botch, bench(LAST.x + 2.5, LAST.z - 0.3), -1.45);
      this.put(this.fetch, bench(LAST.x - 3.4, LAST.z + 0.5), 1);
      this.botch.pose('hold');
      this.fetch.pose('sit');
    } else {
      this.put(this.botch, desk, -0.62);
      this.botch.pose('hold');
      if (at === 'store') {
        this.put(this.fetch, WAITS, 1.35);
        this.fetch.pose('sit');
      } else {
        this.put(this.fetch, tall ? bench(T.x - 1.55, 8.17) : bench(T.x - 2.08, 7.64), 0.8);
        this.fetch.pose('sit');
      }
    }
    for (const p of [this.botch, this.fetch]) p.pose(p.now, { snap: true });
  }
  // along the bench, in front of everything on it, while somebody comes into the last globe after them
  goHome() {
    const start = [this.botch, this.fetch].map((p) => p.group.position.clone());
    this.stay = false;
    this.home(0);
    const ends = [this.botch, this.fetch].map((p) => ({
      at: p.group.position.clone(),
      turn: p.group.rotation.y,
      pose: p.now,
    }));
    this.stroll = { start, ends, t: 0, long: 3 };
    this.stay = true;
    this.botch.pose('walk');
    this.fetch.pose('trot');
  }
  walk(dt) {
    const s = this.stroll;
    s.t += dt;
    [this.botch, this.fetch].forEach((p, i) => {
      const k = Math.min(1, s.t / (s.long - i * 0.6));
      p.group.position.lerpVectors(s.start[i], s.ends[i].at, k);
      p.group.position.z += Math.sin(k * Math.PI) * 1.4;
      p.group.rotation.y = k < 1 ? -Math.PI / 2 : s.ends[i].turn;
      if (k === 1) p.pose(s.ends[i].pose);
    });
    if (s.t >= s.long) this.stroll = null;
  }
  // down the passage to one globe, a knock with the nose, and back
  send(to, knock) {
    if (this.run) return;
    const side = Math.sign(to.z - DOOR.z);
    const from = this.fetch.group.position.clone();
    const there = V(to.x + 1.3, ROOM.floor, DOOR.z + side * 2);
    this.run = { from, to: there, side, t: 0, long: Math.max(0.8, from.distanceTo(there) / 12), knock };
  }
  trot(dt) {
    const r = this.run;
    const { group } = this.fetch;
    r.t += dt;
    const back = r.t - r.long - STAYS;
    const k = back < 0 ? Math.min(1, r.t / r.long) : 1 - Math.min(1, back / r.long);
    group.position.lerpVectors(r.from, r.to, k);
    group.rotation.y = back >= 0 ? Math.PI / 2 : k < 1 ? -Math.PI / 2 : r.side > 0 ? -0.35 : -2.8;
    this.fetch.pose(k === 1 ? 'sniff' : 'trot');
    if (k === 1 && !r.done) {
      r.done = true;
      r.knock();
    }
    if (back < r.long) return;
    this.run = null;
    this.put(this.fetch, WAITS, 1.35);
    this.fetch.pose('sit');
  }
  tick(dt, u) {
    this.home(u);
    if (this.run) this.trot(dt);
    if (this.stroll) this.walk(dt);
    const { w, botch, giant } = this;
    if (giant.group.visible)
      botch.look(0.05 + 0.18 * Math.sin(w.t * 0.5), -0.12 + 0.1 * Math.sin(w.t * 0.37));
    else {
      const at = w.pointing() && w.floor(w.ray(), BENCH.y + 1, V());
      if (at) towards(botch, at);
      else botch.look(0, -0.2);
      if (at && !this.run) towards(this.fetch, at);
      else this.fetch.look(0.1, 0.15);
    }
    botch.tick(dt);
    this.fetch.tick(dt);
    // the one outside
    giant.group.visible = this.at === 'sill' || this.at === 'last';
    if (!giant.group.visible) return;
    giant.pose(botch.now);
    giant.gaze = botch.gaze;
    if (this.at === 'last') {
      outOfGlobe(giant.group.position.copy(botch.group.position));
      giant.group.rotation.y = botch.group.rotation.y;
    } else {
      // further off than he should be, or all you would see is one eye
      giant.group.position.set(...FAR);
      giant.group.rotation.y = -1.4;
      giant.look(0.1 * Math.sin(w.t * 0.4), 0.12 + 0.05 * Math.sin(w.t * 0.3));
    }
    giant.tick(dt);
  }
}
