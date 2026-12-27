/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: its two on the wall, and whatever the app that is being shown brings with it. A game with letters has them on slabs
// over a black boss of rock with a crack for a fuse. Every other app is blown on as its own sign, and water takes the last one off.
import { Sheet, curve } from '../hand/sheet.js';
import { pack, picture, texture } from '../stone/paint.js';
import { pigments } from './pigments.js';
import { wake } from '../stage.js';
import { beast } from '../beasts/herd.js';
import { apps } from '../apps.js';
import { calm, clamp, pinned } from '../page.js';
import { say } from '../heard.js';

const { sin } = Math;
export function studio({ u, at, tall, fine, bulge }) {
  const { pic } = at;
  const box = [pic.x - pic.w / 2, pic.y, pic.w, pic.h];
  const w = Math.round((tall ? 740 : 860) * fine);
  const k = Math.min(1, pic.w / 1.45);
  const g = pic.y + (tall ? 0.1 * k : 0.14);
  const bomb = [pic.x + 0.07 * k, g + 0.17 * k, 0.155 * k];
  const robot = { at: [pic.x + 0.5 * k, g], size: 0.6 * k };
  const m = Object.fromEntries(
    ['ground', 'game', 'after', 'sign'].map((n, i) => {
      const p = picture(u, null, box, 1 + i);
      p.visible = false;
      p.own.from.value.set(bomb[0], bomb[1], n === 'after' || n === 'sign' ? 0 : 9);
      return [n, p];
    }),
  );
  const fetch = beast(u, 'dog', {
    at: [pic.x - 0.4 * k, g],
    size: 0.4 * k,
    order: 7,
    fine,
    earth: 1,
    late: 0.25,
    ghost: 0.1,
  });
  const botch = beast(u, 'robot', { ...robot, order: 6, fine, earth: 0.62, ghost: 0.05 });
  bulge([[bomb[0], bomb[1], bomb[2] * 1.5, bomb[2] * 1.5, 1.7, 0.4]]);
  const store = pigments({ w, tall, box, pic, g, k, bomb, robot });
  function paintGround() {
    const coal = new Sheet(Math.round(w * 0.66), box, 91);
    coal.line(
      curve(
        [
          [box[0] + 0.05, g - 0.015],
          [pic.x - 0.3, g - 0.035],
          [pic.x + 0.1, g - 0.01],
          [pic.x + pic.w / 2 - 0.04, g - 0.03],
        ],
        20,
      ),
      0.012,
      (q) => 0.5 + 0.4 * sin(q * 17),
      0.7,
    );
    m.ground.own.map.value = pack([coal], [1]);
    m.ground.visible = true;
  }
  const mount = (n, art) => {
    const layer = m[n].own;
    const { w, h, pixels } = art;
    const prev = layer.map.value;
    if (prev) {
      if (prev.image.data !== pixels) {
        prev.image.data = pixels;
        prev.needsUpdate = true;
      }
    } else layer.map.value = texture(pixels, w, h, true);
    if (n === 'sign') layer.from.value.set(art.x, art.y, 0);
  };
  /* ---- what happens ---- */
  // each layer has somewhere to be: on: how far it is blown on. wet: how far it has been washed off
  const want = { game: { on: 9, wet: 0 }, after: { on: 0, wet: 0 }, sign: { on: 0, wet: 0 } };
  let shown = null,
    generation = 0,
    last = null;
  let ready = Promise.resolve();
  let bang = null,
    restore = 0;
  const wait = (s) => new Promise((done) => queue.push({ s, done }));
  const queue = [];
  const step = (dt) => {
    if (queue.length) wake(400);
    for (const [n, w_] of Object.entries(want)) {
      const { from, wash } = m[n].own;
      from.value.z =
        w_.on > from.value.z
          ? Math.min(w_.on, Math.max(from.value.z, 0.02) + dt * (n === 'after' ? 4.2 : 5.5))
          : w_.on;
      wash.value += clamp(w_.wet - wash.value, -9, dt * (bang ? 1.35 : 6.7));
      m[n].visible = Boolean(m[n].own.map.value) && from.value.z > 0 && wash.value < 0.99;
    }
    for (const q of [...queue])
      if ((q.s -= dt) <= 0) {
        queue.splice(queue.indexOf(q), 1);
        q.done();
      }
    // the two fade where they stand, and are painted again
    const away = bang ? clamp(bang.gone) : 0;
    if (bang && !bang.waiting) bang.gone = clamp(bang.gone + (bang.back ? -dt * 1.6 : dt * 7));
    botch.much = fetch.much = 1 - away;
  };
  async function blast() {
    if (bang || !shown?.spell?.length || shown !== apps.app || !m.game.visible) return false;
    const run = generation;
    bang = { gone: 0, waiting: true };
    const art = await (ready = store.get(shown, true));
    if (!art || run !== generation) return false;
    bang.waiting = false;
    mount('after', art);
    wake(calm ? 1 : 8000);
    m.after.own.wash.value = 0;
    say('bang', { x: bomb[0] });
    want.after = { on: 9, wet: 0 };
    want.game = { on: 0, wet: 0 };
    if (calm) {
      m.after.own.from.value.z = 9;
      bang.gone = 1;
      // A still impression. Do not spend hundreds of frames timing its stay.
      if (pinned === null) {
        restore = setTimeout(() => {
          if (run !== generation) return;
          want.game.on = 9;
          m.game.own.from.value.z = 9;
          want.after.on = 0;
          bang = null;
          wake(1);
        }, 4600);
        return true;
      }
    }
    await wait(4.6);
    if (run !== generation) return false;
    say('water', { x: bomb[0] });
    want.after.wet = 1;
    await wait(0.8);
    if (run !== generation) return false;
    bang.back = true;
    want.game.on = 9;
    say('blow', { x: bomb[0] });
    await wait(0.9);
    if (run !== generation) return false;
    want.after.on = 0;
    bang = null;
    return true;
  }
  async function swap(app, initial) {
    if (!app) return;
    clearTimeout(restore);
    const run = ++generation;
    bang = null;
    for (const q of queue) q.done();
    queue.length = 0;
    const art = store.get(app);
    if (!initial) {
      wake(1200);
      say('water', { x: pic.x });
      for (const n of ['game', 'sign', 'after']) if (m[n].visible) want[n].wet = 1;
      fetch.stir(1.4);
      botch.stir(1);
      if (!calm && pinned === null) await wait(0.14);
    }
    const layer = await art;
    if (!layer || run !== generation || app !== apps.app) return;
    shown = app;
    for (const n of ['game', 'sign', 'after']) {
      want[n] = { on: 0, wet: 0 };
      m[n].own.wash.value = m[n].own.from.value.z = 0;
      m[n].visible = false;
    }
    const n = layer.x === undefined ? 'game' : 'sign';
    mount(n, layer);
    m[n].own.from.value.z = calm || initial ? 9 : 0.16;
    want[n].on = 9;
    m[n].visible = true;
    if (!initial) say('blow', { x: pic.x });
    wake(900);
  }
  function change({ app }, initial = false) {
    if (app === last) return ready;
    last = app;
    return (ready = swap(app, initial));
  }
  const paintLabel = () => {
    change({ app: apps.app }, true);
    store.warm(apps.app, apps.list);
  };
  function dispose() {
    generation++;
    clearTimeout(restore);
    for (const q of queue) q.done();
    queue.length = 0;
    store.dispose();
  }
  const onRobot = (x, y) => botch.hit(x, y) && Math.abs(x - robot.at[0]) < robot.size * 0.3;
  const onBomb = (x, y) =>
    shown?.spell?.length && m.game.visible && Math.hypot(x - bomb[0], y - bomb[1]) < bomb[2] * 1.9;
  return {
    meshes: [...Object.values(m), botch, fetch],
    beasts: [botch, fetch],
    bulges: [...fetch.bulges, ...botch.bulges],
    step,
    change,
    dispose,
    ready: () => ready,
    blast,
    over: (x, y) => onRobot(x, y) || onBomb(x, y) || fetch.hit(x, y),
    tap(x, y) {
      if (onRobot(x, y)) {
        botch.stir(1);
        say('hello', { x });
        return true;
      }
      if (onBomb(x, y)) {
        blast();
        return true;
      }
      if (!fetch.hit(x, y) || fetch.much < 0.9) return false;
      fetch.flee(pic.w * 1.2);
      say('bark', { x });
      return true;
    },
    paint: [paintGround, () => botch.paint(), () => fetch.paint(), paintLabel],
  };
}
