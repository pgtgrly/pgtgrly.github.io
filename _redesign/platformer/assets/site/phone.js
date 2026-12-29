/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The phone on the workbench: a real thing, with a level on its screen. The word game runs on it, or the picture of another app is drawn there.
import * as T from './kit/three.min.js';
import { clamp } from './kit/shape.js';
import { at, box, join, paint, pipe, mesh } from './kit/geo.js';
import { stuff } from './kit/look.js';
import { letters } from './letters.js';
import { paintGame } from './screen.js';
import { paintSketch, strokes } from './sketch.js';
import { list, game, before, tiles } from './speller.js';
import { smooth } from './page.js';
import { hear } from './noise.js';
import { still } from './page.js';
import { apps } from './apps.js';
const { max, min } = Math;

const SCREEN = [14.7, 6.8]; // in centimetres, before s
const pane = (w, h, r) => {
  const q = new T.Shape(),
    a = w / 2,
    b = h / 2;
  q.moveTo(-a + r, -b);
  for (const [x, y, u, v, m, n] of [
    [a - r, -b, a, -b, a, -b + r],
    [a, b - r, a, b, a - r, b],
    [-a + r, b, -a, b, -a, b - r],
    [-a, -b + r, -a, -b, -a + r, -b],
  ]) {
    q.lineTo(x, y);
    q.quadraticCurveTo(u, v, m, n);
  }
  const g = new T.ShapeGeometry(q, 8),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
// the thing itself, and its charging cable on the way off the desk
const device = ({ D, scene, X, Y, H, s, cable, tex, on }) => {
  const [PW, PH] = [15.6 * s, 7.7 * s],
    body = new T.MeshPhysicalMaterial({ color: '#15181d', roughness: 0.35, metalness: 0.6, clearcoat: 0.6 }),
    steel = new T.MeshPhysicalMaterial({ color: '#aeb6c2', roughness: 0.25, metalness: 1 }),
    glass = stuff(D.plain, {
      map: 'tri',
      scale: 0.3,
      tint: [0.02, 0.02, 0.025],
      rough: 0.12,
      vary: 0,
      bump: 0.02,
      coat: 1,
      key: 'glass',
      head: 'uniform sampler2D uScreen;uniform float uOn;',
      uniforms: { uScreen: { value: tex }, uOn: on },
      extra: 'vec3 sc=texture2D(uScreen,vT).rgb;c=vec3(.012);rough=.08;glow=sc*sc*(.4+.6*sc)*1.02*uOn;',
    }),
    front = mesh(pane(SCREEN[0] * s, SCREEN[1] * s, 0.62 * s), glass, { cast: false });
  front.position.set(X, Y, H + 0.006);
  scene.add(
    mesh(at(box(PW, PH, H - 0.3, 0.42 * s, 4), X, Y, (H + 0.3) / 2), body),
    mesh(at(box(PW + 0.06, PH + 0.06, (H - 0.3) * 0.5, 0.2 * s, 3), X, Y, (H + 0.3) * 0.5), steel),
    front,
  );
  D.add(paint(pipe(cable, 0.15, 10, 120), '#f2f1ec', 0.4));
  D.add(join([paint(at(box(1.0, 0.62, 0.5, 0.14), X - PW / 2 - 0.3, Y, 0.68), '#f4f3ee', 0.35)]));
};

export function phone({ D, z, scene, soft, ledge, topOf, X, Y, H, s, ground, cable }) {
  const [sw, sh] = [SCREEN[0] * s, SCREEN[1] * s],
    x0 = X - sw / 2,
    x1 = X + sw / 2,
    K = soft ? 44 : s < 1 ? 58 : 74,
    cv = Object.assign(document.createElement('canvas'), { width: SCREEN[0] * K, height: SCREEN[1] * K }),
    tex = new T.CanvasTexture(cv),
    on = { value: 0 },
    left = x0 + 2.9 * s,
    set = letters({
      left,
      ground,
      size: min(1.52 * s, (sw - 5.4 * s) / max(1, tiles.length)),
      sky: Y + sh / 2 + 0.8,
    }),
    screen = {
      x: cv.getContext('2d', { alpha: false, willReadFrequently: soft }),
      w: cv.width,
      h: cv.height,
      k: K,
      u: K / s,
      px: (a) => ((a - x0) * K) / s,
      py: (b) => ((Y + sh / 2 - b) * K) / s,
    };
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = soft ? 1 : 4;
  if (soft) {
    tex.generateMipmaps = false;
    tex.minFilter = T.LinearFilter;
  }
  device({ D, scene, X, Y, H, s, cable, tex, on });

  let app = apps.app ?? list[0],
    drawn = 0, // how much of the other app's picture is there
    wake = 0,
    flash = 0,
    rest = null, // until the rest of the letters come
    walker = left,
    beat = 0,
    dirty = true,
    changed = 0,
    turns = 0,
    start = 0,
    charge = 0;
  const playing = () => app === game && tiles.length > 0;
  // what can be stood on: ice, letters, ice. On a drawn page it is simply the ground
  const o = { z: H + 0.01 },
    near = ledge(z, topOf(x0 - 0.3, left - 0.02, ground), { ...o, ground: 1 }),
    far = ledge(z, topOf(set.end, x1 + 0.3, ground), { ...o, ground: 1 }),
    mid = ledge(z, topOf(left - 0.02, set.end, ground), {
      ...o,
      dip: (x) => (playing() && set.under(x)?.lift) || 0,
      press: (x) => {
        const t = playing() && set.under(x);
        if (t) t.v -= 12 * D.dt;
      },
    });
  const stand = () => {
    const end = playing() ? set.reach() : set.end;
    mid.x1 = mid.p[1][0] = end;
    mid.on = end > left + 0.1;
    near.on = far.on = true;
  };
  const label = document.querySelector('[data-do="sketch"]');
  const choose = () => {
    if (!label) return;
    label.parentElement.hidden = playing();
    (label.querySelector('.pr') ?? label).textContent =
      { attract: 'Pull the pins', orbit: 'Spin the planets', pour: 'Turn the glass' }[app?.motion] ??
      'Draw it again';
  };
  choose();
  const action = () => {
    if (!app || playing()) return;
    start = performance.now();
    turns++;
    if (still) charge = turns % 2;
    dirty = true;
    hear('letter', X, { n: (turns * 2) % 7 });
  };
  // Trace the neighbours once between pictures. A switch then needs no
  // SVG measurements while the previous sheet is curling away.
  let next = 0;
  const trace = () => {
    if (document.hidden || next >= list.length) return;
    const pick = list[next++];
    if (!pick?.spell?.length) strokes(pick);
    if (next < list.length) window.requestIdleCallback(trace);
  };
  if (window.requestIdleCallback) window.requestIdleCallback(trace);
  const picture = () => {
    if (!dirty && (still || beat > 0)) return;
    dirty = false;
    beat = 1 / 22;
    const now = performance.now();
    if (!still && changed) drawn = Math.min(1, (now - changed) / 410);
    if (!still && turns) {
      const fraction = smooth(clamp((now - start) / 660));
      charge = turns % 2 ? fraction : 1 - fraction;
    }
    if (playing()) paintGame(screen, { set, ground, edge: set.end, from: x0, to: x1, t: D.t, walker, flash });
    else
      paintSketch(screen, app, {
        ground,
        at: [X, Y + 0.95 * s],
        size: 3.9 * s,
        done: smooth(drawn),
        t: D.t,
        charge,
      });
    tex.needsUpdate = true;
  };
  const first = () => set.drop(before.length),
    all = () => set.drop(tiles.length);
  // the first word only, or that one and then the rest
  const spell = (wait) => {
    set.clear();
    rest = wait ? 1.5 : null;
    first();
  };
  return {
    left,
    ground,
    x0,
    x1,
    set,
    top: ledge(z, topOf(X - 7.8 * s - 0.1, X + 7.8 * s + 0.1, Y + 3.85 * s), o),
    playing,
    spell,
    enter: () => set.list.length || first(),
    flash: () => (flash = 1),
    action,
    picture,
    tap: (x, y) => {
      if (x < x0 || x > x1 || Math.abs(y - Y) > sh / 2) return;
      if (playing()) {
        set.tap(x, y);
        dirty = true;
      } else action();
    },
    bang() {
      if (!playing()) return action();
      flash = 0.7;
      rest = null;
      set.bang();
      dirty = true;
      if (still) set.settle();
    },
    show(next, held) {
      app = next;
      choose();
      changed = still || held ? 0 : performance.now();
      turns = charge = beat = 0;
      dirty = true;
      drawn = changed ? 0 : 1;
    },
    settle() {
      wake = on.value = drawn = 1;
      if (!set.list.length) first();
      if (rest != null) all();
      rest = null;
      set.settle();
      stand();
      dirty = true;
    },
    tick(dt) {
      wake = clamp(wake + (z.seen > 0.15 ? dt * 1.6 : 0));
      on.value = smooth(wake);
      flash = max(0, flash - dt * 2);
      beat -= dt;
      if (!playing()) {
        stand();
        return;
      }
      if (rest != null && (rest -= dt) <= 0) {
        rest = null;
        all();
      }
      set.tick(dt);
      const next = set.next();
      if (next) walker += (next.x - walker) * min(1, dt * (next.wait > 0 ? 9 : 14));
      stand();
    },
  };
}
