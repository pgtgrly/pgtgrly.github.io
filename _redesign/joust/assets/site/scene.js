/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, mix, sin, cos, PI, TAU, max, min } from './paintbox.js';
import { loaded } from './faces.js';
import { apps } from './apps.js';
import { drive } from './drive.js';
import { camera, sunCamera, times, axis } from './eye.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tiles } from './tile.js';
import { shade } from './shade.js';
import { solids } from './solids.js';
import { field } from './field.js';
import { armoury, TENT, FORGE, ANVIL } from './armoury.js';
import { crew, botch, fetch, L, LIMBS } from './crew.js';
import { riders, pose, PARTS } from './riders.js';
import { bodies } from './bodies.js';
import { land } from './land.js';
import { folk } from './folk.js';
import { flags } from './flags.js';
import { chips } from './chips.js';
import { boards } from './boards.js';
import { evening, NIGHT, FLAME, fromNight } from './evening.js';
import { playing } from './playing.js';
import { helmet, SLIT } from './helmet.js';
import { holes } from './letters.js';
import { nameRows } from './words.js';
import { place, BANG, LAST, WIPE } from './path.js';

// the field in slices, from the near end to the far one
const BANDS = [62, 44, 30, 16, 2, -12, -26, -40, -56, -1e4],
  ahead = (z) => BANDS.map((_, i) => 'field' + i).filter((_, i) => BANDS[i] < z + 2);

const canvas = document.querySelector('.world');
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const sofar = (k) => window.loading?.to(k);
const breath = () => new Promise((go) => setTimeout(go));
// what takes long goes in steps, so that the page can answer in between
async function slowly(steps) {
  for (let from = performance.now(); ;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - from < 8) continue;
    await breath();
    from = performance.now();
  }
}
if (await surface(canvas, { colour: null, depth: true })) await start();
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2');
  const deepFilm =
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deepFilm && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deepFilm;
  const kit = card(gl);
  const g = solids();
  const built = await slowly(field(g, { fine }));
  sofar(0.25);
  await slowly(riders(g, { fine }));
  g.slices('field', BANDS);
  sofar(0.45);
  await breath();
  armoury(g, { fine });
  await breath();
  crew(g, { fine });
  sofar(0.55);
  await breath();
  const shades = shade(kit, fine ? { wide: 2048, long: 2048 } : { wide: 512, long: 1024 });
  const CREW = PARTS.length * 2,
    solid = bodies(kit, g, { fine, joints: CREW + LIMBS.length, shades });
  await breath();
  const tile = tiles(kit, { fine }),
    lens = fine ? film(kit) : null,
    ground = land(kit, { fine, shades }),
    people = folk(kit, { fine, seats: built.seats, trees: built.trees, shades });
  await breath();
  const cloths = flags(kit, { fine, cloth: built.cloth, shades }),
    helm = helmet(kit, { fine }),
    bits = chips(kit, { fine, most: fine ? 420 : 130 }),
    written = boards(kit),
    dusk = evening(kit, { fine }),
    show = playing(kit, { level: fine ? 'full' : 'light', said: (what, name) => noise(`${name}-${what}`) });
  sofar(0.7);
  await Promise.all([kit.ready(), loaded]);
  sofar(0.9);
  tile.make();

  const inner = camera(),
    eye = camera(),
    sunEye = sunCamera();
  Object.assign(inner, { near: 0.02, far: 14 });
  const root = document.documentElement;
  // the opening: how long it has run, or -1 when there is none
  const now = {
    open: 0,
    made: 0,
    taps: 0,
    cheer: 0,
    joy: [0, 0, 0, 0],
    spark: [0, 0, 0, 0],
    shock: 0,
    peek: 0,
    blast: 0,
    call: 0,
    bark: 0,
  };
  let boxes = [],
    stage = null,
    was = 0,
    drawn = 0,
    tall = true;

  /* ---- the opening: one hole, then another, then all of them ---- */
  const FIRST = 0.5,
    holesAt = (t) => (t < FIRST ? 0 : 2 ** ((t - FIRST) * 3.1)),
    OVER = 3.1;

  function* size(s) {
    lens?.size(canvas.width, canvas.height);
    yield;
    const a = s.W / s.H,
      rows = nameRows.filter(Boolean),
      one = a > 0.95;
    tall = !one;
    const seen = 2.5 * a,
      wide = max(1.15, 0.45 * seen),
      lines = one ? [rows.join(' ')] : rows,
      probe = holes(lines, { height: 1, gap: 0.3, lead: 1.36, apart: 0.12 }),
      // so far to each side that it fills the window: round the head it looks wider than it is
      side = Array.from({ length: 150 }, (_, i) => i / 100).find((w) => (wide * sin(w)) / (0.39 + cos(w)) / 0.9 / a > (one ? 0.8 : 0.86)) ?? 1.2, // prettier-ignore
      room = 2 * wide * side,
      high = min(one ? 0.46 : 0.3, room / probe.box.w);
    yield;
    const { places } = holes(lines, { height: high, gap: 0.3, lead: 1.36, apart: high * 0.137, middle: [0, one ? -0.16 : -0.17] }); // prettier-ignore
    helm.make(wide, [min(wide * 1.5, max(seen * 0.62, 1.15)), 1.3], places.map(([s1, y]) => ({ s: s1, y, r: high * 0.038 }))); // prettier-ignore
    yield;
    boxes = [...document.querySelectorAll('[data-board]')].map((e, i) => {
      const r = e.getBoundingClientRect(),
        cloth = e.dataset.board === 'cloth';
      return { x: r.left, top: r.top + scrollY, w: r.width, h: r.height, cloth, own: 0.13 + i * 0.37, dye: cloth ? [0.5, 0.03, 0.04] : i % 2 ? [0.04, 0.12, 0.36] : [0.52, 0.03, 0.04], dye2: [0.9, 0.56, 0.14] }; // prettier-ignore
    });
    const r = document.querySelector('[data-show]')?.getBoundingClientRect();
    stage =
      r && r.width
        ? { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width, h: r.height }
        : null;
    if (stage) show.fit(stage.w, stage.h);
  }

  const plan = {
    size,
    async warm() {
      // every program draws once, before anybody scrolls
      const s = { W: canvas.clientWidth, H: canvas.clientHeight, t: 0, inside: 0, calm: false };
      now.open = OVER;
      if (apps.app) show.change(apps.app);
      for (const u of [0, 0.62, 2, 4]) {
        draw({ ...s, u, all: true });
        await breath();
      }
      now.open = 0;
    },
    level() {},
    jump(s) {
      now.open = s.held && s.from !== undefined ? +s.from : OVER + 1;
      now.made = Infinity;
      was = s.u;
    },
    step,
    tap,
    press(s, i) {
      if (i === 0) {
        // somewhere on the steel where there is none yet
        const [s1, y] = [[-0.36, -0.72], [0.3, -0.66], [-0.05, 0.31], [0.4, 0.3], [-0.42, 0.32], [0.1, -0.78]][now.taps % 6]; // prettier-ignore
        punch(s1, y);
      } else blaze();
    },
    change(s, d) {
      void d;
      show.change(s.app);
    },
    draw,
  };
  function punch(s1, y) {
    helm.add(s1, y, helm.holes[0]?.r ?? 0.012);
    now.taps++;
    now.spark = [s1, y, 0, 1.6];
    now.shock = 1;
    noise('clang');
  }
  function blaze() {
    now.blast = 1;
    now.bark = 1;
    noise('spark');
  }
  function tap(s, x, y, i) {
    const X = (x / s.W) * 2 - 1,
      Y = 1 - (y / s.H) * 2;
    if (stage && s.u > 1.6 && s.u < 2.5) {
      const tx = (x - stage.x) / stage.w + 0.5,
        ty = (y + scrollY - stage.y) / stage.h + 0.5;
      if (tx > 0 && tx < 1 && ty > 0 && ty < 1) return void show.tap(tx, ty);
    }
    const o = place(s.u, world(s));
    if (s.u < 1.25 || (s.u > 2.4 && s.u < 3.55)) {
      const h = o.helm;
      inner.set(h.at, h.turn, h.lift, h.high, s.W / s.H, h.roll);
      const q = helm.meet(inner.at, inner.ray(X, Y));
      if (!helm.inSlit(q.s, q.y) && q.y < 0.86 && q.y > -1.1) return punch(q.s, q.y);
      now.cheer = 1;
      const e = view(o, s);
      const f = e.ray(X, Y),
        k = f[1] < -0.02 ? -e.at[1] / f[1] : 24;
      now.joy = [...e.at.map((v, j) => v + f[j] * min(40, k)), 1];
      return noise('cheer');
    }
    if (i === 4 || s.u > 3.7) return blaze();
    now.blast = 1;
    noise('spark');
  }
  const world = (s) => ({
    wide: helm.wide,
    tall,
    inside: s.u < 1.5 && s.u > 0.5 ? s.inside / s.H : 0,
    t: s.t,
  });

  function step(s, dt) {
    const waiting = !!window.loading?.on;
    if (!waiting && now.open <= OVER + 1) {
      const n0 = holesAt(now.open);
      now.open += dt;
      const n1 = holesAt(now.open);
      if (s.u < 0.2 && Math.floor(n1) > Math.floor(n0) && n0 < helm.named && n1 < 90) {
        const q = helm.holes[min(helm.named, Math.floor(n1)) - 1];
        now.spark = [q.s, q.y, 0, n1 < 12 ? 1 : 0.5];
        now.shock = n1 < 12 ? 1 : 0.6;
        if (n1 < 40) noise('clang');
      }
    }
    const fade = Math.exp(-dt * 7);
    now.spark[3] *= fade;
    now.shock *= Math.exp(-dt * 9);
    now.cheer *= Math.exp(-dt * 0.9);
    now.joy[3] = now.cheer;
    now.blast *= Math.exp(-dt * 1.6);
    now.bark *= Math.exp(-dt * 1.2);
    // sounds belong to places on the page, and are heard in both directions
    const over = (k) => (was < k && s.u >= k) || (was > k && s.u <= k);
    if (Math.abs(s.u - was) < 0.5) {
      if (over(BANG) || over(LAST)) noise('bang');
      if (over(0.24) || over(3.14)) noise('hooves');
      if (over(1.36) || over(1.405) || over(1.45)) noise('clang');
      if (over(1.55) || over(2.4)) noise('visor');
      if (over(2.62)) noise('trumpet');
      if (over(3.7)) noise('spark');
    }
    was = s.u;
    if (stage) show.step(dt, clip((s.u - 1.6) / 0.8), s.speed ?? 0);
  }

  // through the slit: the place where the horizon stands in the window follows from where the slit is
  function view(o, s) {
    const e = o.eye,
      h = o.helm;
    if (o.night)
      return eye.set(
        fromNight(e.at),
        e.turn,
        e.lift,
        e.high,
        s.W / s.H,
        e.roll,
        o.back * (tall ? 0.3 : 0.33),
      );
    const on = 1 - o.off,
      d = max(0.05, h.at[2] + 1),
      up = (SLIT.y - h.at[1]) / d / h.high; // where the middle of the slit is seen
    const leant = clip(1 - (d - 0.3) / 1.09),
      cheek = clip(Math.abs(h.turn) * 1.4);
    const high = mix(e.high, tall ? 0.6 : 0.5, leant * on);
    const rise = mix(0, clip(up) * 0.94, on * (1 - cheek)) + cheek * 0.62 - (tall ? 0.06 : 0.02) * on;
    const sat = o.u > WIPE && o.u < 2.5 ? 1 - on : 0;
    return eye.set(
      e.at,
      e.turn,
      e.lift,
      high,
      s.W / s.H,
      e.roll + h.roll * 0.4,
      mix(rise, tall ? 0.46 : 0.12, sat),
    );
  }

  /* ---- whoever stands about ---- */
  const joint = (i, q, t, k) => solid.set(CREW + i, q, t, k);
  function people1(o, s) {
    const { u, t } = { u: o.u, t: s.t };
    const shut = Math.pow(max(0, sin(t * 0.9 + 0.4)), 60),
      out = { helm: [], world: [] };
    if (o.night) {
      // he sits by the lantern with his dog, and both look at the wall
      const b = NIGHT.size;
      const at = fromNight([tall ? 1.68 : 2.5, -1.2, 0.3]),
        glad = now.bark;
      botch(joint, { at: [at[0], at[1] + 0.03 * Math.abs(sin(t * 9)) * glad, at[2]], yaw: PI + 0.35, size: tall ? 0.45 : 0.6, look: [0.1 + 0.06 * sin(t * 0.5), 0.3 + 0.03 * sin(t * 0.7), 0.05], left: [0.26, 0.25 + 0.4 * glad, 0.12], right: [-0.27, 0.22 + 0.4 * glad, 0.12], blink: shut }); // prettier-ignore
      fetch(joint, { at: fromNight([tall ? -1.55 : -2.3, -1.2, tall ? 0.6 : 1.0]), yaw: PI - 0.45, size: tall ? 0.46 : 0.58, sit: 1, look: [-0.15, 0.55 + 0.05 * sin(t * 0.8), 0.1 * sin(t * 0.6)], wag: t * (0.8 + 2 * glad), blink: shut }); // prettier-ignore
      joint(L.bird, axis([0, 1, 0], PI + 0.6 + 0.4 * sin(t * 0.3)), fromNight([-0.62, 1.3, 0.1]), 0.9);
      joint(L.crest, [0, 0, 0, 1], NIGHT.at, b);
      joint(L.lantern, [0, 0, 0, 1], fromNight(FLAME), b * 3.4);
      out.world.push('botch', 'fetch', 'bird', 'lantern', 'crest');
      return out;
    }
    // the opening: he hammers, looks in, and gets out of the way
    const o1 = now.open,
      work = u < 0.2 ? 1 - ease((o1 - 2.35) / 0.5) : 0,
      peep = u < 0.12 && o1 > OVER ? Math.pow(max(0, sin(t * 0.23 - 1.2)), 12) : 0,
      here = max(work, peep * 0.8, o.face);
    if (here > 0.01) {
      const beat = work > 0 ? Math.abs(sin(o1 * 13)) : o.face > 0.1 ? o.swing : 0,
        k = o.face > 0.1 ? 1.5 : 1.25,
        x = o.face > 0.1 ? 0.12 : tall ? 0.18 : 0.55;
      // his eyes are as high as the slit
      const y = SLIT.y - 0.7 * k - (1 - here) * 1.45 + 0.02 * sin(t * 1.3) - 0.03 * beat;
      const raise = o.face > 0.1 ? o.swing : beat;
      botch(joint, { at: [x, y, -1.75], yaw: -0.1, size: k, look: [0.12 * sin(t * 0.7), -0.03 + 0.05 * sin(t), 0.08 * sin(t * 0.6) + 0.12], right: [-0.3, 0.92 - 0.2 * raise, 0.14 + 0.2 * raise], left: [0.33, 0.62, 0.22], tool: times(axis([1, 0, 0], 0.4 + 0.9 * raise), axis([0, 0, 1], 0.5)), blink: shut }); // prettier-ignore
      out.helm.push('botch', 'hammer');
    }
    if (o.wipe > 0 && o.wipe < 1) {
      joint(L.rag, axis([0, 0, 1], 0.1), [mix(-5.2 - helm.wide, 5.2 + helm.wide, o.wipe), SLIT.y, -1.22], 1);
      out.helm.push('rag');
    }
    // your lance is on your right, and it breaks as well
    if (u < 1.2 || u > 2.6) {
      const strike = u > 2 ? LAST : BANG,
        down = ease((u - strike + 0.3) / 0.14),
        broken = u > strike ? clip((u - strike) * 14) : 0;
      const e = o.eye;
      joint(L.stick, times(axis([0, 1, 0], PI + 0.1 * down + 0.02), axis([1, 0, 0], -1.25 * (1 - down) - 0.06 - 0.03 * sin(o.beat * TAU) * o.run + broken * 0.5)), [e.at[0] + 0.62, e.at[1] - 0.62 - broken, e.at[2] - 0.7], 1); // prettier-ignore
      if (broken < 1) out.world.push('stick');
    }
    if (o.tent && u > 1.45 && u < 2.45) {
      // he works: a blow, a look, a blow
      const c = (t * 0.62) % 1,
        b = max(0, sin(c * TAU * 2)) * (c < 0.75 ? 1 : 0),
        look = c > 0.78 ? 1 : 0;
      botch(joint, { at: [ANVIL[0] - 0.3, 0, ANVIL[2] - 0.55], yaw: 0.28 + 0.1 * sin(t * 0.4), size: 1.12, lean: 0.06, look: [0.35 + 0.5 * look, -0.3 + 0.35 * look, 0.06 * sin(t * 1.1)], right: [-0.2, 0.5 + 0.33 * b, 0.42 - 0.16 * b], left: [0.2, 0.5, 0.4], tool: axis([1, 0, 0], 1.35 - 1.3 * b), blink: shut }); // prettier-ignore
      // the door is not as wide as the lance is long
      const p = o.through,
        tries = p < 0.02 ? 1 : 0,
        back = tries * (0.5 + 0.5 * sin(t * 1.6)),
        tilt = ease((p - 0.05) / 0.3) * (1 - ease((p - 0.8) / 0.2)),
        z = mix(TENT[2] - 6.35 + 0.42 * back, TENT[2] - 3.2, ease((p - 0.25) / 0.6));
      const f = fetch(joint, { at: [TENT[0] + 0.35, 0, z], yaw: 0.05, size: 1.15, walk: tries * 0.7 + (p > 0.2 && p < 0.9 ? 1 : 0), step: t * 1.6, look: [0.1 * sin(t * 0.8), 0.05 - 0.1 * back, tilt * 1.15 + 0.12 * tries * sin(t * 1.6)], wag: t * 1.4, blink: shut, ear: 0.2 * back }); // prettier-ignore
      const roll = tilt * 1.15 + 0.12 * tries * sin(t * 1.6);
      const m = f.place([0.1 * sin(roll) * 0, 0.62, 0.5]);
      joint(L.stick, times(axis([0, 0, 1], roll), axis([0, 1, 0], PI / 2)), [m[0] - 0.4 * cos(roll), m[1] - 0.4 * sin(roll), m[2]], 1); // prettier-ignore
      out.world.push('botch', 'hammer', 'fetch', 'stick');
    } else if (o.trumpet > 0.01) {
      // on a box beside the arch, and he blows
      const at = [2.0, 0.9 - (1 - o.trumpet) * 0.4, 38.5],
        puff = 0.5 + 0.5 * sin(t * 5);
      const b = botch(joint, { at, yaw: 0.35, size: 1.25, lean: -0.12, look: [-0.5, 0.18 + 0.04 * puff, 0], right: [-0.1, 0.66, 0.36], left: [0.14, 0.66, 0.4], blink: 1 }); // prettier-ignore
      joint(
        L.horn,
        times(axis([0, 1, 0], -0.2), axis([1, 0, 0], -0.36 - 0.05 * puff)),
        b.place([-0.06, 0.66, 0.3]),
        1.15,
      );
      fetch(joint, {
        at: [-2.9 + 5.6, 0, 40.2],
        yaw: 0.3,
        size: 1.1,
        sit: 1,
        look: [-0.5, 0.25, 0.1 * sin(t)],
        wag: t,
        blink: shut,
      });
      out.world.push('botch', 'horn', 'fetch');
    }
    return out;
  }

  function draw(s) {
    const { W, H, u, t } = s;
    const o = place(u, world(s)),
      light = hour(u);
    const opening = u < 0.35 && now.open <= OVER ? holesAt(now.open) : 999;
    const struck = opening >= helm.named ? 999 : opening;
    const shake = now.shock * (0.5 + 0.5 * cos(now.open * 90));
    o.helm.at[0] += 0.006 * shake * sin(now.open * 61);
    o.helm.at[1] += 0.008 * shake;
    const e = view(o, s);
    /* where everybody is */
    const f = o.foe;
    if (f.show) {
      const rear = u < 0.16 ? Math.pow(max(0, sin(t * 0.36 + 0.9)), 6) * (1 - ease((u - 0.08) / 0.08)) : 0;
      const p = pose({ ...f, t, paw: f.paw * (1 - rear), rear });
      PARTS.forEach((n, i) => solid.set(i, p[n].q, p[n].t, n === 'lance' && f.broken ? 0.0001 : 1));
    }
    const riding = !o.night && !(o.tent && u < 2.46);
    if (riding) {
      const p = pose({
        at: [e.at[0], 0, e.at[2] - 0.12],
        yaw: PI,
        beat: o.beat,
        run: o.run,
        t,
        look: 0.1 * sin(t * 0.5),
      });
      PARTS.forEach((n, i) => solid.set(i + PARTS.length, p[n].q, p[n].t));
    }
    const cast1 = people1(o, s);
    solid.send();

    const fire = o.tent ? 1.5 + 0.25 * sin(t * 9) * sin(t * 5.3) + 1.6 * now.blast : 0;
    const burn = o.night ? (o.lit ?? 0) * (1 + 0.8 * now.blast) : 0;
    const lamp = o.night ? [...fromNight([0, 1.5, -2.7]), burn * 0.16] : o.tent ? [FORGE[0], FORGE[1] + 0.35, FORGE[2] + 0.2, fire] : [0, 0, 0, 0]; // prettier-ignore
    const lit = 1 - 0.97 * (o.black ?? 0);
    const base = {
      ...light, time: t, breeze: light.wind, blow: [1, 0, 0.35], joy: now.joy, glad: max(now.cheer * 0.4, f.struck ?? 0, 0.25 * o.run),
      lamp, air: tile.air, bright: light.bright * lit, lens: [o.tent ? 4 : light.focus, light.open],
      struck, burn, flameOn: burn,
    }; // prettier-ignore

    /* shadows */
    const mid = o.night ? NIGHT.at : [e.at[0], 0, e.at[2] - (o.tent && u < 2.5 ? 6 : 26)];
    // a weak phone makes them for every third picture
    const again = fine || s.held || s.all || drawn++ % 3 === 0;
    if (again) sunEye.set(mid, light.sun, Math.abs(light.sun[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], o.night ? 8 : 22, o.night ? 8 : 46, 120); // prettier-ignore
    base.sunRows = sunEye.rows.slice(0, 12);
    const crewWorld = cast1.world;
    const dark = { ...base, rows: sunEye.rows, eye: e.at };
    if (again) {
      shades.begin();
      solid.shadow(dark, -1, ...ahead(e.at[2] + 14), ...(o.tent ? ['tent'] : []));
      if (f.show) solid.shadow(dark, 0, 'foe');
      if (riding) solid.shadow(dark, 0, 'mount');
      if (crewWorld.length) solid.shadow(dark, CREW, ...crewWorld);
      if (fine) people.shadow(dark);
    }

    kit.onto(lens?.main ?? null);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthRange(0, 1);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);

    const list = onShow(s, u);
    written.hide(list, W, H);

    /* the helmet round your head, in front of everything */
    const h = o.helm,
      steelOn = o.steel;
    let w = null;
    if (steelOn && !o.night) {
      inner.set(h.at, h.turn, h.lift, h.high, W / H, h.roll);
      let rows = inner.rows,
        at = inner.at;
      if (o.off > 0) {
        // lifted: it turns round the ears and goes up. The eye turns the other way instead
        const a = o.off * 1.75,
          up = o.off * 0.9,
          p = [0, 0.35, 0.1];
        const q = axis([1, 0, 0], -a);
        const turnIn = (v) => {
          const r = [v[0] - p[0], v[1] - p[1] - up, v[2] - p[2]],
            c = cos(-a), k = sin(-a); // prettier-ignore
          return [r[0] + p[0], r[1] * c - r[2] * k + p[1], r[1] * k + r[2] * c + p[2]];
        };
        void q;
        const zero = turnIn([0, 0, 0]),
          way = (v) => turnIn(v).map((c, i) => c - zero[i]);
        inner.aim(turnIn(h.at), way(inner.front), way(inner.right), h.high, W / H);
        rows = inner.rows;
        at = inner.at;
      }
      const day = 1,
        calm = o.calm;
      w = {
        ...base, rows, eye: at, sunIn: light.sun, steel: tile.steel, day, calm, burn: 0, shock: shake, spark: now.spark,
        dent: [0.16, SLIT.y + 0.26, 0.17 * o.dent, 0.2], far1: 1, lens: [1.2, 0.0035], reach: 1.25, shafts: (fine ? 0.17 : 0.06) * clip((h.at[2] + 0.5) * 1.6),
        breath: (t * 0.21) % 1, drift: [o.run * 0.1 * sin(o.beat), o.run * 0.05 * sin(o.beat * 2), 0], dots: canvas.height / (2 * h.high), size: 0.006,
        spark2: 0,
      }; // prettier-ignore
      const f1 = s.frames?.[Math.round(min(u, 1))]?.words,
        k1 = canvas.height / H;
      if (f1) {
        const top = f1.y - scrollY;
        w.hush = [f1.x * k1, (H - top - f1.h) * k1, (f1.x + f1.w) * k1, (H - top) * k1];
        w.quiet = [u < 1.6 ? mix(0.66, 0.78, clip(u)) : 0, 0.07 * canvas.height, 0.5 * (1 - clip(u * 3))];
      } else
        [w.hush, w.quiet] = [
          [0, 0, 0, 0],
          [0, 1, 0],
        ];
      w.spark = [now.spark[0], now.spark[1], 0, now.spark[3] + (o.blow > 0.01 ? 0 : 0)];
      if (o.blow > 0.01) w.spark = [0.16, SLIT.y + 0.27, 0, o.blow];
      gl.depthRange(0, 0.3);
      helm.draw(w, 'inside');
      if (cast1.helm.length) {
        // so close to the steel that he is out of the sun, and lit by what is behind him
        solid.draw({ ...w, sunRows: base.sunRows, lamp: [0, 0.4, -0.6, 0.02], skyLow: light.skyLow.map((v) => v * 1.1) }, CREW, ...cast1.helm); // prettier-ignore
      }
      gl.depthRange(0.3, 1);
    }

    /* outside */
    const v = { ...base, rows: e.rows, eye: e.at, front: e.front, right: e.right.map((a) => a * e.across), up: e.up.map((a) => a * e.high), rise: e.rise }; // prettier-ignore
    if (o.night) {
      const inHelm = { ...v, eye: e.at.map((c, i) => (c - NIGHT.at[i]) / NIGHT.size), rows: rowsIn(e.rows) };
      // the moon hardly reaches them; what light they have comes from the wall
      const low = (c) => c.map((a) => a * 0.4);
      solid.draw({ ...v, sunCol: low(v.sunCol), skyLow: low(v.skyLow), skyHigh: low(v.skyHigh), earth: low(v.earth) }, CREW, ...crewWorld); // prettier-ignore
      const hv = {
        ...inHelm,
        sunIn: [0, -0.7, 0.7],
        steel: tile.steel,
        day: 0.0,
        shock: 0,
        spark: [0, 0, 0, 0],
        dent: [0, 0, 0, 1],
        far1: NIGHT.size,
        calm: 0,
        hush: [0, 0, 0, 0],
        quiet: [0, 1, 0],
      };
      if (steelOn) helm.draw({ ...hv, warm: [2.2 * burn, 1.2 * burn, 0.4 * burn] }, 'inside');
      else helm.draw(hv, 'outside');
      dusk.wall(inHelm, helm);
      solid.draw(v, -1, ...ahead(e.at[2]));
      people.draw(v);
      cloths.draw(v);
      ground.ground(v);
      ground.sky(v);
      air(true);
      dusk.rays(inHelm, helm);
      air(false);
    } else {
      if (crewWorld.length) solid.draw(v, CREW, ...crewWorld);
      if (f.show) solid.draw(v, 0, 'foe');
      if (riding) solid.draw(v, 0, 'mount');
      if (o.tent) solid.draw(v, -1, 'tent');
      solid.draw(v, -1, ...ahead(e.at[2]));
      people.draw(v);
      cloths.draw(v);
      if (o.bang >= 0) bits(v, { from: [-0.75, 2.3, u > 2 ? 0.0 : 0.0], since: o.bang });
      ground.ground(v);
      ground.sky(v);
      if (w) {
        gl.depthRange(0, 0.3);
        air(true);
        helm.air(w, { rays: Math.abs(h.turn) < 1.2 });
        air(false);
      }
    }
    gl.depthRange(0, 1);
    lens?.show({ much: light.glow, time: t, open: light.open });

    /* what the words are written on */
    const glow = o.tent ? [1.02, 0.86, 0.66] : [1.18, 0.92, 0.62];
    if (list.length) {
      kit.onto(null);
      const flat = { time: t, air: tile.air, sun: light.sun, sunCol: light.sunCol, skyLow: light.skyLow, skyHigh: light.skyHigh, earth: light.earth, haze: 0, bright: 0.92, glow, from: o.tent ? [-0.7, 0.35] : [-0.45, 0.55] }; // prettier-ignore
      written.draw(flat, list, W, H);
      const y = stage && (s.all ? H / 2 : stage.y - scrollY);
      if (stage && (s.all || (u > 1.6 && u < 2.6 && y < H + 300 && y > -300)))
        show.draw({ x: stage.x, y, W, H, v: flat });
    }
    void root;
  }
  // the boards that are due, where they are in the window now
  const onShow = (s, u) =>
    boxes
      .filter((b) => s.all || (b.cloth ? u > 2.5 && u < 3.6 : u > 1.5 && u < 2.7))
      .map((b) => ({ ...b, y: s.all ? 0 : b.top - scrollY }));
  // light that is added, and leaves alone how blurred the lens sees what is behind it
  function air(on) {
    if (!on) {
      gl.disable(gl.BLEND);
      return gl.depthMask(true);
    }
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, fine ? gl.ONE : gl.ONE_MINUS_SRC_COLOR, gl.ZERO, gl.ONE);
    gl.depthMask(false);
  }
  // the same picture, for things that are measured in helmets
  function rowsIn(rows) {
    const out = rows.slice(),
      k = NIGHT.size;
    for (let i = 0; i < 16; i += 4) {
      out[i + 3] =
        rows[i] * NIGHT.at[0] + rows[i + 1] * NIGHT.at[1] + rows[i + 2] * NIGHT.at[2] + rows[i + 3];
      for (let j = 0; j < 3; j++) out[i + j] = rows[i + j] * k;
    }
    return out;
  }
  sofar(1);
  await drive(gl, canvas, plan);
}
