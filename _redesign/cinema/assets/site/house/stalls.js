/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The house itself: the arch, the curtain, the cloth, two hundred people, and the engine that comes out of the picture and goes
// over all of them. What is played, how the camera goes, and what happens when somebody taps.
import { curtain, hall, plan, rear, seat } from './hall.js';
import { cloth } from './cloth.js';
import { crowd, dyes } from './crowd.js';
import { CHIMNEY, LAMP, LONG, engine, rod, running, wheel } from './engine.js';
import { DEEP, hanging, lens, placed, scenery } from './scenery.js';
import { shapes } from './mesh.js';
import { smoke } from './smoke.js';
import { sheet } from './sheet.js';
import { board } from './board.js';
import { GOLD } from './stuff.js';
import { chain, clamp, luck, mix, move, over, scale, smooth, step, through, turn } from './sums.js';

// Silent films were dyed: blue for the night, amber for lamplight, red for a fire. [shadow, light, how much light]
const DYE = {
  night: [[0.0, 0.02, 0.09], [0.42, 0.7, 1.0], 0.34], // prettier-ignore
  amber: [[0.09, 0.02, 0.0], [1.0, 0.68, 0.24], 0.3], // prettier-ignore
  fire: [[0.11, 0.0, 0.01], [1.0, 0.34, 0.12], 0.32], // prettier-ignore
  rose: [[0.08, 0.01, 0.06], [1.0, 0.5, 0.6], 0.32], // prettier-ignore
  sea: [[0.0, 0.05, 0.05], [0.4, 1.0, 0.76], 0.34], // prettier-ignore
};
const ORDER = ['night', 'amber', 'sea', 'fire', 'rose'];
const SHOT = 12.5; // seconds that one piece of film lasts
export const OPENING = 5.2;

export function stalls(w) {
  const { S, kit, s, fine } = w,
    upright = s.phone,
    r = plan(upright, true);
  const eye0 = [0, r.floor(r.eye) + 1.95, r.eye];
  const near = lens(r, eye0);
  const make = (draw, most) => {
    const b = shapes();
    draw(b);
    return most ? S.many(b, most) : S.still(b);
  };
  const own = { r, near, eye0 };
  const parts = {};
  let folk, rag, over_, drapes;
  const steam = smoke(fine ? 90 : 46), // in the hall
    played = smoke(fine ? 40 : 22); // in the film

  own.build = function* () {
    parts.hall = make((b) => hall(b, r, fine));
    yield;
    parts.rear = make((b) => rear(b, r, fine));
    yield;
    parts.set = make((b) => scenery(b, r, near, upright));
    yield;
    parts.engine = make((b) => engine(b, fine), 1);
    parts.wheel = make((b) => wheel(b, fine), 20);
    parts.rod = make((b) => rod(b), 4);
    parts.hang = [0, 1, 2, 3].map((i) => make((b) => hanging(b, i), 3));
    yield;
    parts.seat = make((b) => seat(b, fine), r.list.length);
    parts.seats = make((b) => seat(b, false, true), r.list.length);
    const front = Math.min(...r.list.map((q) => q.z));
    for (const q of r.list)
      (fine || q.z < front + 3.2 || q.z > r.eye - 5 ? parts.seat : parts.seats).add(
        chain(move(q.x, q.y - 0.02, q.z), turn('y', q.turn || 0)),
      );
    folk = own.folk = crowd(S, r.list, { fine, most: r.list.length });
    yield;
    rag = own.rag = cloth(S, r);
    over_ = sheet(kit, fine);
    drapes = [-1, 1].map((side) => {
      const b = shapes();
      curtain(b, r, fine, side, 1);
      return S.moving(b);
    });
  };
  const hang = (shut, sway) => {
    drapes.forEach((it, i) => {
      const b = shapes();
      curtain(b, r, fine, i ? 1 : -1, shut, sway, own.time);
      it.i8.set(new Int8Array(b.done().at));
      it.send();
    });
  };

  /* ---- what is played ---- */
  let shot = 0,
    at = 0, // seconds into this piece of film
    nose = -130, // metres that the engine is in front of the cloth; below 0 it is still in the picture
    ran = 0,
    speed = 0,
    drawn = -1,
    wind = 0,
    opened = -1,
    dye = DYE.night.map((q) => (q.length ? [...q] : q)),
    lit = 0;
  own.time = 0;
  own.open = 0; // seconds since the curtain began to move
  own.shut = 1; // the curtain
  own.lights = 1; // of the house, before the film begins
  const burns = Array.from({ length: 5 }, () => Object.assign([0, 0, 0, 0], { hot: 0, big: 1 }));

  // how far away it is in this shot, when nobody has scrolled
  const WAITS = 5.2; // metres behind the cloth, where it stands under the name
  const comes = (t) => (t < 6.4 ? WAITS + 150 * (1 - smooth(t / 6.4)) ** 1.9 : WAITS);
  // `place`: 'front' in the seats, 'back' behind the cloth, 'away' in another room, 'end' on the stage
  own.tick = (dt, v, { place = 'front', cheer = 0, eye } = {}) => {
    own.time += dt;
    own.open += dt;
    own.lights = own.landed ? 0 : 1 - smooth(own.open / 2.2);
    const o = own.open;
    at += dt;
    const film_ = place === 'away' || place === 'end'; // the film starts again when nobody is behind the cloth
    if (film_ !== own.film_) own.jump = true;
    own.film_ = film_;
    if (film_) v = 0;
    if (at > SHOT && v < 0.02) {
      at = 0;
      shot++;
      played.clear();
    }
    const want = DYE[ORDER[shot % ORDER.length]];
    // one frame is blue and the next one is amber, but never faster than the eye likes it
    dye = dye.map((q, i) => (q.length ? over(q, want[i], Math.min(1, dt * 2.4)) : mix(q, want[i], dt * 2.4)));
    // the engine: from far away to under the name, and with the page out of the cloth and over everybody
    const rest = -comes(at),
      aim =
        v < 0.24 ? mix(rest, 0.4, smooth(v / 0.24) ** 1.6) : 0.4 + ((v - 0.24) / 0.4) * (r.eye + LONG + 5);
    const before = nose;
    if (own.jump) nose = aim;
    else if (v < 0.015 && nose < 0 && nose > rest - 30 && nose < rest + 1) nose = rest;
    else nose += clamp((aim - nose) * Math.min(1, dt * 7), -70 * dt, 62 * dt);
    if (before < 0 && nose >= 0 && nose < 6 && !own.jump) w.noise('train');
    speed += ((nose - before) / Math.max(dt, 1e-3) - speed) * Math.min(1, dt * 9);
    ran += (nose - before) * (nose < 0 ? near(Math.max(0, -nose)).k : 1);
    own.nose = nose;
    if (place === 'away') return played.tick(dt);
    // curtain
    const shut = own.landed ? 0 : 1 - smooth((o - 0.35) / 2.0);
    own.shut = shut;
    wind = Math.max(wind * Math.exp(-dt * 0.9), clamp(speed / 26) * step(-1, 4, nose) * step(46, 20, nose));
    if (Math.abs(shut - opened) > 1e-4 || wind > 0.03) hang((opened = shut), wind);
    rag.tick(
      Math.min(dt, 0.05),
      nose,
      nose > 0 && nose < LONG + 3 ? mix(2.35, 1.9, clamp(nose / 3)) : 0,
      clamp(speed / 20) + 0.1,
    );
    // steam
    const stands = own.engineAt();
    const puff = (list, p, sideways, k, much) =>
      list.blow(p, sideways, { size: 0.34 * k, grow: 0.85 * k, life: 2.4, rise: 0.55 * k, thick: much });
    own.beat = (own.beat ?? 0) + dt * (0.9 + Math.min(5, Math.abs(speed) * 0.35));
    if (own.beat > 0.34) {
      own.beat = 0;
      const out = nose > -0.5 && nose < 50,
        list = out ? steam : played,
        k = out ? 1.25 : stands[0],
        c = through(stands, CHIMNEY);
      if (own.seen(c))
        puff(
          list,
          c,
          [0.5 * (luck(own.time) - 0.5), 2.6 * k, -Math.max(0, speed) * 0.12],
          k * 1.15,
          out ? 0.55 : 0.75,
        );
      if (nose > -24)
        for (const q of [-1, 1]) {
          const p = through(stands, [q * 1.35, 0.75, 0.05]);
          if (own.seen(p)) puff(list, p, [q * 2.3 * k, 0.12, 0.7 * k], k * 0.85, out ? 0.5 : 0.62);
        }
    }
    steam.tick(dt);
    played.tick(dt);
    // the burnt places grow and go out
    for (const b of burns) {
      if (b[2] <= 0) continue;
      if (b.hot > 0) {
        b.hot = Math.max(0, b.hot - dt / 2.6);
        b[2] += (b.big - b[2]) * Math.min(1, dt * 1.7);
      }
      b[3] = smooth(b.hot * 1.5) * smooth(b[2] / b.big / 0.35);
    }
    own.look = v;
    lit += ((nose > -0.2 && nose < 40 ? 1 : 0) - lit) * Math.min(1, dt * 6);
    const passed = step(r.eye - 3, r.eye + 8, nose);
    if (place === 'back' && nose > 60) return;
    folk.tick(dt, {
      engine: nose > -2 && nose < 60 ? { nose, tail: nose - LONG } : null,
      cheer,
      throws: cheer > 0.5 && !s.calm,
      to: place === 'end' ? eye : nose > 0 && nose < 30 ? [0, 4, Math.max(0, nose - 4)] : null,
      after: passed,
      eye: eye ?? eye0,
    });
    // the wind takes some of the hats
    if (nose > 0 && speed > 2)
      for (const q of folk.folk)
        if (
          !q.box &&
          before < q.z + 1 &&
          nose >= q.z + 1 &&
          luck(q.i * 1.37 + shot) > 0.6 &&
          Math.abs(q.x) < 4.2
        )
          folk.lose(q, [
            Math.sign(q.x || 1) * (1.4 + 2 * luck(q.i)),
            3 + 2.4 * luck(q.i + 4),
            2.4 + 2 * luck(q.i + 2),
          ]);
    own.jump = false;
  };
  own.seen = (p) => p[2] < r.eye + 4;
  own.parts = parts;
  // where the engine stands, as a matrix
  own.steam = steam;
  own.engineAt = () => {
    if (nose < 0) {
      const q = near(-nose);
      return chain(move(0, q.y(0.24), q.z), scale(q.k));
    }
    const up = 0.15 * Math.max(0, nose - 1.5) + 0.02 * Math.sin(ran * 2.4);
    return chain(
      move(0, r.low + 0.24 + up, nose),
      turn('x', -0.13 * smooth(nose / 5)),
      turn('z', 0.012 * Math.sin(ran * 1.7)),
    );
  };

  /* ---- the light ---- */
  const cream = [1.0, 0.95, 0.84];
  own.values = (cam) => {
    const e = own.engineAt(),
      out = nose > -0.3 && nose < 60,
      under = out && nose > 8,
      lamp = through(e, [0, LAMP[1], 1.6]);
    return {
      rows: cam.rows,
      eye: cam.eye,
      bright: 1,
      tiles: w.tiles,
      film: w.film,
      lampC: [0, (r.low + r.top) / 2, 0],
      lampU: [r.a, 0, 0],
      lampV: [0, (r.top - r.low) / 2, 0],
      lampN: [0, 0, 1],
      lampK: [17 * (1 - 0.86 * own.shut), 0.35, w.film.fuzz, 0.42], // most of it stays behind the curtain
      spot: under
        ? nose > r.eye + 8
          ? [0.6, eye0[1] + 2.2, r.eye - 1.5, 15] // the door at the back is open, and lights everybody who looks round
          : [...through(e, [0, -0.7, -6.7]), 11]
        : out
          ? [...lamp, 9]
          : own.lights > 0.004
            ? [0, r.stage + 0.1, 3.1, 17] // the lamps along the edge of the stage, on the closed curtain
            : [-r.a * 0.62, r.stage + 1.9, 3.5, 4.2],
      // the fire in it lights everybody that it goes over
      spotK: under
        ? nose > r.eye + 8
          ? [1, 0.76, 0.5, 3.2 * step(r.eye + 8, r.eye + 14, nose)]
          : [1, 0.36, 0.1, 5 * lit * step(8, 15, nose) * step(r.eye + 8, r.eye + 5, nose)]
        : out
          ? [1, 0.82, 0.5, 5.5 * lit * step(8.4, 6, nose)]
          : own.lights > 0.004
            ? [1, 0.62, 0.3, 4.6 * own.lights]
            : [1, 0.6, 0.26, 2.4 * smooth((own.open - 2.2) / 1.5)],
      above: dye[1].map((q, i) => 0.012 + 0.05 * q + [0.12, 0.072, 0.05][i] * own.lights),
      below: over([0.12, 0.062, 0.026], dye[1], 0.05).map((q, i) => q + [0.2, 0.1, 0.045][i] * own.lights),
      haze: [cam.z[2] < 0 && cam.eye[2] > 0.3 ? 0.006 : 0.012, 0.9, 0.35, 0],
      throwA: [...r.lens, 2.6],
      hole: rag.hole(),
      dyes,
      grade: [0, 0, 0, 0, 0, 0, 0, 0],
    };
  };
  // the lamps of the studio, for the scenery
  const studio = (rows, eye, grey) => ({
    rows,
    eye,
    bright: 1,
    tiles: w.tiles,
    film: w.film.soft,
    lampC: [0, 9, 9],
    lampU: [7, 0, 0],
    lampV: [0, 3, 0],
    lampN: [0, -0.24, -0.97],
    lampK: [5.2, 0, 0, 0.12],
    spot: [...through(own.engineAt(), [0, LAMP[1], 1.8]), 7],
    spotK: [1, 0.85, 0.55, 2.2],
    above: [0.24, 0.24, 0.28],
    below: [0.2, 0.17, 0.16],
    haze: [0.004, 0.2, 0.5, 0],
    throwA: [0, 0, 0, 0],
    hole: [0, 0, 0, 0],
    dyes,
    grade: grey ? [...dye[0], 1, ...dye[1], dye[2]] : [0, 0, 0, 0, 0, 0, 0, 0],
  });
  own.studio = (cam) => ({
    ...studio(cam.rows, cam.eye, false),
    throwA: [...r.lens, 1.7],
    hole: rag.hole(),
    // a lamp over the head of whoever looks at the cloth from behind
    ...(cam.z[2] < 0 ? { spot: [-2.4, 7.4, -13.5, 15], spotK: [1, 0.83, 0.6, 3.4] } : {}),
  });
  own.dye = () => dye[1];
  function trainOn(how) {
    const e = own.engineAt();
    parts.engine.n = parts.wheel.n = parts.rod.n = 0;
    parts.engine.add(e);
    running(e, ran, (what, m) => parts[what].add(m));
    for (const k of ['engine', 'wheel', 'rod']) S.draw(parts[k], how);
  }
  function sceneryOn() {
    S.draw(parts.set);
    const t = own.time,
      wide = r.a * 2;
    for (const it of parts.hang) it.n = 0;
    parts.hang[0].add(
      placed(
        -DEEP + 2.2,
        r.a * 0.46 + 0.04 * Math.sin(t * 0.7),
        near(400).y(0) + (upright ? 5.7 : 7.4) + 0.1 * Math.sin(t * 0.9), // below the name, where there is room
        2.5,
      ),
    );
    [
      [1, -0.62, upright ? 5.6 : 6.1, 3.4, -DEEP + 1.4, 0.13],
      [2, 0.16, 4.7, 4.2, -DEEP + 1.9, 0.2],
      [3, 0.7, 7.9, 3.6, -DEEP + 0.9, 0.09],
      [1, 0.05, 8.4, 2.8, -DEEP + 1.1, 0.11],
    ].forEach(([i, x, y, size, z, v]) => {
      const X = ((((x * 0.5 + 0.5 + (t * v) / (wide * 2)) % 1) + 1) % 1) * wide * 2 - wide;
      parts.hang[i].add(placed(z, X, near(400).y(0) + y, size));
    });
    for (const it of parts.hang) S.draw(it);
  }

  /* ---- the small picture ---- */
  own.play = (name, force) => {
    const n = Math.floor(own.time * 16);
    if (n === drawn && !force) return;
    drawn = n;
    const lamp = through(own.engineAt(), LAMP),
      wide = r.a * 2,
      high = r.top - r.low;
    // on the cloth, from 0 to 1
    const k = eye0[2] / Math.max(0.5, eye0[2] - lamp[2]),
      lx = (eye0[0] + (lamp[0] - eye0[0]) * k + r.a) / wide,
      ly = (eye0[1] + (lamp[1] - eye0[1]) * k - r.low) / high;
    const d = Math.max(0, -nose),
      size = near(d).k * 0.036 + 0.004,
      still_ = nose < 0 ? 1 : 0;
    const o = own.open,
      land = own.landed ? 1 : 0.55 + 0.45 * smooth((o - 0.2) / 0.9);
    const bw = 0.455,
      bh = (bw * wide * name.high) / high;
    own.nameBox = [0.5, 1 - bh - 0.045, bw, bh];
    w.film.play({
      eye: eye0,
      scene(rows) {
        S.light(studio(rows, eye0, true), true);
        sceneryOn();
        if (nose < 14) trainOn();
        played.put(w.P);
        w.P.draw(
          { eye: eye0, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] },
          { ...studio(rows, eye0, true), above: over([0.3, 0.3, 0.3], dye[1], 0.7) },
          true,
        );
      },
      name: name.t,
      box: own.nameBox,
      show: [land * (0.96 + 0.04 * Math.sin(own.time * 9)), (1 - land) * 0.9, 0.0, own.time],
      lamp: [lx, ly, size, still_ * (0.55 + 0.45 * step(90, 10, d))],
      ink: cream,
      burn: burns.flatMap((b) => b.slice(0, 4)),
    });
  };

  /* ---- where the visitor is ---- */
  own.view = (v) => {
    const { W, H } = s,
      f = upright
        ? Math.min((W / (2 * r.a)) * r.eye * 0.985, H * 1.02)
        : Math.min((W / (2 * r.wide)) * r.eye * 1.02, H * 1.28);
    const horizon = H * (upright ? 0.6 : 0.69);
    // down behind the seat when it comes, and then up and after it
    const comes_ = step(2, 13, nose) * step(r.eye + LONG + 4, r.eye + LONG - 6, nose),
      shake = clamp(speed / 14) * step(-3, 6, nose) * step(48, 24, nose),
      t = own.time * 31;
    const go = smooth((v - 0.56) / 0.3),
      through_ = smooth((v - 0.72) / 0.28);
    const z = mix(r.eye, 0.4, go) - 2.4 * through_,
      y = mix(eye0[1] - 0.16 * comes_, rag.mid[1] - 0.2, smooth(go * 1.3)) - 1.1 * through_;
    const at_ = [0.05 * shake * Math.sin(t), y + 0.05 * shake * Math.sin(t * 1.27), z];
    // only a little: the backs of everybody who ducks have to stay in the picture
    const pitch = (upright ? 0.2 : 0.07) * step(9, 19, nose) * comes_ * (1 - go);
    const to = [0, at_[1] + Math.sin(pitch) * 10, z - Math.cos(pitch) * 10];
    return { at: at_, to, f, lift: mix(H / 2 - horizon, 0, go), roll: 0.012 * shake * Math.sin(t * 0.7) };
  };

  // out of the lens, down along the light over everybody's heads, and onto the stage. Looking back all the time
  own.last = (v) => {
    const { W, H } = s,
      k = smooth(v / 0.86),
      f = upright ? Math.min(W * 1.12, H * 0.62) : Math.min(W * 0.62, H * 0.98),
      t = own.time;
    const from = [0, r.lens[1] - 0.5, r.deep - 6.4],
      to = [0.05 * Math.sin(t * 0.4), r.stage + (upright ? 2.15 : 1.5), 1.05],
      at_ = [to[0] * k, mix(from[1], to[1], k ** 0.8) - 1.2 * Math.sin(k * Math.PI), mix(from[2], to[2], k)];
    const down = 0.42 * (1 - k) * smooth(v * 5);
    // the lens stays at this height of the window, with the name above it
    const star = H * (upright ? 0.285 : H < 480 ? 0.5 : 0.385),
      rises = (f * (r.lens[1] - to[1])) / (r.lens[2] - to[2]);
    return {
      at: at_,
      to: [at_[0] * 0.4, at_[1] - down * 10, at_[2] + 10],
      f,
      lift: (H / 2 - rises - star) * k,
      aside: w.aside(4) * k,
      roll: 0,
    };
  };
  own.draw = (cam, end) => {
    const frame = own.values(cam),
      inside = cam.eye[2] < 0.3 && !end,
      ahead = !inside || cam.z[2] < 0;
    S.light(frame);
    if (ahead) {
      S.draw(parts.hall);
      if (end || inside) S.draw(parts.rear);
      for (const it of drapes) S.draw(it);
      S.draw(parts.seat);
      S.draw(parts.seats);
      folk.put(cam, { fineTo: fine ? 9 : 4.6, wide: (0.5 * s.W) / cam.f });
      folk.draw();
    }
    if (rag.torn || inside) {
      S.light({ ...own.studio(cam), film: w.film.soft });
      sceneryOn();
      S.light(frame);
    }
    if (!end)
      over_(rag.it, {
        rows: cam.rows,
        eye: cam.eye,
        bright: 1,
        film: w.film,
        lens: r.lens,
        cloth: [0, (r.low + r.top) / 2, r.a, (r.top - r.low) / 2],
        look: [1.3, 0.8, 0.85, 0],
        above: frame.above,
      });
    if (nose > -0.4 && nose < r.eye + LONG + 3) {
      // over your head it goes in its own steam. The faster it goes, the thicker, so that fire and axles do not blink
      const over1 = step(r.eye - 4, r.eye + 1, nose);
      if (over1) S.light({ ...frame, haze: [frame.haze[0] + over1 * (0.05 + 0.5 * step(0.25, 1.2, Math.abs(s.speed))), mix(0.9, 0.4, over1), 0.35, 0] }); // prettier-ignore
      trainOn();
    }
  };
  own.after = (cam) => {
    const frame = own.values(cam);
    if (cam.eye[2] > 0.5)
      w.beam.draw({
        rows: cam.rows,
        eye: cam.eye,
        film: w.film,
        bright: 1,
        how: [0.011 * (1 - 0.55 * own.shut), own.time, w.film.fuzz * 0.4, 1],
      });
    steam.put(w.P);
    w.P.draw(cam, frame);
  };

  // the programme: the words of the first stop are printed on it
  const paper = board(S, (b, W, H, px) => {
    const e = 9 / px,
      P = { c: [0.98, 0.93, 0.8], gloss: 0.16, soft: 0.1 };
    b.box(0, 0, -0.004, W, H, 0.006, P, 0.002);
    for (const [k, t] of [
      [1, 2.4 / px],
      [1.75, 1.1 / px],
    ])
      // prettier-ignore
      for (const q of [-1, 1]) {
        b.box(0, q * (H / 2 - e * k), 0.0006, W - e * k * 2, t, 0.001, { ...GOLD, metal: 0.4, c: [0.75, 0.42, 0.12] }, 0);
        b.box(q * (W / 2 - e * k), 0, 0.0006, t, H - e * k * 2, 0.001, { ...GOLD, metal: 0.4, c: [0.75, 0.42, 0.12] }, 0);
      }
  });
  own.paper = (cam, box) =>
    paper.put(cam, box, 0.9, cam.f, {
      above: [1.25, 1.14, 0.96],
      below: [1.0, 0.9, 0.74],
      lampK: [0, 0, 0, 1],
      spotK: [0, 0, 0, 0],
      throwA: [0, 0, 0, 0],
      haze: [0, 0, 0, 0],
    });

  // a tap: on somebody, and his hat goes up; on the cloth, and the film sticks and burns there
  own.tap = (px, py, cam) => {
    const who = folk.under(cam, px, py);
    if (who) {
      folk.lose(who, [0.4 * (luck(who.i) - 0.5), 5.4, 0]);
      folk.knock(who.x, who.z);
      return w.noise('hat');
    }
    const d = cam.ray(px, py),
      k = -cam.eye[2] / d[2];
    if (k < 0) return;
    const q = [(cam.eye[0] + d[0] * k + r.a) / (r.a * 2), (cam.eye[1] + d[1] * k - r.low) / (r.top - r.low)];
    if (q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1) return folk.knock(0, r.first + 3);
    own.burn(q);
    w.noise('burn');
    folk.knock(cam.eye[0] + d[0] * k, r.first, 1.4);
  };
  // from the stage: a wave of hats, from where it was tapped
  own.hats = (px, py, cam) => {
    const who = folk.under(cam, px, py) ?? folk.folk[Math.floor(luck(own.time) * r.stalls)];
    folk.knock(who.x, who.z, 3);
    w.noise('hat');
  };
  own.burn = (q) => {
    const b = burns.reduce((a, c) => (c.hot + c[2] < a.hot + a[2] ? c : a));
    b[0] = q[0];
    b[1] = q[1];
    b[2] = 0.004;
    b.big = 0.085 + 0.05 * luck(own.time);
    b.hot = 1;
  };
  own.settle = (v) => {
    shot = s.shot ?? shot;
    dye = DYE[ORDER[shot % ORDER.length]].map((q) => (q.length ? [...q] : q));
    own.landed = true;
    own.open = Math.max(own.open, OPENING + 4);
    own.jump = true;
    at = 8.2;
    rag.heal();
    if (s.openAt) return own.again();
    if (v > 0.32 && v <= 1)
      for (let i = 0; i < 90; i++) rag.tick(1 / 60, i / 3, i < 50 ? 2.3 : 0, i < 40 ? 0.8 : 0.1);
    steam.clear();
    played.clear();
    folk.settle();
  };
  own.again = () => {
    own.landed = false;
    own.shut = own.lights = 1;
    burns.forEach((b) => ((b[2] = 0), (b.hot = 0)));
    rag.heal();
    steam.clear();
    folk.settle();
    own.open = 0;
    own.landed = false;
    at = 0;
    shot = 0;
    nose = -160;
    opened = -1;
  };
  return own;
}
