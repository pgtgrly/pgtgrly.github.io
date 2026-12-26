/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs the page: the camera, the visitor's brush and the page's own, everybody who lives in the valley, and when to paint a new picture.
import { apps } from './apps.js';
import { Air } from './air.js';
import { Boats } from './boats.js';
import { Strokes } from './brush.js';
import { Cast } from './cast.js';
import { clamp, smooth } from './chance.js';
import { cursor } from './cursor.js';
import { bridge, gate, wheel } from './farm.js';
import { gpu } from './gpu.js';
import { Hand, meaning } from './hand.js';
import { lay } from './pin.js';
import { Ride } from './ride.js';
import { makeStage } from './stage.js';
import { finder } from './touch.js';
import { Sound } from './sound/sound.js';
import { plan as tune } from './tune.js';
import { valley } from './valley.js';
import { look } from './view.js';
import { LATER } from './wake.js';

const root = document.documentElement;
const canvas = document.getElementById('sheet');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const asked = new URLSearchParams(location.search);
const pinned = asked.has('u') || asked.has('still');
const sound = new Sound(tune);
const play = (name, o) => sound.play(name, o);

const SHARP = [2, 1.7, 1.45, 1.2, 1, 0.8]; // dots to a point of the page, from the best picture to the quickest
const MOST = 5.4e6; // dots in a picture at the most
const TICK = 1 / 12; // people, water and grass are drawn anew twelve times a second, as in a drawn film
const CONTROL = 'a, button, input, select, textarea, summary';
const TEXT = '.words :is(p, h2, h3, li), .aside'; // a mouse selects these instead of painting over them

// Where the page's own brush goes, for whoever only scrolls. way: from where to where on the road (see ride.js). rest: it starts by itself when the visitor has stood at this stop for so many seconds.
const WIDE = [
  {
    stop: 0,
    way: [0.06, 0.6],
    rest: 8,
    secs: 3.4,
    places: [
      [-33, -14],
      [-27, -27],
      [-15, -20],
      [-4, -27],
      [7, -19],
      [13, -27],
      [12, -8],
      [-2, 4],
      [-14, 2],
      [-26, 6],
      [-24, 12],
    ],
  },
  {
    stop: 0,
    way: [0.3, 0.95],
    rest: 12,
    secs: 4,
    spot: 3,
    reach: 15,
    places: [
      [14, 10],
      [24, -8],
      [34, -30],
      [12, -62],
      [16, -122],
      [44, -118],
      [72, -124],
      [-10, -112],
      [-70, -114],
    ],
  },
  {
    stop: 0,
    way: [0.4, 0.8],
    rest: 12.5,
    secs: 2,
    reach: 16,
    places: [
      [112, 32],
      [100, 36],
      [90, 40],
    ],
    unseen: true,
  },
  {
    stop: 1,
    way: [1.15, 2.05],
    rest: 0.6,
    secs: 3,
    reach: 14,
    places: [
      [-26, 14],
      [-38, 8],
      [-50, 4],
      [-44, -3],
      [-58, -8],
      [-46, -14],
      [-34, -24],
      [-52, -34],
      [-66, -48],
    ],
  },
  {
    stop: 2,
    way: [3.2, 4.05],
    rest: 0.6,
    secs: 2.6,
    places: [
      [2, 16],
      [10, 12],
      [20, 14],
      [28, 4],
      [22, -12],
      [8, -4],
      [2, 2],
    ],
  },
  {
    stop: 2,
    way: [4.3, 4.7],
    rest: 3.6,
    secs: 1.4,
    spot: 1.2,
    reach: 13,
    places: [
      [21.4, -7.6],
      [18.6, -6.2],
      [15.4, -4.5],
      [13, 0.4],
    ],
  },
  {
    stop: 3,
    way: [5.1, 6.05],
    rest: 0.4,
    secs: 3,
    spot: 3,
    reach: 15,
    places: [
      [-26, 40],
      [-10, 46],
      [14, 52],
      [24, 70],
      [-2, 72],
      [-26, 78],
      [-18, 98],
      [8, 96],
      [24, 104],
    ],
  },
  {
    stop: 4,
    way: [7.1, 8.05],
    rest: 0.4,
    secs: 3,
    spot: 2.4,
    reach: 13,
    places: [
      [14, 94],
      [24, 84],
      [44, 82],
      [52, 66],
      [38, 56],
      [22, 62],
      [30, 72],
      [58, 50],
    ],
  },
  {
    stop: 5,
    way: [9.1, 9.95],
    rest: 0.2,
    secs: 4,
    spot: 10,
    reach: 22,
    unseen: true,
    places: [
      [-90, -140],
      [90, -140],
      [90, -90],
      [-90, -90],
      [-60, -50],
      [60, -50],
      [60, -10],
      [-60, -10],
      [-60, 30],
      [60, 30],
      [60, 70],
      [-60, 70],
      [-60, 100],
      [60, 100],
      [84, 60],
      [84, 10],
      [-35, 112],
    ],
  },
];
// on a tall sheet the name is narrower, the mill stands in front of it and the tree is small
const TALL = WIDE.map((p, i) => ({
  ...p,
  places:
    {
      0: [
        [-17, -12],
        [-13, -28],
        [-6, -18],
        [0, -28],
        [6, -18],
        [13, -26],
        [10, -4],
        [2, 3],
        [-6, -2],
        [-12, 5],
        [4, 8],
      ],
      1: [
        [8, 20],
        [22, 4],
        [20, -30],
        [8, -60],
        [-4, -120],
        [18, -116],
        [-26, -114],
        [12, 30],
        [-8, 28],
      ],
      5: [
        [8.4, 20.2],
        [5.4, 19.1],
        [1, 19],
        [-2.5, 22],
      ],
      4: [
        [12, 32],
        [2, 33],
        [-10, 32],
        [-14, 20],
        [-2, 16],
        [14, 14],
      ],
    }[i] ?? p.places,
}));

// a machine that cannot paint gets the words on a sheet of paper
function plain() {
  canvas.hidden = true;
  root.classList.remove('painted');
  root.classList.add('plain');
}

async function start() {
  const g = gpu(canvas, pinned);
  if (!g) return plain();
  const stops = [...document.querySelectorAll('.stop')];
  const holds = stops.map((s) => s.querySelector('.hold'));
  const wide = innerWidth > innerHeight * 0.9; // the valley is laid out once for a lying sheet or a standing one
  const talks = [...document.querySelectorAll('[data-scroll]')];
  const world = valley(wide, talks.length);
  const { plan, land, yard, inn } = world;
  await new Promise((done) => setTimeout(done)); // let the page breathe between two long pieces of work
  const stage = makeStage(g, land, plan.hand);
  const { wake } = stage;
  const sets = new Map(world.sets.map((s) => [s, stage.set(s.pad, s.solids)]));
  const lines = new Strokes(1024); // outlines of the rocks, for where we stand
  const linesSet = stage.set(lines, [], true);
  const ink = new Strokes(64); // wet strokes of a brush
  const inkSet = stage.set(ink, [], true);
  const moving = new Strokes(1024); // everything that lives
  const folded = { out: [], index: [] };
  const movingSet = stage.set(moving, [folded], true);
  const ride = new Ride(stops, [{ u: 0, ...plan.eye }, ...plan.stops]);
  const air = new Air({ sun: plan.sun, tree: world.tree, wide });
  const boats = new Boats([...document.querySelectorAll('[data-boat]')]);
  const cast = new Cast(world, wake);
  const own = (wide ? WIDE : TALL).map((p) => ({ ...p }));
  wake.watch('sky', plan.sun[0], -106 - plan.sun[1] * 0.4);
  wake.watch('tree', 97, 36);
  for (const [i, k] of [
    [0, -28],
    [1, -8],
    [2, 12],
  ])
    wake.watch('name' + i, wide ? k : k * 0.5, -20);

  let view = null;
  let unit = 1;
  let level = pinned ? 0 : 1;
  let tired = false; // a machine that cannot keep up even so: it shows one still picture at every stop, as for whoever wants no movement
  const quiet = () => calm.matches || tired;
  let time = 20; // seconds, in steps of a twelfth
  let spare = 0;
  let beat = 0;
  let turned = 0; // the wheel
  let runs = 0; // how fast it goes
  let open = false; // whether the ditch that feeds it is open
  let mood = -1;
  let rested = 0; // seconds at this stop
  let here = 0;
  let talk = 0;
  let lined = null; // where the eye was when the outlines were last found
  let touched = false; // the visitor has painted
  let dirty = true;

  // the pictures were composed for a certain shape of window; a narrower one steps back until everything fits
  const camera = (u) => {
    const aspect = canvas.width / canvas.height;
    const pose = ride.pose(u);
    const fit = Math.max(1, (wide ? 1.5 : 0.46) / aspect);
    const fov = (Math.atan(Math.tan((pose.fov * Math.PI) / 360) * fit) * 360) / Math.PI;
    return look({ ...pose, fov, aspect, high: canvas.height });
  };
  const find = finder(world, () => ({ view, unit }));
  const hand = new Hand({
    find,
    wake,
    wide: wide ? 8 : 7,
    on: {
      down: () => play('touch', { gain: 0.5 }),
      drop,
      move: (step) =>
        play('stroke', {
          gain: clamp(step / 40, 0.12, 0.7),
          pitch: clamp(0.7 + step / 60, 0.7, 1.8),
          gap: 0.09,
        }),
      up: (done) => said(done),
    },
  });
  const brushtip = cursor(hand);

  // ink across the dam opens it
  function drop(x, z) {
    if (open || Math.abs(ride.u - 2) > 0.6 || Math.hypot(x - plan.gate[0], z - plan.gate[1]) > 1.9) return;
    open = true;
    play('water');
    cast.cheer();
  }

  // a finished stroke can mean something: see `meaning` in hand.js
  function said({ trail, path }) {
    const what = meaning(trail);
    const mid = [0, 1].map((i) => trail.reduce((a, p) => a + p[i], 0) / trail.length);
    const spot = find(...mid);
    if (!spot) return;
    if (what === 'ring' && spot.what === 'sky') {
      const size = trail.reduce((a, p) => a + Math.hypot(p[0] - mid[0], p[1] - mid[1]), 0) / trail.length;
      const far = (222 + view.at[2]) / (view.at[2] + 118);
      air.shine([
        view.at[0] + (spot.p[0] - view.at[0]) * far,
        view.at[1] + (spot.p[1] - view.at[1]) * far,
        size * spot.k * far,
      ]);
      play('sun');
      cast.cheer();
    } else if (what === 'curl' || (what === 'ring' && spot.what !== 'sky')) {
      air.blow([spot.p[0], spot.p[2]]);
      play('gust');
    } else if (what === 'zigzag') {
      air.pour();
      play('rain');
    } else if (what === 'line') {
      if (!crossing(path)) cleave(trail);
    } else if (what === 'dot') press(...trail[0], spot);
  }
  // a line from one bank to the other is a bridge
  let built = 0;
  function crossing(path) {
    const flat = path.filter((p) => p[2] > -78);
    if (flat.length < 3 || built > 3) return false;
    const inWater = flat.map((p) => land.read(land.water, p[0], p[2]) < 0);
    const [first, last] = [inWater.indexOf(true), inWater.lastIndexOf(true)];
    if (first < 1 || last < 0 || last > flat.length - 2) return false;
    const [a, b] = [flat[first - 1], flat[last + 1]];
    const l = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (l < 2.5 || l > 34) return false;
    const pad = new Strokes(64);
    const solid = { out: [], index: [] };
    const end = (p, q) => world.ground(p[0] + ((p[0] - q[0]) / l) * 0.8, p[2] + ((p[2] - q[2]) / l) * 0.8);
    bridge(pad, solid, {
      from: end(a, b),
      to: end(b, a),
      wide: 1.2,
      arch: Math.min(3.4, 0.6 + l * 0.09),
      seed: 20 + built++,
    });
    stage.set(pad, [solid]);
    wake.drop((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 3, 12);
    play('bridge');
    cast.cheer();
    return true;
  }
  // a stroke through a boulder splits it
  function cleave(trail) {
    const rock = world.stones.find((s) => {
      if (s.halved) return false;
      const [x, y, far] = view.spot([s.x, s.y + s.h * 0.55, s.z]);
      const r = (s.w * view.focal) / far;
      const near = trail.some((p) => Math.hypot(p[0] * unit - x, p[1] * unit - y) < r * 0.5);
      const ends = [trail[0], trail.at(-1)].every(
        (p) => Math.hypot(p[0] * unit - x, p[1] * unit - y) > r * 0.8,
      );
      return far > 0 && near && ends;
    });
    if (!rock) return;
    sets.get(world.cleave(rock)).fill();
    lined = null;
    play('crack');
    cast.cheer();
  }

  // a dot: on the bomb, on Botch or Fetch, or simply a drop of ink
  function press(x, y) {
    if (ride.u > 3.6 && ride.u < 4.4 && yard.touches(view, x * unit, y * unit)) return fire();
    for (const p of cast.places)
      for (const [i, at] of p.at.entries()) {
        const [cx, cy, far] = view.spot([at[0], at[1] + p.size[i] * 0.5, at[2]]);
        if (
          Math.abs(p.u - ride.u) < 0.4 &&
          far > 0 &&
          Math.hypot(cx - x * unit, cy - y * unit) < (p.size[i] * 0.55 * view.focal) / far
        ) {
          cast.cheer();
          play(i ? 'bark' : 'beep', { gain: 0.5 });
        }
      }
  }
  function fire() {
    if (yard.light()) play('fuse', { gain: 0.5 });
  }
  document.querySelector('[data-featured]')?.addEventListener('click', fire);
  yard.app = apps.app;
  apps.on(({ app, d }) => {
    yard.show(app, d);
    play('sweep', { gain: 0.6 });
    if (quiet()) paint(3);
  });

  function size() {
    unit = Math.min(devicePixelRatio, SHARP[level], Math.sqrt(MOST / (innerWidth * innerHeight)));
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * unit));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * unit));
    unit = canvas.width / canvas.clientWidth;
    stage.size(canvas.width, canvas.height);
    lined = null;
    dirty = true;
  }
  function measure() {
    // a part of the page that is taller than the window scrolls as usual; the others stand still while the camera does
    for (const h of holds) h.parentElement.classList.toggle('long', h.scrollHeight > innerHeight + 2);
    ride.measure();
    float();
    dirty = true;
  }
  // every boat beside its title
  const wet = (x, z) => land.read(land.water, x, z) < -0.9;
  const float = () =>
    boats.place(camera(3), unit, land.y(-4, 66) + 0.15, holds[3], stops[3].classList.contains('long'), wet);

  // boxes of the page that the painter leaves empty
  const blank = new Float32Array(16);
  const bare = new Float32Array(4);
  const texts = [...document.querySelectorAll('[data-blank]')];
  function words() {
    bare.fill(0);
    let n = 0;
    for (const el of texts) {
      const b = el.getBoundingClientRect();
      if (n > 3 || !b.width || b.bottom < 0 || b.top > innerHeight) continue;
      blank.set([b.left, innerHeight - b.bottom, b.right, innerHeight - b.top], n * 4);
      bare[n++] = +el.dataset.blank || 1;
    }
  }
  // the words of a talk stand on its scroll. In a narrow window they stay in the list
  function pin() {
    const on = wide && talks.length < 5 && innerWidth > 900;
    if (root.classList.contains('on-scrolls') !== on) {
      root.classList.toggle('on-scrolls', on);
      for (const el of talks) el.removeAttribute('style');
    }
    if (!on) return;
    const near = Math.abs(ride.u - 1) < 0.6;
    talks.forEach((el, i) => {
      if (el.classList.contains('away') === near) el.classList.toggle('away', !near);
      if (!near) return;
      const { corners, wide: w, high: h } = inn.scrolls[i];
      const scale = 62; // points of the page to a length of the valley
      el.style.width = w * scale + 'px';
      el.style.height = h * scale + 'px';
      const at = corners.map((c) => view.spot(c).map((v) => v / unit));
      lay(el, at, w * scale, h * scale);
    });
  }

  // one step of everything that lives. dt: seconds
  function move(dt) {
    ride.tick(dt, pinned || quiet() ? ride.way : undefined);
    // the band: nobody while the valley sleeps, then one player more for every stop
    const players = here ? here + 1 : wake.life('name1') > 0.3 ? 1 : 0;
    if (players !== mood) sound.mood((mood = players));
    rested = ride.u === here ? rested + dt : 0;
    here = Math.round(ride.u);
    const k = (p) =>
      Math.hypot(p[0] - view.at[0], p[1] - view.at[1], p[2] - view.at[2]) * (unit / view.focal);
    for (const p of own) {
      let to =
        smooth(0, 1, clamp((ride.way - p.way[0]) / (p.way[1] - p.way[0]))) * 0.5 +
        0.5 * clamp((ride.way - p.way[0]) / (p.way[1] - p.way[0]));
      if (here === p.stop && rested > p.rest) p.self = (p.self ?? p.at ?? 0) + dt / p.secs;
      to = Math.min(1, Math.max(to, p.self ?? 0), (p.at ?? 0) + dt / (p.secs * 0.45));
      hand.own(p, to, (x, z) => land.y(x, z), k);
    }
    // the first drop falls by itself, so that everybody sees what ink does here
    if (!touched && !dropped && here === 0 && rested > 2.2) {
      dropped = true;
      const p = wide ? [-31.5, -20] : [-14, -20];
      wake.drop(...p, 1.4, 9);
      play('drop', { gain: 0.7 });
    }
    hand.tick(dt);
    const life = wake.life('tree');
    if (wake.life('sky') > 0.35 || ride.u > 4.4) air.shine(); // at the end it rises for everybody
    air.tick(dt, time, { life, floor: (x, z) => land.y(x, z) });
    if (air.rain > 0 && Math.random() < dt * 9) {
      const [w, h] = [Math.random() * innerWidth, (0.45 + Math.random() * 0.5) * innerHeight];
      const hit = find(w, h);
      if (hit) wake.drop(...hit.map, 0.8, 5);
    }
    runs += ((open ? 1 : 0) - runs) * (1 - Math.exp(-dt * 0.8));
    turned -= runs * dt * 1.15;
    boats.tick(dt, air.wind[3] * (Math.abs(ride.u - 3) < 0.6 ? 1 : 0));
    yard.tick(dt, { bang });
    cast.tick(dt);
  }
  let dropped = pinned;
  function bang() {
    play('bang');
    cast.joy = 0;
    const [x, , z] = yard.at;
    for (let i = 0; i < 9; i++)
      wake.drop(
        x + Math.cos(i * 2.4) * 3.4 * Math.sqrt(i),
        z + Math.sin(i * 2.4) * 3.4 * Math.sqrt(i),
        3,
        12,
      );
    wake.drop(...LATER, 4, 9);
  }

  // what lives is drawn anew on every tick; between two ticks only the camera, the ink and the wet strokes move
  function redraw() {
    moving.clear();
    folded.out.length = folded.index.length = 0;
    const { u } = ride;
    view.dawn = smooth(4.3, 5, u);
    air.draw(moving, view, time, u, cast.hands);
    if (u > 1.2 && u < 3) gate(moving, world.ground(...plan.gate), runs);
    wheel(moving, { ...plan.mill, at: millAt }, turned, runs);
    if (stops[3].classList.contains('long') && Math.abs(u - 3) < 0.6) float();
    if (Math.abs(u - 3) < 0.8) boats.draw(moving, folded, time);
    if (Math.abs(u - 4) < 0.8 || u > 4.4)
      yard.draw(moving, folded, view, time, root.hasAttribute('data-other-app'));
    cast.draw(moving, time, { u, wheel: runs, talk, ferry: boats.ferry });
    movingSet.fill();
  }
  const millAt = world.ground(...plan.mill.at);

  // tick: whether what lives has moved
  function draw(tick = true) {
    view = camera(ride.u);
    world.showLedge(ride.u > 4.35);
    const [x, y, z] = view.at;
    // rocks look nearly the same from a step further on
    if (!lined || Math.hypot(x - lined[0], y - lined[1], z - lined[2]) > 1.2) {
      lined = [x, y, z];
      lines.clear();
      world.outlines.draw(view.at, lines);
      linesSet.fill();
    }
    if (tick) redraw();
    if (hand.busy || ink.count) {
      ink.clear();
      hand.draw(ink);
      inkSet.fill();
    }
    sets.get(world.ledge).hidden = world.ledge.hidden;
    pin();
    words();
    stage.draw(view, unit, { time, beat, gust: air.wind, blank, bare });
    dirty = false;
  }

  size();
  root.classList.add('painted');
  measure();
  view = camera(0);
  document.fonts.ready.then(measure);
  addEventListener('resize', () => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    size();
    measure();
    if (pinned || quiet()) draw();
  });
  // words that lie in the picture: the browser can't scroll to them when Tab reaches one, so go to their stop
  addEventListener('focusin', (e) => {
    const n = stops.indexOf(e.target.closest('.stop'));
    if (e.target.closest('[data-scroll]') && Math.abs(ride.u - n) > 0.2) scrollTo(0, ride.tops[n]);
    dirty = true;
  });
  boats.touched = () => play('paper', { gain: 0.35 });
  talks.forEach((el, i) => {
    for (const name of ['pointerenter', 'focusin'])
      el.addEventListener(name, () => {
        talk = i / Math.max(1, talks.length - 1);
        play('paper', { gain: 0.3 });
        // the keyboard is quicker than the camera
        if (name === 'focusin' && el.classList.contains('away')) stops[1].scrollIntoView();
      });
  });

  // the visitor's hand. On a touch screen a stroke that goes up or down scrolls the page, every other one paints
  const onSheet = (e) =>
    e.button < 1 && !e.target.closest(CONTROL) && (e.pointerType !== 'mouse' || !e.target.closest(TEXT));
  addEventListener('pointerdown', (e) => {
    if (!onSheet(e)) return;
    touched = true;
    view ??= camera(ride.u);
    hand.down(e.clientX, e.clientY);
  });
  addEventListener('pointermove', (e) => {
    for (const p of e.getCoalescedEvents?.() ?? [e]) hand.move(p.clientX, p.clientY);
    cast.look((e.clientX / innerWidth - 0.5) * 2.4, (0.5 - e.clientY / innerHeight) * 2);
  });
  // when the browser takes the finger for a scroll, what is painted stays, but it was not meant to say anything
  for (const name of ['pointerup', 'pointercancel'])
    addEventListener(name, () => {
      if (!hand.mine) return;
      hand.up(name === 'pointerup');
      if (quiet()) paint(4);
    });
  addEventListener('selectstart', (e) => hand.mine && e.preventDefault());

  // so many seconds at once, without showing them
  const run = (secs) => {
    for (let t = 0; t < secs; t += 1 / 30) {
      time += 1 / 30;
      move(1 / 30);
      wake.step(1 / 30);
    }
    wake.ask(true);
  };
  const paint = (secs) => {
    run(secs * 0.7);
    run(secs * 0.3);
    time = Math.round(time * 12) / 12;
    draw();
  };
  window.world = {
    ride,
    wake,
    hand,
    cast,
    yard,
    air,
    boats,
    stage,
    valley: world,
    fire,
    draw,
    run: (n = 1) => paint(n / 20),
    get view() {
      return view;
    },
    get ready() {
      return ready;
    },
  };
  // the picture at stop u, `warm` steps after getting there
  window.photograph = (u, warm = 0) => {
    const way = Number.isInteger(u)
      ? 2 * u + (u ? 0.9 : asked.has('asleep') ? 0 : 0.98)
      : 2 * Math.floor(u) + 1 + (u % 1);
    scrollTo(0, ride.tops[Math.floor(u)] ?? 0);
    for (let w = 0; w <= way; w += 0.05) {
      ride.jump(Math.min(way, w));
      view = camera(ride.u);
      for (let i = 0; i < 2; i++) {
        move(0.08);
        wake.step(1 / 30);
      }
    }
    ride.jump(way);
    paint(Math.max(6, warm / 20));
    return { strokes: world.sets.reduce((s, x) => s + x.pad.count, 0) + lines.count + moving.count };
  };
  if (pinned) {
    window.photograph(Number(asked.get('u') ?? 0));
    document.title += ' ready';
    return;
  }

  // without motion: one picture for every stop, awake
  let ready = false;
  let waiting = 0;
  let stop = -1;
  function still() {
    const u = Math.round(ride.wanted() / 2 - 0.25);
    if (u === stop) {
      words();
      return draw();
    }
    stop = u;
    const way = 2 * clamp(u, 0, stops.length - 1) + 0.9;
    for (let i = 0; i < 40; i++) {
      ride.jump(way);
      view = camera(ride.u);
      move(0.1);
      wake.step(1 / 30);
    }
    hand.strokes.length = 0; // whoever wants no movement sees the picture when it is dry
    paint(7);
  }
  addEventListener(
    'scroll',
    () => {
      if (!quiet() || !ready) return;
      clearTimeout(waiting);
      waiting = setTimeout(still, 90);
    },
    { passive: true },
  );
  calm.addEventListener('change', () => ((stop = -1), again()));

  // the loop. A new picture when the camera, the ink or a brush moves; otherwise only on every tick
  let then = 0;
  let next = 0;
  const again = () => {
    cancelAnimationFrame(next);
    next = requestAnimationFrame(turn);
  };
  let slow = 0;
  let easy = 0;
  let late = 0; // pictures in a row that took far too long
  let quick = false; // whether the last picture came straight after the one before
  function turn(now) {
    if (document.hidden) return (then = 0);
    if (quiet()) {
      still();
      ready = true;
      return;
    }
    again();
    const gap = then ? now - then : 16;
    then = now;
    late = gap > 200 ? late + 1 : 0;
    if (quick && (gap < 400 || late > 2)) {
      slow = gap > 200 ? slow + 4 : gap > 22 ? slow + 1 : Math.max(0, slow - 0.5);
      easy = gap < 14 ? easy + 1 : gap > 18 ? 0 : easy;
      if (late > 12 && level === SHARP.length - 1 && !pinned) tired = true;
      else if (slow > 12 && level < SHARP.length - 1) {
        level++;
        slow = easy = 0;
        size();
      } else if (easy > 300 && level > 0) {
        level--;
        slow = easy = 0;
        size();
      }
    }
    const dt = Math.min(0.05, gap / 1000);
    move(dt);
    for (let t = dt; t > 0.001; t -= 1 / 60) wake.step(Math.min(t, 1 / 60));
    spare += dt;
    const tick = spare >= TICK;
    if (tick) {
      spare = Math.min(spare - TICK, TICK);
      time += TICK;
      if (Math.round(time * 12) % 4 === 0) beat = (beat + 1) % 97;
      wake.ask();
    }
    quick = Math.abs(ride.speed) > 0.002 || wake.creeps || hand.busy || yard.busy || dirty;
    if (quick || tick) draw(tick || yard.busy || dirty);
    brushtip.tick();
    ready = true;
  }
  document.addEventListener('visibilitychange', () => !document.hidden && again());
  again();
}

start().catch((e) => {
  plain();
  if (pinned) throw e;
  console.error(e);
});
