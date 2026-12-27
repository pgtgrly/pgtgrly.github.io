/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: a fruit that is very nearly a bomb. The robot waters its stalk, because it smokes; his dog looks after the seeds.
// The seeds that lie in front are the letters of the featured app. When it bursts, more of them come down.
import { Body } from '../folio/body.js';
import { dog, robot } from '../folio/crew.js';
import { fruit, seed } from '../folio/fruit.js';
import { cloud } from '../folio/smoke.js';
import { rgb } from '../folio/dyes.js';
import { kernel, letter } from '../folio/letter.js';
import { clamp, mix, smooth } from '../folio/sums.js';
import { apps } from '../apps.js';
import { before, game, mixed, tiles } from '../words.js';

const FUSE = 0.85; // seconds it swells
const SPRUNG = 1.5; // how long it stays open
const FLY = 1.05; // how long a seed is in the air
const PLAIN = 5; // seeds, when there is nothing to spell
const OVER = 84; // how far the smoke gets above the plate, in points
// how it goes: up, over to the right, and round into itself
const curl = (k) => {
  const up = Math.min(1, k / 0.52);
  const size = mix(0.026, 0.074, smooth(0, 0.6, k)) * (1 - 0.45 * smooth(0.7, 1, k));
  if (up < 1) return [0.05 * Math.sin(up * 5) - 0.05 * up, up * 0.7, size];
  const t = (k - 0.52) / 0.48;
  const [a, r] = [Math.PI - t * 5.6, 0.23 * (1 - 0.66 * t)];
  return [0.132 + Math.cos(a) * r + 0.05 * t, 0.7 + Math.sin(a) * r, size];
};

export default function (press, words, el) {
  const { gl } = press;
  const make = {
    bomb: fruit,
    bean: seed,
    steam: () => cloud({ seed: 21, puffs: 34, dye: '#d9d2c6', tone: 1.3, way: curl }),
    puff: () => cloud({ seed: 9, puffs: 16, dye: '#cfc6b8', tone: 1.15, wide: 0.5 }),
    robot: () => robot({ books: innerWidth < 720 ? 3 : 2 }),
    dog,
  };
  const bodies = {};
  const beans = (tiles.length ? tiles : Array.from({ length: PLAIN })).map((k, i) => ({
    i,
    late: tiles.length ? tiles[i].late : true,
    slot: i,
    k: 1,
    wait: 0,
    there: tiles.length ? !tiles[i].late : false,
  }));
  let [clock, times, on] = [-1, 0, true]; // clock: seconds since somebody set it off
  let place = null;
  const button = document.querySelector('[data-bang]');
  let roll = 1,
    phase = 0;
  let seedMotion, specimen;
  const coats = new Map();
  const texture = (app) => {
    if (!coats.has(app)) {
      if (coats.size >= 5) {
        const first = coats.keys().next().value;
        gl.deleteTexture(coats.get(first));
        coats.delete(first);
      }
      coats.set(app, kernel(press, app));
    }
    return coats.get(app);
  };
  // The new seed is too large for the tray. Its five offspring lie on the page below.
  const present = (sheet) => {
    const k = smooth(0, 1, roll);
    const bounce = Math.sin(k * Math.PI);
    const turn = seedMotion === 'orbit';
    const drop = seedMotion === 'pour';
    const pull = seedMotion === 'attract';
    const { big, bed, centre } = place;
    const shake = pull ? -0.25 : 0.15;
    for (let i = 0; i < specimen.length; i++) {
      const it = specimen[i];
      it.hidden = on;
      if (on) continue;
      const z = i === 0 ? 0 : i - 3;
      const offset = Math.sin(k * Math.PI * 2 + z * 0.5) * bounce;
      const size = i ? place.bean * (1 - Math.abs(z) * 0.05) : big * place.head;
      const x = i
        ? place.mid + z * Math.min(place.step, place.mid * 0.35) * (1 + (pull ? -0.65 * bounce : 0))
        : centre;
      const y = i ? place.floor : bed;
      const tilt = i ? z * 0.14 : pull ? -0.07 : drop ? 0.02 : 0.09;
      it.put[0] = x + (turn ? 0.22 * offset * big : 0);
      it.put[1] = y - size / 2 - (drop ? 0.39 * (1 - k) : 0.14 * Math.abs(offset)) * big;
      it.put[2] = size * (1 + 0.08 * bounce);
      it.rot[1] = offset * shake;
      it.rot[2] = tilt + phase * (i ? 0.33 : 0.15) + (turn ? bounce * 0.44 : offset * shake);
      it.box = [x - size * 0.54, y - size * 1.1, size * 1.08, size * 1.2];
      sheet.pose(it);
    }
  };
  const select = (sheet, app, snap) => {
    on = !app || (app === game && !!tiles.length);
    phase = 0;
    if (button) button.textContent = on ? 'Burst the fruit' : 'Roll the seeds';
    clock = -1;
    roll = snap ? 1 : 0;
    const coat = on ? null : texture(app);
    seedMotion = app?.motion;
    const mark = rgb({ attract: 'madder', orbit: 'plum', pour: 'verdigris' }[seedMotion] ?? 'gamboge');
    for (const it of sheet.items) {
      if (it.name === 'fruit' || it.name === 'steam') it.hidden = !on;
      if (it.name === 'puff') it.hidden = true;
      if (it.name === 'steam') it.more = 0.86;
      if (it.name === 'fruit') it.more = { seeds: 1 };
      if (it.name === 'robot') it.more = { pour: on ? 1 : 0 };
      if (it.name === 'dog') it.more = {};
      if (it.bean) it.hidden = !on || !it.bean.there;
      if (it.kernel) {
        it.coat = coat;
        it.mark = mark;
      }
    }
    if (on) {
      settle(order());
      lie(sheet);
    }
    present(sheet);
    sheet.all();
  };

  const slots = (n) =>
    Array.from({ length: n }, (_, i) => [place.mid + (i - (n - 1) / 2) * place.step, place.floor]);
  // send a seed somewhere. from: where it starts, up: how high it goes
  const send = (b, from, to, up, wait = 0) =>
    Object.assign(b, { from, to, up, wait, k: 0, spin: (b.i % 2 ? -1 : 1) * (1 + (b.i % 3)), there: true });
  const row = (order) => {
    const at = slots(order.length);
    order.forEach((i, n) => {
      const b = beans[i];
      b.slot = n;
      if (!b.there) send(b, place.heart, at[n], place.high * (0.75 + 0.12 * (n % 3)), 0.03 * n);
      else send(b, b.to ?? at[n], at[n], place.high * 0.22 * (1 + (n % 2) * 0.4), 0.12 + 0.04 * n);
    });
  };
  const settle = (order) => {
    const at = slots(order.length);
    order.forEach((i, n) =>
      Object.assign(beans[i], {
        to: at[n],
        from: at[n],
        k: 2,
        up: 0,
        spin: 1,
        wait: 0,
        there: true,
        slot: n,
      }),
    );
  };
  const order = () =>
    times
      ? tiles.length
        ? mixed(times - 1)
        : beans.map((b) => b.i)
      : tiles.slice(0, before.length).map((k) => k.i);
  const lie = (sheet) => {
    for (const it of sheet.items) {
      const b = it.bean;
      if (!b) continue;
      it.hidden = !b.there || (!on && b.k >= 1);
      if (!b.to) continue;
      const e = clamp(b.k);
      const [x, y] = [mix(b.from[0], b.to[0], e), mix(b.from[1], b.to[1], e) - 4 * b.up * e * (1 - e)];
      const s = place.bean;
      // it hops once more when it comes down
      const hop = b.k >= 1 ? Math.max(0, Math.sin(clamp((b.k - 1) * 3.2) * Math.PI)) * s * 0.18 : 0;
      it.put = [x, y - hop - s / 2, s, 0.6];
      it.rot = [
        0.1,
        0.22 * Math.sin(b.i * 2.3),
        (1 - e) * b.spin * Math.PI * 2 + 0.09 * Math.sin(b.slot * 2.1 + 0.6),
      ];
      const old = it.box;
      it.box = [x - s * 0.62, y - hop - s * 1.12, s * 1.24, s * 1.24];
      sheet.pose(it);
      if (old)
        sheet.spoil([
          Math.min(old[0], it.box[0]),
          Math.min(old[1], it.box[1]),
          Math.abs(old[0] - it.box[0]) + it.box[2],
          Math.abs(old[1] - it.box[1]) + it.box[3],
        ]);
    }
  };

  const plate = {
    needs: [
      ...Object.keys(make).map((k) => () => (bodies[k] = new Body(gl, make[k]()))),
      () => beans.forEach((b) => (b.coat = tiles.length ? letter(press, tiles[b.i].letter) : press.blank)),
    ],
    over: (phone) => (phone ? 0 : OVER),
    lay(w, h, phone, sheet) {
      const floor = h * (phone ? 0.76 : 0.78);
      const big = Math.min(h * 0.5, w * 0.44);
      const x = w * (phone ? 0.6 : 0.52);
      const n = Math.max(beans.length, 3);
      const step = Math.min((w * (phone ? 0.93 : 0.62)) / n, h * 0.155);
      place = {
        mid: w / 2,
        big,
        bed: floor,
        head: phone ? 1.057 : 1.1,
        centre: phone ? x - w * 0.023 : x,
        step,
        floor: h * 0.965,
        heart: [x, floor - big * 0.45],
        high: floor * 0.9,
        bean: Math.min(step * 1.12, h * 0.155),
      };
      const man = big * (phone ? 1.03 : 1.2);
      const mx = x - big * 0.27 - man * 0.66;
      const pet = man * (phone ? 0.72 : 0.78);
      const dx = phone ? w - pet * 0.36 : x + big * 0.62 + pet * 0.56;
      const stem = [x - big * 0.27, floor - big * 1.14];
      // it goes up over the edge of the plate and curls on the paper; on a phone there is no room for that
      const smoke = (stem[1] + (phone ? -8 : OVER * 0.86)) / 1.02;
      specimen = Array.from({ length: 6 }, (_, i) => ({
        name: 'kernel' + i,
        kernel: true,
        body: bodies.bean,
        put: [0, 0, 1, 0.4],
        box: [0, 0, 1, 1],
        rot: [0, 0, 0],
        coatWay: [0, 0, 0, 1],
        holds: true,
        note: 3 + i,
        long: 0.8,
        touched: () => sheet.done && plate.bang(sheet),
      }));
      const items = [
        {
          name: 'steam',
          body: bodies.steam,
          still: true,
          put: [stem[0], stem[1] - 6, smoke, 0.4],
          box: [stem[0] - smoke * 0.3, stem[1] - smoke * 1.05, smoke * 0.9, smoke * 1.08],
          room: 0.05,
          more: 0.86,
          delay: 1.5,
          way: [0, -1],
        },
        {
          name: 'fruit',
          body: bodies.bomb,
          c: [0, 0.5, 0],
          put: [x, floor - big * 0.5, big, 0.3],
          box: [x - big * 0.62, floor - big * 1.3, big * 1.24, big * 1.4],
          rot: [0.12, -0.34, 0],
          more: { seeds: 1 },
          holds: true,
          note: 0,
          delay: 0.1,
          room: 0.42,
          touched: () => sheet.done && plate.bang(sheet),
        },
        {
          name: 'robot',
          body: bodies.robot,
          put: [mx, floor + 3, man, 0.4],
          box: [mx - man * 0.42, floor - man * 1.36, man * 1.28, man * 1.4],
          hit: [mx - man * 0.32, floor - man * 1.2, man * 0.62, man * 1.2],
          rot: [0.05, 0.3, 0],
          more: { pour: 1 },
          delay: 0.5,
          holds: true,
          voice: 'hello',
          room: 0.1,
        },
        {
          name: 'dog',
          body: bodies.dog,
          put: [dx, floor + big * 0.05, pet, 0.4],
          box: [dx - pet * 0.42, floor - pet * 0.92, pet * 0.84, pet * 1.02],
          rot: [0.05, -0.62, 0],
          more: {},
          delay: 0.8,
          holds: true,
          voice: 'bark',
          room: 0.14,
        },
        {
          name: 'puff',
          body: bodies.puff,
          still: true,
          hidden: true,
          put: [x + big * 0.05, floor - big * 0.98, big * 0.84, 0.3],
          box: [x - big * 0.9, floor - big * 1.45, big * 1.8, big * 1.6],
          more: 0,
          room: 0,
        },
        ...specimen,
        ...beans.map((b) => ({
          name: `bean${b.i}`,
          body: bodies.bean,
          bean: b,
          put: [0, 0, 10, 0.5],
          box: [0, 0, 1, 1],
          coat: b.coat,
          delay: 1 + b.slot * 0.12,
          cutting: 0.6,
          note: b.i,
          still: false,
          holds: true,
        })),
      ];
      sheet.items = items; // so that the seeds can be laid out
      items.forEach((it) => Object.assign(it, { spin: [0, 0], fall: [0, 0], c: it.c ?? [0, 0, 0] }));
      select(sheet, apps.app, true);
      if (!sheet.wired) {
        sheet.wired = true;
        button?.addEventListener('click', () => plate.bang(sheet));
        apps.onFrame(({ app }) => {
          select(sheet, app, sheet.still);
          if (!on) sheet.play?.('land', { pan: 0, step: 3 });
          sheet.reprint();
        });
      }
      return items;
    },
    bang(sheet) {
      if (!on) {
        phase = phase > 0 ? -1 : 1;
        roll = sheet.still ? 1 : 0;
        present(sheet);
        sheet.all();
        sheet.play?.('land', { pan: 0, step: phase > 0 ? 4 : 1 });
        sheet.reprint();
        return;
      }
      if (clock >= 0 && clock < FUSE + SPRUNG) return;
      clock = 0;
      sheet.play?.('fuse');
      if (sheet.still) {
        times++;
        settle(order());
        clock = -1;
        lie(sheet);
      }
      sheet.wake();
    },
    tick(dt, sheet) {
      if (!place) return false;
      if (!on) {
        if (roll >= 1) return false;
        roll = Math.min(1, roll + dt / 0.57);
        present(sheet);
        return true;
      }
      let moving = false;
      for (const b of beans) {
        if (!b.there || b.k >= 1.4) continue;
        if (b.wait > 0) b.wait -= dt;
        else {
          const was = b.k;
          b.k += dt / FLY;
          if (was < 1 && b.k >= 1)
            sheet.play?.('land', { pan: (b.to[0] / sheet.rect[2]) * 1.2 - 0.6, step: b.slot });
        }
        moving = true;
      }
      if (moving) lie(sheet);
      if (clock < 0) return false;
      const was = clock;
      clock += dt;
      if (was < FUSE && clock >= FUSE) {
        times++;
        row(order());
        sheet.play?.('burst');
      }
      const get = (n) => sheet.items.find((it) => it.name === n);
      const [b, m, d, p, s] = ['fruit', 'robot', 'dog', 'puff', 'steam'].map(get);
      const after = clock - FUSE;
      const open =
        smooth(0, 0.16, after) *
        (1 - smooth(SPRUNG, SPRUNG + 0.9, after)) *
        (1 + 0.14 * Math.sin(after * 22) * Math.exp(-Math.max(0, after) * 4));
      b.more = {
        swell: clamp(clock / FUSE) * (after < 0 ? 1 : 0),
        open: after > 0 ? open : 0,
        seeds: after < 0 ? 1 : smooth(SPRUNG + 0.7, SPRUNG + 2.2, after),
      };
      const joy = smooth(-FUSE, -0.2, after) * 0.35 + 0.65 * smooth(0, 0.12, after);
      const calm = 1 - smooth(2.2, 3.1, after);
      m.more = { joy: joy * calm, pour: 1 };
      d.more = { joy: joy * calm };
      for (const it of [b, m, d]) it.t += dt;
      p.hidden = after <= 0 || after > 2.1;
      p.more = smooth(0, 0.35, after) * (1 - smooth(0.7, 2.1, after));
      s.more = 0.86 * (1 - smooth(0, 0.2, after) * (1 - smooth(2.2, 3.4, after)));
      for (const it of [b, m, d, p, s]) sheet.spoil(it.box);
      if (after > 3.5) clock = -1;
      return false;
    },
  };
  return plate;
}
