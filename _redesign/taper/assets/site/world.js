/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the world together and keeps it going: the light, the wax, the camera, one place after another.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { Breath } from './breath.js';
import { Eye } from './eye.js';
import { Flames } from './flame.js';
import { FLAMES, light } from './light.js';
import { clamp, mix, pinned, query, smooth } from './page.js';
import { Pins } from './pins.js';
import { Apps } from './places/apps.js';
import { Comb } from './places/comb.js';
import { End } from './places/end.js';
import { Name } from './places/name.js';
import { Pile } from './places/pile.js';
import { Studio } from './places/studio.js';
import { Talks } from './places/talks.js';
import { River } from './river.js';
import { Room } from './room.js';
import { Steps } from './steps.js';
import { Timeline } from './timeline.js';
import { Foundry } from './wax/foundry.js';
import { Mirror } from './wood.js';

const DPR = 2;
const TALL = 0.8; // narrower than this, and it is laid out for a phone
const KEY = [-3.6, 2.6, 7.5]; // the candles on our side of the lens, from what one looks at
const NIGHT = [0.05, 0.085, 0.15];
const DAWN = [0.42, 0.48, 0.55];
const MORNING = [3.5, 6]; // from which stop to which it gets light
const TIERS = [Name, Talks, Comb, Pile, Studio, Apps, End];
const SEEN = [0.22, 0.8]; // a place shows from this share of the way to it until this share of the way on
const HOME = [0.03, 0.8]; // on the way back up all of them do, for so long

export class World {
  constructor(canvas, { still, onSound }) {
    Object.assign(this, { time: 0, still, onSound, dark: 0, scale: 1 });
    this.canvas = canvas;
    const look = (this.look = new Look(canvas, { still }));
    // The studio and its text remain at native resolution. Choose the
    // buffer budget before creating the table or warming the shaders.
    const gl = look.r.getContext();
    const card = gl.getExtension('WEBGL_debug_renderer_info');
    const soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
    this.basic = soft && pinned === null && !query.has('still') && !query.has('fine');
    if (this.basic) {
      look.samples = 0;
      if (still) look.pixels = 470000;
      else look.scale = 0.52;
    } else if (look.compact) look.samples = 2;
    this.cam = new T.PerspectiveCamera(18, 1, 4, 140);
    this.build();
  }
  // all that depends on whether it is wide or tall
  build() {
    this.w = this.canvas.clientWidth || innerWidth;
    this.h = this.port = this.canvas.clientHeight || innerHeight;
    this.aspect = this.w / this.h;
    this.tall = this.aspect < TALL;
    this.low = !this.tall && (this.w < 950 || this.h < 560);
    document.documentElement.classList.toggle('short-table', this.low);
    this.ready = false;
    this.events = new AbortController();
    this.scene = new T.Scene();
    this.foundry = new Foundry();
    this.flames = new Flames();
    this.mirror = new Mirror(this.basic || this.look.low ? 0.25 : 0.34);
    this.room = new Room();
    this.steps = new Steps(this);
    this.places = TIERS.map((Kind) => new Kind(this)).filter((p) => p.el);
    for (const p of this.places) p.plan();
    this.steps.lay(this.places);
    for (const p of this.places) p.build();
    this.rivers = [];
    for (let i = 1; i < this.places.length; i++) {
      const above = this.places[i - 1],
        below = this.places[i];
      if (below.rise <= 0) continue;
      // Lay out the streams once. The camera follows the very same
      // bead of wax instead of laying out each stream on every frame.
      const streams = above.streams(below);
      above.streamX = streams[0].x;
      this.rivers.push(new River(this, above, below, streams));
    }
    this.line = new Timeline(this.places);
    this.here ??= this.line.at(0);
    this.eye = new Eye(this);
    this.pins = new Pins(this);
    this.breath = new Breath(this);
    this.scene.add(
      this.room.wall,
      this.steps.group,
      this.flames.group,
      this.breath.group,
      ...this.places.map((p) => p.group),
    );
    this.size();
  }
  async warm() {
    const { scene } = this;
    await this.look.warm(scene, this.cam);
    if (this.scene === scene) this.ready = true;
  }
  size() {
    const dpr = Math.min(devicePixelRatio || 1, DPR) * this.scale;
    this.look.size(this.w, this.h, dpr);
    this.mirror.size(this.look.W, this.look.H);
    this.cam.aspect = this.aspect;
    this.cam.updateProjectionMatrix();
  }
  place(name) {
    return this.places.find((p) => p.name === name);
  }
  // left -1, right 1, for the ears
  side(x) {
    return clamp((x - this.eye.at.x) / (this.eye.high * this.aspect * 0.5), -1, 1) * 0.7;
  }
  sound(name, pan = 0, more = {}) {
    this.onSound?.(name, { pan, ...more });
  }
  /* how far one has come to a place, read it, and left it again, and how far one is on the way back at the end */
  part(k) {
    const { i, f, t } = this.here;
    const last = this.places.length - 1;
    const home = i === last ? 1 : i === last - 1 ? t : 0;
    const come = k <= i ? 1 : k === i + 1 ? t : 0;
    const go = k < i ? 1 : k === i ? t : 0;
    const back = home > HOME[0] && home < HOME[1];
    // at the end one is at the first of them again
    const seen = (come > SEEN[0] && go < SEEN[1]) || back || (!k && home > HOME[0]);
    return { come, read: k < i ? 1 : k === i ? f : 0, go, home, seen };
  }
  step(dt) {
    this.foundry.dirty = false;
    this.time += dt;
    const { time } = this;
    light.uTime.value = this.still ? 3 : time;
    this.breath.step(dt);
    this.places.forEach((p, k) => {
      const part = this.part(k);
      p.group.visible = part.seen;
      p.step(part, dt, time);
    });
    this.rivers.forEach((r, k) => {
      const { i, t } = this.here;
      r.step(i > k ? 1 : i === k ? t : 0, this.part(k).seen || this.part(k + 1).seen, time);
    });
    this.eye.step(this.here, dt);
    this.foundry.step();
  }
  // the flames that matter most from here give the light. It gets day while one reads
  shine() {
    const { at } = this.eye;
    const list = this.flames.list.filter((f) => f.light > 0.004 && f.size > 0.02);
    for (const f of list) f.far = Math.hypot(f.x - at.x, f.y - at.y, (f.z - at.z) * 0.5);
    list.sort((a, b) => a.far - b.far);
    const reach = this.eye.high * 1.1;
    light.uFl.value.forEach((v, i) => {
      const f = list[i];
      if (f && i < FLAMES && f.far < reach * 1.5)
        v.set(
          f.x + f.lean * 0.12,
          f.y + 0.17 * f.size,
          f.z,
          f.light * (1 - smooth(reach, reach * 1.5, f.far)),
        );
      else v.set(0, -99, 0, 0);
    });
    const { i, t, u } = this.here;
    const next = this.places[i + 1] ?? this.places[i];
    const s = smooth(0.55, 0.95, t);
    const [x, y, z] = KEY;
    light.uKey.value.set(
      at.x + x,
      at.y + y,
      at.z + z,
      mix(this.places[i].key, next.key, s) * (1 - this.dark * 0.94),
    );
    this.day = smooth(...MORNING, u);
    light.uDay.value.set(...NIGHT.map((v, k) => mix(v, DAWN[k], this.day) * (1 - 0.6 * this.dark)));
    this.room.own.uMorning.value = this.day;
    // on the first table the window's light lies across the name
    const { o } = this.places.at(-1);
    light.uPanes.value.set(o.x - 0.6, o.z + 1.5, o.y, this.part(0).home);
  }
  draw() {
    this.shine();
    this.flames.draw();
    const { look, scene, cam } = this;
    look.time = this.time;
    const { i, t } = this.here;
    const near = this.places[t > 0.5 ? Math.min(i + 1, this.places.length - 1) : i];
    this.mirror.draw(look.r, scene, cam, near.o.y, this.steps.solid, light.uUnder);
    look.render(scene, cam);
    this.pins.draw(this.here);
  }
  close() {
    this.events.abort();
    for (const p of this.places) p.off?.();
    this.foundry.close();
    this.mirror.target.dispose();
    const parts = new Set();
    this.scene.traverse((o) => {
      if (o.geometry) parts.add(o.geometry);
      if (Array.isArray(o.material)) {
        for (const mat of o.material) parts.add(mat);
      } else if (o.material) parts.add(o.material);
    });
    for (const part of parts) part.dispose();
  }
}
