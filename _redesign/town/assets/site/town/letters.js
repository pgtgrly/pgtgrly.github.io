/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the studio's shelf: the featured game's letters, the crane that brings the missing ones, its penguin,
// and for every other app its sign, cut from tin and set with bulbs.
import { V, at, ball, box, can, clamp, join, lampLit, mix, paint, pipe, T, TAU } from './make.js';
import { drawn } from '../kit/geo.js';
import { smooth } from '../kit/shape.js';
import { apps } from '../apps.js';
import { font, loaded } from '../faces.js';
import { loops } from '../marks.js';
import { game, guest, mixed, tiles as word } from '../words.js';

const HIGH = 4.9; // of an app's sign
const NAVY = '#13294b';
const LOUD = 5; // hops higher than this shake the roof
const WAITS = 4.5; // seconds until the missing letters are sent for without being asked
const STAYS = 15; // and how long the whole word stands

/* ---- making them ---- */
function makeTiles(town) {
  const { size, slot, lying } = town.stage;
  const first = word.filter((t) => !t.late).length;
  return word.map(({ letter, late }, i) => {
    const [top, low] = late ? ['#ffffff', '#dfeefb'] : ['#ffd95a', '#f5b21c'];
    const map = drawn(128, 128, () => {});
    const x = map.image.getContext('2d');
    const face = () => {
      const g = x.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, top);
      g.addColorStop(1, low);
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
      x.fillStyle = 'rgba(255,255,255,.35)';
      x.fillRect(10, 8, 108, 8);
      x.fillStyle = NAVY;
      x.textAlign = 'center';
      x.font = font(118);
      const m = x.measureText(letter);
      x.fillText(letter, 64, 67 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      map.needsUpdate = true;
    };
    face();
    loaded.then(() => {
      face();
      town.wake?.();
    });
    const m = lampLit(new T.MeshPhysicalMaterial({ map, roughness: 0.3, clearcoat: 0.6 }), 'tile');
    const before = m.onBeforeCompile;
    m.onBeforeCompile = (s) => {
      before(s);
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uNight*.8;',
      );
    };
    const g = box(1.75, 1.75, 0.8, 0.24, 3);
    const p = g.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let k = 0; k < p.count; k++) {
      uv[k * 2] = p.getX(k) / 1.75 + 0.5;
      uv[k * 2 + 1] = p.getY(k) / 1.75 + 0.5;
    }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const o = town.show(g, m);
    o.scale.setScalar(size);
    o.position.copy(late ? lying(i - first) : slot(i));
    if (late) o.rotation.x = -Math.PI / 2;
    Object.assign(o.userData, { i, late, lie: late, thud: 0 });
    return o;
  });
}
function makeFizz(town) {
  const blue = '#2f7fd0';
  const g = [
    paint(at(ball(0.62, 22, 16), 0, 0.85, 0, 0, 0, 0, [1, 1.28, 0.92]), blue, 0.35),
    paint(at(ball(0.5, 20, 14), 0, 0.8, 0.2, 0, 0, 0, [0.92, 1.25, 0.84]), '#f6fbff', 0.5),
    paint(at(ball(0.45, 20, 14), 0, 1.72, 0.02), blue, 0.35),
    ...[-1, 1].flatMap((s) => [
      paint(at(ball(0.2, 12, 10), s * 0.17, 1.72, 0.28), '#f6fbff', 0.5),
      paint(at(ball(0.075, 10, 8), s * 0.16, 1.76, 0.46), '#10151e', 0.1),
      paint(at(ball(0.2, 10, 8), s * 0.26, 0.1, 0.24, 0, 0, 0, [1, 0.4, 1.5]), '#f39a1e', 0.4),
      paint(at(ball(0.3, 12, 8), s * 0.68, 0.95, 0, 0, 0, s * 0.5, [0.35, 1.2, 0.8]), blue, 0.35),
    ]),
    paint(at(new T.ConeGeometry(0.13, 0.3, 10), 0, 1.62, 0.52, Math.PI / 2), '#f39a1e', 0.3),
  ];
  const o = town.show(join(g));
  o.position.copy(town.stage.guest);
  return o;
}
function makeCrane(town) {
  const { crane } = town.stage;
  const bars = (list) => (a, b, q) => list.push(paint(pipe([V(...a), V(...b)], q, 4, 1), '#f0b31a', 0.5));
  const c = [];
  const bar = bars(c);
  const s = 0.55;
  for (let i = 0; i < 11; i++) {
    const [y0, y1] = [i * 2.1, i * 2.1 + 2.1];
    for (const [a, b] of [
      [-s, -s],
      [s, -s],
      [s, s],
      [-s, s],
    ])
      bar([a, y0, b], [a, y1, b], 0.075);
    bar([-s, y0, s], [s, y1, s], 0.06);
    bar([s, y0, -s], [s, y1, s], 0.06);
    bar([-s, y0, -s], [s, y0, -s], 0.06);
    bar([-s, y0, s], [-s, y1, -s], 0.06);
  }
  town.show(join(c)).position.set(crane.x, 0.1, crane.z);
  const j = [];
  const beam = bars(j);
  for (let i = -4; i < 14; i++) {
    const x = i * 1.35;
    beam([x, 0, -0.45], [x + 1.35, 0, -0.45], 0.055);
    beam([x, 0, 0.45], [x + 1.35, 0, 0.45], 0.055);
    beam([x, 0.95, 0], [x + 1.35, 0.95, 0], 0.055);
    beam([x, 0, -0.45], [x + 0.67, 0.95, 0], 0.055);
    beam([x, 0, 0.45], [x + 0.67, 0.95, 0], 0.055);
    beam([x + 0.67, 0.95, 0], [x + 1.35, 0, 0.45], 0.055);
    beam([x + 0.67, 0.95, 0], [x + 1.35, 0, -0.45], 0.055);
  }
  beam([0, 0, 0], [0, 3, 0], 0.1);
  beam([0, 3, 0], [13, 0.95, 0], 0.03);
  beam([0, 3, 0], [-5, 0.95, 0], 0.03);
  j.push(
    paint(at(new T.BoxGeometry(2, 1.3, 1.2), -5.2, -0.4, 0), '#8f8a80', 0.9),
    paint(at(new T.BoxGeometry(1.3, 1.5, 1.3), 0.3, -0.8, 1.05), '#d9dfe0', 0.3),
    paint(at(new T.BoxGeometry(1.1, 0.7, 0.05), 0.3, -0.55, 1.72), '#10181c', 0.1),
  );
  const jib = town.show(join(j));
  jib.position.set(crane.x, crane.y, crane.z);
  const rope = town.show(paint(can(0.03, 0.03, 1, 5), '#15181a', 0.6));
  const hook = town.show(
    join([
      paint(at(ball(0.26, 10, 8), 0, 0.1, 0), '#c43c2f', 0.4),
      paint(at(new T.TorusGeometry(0.17, 0.05, 6, 12, 4.4), 0, -0.2, 0), '#222', 0.4, 0.6),
    ]),
  );
  return { jib, rope, hook };
}
// an app's outline as tin: what lies inside an odd number of other outlines is a hole
const within = (p, l) => {
  let odd = false;
  for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
    const [[ax, ay], [bx, by]] = [l[i], l[j]];
    if (ay > p[1] !== by > p[1] && p[0] < ((bx - ax) * (p[1] - ay)) / (by - ay) + ax) odd = !odd;
  }
  return odd;
};
function signOf(app) {
  const all = loops(app, 1.4).map((l) => l.map(([x, y]) => [x * HIGH, y * HIGH + HIGH / 2 + 0.75]));
  const depth = all.map((l, i) => all.filter((o, j) => j !== i && within(l[0], o)).length);
  const to = (l) => l.map(([x, y]) => new T.Vector2(x, y));
  const cut = (d, grow) =>
    all.flatMap((l, i) => {
      if (depth[i] % 2) return [];
      const s = new T.Shape(to(l));
      s.holes = all
        .filter((o, j) => depth[j] === depth[i] + 1 && within(o[0], l))
        .map((o) => new T.Path(to(o)));
      const g = new T.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: true,
        bevelSize: grow,
        bevelThickness: 0.05,
        bevelSegments: 1,
        steps: 1,
      });
      g.deleteAttribute('uv');
      return [g];
    });
  const low = Math.min(...all.flat().map((p) => p[1]));
  const P = [
    ...cut(0.16, 0.2).map((g) => paint(at(g, 0, 0, -0.2), '#c8541c', 0.35)),
    ...cut(0.14, 0.02).map((g) => paint(g, '#f6eeda', 0.4, 0, 0.12)),
  ];
  for (const l of all) {
    const long = l.reduce(
      (n, p, i) => n + Math.hypot(p[0] - l[(i + 1) % l.length][0], p[1] - l[(i + 1) % l.length][1]),
      0,
    );
    const n = Math.max(5, Math.round(long / 0.44));
    for (let i = 0; i < n; i++) {
      const [x, y] = l[Math.floor((i / n) * l.length)];
      P.push(paint(at(ball(0.1, 8, 6), x, y, 0.24), '#ffd9a0', 0.3, 0, 1.1));
    }
  }
  // it stands on a hinge, with two struts behind
  P.push(paint(at(new T.BoxGeometry(3.4, 0.16, 0.5), 0, 0.08, 0), '#2a2a2c', 0.5));
  for (const x of [-1.2, 1.2])
    P.push(
      paint(pipe([V(x, 0.1, -0.1), V(x * 0.7, Math.max(low + 1.4, 1.6), -0.16)], 0.09, 6, 1), '#7d2f12', 0.5),
      paint(pipe([V(x, 0.1, -0.2), V(x * 0.9, HIGH * 0.62, -0.18)], 0.07, 6, 1), '#7d2f12', 0.5),
    );
  return join(P);
}

/* ---- what they do ---- */
export function letters(town) {
  const { still, stage } = town;
  const { crane: cr, size, slot, lying, shelf } = stage;
  const any = Math.random;
  const A = V();
  const B = V();
  const tiles = makeTiles(town);
  const first = word.length - stage.late;
  const fz = guest === 'fizz' && tiles.length ? makeFizz(town) : null;
  const { jib, rope, hook } = makeCrane(town);
  const stop = town.stops.indexOf('studio');
  const spells = (app) => app === game && tiles.length > 0;

  let order = tiles.slice(0, first); // who stands on the shelf, from left to right
  let ang = -2.6;
  let len = 9;
  let drop = 12;
  let lift = null; // the letter being fetched: { o, held }
  let perch = null;
  let hopT = 1;
  let dwell = 0;
  let whole = 0; // seconds that the whole word still stands
  let bangs = 0;
  let sort = 0;
  let jump = null;
  let joy = 0;
  let busy = false; // while the sign is falling
  let shown = spells(apps.app); // or are they piled up on the bench, for another app's sign?

  const hop = (o, to, up, dur, { turns = 0, side = 0, lie = false, wait = 0 } = {}) => {
    const q = o.userData;
    if (still) {
      o.position.copy(to);
      o.rotation.set(lie ? -Math.PI / 2 : 0, 0, 0);
      q.lie = lie;
      return;
    }
    const flat = q.lie;
    q.lie = lie;
    q.hop = {
      t: -wait,
      dur,
      up,
      from: o.position.clone(),
      to: to.clone(),
      a: o.rotation.x % TAU,
      b: (lie ? -Math.PI / 2 : 0) + (flat && !lie ? TAU : 0) + turns * TAU,
      side,
    };
  };
  // everybody to where they belong now
  const settle = (up = 0, wait = 0) =>
    tiles.forEach((o, i) => {
      const k = order.indexOf(o);
      const high = up > LOUD;
      const to = !shown
        ? lying((o.userData.i - first + word.length) % word.length)
        : k < 0
          ? lying(i - first)
          : slot(k);
      if (!high && o.position.distanceTo(to) < 0.05) return;
      hop(o, to, up + any() * up * 0.4, high ? 2.3 + i * 0.12 : 0.9, {
        lie: !shown || k < 0,
        turns: high ? 1 + (i % 3) : 0,
        side: (any() - 0.5) * (high ? 2.4 : 0.5),
        wait: wait * i,
      });
    });
  const sparkle = (p, n) => {
    for (let i = 0; i < n; i++)
      town.fire.add(
        p.x,
        p.y + 1.3,
        p.z + 0.4,
        (any() - 0.5) * 7,
        3 + any() * 7,
        any() * 4,
        0.9 + any(),
        0.12,
        ...[
          [9, 5, 0.6],
          [2, 5, 9],
          [8, 8, 8],
        ][i % 3],
      );
  };
  const party = () => {
    joy = 5;
    town.heard('spelt');
    town.crew?.cheer();
    for (const o of tiles) sparkle(o.position, 24);
  };
  // the arm of the crane swings until the hook hangs over p, at height h. Botch has the levers
  const reach = (p, dt, h) => {
    const [dx, dz] = [p.x - cr.x, p.z - cr.z];
    const wl = Math.hypot(dx, dz);
    let d = Math.atan2(-dz, dx) - ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const turn = clamp(d, -dt * 0.95, dt * 0.95);
    ang += turn;
    len += clamp(wl - len, -dt * 5.5, dt * 5.5);
    const close = Math.abs(d) < 0.02 && Math.abs(wl - len) < 0.1;
    const wd = cr.y - (close ? h : shelf.y + 5.6);
    const pull = clamp(wd - drop, -dt * 7, dt * 7);
    drop += pull;
    town.levers = [Math.sign(turn) * (Math.abs(d) > 0.02), Math.sign(pull) * (Math.abs(wd - drop) > 0.06)];
    return close && Math.abs(drop - wd) < 0.06;
  };
  const absent = () => tiles.find((o) => !order.includes(o));
  // send for the letters that are missing
  const send = () => {
    if (!shown || lift || whole > 0 || busy || !stage.late) return;
    if (still) {
      order = [...tiles];
      whole = 1;
      return settle();
    }
    lift = { o: absent(), held: false };
    town.heard('tick');
    town.crew?.makeRoom();
  };
  // the blast throws every letter over the roof. They come down in some other order, and Fetch puts that right
  const bang = () => {
    busy = false;
    if (!shown) return board.kick();
    if (!tiles.length) return;
    lift = null;
    order = mixed(++bangs).map((i) => tiles[i]);
    if (still) order = [...tiles];
    settle(13);
    whole = STAYS + 5;
    sort = still ? 0 : 3.4;
    if (fz) jump = { t: 0, dur: 2.6, up: 9 };
  };
  const sorted = () => {
    const i = order.findIndex((o, k) => o !== tiles[k]);
    if (i < 0) return party();
    const j = order.indexOf(tiles[i]);
    [order[i], order[j]] = [order[j], order[i]];
    settle(2.4);
    town.crew?.bark();
    sort = 0.62;
  };

  /* the sign of another app folds up from behind the shelf */
  const board = {
    app: null,
    mesh: null,
    up: 0,
    to: 0,
    v: 0,
    set(app) {
      this.next = app;
      this.to = 0;
      if (still || !this.mesh) this.swap();
    },
    swap() {
      if (this.next !== this.app) {
        if (this.mesh) this.mesh.geometry.dispose();
        this.app = this.next;
        if (this.app) {
          const g = signOf(this.app);
          if (this.mesh) this.mesh.geometry = g;
          else {
            this.mesh = town.show(g);
            this.mesh.position.copy(stage.sign);
          }
        }
      }
      this.to = this.app ? 1 : 0;
      this.v = 0;
      if (still) this.up = this.to;
    },
    kick() {
      this.to = 0;
      this.v = -4;
      this.next = this.app;
      this.rest = 2.6;
    },
    tick(dt) {
      if (!this.mesh) return;
      if (this.rest > 0) {
        this.rest -= dt;
        if (this.rest <= 0) this.swap();
      }
      const was = this.up;
      this.v += ((this.to ? 34 : -22) - this.v * 1.2) * dt;
      this.up += this.v * dt;
      if (this.up >= 1 && this.to) {
        this.up = 1;
        if (this.v > 1.2) {
          this.v *= -0.24;
          if (was < 0.97) {
            town.heard('clank');
            town.shake = Math.max(town.shake, 0.3);
            sparkle(A.copy(stage.sign).setY(stage.sign.y + 2), 30);
          }
        } else this.v = 0;
      }
      if (this.up <= 0 && !this.to) {
        this.up = this.v = 0;
        if (this.next !== this.app || !(this.rest > 0)) this.swap();
      }
      this.mesh.visible = this.up > 0.02;
      this.mesh.rotation.x = (clamp(this.up, 0, 1.04) - 1) * 1.62;
    },
  };
  const other = (app) => (spells(app) || !app ? null : app);
  board.set(other(apps.app));
  if (board.mesh) board.up = 1;
  apps.on(({ app }) => {
    shown = spells(app);
    lift = null;
    sort = whole = 0;
    dwell = -2;
    order = tiles.slice(0, first);
    settle(2.6, 0.05);
    board.set(other(app));
    town.heard('lever');
    town.crew?.turn();
    town.wake();
    // the words change when the sign has come down
    return still ? null : new Promise((done) => setTimeout(done, 320));
  });

  const craneTick = (dt) => {
    let hold = null;
    if (lift) {
      const { o } = lift;
      const to = slot(order.length);
      if (!lift.held) {
        const over = A.copy(o.position).setY(o.position.y + 0.65 * size);
        if ((hopT > 0.98 || !fz) && reach(over, dt * 1.9, over.y)) lift.held = true;
      } else {
        hold = o;
        if (reach(to, dt * 1.6, to.y + 1.33 * size)) {
          hold = null;
          o.position.copy(to);
          o.rotation.set(0, 0, 0);
          Object.assign(o.userData, { lie: false, thud: 1 });
          order.push(o);
          town.heard('tick');
          joy = Math.max(joy, 1);
          const next = absent();
          lift = next ? { o: next, held: false } : null;
          if (!next) {
            whole = STAYS;
            party();
          }
        }
      }
    } else {
      const idle = A.set(
        cr.x - 6.5 + Math.cos(town.t * 0.23) * 1.6,
        0,
        cr.z + 3 + Math.sin(town.t * 0.31) * 2,
      );
      reach(idle, dt * 0.5, shelf.y + 4.4);
      town.levers = [0, 0];
    }
    jib.rotation.y = ang;
    const [hx, hy, hz] = [cr.x + Math.cos(ang) * len, cr.y - drop, cr.z - Math.sin(ang) * len];
    const sway = Math.sin(town.t * 1.6) * 0.012 * drop;
    hook.position.set(hx + sway, hy, hz);
    rope.position.set(hx + sway / 2, hy + drop / 2, hz);
    rope.scale.set(1, drop, 1);
    rope.rotation.z = -sway / drop;
    if (hold) {
      hold.rotation.x = Math.min(0, hold.rotation.x + dt * 1.9);
      hold.position.set(hx + sway, hy - (1.33 + hold.rotation.x * 0.43) * size, hz);
    }
    return hold;
  };
  const tileTick = (dt, hold) => {
    for (const o of tiles) {
      const q = o.userData;
      const h = q.hop;
      if (h) {
        h.t += dt;
        const k = clamp(h.t / h.dur);
        o.position.lerpVectors(h.from, h.to, k).y += 4 * h.up * k * (1 - k);
        o.rotation.x = mix(h.a, h.b, k);
        o.rotation.z = Math.sin(k * Math.PI) * h.side;
        if (k >= 1) {
          q.hop = null;
          q.thud = 1;
          o.rotation.set(q.lie ? -Math.PI / 2 : 0, 0, 0);
          if (h.up > LOUD) {
            town.heard('tick');
            town.shake = Math.max(town.shake, 0.22);
            town.puff(o.position, 3, 2);
          }
        }
      }
      q.thud = Math.max(0, q.thud - dt * 2.6);
      const g = q.thud * Math.sin(q.thud * 9) * 0.22;
      o.scale.set(size * (1 + g * 0.5), size * (1 - g), size);
      if (q.hop || o === hold || q.lie) continue;
      const wag = joy > 0 ? Math.abs(Math.sin(town.t * 7 + o.position.x * 0.5)) * 0.5 * Math.min(1, joy) : 0;
      o.position.y = slot(0).y + wag - g * 1.1;
    }
  };
  // Fizz hops on each letter, rides it over, and drops it
  const from = stage.guest.clone();
  const fizzTick = (dt) => {
    const seat = lift?.o ?? null;
    if (seat !== perch) {
      perch = seat;
      from.copy(fz.position);
      hopT = 0;
    }
    hopT = Math.min(1, hopT + dt * 1.6);
    const j = Math.max(Math.min(1, joy), town.party);
    if (perch) B.copy(perch.position).add(A.set(0, (1.0 + perch.rotation.x * 0.35) * size, 0.2));
    else B.copy(stage.guest);
    fz.position.lerpVectors(from, B, still ? 1 : smooth(0, 1, hopT));
    fz.position.y +=
      Math.sin(hopT * Math.PI) * 2.6 * (hopT < 1) + (perch ? 0 : Math.abs(Math.sin(town.t * 6)) * 0.7 * j);
    let spin = 0;
    if (jump) {
      jump.t += dt;
      const k = clamp(jump.t / jump.dur);
      fz.position.y += 4 * jump.up * k * (1 - k);
      spin = k * TAU * 2;
      if (k >= 1) jump = null;
    }
    fz.rotation.z = Math.sin(town.t * 2.2) * 0.07 + Math.sin(town.t * 12) * 0.12 * j;
    fz.rotation.y = Math.sin(town.t * 0.6) * 0.35 - 0.1 + spin;
    // he belongs to his game, and steps off the roof while another one is shown
    const gone = shown ? 0 : 1;
    fz.userData.gone = still ? gone : mix(fz.userData.gone ?? gone, gone, 1 - Math.exp(-dt * 6));
    fz.scale.setScalar(1.05 * (1 - fz.userData.gone));
    fz.visible = fz.userData.gone < 0.98;
  };
  town.every((dt) => {
    joy = Math.max(0, joy - dt);
    if (!still && shown) {
      if (sort > 0) {
        sort -= dt;
        if (sort <= 0) sorted();
      } else if (whole > 0) {
        whole -= dt;
        if (whole <= 0) {
          order = tiles.slice(0, first);
          settle(3.4, 0.12);
          dwell = -3;
          joy = Math.max(joy, 1);
          town.crew?.goBack();
        }
      } else if (!lift && !busy && Math.abs(town.u - stop) < 0.3) {
        dwell += dt;
        if (dwell > WAITS) {
          dwell = 0;
          send();
        }
      }
    }
    board.tick(dt);
    const hold = craneTick(dt);
    tileTick(dt, hold);
    if (fz) fizzTick(dt);
  });

  town.word = {
    tiles,
    hook,
    fizz: fz,
    send,
    bang,
    get whole() {
      return order.length === tiles.length;
    },
    set busy(on) {
      busy = on;
    },
    cheer: (s) => (joy = Math.max(joy, s)),
    // something heavy rolls past x: whatever stands there falls over
    knock(x, reachX, lie = true) {
      const hit = tiles.filter(
        (o) => !o.userData.lie && !o.userData.hop && o.position.x < x && x - o.position.x < reachX,
      );
      for (const o of hit) hop(o, o.position, 9, 1.7, { turns: 1, side: (any() - 0.5) * 1.6, lie });
      if (board.up > 0.5 && board.to && x - stage.sign.x < reachX) {
        board.kick();
        board.rest = 9;
        return true;
      }
      return hit.length > 0;
    },
    nudge(o) {
      if (!o.userData.hop && !o.userData.lie && !lift?.held) hop(o, o.position, 2.6, 0.8, { turns: 1 });
      town.heard('tick');
      send();
    },
    sign: () => (board.up > 0.5 ? stage.sign : null),
    spin() {
      if (board.up >= 1) board.v = -2.4;
      town.heard('clank');
    },
  };
}
