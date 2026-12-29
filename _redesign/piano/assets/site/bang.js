/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fuse on the printed bomb, and what happens when it reaches the end: a hole in the paper, broken strings, a tune in the wrong key.
import { clamp, mix } from './kit/shape.js';
import { $ } from './page.js';
import { emblem } from './figures.js';
import { speller } from './words.js';
import { apps } from './apps.js';
import { OFF } from './roll.js';

const FUSE = 3.2,
  SLIP = 3, // tracks the paper jumps sideways, and seconds until it has crept back
  LOST = 12,
  MEND = 7.5; // seconds until somebody pastes a new label over the hole
// the end of the fuse and the place where it goes into the bomb, on a label 1 by 1
const TIP = [0.81, 0.19],
  NECK = [0.6, 0.31];

export class Bang {
  constructor(w) {
    this.w = w;
    this.label = $('.label');
    this.record = $('.record');
    this.fuse = 0; // seconds left
    this.t = 99; // seconds since
    this.flash = this.hurt = this.cut = this.slip = this.burn = this.heat = 0;
    this.itself = 5; // the first time, it goes off by itself after a while
    this.label?.addEventListener('click', () => this.light(), { signal: w.signal });
  }
  measure() {
    if (!this.label) return;
    const b = this.w.roll.at(this.label);
    this.box = { x: b.x, y: b.y, size: b.w };
  }
  // a spot on the label, in the window
  spot([x, y]) {
    const { p, pos } = this.w,
      { box } = this;
    return [p.PL + box.x + x * box.size + this.slip * p.pit, box.y + y * box.size - OFF - pos + p.yr];
  }
  get tune() {
    return !!apps.app && apps.app !== speller;
  }
  change(app, d) {
    const { w, label, record } = this;
    if (!label || !record) return;
    // Mend a burned sheet now so the new tune can begin on a clean bar.
    this.fuse = this.flash = this.hurt = this.cut = this.slip = this.burn = this.heat = 0;
    this.t = 99;
    label.dataset.state = 'whole';
    w.fresh.paper = w.fresh.act = true;
    if (w.run.letters) {
      w.run.letters = w.run.on = false;
      w.duo.back();
    }
    if (!this.tune) return;
    const c = record.getContext('2d');
    c.save();
    c.clearRect(0, 0, 240, 240);
    c.translate(120, 238);
    emblem(c, app, 236);
    c.restore();
    if (!w.calm) {
      record.getAnimations().forEach((a) => a.cancel());
      record.animate(
        [
          { transform: 'rotate(' + d * -42 + 'deg) scale(.82)' },
          { transform: 'rotate(' + d * 4 + 'deg)' },
          { transform: 'none' },
        ],
        { duration: 355, easing: 'ease-out' },
      );
    }
  }
  light() {
    const { w } = this;
    if (this.tune) {
      w.tiles.play();
      w.duo.chorus();
      if (!w.calm && this.record) {
        this.record.getAnimations().forEach((a) => a.cancel());
        this.record.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(1turn)' }], {
          duration: 630,
          easing: 'cubic-bezier(.2,.65,.5,1)',
        });
      }
      return;
    }
    this.itself = 0;
    if (this.fuse > 0 || this.t < 5 || !this.box) return;
    if (w.calm) return this.#plain();
    this.fuse = FUSE;
    w.sound.play('fizz', { len: FUSE, gain: 0.8 });
  }
  // no movement wanted: the letters are simply there
  #plain() {
    const { tiles } = this.w;
    tiles.scatter();
    tiles.all_down();
    this.t = 0;
    this.w.duo.chorus();
    this.t = 99;
  }
  go() {
    const { w } = this;
    Object.assign(this, { fuse: 0, t: 0, flash: 1, hurt: 1, cut: 0.75, slip: SLIP, heat: 1, itself: 0 });
    this.label.dataset.state = 'gone';
    w.sound.play('bang');
    w.keys.shake();
    w.room.blast();
    w.duo.bang();
    w.tiles.scatter();
    w.duo.out = true;
    w.run.start({ letters: true, wait: 1.1 });
  }
  advance(dt) {
    const { w } = this;
    if (!this.box) return;
    if (this.itself > 0 && w.stage.near && w.way.view.z === 1 && w.pace < 0.6 && !this.tune) {
      this.itself -= dt;
      if (this.itself <= 0) this.light();
    }
    if (this.fuse > 0) {
      this.fuse -= dt;
      if (this.tune)
        this.fuse = 0; // another app is being shown: the match goes out
      else if (this.fuse <= 0) this.go();
    }
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt * 3.4);
    this.hurt = Math.max(0, this.hurt - dt * 1.6);
    this.heat = Math.max(0, this.heat - dt * 0.32);
    this.#hole();
    if (this.t > 9 && this.cut > 0) {
      this.cut = Math.max(0, this.cut - dt * 0.075);
      w.fresh.act = true;
    }
    // the paper is off its track, and works its way home
    if (this.slip > 0) {
      const left = clamp((LOST - this.t) / 1.6);
      this.slip = SLIP * left * left * (3 - 2 * left) + (left ? 0.18 * Math.sin(this.t * 1.7) * left : 0);
      w.fresh.paper = true;
      if (!left) this.slip = 0;
    }
  }
  #hole() {
    const { w, t, box } = this;
    if (t > MEND + 0.3) return;
    if (t > MEND) {
      if (this.label.dataset.state === 'gone') {
        this.label.dataset.state = 'mended';
        w.sound.play('patch');
      }
      if (t > MEND + 0.2) this.burn = 0;
    } else this.burn = box.size * 0.5 * (1 - Math.exp(-t * 9)) * (1 + 0.1 * clamp(t / 4));
    w.fresh.paper = true;
  }
  get numbers() {
    const { box, burn, heat } = this;
    return { uBurn: box ? [box.x + box.size / 2, box.y + box.size / 2, burn, heat * heat] : [0, 0, 0, 0] };
  }
  // for the last picture: the spark, the flash and the smoke
  get lights() {
    const { w } = this,
      { p, t: now } = w,
      off = { uFlash: 0, uHurt: 0, uBoom: 0, uBo: [0, 0, 1, 0], uSpark: [0, 0, 1, 0] };
    if (!this.box || w.calm) return off;
    const k = 1 - this.fuse / FUSE,
      at = this.spot(TIP.map((v, i) => mix(v, NECK[i], k)));
    return {
      uFlash: this.flash * this.flash * 1.4,
      uHurt: this.hurt * this.hurt,
      uBoom: this.t,
      uBo: [...this.spot([0.5, 0.5]), p.U * (p.phone ? 1.4 : 2), 0],
      uSpark:
        this.fuse > 0 ? [...at, p.U * (p.phone ? 0.2 : 0.26), 1 + 0.3 * Math.sin(now * 40)] : off.uSpark,
    };
  }
}
