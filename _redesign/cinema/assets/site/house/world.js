/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole house: what it is made of, who is in it, and the light of what is played. stage.js calls tick(dt) and show().
//
// There is one lamp, and it is a small picture (film.js). It is drawn first, sixteen times a second. Then the place that the
// visitor is in, lit by that picture: the seats and the stage (stalls.js), behind the cloth (studio.js), where the film is cut
// (bench.js), and the projection room (booth.js).
import { card } from '../stage/card.js';
import { ahead } from '../stage/ahead.js';
import { level } from '../stage/levels.js';
import { caughtUp, sceneRatio } from '../surface.js';
import { solid } from './solid.js';
import { tiles } from './tiles.js';
import { film, lettering } from './film.js';
import { beam } from './beam.js';
import { puffs } from './puffs.js';
import { rays } from './rays.js';
import { camera } from './eye.js';
import { crew } from './crew.js';
import { sheet } from './sheet.js';
import { stalls } from './stalls.js';
import { studio } from './studio.js';
import { bench } from './bench.js';
import { booth } from './booth.js';
import { strip } from './strip.js';
import { iris } from './iris.js';
import { canLook, look } from './look.js';
import { board } from './board.js';
import { DARKWOOD, GOLD } from './stuff.js';
import { clamp, mix, over, smooth, step } from './sums.js';

const DOTS = { full: 2600000, light: 430000, still: 520000 }, // of the canvas
  FILM = { full: 1024, light: 448, still: 512 }; // how wide the small picture is
const WARM = [0, 0.3, 0.45, 0.7, 0.9, 1, 1.4, 2, 2.4, 3, 3.3, 3.6, 3.9, 4];
const LEAVES = 3.42; // here the lens is, and behind it the house

export async function world(canvas, s) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    depth: true,
    powerPreference: level.now === 'full' ? 'high-performance' : 'low-power',
  });
  if (!gl) return null;
  const kit = card(gl),
    weak = level.now !== 'full',
    fine = !weak && canLook(gl),
    next = ahead();
  const noise = (name) => !s.still && document.dispatchEvent(new CustomEvent('noise', { detail: name }));
  const w = { s, gl, kit, fine, weak, noise, S: solid(kit, { fine, weak }) },
    finish = fine ? look(kit) : null;
  const { S } = w;
  w.P = puffs(kit, weak ? 80 : 150, fine);
  w.crew = crew(S, fine);
  const throw_ = sheet(kit, fine);
  let house,
    set,
    cutting,
    room,
    name,
    wipe,
    blades,
    ended = 0;

  /* ---- where the visitor is ---- */
  const place = (u) =>
    u < 1.5 ? (u < 0.8 ? 'front' : 'back') : u < 2.5 ? 'bench' : u < LEAVES ? 'booth' : 'end';
  function eye() {
    const { u } = s,
      now = place(u);
    let q;
    if (now === 'front') q = house.view(u);
    else if (now === 'back') {
      q = set.view(Math.max(0, u - 1));
      if (u < 1) {
        // through the hole, and round
        const from = house.view(0.8),
          k = smooth((u - 0.8) / 0.2),
          way = [q.to[0] - q.at[0], q.to[1] - q.at[1], q.to[2] - q.at[2]],
          far = Math.hypot(...way),
          a = mix(0, Math.PI + Math.atan2(-way[0], way[2]), k),
          up = mix(0, way[1] / far, k);
        const at = over(from.at, q.at, k);
        at[0] += 1.1 * Math.sin(k * Math.PI);
        q = { at, to: [at[0] + Math.sin(a) * 10, at[1] + up * 10, at[2] - Math.cos(a) * 10], f: mix(from.f, q.f, k), lift: mix(from.lift, q.lift, k), aside: (q.aside ?? 0) * k, roll: from.roll }; // prettier-ignore
      }
    } else if (now === 'bench') q = cutting.view(u - 2);
    else if (now === 'booth') q = room.view((u - 3) / (LEAVES - 3) > 0 ? (u - 3) / (LEAVES - 3) : u - 3);
    else q = house.last((u - LEAVES) / (4 - LEAVES));
    return Object.assign(camera({ ...q, W: s.W, H: s.H }), { f: q.f });
  }
  const over_ = (i) => {
    const stop = s.stops[i],
      top = stop.from + stop.box[1] - s.y;
    return top < s.H && top + stop.box[3] > 0 ? [stop.box[0], top, stop.box[2], stop.box[3]] : null;
  };

  // the front of the stage, with the last words on it
  const boards = board(S, (b, W, H, px) => {
    const e = 10 / px;
    b.box(0, 0, -0.03, W, H, 0.03, { ...DARKWOOD, c: [0.24, 0.1, 0.09], us: 3, vs: 3 }, 0.004);
    for (const q of [-1, 1]) {
      b.box(0, q * (H / 2 - e * 0.3), 0.004, W + e, e * 0.6, 0.02, GOLD, 0.003);
      b.box(q * (W / 2 - e * 0.3), 0, 0.004, e * 0.6, H, 0.02, GOLD, 0.003);
    }
  });

  // the room that the page leaves for the picture: [left, top, width, height] in the window, now. Where the words stand beside
  // it, it stays in the window for as long as the stop does
  w.play = (i) => {
    const stop = s.stops[i],
      [x, y, W, H] = stop.play,
      top = stop.from - s.y;
    if (!s.beside) return [x, top + y, W, H];
    const stuck = top > 0 ? top : Math.min(0, top + stop.high - s.H);
    return [x, stuck + s.H * 0.14, W, s.H * 0.72];
  };
  w.aside = (i) => (s.beside ? s.stops[i].play[0] + s.stops[i].play[2] / 2 - s.W / 2 : 0);
  const own = {
    gl,
    busy: false,
    size() {
      s.sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
      canvas.width = Math.round(s.W * s.sharp);
      canvas.height = Math.round(s.H * s.sharp);
    },
    sized() {
      for (const stop of s.stops) {
        const b = stop.el.getBoundingClientRect(),
          box = (el) => {
            const a = el?.getBoundingClientRect();
            return a ? [a.left, a.top - b.top, a.width, a.height] : [0, 0, s.W, s.H * 0.5];
          };
        stop.box = box(stop.el.querySelector('.words'));
        stop.play = box(stop.el.querySelector('[data-play]'));
      }
    },
    async ready(u, all) {
      next.go(u);
      if (all) next.now();
      else await next.hurry();
      await caughtUp(gl);
    },
    async all() {
      const { loading } = window;
      if (s.still || !loading?.on) return;
      // every place once, as large as a stamp: after this the card has seen everything
      const was = s.u;
      stamp = true;
      for (const u of WARM) {
        if (!loading.on) break;
        s.u = u;
        house.settle(clamp(u));
        own.tick(0.016);
        own.show();
        loading.to(0.7 + (0.3 * WARM.indexOf(u)) / WARM.length);
        await new Promise((go) => setTimeout(go));
      }
      stamp = false;
      s.u = was;
      ended = 0;
      house.settle(clamp(was));
      if (scrollY < 20) house.again();
      loading.to(1);
    },
    // the page can be scrolled from now on
    opened() {
      if (!s.still && scrollY < 20) house.again();
    },
    before() {
      if (!s.still && scrollY < 20) house.again();
    },
    again: () => house.again(),
    settle() {
      house.settle(clamp(s.u));
      set.toys.settle();
      ended = s.u > 3.8 ? 3 : 0;
      house.folk.party = ended;
    },
    tick(dt) {
      const { u } = s,
        now = place(u);
      w.cam = eye();
      if (!ended && now === 'end' && u > 3.72) noise('cheer');
      ended = now === 'end' && u > 3.72 ? ended + dt : 0;
      house.tick(dt, clamp(u), {
        place: now === 'bench' || now === 'booth' ? 'away' : now,
        cheer: now === 'end' ? step(3.72, 3.8, u) : 0,
        eye: w.cam.eye,
      });
      if (now === 'back' || (u > 0.7 && u < 1.5)) set.tick(dt, u - 1);
      if (u > 1.2 && u < 2.7) cutting.tick(dt);
      if (u > 2.4 && u < LEAVES) room.tick(dt);
      stand += dt;
    },
    show() {
      const { u } = s,
        now = place(u),
        cam = (w.cam = eye());
      house.play(name, s.still);
      if (finish) finish.begin(canvas.width, canvas.height);
      else gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, stamp ? 64 : canvas.width, stamp ? 96 : canvas.height);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(0.012, 0.006, 0.014, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      w.crew.start();
      const frame = house.values(cam);
      if (now === 'front' || now === 'end') {
        house.draw(cam, now === 'end');
        house.after(cam);
        if (now === 'end') lettersInSmoke(cam);
      } else if (now === 'back') {
        house.draw(cam);
        S.light(house.studio(cam));
        set.draw(cam);
        w.crew.draw();
        house.after(cam);
      } else if (now === 'bench') {
        S.light(cutting.values(cam, frame));
        cutting.draw(cam);
        w.crew.draw();
      } else {
        const light = room.values(cam, frame);
        S.light(light);
        room.draw(cam);
        w.crew.draw();
        room.gate(throw_, light);
      }
      gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      let at;
      if (now === 'front' && (at = over_(0))) peek(cam, at, frame);
      if (now === 'back' && (at = over_(1))) (S.light(house.studio(cam)), set.board(cam, at));
      if (now === 'bench' && (at = over_(2))) (S.light(cutting.values(cam, frame)), cutting.board(cam, at));
      if (now === 'booth' && (at = over_(3))) (S.light(room.values(cam, frame)), room.board(cam, at));
      if (now === 'end' && (at = over_(4))) bow(cam, at, frame);
      // from one place to the next
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const k = (u - 1.2) / 0.6;
      if (k > 0 && k < 1) wipe.draw(k, frame);
      const shut = (from, mid, to) => (u < mid ? step(from, mid, u) : 1 - step(mid, to, u));
      const star = now === 'end' ? cam.see(house.r.lens) : null,
        k1 = star ? step(LEAVES, LEAVES + 0.09, u) : 0;
      if (star)
        for (const [i, L] of [s.W, s.H].entries()) star[i] = mix(L / 2, clamp(star[i], L * 0.2, L * 0.8), k1);
      blades.draw(
        Math.max(shut(2.36, 2.5, 2.64), shut(LEAVES - 0.08, LEAVES, LEAVES + 0.09)),
        frame,
        star ?? undefined,
      );
      finish?.end(0.16, stand);
    },
    tap(x, y) {
      const now = place(s.u);
      if (now === 'front') house.tap(x, y, w.cam);
      else if (now === 'back') set.tap(x, y);
      else if (now === 'bench') cutting.tap(x, y);
      else if (now === 'booth') room.tap();
      else house.hats(x, y, w.cam);
    },
    press() {},
    change() {
      set.change();
    },
    tapped(stop) {
      const i = s.stops.findIndex((q) => q.el === stop);
      own.tap(s.W * (i ? 0.5 : 0.36), s.H * (i === 4 ? 0.45 : i ? 0.3 : 0.52));
    },
    leave() {
      if (gl.isContextLost()) return;
      w.P.putAway();
      finish?.putAway();
      w.beam?.putAway();
      w.film?.putAway();
      S.putAway();
      kit.putAway();
    },
  };
  let stand = 0,
    stamp = false;
  // the last picture: the name as light in the smoke, and the lens that it comes from
  function lettersInSmoke(cam) {
    const [x, y, far] = cam.see(house.r.lens);
    if (far < 0.5) return;
    const k = step(LEAVES + 0.16, 3.94, s.u),
      half = s.beside ? Math.min(s.stops[4].play[2] * 0.66, s.H * 0.47) : Math.min(s.W * 0.64, s.H * 0.79),
      up = w.rays.shape;
    const where = [(x / s.W) * 2 - 1, 1 - (y / s.H) * 2, (half * 2) / s.W, (half * 2) / up / s.H];
    w.rays.draw(where, {
      much: [mix(0.25, 1.25, k), stand, k, up],
      ink: [1, 0.93, 0.78],
      dye: house.dye(),
      bright: 1,
    });
  }
  // the two of them sit in the row before you, and watch, and look round to see whether you have noticed
  function peek(cam, at, frame) {
    const near = house.nose > -3 ? 1 : 0; // down!
    hid += (near - hid) * 0.2;
    if (s.still) hid = near;
    const k = 1.15 / cam.f,
      size = Math.min(s.W * 0.33, s.H * 0.17) * k,
      t = stand,
      turned = smooth(Math.sin(t * 0.55) * 3 - 0.4),
      other = smooth(Math.sin(t * 0.55 + 2.4) * 3 - 0.6);
    S.light({
      ...frame,
      spot: [cam.eye[0] - 0.8, cam.eye[1] + 1.4, cam.eye[2] + 0.6, 5],
      spotK: [1, 0.8, 0.6, 1.2],
    });
    w.crew.start();
    w.crew.botch({ matrix: by(on(cam, at[0] + at[2] * 0.17, at[1] + (size / k) * (0.62 + 0.8 * hid), 1.15), Math.PI - turned * 2.7, size), arms: [[-0.05, 0.2, 0.1], [0.05, 0.2, 0.1]], look: [0.3 * turned, 0.1], blink: blink(t) }); // prettier-ignore
    w.crew.fetch({ matrix: by(on(cam, at[0] + at[2] * 0.82, at[1] + (size / k) * (0.5 + 0.8 * hid), 1.15), Math.PI + other * 2.8, size * 1.05), sit: 1, look: [-0.3 * other, 0.12, 0.1 * Math.sin(t)], flap: 0.2 * Math.sin(t * 3), blink: blink(t + 1.3) }); // prettier-ignore
    w.crew.draw();
    gl.clear(gl.DEPTH_BUFFER_BIT);
    S.light(frame);
    house.paper(cam, at);
  }
  let hid = 0;
  const blink = (t) => (t % 3.9 < 0.13 ? 1 : 0),
    on = (cam, px, py, deep) => {
      const p = cam.put(px, py, deep),
        { x: X, y: Y, z: Z } = cam;
      return [X[0], Y[0], Z[0], p[0], X[1], Y[1], Z[1], p[1], X[2], Y[2], Z[2], p[2]];
    },
    // turned by a, and as large as z
    by = (m, a, z) => {
      const c = Math.cos(a) * z,
        q = Math.sin(a) * z;
      return [m[0] * c - m[2] * q, m[1] * z, m[0] * q + m[2] * c, m[3], m[4] * c - m[6] * q, m[5] * z, m[4] * q + m[6] * c, m[7], m[8] * c - m[10] * q, m[9] * z, m[8] * q + m[10] * c, m[11]]; // prettier-ignore
    };
  // Botch and Fetch, who did all this, take a bow at the edge of the stage
  function bow(cam, at, frame) {
    S.light(frame);
    boards.put(cam, at, 1.6, cam.f, {
      above: [0.7, 0.62, 0.55],
      below: [0.5, 0.42, 0.34],
      haze: [0, 0, 0, 0],
      throwA: [0, 0, 0, 0],
      lampK: [0, 0, 0, 1],
    });
    w.crew.start();
    const k = 1.6 / cam.f,
      size = Math.min(at[2] * 0.3, s.H * 0.17) * k,
      low = Math.max(0, Math.sin(stand * 1.4)) ** 2 * 0.7;

    w.crew.botch({ matrix: by(on(cam, at[0] + at[2] * 0.15, at[1] + 2, 1.6), 0.35, size), lean: low * 0.8, arms: [[-0.16, 0.1 - low * 0.3, 0.16], [0.12, -0.12, 0.2 * low]], look: [0.2, 0.05], blink: blink(stand) }); // prettier-ignore
    w.crew.fetch({ matrix: by(on(cam, at[0] + at[2] * 0.87, at[1] + 2, 1.6), -0.45, size), sit: 1 - low, look: [-0.2, 0.1 - low * 0.4, 0.12], wag: Math.sin(stand * 11) * 0.6, blink: blink(stand + 1.3) }); // prettier-ignore
    S.light({
      ...frame,
      above: [0.5, 0.44, 0.4],
      below: [0.34, 0.22, 0.12],
      haze: [0, 0, 0, 0],
      throwA: [0, 0, 0, 0],
      spot: [cam.eye[0], cam.eye[1] + 1.4, cam.eye[2] - 0.6, 6],
      spotK: [1, 0.86, 0.66, 1.6],
    });
    w.crew.draw();
  }

  house = stalls(w);
  set = studio(w, house);
  cutting = bench(w);
  room = booth(w);
  wipe = strip(w, throw_);
  blades = iris(w);
  w.beam = beam(kit, house.r, fine);
  w.film = film(kit, house.r, FILM[level.now]);
  w.rays = rays(kit, fine);
  const steps = async (work) => {
    let q;
    do {
      q = work.next();
      await new Promise((go) => setTimeout(go));
    } while (!q.done);
    return q.value;
  };
  const to = (x) => window.loading?.to(x);
  to(0.05);
  w.tiles = await steps(tiles(kit));
  to(0.3);
  name = await steps(lettering(kit));
  to(0.36);
  for (const [i, part] of [house, set, cutting, room].entries()) {
    await steps(part.build());
    to([0.5, 0.56, 0.6, 0.64][i]);
  }
  await kit.ready();
  w.rays.make(name, 1.15);
  return own;
}
