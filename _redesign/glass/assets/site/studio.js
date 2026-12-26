/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's picture at work: the bomb goes off and the glass comes down again as another picture, and one app gives way to the next.
import { apps } from './apps.js';
import { V } from './kit/geo.js';
import { TAU } from './kit/shape.js';
import { find } from './drawing/panes.js';
import { known, say, still } from './page.js';
import { w } from './world.js';
import { before, after, game } from './words.js';
import { Chips } from './window/chips.js';

const BURN = 0.9, // seconds along the fuse
  FALL = 1.35, // the glass falls,
  LAST = 1.3, // then sets off again, piece by piece
  FLIGHT = 0.75;

export class Studio {
  constructor(sheet) {
    this.sheet = sheet;
    this.chips = new Chips();
    this.first = sheet.car.panes.length; // numbers above this belong to pictures that came later
    this.phase = null;
    this.t = 0;
    w.scene.add(this.chips.mesh);
    if (apps.app)
      apps.on(({ app }) => {
        this.change(app);
        return still ? undefined : new Promise((done) => setTimeout(done, 350));
      });
  }
  #now(phase) {
    this.phase = phase;
    this.t = 0;
  }
  // the picture is drawn again, and its panes are looked for again
  #redraw() {
    const { car } = this.sheet,
      o = w.pl.scene;
    for (const p of car.panes) if (p?.g === 'studio') p.gone = true;
    if (car.panes.length > 3600) car.panes.length = this.first;
    car.draw(o);
    const { made, rect } = find(car, o);
    this.sheet.read(rect);
    for (const p of made) this.sheet.ink(p);
    return made;
  }
  #land = (p, i) => {
    p.in = 1;
    this.sheet.ink(p);
    if (i % 3 === 0) w.sound.play('ping', { i: Math.round(p.y * 6), gain: 0.3, gap: 0.03 });
  };
  // the panes that are new take off from wherever the old ones are
  #settle(panes, from, last) {
    for (const p of panes) {
      p.in = 0;
      this.sheet.ink(p);
    }
    panes.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
    this.arriving = panes;
    this.chips.gather(panes, last, FLIGHT, this.#land);
    this.#now('settle');
  }

  /* the bang */
  light() {
    if (this.phase) return;
    known();
    this.#now('reach');
    say('The fuse is lit.');
    w.crew.light(() => {
      this.#now('burn');
      w.sound.play('fuse');
    });
    if (still) this.#skip();
  }
  // nothing moves for whoever asked for that: the glass is simply different
  #skip() {
    this.#next();
    this.#redraw();
    this.#done();
    w.crew.goHome();
  }
  #next() {
    const { show } = this.sheet.car;
    show.face++;
    show.late = !show.late;
  }
  #burn() {
    const { fuse } = w.car.stage,
      at = Math.min(fuse.length - 1, Math.floor((1 - this.t / BURN) * fuse.length)),
      [x, y] = fuse[Math.max(0, at)];
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * TAU;
      w.sparks.add(
        x,
        y + w.pl.sill,
        0.14,
        Math.cos(a) * 0.8,
        Math.sin(a) * 0.8 + 0.4,
        0.5,
        0.4,
        0.009,
        6,
        3.4,
        1,
      );
    }
    if (this.t > BURN) this.#bang();
  }
  #bang() {
    const { bomb } = w.car.stage,
      panes = this.sheet.car.panes.filter((p) => p && !p.gone && p.g === 'studio');
    this.#now('fall');
    w.sound.play('bang');
    w.crew.blown(bomb);
    this.chips.scatter(panes, (p) => {
      const a = Math.atan2(p.y - bomb.y, p.x - bomb.x),
        v = 1.2 + Math.random() * 2.4;
      return V(Math.cos(a) * v, Math.sin(a) * v + 1.4, 1.4 + Math.random() * 3.4);
    });
    for (const p of panes) {
      p.in = 0;
      this.sheet.ink(p);
    }
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * TAU,
        v = 1 + Math.random() * 4;
      w.sparks.add(
        bomb.x,
        bomb.y + w.pl.sill,
        0.2,
        Math.cos(a) * v,
        Math.sin(a) * v,
        1 + Math.random() * 4,
        0.6 + Math.random() * 0.8,
        0.012,
        5,
        2.4 + Math.random() * 2,
        0.8,
      );
    }
  }
  #done() {
    const { late } = this.sheet.car.show;
    this.chips.clear();
    this.phase = null;
    for (const p of this.arriving ?? []) if (!p.in) this.#land(p, 1);
    this.arriving = null;
    if (!this.banged && !still) return;
    this.banged = false;
    if (apps.app !== game || after === before) say('The bang put the glass together another way.');
    else
      say(
        late ? `The bang turned ${before} into ${after}.` : `The bang turned ${after} back into ${before}.`,
      );
  }

  /* another app: its dish and the strip along the foot come out, and the next one's go in */
  change(app) {
    const { car } = this.sheet;
    Object.assign(car.show, { app, at: apps.at });
    if (this.phase === 'fall' || this.phase === 'reach' || this.phase === 'burn') return; // it will be in the next picture
    const { stage } = car,
      theirs = (p) =>
        Math.hypot(p.x - stage.app.x, p.y - stage.app.y) < stage.app.r + 0.01 ||
        p.y < stage.foot[1] + stage.foot[3],
      old = car.panes.filter((p) => p && !p.gone && p.g === 'studio' && theirs(p));
    w.crew.shows();
    if (still) {
      this.#redraw();
      return;
    }
    this.chips.clear();
    this.chips.scatter(old, () => V(0, 0, 0));
    this.#settle(this.#redraw().filter(theirs), stage.app, 0.7);
    w.sound.play('turn');
  }

  tick(dt) {
    if (!this.phase) return;
    this.t += dt;
    if (this.phase === 'burn') this.#burn();
    else if (this.phase === 'fall' && this.t > FALL) {
      this.#next();
      this.banged = true;
      this.#settle(this.#redraw(), w.car.stage.bomb, LAST);
    } else if (this.phase === 'settle' && this.t > LAST + FLIGHT + 0.2) this.#done();
    this.chips.tick(dt);
  }
}
