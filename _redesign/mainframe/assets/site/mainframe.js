/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible } from './visible.js';
// Starts the city, films it, and keeps it at a speed the machine can manage.
import { clamp, smooth } from './kit/shape.js';
import { gpu } from './gpu.js';
import { HUES } from './air.js';
import { engraving, sheet } from './engrave.js';
import { past, plan, sorted, visible } from './city.js';
import { letters, shapes } from './name.js';
import { glass } from './glass.js';
import { ground } from './ground.js';
import { film } from './film.js';
import { solids } from './solid.js';
import { Ride, frame } from './ride.js';
import { Hunt } from './hunt.js';
import { prepared } from './linking.js';
import { Roof } from './roof.js';
import { Wall } from './wall.js';
import { apps } from './apps.js';
import { Corner } from './corner.js';
import { Hands } from './hands.js';
import { Room, SHAPE } from './room.js';
import person, { list, tiles } from './speller.js';
import { afterTurn, bookmark, leaveScene } from './reader.js';
import { pane, lay, spot } from './pin.js';
import { Sound } from './sound/sound.js';
import { plan as tune } from './tune.js';

const asked = new URLSearchParams(location.search);
const pinned = asked.has('u') || asked.has('still');
const OPEN = [0, -9, 0.1, 0.1]; // no words to keep the picture quiet for
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('.city');
const root = document.documentElement;
const low = root.hasAttribute('data-low-power');
const exit = new AbortController();
const { signal } = exit;

function upright() {
  for (const e of document.querySelectorAll('[data-tube],[data-note]')) {
    e.style.transform = '';
    e.querySelector('a').style.fontSize = '';
  }
}
function measurePane() {
  const screen = root.clientWidth,
    height = root.clientHeight || innerHeight;
  const split = height < 580 && screen >= height * 0.95;
  const width = split ? Math.min(Math.round(screen * 0.45), Math.round(height * 0.89)) : screen;
  const native = screen < 1080 || height < 700 || matchMedia('(pointer: coarse)').matches;
  Object.assign(pane, { split, native, width, height, screen });
  root.classList.toggle('console', split);
  root.classList.toggle('labels', native);
  root.style.setProperty('--skyline', width + 'px');
  if (native) upright();
}

const SHARP = [1.5, 1.25, 1, 0.82, 0.68, 0.55]; // dots of the picture to one dot of the page, best first
const FIRST = 2; // where to start: most screens are fine with this
const SHUTTER = 1 / 14; // how long the shutter stays open, in seconds
const POOLS = 4; // how many things throw light on the street at once
const DIVE = { wait: 0.35, secs: 2.1 }; // how the visit starts: a moment at the desk, then into the monitor
const STILL = 24; // steps the city takes at once, for somebody who has asked for no motion

// Nothing may stand between the first view and the feet of the letters. Beside them, tall glass frames the picture.
function ceiling(eye, rows, two) {
  return (x, z) => {
    let top = z < rows.at(-1) - 20 ? 46 + 26 * Math.sin(x * 0.02 + z * 0.013) ** 2 : 66;
    for (const row of rows) {
      if (z < row) continue;
      const s = clamp((eye[2] - z) / (eye[2] - row), 0.02, 1);
      const inside = two || (x > -350 * s - 30 && x < 250 * s + 30);
      top = Math.min(inside ? top : 120 + 40 * Math.sin(x), inside ? eye[1] - (eye[1] - 5) * s - 4 : 160);
    }
    return Math.min(top, two ? 78 : 160);
  };
}

// the posts are kept as HTML, so an apostrophe may arrive as a code
const readable = (s) =>
  new DOMParser().parseFromString(s.replace(/</g, '&lt;'), 'text/html').body.textContent;

const sound = new Sound(tune);
const play = (name, o) => sound.play(name, o);

async function writing() {
  const texts = await (await fetch(new URL('./writing.json', import.meta.url))).json();
  for (const t of texts) t.text = readable(t.text);
  return sheet(texts);
}
function plain() {
  if (signal.aborted) return;
  const stay = leaveScene();
  exit.abort();
  sound.set(false, { save: false });
  window.world = window.photograph = undefined;
  upright();
  canvas.hidden = true;
  root.classList.remove('js', 'labels', 'console', 'filmed', 'inside', 'on-glass', 'on-notes');
  root.classList.add('plain', 'flat');
  stay();
}
async function start() {
  canvas.addEventListener('webglcontextlost', plain, { signal });
  const g = gpu(canvas, pinned);
  const { gl, target, into } = g;
  const written = await writing();
  const { at } = written;
  const pictures = engraving(g, written);
  if (signal.aborted) return;
  measurePane();
  const tall = () => pane.split || pane.width < pane.height * 0.8;
  const two = tall(); // the name stands in two rows for a tall window. Turning the phone moves the camera, not the city
  const name = letters(two, ...person.name.toUpperCase().split(/\s+/));
  const first = two ? [0, 330, 520] : [2, 74, 560];
  const towers = plan(at, ceiling(first, name.rows, two), name.rows, { apps: list.length });
  const shelves = towers.filter((t) => t.shelf !== undefined).sort((a, b) => a.shelf - b.shelf);
  const blocks = glass(g, at, name, towers.length);
  const floor = ground(g);
  const stock = film(g);
  const model = solids(g);
  await prepared(gl);
  if (signal.aborted) return;
  const ride = new Ride([...document.querySelectorAll('.stop')], shelves[0], two);
  const hunt = new Hunt({ ride, shelves, at, model, pictures, two: tall, play, signal });
  const set = { ride, at, model, play, two: tall, signal };
  const roof = new Roof({ ...set, count: document.querySelectorAll('[data-dish]').length });
  const wall = new Wall(set);
  const corner = new Corner(set);
  corner.go(apps.at, true, true);
  corner.snap = calm.matches;
  const room = new Room(set);
  const tube = target(low ? 640 : 1024, low ? 480 : 768, { format: gl.RGBA8 }); // the picture on the monitor in the room

  const late = tiles.filter((t) => t.late).map((t) => t.letter.charCodeAt(0));
  const same = {
    uCut: pictures.cut,
    uWhich: pictures.which,
    uDark: pictures.dark,
    uShape: shapes(g),
    uStand: new Float32Array(name.all.flatMap((l) => [l.x, l.z, l.plan, 0])),
    uRows: [name.rows[0], name.rows.at(-1)],
    uHue: new Float32Array(HUES.flat()),
    uHueNew: new Float32Array(HUES.flat()),
    uPaint: [0, 0, -100, 0],
    uBlast: [0, 0, -100, 0],
    uLate: Float32Array.from({ length: 8 }, (_, i) => late[i % late.length] ?? 32), // what every tower says for a moment after the bang
    uLates: late.length,
    uPool: new Float32Array(POOLS * 4),
    uPoolHue: new Float32Array(POOLS * 3),
    uBusy: 0,
  };
  let view = null;
  const hands = new Hands({
    signal,
    play,
    towers,
    same,
    view: () => view,
    busy: (more) => (same.uBusy = Math.min(1.6, same.uBusy + more)),
    touch: (x, y, on) =>
      room.out > 0.5
        ? room.touch(x, y, (p) => spot(seat, p))
        : Math.abs(ride.u - 4) < 0.3 && corner.touch(x, y, on),
  });
  const actors = [hunt, roof, wall, corner, hands];
  let [W, H, picture, mirror] = [0, 0];
  let level = pinned ? 0 : FIRST;
  let clock = 20; // the city's own time: it runs faster when there is something to do
  let shots = 0;
  let was = null;
  let shown = [];
  let quiet = null;
  let mood = -1; // the stop the music is playing for
  let dived = false; // whether the letters of the name are behind us
  let desk = 0; // above 0 while the visit starts at the desk, 0 as soon as we are in the city

  function size() {
    const most = Math.min(
      devicePixelRatio,
      SHARP[level],
      Math.sqrt((low ? 720000 : 1700000) / (pane.width * pane.height)),
    );
    const width = Math.max(2, Math.round(pane.width * most)),
      height = Math.max(2, Math.round(pane.height * most));
    if (width === W && height === H) return;
    W = width;
    H = height;
    canvas.width = W;
    canvas.height = H;
    picture?.drop();
    mirror?.drop();
    picture = target(W, H, {
      format: gl.R11F_G11F_B10F,
      samples: low ? 0 : level > 3 ? 2 : 4,
      second: gl.R16F,
      depth: true,
    });
    mirror = target(Math.ceil(W / 3), Math.ceil(H / 3), { levels: 6, depth: true });
    stock.size(W, H);
    was = null;
  }

  // the part of the window that the words of this stop cover: from left, to right, from the foot, to the top
  function words() {
    const box = ride.stops[Math.round(ride.u)]?.querySelector('.words')?.getBoundingClientRect();
    if (!box || box.bottom < 0 || box.top > innerHeight) return null;
    return [
      box.left / innerWidth,
      box.right / innerWidth,
      1 - box.bottom / innerHeight,
      1 - box.top / innerHeight,
    ];
  }

  // the same as the film wants it: the middle and half the size, from -1 to 1
  const shade = () =>
    quiet
      ? [quiet[0] + quiet[1] - 1, quiet[2] + quiet[3] - 1, quiet[1] - quiet[0], quiet[3] - quiet[2]]
      : OPEN;

  function move(dt, elapsed = dt) {
    ride.tick(elapsed, pinned || calm.matches ? ride.u : undefined);
    if (desk) desk = Math.max(0, desk - elapsed * (scrollY > 9 ? 3 : 1)); // whoever scrolls already is let in faster
    root.classList.toggle('inside', !desk);
    const before = room.out;
    room.stand(Math.max(ride.pose.out, smooth(0, DIVE.secs, desk)), !desk);
    if (room.out > 0.4 !== before > 0.4) play('modem', { gain: 0.8 });
    room.tick(dt);
    const here = Math.round(ride.u);
    if (here !== mood) sound.mood((mood = here));
    const between = ride.u > 2.55;
    if (between !== dived && !ride.off) play('dive');
    dived = between;
    same.uBusy += (Math.min(1, Math.abs(ride.speed) * 1.6) - same.uBusy) * (1 - Math.exp(-dt * 4));
    clock += dt * (1 + same.uBusy * 1.5);
    for (const t of towers) {
      t.quiet += ((t.hush ? 0.13 : 1 - 0.86 * ride.hush) - t.quiet) * (1 - Math.exp(-dt * 9));
      t.lit += ((t.glow ?? 1) - t.lit) * (1 - Math.exp(-dt * (t.glow > t.lit ? 14 : 2.4)));
      t.glow = 1;
    }
    for (const a of actors) a.tick(dt, clock, ride);
  }

  // the city, developed onto the page, or onto the monitor when we are out in the room
  function city(dt, to = null) {
    view = {
      ...same,
      ...hunt.reading,
      ...Object.assign({}, ...actors.map((a) => a.uniforms)),
      ...frame({ ...ride.pose, ...window.pose }, W, H, to ? SHAPE : 0),
      uTime: clock,
    };
    const pools = actors.flatMap((a) => a.pools ?? []).slice(0, POOLS);
    same.uPool.fill(0);
    same.uPoolHue.fill(0);
    pools.forEach((p, i) => {
      same.uPool.set([p.x, p.z, p.wide, 0], i * 4);
      same.uPoolHue.set(p.hue, i * 3);
    });
    sorted(towers, view.uEye, name.rows);
    shown = visible(towers, view, quiet);
    const others = actors
      .flatMap((a) => a.models ?? [])
      .map((m) => ({
        past: past(m.at[2], view.uEye, name.rows),
        far: Math.hypot(m.at[0] - view.uEye[0], m.at[2] - view.uEye[2]) - (m.wide ?? 0),
        draw: (values) => m.group.draw(values),
      }));
    blocks.arrange(shown, view.uEye, others);
    into(mirror);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    blocks.draw({ ...view, uPix: view.uPix * 3, uIris: 0 }, true);
    mirror.settle();
    into(picture);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    floor(view, mirror.t);
    blocks.draw(view, false);
    gl.disable(gl.DEPTH_TEST);
    picture.settle();
    const ink = to ? OPEN : shade();
    const moved =
      was && dt > 0 && dt < 0.3
        ? {
            uAxesWas: was.uAxes,
            uLensWas: was.uLens,
            uMoved: view.uEye.map((v, i) => v - was.uEye[i]),
            uOpen: Math.min(6, SHUTTER / dt),
          }
        : null;
    const fast = moved && Math.hypot(...moved.uMoved) / dt > 2;
    stock.develop(picture, view, {
      ink,
      frame: shots++,
      flare: ride.pose.flare,
      moved: fast ? moved : null,
      to,
    });
    was = view;
  }

  let seat = null; // how the camera in the room sees it
  function home() {
    seat = { ...same, ...room.view(W, H), uTime: clock, uScreen: tube.t };
    into(picture);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CCW);
    room.group.draw(seat);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    picture.settle();
    stock.develop(picture, seat, { ink: shade(), frame: shots, flare: 0.03 });
    const through = 1 - smooth(0.03, 0.2, room.out);
    if (through > 0) stock.lay(tube, SHAPE, through);
  }

  function draw(dt) {
    quiet = pane.split ? null : words();
    if (room.out > 0.001) {
      // from the desk nobody can tell whether the small picture is new every time
      if (room.out < 0.5 || dt === 0 || shots++ % 3 === 0) city(dt, tube);
      home();
    } else city(dt);
    pin();
  }

  // the titles stand on the glass of the picture tubes. In a tall window they are too small for that and stay in the list
  function pin() {
    const flat = (name, near, quads, seen) => {
      if (near !== root.classList.contains(name)) root.classList.toggle(name, near);
      if (!near) return;
      for (const q of quads) {
        const corners = q.corners.map((p) => spot(seen, p));
        if (corners.every(Boolean)) lay(q.el, corners, q.wide, q.high);
      }
    };
    flat('on-glass', !pane.native && !tall() && Math.abs(ride.u - 3) < 0.3, wall.quads, view);
    flat('on-notes', !pane.native && !tall() && room.out > 0.8 && !desk, room.quads, seat);
  }

  function measure() {
    root.classList.add('inside');
    ride.measure(tall());
    root.classList.toggle('inside', !desk);
    wall.measure(pane.native || tall());
    roof.measure(pane.native || tall());
  }
  function land(i, element, button) {
    const top = afterTurn(ride.tops[i], element, null, () => ({ top: 8, bottom: innerHeight - 8 }), button);
    scrollTo({ top, behavior: 'instant' });
    ride.jump(i);
  }

  const restore = bookmark();
  measurePane();
  root.classList.add('js', 'filmed');
  size();
  measure();
  restore(land);

  // At full size titles are attached to the glass, beyond the reach of native scrolling.
  // Tab must bring the whole display into view before the browser paints focus.
  addEventListener(
    'focusin',
    (e) => {
      if (pinned || pane.native || tall() || !e.target.closest('[data-tube],[data-note]')) return;
      const part = e.target.closest('.stop');
      const n = ride.stops.indexOf(part);
      if (n < 0) return;
      land(n, part);
      if (!calm.matches) {
        move(0);
        draw(0);
      }
    },
    { signal },
  );
  addEventListener(
    'resize',
    () => {
      if (!root.clientWidth || !root.clientHeight) return;
      const turn = pane.screen !== root.clientWidth;
      const i = Math.round(ride.u);
      measurePane();
      size();
      measure();
      if (turn && !pinned) land(i, ride.stops[i]);
      if (pinned) {
        move(0.05);
        draw(0);
      } else if (calm.matches) still(true);
    },
    { signal },
  );
  document.fonts.ready.then(() => {
    if (!signal.aborted) measure();
  });
  // Changed lines or a longer app name can move every stop below it.
  const observe = new ResizeObserver(() => {
    if (!desk) ride.measure(tall());
  });
  for (const stop of ride.stops) observe.observe(stop);
  signal.addEventListener('abort', () => observe.disconnect());

  window.world = {
    towers,
    ride,
    hunt,
    corner,
    roof,
    wall,
    hands,
    room,
    view: () => frame(ride.pose, W, H),
    drawn: () => shown,
    run: (n = 1) => {
      for (let i = 0; i < n; i++) move(0.05);
      draw(0);
    },
  };
  window.photograph = (u, warm = 0, secs = 0) => {
    scrollTo(0, ride.tops[Math.min(Math.floor(u), ride.tops.length - 1)] ?? 0);
    ride.jump(u);
    clock = 20 + secs;
    for (let i = 0; i < Math.max(8, warm); i++) move(0.05);
    draw(0);
    for (let i = 0; i < 12; i++) move(0.05);
    draw(0);
    return {
      blocks: shown.length,
      triangles: blocks.count() + actors.flatMap((a) => a.models ?? []).reduce((s, m) => s + m.group.size, 0),
    };
  };
  const off = apps.onFrame(() => {
    const snap = calm.matches || pinned;
    corner.go(apps.at, snap);
    if (snap) {
      ride.shift = -corner.along * corner.spacing * smooth(0.55, 0.12, Math.abs(ride.u - 4));
      move(0.05);
      draw(0);
    }
  });
  signal.addEventListener('abort', off);
  ride.jump(Number(asked.get('u') ?? Math.round(ride.wanted())));
  if (pinned) {
    window.photograph(ride.u);
    document.title += ' ready';
    return;
  }

  // without motion: one picture for every stop, and a new one when something has been asked for
  let ready = false;
  let waiting = 0,
    change = false;
  let stop = -1;
  let raised = 0;
  function still(fresh) {
    const u = Math.round(ride.wanted());
    const climb = Math.abs(ride.lifted - raised) > 0.12; // a long text has been scrolled over the picture
    if (u === stop && !fresh && !climb) return;
    const steps = u === stop && !fresh ? STILL / 10 : STILL;
    if (u !== stop) ride.jump((stop = u));
    raised = ride.lifted;
    for (let i = 0; i < steps; i++) move(0.05);
    draw(0);
  }
  const again = (fresh) => (event) => {
    if (event?.target?.closest?.('.apps')) return;
    if (!calm.matches || !ready) return;
    change ||= fresh;
    if (waiting) return;
    waiting = requestAnimationFrame(() => {
      waiting = 0;
      if (calm.matches) still(change);
      change = false;
    });
  };
  signal.addEventListener('abort', () => cancelAnimationFrame(waiting));
  addEventListener('scroll', again(false), { passive: true, signal });
  for (const name of ['click', 'focusin']) addEventListener(name, again(true), { signal });
  calm.addEventListener(
    'change',
    () => {
      // A paused flight must never leave its destination round the corner.
      corner.go(apps.at, true, true);
      corner.snap = calm.matches;
      stop = -1;
      scheduleScene();
    },
    { signal },
  );

  // the loop: when pictures come too slowly the picture gets smaller, when there is time to spare it gets sharper again
  let then = 0;
  let slow = 0;
  let easy = 0;
  function began() {
    if (ready) return;
    ready = true;
    document.title += ' ready';
  }
  function turn(now) {
    if (calm.matches) {
      still();
      began();
      return false;
    }
    const gap = then ? now - then : 16;
    then = now;
    if (gap < 1500) {
      slow = gap > 22 ? slow + 1 : Math.max(0, slow - 0.5);
      easy = gap < 14 ? easy + 1 : gap > 18 ? 0 : easy;
      if (slow > 14 && level < SHARP.length - 1) {
        level++;
        slow = easy = 0;
        size();
      } else if (easy > 400 && level > 1) {
        level--;
        slow = easy = 0;
        size();
      }
    }
    const dt = Math.min(0.05, gap / 1000);
    move(dt, gap / 1000);
    draw(dt);
    began();
  }
  if (!low && !calm.matches && scrollY < innerHeight / 2) desk = DIVE.secs + DIVE.wait;
  let cancel;
  function scheduleScene() {
    cancel?.();
    cancel = whileVisible(turn, {
      signal,
      resume() {
        then = 0;
      },
    });
  }
  scheduleScene();
}

start().catch((e) => {
  plain();
  if (pinned) throw e;
});
