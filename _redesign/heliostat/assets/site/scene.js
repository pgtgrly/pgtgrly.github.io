/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A thousand mirrors throw a thousand round spots of sun on a dark cliff, and the spots are the name. Then the moon moves
// over the sun, and every spot becomes a crescent, because each was a picture of the sun all along.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { flight, seenFrom } from './stage/flight.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { stay, mount } from './rig.js';
import { runner } from './crew.js';
import { chase } from './chase.js';
import { sin, cos, PI, clip, ease, mix, min, max, hypot, random } from './paintbox.js';
import { drive } from './drive.js';
import { way, FIELD, TOWER, GIANT, DUSTY, SUNDIAL, CHASE } from './path.js';
import { STAGE, quarry, crest } from './rock.js';
import { wall, WINDOW, SPOT } from './wall.js';
import { field } from './field.js';
import { weather, left } from './weather.js';
import { solids, flare, beam, under, pool } from './solids.js';
import { tower, lamp, cradle, wiping } from './things.js';
import { glider } from './glider.js';
import { cloth } from './cloth.js';
import { studio } from './studio.js';
import { spots, morse } from './spots.js';

const OPENING = 3.4, // seconds, until the name burns
  MOON = 1.03, // the moon is a little larger than the sun
  LAST_LIGHT = 6.5, // seconds at the last stop: here it goes dark
  BEAD = 13.5, // here the sun breaks out again
  ROUND = 40; // and after so long the moon is back
const SUN = [1, 0.83, 0.5],
  BULB = [1, 0.7, 0.3]; // round an app they are only the frame
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));

const canvas = document.querySelector('canvas.world');
const held = new URLSearchParams(location.search).has('u');
if (
  await surface(canvas, {
    depth: true,
    colour: false,
    antialias: level.now === 'full',
    preserveDrawingBuffer: held,
  })
)
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    console.error(error);
  });

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    dice = random(1650);
  const cut = quarry(kit, level.now),
    stage = kit.program(STAGE),
    rock = wall(kit, level.now, level.now === 'full' ? 1500 : 620),
    mirrors = field(kit, level.now, dice),
    parts = solids(kit),
    banner = cloth(kit),
    sun = spots(level.now);
  const apps = studio(rock, { level: level.now, said });
  await kit.ready();
  const next = ahead();
  const picture = next.add(cut, { at: 0 });
  await next.hurry();
  const { rock: stone, sky, teeth } = await picture;

  let path, stops, eye, pose, windows, title;
  let dawn = 0, // seconds since the start
    phase = -1, // where the moon stands: -1 beside the sun, 0 over it, 1 beside it again
    end = 0, // seconds at the last stop
    bank = 9,
    side = 1,
    wiped = 0,
    message = 0, // seconds of the signal
    hot = 0,
    alone = 0, // how much of the climb the spots have done while nobody scrolled
    share = 0, // of them that the tower has
    den = null, // where Fetch is about
    busy = 0,
    windowsOn = 0,
    openWindows = 0,
    firstRay = null,
    calls = [], // beams to a finger: { from, x, y, t }
    half = 0.3; // of a spot, metres
  const h1 = document.querySelector('.dawn h1');
  const fetch = chase(dice);
  let edge = () => 2.6; // of the rock, until it has been measured

  /* ---- where things stand ---- */
  const corner = (k, x, y, z = 0) => stops[k].eye.meets(x, y, z);
  // a box of the page at a stop, as a box on the rock
  function onRock(k, r) {
    const a = corner(k, r.x + r.w / 2, r.y + r.h / 2),
      b = corner(k, r.x, r.y + r.h / 2),
      c = corner(k, r.x + r.w, r.y + r.h / 2),
      d = corner(k, r.x + r.w / 2, r.y),
      e = corner(k, r.x + r.w / 2, r.y + r.h);
    if (!a || !b || !c || !d || !e) return { x: 0, y: 20, w: 10, h: 10 };
    return { x: (b[0] + c[0]) / 2, y: (d[1] + e[1]) / 2, w: c[0] - b[0], h: d[1] - e[1] };
  }
  function* layout(s) {
    const { W, H } = s,
      bare = flight(way(W, H, []));
    const lower = s.frames.map((f, k) => {
      const e = seenFrom(bare.path(k), W, H),
        a = e.meets(W / 2, H * 0.45),
        b = e.meets(W / 2, H * 0.55);
      return a && b && k !== 3 ? ((f.end - f.top) * (a[1] - b[1])) / (H * 0.1) : 0;
    });
    path = flight(way(W, H, lower));
    stops = s.frames.map((f, k) => {
      const at = path.path(k),
        down = ([x, y, z]) => [x, y - lower[k], z];
      const end = { ...at, at: down(at.at), look: down(at.look) };
      return { ...f, eye: seenFrom(at, W, H), leaving: seenFrom(end, W, H), lower: lower[k] };
    });
    const pad = min(W * 0.05, 40);
    const inner = (f, dx = pad, dy = 0) => ({
      x: f.x + dx,
      y: f.y + dy,
      w: max(40, f.w - 2 * dx),
      h: max(40, f.h - 2 * dy),
    });
    title = onRock(0, inner(stops[0], W < 600 ? 16 : pad));
    const signal = onRock(1, inner(stops[1])),
      close = onRock(4, inner(title2(s), W < 600 ? 16 : 0));
    const dot = title.w / max(40, stops[0].w - 2 * (W < 600 ? 16 : pad));
    const wide = W > H * 1.05;
    sun.layout({
      name: title,
      sign: { ...signal, h: signal.h * 0.8, y: signal.y + signal.h * 0.06, w: signal.w * 0.9 },
      last: close,
      dot,
      wide,
      sun: { ...SUNDIAL, r: wide ? 6.4 : 5.8 },
    });
    half = sun.size;
    yield;
    // the apps: a room on the rock with the cradle at its foot
    const f = stops[2],
      foot = f.h * (!wide ? 0.37 : f.h < 480 ? 0.43 : 0.31),
      brow = wide ? 52 : 40; // the small menu is up there
    const r = onRock(2, { x: f.x + pad, y: f.y + brow, w: f.w - 2 * pad, h: f.h - foot - brow });
    const w = min(r.w, r.h * 1.25);
    apps.fit({ x: r.x, y: r.y, w, h: r.h });
    const across = min(f.w * 0.42, f.h * (wide ? 0.25 : 0.3)),
      low = f.y + f.h - (wide ? 62 : 12),
      m = corner(2, f.x + f.w / 2, low, 7),
      m2 = corner(2, f.x + f.w / 2 + across, low, 7);
    stops[2].cradle = { x: m[0], y: m[1], z: 7, wide: 2 * (m2[0] - m[0]), high: 40 };
    const l = corner(
        1,
        stops[1].x + stops[1].w * (wide ? 0.24 : 0.17),
        stops[1].y + stops[1].h * (wide ? 0.8 : 0.84),
        9,
      ),
      l2 = corner(
        1,
        stops[1].x + stops[1].w * (wide ? 0.24 : 0.17) + min(stops[1].w * 0.26, stops[1].h * 0.34),
        stops[1].y + stops[1].h * 0.84,
        9,
      );
    stops[1].lamp = { x: l[0], y: l[1], z: 9, size: l2[0] - l[0] };
    stops[1].sign = signal;
    const g = stops[3],
      away = stops[3].eye.at[2] - 17,
      p = corner(3, g.x + g.w / 2, g.y + g.h * 0.52, away),
      p2 = corner(3, g.x + g.w / 2 + min(g.w * 0.92, g.h * 1.35) * 0.5, g.y + g.h * 0.52, away);
    stops[3].glider = { x: p[0], y: p[1], z: away, k: (p2[0] - p[0]) / 600 };
    const v = stops[4],
      q = v.eye.ray(v.x + v.w / 2, v.y + v.h * (wide ? 0.43 : 0.5)),
      q2 = v.eye.ray(v.x + v.w / 2 + min(v.w * 0.105, v.h * 0.155), v.y + v.h * 0.5);
    stops[4].sun = [q[0] / -q[2], q[1] / -q[2], q2[0] / -q2[2] - q[0] / -q[2]];
    stops[4].name = close;
    // little windows in the rock, on both sides of the cradle
    const from = corner(2, f.x + f.w / 2 + across, f.y + f.h * 0.8)[0] - r.x + 0.9,
      room = wide ? 5.5 : max(1.2, corner(2, f.x + f.w, f.y + f.h * 0.8)[0] - r.x - from - 0.5),
      foot2 = corner(2, f.x, f.y + f.h - 6)[1];
    windows = Array.from({ length: 18 }, (_, i) => {
      const k = i >> 1,
        row = k % 5;
      return [
        r.x + (i % 2 ? 1 : -1) * (from + room * (((k * 0.618) % 1) * 0.8 + 0.1)),
        foot2 + 0.9 + row * 1.75 + (k > 4 ? 0.9 : 0),
        0.4 + 0.1 * ((k * 0.381) % 1),
      ];
    });
    sun.spread(162, 17, 26, 24);
    yield;
    mirrors.plant(FIELD, (a, b) => {
      for (let u = 0; u <= 4; u += 0.05) {
        const c = path.path(u).at;
        if (hypot(c[0] - a, c[2] - b) < 2.7 && c[1] < 8.5) return true;
      }
      return (
        hypot(GIANT.x - a, GIANT.z - b) < 5 ||
        hypot(DUSTY.x - a, DUSTY.z - b) < 5.5 ||
        (a > 64 && a < 79 && b > 8 && b < 20) ||
        hypot(TOWER.x - a, TOWER.z - b) < 5
      );
    });
    yield;
    apps.change(s.app);
    // the frame needs the app, and the app its room
    sun.frame(apps.frame(), dot);
  }
  // the name is written once more at the last stop, over the links
  function title2(s) {
    const f = s.frames[4],
      box = f.e.querySelector('[data-again]')?.getBoundingClientRect();
    if (!box) return f;
    const top = f.e.getBoundingClientRect().top;
    return { x: box.left, y: box.top - top, w: box.width, h: box.height };
  }

  /* ---- time ---- */
  function look(s, dt) {
    const i = Math.floor(s.u),
      f = stops[i],
      part = f.end > f.top ? s.inside / (f.end - f.top) : 0;
    pose = path.at(s.u, s.calm ? 0 : dt);
    // inside a long stop the rock goes up with the words that lie on it
    const lower = part * (f.lower ?? 0) * (1 - ease((s.u - i) * 1.6));
    pose.at[1] -= lower;
    pose.look[1] -= lower;
    eye = seenFrom(pose, s.W, s.H, s.calm ? 0 : clip(s.speed * 0.12 + 0.5) * 0.04 - 0.02);
  }
  // The camera sets off slowly, the words don't. What stands among them goes up at their pace, or they would lie on it.
  // On a wide window they stand beside it, and it has to be gone before the camera brings it under them. `p` is a thing of
  // stop k, and this is how many metres it is up
  function hauled(s, k, p) {
    const past = (scrollY - stops[k].end) * (s.W > s.H * 1.05 ? 2.2 : 1);
    if (s.calm || past <= 0) return 0;
    const at = [p.x, p.y, p.z ?? 0],
      now = eye.dot(at),
      to = eye.meets(now[0], stops[k].leaving.dot(at)[1] - past, at[2]);
    return now[2] > 0 && to ? clip(past / 90) * max(0, to[1] - p.y) : 0;
  }
  // which figure the spots make at a place of the page
  function figure(u, dark) {
    if (u < 0.36) return 'name';
    if (u < 1.24) return 'sign';
    if (u < 1.7) return 'sun';
    if (u < 2.01) return 'frame';
    if (u < 2.88) return 'climb';
    if (u < 3.12) return 'point';
    if (u < 3.8) return 'close';
    return dark ? 'low' : 'last';
  }
  function moonAt(u) {
    if (u < 3.14) return -1;
    if (u < 3.95) return mix(-1, -0.24, ease((u - 3.14) / 0.76));
    if (canvasCalm) return -0.13;
    const t = end % ROUND;
    if (t < LAST_LIGHT) return mix(-0.24, -0.035, (t / LAST_LIGHT) ** 0.8);
    if (t < BEAD) return 0;
    if (t < BEAD + 1.4) return mix(0.021, 0.095, ease((t - BEAD) / 1.4));
    if (t < BEAD + 11) return mix(0.095, 0.27, ease((t - BEAD - 1.4) / 9.6));
    return (
      mix(0.27, 0.24, (t - BEAD - 11) / (ROUND - BEAD - 11)) *
      (t > ROUND - 6 ? mix(1, -1, ease((t - ROUND + 6) / 6)) : 1)
    );
  }
  let canvasCalm = false;

  function begin(s) {
    dawn = 0;
    const at = corner(0, s.W / 2, s.H * 0.97);
    firstRay = sun.begin({ x: title.x, y: title.y, w: title.w, h: title.h, low: max(0.4, at?.[1] ?? 0) });
    mirrors.stand.forEach((m, i) => (m.spot = i % sun.n));
  }

  const plan = {
    // A card finishes a program only when it is first used: now, and not in the middle of the opening
    warm() {
      const nowhere = { rows: new Array(16).fill(0) },
        one = [0, 0, 1, 1];
      edge = teeth();
      parts.begin([0, 0, 1], 1);
      stay(parts.peg, null, 0, 0, 0, 0, 0, 0, 1, 1);
      flare(parts, null, 0, 0, 0, 1, 0);
      rock.clear();
      rock.put(0, 0, 0.1, 0.1, 0, SPOT, 0, SUN, 0);
      rock.glow(one, one, stone);
      kit.onto(null);
      parts.draw(nowhere);
      parts.shine(nowhere);
      rock.draw(nowhere.rows, one, one, stone, 0);
    },
    // in steps: each `yield` is a place to rest
    *size(s) {
      canvasCalm = s.calm;
      yield* layout(s);
      yield;
      look(s, 0);
      if (!dawn && !s.calm && s.u < 0.2) return begin(s);
      dawn = max(dawn, OPENING + 1);
      plan.jump(s, true);
    },
    level(now, s) {
      canvasCalm = s.calm;
    },
    // a picture of another place, held still: everything has arrived there
    jump(s, stay) {
      canvasCalm = s.calm;
      const still = s.calm;
      if (s.u > 0.2 || still || dawn >= OPENING) {
        dawn = max(dawn, OPENING + 1);
        sun.opened();
        mirrors.stand.forEach((m, i) => (m.spot ??= i % sun.n));
      }
      look(s, 0);
      if (!stay) end = 0;
      wiped = ease((s.u - 1.29) / 0.16);
      phase = moonAt(s.u);
      if (dawn < OPENING) return;
      den = null;
      alone = 0;
      follow(s, 0);
      steer(s, 0);
      half = sun.goalSize;
      sun.settle();
      hot = heatAt(s.u);
      if (s.u > 1.4 && s.u < 2.6 && !stay) {
        apps.change(null);
        apps.change(s.app);
        apps.settle();
      }
    },
    step(s, dt) {
      canvasCalm = s.calm;
      dawn += dt;
      message += dt;
      bank += dt;
      busy *= Math.exp(-dt * 2.2);
      for (const c of calls) c.t += dt;
      calls = calls.filter((c) => c.t < 1.5);
      look(s, dt);
      end = s.u > 3.95 ? end + dt : s.u < 3.7 ? 0 : end;
      const to = moonAt(s.u);
      phase += (to - phase) * (s.calm ? 1 : Math.abs(to - phase) > 0.02 ? 1 - Math.exp(-dt * 7) : 1);
      const wipe = ease((s.u - 1.29) / 0.16);
      if (wiped < 0.96 && wipe >= 0.96 && !s.calm) noise('shutter');
      wiped = wipe;
      if (dawn < OPENING + 0.6) {
        sun.open(dawn);
        if (dawn >= OPENING + 0.5) sun.opened();
      }
      follow(s, dt);
      steer(s, dt);
      const goal = sun.goalSize;
      half += (goal - half) * (1 - Math.exp(-dt * 4));
      sun.step(dt, { fast: dawn < OPENING ? 34 : max(22, pose.speed * 1.9 + 22) });
      hot += (heatAt(s.u) - hot) * (1 - Math.exp(-dt * 5));
      openWindows += (windowsOn - openWindows) * (1 - Math.exp(-dt * 6));
      if (Math.abs(s.u - 2) < 0.65) {
        const f = stops[2],
          part = f.end > f.top ? s.inside / (f.end - f.top) : 0;
        const go =
          s.u < 2
            ? 0.3 * clip((s.u - 1.5) * 2)
            : s.u > 2
              ? 0.86 + 0.14 * clip((s.u - 2) * 3)
              : 0.3 + 0.56 * part;
        apps.step(dt, go, s.speed);
        const pull = apps.pull;
        if (sun.now === 'frame') {
          if (pull) sun.pull(pull.x, pull.y, pull.power);
          else if (plan.pulled) sun.loose();
          plan.pulled = !!pull;
        }
      }
    },
    draw,
    tap(s, x, y, k) {
      if (dawn < OPENING) dawn = OPENING;
      const p = eye.meets(x, y);
      if (k === 2 && p && apps.inside(p[0], p[1])) {
        busy = 1;
        noise('project');
        return apps.tap(p[0], p[1]);
      }
      if (k === 3) {
        bank = 0;
        side = -side;
        noise('motor');
      }
      if (!p || p[1] > crest(p[0], stops[4].lower) + 2) return; // that is the sky
      noise('glass');
      if (den) {
        const q = den.at.floor ? (eye.meets(x, y, den.z) ?? p) : p;
        fetch.call(q[0], den.at.rim ? 2 : q[1], den);
      }
      const near = sun.call(p[0], p[1], x / s.W, y / s.H);
      const from = [...mirrors.stand]
        .sort((a, b) => hypot(a.x - p[0], a.z - 14) - hypot(b.x - p[0], b.z - 14))
        .slice(0, 5);
      from.forEach((m, i) => {
        m.spot = near[i % near.length];
        calls.push({ from: m, x: p[0], y: p[1], t: -0.05 * i });
      });
    },
    press(s, k) {
      if (k === 1) {
        message = 0;
        return noise('dash');
      }
      if (k === 4) {
        // the moon goes on: into the dark, or out of it
        const t = end % ROUND;
        end = t < LAST_LIGHT ? LAST_LIGHT - 0.6 : t < BEAD ? BEAD - 0.1 : ROUND + LAST_LIGHT - 0.6;
        return noise('umbra');
      }
      const f = stops[k],
        top = f.top - scrollY;
      if (k === 2) return plan.tap(s, f.x + f.w / 2, top + f.y + f.h * 0.4, k);
      plan.tap(s, f.x + f.w * 0.5, top + f.y + f.h * (k ? 0.5 : 0.92), k);
    },
    change(s) {
      busy = 1;
      windowsOn = 0;
      apps.change(s.app);
      sun.frame(apps.frame(), title.w / stops[0].w);
      if (sun.want(figure(s.u))) calls = [];
      noise('project');
    },
  };

  const heatAt = (u) => (u < 2.88 ? share ** 0.8 : ease((3.35 - u) / 0.3));

  // Somebody is at the apps: the rest of the valley takes part
  function said(what, x, y, power, name) {
    busy = max(busy, min(1, 0.4 + power * 0.3));
    if (what === 'pop' && name === 'fall') windowsOn = power >= 4 ? 18 : max(windowsOn, 1);
  }
  function steer(s, dt) {
    const u = s.u,
      dark = u > 3.9 && end % ROUND > LAST_LIGHT + 0.4 && end % ROUND < BEAD && !s.calm;
    const want = figure(u, dark);
    if (want === 'climb') {
      const to = towardsHead();
      // they go on by themselves when somebody stops here
      if (dt) alone = clip(alone + dt / 26);
      if (to) share = sun.climb(to, clip((u - 2.08) / 0.7 + alone), flock(s));
      return carry(s);
    }
    if (u < 2.01 || u > 2.88) alone = 0;
    if (u < 2.01) share = 0;
    if (want === 'point') {
      const to = towardsHead();
      if (to) sun.gather(to[0], to[1]);
    } else if (want === 'low') {
      if (sun.now !== 'low') sun.crouch(stops[4].name);
    } else if (sun.want(want) && dt) {
      if (want === 'last' && u > 3.9 && end > 4) noise('umbra');
    }
    if (sun.now === 'sun' && sun.hub >= 0 && den?.post) {
      const k = fetch.knock;
      sun.push(sun.hub, 3.9 * k, -7.6 * k);
    }
    carry(s);
  }
  // the visitor's own spots
  function carry(s) {
    const k = Math.round(s.u);
    sun.carry((a, b) => {
      const p = stops[k].eye.meets(a * s.W, b * s.H);
      return p && p[1] > 0 ? p : null;
    });
  }
  // Fetch is at the quiet places, where the camera sees the foot of the rock, and on its edge when the moon comes
  function follow(s, dt) {
    const at = CHASE.find((c) => s.u >= c.from && s.u <= c.to);
    if (!at) return (den = null);
    const low = at.rim ? s.H * 0.36 : s.H * 0.8;
    const a = eye.meets(0, low, at.z),
      b = eye.meets(s.W, low, at.z);
    if (!a || !b) return (den = null);
    const wide = b[0] - a[0],
      free = s.W < 700 ? at.free : [0.2, 0.2]; // a phone sees one big mirror in front of him
    const top = (x) => crest(x, stops[4].lower) + max(edge(x - 0.7), edge(x), edge(x + 0.7));
    const now = {
      at,
      z: at.z,
      post: at.post && wiped > 0.97 ? DUSTY : null,
      room: [a[0] + wide * free[0], b[0] - wide * free[1]],
      wall: at.floor || at.rim ? null : [0, s.W].map((x) => eye.meets(x, s.H * 0.7)?.[0] ?? eye.at[0]),
      // from the rock to where he stands, as we see it, and back
      below: (x) => (at.floor || at.rim ? x : (eye.meets(eye.dot([x, 3, 0])[0], s.H * 0.8, at.z)?.[0] ?? x)),
      behind: (x) => (at.floor || at.rim ? x : (eye.meets(eye.dot([x, 1, at.z])[0], s.H * 0.8)?.[0] ?? x)),
      ground: at.rim ? top : () => 0,
      reach: at.rim ? 2.6 : at.floor ? 0 : 5,
      light: at.rim ? Math.sqrt(left(Math.abs(phase) * 2.06, MOON)) : 1,
    };
    if (now.wall) {
      const [l, r] = now.wall;
      now.wall = [l + (r - l) * free[0], r - (r - l) * free[1]];
    } else now.wall = now.room;
    // not behind the big mirror, where nobody sees him
    if (at.beside) {
      now.room[1] = min(now.room[1], DUSTY.x - 4.2);
      now.room[0] = max(a[0] + wide * 0.15, min(now.room[0], now.room[1] - 5));
    }
    const fresh = !den || !!den.at.rim !== !!at.rim || Math.abs(fetch.dog.x - (a[0] + b[0]) / 2) > wide * 0.9;
    den = now;
    if (fresh) (s.calm ? fetch.place : fetch.enter)(now);
    if (dt) {
      const was = fetch.since;
      fetch.step(dt, now);
      if (fetch.since < was) noise('glass');
    }
  }
  // where the spots wait for their turn to climb: in the lower half of the window, where the words are gone
  function flock(s) {
    const [x, y] = eye.meets(s.W / 2, s.H * 0.72) ?? [eye.at[0], 10],
      off = s.calm ? 1 : clip((s.u - 2.01) / 0.05);
    return { x, y, w: 40 * eye.across * 1.7, h: 40 * eye.high * 0.62, off, t: s.calm ? 0 : s.t };
  }
  // the spot he is after: on the rock, and at the last stop just below its edge
  const caught = () => {
    const { x, y } = fetch.spot;
    return den.at.rim ? [x, den.ground(x) - 4.4 + y] : [x, y];
  };
  // the head of the tower, as it is seen before the rock
  function towardsHead() {
    const [x, y, d] = eye.dot([TOWER.x, TOWER.high, TOWER.z]);
    return d > 0 ? eye.meets(x, y) : null;
  }

  /* ---- the picture ---- */
  function draw(s) {
    const { u, t } = s;
    const d = phase * 2.06,
      part = left(Math.abs(d), MOON);
    const day = weather(u, s.calm ? 1 : clip((dawn - 0.25) / (OPENING - 0.4)), part);
    const bite = [-d * 0.86, -d * 0.5, MOON, max(part, 0.0)]; // upside down, as every picture through a small hole is
    const total = ease((0.03 - Math.abs(phase)) / 0.018);
    const near1 = (k, r = 0.6) => Math.abs(u - k) < r;
    const flick = (x) => x * (1 + 0.03 * sin(t * 13) * sin(t * 7.3));

    // the sky's sun
    const rise = ease(dawn / OPENING),
      s4 = stops[4].sun;
    const place =
      u < 3 ? [mix(0.12, -0.5, clip(u / 3)), mix(mix(0.36, 0.66, rise), 1.1, clip(u * 1.4)), 0.035] : null;
    const w4 = ease((u - 3.2) / 0.4);
    const sunAt = place ?? [mix(-0.5, s4[0], w4), mix(1.1, s4[1], w4), mix(0.035, s4[2], w4)];
    const daylight = [0, 1, 2].map((i) =>
      min(
        1.15,
        0.12 +
          ((1.25 * day.stone[i]) / 0.33) * 0.55 +
          0.5 * day.sunlit * [1, 0.9, 0.8][i] * mix(0.3, 1, part),
      ),
    );

    // after the dark: how long ago the first light broke out
    const since = u > 3.9 && !s.calm && end % ROUND >= BEAD ? (end % ROUND) - BEAD : 99;
    const burst = ease(since / 0.14) * (1 - ease((since - 0.5) / 2.4));
    // the moon's shadow runs over the rock before the dark, and off it again after
    const late = u > 3.9 && !s.calm ? (end % ROUND) - LAST_LIGHT : -9;
    const umbra =
      since < 9
        ? [mix(-2, 2.2, clip(since / 1.1)), 0.8, -1]
        : [mix(-2.2, 2, clip(late / 1.9 + 1)), 0.72 * (1 - ease((late - 0.3) / 1.6)), 1];

    /* light on the rock */
    rock.clear();
    const blink = near1(1, 0.3) ? morse(message) : null;
    const tremble = s.calm ? 0 : 0.035,
      rects = shades(s);
    if (sun.now !== 'low' && sun.now !== 'point') {
      const dim = sun.now === 'frame' ? 0.66 : 1,
        hub = sun.hub,
        // a thin sun is dim. An eye that has got used to the dark sees it all the same
        thin = sun.now === 'last' ? 1.8 + 1.3 * clip((0.3 - part) / 0.25) + 1.1 * burst : 1;
      sun.draw(
        rock,
        half * (dawn < 1.2 ? 1 + 0.5 * (1 - ease((dawn - 0.6) / 0.6)) : 1),
        (i, mine) => {
          if (mine)
            return thin * clip((crest(sun.s.x[i], stops[4].lower) + 1 - sun.s.y[i]) * 2) * quiet(rects, i);
          let a = dim * (1 + tremble * sin(t * 5 + i * 2.1)) * quiet(rects, i);
          if (i === hub) a *= ease((wiped - 0.86) / 0.12) * 1.3;
          a *= thin;
          if (sun.now === 'climb') a *= sun.up(i) > 0 ? ease((1 - sun.up(i)) * 14) : 0.66;
          if (blink && sun.now === 'sign') a *= 0.4 + 0.75 * blink[sun.group[i]];
          return a;
        },
        sun.now === 'frame' ? BULB : SUN,
        BULB,
      );
    }
    if (den && !den.at.floor && fetch.spot.light > 0.02) {
      const [x, y] = caught(),
        r = half * (den.at.rim ? 1.7 : 2.1);
      rock.put(x, y, r, r, 0, SPOT, 0, SUN, fetch.spot.light * (den.at.rim ? 3 : 1) * dimmed(rects, x, y));
    }
    if (near1(2, 0.62)) {
      const on = ease(1 - (Math.abs(u - 2) - 0.34) / 0.26);
      // nobody is home where words come by
      const home = s.calm ? 1 : clip(1 - (scrollY - stops[2].end) / 160);
      windows.forEach(
        ([x, y, r], i) =>
          openWindows > i &&
          home > 0 &&
          rock.put(x, y, r, r * 1.5, 0, WINDOW, 0, [1, 0.72, 0.34], clip(openWindows - i) * 0.95 * home),
      );
      apps.draw(t, on, hauled(s, 2, apps.box));
    }
    if (near1(4, 0.3)) {
      // when it is dark, somebody lights a lamp here and there
      const b = stops[4].name;
      for (let i = 0; i < 9; i++)
        if (total * 12 > i * 0.7)
          rock.put(
            b.x + (((i * 0.7549 + 0.2) % 1) - 0.5) * b.w * 0.92,
            b.y + (((i * 0.5698 + 0.4) % 1) - 0.62) * b.h * 0.7,
            0.42,
            0.63,
            0,
            WINDOW,
            0,
            [1, 0.62, 0.28],
            clip(total * 12 - i * 0.7) * 0.9,
          );
    }
    // the part of the rock that is in sight. Where the camera looks along it, that is more on one side
    const seen = [[0, 0], [s.W, 0], [0, s.H], [s.W, s.H]].map((c) => eye.meets(...c)); // prettier-ignore
    const reach = 40 * max(eye.across, eye.high) * 2;
    const [mx, my] = eye.meets(s.W / 2, s.H / 2) ?? eye.at;
    const x0 = seen[0] && seen[2] ? max(mx - reach, min(seen[0][0], seen[2][0])) : mx - reach,
      x1 = seen[1] && seen[3] ? min(mx + reach, max(seen[1][0], seen[3][0])) : mx + reach,
      y0 = max(-2, seen[2] && seen[3] ? min(seen[2][1], seen[3][1]) : my - reach),
      y1 = min(72, seen[0] && seen[1] ? max(seen[0][1], seen[1][1]) : my + reach);
    const win = [(x0 + x1) / 2, (y0 + y1) / 2, max(1, (x1 - x0) * 0.52), max(1, (y1 - y0) * 0.52)];
    // the sun in the window, always round
    const toSun = [sunAt[0], sunAt[1], -1],
      deep1 = max(
        1e-3,
        toSun.reduce((a, v, i) => a + v * eye.front[i], 0),
      ),
      sx = toSun.reduce((a, v, i) => a + v * eye.right[i], 0) / deep1 / eye.across,
      sy = toSun.reduce((a, v, i) => a + v * eye.up[i], 0) / deep1 / eye.high;
    const strong = [bite[0], bite[1], MOON, Math.sqrt(max(0, part))];
    rock.glow(win, strong, stone);

    /* the rock, the floor, the sky */
    kit.onto(null);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    kit.use(stage, {
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((v) => v * eye.across),
      up: eye.up.map((v) => v * eye.high),
      rock: stone,
      heaven: sky,
      spots: rock.map,
      win,
      ...day,
      sun: [sx, sy, sunAt[2] / eye.high, day.glare * mix(0.25, 1, Math.sqrt(part))],
      glare: [
        -0.86 * Math.sign(d || 1),
        -0.5 * Math.sign(d || 1),
        u > 3.2 ? w4 * (0.34 * ease(part / 0.03) + 1.25 * burst) : 0,
        eye.across / eye.high,
      ],
      moon: [d * 0.86, d * 0.5, MOON, ease((0.05 - Math.abs(phase)) / 0.03)],
      hour: [day.sunlit * (0.25 + 0.75 * part), mix(60, day.shade, rise), day.stars, day.edge],
      deep: [level.now === 'full' ? 1 : 0, (2 * eye.high) / (s.H * s.sharp), s.calm ? 0 : t, stops[4].lower],
      umbra,
    });
    kit.fill();
    const rows = eye.rows.flat();
    rock.draw(rows, win, strong, stone, t);

    /* mirrors and everything with a body */
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    mirrors.clear();
    for (const m of mirrors.stand) {
      if (Math.abs(m.x - eye.at[0]) > 46) continue;
      const i = min(m.spot ?? 0, sun.s.n - 1);
      mirrors.aim(
        m,
        sun.s.x[i],
        sun.s.y[i],
        (s.calm ? 0 : 0.05) * sin(m.x * 0.32 - t * 1.25 + m.z * 0.2) + 0.03 * sin(m.turn * 40),
      );
    }
    let blaze = 0;
    const aim = [-0.24, 0.5, 0.83];
    if (u < 0.95) {
      // the giant tips so that the sun crosses the eye half way
      const v = [GIANT.x - eye.at[0], GIANT.y - eye.at[1], GIANT.z - eye.at[2]],
        long = hypot(...v),
        n = aim.map((a, i) => a - v[i] / long),
        off = clip((u - 0.485) * 2.6 + 0.5) - 0.5;
      mirrors.put(
        GIANT.x,
        GIANT.y,
        GIANT.z,
        GIANT.size,
        Math.atan2(n[0], n[2]) + off,
        Math.atan2(n[1], hypot(n[0], n[2])) + off * 0.35,
      );
      blaze = Math.exp(-((((u - 0.485) * 2.6) / 0.2) ** 2)) * day.sunlit;
    }
    const knock = den?.post ? fetch.knock : 0;
    if (Math.abs(u - 1.5) < 0.45)
      mirrors.put(DUSTY.x, DUSTY.y, DUSTY.z, DUSTY.size, -0.18 + 0.42 * knock, 0.3 - 0.34 * knock, 1);
    const long = hypot(...aim);
    mirrors.draw({
      rows,
      eye: eye.at,
      ...day,
      sun: [...aim.map((a) => a / long), day.sunlit * mix(0.1, 1, part)],
      hour: [day.sunlit * (0.25 + 0.75 * part), mix(60, day.shade, rise), 0, 0],
      wiped: [PI * 0.5 - wiped * PI * 2.02, wiped > 0.001 ? 1 : 0, wiped],
    });

    parts.begin(eye.at, (s.sharp * s.H) / (2 * eye.high));
    const heat = [TOWER.x, TOWER.high, TOWER.z, hot * 1.4];
    const risen = (k, p) => ({ ...p, y: p.y + hauled(s, k, p) });
    if (blaze > 0.004) {
      flare(parts, null, GIANT.x - 0.4, GIANT.y + 0.5, GIANT.z + 0.6, 8, 0xfff0c8, 1.1 * blaze, 0.12);
      flare(parts, null, GIANT.x - 0.4, GIANT.y + 0.5, GIANT.z + 0.7, 13, 0xffb665, 0.5 * blaze, 0, true);
    }
    if (near1(1, 0.75))
      lamp(
        parts,
        risen(1, stops[1].lamp),
        [stops[1].sign.x, stops[1].sign.y, 0],
        blink ? max(...blink) : 0.1,
        t,
      );
    if (near1(1.5, 0.42))
      wiping(parts, { x: DUSTY.x + 2.2, z: DUSTY.z + 2.2 }, wiped, t, den?.post ? fetch.since : 99);
    if (den) {
      const { dog } = fetch,
        k = den.at.rim ? 0.0118 : 0.0066;
      runner(parts, mount(null, dog.x, dog.y + dog.up, dog.z, k), dog, t);
      if (den.at.floor) pool(parts, fetch.spot.x, dog.z + 0.5, 0.62, fetch.spot.light * day.sunlit);
      if (!den.at.rim)
        under(parts, dog.x, 0, dog.z, 2.6 - 0.4 * dog.up, 1.5 - 0.2 * dog.up, 0.7 - 0.15 * dog.up);
    }
    if (near1(2, 0.8)) cradle(parts, risen(2, stops[2].cradle), max(busy, 0.12 + 0.1 * sin(t)), t, 1);
    if (u > 1.9 && u < 3.7) tower(parts, TOWER, hot, t);
    if (u > 2.3 && u < 3 && hot > 0.03) {
      const head = [TOWER.x, TOWER.high, TOWER.z];
      let k = 0;
      for (const m of mirrors.stand) {
        if (Math.abs(m.x - TOWER.x) > 24 || k++ > (level.now === 'full' ? 70 : 26)) continue;
        beam(parts, null, 0xffc97a, m.x, m.y, m.z, ...head, 0.5, 0.2 * hot * flick(1));
      }
    }
    if (u > 2.45 && u < 3.9) {
      const g = stops[3].glider,
        up = ease((u - 2.5) / 0.5),
        off = clip(u - 3) ** 1.4 * 60;
      const lean = s.calm ? 0 : sin(PI * ease(bank / 2.4));
      const at = {
        x: mix(TOWER.x + 2, g.x, up) + off + lean * side * 90 * g.k,
        y:
          mix(TOWER.high + 5, g.y, up) + off * 0.4 + (s.calm ? 0 : 26 * g.k * cos(t * 1.1)) + lean * 60 * g.k,
        z: mix(TOWER.z + 9, g.z, up),
        k: g.k,
        climb: 0.4 * (1 - up),
      };
      glider(parts, at, t, lean, side * mix(1, -1, ease(bank / 2.4)));
      ropes(s, at);
    }
    // beams: the very first ray, and those to a finger
    if (dawn < 1.6 && firstRay && u < 0.3) {
      const m = mirrors.stand.reduce((a, b) =>
        hypot(b.x - firstRay[0], b.z - 20) < hypot(a.x - firstRay[0], a.z - 20) ? b : a,
      );
      const a = ease((dawn - 0.08) / 0.3) * (1 - ease((dawn - 1) / 0.6));
      beam(parts, null, 0xffcb86, firstRay[0] + 9, 46, 0.5, m.x, m.y, m.z, 0.9, 0.55 * a);
      beam(
        parts,
        null,
        0xffe0a8,
        m.x,
        m.y,
        m.z,
        firstRay[0],
        firstRay[1],
        0.1,
        0.8,
        0.8 * ease((dawn - 0.3) / 0.15) * (1 - ease((dawn - 1) / 0.6)),
      );
      flare(parts, null, m.x, m.y, m.z + 0.2, 9, 0xffe6b4, 1.3 * a, 0.1);
      flare(
        parts,
        null,
        firstRay[0],
        firstRay[1],
        0.2,
        7,
        0xffd084,
        0.5 * ease((dawn - 0.4) / 0.1) * (1 - ease((dawn - 1.1) / 0.5)),
        0,
        true,
      );
    }
    for (const c of calls) {
      const a = ease(c.t / 0.12) * (1 - ease((c.t - 0.5) / 0.9)) * day.sunlit * Math.sqrt(part);
      beam(parts, null, 0xffdf9e, c.from.x, c.from.y, c.from.z, c.x, c.y, 0.1, 0.55, 0.42 * a);
      flare(parts, null, c.from.x, c.from.y, c.from.z + 0.2, 5, 0xfff0cf, 1.1 * a, 0.1);
    }
    if (near1(1.5, 0.3))
      flare(
        parts,
        null,
        SUNDIAL.x,
        SUNDIAL.y,
        0.3,
        11,
        0xffe2a4,
        Math.max(0, sin(PI * clip((u - 1.53) / 0.14))) * 0.9,
        0.05,
      );
    if (level.now === 'full') dust1(t, day, part);
    const values = { rows, eye: eye.at, toSun: [-0.25, 0.8, 0.55], daylight, ...day, heat };
    parts.draw(values);
    parts.shine(values);

    // the banner, exactly behind the words of the page
    if (near1(3, 0.98)) {
      const box = s.frames[3].e.querySelector('.caption').getBoundingClientRect();
      if (box.bottom > 0 && box.top < s.H)
        banner(
          { x: box.left, y: box.top, w: box.width, h: box.height },
          s,
          daylight.map((v) => 0.25 + 0.75 * v),
          s.calm ? 0.6 : 1,
        );
    }
    // the name of ink gives way to the one of light
    const ink = u < 0.6 && dawn < OPENING ? Math.round((1 - ease((dawn - 1.25) / 0.8)) * 20) / 20 : 0;
    if (h1 && h1.dataset.ink !== String(ink)) {
      h1.dataset.ink = ink;
      h1.style.setProperty('--ink-left', ink);
    }
  }
  // A spot that lies on the words of the page burns lower, so that they can still be read. The shade behind the words is
  // larger than they are
  const SHADE = 46;
  function shades(s) {
    return [Math.floor(s.u), Math.ceil(s.u)]
      .map((k) => s.frames[k].words)
      .map((w) => [w.x - SHADE, w.x + w.w + SHADE, w.y - scrollY - SHADE, w.y - scrollY + w.h + SHADE])
      .filter((r) => r[2] < s.H && r[3] > 0);
  }
  const quiet = (rects, i) => dimmed(rects, sun.s.x[i], sun.s.y[i]);
  function dimmed(rects, across, up) {
    if (!rects.length) return 1;
    const [x, y] = eye.dot([across, up, 0]);
    let most = 0;
    for (const [a, b, c, d] of rects) most = max(most, clip(min(x - a, b - x, y - c, d - y) / 58));
    return 1 - 0.74 * most;
  }
  function ropes(s, at) {
    if (Math.abs(s.u - 3) > 0.9) return;
    const box = s.frames[3].e.querySelector('.caption').getBoundingClientRect();
    if (box.top > s.H || box.bottom < 0) return;
    for (const k of [0, 1]) {
      const p = eye.meets(box.left + 9 + k * (box.width - 18), box.top + 9, at.z);
      if (p) ropeTo(p, [at.x + (k - 0.5) * 60 * at.k, at.y - 60 * at.k, at.z - 1]);
    }
  }
  function ropeTo(a, b) {
    const n = 7;
    let was = a;
    for (let i = 1; i <= n; i++) {
      const k = i / n,
        p = [mix(a[0], b[0], k), mix(a[1], b[1], k) - 0.5 * sin(PI * k), mix(a[2], b[2], k)];
      stay(parts.peg, null, 0xe9c48a, ...was, ...p, 0.035);
      was = p;
    }
  }
  // full only: dust that drifts through the light
  function dust1(t, day, part) {
    for (let i = 0; i < 46; i++) {
      const a = (i * 0.618) % 1,
        b = (i * 0.381) % 1,
        c = (i * 0.272) % 1;
      const x = eye.at[0] + (((a + t * 0.006 * (1 + b)) % 1) - 0.5) * 30,
        y = eye.at[1] - 5 + ((b + t * 0.004) % 1) * 16,
        z = eye.at[2] - 6 - 20 * c;
      if (z < 0.5 || y < 0.3) continue;
      const g = sin(PI * (2 * c + t * 0.3)) * cos(11 * b + t * 0.5);
      if (g > 0.2) flare(parts, null, x, y, z, 0.16 + 0.3 * c, 0xffe0a4, g * 0.7 * day.sunlit * part, 0);
    }
  }
  await drive(gl, canvas, plan);
}
