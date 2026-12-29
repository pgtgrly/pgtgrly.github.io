/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fifth table. Botch and Fetch mind the candles. The bomb is one of them, with a very short wick, and Fetch has a flame for a tail.
import * as T from '../kit/three.min.js';
import { apps } from '../apps.js';
import { wax } from '../wax/matter.js';
import { game, guest, mixed, tiles } from '../speller.js';
import { Blast, Drops } from '../drops.js';
import { material } from '../light.js';
import { $, calm, clamp, ease, mix, smooth } from '../page.js';
import { Botch, Fetch, Fizz } from '../puppet.js';
import { metal, turned } from '../stuff.js';
import { wideOf } from '../wax/glyph.js';
import { Place } from './place.js';

const KINDS = {
  wide: {
    rise: 5.5,
    front: 3.7,
    frame: { at: [0, 2.2, 1.6], pitch: 8, wide: 9.4, high: 5.4, blur: 0.5 },
    text: [-4.2, 4.72, 3.75],
    aside: [1.3, 4.4, 2.8],
    shelf: { x: 2.42, y: 0.95, wide: 4.0, tall: 1.6, deep: 0.42 },
    bomb: { x: -0.35, z: 2.35, r: 0.5 },
    botch: { x: -1.75, z: 2.2, k: 1.32, turn: 0.42 },
    fetch: { x: 1.55, z: 2.45, k: 1.3, turn: 0.95 },
    fizz: 0.62,
  },
  tall: {
    rise: 9.0,
    front: 3.4,
    frame: { at: [0, 3.8, 1.5], pitch: 8, wide: 4.2, high: 8.5, blur: 0.46 },
    text: [-1.88, 7.58, 3.76],
    aside: [-1.6, -0.3, 2.4],
    shelf: { x: 0, y: 2.05, wide: 3.6, tall: 1.45, deep: 0.36 },
    bomb: { x: -0.1, z: 2.3, r: 0.4 },
    botch: { x: -1.22, z: 2.15, k: 1.08, turn: 0.36 },
    fetch: { x: 1.2, z: 2.4, k: 1.0, turn: 0.8 },
    fizz: 0.5,
  },
};
// the crack in the studio's mark, for a bomb of radius 1
const CRACK = [
  [0.715, 0.57],
  [0.606, 0.35],
  [0.38, 0.357],
  [0.236, 0.133],
  [0.406, 0.309],
  [0.648, 0.26],
  [0.84, 0.48],
];
const CRACKED =
  'uniform float uHeat;void main(){vec3 n=normalize(vN);gl_FragColor=vec4(vec3(.80,.62,.40)*(lit(vP,n,.6)+day(n,.5))+vec3(1.,.34,.06)*uHeat,1.);}';
const SPACE = 0.06; // between two letters
const FUSE = [0.55, 1.75]; // seconds after it was asked for: when Fetch's tail touches the wick, and when it goes off
const DARK = 1.25; // seconds of dark after that
const GROW = [0.35, 1.5]; // the letters grow, from when to when after the bang
const AGAIN = 6.5; // then there is a new bomb
const CAST = 1.4; // and it takes this long to cast it
const SNUFF = [7, 12]; // Botch has a go at Fetch's tail this often, seconds

export class Studio extends Place {
  constructor(world) {
    super(world, 'studio');
    const layout = KINDS[this.kind];
    // On a shallow table give the type and the three figures separate
    // halves of the same board. Keep the fuse and the tail together.
    this.set = world.low
      ? {
          ...layout,
          shelf: { ...layout.shelf, y: 1.27, tall: 1.42 },
          botch: { ...layout.botch, x: 0.64, k: 1.1 },
          bomb: { ...layout.bomb, x: 2.04, r: 0.47 },
          fetch: { ...layout.fetch, x: 3.84, k: 1.13 },
        }
      : layout;
    this.frame = this.set.frame;
    this.key = 24;
    Object.assign(this, {
      times: 0,
      since: null,
      fuse: null,
      grown: 0,
      tease: null,
      next: 5,
      hop: 9,
      jump: 9,
    });
  }
  plan() {
    this.rise = this.set.rise;
    this.front = this.set.front;
  }
  build() {
    const { world, set, group } = this;
    const [tx, ty, tw] = set.text;
    const words = this.pin($('[data-pin="about"]'), tw, [tx, ty, 0.02]);
    const [ax, ay, aw] = set.aside;
    const note = this.pin($('.studio > .aside'), aw, [ax, ay, world.tall ? set.front + 0.01 : 0.02]);
    if (world.low) {
      const { w, h } = world;
      this.fit(words, w * 0.036, Math.max(52, h * 0.12), w * 0.445);
      this.fit(note, w * 0.545, Math.max(57, h * 0.14), w * 0.421);
    } else if (world.tall && world.h < 784) {
      // Leave the front of the shelf clear, including the flame above
      // a full-size app candle. A longer account can move up the board.
      const margin = Math.max(17, world.w * 0.062);
      this.fit(words, margin, Math.max(62, world.h * 0.09), world.w - 2 * margin, world.h * 0.46);
    }
    this.letters = this.row();
    const { r, x, z } = set.bomb;
    this.bomb = this.candle(
      'bomb',
      {
        shape: 'bomb',
        r,
        tall: r * 2.2,
        cell: r * 0.072,
        seed: 4,
        low: 0.06,
        fresh: 0.02,
        runs: 7,
        fat: 0.8,
      },
      [x, 0, z],
      { tint: 'ink', rough: 0.2, glow: 0.07, size: 0.8, give: 1.2 },
    );
    this.badge(r);
    this.puddle = this.candle(
      'puddle',
      { shape: 'round', r: r * 1.15, tall: 0.07, cell: 0.03, seed: 9, low: 0.03, fresh: 0.01, runs: 0 },
      [x, 0, z],
      { tint: 'ink', rough: 0.2, size: 0, give: 0 },
    );
    this.puddle.mesh.visible = false;
    this.props = [this.bomb, this.puddle, ...this.letters];
    this.drops = new Drops();
    this.blast = new Blast();
    this.blast.mesh.position.set(x, r * 1.05, z + 0.1);
    group.add(this.drops.mesh, this.blast.mesh);
    this.crew();
    this.flash = this.flame({ size: 0, seed: 0.4 });
    this.flash.tool = true;
    $('[data-bomb]')?.addEventListener('click', () => this.explode(), { signal: this.world.events.signal });
  }
  // The mould on the next table sends up a smaller matching candle.
  // Use its geometry directly. Only the light and the wicks are local.
  take(picture, dye, app) {
    if (!this.stamp) {
      const mat = wax({ glow: 1.25 }),
        mesh = new T.Mesh(picture.mesh.geometry, mat);
      const { x, y, deep, tall } = this.set.shelf;
      mesh.position.set(x, y + 0.01, deep + 0.1);
      mesh.scale.setScalar(tall / this.world.place('apps').set.size);
      mesh.frustumCulled = false;
      this.group.add(mesh);
      this.stamp = {
        mesh,
        mat,
        lump: picture.lump,
        give: 1.25,
        from: 0.88,
        size: 0.74,
        burning: [0, 1, 2].map(() => this.flame({ size: 0 })),
      };
    }
    this.stamp.mat.own.uTint.value.set(...dye);
    this.fuse = this.since = null;
    this.times = this.grown = 0;
    for (const l of this.letters) l.burnt = l.t.late ? 1 : 0;
    const featured = (this.featured = app === game && !!tiles.length);
    if (this.fizz) this.fizz.group.visible = featured;
    this.bomb.mesh.visible = featured;
    this.stamp.mesh.visible = !featured;
    $('[data-bomb]').textContent = featured ? 'Set it off' : 'Next candle';
    $('[data-wick]').textContent = featured
      ? 'The bomb is a candle too. It just has a very short wick.'
      : 'A smaller cast from the mould below.';
    if (!featured && apps.list.length < 2) $('[data-bomb]').hidden = true;
  }
  // the letters of the word game, as candles on a shelf
  row() {
    const { set, group, world } = this;
    if (!apps.list.length) return [];
    const { x, y, wide, deep } = set.shelf;
    const board = new T.Mesh(new T.BoxGeometry(wide + 0.5, y, deep * 2), world.steps.wood(7, null));
    board.position.set(x, y / 2, 0.1 + deep);
    group.add(board);
    if (!tiles.length) return [];
    const at = (tall) => tiles.map((t) => wideOf(t.letter, tall, tall * 0.066));
    const sum = (list) => list.reduce((a, b) => a + b + SPACE, -SPACE);
    const room = guest === 'fizz' ? wide - set.fizz * 0.95 : wide;
    const tall = Math.min(set.shelf.tall, (set.shelf.tall * room) / sum(at(set.shelf.tall)));
    this.widths = at(tall);
    this.tall = tall;
    return tiles.map((t, i) => {
      const spec = {
        shape: 'letter',
        c: t.letter,
        tall,
        pen: tall * 0.066,
        thick: tall * 0.2,
        cell: tall / 62,
        seed: 40 + i * 11,
        low: 0.05,
        fresh: 0.04 * tall,
        runs: 13,
        fat: 0.62,
      };
      const c = this.candle(`tile ${i}`, spec, [x, y, 0.1 + deep], { give: 0.75, size: 0.72, from: 0.93 });
      return Object.assign(c, { t, burnt: t.late ? 1 : 0, x });
    });
  }
  // where every letter stands: the ones that are there are centred on the shelf
  stand(dt) {
    const { set, letters, widths } = this;
    if (!letters.length) return;
    const all = this.grown > 0;
    const order = (all ? mixed(this.times - 1) : tiles.map((t) => t.i)).filter((i) => all || !tiles[i].late);
    const extra = guest === 'fizz' ? set.fizz * 0.95 : 0;
    const wide = order.reduce((s, i) => s + widths[i] + SPACE, -SPACE);
    let x = set.shelf.x - (wide + extra) / 2;
    for (const i of order) {
      letters[i].x = x + widths[i] / 2;
      x += widths[i] + SPACE;
    }
    this.end = x + extra / 2;
    for (const l of letters)
      l.mesh.position.x = !dt || l.burnt > 0.96 ? l.x : ease(l.mesh.position.x, l.x, dt, 5);
  }
  // the crack from the studio's own mark, and what glows in it
  badge(r) {
    const s = new T.Shape(CRACK.map(([u, v]) => new T.Vector2(u, v)));
    const g = new T.ShapeGeometry(s);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), p.getY(i)];
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      p.setXYZ(i, u * r * 1.012, r * 0.97 + v * r * 1.012, z * r * 1.03);
    }
    g.computeVertexNormals();
    this.heat = { uHeat: { value: 0 } };
    this.crack = new T.Mesh(g, material(CRACKED, { uniforms: this.heat, side: T.DoubleSide }));
    this.bomb.mesh.add(this.crack);
  }
  crew() {
    const { world, set, group } = this;
    const [botch, fetch] = [new Botch(world), new Fetch(world)];
    for (const [p, s] of [
      [botch, set.botch],
      [fetch, set.fetch],
    ]) {
      p.group.position.set(s.x, 0, s.z);
      p.group.scale.setScalar(s.k);
      p.group.rotation.y = s.turn;
      group.add(p.group);
    }
    // what he puts candles out with
    const snuffer = new T.Group();
    const brass = metal();
    const cone = new T.Mesh(
      turned(
        [
          [0.075, 0],
          [0.066, 0.03],
          [0.045, 0.1],
          [0.012, 0.15],
          [0, 0.155],
        ],
        24,
      ),
      brass,
    );
    const rod = new T.Mesh(new T.CylinderGeometry(0.011, 0.013, 0.62, 10), brass);
    cone.position.set(0, -0.09, 0.62);
    rod.rotation.x = Math.PI / 2;
    rod.position.z = 0.31;
    snuffer.add(cone, rod);
    snuffer.position.set(0, -0.25, 0.04);
    botch.armR.add(snuffer);
    this.tip = cone;
    const flames = [this.flame({ size: 0.55 }), this.flame({ size: 0.72 })];
    Object.assign(this, { botch, fetch, topFlame: flames[0], tailFlame: flames[1] });
    if (guest === 'fizz' && tiles.length) {
      this.fizz = new Fizz(world);
      this.fizz.group.scale.setScalar(set.fizz / 0.62);
      group.add(this.fizz.group);
    }
  }
  goal() {
    const f = this.tailFlame;
    return [f.x, f.y, f.z];
  }
  streams(below) {
    if (this.world.tall)
      return [
        { x: below.rim, long: 1, fat: 0.075, wild: 0.04 },
        { x: 1.55, long: 0.09, born: 0.1, lasts: 0.6 },
        { x: -below.rim, long: 0.42, born: 0, lasts: 0.8, fat: 0.07, wild: 0.04 },
      ];
    return [
      { x: 1.25, long: 1 },
      { x: 0.75, long: 0.5, born: 0.1, lasts: 0.8 },
      { x: 1.7, long: 0.25, born: 0.2, lasts: 0.6, fat: 0.07 },
      { x: 4.4, long: 0.7, born: 0, lasts: 0.8, fat: 0.07 },
    ];
  }
  /* ---- what can happen ---- */
  explode() {
    if (!this.featured) {
      if (apps.list.length > 1) apps.next();
      return;
    }
    this.world.shown = null;
    if (this.fuse !== null || (this.since !== null && this.since < AGAIN + CAST)) return;
    if (calm()) {
      Object.assign(this, { times: this.times + 1, grown: 1, since: 99 });
      return;
    }
    this.fuse = 0;
    this.world.sound('fuse', this.world.side(this.set.bomb.x));
  }
  bang() {
    const { world, bomb } = this;
    this.fuse = null;
    this.since = 0;
    this.times++;
    bomb.mesh.visible = false;
    world.sound('bang', world.side(this.set.bomb.x));
    let n = 0;
    for (const f of world.flames.list) {
      if (f.tool || !f.seenAt || f.put) continue;
      world.breath.blow(f, (f.x - this.set.bomb.x) * 0.6);
      // Fetch's tail catches first, then one after the other
      f.until = f === this.tailFlame ? DARK : DARK + 0.45 + 0.16 * n++;
    }
    // the letters that are still to come are dark too
    for (const l of this.letters.filter((q) => q.t.late && this.times === 1))
      for (const f of l.burning) Object.assign(f, { put: true, lit: 0, out: 60, until: 61.4 + 0.16 * n++ });
  }
  tap(x, y) {
    const far = (p, high) => Math.hypot(x - p.group.position.x, y - this.o.y - high);
    const { set } = this;
    if (
      this.featured
        ? Math.hypot(x - set.bomb.x, y - this.o.y - set.bomb.r) < set.bomb.r * 1.35
        : this.stamp &&
          Math.hypot(x - set.shelf.x, y - this.o.y - set.shelf.y - set.shelf.tall * 0.5) <
            set.shelf.tall * 0.6
    )
      this.explode();
    else if (far(this.botch, 0.75 * set.botch.k) < 0.75 * set.botch.k) {
      this.tease ??= 0;
      this.jump = 0;
      this.world.sound('botch', this.world.side(x));
    } else if (far(this.fetch, 0.45 * set.fetch.k) < 0.65 * set.fetch.k) {
      this.hop = 0;
      this.world.sound('bark', this.world.side(x));
    } else return false;
    return true;
  }
  /* ---- one moment after the other ---- */
  step(part, dt, time) {
    const { seen, come } = part;
    const here = seen && come > 0.5;
    if (this.fuse !== null) {
      this.fuse += dt;
      if (this.fuse > FUSE[1]) this.bang();
    } else if (this.since !== null) this.since += dt;
    const t = this.since;
    this.world.dark = t === null ? 0 : smooth(0, 0.06, t) * (1 - smooth(DARK, DARK + 1.6, t));
    this.blast.draw(t ?? 0);
    const f = this.flash;
    const [bx, bz, r] = [this.set.bomb.x + this.o.x, this.set.bomb.z + this.o.z, this.set.bomb.r];
    const lit = t !== null && t < 0.42 ? 1 - smooth(0.02, 0.42, t) : 0;
    Object.assign(f, {
      x: bx,
      y: this.o.y + r,
      z: bz + 0.3,
      size: lit ? 0.03 : 0,
      lit: 0.02,
      light: 24 * lit,
    });
    if (this.featured) this.wax(part, dt, time);
    else {
      for (const item of this.props) {
        item.mesh.visible = false;
        this.tend(item, part, time);
      }
      this.drops.mesh.visible = false;
    }
    if (this.stamp) {
      this.tend(this.stamp, part, time);
      if (!this.featured) this.stamp.lump.want = 0.02;
    }
    this.near = come;
    this.play(here, dt, time);
  }
  wax(part, dt, time) {
    const t = this.since;
    if (t !== null && !this.grown && t > 0) this.grown = 0.001;
    const grow = t === null ? 1 : smooth(...GROW, t);
    if (this.times) this.grown = Math.max(0.001, grow);
    this.stand(dt);
    for (const l of this.letters) {
      // at the bang all of them slump, and stand up again in another order
      const want = !this.times ? (l.t.late ? 1 : 0.02) : t < 90 ? 1 - 0.98 * grow : 0.02;
      l.burnt = calm() ? want : ease(l.burnt, want, dt, 9);
      l.lump.want = clamp(l.burnt);
      l.mesh.visible = l.burnt < 0.97;
      this.tend(l, part, time);
    }
    const { bomb, puddle } = this;
    const back = t === null ? 1 : smooth(AGAIN, AGAIN + CAST, t);
    if (t !== null && back > 0) bomb.mesh.visible = true;
    bomb.lump.want = 1 - back;
    // its wick only burns once it has been lit
    bomb.ready = this.fuse !== null && this.fuse > FUSE[0] ? 1 : 0;
    this.tend(bomb, part, time);
    this.crack.visible = back > 0.9;
    this.heat.uHeat.value =
      this.fuse === null
        ? 0.12 + 0.05 * Math.sin(time * 1.3)
        : 0.12 + smooth(FUSE[0], FUSE[1], this.fuse) * 5;
    puddle.mesh.visible = t !== null && back < 0.5;
    this.tend(puddle, part, time);
    this.drops.draw(t ?? 0, [this.set.bomb.x, this.set.bomb.r, this.set.bomb.z], back, this.front);
    if (t !== null && t > AGAIN + CAST) this.since = null;
  }
  // what the two of them do
  play(here, dt, time) {
    const { botch, fetch, set, topFlame, tailFlame, fuse, since } = this;
    // While the visitor reads the posts the worker can make each
    // figure a joint at a time, in between requests for visible wax.
    const next = this.world.places[this.world.here.i + 1] === this;
    botch.show(here, next);
    fetch.show(here, next);
    this.fizz?.show(!!this.featured && here, this.featured && next);
    if (!here) {
      topFlame.size = tailFlame.size = topFlame.light = tailFlame.light = 0;
      return;
    }
    this.hop += dt;
    this.jump += dt;
    const lighting =
      fuse !== null ? smooth(0, FUSE[0], fuse) * (1 - smooth(FUSE[0] + 0.1, FUSE[0] + 0.6, fuse)) : 0;
    const scared =
      fuse !== null
        ? smooth(FUSE[0], FUSE[0] + 0.3, fuse)
        : since !== null && since < 2.6
          ? 1 - smooth(1.4, 2.6, since)
          : 0;
    // now and then Botch tries to put out the tail
    if (this.tease === null && fuse === null && since === null && !calm() && time > this.next) this.tease = 0;
    let reach = 0;
    if (this.tease !== null) {
      this.tease += dt;
      reach = smooth(0, 1.1, this.tease) * (1 - smooth(1.7, 2.6, this.tease));
      if (this.tease > 1.5 && !this.snuffed) {
        this.snuffed = true;
        if (this.world.breath.blow(tailFlame, 0)) tailFlame.until = 1.5;
      }
      if (this.tease > 2.7) {
        this.tease = null;
        this.snuffed = false;
        this.next = time + mix(...SNUFF, (time * 3.7) % 1);
      }
    }
    if (scared) reach = 0;
    const still = calm() ? 0 : 1;
    const breath = Math.sin(time * 1.9) * still;
    const wag = Math.sin(time * (tailFlame.put ? 3 : 9)) * still * (1 - lighting);
    /* Botch */
    const bend = 0.1 * reach;
    const spring = this.jump < 0.5 ? Math.sin((this.jump / 0.5) * Math.PI) * 0.16 : 0;
    botch.group.position.set(
      set.botch.x + 0.5 * reach * set.botch.k * (this.world.tall ? 0.62 : 1),
      spring,
      set.botch.z,
    );
    botch.group.rotation.set(0, set.botch.turn + 0.55 * reach, -0.05 * scared);
    botch.hip.rotation.x = bend + 0.06 * scared;
    botch.hip.scale.y = 1 + 0.008 * breath;
    botch.head.rotation.set(
      0.05 * breath * 0.3 + 0.12 * reach + 0.16 * scared,
      0.16 * Math.sin(time * 0.6) * still * (1 - reach) - 0.25 * scared,
      0.05 * Math.sin(time * 0.8) * still,
    );
    botch.armR.rotation.set(mix(-0.75 - 0.55 * reach, -2.5, scared), 0, mix(0.15, 0.55, scared));
    botch.armL.rotation.set(mix(-0.15 + 0.06 * breath, -2.5, scared), 0, mix(-0.28, -0.55, scared));
    const step = Math.sin(time * 9) * 0.35 * (reach > 0.02 && reach < 0.98 ? 1 : 0);
    botch.footL.rotation.x = step;
    botch.footR.rotation.x = -step;
    /* Fetch */
    const hop = this.hop < 0.55 ? Math.sin((this.hop / 0.55) * Math.PI) * 0.3 : 0;
    const back = (this.world.tall ? 0.42 : 0.62) * lighting;
    fetch.group.position.set(set.fetch.x - back + 0.25 * scared, hop, set.fetch.z);
    fetch.group.rotation.set(0.1 * lighting, set.fetch.turn + 0.5 * lighting, 0);
    fetch.tail.rotation.set(-0.25 - 0.55 * lighting, 0, 0.34 * wag * (1 - 0.5 * scared));
    fetch.head.rotation.set(
      -0.06 + 0.04 * breath + 0.3 * scared,
      -0.75 * reach - 0.95 * lighting + 0.2 * Math.sin(time * 0.5) * still,
      0.12 * Math.sin(time * 0.7) * still,
    );
    for (const [e, s] of [
      [fetch.earL, -1],
      [fetch.earR, 1],
    ])
      e.rotation.set(0.12, 0, s * (0.16 + 0.05 * wag + 1.1 * hop + 0.4 * scared));
    const trot = Math.sin(time * 13) * 0.4 * (lighting > 0.02 && lighting < 0.98 ? 1 : 0);
    for (const [l, s] of [
      [fetch.legA, 1],
      [fetch.legB, -1],
      [fetch.legC, -1],
      [fetch.legD, 1],
    ])
      l.rotation.x = trot * s;
    this.group.updateMatrixWorld(true);
    this.faces(dt, time, { reach, scared, lighting });
    /* their flames */
    for (const [p, f, much] of [
      [botch, topFlame, 0.42],
      [fetch, tailFlame, 0.3],
    ]) {
      if (!p.group.visible) {
        f.size = f.light = 0;
        continue;
      }
      const w = p.wick();
      Object.assign(f, {
        x: w.x,
        y: w.y,
        z: w.z,
        size: f === topFlame ? 0.55 : 0.72,
        ready: smooth(0.9, 0.94, this.near),
      });
      f.light = 0.95 * f.lit;
      p.glow(f, much);
    }
    if (this.fizz) {
      const waddle = Math.sin(time * 3.1) * 0.05 * still;
      this.fizz.group.position.set(this.end ?? 0, set.shelf.y + Math.abs(waddle) * 0.4, 0.1 + set.shelf.deep);
      this.fizz.group.rotation.set(0, -0.35, waddle);
    }
  }
  faces(dt, time, { reach, scared, lighting }) {
    const dark = this.world.dark;
    const { botch, fetch } = this;
    // in the dark one sees only their eyes, and they look at each other
    const side = dark > 0.5 ? Math.sign(Math.sin(time * 4)) * 0.06 : 0;
    botch.see(
      dt,
      time,
      [0.05 * reach + side + 0.02 * Math.sin(time * 0.7), -0.02 * reach],
      this.jump < 1.2 || (this.since > 2.6 && this.since < 5),
    );
    fetch.see(
      dt,
      time,
      [side * 0.5 - 0.03 * (reach + lighting), 0],
      this.hop < 1.2 || (this.since > 2.6 && this.since < 5),
    );
    if (scared > 0.5 && dark < 0.5) botch.own.uEye.value.z = 0.1;
  }
}
