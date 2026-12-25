// A night in the library. The shelves are my blog, word by word, and the books rearrange themselves into every picture. You can ask them for a word too.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { game, before, after } from './words.js';
import { build, nook, cat as makeCat, DOOR } from './hall.js';
import { plan as draw, WALLS, place } from './pics.js';
import { Stack, pick } from './stack.js';
import { Flock } from './flock.js';
import { U, BAY, WIDE, Y1, YT, XE, TX, TZ } from './light.js';
import { lay, dust, penguin, moths, mic, Lens, Beside } from './life.js';
import { Catalogue } from './search.js';
import { sound } from './sound.js';

const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  cv = $('.hall'),
  qs = new URLSearchParams(location.search),
  pin = qs.has('u') ? +qs.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = qs.has('still') || calm,
  held = still || pin != null,
  V = (x, y, z) => new T.Vector3(x, y, z),
  rad = Math.PI / 180;
let look = null;
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw 0;
  look = new Look(cv, { still });
} catch (e) {
  root.classList.remove('js');
  console.info('No WebGL here, so the shelves stay flat.');
}

if (look) {
  // Fizz belongs to the game that has him in it
  const guest = /Fizz/.test(game?.text ?? '');
  let W = 0,
    H = 0,
    tall = false,
    dpr = 1,
    time = 0,
    u = 0,
    last = 0,
    dirty = true,
    alive = true,
    slow = 0,
    n = 0;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(50, 1, 0.06, 90),
    small = root.clientWidth < 700,
    narrow = root.clientWidth / innerHeight < 0.82,
    P = draw(narrow, small),
    name = P.name,
    mid = name.mid;
  const hall = build(scene, P),
    stack = new Stack(scene, P),
    flock = new Flock(scene, stack),
    cat = makeCat(),
    motes = dust(small ? 400 : 800),
    fizz = penguin(),
    mo = moths(),
    mike = mic(),
    beside = new Beside(scene);
  let lens2 = null,
    ready = false;
  scene.add(cat.group, motes.o, fizz, mo, mike);
  P.pics.forEach((p, i) => {
    p.wave = new T.Vector4(
      ...[
        [0.02, 0.1, 7, 2],
        [0.07, 0.15, 6, 7],
        [0.05, 0.3, 4, 5],
        [0.1, 0.22, 4, 3],
        [0.075, 0.2, 7, 7],
      ][i],
    );
  });
  for (const a of P.ask) a.wave = new T.Vector4(0.05, 0.22, 6, 5);
  const lens = look.lens;
  Object.assign(lens, {
    focus: 12.5,
    blur: 0.16,
    exposure: 1.12,
    ao: [0.4, 0.75, 34],
    fog: [0, 0, 0, 0],
    vignette: 1.05,
    grain: 0.025,
    glow: 1.15,
    sat: 1.05,
  });
  const stops = $$('[data-stop]').map((el, i) => ({ el, i, box: $('.shelf', el) })),
    ans = { box: $('.answer'), i: 6, k: 0, busy: false, on: false, pic: null, p: 0, want: null };

  /* ---------- where you stand ---------- */
  const look2 = (p, t, fov) => {
      const x = t[0] - p[0],
        y = t[1] - p[1],
        z = t[2] - p[2];
      return [...p, Math.atan2(x, -z) / rad, Math.atan2(y, Math.hypot(x, z)) / rad, fov];
    },
    E = new T.Euler(0, 0, 0, 'YXZ'),
    q0 = new T.Quaternion(),
    q1 = new T.Quaternion(),
    p1 = V(),
    p2 = V(),
    p3 = V();
  // far enough back to have the whole name in view; where the far wall is in the way, a wider lens instead
  const front = () => {
      const F = tall ? 58 : 50,
        k = 2 * Math.tan((F * Math.PI) / 360),
        need = name.span * (narrow ? 1.045 : 1.1),
        z = Math.max(
          tall ? 11 : 9.4,
          need / ((k * W) / H),
          tall ? 0 : 5.2 / (k * Math.max(0.3, (H - 285) / H)),
        ),
        far = 13.9;
      return z <= far ? [z, F] : [far, (Math.atan(((k / 2) * z) / far) * 360) / Math.PI];
    },
    tip = (z, F) => {
      const f = 1 - (72 + H - 205) / H;
      return Math.atan(1.12 / z) - Math.atan(f * Math.tan((F * Math.PI) / 360));
    };
  // stand at p and widen the lens until a piece of wall fits between the menu and the search box
  function fit(p, wall, x0, y0, x1, y1) {
    const c = [
        [x0, y0],
        [x1, y0],
        [x0, y1],
        [x1, y1],
      ].map((q) => place(wall, ...q)),
      m = place(wall, (x0 + x1) / 2, (y0 + y1) / 2),
      o = look2(p, m.toArray(), 50),
      top = 1 - (2 * (tall ? 54 : 66)) / H,
      bot = 1 - (2 * (tall ? 82 : 104)) / H;
    let T0 = 0.5;
    for (let i = 0; i < 8; i++) {
      q0.setFromEuler(E.set(o[4] * rad, -o[3] * rad, 0)).invert();
      let up = 0,
        dn = 0,
        l = 0,
        r = 0;
      for (const v of c) {
        p1.copy(v)
          .sub(p2.set(...p))
          .applyQuaternion(q0);
        const z = -p1.z;
        up = Math.max(up, p1.y / z);
        dn = Math.max(dn, -p1.y / z);
        r = Math.max(r, p1.x / z);
        l = Math.max(l, -p1.x / z);
      }
      T0 = Math.max((up + dn) / (top + bot), (l + r) / 2 / ((W / H) * 0.985));
      o[3] += ((r - l) / 2 / rad) * 0.8;
      o[4] += (((up - dn) / 2 - (T0 * (top - bot)) / 2) / rad) * 0.8;
    }
    o[5] = Math.min(92, (Math.atan(T0) * 2) / rad);
    return o;
  }
  let poses = [];
  function plot() {
    const [z, F] = front();
    poses = [
      [mid, tall ? 3.3 : 2.35, z, 0, tall ? 2.4 : tip(z, F) / rad, F],
      tall
        ? fit([2.2, 7.7, 1.2], 'S', -8.12, 0.5, -2.7, YT)
        : fit([0.6, 8.2, 1.1], 'S', -9.6, 0.45, -0.2, 9.6),
      tall
        ? fit([11.5, 5, 7.5], 'E', 4.42, 0.5, 9.98, YT + 0.1)
        : fit([11.8, 4.6, 7.5], 'E', 0.1, 0.35, 14.3, YT + 0.15),
      tall
        ? [TX, 1.4, 16.9, 180, 55, 88]
        : [TX, 1.4, 16.3, 180, 55, Math.max(74, Math.min(92, (74 * 1.6) / (W / H)))],
      tall ? fit([11.4, 6.9, 9.2], 'N', 10.3, 0.5, 16, YT) : fit([12.2, 7.2, 9.4], 'N', 9.5, 0.8, 21.6, YT),
      [(DOOR + 0.5) * BAY, 1.95, tall ? 4.7 : 4.3, 0, tall ? 9 : 7, tall ? 56 : 50],
      tall ? fit([-7.2, 5, 1.6], 'S', 4.5, 0.5, 9.9, YT) : fit([-7.2, 4.9, 1.6], 'S', 0.8, 0.5, 13.6, YT),
    ];
  }
  const VIA = [
      [[-9.6, 5.3, 8.2, 88, -1, 66]],
      [[-1.2, 6.7, 5.6, 106, -3, 66]],
      [
        [11.4, 4, 5.6, 124, 0, 66],
        [18.7, 2.4, 12.9, 168, 16, 68],
      ],
      [
        [18.9, 2.6, 11.2, 172, 16, 66],
        [15, 4.6, 10.4, 78, 2, 62],
      ],
      [[17, 4.6, 7.6, 18, -4, 54]],
    ],
    ease = (f) => f * f * f * (f * (f * 6 - 15) + 10);
  const at = (u) => {
    const i = Math.min(4, Math.floor(u)),
      s = ease(u - i),
      K = [poses[i], ...VIA[i], poses[i + 1]],
      m = K.length - 1,
      x = Math.min(m - 1e-6, s * m),
      j = Math.floor(x),
      t = x - j,
      a = K[Math.max(0, j - 1)],
      b = K[j],
      c = K[j + 1],
      d = K[Math.min(m, j + 2)];
    return b.map((v, k) => {
      const ta = j ? (c[k] - a[k]) / 2 : c[k] - v,
        tb = j < m - 1 ? (d[k] - v) / 2 : c[k] - v,
        t2 = t * t,
        t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * ta + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * tb;
    });
  };
  // which way the books go between two stops: where they all pass, how wide the stream is, which way it runs, and from which side a picture comes apart
  const HOW = [
      { g: [-0.5, 5.4, 6.6], s: [2.6, 1.5, 2], v: [5, 2, 12], a: -1, b: 1 },
      { g: [8.6, 5.4, 8.6], s: [1.6, 2, 3], v: [15, -1, -4], a: 1, b: -1, ya: 0.3 },
      { g: [TX, 3, WIDE + 0.2], s: [1.1, 1, 0.3], v: [1, 2, 13], a: 1, b: 0, yb: 1 },
      { g: [TX, 3.1, WIDE + 0.2], s: [1.1, 1, 0.3], v: [-3, 1, -13], a: 0, ya: 1, b: 1 },
    ],
    askHow = (i) =>
      i === 3
        ? { g: [TX, 3.1, WIDE + 0.2], s: [1.1, 1, 0.3], v: [-13, 1, -12], a: 0, ya: 1, b: -1 }
        : i === 0
          ? { g: [-4, 5.6, 7], s: [4, 2, 2], v: [-3, 1, 13], a: 1, b: 1 }
          : { g: [1 + i, 5.6, 7.5], s: [2, 2, 2.6], v: [-16, 1, 1], a: 1, b: -1 },
    SELF = { g: [-7.2, 5.4, 9], s: [3.6, 2, 1.6], v: [9, 1, 0], a: 1, b: 1 };

  /* ---------- sizes ---------- */
  function size() {
    const w = root.clientWidth,
      h = window.innerHeight;
    if (!w || !h) return false;
    W = w;
    H = h;
    tall = w / h < 0.82;
    const max = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75);
    look.samples = 4;
    look.size(w, h, held ? Math.min(devicePixelRatio || 1, 2) : max * dpr);
    motes.u.uPx.value = look.H;
    cam.aspect = w / h;
    plot();
    for (const s of [...stops, ans]) if (s.box) measure(s);
    places();
    dirty = true;
    return true;
  }
  function corners(i) {
    const [f, x, y, w, h] = P.words[i];
    return [
      [x, y],
      [x + w, y],
      [x + w, y - h],
      [x, y - h],
    ].map((q) => {
      const v = place(f, ...q, 0.012).project(cam);
      return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
    });
  }
  // the words stand on the shelf at the size they'll be seen at, and shrink until they fit
  function measure(s) {
    const el = s.box,
      o = poses[s.i];
    if (!o) return;
    s.flat = false;
    s.was = null;
    el.classList.remove('flat', 'side');
    if (!P.words[s.i]) {
      flat(s);
      return;
    }
    pose(o);
    const c = corners(s.i),
      l = (a, b) => Math.hypot(c[a].x - c[b].x, c[a].y - c[b].y),
      w = (l(0, 1) + l(2, 3)) / 2,
      h = (l(1, 2) + l(3, 0)) / 2;
    s.w = Math.round(w);
    s.h = Math.round(h);
    el.style.width = s.w + 'px';
    el.style.height = s.h + 'px';
    let f = Math.min(tall ? 19 : 34, s.w / (tall ? 15 : s.i === 6 ? 30 : 15));
    el.style.fontSize = f + 'px';
    for (let i = 0; i < 30 && (el.scrollHeight > s.h + 1 || el.scrollWidth > s.w + 1); i++)
      el.style.fontSize = (f *= 0.96) + 'px';
    s.f = f;
    if (f < 11.7) flat(s);
  }
  // words that would get too small to read on their shelf come forward and stand flat
  function flat(s) {
    const el = s.box,
      side = !tall && (H < 480 || !!P.words[s.i]);
    s.flat = true;
    s.was = null;
    el.classList.add('flat');
    el.classList.toggle('side', side);
    el.style.width = el.style.height = el.style.transform = '';
    let f = tall ? 17.5 : side ? 16 : Math.min(22, H / 38);
    el.style.fontSize = f + 'px';
    for (
      let i = 0;
      i < 20 &&
      f > 12.4 &&
      (side ? el.scrollHeight > el.clientHeight + 1 : el.offsetHeight > H * (tall ? 0.56 : 0.5));
      i++
    )
      el.style.fontSize = (f *= 0.96) + 'px';
  }
  let tops = [];
  function places() {
    tops = stops.map((s) => {
      const r = s.el.getBoundingClientRect(),
        a = r.top + scrollY,
        k = (r.height - H) / 2;
      return s.i === 0
        ? [0, Math.max(0, r.height - H) * 0.35]
        : s.i === stops.length - 1
          ? [a + r.height - H - H * 0.35, 1e9]
          : [a + k - r.height * 0.14, a + k + r.height * 0.14];
    });
  }
  const along = (y) => {
      for (let i = 0; i < tops.length; i++) {
        if (y <= tops[i][1]) {
          if (!i || y >= tops[i][0]) return i;
          const a = tops[i - 1][1],
            b = tops[i][0];
          return i - 1 + clamp((y - a) / (b - a));
        }
      }
      return tops.length - 1;
    },
    spot = (i) =>
      i === 0
        ? 0
        : i === stops.length - 1
          ? document.documentElement.scrollHeight
          : (tops[i][0] + tops[i][1]) / 2;

  /* ---------- walking ---------- */
  const ptr = { x: 0, y: 0, sx: 0, sy: 0, in: false };
  let bangAt = -1;
  function pose(o) {
    cam.position.set(o[0], o[1], o[2]);
    cam.quaternion.setFromEuler(E.set(o[4] * rad, -o[3] * rad, 0));
    cam.fov = o[5];
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }
  function stand() {
    const p = at(u),
      jolt = bangAt >= 0 && !still ? Math.exp(-(time - bangAt) * 3) : 0;
    E.set(
      (Math.sin(time * 61) * jolt * 1.3 + p[4] - ptr.sy * 0.8) * rad,
      (Math.sin(time * 47) * jolt * 1.1 - p[3] - ptr.sx * 1.5) * rad,
      0,
    );
    q0.setFromEuler(E);
    p1.set(p[0], p[1] - ptr.sy * 0.1 + (still ? 0 : Math.sin(time * 0.5) * 0.015), p[2]);
    p3.set(ptr.sx * 0.22, 0, 0).applyQuaternion(q0);
    p1.add(p3);
    let f = p[5];
    if (ans.k > 0) {
      const a = poses[6],
        s = ease(ans.k),
        i = Math.round(u);
      p1.copy(bez(i, s, p1.clone(), a));
      q1.setFromEuler(E.set((a[4] - ptr.sy * 0.8) * rad, (-a[3] - ptr.sx * 1.5) * rad, 0));
      q0.slerp(q1, smooth(i === 3 ? 0.15 : 0, 0.95, s));
      f = mix(f, a[5], s);
    }
    cam.position.copy(p1);
    cam.quaternion.copy(q0);
    cam.fov = f;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }
  const bez = (i, s, p, a) => {
    const L =
      i === 3
        ? [p, V(TX - 0.2, 1.2, 14.6), V(8, 6, 6), V(...a)]
        : i === 5
          ? [p, V(16, 5, 9), V(4, 5.6, 6), V(...a)]
          : [p, V(mix(p.x, a[0], 0.4), 5.4, 7), V(mix(p.x, a[0], 0.75), 5.6, 5), V(...a)];
    for (let n = 3; n > 0; n--) for (let j = 0; j < n; j++) L[j].lerp(L[j + 1], s);
    return L[0];
  };

  /* ---------- the crossing ---------- */
  const go = (f) => clamp((f - 0.07) / 0.83);
  let landed = 0,
    warm = 0;
  function fly(dt) {
    if (!ready) {
      if (flock.on == null) flock.leg(P.pics[0], null, null);
      flock.u.uP.value = 0;
      flock.show(true);
      return;
    }
    const next = [0, 1, 2, 3].find((i) => !flock.kept.has(i + '>' + (i + 1)));
    if (next != null && stack.tokens) flock.make(P.pics[next], P.pics[next + 1], HOW[next]);
    if (ans.leg) {
      ans.p = still ? 1 : Math.min(1, ans.p + dt / 2.7);
      flock.u.uP.value = ans.p * ans.p * (3 - 2 * ans.p);
      if (ans.p >= 1) {
        const L = ans.leg;
        ans.leg = null;
        if (L.b === P.pics[ans.base]) {
          ans.pic = null;
          ans.busy = false;
        } else ans.pic = L.b;
      }
    }
    if (!ans.leg && ans.want != null && ans.want !== ans.shown) send(ans.want);
    if (!ans.busy) {
      const v = Math.min(u, 3.99999),
        i = Math.floor(v);
      flock.leg(P.pics[i], P.pics[i + 1], HOW[i]);
      flock.u.uP.value = go(v - i > 0.9999 ? 1 : v - i);
    }
    const m = flock.u.uP.value;
    landed = m === 0 || m === 1 ? 1 : 0;
    flock.show(landed && bangAt < 0 && warm < 1);
    warm = Math.max(0, warm - 1);
    const sp = Math.abs(m - (fly.m ?? m)) / Math.max(dt, 0.001);
    fly.m = m;
    sound.wings(clamp(sp * 3));
  }
  const home = () => Math.min(4, Math.round(u));
  function send(text) {
    ans.shown = text;
    const from = ans.pic || P.pics[ans.base];
    if (!text) {
      if (!ans.pic) {
        ans.busy = false;
        return;
      }
      ans.leg = flock.leg(ans.pic, P.pics[ans.base], { ...back(askHow(ans.base)) }, false);
    } else {
      const to = P.ask[(send.n = 1 - (send.n || 0))];
      to.spell(text);
      stack.slots(to);
      const t = lib && stack.ids.get(lib.terms(text)[0]);
      to.word = t;
      ans.leg = flock.leg(from, to, ans.pic ? SELF : askHow(ans.base), false);
      if (t != null) {
        const a = ans.leg.g.attributes.sB,
          k = ans.leg.g.attributes.aT;
        for (let i = 0; i < ans.leg.n; i++) if (k.array[i * 4 + 2] % 2 === 0) a.array[i * 4 + 3] = t;
      }
    }
    ans.p = 0;
    dirty = true;
  }
  const back = (h) => ({ ...h, v: h.v.map((v) => -v), a: h.b, b: h.a, ya: h.yb, yb: h.ya });

  /* ---------- the bomb goes off in the library ---------- */
  const said = $('.after');
  let lit = null,
    more = 0,
    scare = 0,
    hop = 0;
  function light() {
    if (lit != null || bangAt >= 0) return;
    lit = 0;
    said.textContent = 'Shh.';
    $('.fuse').disabled = true;
    if (still) bang();
  }
  function bang() {
    lit = null;
    bangAt = time;
    sound.bang();
    scare = 1;
    hop = 1;
    more = more ? 0 : 1;
    said.innerHTML =
      'Sorry about the lamps, and the cat.<span class="vh"> ' +
      (!after || after === before
        ? ''
        : more
          ? `More letters came back with the rest: ${after}.`
          : `Back to ${before}.`) +
      '</span>';
    if (tall) {
      measure(stops[2]);
      stand();
    }
    const c = place('E', ...P.pics[2].at);
    U.uBlast.value.set(c.x, c.y, c.z, 0);
    flock.u.uBC.value.copy(c);
    if (still) {
      flock.u.uMore.value = more;
      bangAt = -1;
      U.uBlast.value.w = 99;
      $('.fuse').disabled = false;
      dirty = true;
    }
  }
  $('.fuse').addEventListener('click', light);
  function boom(dt) {
    const w = P.pics[2].wave;
    w.x = lit != null ? 0.05 + lit * 0.09 : 0.05;
    w.y = lit != null ? 0.4 + lit * 1.6 : 0.3;
    if (lit != null) {
      lit += dt / 2.2;
      sound.tick(time * (1 + lit * 3), 0.5);
      if (lit >= 1) bang();
    } else if (Math.abs(u - 2) < 0.3) sound.tick(time, 0.18);
    if (bangAt < 0) {
      flock.u.uBoom.value = 0;
      return;
    }
    const b = time - bangAt;
    flock.u.uBoom.value = Math.max(0.001, b);
    U.uBlast.value.w = b;
    flock.u.uMore.value = more ? smooth(1.3, 1.9, b) : 1 - smooth(1.3, 1.9, b);
    U.uDim.value =
      b < 0.25
        ? 2.4 - b * 5.6
        : b < 1.6
          ? 1 * (0.88 + 0.12 * Math.sin(b * 41))
          : b < 3
            ? mix(0.5, 1, smooth(1.9, 2.9, b)) * (0.86 + 0.14 * Math.sin(b * 47) * Math.sin(b * 13))
            : 1;
    if (b > 5.6) {
      bangAt = -1;
      U.uBlast.value.w = 99;
      U.uDim.value = 1;
      flock.u.uBoom.value = 0;
      $('.fuse').disabled = false;
    }
  }

  /* ---------- who else is here ---------- */
  const NAPS = [
      narrow ? [4.25, 0, 0.75, -0.25] : [5.42, 0, 0.62, 0.3],
      [3.4, 0.535, WIDE - 0.1, Math.PI + 0.3],
      [16.8, 0.8, 7.1, -1.2],
      [TX, 0, TZ, 0],
      [9.35, Y1 + 0.2 + 1.06, 1.16, 0.4],
      [(DOOR + 0.81) * BAY, 0.02, -0.75, -0.35],
    ],
    cl = new T.Vector2();
  let blink = 2,
    lid = 0,
    pat = 0;
  function pet(dt) {
    const g = cat.group,
      i = Math.round(u),
      p = NAPS[i],
      jump = Math.sin(clamp(scare) * Math.PI) * 0.7;
    g.visible = !ans.busy || ans.k < 0.5;
    g.position.set(p[0], p[1] + jump, p[2]);
    g.scale.setScalar(i === 5 ? 1.06 : i === 4 ? 1.5 : 1.4);
    scare = Math.max(0, scare - dt * 1.5);
    g.rotation.y = p[3];
    blink -= dt;
    if (blink < 0) blink = 2 + Math.random() * 4;
    pat = Math.max(0, pat - dt * 0.4);
    lid = blink < 0.14 ? 1 : pat > 0 ? 0.8 : 0.12;
    p1.set(g.position.x, g.position.y + 0.4, g.position.z).project(cam);
    const x = ((p1.x + 1) / 2) * W,
      y = ((1 - p1.y) / 2) * H;
    cat.x = p1.z < 1 ? x : -999;
    cat.y = y;
    const lk = ptr.in
      ? [clamp(((ptr.x - x) / W) * 2.4, -1, 1), clamp(((ptr.y - y) / H) * 2, -0.5, 0.6)]
      : [Math.sin(time * 0.31) * 0.7, Math.sin(time * 0.5) * 0.15];
    cl.lerp(p2.set(...lk, 0), still ? 1 : Math.min(1, dt * 5));
    cat.step(time, cl, scare > 0 ? 0 : lid);
    // Fizz keeps the place of the letters that are missing
    fizz.visible = guest && u > 1.1 && u < 2.9 && !narrow;
    if (fizz.visible) {
      hop = Math.max(0, hop - dt * 0.8);
      const t = P.pics[2].tiles,
        m = t ? flock.u.uMore.value : 0,
        late = t ? t.n - t.early : 0,
        z =
          0.3 +
          (t
            ? t.x +
              t.pitch * mix((t.early + t.n) / 2 - 0.06 + Math.sin(time * 0.5) * late * 0.3, t.n + 0.1, m)
            : 10.1 + Math.sin(time * 0.5) * 1.6),
        step2 = Math.cos(time * 0.5) * (1 - m);
      fizz.position.set(
        XE - 0.3,
        0.535 +
          Math.abs(Math.sin(hop * 9.4)) * 0.5 * hop +
          Math.abs(Math.sin(time * 5)) * 0.03 * Math.abs(step2),
        z,
      );
      fizz.scale.setScalar(2.7);
      fizz.rotation.set(0, -Math.PI / 2 - step2 * 0.7, Math.sin(time * 5) * 0.07 * Math.abs(step2));
    }
    mo.visible = mike.visible = u > 2.2 && u < 3.8;
    mike.position.set(
      TX - (tall ? 1.75 : 2.35),
      (tall ? 8.6 : 4.5) + Math.sin(time * 0.37) * 0.02,
      TZ + (tall ? 0.6 : -0.4),
    );
    mike.rotation.set(Math.sin(time * 0.6) * 0.012, 0, Math.cos(time * 0.47) * 0.014);
    {
      const { m, w } = mike.userData;
      m.rotation.set(
        -0.62 + Math.sin(time * 0.7) * 0.04,
        Math.sin(time * 0.23) * 0.12,
        0.3 + Math.sin(time * 0.5) * 0.05,
      );
      w.position.set(0, 0.83 * 1.5, 0).applyEuler(m.rotation);
    }
  }

  /* ---------- weather, lamps, the lantern, the ladders, the door ---------- */
  let storm = 7,
    ladTo = narrow ? 5.75 : 7.72,
    lad = ladTo,
    ladV = 0,
    door = 0,
    lad2 = null;
  const lan = V(5.5, 7.75, 1.05),
    lanTo = V();
  let doorBay = null,
    room = null;
  function weather(dt) {
    U.uT.value = time;
    storm -= dt;
    if (storm < 0 && !still) {
      storm = 14 + Math.random() * 22;
      U.uFlash.value = 1;
      if (sound.on) setTimeout(() => sound.thunder(), 900 + Math.random() * 1500);
    }
    const f = U.uFlash;
    f.value *= Math.exp(-dt * (storm % 0.3 > 0.2 ? 1 : 7));
    if (bangAt < 0) U.uDim.value = 1;
    lanTo.set(
      Math.min(8.6, cam.position.x + 3.2 + Math.sin(time * 0.11) * 5),
      7.72 + Math.sin(time * 0.7) * 0.05,
      0.98,
    );
    lan.lerp(lanTo, still ? 1 : 1 - Math.exp(-dt * 0.7));
    U.uLan.value.set(lan.x, lan.y, lan.z, 1 + Math.sin(time * 9) * 0.04 + Math.sin(time * 23) * 0.03);
    hall.lantern.position.copy(lan);
    hall.lantern.rotation.z = Math.sin(time * 1.6) * 0.1;
    const d = ladTo - lad;
    ladV += (d * 5 - ladV * 3.2) * dt;
    ladV = clamp(ladV, -4, 4);
    lad = still ? ladTo : lad + ladV * dt;
    hall.ladder.position.x = lad;
    if (hall.ladS) {
      const a = tall
        ? -10.6
        : ans.k > 0.4
          ? -15.2
          : mix(11.7, 8.2, smooth(1.2, 1.85, u)) + Math.sin(time * 0.16) * 0.4 + ptr.sx * -0.8;
      lad2 = lad2 ?? a;
      lad2 += (a - lad2) * (still ? 1 : 1 - Math.exp(-dt * 0.8));
      hall.ladS.position.x = lad2;
      hall.ladN.position.x =
        mix(tall ? 17 : 22.95, tall ? 20.9 : 21.0, smooth(4.12, 4.6, u)) + Math.sin(time * 0.2) * 0.12;
    }
    const want = u > 4.55 && ans.k < 0.5 ? 1 : 0;
    door = still ? want : door + (want - door) * (1 - Math.exp(-dt * 2.1));
    if (doorBay) {
      const a = door * 1.46;
      hall.doorG.rotation.y = a;
      const g = doorBay.group;
      g.matrix
        .makeRotationY(a)
        .setPosition(DOOR * BAY + 0.02 - 0.02 * Math.cos(a), 0, 0.06 + 0.02 * Math.sin(a));
      g.matrixWorldNeedsUpdate = true;
      room.visible = door > 0.002;
    }
  }
  const nk = $('.nook');

  /* ---------- asking ---------- */
  let lib = null;
  const box = $('#q'),
    form = $('.ask'),
    tell = $('.said'),
    esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // a link that opens the post at the very words
  const deep = (id) => {
    const t = lib.tokens[id],
      p = lib.posts[t.n],
      w = [];
    for (let i = t.i; i < p.words.length && w.length < 4 && p.words[i] !== '¶'; i++) w.push(p.words[i]);
    return p.u + '#:~:text=' + encodeURIComponent(w.join(' ')).replace(/-/g, '%2D');
  };
  function ask(q) {
    if (!ready) finish(1e9);
    q = q.trim().slice(0, 40);
    if (!q) {
      putBack();
      return;
    }
    if (!ans.busy) {
      ans.base = home();
      ans.busy = true;
      ans.from = scrollY;
    }
    ans.want = q;
    ans.on = true;
    const r = lib?.find(q),
      c =
        !r || !r.hits.length
          ? `No book here says “${esc(q)}”, so they’ve spelled it for you.`
          : `${r.count === 1 ? 'Once' : r.count + ' times'}, in ${r.posts === 1 ? 'one post' : r.posts + ' posts'}. Every book in the big word is that word.`;
    tell.innerHTML = c;
    ans.next = `<h2 class="vh">${esc(q)}</h2><p class="sum">${c}</p>${
      r?.hits.length
        ? `<ol class="hits">${r.hits
            .slice(0, tall ? 3 : 4)
            .map(
              (h) =>
                `<li><a href="${deep(h.id)}">${lib.line(h.id, r.terms)}</a><b>${esc(lib.posts[h.n].t)}</b></li>`,
            )
            .join('')}</ol>`
        : ''
    }<p class="go"><button type="button" data-do="shut">Put the books back</button></p>`;
    dirty = true;
    if (still) settle();
  }
  function putBack() {
    if (!ans.busy) return;
    if (ans.box.contains(document.activeElement)) box.focus({ preventScroll: true });
    ans.on = false;
    ans.want = '';
    ans.box.hidden = true;
    ans.has = null;
    box.value = '';
    dirty = true;
    if (still) settle();
  }
  let typing = 0;
  box.addEventListener('input', () => {
    clearTimeout(typing);
    const v = box.value.trim();
    if (!v) putBack();
    else typing = setTimeout(() => ask(v), 900);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(typing);
    if (box.value.trim()) ask(box.value);
    else box.focus();
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ans.busy) putBack();
    else if (e.key === '/' && document.activeElement !== box && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      box.focus({ preventScroll: true });
    }
  });
  function answer(dt) {
    const to = ans.on || (ans.busy && ans.leg && ans.leg.b !== P.pics[ans.base]) ? 1 : 0;
    ans.k = still ? to : clamp(ans.k + (to ? dt / 2.3 : -dt / 2.3));
    if (ans.on && ans.next && ans.pic && !ans.leg && ans.want === ans.shown && ans.k > 0.97) {
      if (ans.has !== ans.next) {
        ans.box.hidden = false;
        ans.box.innerHTML = ans.has = ans.next;
        measure(ans);
        stand();
        ans.a = 0;
      }
    }
    if (ans.want !== ans.shown || ans.leg) ans.a = Math.max(0, (ans.a || 0) - dt * 6);
    else ans.a = still ? 1 : Math.min(1, (ans.a || 0) + dt * 3);
    root.classList.toggle('asked', ans.busy);
    if (ans.busy && ans.on && pin == null && !still && Math.abs(scrollY - ans.from) > H * 0.4) putBack();
  }
  ans.box.addEventListener('click', (e) => {
    if (e.target.closest('[data-do]')) putBack();
  });

  /* ---------- the words on the shelves ---------- */
  function put(s, a) {
    const el = s.box,
      on = a > 0.003;
    if (on && !s.flat) {
      const c = corners(s.i);
      if (
        !s.was ||
        s.was.w !== s.w ||
        s.was.h !== s.h ||
        c.some((q, i) => Math.hypot(q.x - s.was[i].x, q.y - s.was[i].y) > 0.3)
      ) {
        const m = lay(s.w, s.h, c);
        if (m) {
          el.style.transform = m;
          s.was = c;
          c.w = s.w;
          c.h = s.h;
        }
      }
    }
    el.style.opacity = a.toFixed(3);
    el.style.pointerEvents = a > 0.6 ? 'auto' : 'none';
  }
  function type() {
    for (const s of stops)
      if (s.box)
        put(
          s,
          smooth(0.075, 0.03, Math.abs(u - s.i)) *
            smooth(0.12, 0, ans.k) *
            (bangAt >= 0 && s.i === 2
              ? 1 - 0.9 * smooth(0, 0.15, time - bangAt) * smooth(4.4, 3.6, time - bangAt)
              : 1),
        );
    if (!ans.box.hidden) put(ans, ans.a || 0);
  }

  /* ---------- pointing at books ---------- */
  const ray = new T.Raycaster(),
    slip = $('.slip'),
    ndc = new T.Vector2(),
    inv = new T.Ray();
  let hot = null;
  const under = (x, y) => {
    ray.setFromCamera(ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2), cam);
    const g = cat.group.position;
    if (
      cat.group.visible &&
      Math.hypot(x - cat.x, y - cat.y) < (H * 0.05 * 8) / Math.max(2, cam.position.distanceTo(g))
    )
      return { cat: true };
    let best = null;
    for (const k of cam.position.z > WIDE ? ['T0', 'T1', 'T2', 'T3'] : ['N', 'S', 'E']) {
      inv.copy(ray.ray).applyMatrix4(WALLS[k].inv);
      const t = -inv.origin.z / inv.direction.z;
      if (!(t > 0) || inv.direction.z > 0 || (best && best.d < t)) continue;
      const id = stack.at(k, inv.origin.x + inv.direction.x * t, inv.origin.y + inv.direction.y * t);
      if (id != null) best = { id, d: t };
    }
    return best;
  };
  function hover() {
    if (!lib || still) return;
    const e = document.elementFromPoint(ptr.x, ptr.y),
      free = e && (e === cv || e.matches('.stop, main, body')),
      h = free && ptr.fine && landed ? under(ptr.x, ptr.y) : null,
      id = h?.id ?? null;
    document.body.style.cursor = h ? 'pointer' : '';
    if (id === hot) return;
    const p = pick.uPick.value;
    p.z = p.x;
    p.w = p.y;
    p.x = id ?? -1;
    p.y = 0;
    hot = id;
    if (id == null) slip.classList.remove('on');
    else {
      slip.textContent = stack.word(id).w;
      slip.classList.add('on');
    }
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (!e.clientX && !e.clientY) return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.in = e.pointerType === 'mouse';
      ptr.at = performance.now();
      ptr.fine = e.pointerType === 'mouse';
      ptr.moved = true;
      slip.style.transform = `translate(${Math.min(e.clientX + 16, W - 120)}px,${e.clientY - 40}px)`;
    },
    { passive: true },
  );
  document.addEventListener('mouseleave', () => {
    ptr.in = false;
  });
  addEventListener('click', (e) => {
    if (!lib || e.target.closest('a, button, input, form, .shelf, label')) return;
    let h = under(e.clientX, e.clientY);
    for (const [a, b] of [
      [0, 7],
      [0, -7],
      [6, 0],
      [-6, 0],
      [0, 14],
      [0, -14],
    ])
      h = h || under(e.clientX + a, e.clientY + b);
    if (h?.cat) {
      pat = 1;
      sound.meow();
      dirty = true;
    } else if (h && landed) {
      sound.slide();
      ask((box.value = stack.word(h.id).w));
    }
  });
  document.addEventListener('focusin', (e) => {
    const s = e.target.closest('[data-stop]');
    if (!s || !e.target.matches(':focus-visible')) return;
    const i = +s.dataset.stop;
    if (Math.abs(u - i) > 0.2 || ans.busy) {
      putBack();
      scrollTo({ top: spot(i), behavior: still ? 'instant' : 'smooth' });
    }
  });
  const sb = $('.sound');
  sb.addEventListener('click', () => {
    sb.setAttribute('aria-pressed', String(sound.toggle()));
  });

  /* ---------- a frame ---------- */
  function step(dt) {
    time += dt;
    const target = pin != null ? u : ready ? along(scrollY) : 0;
    if (pin == null && !ans.busy)
      u = still ? Math.round(target) : u + (target - u) * (1 - Math.exp(-dt * 4.2));
    if (!ans.busy && Math.abs(u - target) < 1e-4) u = target;
    const k = still ? 1 : 1 - Math.exp(-dt * 4);
    ptr.sx += ((ptr.in && !still ? ((ptr.x / W) * 2 - 1) * (tall ? 0.25 : 1) : 0) - ptr.sx) * k;
    ptr.sy += ((ptr.in && !still ? (ptr.y / H) * 2 - 1 : 0) - ptr.sy) * k;
    answer(dt);
    stand();
    fly(dt);
    boom(dt);
    const p = pick.uPick.value;
    p.y = still ? 1 : p.y + (1 - p.y) * (1 - Math.exp(-dt * 12));
    p.w *= Math.exp(-dt * 7);
    weather(dt);
    pet(dt);
    if (ptr.moved) {
      ptr.moved = false;
      hover();
    }
    if (!landed && hot != null) hover();
    const way = ans.leg ? ans.p : ans.busy ? 0 : u - Math.floor(u),
      fl = Math.sin(way * Math.PI) ** 0.5 || 0;
    beside.step(cam, still ? 0 : way, ans.leg || Math.floor(u) % 2 ? -1 : 1, tall);
    if (!way) beside.a.visible = beside.b.visible = false;
    const F = [poses[0][2], 14.8, 12.4, 9, 9.6, 5, 5],
      X = [tall ? 1.7 : 1.3, 1.2, 1.12, 1.25, 1.15, 1.2],
      a = Math.floor(u),
      b = Math.min(5, a + 1),
      s = ease(u - a);
    lens.focus = mix(mix(mix(F[a], F[b], s), 13, ans.k), 2.1, fl);
    lens.blur = mix(mix(0.12, 0.045, smooth(2.4, 2.9, u) * smooth(3.7, 3.2, u)), 0.05, fl);
    flock.u.uLit.value = 0.03 + 0.13 * smooth(0, 1, u);
    lens.exposure = mix(mix(X[a], X[b], s), 1.15, ans.k);
    const tw = u > 2.35 && u < 3.65 && cam.position.z > 13.4;
    lens.ao[2] = tw ? 26 : 34;
    {
      const c = U.uClr.value,
        z = U.uZc.value,
        k = ans.k,
        m = 1 - smooth(0.1, 0.8, k);
      c[0] = smooth(0.3, 0.85, u) * smooth(1.75, 1.3, u) * m;
      lens2?.step(
        smooth(0.8, 0.97, u) * smooth(1.3, 1.04, u) * smooth(0.12, 0, k),
        -(cam.position.x - poses[1][0]) * 2.2,
        (cam.position.y - poses[1][1]) * 2.2,
        still ? 0 : time,
      );
      c[1] = smooth(1.3, 1.85, u) * smooth(2.8, 2.4, u) * m;
      c[2] = smooth(2.3, 2.85, u) * smooth(3.8, 3.35, u) * m;
      c[3] = smooth(3.3, 3.85, u) * smooth(4.75, 4.35, u) * m;
      c[4] = smooth(0.15, 0.9, k);
      for (let i = 0; i < 5; i++) z[i].w = 0.94 * c[i];
      if (u > 0.97 && u < 1.04) z[0].w *= 0.3;
      pen(dt);
    }
    U.uUp.value = tall ? mix(0.86, 0.45, smooth(0, 0.6, u)) : 0.45;
    root.style.setProperty('--front', (smooth(0.2, 0.02, u) * (1 - smooth(0, 0.15, ans.k))).toFixed(3));
    const nook = smooth(0.55, 0.95, door) * smooth(4.75, 4.96, u) * (1 - ans.k);
    nk.style.opacity = nook.toFixed(3);
    nk.style.pointerEvents = nook > 0.5 ? 'auto' : 'none';
    stack.see(cam.position, cam.position.z > WIDE - 0.4 || (u > 1.6 && u < 3.8));
    if (hall.tower) hall.tower.visible = u > 1.6 && u < 3.8;
    motes.u.uAt.value.copy(cam.position);
    motes.o.visible = !tw;
    type();
  }
  // the quill writes its line while you stand there, a book at a time, lets it dry, and starts again
  let ink = 0;
  function pen(dt) {
    const q = P.pics[4],
      L = flock.on,
      v = flock.u.uPen.value;
    if (!L || (L.a !== q && L.b !== q)) {
      v.set(99, 0, 0, 0);
      ink = 0;
      return;
    }
    if (u < 3.6) ink = 0;
    else if ((landed && u > 3.92) || ink > 0) ink += dt;
    const k = still ? 1 : ink < 4.2 ? ink / 4.2 : ink < 15 ? 1 : (ink = 0);
    v.set(q.from + (q.nib[0] + 0.1 - q.from) * k + (k >= 1 ? 2 : 0), L.b === q ? 1 : 0, q.band, q.from - 0.2);
  }
  const show = () => {
    look.time = time;
    look.render(scene, cam);
  };
  function settle() {
    for (let i = 0; i < 40; i++) step(0.05);
    show();
    dirty = false;
  }
  function loop(ms) {
    if (!alive) return;
    requestAnimationFrame(loop);
    if (document.hidden) {
      last = ms;
      return;
    }
    const gap = Math.max(0, ms - last);
    last = ms;
    if (!W && !size()) return;
    if (!ready && n > 1) {
      const t = performance.now(),
        most = scrollY > 30 ? 40 : Math.max(7, Math.min(120, gap * 0.35));
      do finish(1);
      while (!ready && performance.now() - t < most);
    }
    if (still) {
      if (dirty || scrollY !== loop.s) {
        loop.s = scrollY;
        settle();
      }
      n++;
      return;
    }
    if (pin != null) return;
    if (ready) {
      loop.drag = gap > 110 ? (loop.drag || 0) + 1 : 0;
      if (loop.drag > 2 && dpr > 0.45) {
        dpr = Math.max(0.45, dpr * 0.62);
        loop.drag = 0;
        size();
      }
    }
    if (gap < 1500 && n++ > 25) {
      slow = slow * 0.92 + (gap > 27 ? 1 : gap > 19.5 ? 0.4 : -0.12) * 0.08;
      if (slow > 0.55 && dpr > 0.4) {
        dpr = Math.max(0.4, dpr * 0.8);
        slow = 0;
        size();
      } else if (slow < -0.115 && dpr < 1 && (loop.up || 0) < 3) {
        dpr = Math.min(1, dpr * 1.12);
        slow = 0;
        loop.up = (loop.up || 0) + 1;
        size();
      }
    }
    // standing still, with nothing touched and nothing on the wing, every other frame is enough
    const quiet =
      ready &&
      landed &&
      !ans.leg &&
      lit == null &&
      bangAt < 0 &&
      Math.abs(u - along(scrollY)) < 1e-4 &&
      (ans.k === 0 || ans.k === 1) &&
      ms - (ptr.at || 0) > 900 &&
      gap < 24;
    if (quiet && (loop.skip = !loop.skip)) {
      loop.owe = gap;
      return;
    }
    // a slow machine draws fewer frames, but nobody waits longer for the books to land
    let t = Math.min(0.5, (gap + (loop.owe || 0)) / 1000);
    loop.owe = 0;
    do {
      step(Math.min(0.05, t));
      t -= 0.05;
    } while (t > 0.001);
    show();
  }
  cv.addEventListener('webglcontextlost', () => {
    alive = false;
    root.classList.remove('js');
  });
  // the first wall is up before anything is drawn; the rest of the building goes up while you look at it
  function finish(k) {
    if (ready) return;
    for (let i = 0; i < k; i++) {
      if (hall.rest.length) {
        hall.rest.shift()();
        if (k < 9) return;
      }
      if (stack.shelve(1)) {
        room = nook();
        room.position.set(DOOR * BAY, 0, -0.27);
        scene.add(room);
        doorBay = stack.bays.find((b) => b.wall === 'N' && b.k === DOOR && !b.r0);
        lens2 = new Lens(scene, stack, P.disc, narrow ? 5.6 : 8);
        ready = true;
        warm = 1;
        if (look.main) {
          look.r.setRenderTarget(look.main);
          look.r.compile(scene, cam);
          look.r.setRenderTarget(null);
        }
        flock.forget();
        dirty = true;
        return;
      }
    }
  }

  /* ---------- opening time ---------- */
  P.zones.forEach((z, i) => {
    const a = place(z.f, z.x, z.y),
      b = place(z.f, z.x + z.w, z.y + z.h);
    U.uZc.value[i].set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0.5);
    if (!i) {
      U.uZc.value[0].set((a.x + b.x) / 2, (a.y + b.y) / 2, WIDE, 0);
      U.uZh.value[0].set(
        Math.abs(a.x - b.x) * 0.2,
        Math.abs(a.x - b.x) * 0.2,
        0.4,
        Math.abs(a.x - b.x) * 0.32,
      );
      return;
    }
    U.uZh.value[i].set(
      Math.abs(a.x - b.x) / 2 - 0.25 || 0,
      Math.abs(a.y - b.y) / 2 - 0.2,
      Math.abs(a.z - b.z) / 2 - 0.25,
      0.5,
    );
    if (Math.abs(a.x - b.x) < 0.01) U.uZh.value[i].x = 0.4;
    if (Math.abs(a.z - b.z) < 0.01) U.uZh.value[i].z = 0.4;
  });
  stack.shelve(stack.first);
  if (held) finish(1e9);
  size();
  addEventListener('resize', () => {
    if (size() && (held || document.hidden)) {
      step(0);
      show();
    }
    clearTimeout(size.t);
    if (tall !== narrow && pin == null)
      size.t = setTimeout(() => {
        if (root.clientWidth / innerHeight < 0.82 !== narrow) location.reload();
      }, 600);
  });
  new ResizeObserver(() => {
    places();
    dirty = true;
  }).observe($('main'));
  const books = fetch('/assets/site/library.json')
    .then((r) => r.json())
    .then((j) => {
      lib = new Catalogue(j.posts);
      stack.speak(lib.tokens);
      flock.forget();
      lens2?.fill();
      beside.print(j.posts[0] ? lib.posts[0].words : []);
      dirty = true;
      if (box.value) ask(box.value);
    })
    .catch((e) => console.info('The catalogue did not load.', e.message));
  window.library = {
    ask,
    putBack,
    light,
    bang,
    stack,
    flock,
    ans,
    pics: P.pics,
    cam,
    look,
    get u() {
      return u;
    },
  };
  if (pin != null) {
    window.world = {
      run(k) {
        for (let i = 0; i < k; i++) step(0.05);
        show();
      },
    };
    window.photograph = async (v, warm = 20) => {
      await books;
      if (ans.busy) {
        putBack();
        for (let i = 0; i < 80; i++) step(0.05);
      }
      slip.classList.remove('on');
      u = v;
      door = v > 4.55 ? 1 : 0;
      for (let i = 0; i < 6; i++) step(0.05);
      lad = ladTo;
      lan.copy(lanTo);
      world.run(Math.max(1, warm));
      return [look.tris, look.calls];
    };
    photograph(pin, +(qs.get('warm') || 20)).then((a) => {
      console.log('tris', a.join(), 'books', stack.total, P.pics.map((p) => p.slots.length).join());
      root.classList.add('lit');
      document.title += ' ready';
    });
  } else {
    if (still)
      books.then(() => {
        settle();
        root.classList.add('lit');
        setTimeout(() => {
          document.title += ' ready';
        }, 100);
      });
    requestAnimationFrame(loop);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('lit')));
  }
}
