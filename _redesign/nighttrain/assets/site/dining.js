/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fifth stop: the dining car, after dinner. Botch comes through with the trolley, Fetch has the ticket, and the studio's apps are drawn in the steam on the windows.
import * as T from './kit/three.min.js';
import { at, ball, box, can, join, pipe, ring, sheet, turn, V } from './kit/geo.js';
import { clamp, smooth } from './kit/shape.js';
import { porter, steward, towards } from './crew.js';
import { Misted } from './misted.js';
import { Place } from './place.js';
import { Trolley } from './trolley.js';
import { apps } from './apps.js';
import { car, shade, WIDE, HIGH, SILL, BAY } from './car.js';

const AISLE = 1.5; // how far from the windows the trolley runs
const LAMPS = [
  [-1.36, 1.1, 0.5],
  [1.36, 1.1, 0.5],
]; // the bulbs on the tables

export class Dining extends Place {
  constructor(stage) {
    super(stage);
    this.pace = 0.9;
    this.cam.far = 30;
    car(this);
    this.tables();
    this.windows();
    this.front();
    this.lamps();
    this.trolley = new Trolley(this.stuff, { small: this.small, lamps: [...LAMPS, [0, 2.35, 2.2]] });
    this.trolley.serve(apps.app, true);
    this.trolley.onbang = () => this.bang();
    this.bot = steward();
    this.dog = porter();
    this.party = new T.Group();
    this.party.add(this.trolley.group, this.bot.group, this.dog.group);
    this.scene.add(this.party);
    this.swing = 0;
    this.fog = 1;
    this.lens = {
      ...this.lens,
      exposure: 1.32,
      focus: 3.0,
      blur: 0.36,
      ao: [0.2, 1.2, 9],
      vignette: 0.75,
      glow: 1.35,
    };
    this.mirror([0, 1.1, 1.7], 1.1);
  }

  /* wide: the party stands left of the words. tall: above them, so we look down at the carpet */
  frame(tall) {
    const x = -1.52 + 1.34 * (innerWidth / innerHeight);
    this.view = tall
      ? {
          at: [-0.13, 1.45, 6.3],
          to: [-0.13, -0.6, 1.5],
          fov: 53,
          drift: [0.1, 0, 0],
          turn: [0.1, 0, 0],
          lean: 0.05,
        }
      : {
          at: [x, 1.36, 6.1],
          to: [x, 1.2, 1.5],
          fov: 32.5,
          drift: [0.16, 0, 0],
          turn: [0.16, 0, 0],
          lean: 0.09,
        };
    this.lens.focus = tall ? 5 : 4.55;
    const { trolley, bot, dog } = this;
    trolley.group.position.set(tall ? -0.06 : -0.16, 0, AISLE);
    bot.group.scale.setScalar(tall ? 0.56 : 0.62);
    dog.group.scale.setScalar(tall ? 0.44 : 0.5);
    bot.group.position.set(tall ? -0.86 : -1.08, 0, AISLE - 0.02);
    bot.group.rotation.y = 1.0;
    dog.group.position.set(tall ? 0.72 : 0.72, 0, AISLE + 0.12);
    dog.group.rotation.y = -0.28;
    // the drawing stays clear of the menu
    const pane = this.panes[1];
    const scale = tall ? 0.56 : 0.78;
    const changed = pane.mark !== scale;
    pane.mark = scale;
    pane.at = [0.5, tall ? 0.435 : 0.585];
    // A selector tap and a scroll into the next car can share a frame.
    // On return the tray and the damp glass both carry that last choice.
    if (pane.app !== apps.app) {
      pane.draw(apps.app, { now: true });
      trolley.serve(apps.app, true);
      this.wait = 0;
    } else if (changed && pane.total) pane.paint(pane.done);
  }

  /* two tables with white cloths, laid for tomorrow, and high seats round them */
  tables() {
    const { linen, cloth, brass, china, wood } = this.stuff;
    const white = linen.clone();
    white.onBeforeCompile = linen.onBeforeCompile;
    white.customProgramCacheKey = linen.customProgramCacheKey;
    white.color.setRGB(1.25, 1.27, 1.28);
    white.side = T.DoubleSide;
    this.lampsOn = [];
    for (const [k, x] of LAMPS.map((l) => l[0]).entries()) {
      const top = 0.76;
      const [a, b] = [0.44, 0.42];
      // the cloth: flat on the table, then down over the edge in folds
      const g = sheet(120, 26, (u, v) => {
        const t = u * Math.PI * 2;
        const p = 7;
        const n = (Math.abs(Math.cos(t)) ** p + Math.abs(Math.sin(t)) ** p) ** (-1 / p);
        const [ex, ez] = [Math.cos(t) * n * a, Math.sin(t) * n * b];
        if (v < 0.4) return [ex * (v / 0.4), top, ez * (v / 0.4)];
        const d = (v - 0.4) / 0.6;
        const f = 1 + 0.045 * d * (1 + Math.sin(t * 15 + k)) + 0.05 * d;
        return [ex * f, top - d * 0.34 - 0.012 * d * Math.sin(t * 15 + k), ez * f];
      });
      const c = this.add(g, white, x, 0, 0.5);
      // sheets wound from above need their other side out
      c.geometry.index.array.reverse();
      c.geometry.computeVertexNormals();
      this.add(can(0.03, 0.03, top, 12), brass, x, top / 2, 0.5);
      const lamp = new T.Group();
      this.add(
        join([at(can(0.045, 0.055, 0.016, 30), 0, 0.008, 0), at(can(0.0065, 0.0065, 0.32, 10), 0, 0.17, 0)]),
        brass,
        0,
        0,
        0,
        lamp,
      );
      shade(this, 0, LAMPS[k][1] - top, 0, 1, lamp);
      lamp.position.set(x, top, 0.5);
      this.scene.add(lamp);
      this.lampsOn.push(lamp);
      const set = [];
      const steel = [];
      for (const s of [-1, 1]) {
        set.push(
          at(
            turn(
              [
                [0, 0],
                [0.07, 0],
                [0.118, 0.014],
                [0.118, 0.018],
                [0.068, 0.006],
                [0, 0.006],
              ],
              40,
            ),
            x + s * 0.25,
            top + 0.002,
            0.56,
          ),
        );
        steel.push(
          at(box(0.012, 0.003, 0.18, 0.001), x + s * 0.25 - 0.15, top + 0.004, 0.56),
          at(box(0.014, 0.003, 0.19, 0.001), x + s * 0.25 + 0.15, top + 0.004, 0.56),
        );
      }
      this.add(join(set), china);
      this.add(
        join(steel),
        new T.MeshStandardMaterial({ color: new T.Color(0.7, 0.68, 0.64), roughness: 0.2, metalness: 1 }),
      );
      // a rose in a small bottle
      this.add(
        join([
          at(
            turn(
              [
                [0, 0],
                [0.018, 0],
                [0.024, 0.03],
                [0.01, 0.075],
                [0.013, 0.09],
              ],
              20,
            ),
            x + 0.16,
            top,
            0.32,
          ),
        ]),
        china,
      );
      this.add(
        join([
          at(ball(0.022, 14, 10), x + 0.17, top + 0.17, 0.32, 0, 0, 0, [1, 0.85, 1]),
          at(ring(0.014, 0.009, 14, 8), x + 0.17, top + 0.18, 0.32, 1.4),
          at(ring(0.02, 0.008, 14, 8), x + 0.17, top + 0.165, 0.32, 1.7),
        ]),
        new T.MeshStandardMaterial({ color: new T.Color(0.42, 0.018, 0.022), roughness: 0.7 }),
      );
      this.add(
        pipe(
          [V(x + 0.16, top + 0.05, 0.32), V(x + 0.163, top + 0.11, 0.32), V(x + 0.17, top + 0.16, 0.32)],
          0.0022,
          6,
          8,
        ),
        new T.MeshStandardMaterial({ color: new T.Color(0.02, 0.07, 0.02), roughness: 0.7 }),
      );
      for (const s of [-1, 1]) {
        const sx = x + s * 0.78;
        const back = [];
        back.push(at(box(0.15, 0.92, 0.94, 0.065, 5), sx + s * 0.1, 0.82, 0.52, 0, 0, -s * 0.08));
        back.push(at(box(0.46, 0.17, 0.9, 0.07, 4), sx - s * 0.12, 0.42, 0.52));
        this.add(join(back), cloth);
        this.add(
          join([
            at(box(0.13, 0.13, 0.06, 0.03, 3), sx + s * 0.13, 1.26, 0.95),
            at(box(0.42, 0.05, 0.05, 0.02, 3), sx - s * 0.1, 0.63, 0.96),
            at(box(0.5, 0.3, 0.8, 0.02), sx - s * 0.08, 0.18, 0.5),
          ]),
          wood,
        );
        this.add(box(0.17, 0.26, 0.5, 0.03, 3), white, sx + s * 0.125, 1.17, 0.5).rotation.z = -s * 0.08;
      }
    }
  }

  windows() {
    const lamps = LAMPS.map(([x, y, z]) => [x, y, z]);
    this.panes = [-1, 0, 1].map((i) => {
      const p = new Misted({ wide: WIDE + 0.02, high: HIGH + 0.02, lamps, mark: 0.7, at: [0.5, 0.52] });
      p.mesh.position.set(i * BAY, SILL + HIGH / 2, -0.012);
      p.u.uSeed.value = i + 2;
      this.scene.add(p.mesh);
      return p;
    });
    if (apps.app) this.panes[1].draw(apps.app, { now: true });
  }

  /* on our side of the aisle: a curtain, close and out of focus */
  front() {
    const { drape } = this.stuff;
    this.near = new T.Group();
    this.add(
      sheet(60, 10, (u, w) => [
        2.6 + (u - 0.5) * 0.5,
        2.5 - (1 - w) * 2.4,
        2.9 + 0.035 * Math.sin(u * 46 + 2 * Math.sin(w * 3)),
      ]),
      drape,
      0,
      0,
      0,
      this.near,
    );
    this.scene.add(this.near);
  }

  lamps() {
    const warm = [1, 0.58, 0.26];
    this.bulbs = [
      this.light(warm, 0.62, LAMPS[0]),
      this.light(warm, 0.62, LAMPS[1]),
      // the ceiling lamp over the aisle
      this.light([1, 0.68, 0.4], 3.4, [0.5, 2.5, 2.75], { shadow: this.small ? 512 : 1024 }),
      this.light([1, 0.62, 0.32], 0.8, [-1.6, 1.7, 2.9]),
    ];
    // a row of opal globes over the aisle
    const { brass } = this.stuff;
    const globe = new T.MeshBasicMaterial({ color: new T.Color(2.6, 1.62, 0.8) });
    const xs = [-2.2, -0.9, 0.4, 1.7];
    const g = this.add(join(xs.map((x) => at(ball(0.085, 24, 16), x, 2.27, 1.0))), globe);
    g.castShadow = g.receiveShadow = false;
    this.add(
      join(
        xs.flatMap((x) => [
          at(can(0.008, 0.008, 0.26, 8), x, 2.46, 1.0),
          at(can(0.05, 0.035, 0.03, 20), x, 2.355, 1.0),
        ]),
      ),
      brass,
    );
    for (const x of [-1.55, 1.05]) this.bulbs.push(this.light([1, 0.64, 0.34], 0.55, [x, 2.2, 1.0]));
    this.level = this.bulbs.map((b) => b.intensity);
    this.fill([0.8, 0.62, 0.42], [0.3, 0.16, 0.1], 0.2);
  }

  /* ---- what happens ---- */
  lift() {
    if (!this.trolley.light()) return;
    this.stage.sound('lid');
    if (this.stage.calm()) {
      // no bang for somebody who asked for quiet: the late letters are simply there
      for (let i = 0; i < 160; i++) this.trolley.step(0.05, { sound: () => {}, calm: true });
      this.stage.redraw();
    }
  }
  bang() {
    this.panes.forEach((p) => (p.u.uFog.value = 2.4));
    if (apps.app) this.panes[1].draw(apps.app);
    this.wait = 1.6;
    this.swing = 1;
    this.stage.sound('letter', { wait: 1.1, i: 4 });
  }
  other({ app, d }) {
    const calm = this.stage.calm();
    this.panes[1].draw(app, { now: calm });
    this.wait = 0;
    this.trolley.serve(app, calm, d);
    this.stage.sound('squeak', { gap: 0.2 });
    if (calm) this.stage.redraw(1);
  }
  touch(x, y) {
    if (x < 0) return;
    const { ray } = this.ray(x, y);
    const t = (AISLE + 1.2 - ray.origin.z) / ray.direction.z;
    this.gaze = V().copy(ray.origin).addScaledVector(ray.direction, t);
    const hit = this.ray(x, y).intersectObjects(
      [this.trolley.away ? this.trolley.dish : this.trolley.cake, this.bot.group, this.dog.group],
      true,
    )[0]?.object;
    if (!hit) return;
    const of = (g) => {
      for (let o = hit; o; o = o.parent) if (o === g) return true;
      return false;
    };
    if (of(this.trolley.dish)) {
      if (!this.stage.calm()) this.trolley.roll(-1);
      this.stage.sound('rattle', { gain: 0.5 });
    } else if (of(this.trolley.cake)) this.lift();
    else if (of(this.bot.group)) (([this.glad, this.who] = [2.2, 'bot']), this.stage.sound('hello'));
    else (([this.glad, this.who] = [2.6, 'dog']), this.stage.sound('bark'));
  }

  act(dt, v) {
    const { bot, dog, trolley, stage } = this;
    const calm = stage.calm();
    this.glad = Math.max(0, (this.glad ?? 0) - dt);
    // they roll in as you arrive, and roll on when you leave
    const come = calm ? 0 : (1 - smooth(-0.42, -0.2, v)) * -2.4 + smooth(0.24, 0.44, v) * 2.4;
    const rock = calm ? 0 : 0.022 * Math.sin(this.time * 0.9) * smooth(0.2, 0.1, Math.abs(v));
    const x = come + rock;
    const rolled = x - (this.rolled ?? x);
    this.rolled = x;
    this.party.position.x = x;
    const rolling = Math.abs(rolled) > dt * 0.12;
    if (rolling) stage.sound('rattle', { gap: 0.32, gain: 0.6 });
    const { phase } = trolley;
    const happy = this.glad > 0;
    bot.pose(
      phase === 'lift'
        ? 'lift'
        : phase === 'fuse'
          ? 'duck'
          : phase === 'bang'
            ? 'cheer'
            : happy && this.who === 'bot'
              ? 'wave'
              : rolling
                ? 'roll'
                : 'push',
    );
    dog.pose(
      phase === 'fuse'
        ? 'bow'
        : phase === 'bang' || (happy && this.who === 'dog')
          ? 'bow'
          : rolling
            ? 'trot'
            : 'proud',
    );
    const gaze = this.gaze && stage.hand.over ? this.gaze : null;
    if (gaze) towards(bot, gaze);
    else bot.look(-0.35, 0.02);
    if (gaze) towards(dog, gaze);
    else dog.look(0.1, 0.1);
    if (!calm || !this.set) {
      bot.tick(dt);
      dog.tick(dt);
      this.set = this.time > 1.5;
    }
    // the ticket flaps when he is pleased
    if (dog.ticket)
      dog.ticket.rotation.z =
        -0.12 + (happy || rolling ? 0.14 * Math.sin(this.time * 13) : 0.02 * Math.sin(this.time * 1.7));
    trolley.step(dt, { rolled, calm, sound: (n, o) => stage.sound(n, o) });
  }

  live(dt, v, dark) {
    const { stage } = this;
    const calm = stage.calm();
    this.act(dt, v);
    this.wait = Math.max(0, (this.wait ?? 0) - dt);
    this.panes.forEach((p, i) => {
      const drew = p.step(this.wait && i === 1 ? 0 : dt, {
        moved: calm ? 0 : stage.speed * dt * 0.35,
        dark,
        fast: stage.speed,
      });
      if (drew && Math.random() < dt * 5)
        stage.sound('squeak', { gap: 0.16, gain: 0.5, pitch: 0.9 + Math.random() * 0.3 });
    });
    // the lamps on the tables shake with the rails, and swing after a bang
    this.swing *= Math.exp(-dt * 0.9);
    const t = this.time;
    this.lampsOn.forEach(
      (l, i) =>
        (l.rotation.z = calm
          ? 0
          : 0.0035 * Math.sin(t * 9 + i) * clamp(stage.speed / 24, 0, 2) +
            0.16 * this.swing * Math.sin(t * 6 + i)),
    );
    const dip = 1 - 0.45 * smooth(0.6, 1, this.swing);
    this.bulbs.forEach((b, i) => (b.intensity = this.level[i] * dip));
  }
}
