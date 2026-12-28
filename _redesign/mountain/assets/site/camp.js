/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the two of them sit down to rest: a bomb with its fuse alight, a kettle hung over the spark, and a line of letters behind.
// The bang throws every dye they have into the air. Lengths are in robots.
import { apps } from './apps.js';
import { draw as mark } from './marks.js';
import { font, loaded } from './faces.js';
import { clamp, mix, smooth } from './gl.js';
import { bomb, COLOUR, dog, kettle, line, mug, patch, penguin, robot, round, spark, thread } from './sewn.js';
import { speller, after, before, guest, mixed, tiles } from './speller.js';

await loaded;
const WIDE = 3.2; // the line with the letters
export const ROOMY = 4.5; // and all of the picture: the dog needs somewhere to run to
export const TALL = 2.35;
const FIRE = 1.52;
const BURN = 1.7; // seconds the fuse takes
const DONE = 9; // and when everything is as it was
const HUNG = 1.62; // how high the letters hang
const PATCHES = ['#e9b545', '#df7f6a', '#e8912f', '#c9c4d6'];
const SIZE = 0.3;

export class Camp {
  constructor(still = false) {
    this.still = still;
    this.stoked = false;
    this.t = 0;
    this.boom = -1; // seconds since the fuse was lit
    this.times = 0; // how often it has gone off
    this.order = tiles.map((t) => t.i);
    this.was = [...this.order];
    this.out = 1; // the letters rest while another app is shown
    this.hello = this.bark = this.steam = -9; // when they last answered
    this.turned = {}; // letters somebody has touched
    this.look = [0.3, 0];
  }
  get lit() {
    return this.boom >= 0;
  }
  get there() {
    return this.times > 0 || this.boom > BURN;
  }
  choose() {
    this.banner = apps.app === speller ? null : apps.app;
    this.out = this.banner || !apps.app ? 0 : 1;
    this.boom = -1;
    this.stoked = false;
    this.steam = this.still ? -9 : this.t;
    this.hello = this.t;
    this.times = 0;
    this.order = tiles.map((t) => t.i);
    this.turned = {};
    const action = document.querySelector('[data-do="bang"]');
    const hint = document.querySelector('[data-flame]');
    if (action) action.textContent = this.out ? 'Light the fuse' : 'Stoke the fire';
    if (hint) hint.textContent = this.out ? 'The kettle is on a bomb.' : 'The kettle is singing.';
  }
  light(play) {
    if (!this.out) {
      this.stoked = !this.stoked;
      this.steam = this.hello = this.still && !this.stoked ? -9 : this.t;
      play('kettle');
      return true;
    }
    if (this.still) {
      this.times++;
      this.was = this.shownOrder();
      this.order = this.times === 1 ? tiles.map((t) => t.i) : mixed(this.times - 1);
      play('bang');
      return true;
    }
    if (this.lit) return false;
    this.boom = 0;
    this.noise = play;
    play('fuse');
    return true;
  }
  tick(dt, look) {
    this.t += dt;
    this.look = look;
    if (this.boom < 0) return null;
    const b = this.boom;
    this.boom += dt;
    const past = (at) => b < at && this.boom >= at;
    let said = null;
    if (past(BURN)) {
      this.times++;
      this.was = this.shownOrder();
      this.order = this.times === 1 ? tiles.map((t) => t.i) : mixed(this.times - 1);
      said = 'bang';
    }
    if (past(BURN + 0.5)) this.noise('hello', { pitch: 1.25, mood: 'glad' });
    if (past(BURN + 2.15)) this.noise('bark', { pitch: 1.1 });
    if (past(BURN + 3.4)) this.noise('clink');
    if (past(BURN + 5.9)) this.noise('bark', { gain: 0.7 });
    if (this.boom > DONE) this.boom = -1;
    return said;
  }
  shownOrder() {
    return this.order;
  }
  // what is at this place: used for touching
  at(x, y) {
    if (tiles.length && this.out > 0.6 && Math.abs(y - HUNG + 0.2) < 0.25) {
      const slot = this.slots().findIndex((s) => Math.abs(s - x) < SIZE * 0.55);
      if (slot >= 0) return { what: 'letter', i: slot };
    }
    if (Math.hypot(x - 0.66, y - 0.5) < 0.5) return { what: 'robot' };
    if (Math.hypot(x - 2.42, y - 0.35) < 0.45) return { what: 'dog' };
    if (Math.hypot(x - FIRE, y - 0.68) < 0.24) return { what: 'kettle' };
    if (Math.hypot(x - FIRE, y - 0.25) < 0.3) return { what: 'bomb' };
    return null;
  }
  touch(hit, play) {
    if (hit.what === 'letter') {
      this.turned[hit.i] = this.t;
      play('letter', { i: hit.i });
    } else if (hit.what === 'robot') {
      this.hello = this.t;
      play('hello');
    } else if (hit.what === 'dog') {
      this.bark = this.t;
      play('bark');
    } else if (hit.what === 'kettle') {
      if (!this.out) return this.light(play);
      this.steam = this.t;
      play('kettle');
    } else this.light(play);
  }
  slots() {
    const shown = this.there ? after.length : before.length;
    const step = Math.min(0.37, 2.7 / Math.max(1, shown));
    return Array.from({ length: shown }, (_, i) => WIDE / 2 + (i - (shown - 1) / 2) * step);
  }
  draw(ctx, w) {
    const { t } = this;
    const b = this.boom < 0 ? -1 : this.boom - BURN; // seconds since the bang
    const burning = this.boom >= 0 && b < 0;
    this.letters(ctx, w, b);

    /* sticks, kettle, bomb */
    const jump = b >= 0 && b < 1.4 ? Math.abs(Math.sin(b * 6)) * 0.12 * Math.exp(-b * 2.4) : 0;
    const top = [FIRE, 1.04 + jump];
    for (const foot of [
      [FIRE - 0.38, 0],
      [FIRE + 0.4, 0.0],
      [FIRE + 0.09, 0.05],
    ])
      thread(
        ctx,
        line([foot[0], foot[1] + jump], [top[0] + (top[0] - foot[0]) * 0.1, top[1] + 0.09]),
        w * 1.7,
        '#8a5a2a',
      );
    const rolling = b > 4.7 && b < 6.4 ? 1 - smooth(4.7, 6.3, b) : 0;
    const gone = b >= 0 && b < 4.7;
    if (!this.out) this.fire(ctx, w);
    else if (!gone) {
      const x = FIRE + rolling * 1.75;
      bomb(ctx, x, 0.2, 0.185, w, -rolling * 9);
      if (!rolling) {
        const flare = burning ? 1 + this.boom * 0.55 : 1;
        spark(ctx, x, 0.46, 0.062 * flare * (0.94 + 0.12 * Math.sin(t * 17)), t);
      }
    }
    let k = { x: FIRE, y: 0.71 + Math.sin(t * 2.2) * 0.004, turn: Math.sin(t * 1.3) * 0.03, held: false };
    if (burning) k.turn += Math.sin(t * 40) * 0.05 * this.boom;
    if (b >= 0 && b < 2.2) {
      const p = b / 2.2;
      k = {
        x: mix(FIRE, 2.18, p),
        y: mix(0.71, 0.66, p) + 4 * 1.2 * p * (1 - p),
        turn: -p * Math.PI * 4,
        held: true,
      };
    } else if (b >= 2.2 && b < 3.4) k = null; // the dog has it
    if (k) {
      if (!k.held) thread(ctx, line([FIRE, 1.05 + jump], [k.x, k.y + 0.17]), w * 0.8, '#6d6a72');
      if (!k.held || b < 2.2) kettle(ctx, k.x, k.y, w, k.turn);
      const hot = Math.max(burning ? 1 : 0.35, 1 - (t - this.steam) * 0.5);
      if (!k.held) this.vapour(ctx, k.x + 0.25, k.y + 0.13, hot);
    }

    /* the robot, with its mug */
    const waving = t - this.hello < 1.9;
    const glad = waving || (b > 0.6 && b < 5);
    const cycle = t % 9;
    const sip = !burning && b < 0 && !waving ? smooth(5.6, 6.2, cycle) * (1 - smooth(7.6, 8.2, cycle)) : 0;
    const shut = t % 3.7 < 0.12 || t % 11.3 < 0.12;
    const cheer = b > 0.4 && b < 3 ? smooth(0.4, 0.7, b) * (1 - smooth(2.4, 3, b)) : 0;
    ctx.save();
    ctx.translate(0.66, 0.06 + cheer * Math.abs(Math.sin(b * 7)) * 0.09);
    robot(ctx, {
      sit: 1,
      w,
      lids: shut ? 0.1 : sip > 0.6 ? 0.35 : 1,
      mood: burning ? 'wide' : glad ? 'happy' : '',
      look: burning ? [1, -0.6] : this.look,
      tilt: waving ? Math.sin((t - this.hello) * 7) * 0.05 : cheer ? Math.sin(b * 9) * 0.07 : sip * 0.05,
      talk: waving && (t * 9) % 1 > 0.4 ? 1 : 0,
      arms: [
        waving ? 2.45 + Math.sin((t - this.hello) * 13) * 0.35 : mix(burning ? 2.2 : 0.5, 2.7, cheer),
        burning ? 2.1 : mix(mix(1.05, 2.05, sip), 2.7, cheer),
      ],
      hold: (c, { right, w: v }) =>
        !burning && !cheer && mug(c, right[0] - sip * 0.02, right[1] + 0.06, v, 0.95),
    });
    ctx.restore();

    this.fetches(ctx, w, b, burning);
  }
  // the dog: it sits, it jumps, it catches the kettle, and it brings another bomb
  fetches(ctx, w, b, burning) {
    const { t } = this;
    const home = 2.42;
    let [x, y, way, sit, run] = [home, 0.05, -1, true, 0];
    if (b >= 0) {
      if (b < 1.5) y += Math.abs(Math.sin(b * 6)) * 0.2 * Math.exp(-b * 1.2);
      else if (b < 2.7) {
        x = mix(home, home + 0.08, smooth(1.5, 2.1, b));
        y += Math.sin(clamp((b - 1.75) / 0.8) * Math.PI) * 0.26;
        sit = false;
      } else if (b < 3.4) [x, sit, run] = [mix(home, FIRE + 0.62, smooth(2.7, 3.3, b)), false, 1];
      else if (b < 4.6) [x, way, sit, run] = [mix(FIRE + 0.62, 3.75, smooth(3.45, 4.5, b)), 1, false, 1];
      else if (b < 6.4) [x, sit, run] = [mix(3.75, FIRE + 0.55, smooth(4.7, 6.3, b)), false, 1];
      else if (b < 7.2) [x, way, sit, run] = [mix(FIRE + 0.55, home, smooth(6.4, 7.1, b)), 1, false, 1];
    }
    const said = t - this.bark < 0.9;
    const digs = b < 0 && !burning && !said && t % 23 > 16 && t % 23 < 20;
    const holds = b >= 2.2 && b < 3.4;
    ctx.save();
    ctx.translate(x, y + (said ? Math.abs(Math.sin((t - this.bark) * 10)) * 0.06 : 0));
    ctx.scale(way, 1);
    dog(ctx, {
      w,
      sit: sit && !digs,
      run: digs ? 0.9 : run,
      step: digs ? t * 16 : t * 13 * way,
      low: digs ? 0.9 : b > 4.6 && b < 6.4 ? 0.75 : 0,
      wag: Math.sin(t * (b >= 0 || said ? 19 : 7)) * (burning ? 0.1 : 0.8),
      open: holds ? 0.45 : said ? Math.abs(Math.sin((t - this.bark) * 10)) : b > 0 && b < 2.2 ? 0.7 : 0,
      lids: t % 4.3 < 0.12 ? 0.1 : 1,
      mood: burning ? 'wide' : said || (b > 0.4 && b < 7) ? 'happy' : '',
      ear: burning ? 0.7 : said ? 0.35 : Math.sin(t * 1.3) * 0.05,
      look: [0.4, 0],
      hold: holds && ((c, m, v) => (c.save(), c.scale(-1, 1), kettle(c, -m[0], m[1] - 0.22, v), c.restore())),
    });
    ctx.restore();
  }
  get blaze() {
    if (this.out) return 0;
    return this.still ? +this.stoked : 1 - smooth(0.1, 1.45, this.t - this.steam);
  }
  // A small fire of overlapping felt leaves under the kettle.
  fire(ctx, w) {
    const more = this.blaze;
    if (more > 0.08) {
      // The hottest flecks rise on both sides of the kettle.
      for (let i = 0; i < 7; i++) {
        const u = (i * 0.61 + this.t * 0.73) % 1;
        spark(
          ctx,
          FIRE + (i % 2 ? 1 : -1) * (0.21 + u * 0.17),
          0.35 + 0.69 * u,
          0.047 * more * (1 - 0.27 * u),
          this.t + i,
        );
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = FIRE + (i - 1) * 0.102,
        dx = 0.043 * Math.sin(this.t * (7 + i) + i),
        height = 0.28 + 0.14 * (i === 1) + 0.037 * Math.sin(this.t * 12 + i) + more * 0.14;
      const p = new Path2D();
      p.moveTo(x, 0.048);
      p.quadraticCurveTo(x - 0.16, 0.084, x + dx, height);
      p.quadraticCurveTo(x + 0.17, 0.128, x, 0.048);
      patch(ctx, p, [COLOUR.madder, COLOUR.gold, COLOUR.orange][i], { w: w * 0.67, box: [0, 0.46] });
    }
  }
  // steam: a few wisps of muslin
  vapour(ctx, x, y, much) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const p = (this.t * 0.33 + i / 4) % 1;
      const sway = (k) => Math.sin(this.t * 1.7 + i * 2 + k * 3) * 0.05 * (0.4 + p);
      ctx.strokeStyle = `rgba(226, 222, 232, ${(0.5 * much * Math.sin(p * Math.PI)).toFixed(3)})`;
      ctx.lineWidth = 0.02 + p * 0.06;
      const [ax, ay] = [x + p * 0.12, y + p * 0.6];
      ctx.beginPath();
      ctx.moveTo(ax + sway(0), ay);
      ctx.quadraticCurveTo(ax + 0.05 + sway(1), ay + 0.08, ax + sway(2), ay + 0.17);
      ctx.stroke();
    }
  }
  /* ---- the letters: patches on a line, and whoever drops them ---- */
  letters(ctx, w, b) {
    const { t } = this;
    const sag = (x) => HUNG + 0.12 * (2 * (x / WIDE) - 1) ** 2;
    if (tiles.length || guest === 'fizz') {
      for (const x of [0.06, WIDE - 0.06])
        thread(ctx, line([x, 0.02], [x, sag(x) + 0.05]), w * 1.7, '#8a5a2a');
      thread(
        ctx,
        line(
          ...Array.from({ length: 25 }, (_, i) => [
            0.06 + (i / 24) * (WIDE - 0.12),
            sag(0.06 + (i / 24) * (WIDE - 0.12)),
          ]),
        ),
        w,
      );
    }
    if (this.banner) {
      // Five pennants on the drying line, each stamped from the same block as the larger cloth.
      const app = this.banner;
      const phase = this.t * 2;
      for (let i = 0; i < 5; i++) {
        const x = 0.41 + 0.59 * i,
          up = i === 2,
          r = up ? 0.445 : 0.34;
        ctx.save();
        ctx.translate(x, sag(x));
        const sway =
          app.motion === 'attract'
            ? 0.13 * (2 - i) * (0.65 + 0.35 * Math.sin(phase))
            : 0.088 * Math.sin(phase + i * 0.85) + 0.05 * Math.sin(phase * 1.7 + i);
        ctx.rotate(sway + this.blaze * (i - 2) * 0.095);
        const p = line(
          [-r * 0.49, -0.015],
          [r * 0.49, -0.015],
          [r * 0.47, -r * 0.82],
          [0, -r * 1.03],
          [-r * 0.47, -r * 0.82],
        );
        p.closePath();
        patch(ctx, p, [COLOUR.teal, COLOUR.madder, COLOUR.indigo, COLOUR.madder, COLOUR.teal][i], {
          w: w * 0.85,
          box: [-r, 0],
        });
        ctx.scale(1, -1);
        ctx.fillStyle = COLOUR.ivory;
        mark(ctx, app, 0, r * 0.455, r * 0.74);
        ctx.restore();
      }
      return;
    }
    if (guest === 'fizz' && this.out > 0.02) {
      const drop = b > 0.2 && b < 2.4;
      penguin(
        ctx,
        0.3,
        sag(0.3) + 0.01 + (drop ? Math.abs(Math.sin(b * 8)) * 0.05 : 0),
        0.62 * this.out,
        w * 1.5,
        {
          flap: drop ? Math.abs(Math.sin(b * 14)) * 1.3 : Math.max(0, Math.sin(t * 1.1) - 0.93) * 6,
          look: 1,
        },
      );
    }
    if (!tiles.length || this.out < 0.02) return;
    const slots = this.slots();
    const old = before.length === after.length || this.times > 1 ? slots : null;
    const step = Math.min(0.37, 2.7 / Math.max(1, before.length));
    slots.forEach((to, place) => {
      const i = this.order[place];
      const from = old
        ? slots[Math.max(0, this.was.indexOf(i))]
        : i < before.length
          ? WIDE / 2 + (i - (before.length - 1) / 2) * step
          : 0.35;
      const p = this.boom >= 0 && b >= 0 ? smooth(0.15 + place * 0.09, 1.6 + place * 0.12, b) : 1;
      const fresh = !old && i >= before.length;
      const x = mix(from, to, p);
      const fly = Math.sin(p * Math.PI) * (0.32 + (i % 3) * 0.13);
      const sway = Math.sin(t * 1.5 + place * 0.8) * 0.045 + (p < 1 ? Math.sin(p * Math.PI * 2) * 0.8 : 0);
      const since = t - (this.turned[place] ?? -9);
      const face = since < 1.2 ? Math.cos(smooth(0, 1.2, since) * Math.PI * 2) : 1;
      ctx.save();
      ctx.translate(x, sag(x) + fly);
      ctx.rotate(sway);
      ctx.scale((Math.abs(face) < 0.06 ? 0.06 : face) * this.out, this.out * (fresh ? smooth(0, 0.3, p) : 1));
      this.tile(ctx, tiles[i].letter, i, w, face < 0);
      ctx.restore();
    });
  }
  tile(ctx, letter, i, w, back) {
    const r = SIZE;
    patch(ctx, round(0, -r / 2 - 0.02, r, r, 0.02), PATCHES[i % PATCHES.length], {
      w: w * 0.9,
      box: [-r, 0],
    });
    ctx.fillStyle = COLOUR.madder;
    for (const s of [-1, 1]) ctx.fill(round(s * r * 0.32, 0.0, 0.03, 0.075, 0.01)); // pegs
    if (back) return;
    ctx.save();
    ctx.translate(0, -r / 2 - 0.02);
    ctx.scale(r / 100, -r / 100);
    ctx.font = font(82, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1b0f38';
    ctx.fillText(letter, 0, 28);
    ctx.restore();
  }
}
