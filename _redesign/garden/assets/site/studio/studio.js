/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's part of the garden: the stone, the picture in leaves of the app that is being shown, and the tiles of the word game.
import { apps } from '../apps.js';
import { speller, before, guest } from '../speller.js';
import { Fizz } from './fizz.js';
import { Leaves } from './leaves.js';
import { Letters } from './letters.js';
import { Stone } from './stone.js';

const QUIET = 1,
  STONE = 3;

export class Studio {
  constructor(w, S) {
    this.w = w;
    this.stone = new Stone(S);
    this.stone.bang = () => this.bang();
    this.leaves = new Leaves(w, w.spare || w.phone ? 260 : 420);
    this.letters = new Letters(w);
    w.scene.add(this.stone.group, this.leaves.mesh, this.letters.group);
    if (guest === 'fizz' && before) w.scene.add((this.fizz = new Fizz(w)).group);
    this.turned = 0; // how often another app was asked for, for Fetch
    this.went = 0; // and how often the stone went off
    const off = apps.onFrame(({ app }) => this.change(app));
    w.signal.addEventListener('abort', off, { once: true });
  }
  /* mark: the place for the stone and the leaves. row: the place for the letters */
  lay(mark, row, plan) {
    const { w, stone, leaves, letters, fizz } = this,
      { x, z, w: wide, d } = mark,
      size = (this.size = Math.max(0.01, Math.min(wide * 0.54, d))),
      k = Math.max(0.01, Math.min(wide * 0.155, d * 0.28));
    stone.put(x - wide / 2 + k * 1.3, z - d / 2 + k * (w.tall ? 1.8 : 2.4), k);
    leaves.put(x + wide / 2 - size * 0.56, z + (w.tall ? 0 : d * 0.06), size);
    this.first = !apps.app || (apps.app === speller && !!before);
    stone.show(apps.app, this.first);
    letters.away = +!this.first;
    leaves.show(apps.app);
    plan.shape(stone.x, stone.z, k * 0.95, k * 0.8, STONE);
    plan.block(stone.x, stone.z, k, k * 0.85);
    plan.shape(leaves.x, leaves.z, size * 0.58, size * 0.58, QUIET, size * 0.57);
    plan.block(leaves.x, leaves.z, size * 0.55, size * 0.55);
    if (letters.all.length) {
      letters.put(row, fizz ? 1.35 : 0);
      plan.block(letters.mid, letters.z, letters.long / 2, letters.size * 0.6, 6);
      if (w.still || w.pinned) letters.all_(true);
    }
    if (fizz) {
      fizz.put(
        letters.at(letters.all.length - 1) + letters.size * 1.4,
        letters.z + letters.size * 0.35,
        letters.size * 0.9,
      );
      if (w.still || w.pinned) fizz.want = +this.first;
    }
    this.z = z;
    this.half = d;
  }
  get near() {
    return this.z !== undefined && this.w.near(this.z, this.w.deep * 0.5 + this.half);
  }

  /* another app */
  change(app) {
    const { w, leaves, letters, fizz } = this,
      first = !app || (app === speller && !!before);
    this.first = first;
    this.ring = 0;
    this.stone.show(app, first);
    letters.away = +!first;
    if (fizz) fizz.want = +(first && !letters.hidden.length);
    if (!this.near) return leaves.show(app);
    this.turned++;
    if (w.still) {
      leaves.show(app);
      return w.redraw?.();
    }
    leaves.show(app, 1, 0.9);
    w.sound.play('gust', { pan: leaves.x / w.span });
  }
  // a knock on the stone
  knock() {
    const { w, stone } = this;
    if (!this.first) {
      stone.lean *= -1;
      if (w.still) stone.tile.rotation.y = stone.lean * 0.14;
      else {
        stone.knock();
        this.leaves.blow(stone.x, stone.z, 0.38);
      }
      this.turned++;
      w.sound.play('chime', { pan: stone.x / w.span, pitch: 1.2 });
      return w.redraw?.();
    }
    if (w.still) {
      this.went++;
      stone.body.rotation.y += 0.66;
      w.sound.play('knock', { pan: stone.x / w.span });
      return w.redraw?.();
    }
    if (!stone.knock()) return;
    w.sound.play('knock', { pan: stone.x / w.span });
  }
  bang() {
    const { w, stone, leaves, letters } = this,
      { x, z } = stone;
    this.went++;
    this.ring = stone.k;
    w.view.shake = 0.7;
    w.sound.play('bang', { pan: x / w.span });
    leaves.blow(x, z);
    for (const l of letters.all)
      if (l.found)
        letters.hop(
          l,
          0.9 + w.random() * 0.8,
          w.random() < 0.5 ? 1 : 2,
          0.1 + Math.abs(letters.at(l.i) - x) * 0.03,
        );
  }
  press(p) {
    if (!this.near) return false;
    const { stone, letters } = this,
      l = letters.under(p);
    if (l) letters.hop(l);
    else if (stone.is(p) || Math.hypot(p.x - this.leaves.x, p.z - this.leaves.z) < this.size * 0.5)
      this.knock();
    else return false;
    return true;
  }
  /* one moment */
  step(dt) {
    const { w, stone, leaves, letters, fizz, near } = this;
    stone.group.visible = leaves.mesh.visible = near;
    letters.group.visible = near && this.first;
    if (fizz) fizz.group.visible = near && this.first;
    if (!near) return;
    stone.step(dt, w.t);
    leaves.step(dt);
    if (this.first) {
      letters.step(dt);
      fizz?.step(dt);
    }
    if (this.ring > this.size * 1.3) this.ring = 0;
    if (!this.ring) return;
    this.ring += dt * this.size * 0.9;
    w.sand.mark(stone.x, stone.z, 0, this.ring, this.ring + 0.1, 2, 0.96, 0);
  }
}
