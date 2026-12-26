/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One long table after midnight. Scrolling is the deal.
import * as T from './kit/three.min.js';
import { start } from './kit/world.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { V, mesh } from './kit/geo.js';
import words from './words.js';
import { U, GAP, felt } from './mats.js';
import { Chips } from './chips.js';
import { stuff, rail } from './stuff.js';
import { loaded } from './faces.js';
import { Studio } from './wheel.js';
import { Print } from './print.js';
import { Deck, Deal, Hand, Pack, CW, CH } from './cards.js';
import { End } from './end.js';
import { Play } from './play.js';
import './body.js';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  PI = Math.PI,
  Q = new URLSearchParams(location.search);
// a tall window, a wide one, and a phone on its side each get their own table
const shape = () => (innerWidth / innerHeight < 0.9 ? 'tall' : innerHeight < 540 ? 'low' : 'wide'),
  kind = shape(),
  tall = kind === 'tall',
  low = kind === 'low';
const X = (i) => i * GAP,
  posts = $$('[data-post]'),
  ways = $$('[data-way]'),
  N = $$('[data-print^=talk]').length,
  talks = [...Array(N).keys()];
// the talks share the room there is, however many of them there are
const deal = (gap, most, size, put) => {
  const g = Math.min(gap, most / Math.max(1, N)),
    k = g / gap;
  return {
    size: size * k,
    k,
    gap: g,
    cards: talks.map((i) => [
      ...put((i - (N - 1) / 2) * g, i),
      [0.03, -0.02, 0.02, -0.03][i % 4],
      [0, 1, 2, 5][i % 4],
    ]),
  };
};
const rows = (n, per, dx, dz, x, z, yaw = 0) =>
  Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / per),
      m = Math.min(per, n - r * per),
      k = (i % per) - (m - 1) / 2;
    return [x + k * dx, z + r * dz + Math.abs(k) * -dx * yaw * 0.5, -k * yaw];
  });
// where everything stands. Distances are in chips
const AT = {
  tall: {
    studio: {
      wheel: [-2.8, -13.6, 0.78],
      mach: [4.5, -5.2, 0.78, -0.16],
      scrawl: [0.4, -22.4, 0.6],
      cron: [-3.4, 17.4, 0.8],
      foot: [2, -2.6, -6.6, -3.4],
      piles: [
        [-6.6, -4.2, 7],
        [-4.3, -3.7, 4],
        [5.6, -16.6, 5],
      ],
      pay: [2.6, -1.7],
    },
    work: { shoe: [5.6, -17.4, -0.42, 0.66], ...deal(8.6, 25.8, 1.3, (d) => [-5, 0.2 + d]) },
    writing: { column: true, at: [0, 0], step: 3.6, size: 2.95 },
    pack: { n: 40, at: [1.35, -11.6], len: 11.4, bow: 0.7, size: 0.92 },
    end: {
      plaque: [6.6, 3.0],
      tip: 0.5,
      spots: rows(ways.length, 2, 7.3, 3.9, 0, 3.4),
      dice: [-0.6, -7.4],
      house: [-1.5, -17, 0.6, 0.42, 3],
      keep: [-9, 9, -4.4, 0.6],
      wide: 6.4,
    },
  },
  wide: {
    studio: {
      wheel: [-9.6, -1.4, 1],
      mach: [7.4, -6.9, 1, -0.14],
      scrawl: [-5.6, -14.6, 0.86],
      cron: [-1.6, 9.6, 0.8],
      foot: [5.2, -4.4, -2.0, -7.6],
      pay: [6.8, -2.7],
      piles: [
        [0.4, -8.6, 9],
        [2.2, -10.2, 6],
        [1.4, -6.9, 4],
        [-1.6, -10.6, 11],
        [-3.8, -11.4, 7],
        [-1.4, 8.6, 5],
        [-3.6, 9.6, 3],
        [14.4, -2.6, 5],
        [15.4, -4.8, 8],
      ],
    },
    work: { shoe: [10.2, -10.6, -0.62, 0.92], ...deal(8.2, 24.6, 1.62, (d, i) => [d, -1.1 - (i % 2) * 0.4]) },
    writing: { at: [0, 3.2], radius: 27, fan: 0.5, size: 1.75 },
    pack: { n: 52, at: [1.5, -10.4], len: 23.4, bow: 1.3, size: 1 },
    end: {
      plaque: [4.7, 2.7],
      tip: 1.0,
      spots: rows(ways.length, 6, 5.2, 3.2, 0, 4.0, 0.05),
      dice: [3.4, -4.6],
      house: [-7.5, -16, 0.58, 0.42, 4],
      keep: [-15, -1.4, -6, 0.8],
      wide: 12.5,
    },
  },
  low: {
    studio: {
      wheel: [-17, -1.4, 1],
      mach: [14.2, -4.4, 0.86, -0.24],
      scrawl: [13, 9, 0.8],
      cron: [11, -13, 0.8],
      foot: [12, -1, 10.4, 8],
      pay: [14, 0],
      piles: [
        [15.4, 4.4, 5],
        [13.8, 6.2, 8],
      ],
    },
    work: { shoe: [16, -11.6, -0.62, 0.92], ...deal(11.6, 34.8, 1.5, (d) => [d, -0.8]) },
    writing: { at: [0, 3.4], radius: 39, fan: 0.5, size: 2.0 },
    pack: { n: 52, at: [7.4, -11.4], len: 21, bow: 1.1, size: 0.8 },
    end: {
      plaque: [6.0, 3.2],
      tip: 1.0,
      spots: rows(ways.length, 6, 6.6, 4, 0, 5.2, 0.03),
      dice: [6, -4.6],
      house: [-12, -15, 0.62, 0.42, 3],
      keep: [-5.4, 5.4, -6.4, 1.6],
      wide: 17,
    },
  },
}[kind];
const PAGE = {
  tall: {
    bio: { at: 'name', x: -7.7, z: 0, w: 15.4, h: 9, px: 23, tall: 1.14, from: -1, to: 0.4 },
    studio: { x: X(1) - 7.0, z: -1.8, w: 14.2, h: 18.2, px: 26, tall: 1.14 },
    job: { at: 'work', x: X(2) - 7.8, z: -20, w: 12, h: 7.6, px: 27, tall: 1.25 },
    writing: { x: X(3) - 7.8, z: -19.6, w: 15, h: 5, px: 27, tall: 1.25 },
    end: { x: X(4) - 7.2, z: -3.4, w: 14.4, h: 5, px: 26, tall: 1.18 },
    ...Object.fromEntries(
      talks.map((i) => [
        'talk' + i,
        {
          at: 'work',
          x: X(2) - 2.0,
          z: AT.work.cards[i][1] - 2.9 * AT.work.k,
          w: 9.6,
          h: AT.work.gap - 1.6,
          px: 26,
          tall: 1.16,
        },
      ]),
    ),
  },
  wide: {
    bio: { at: 'name', x: -28, z: 0, w: 56, h: 9, px: 20, tall: 1.5, from: -1, to: 0.5 },
    studio: { x: X(1) + 0.9, z: -2.75, w: 11.8, h: 10.6, px: 43, tall: 1.34 },
    job: { at: 'work', x: X(2) - 11.5, z: -14.8, w: 16.5, h: 8, px: 30, tall: 1.42 },
    writing: { x: X(3) - 12.6, z: -5.6, w: 14, h: 5, px: 33, tall: 1.4 },
    end: { x: X(4) - 13, z: -5.3, w: 12, h: 5.6, px: 35, tall: 1.7 },
    ...Object.fromEntries(
      talks.map((i) => [
        'talk' + i,
        {
          at: 'work',
          x: X(2) + AT.work.cards[i][0] - 3.7 * AT.work.k,
          z: 3.0,
          w: 7.6 * AT.work.k,
          h: 7,
          px: 42 / AT.work.k ** 0.4,
          tall: 1.3,
        },
      ]),
    ),
  },
  low: {
    bio: { at: 'name', x: -30, z: 0, w: 60, h: 10, px: 11.5, tall: 1.5, from: -1, to: 0.5 },
    studio: { x: X(1) - 6.6, z: -12.8, w: 17, h: 22.6, px: 23, tall: 1.38 },
    job: { at: 'work', x: X(2) - 14.6, z: -14.4, w: 23, h: 8, px: 23, tall: 1.42 },
    writing: { x: X(3) - 16, z: -14, w: 11, h: 9, px: 23, tall: 1.4 },
    end: { x: X(4) - 5.6, z: -4.2, w: 12, h: 6, px: 23, tall: 1.8 },
    ...Object.fromEntries(
      talks.map((i) => [
        'talk' + i,
        {
          at: 'work',
          x: X(2) + AT.work.cards[i][0] - 5.6 * AT.work.k,
          z: 3.0,
          w: 11.2 * AT.work.k,
          h: 6.8,
          px: 23 / AT.work.k ** 0.4,
          tall: 1.3,
        },
      ]),
    ),
  },
}[kind];
const KEYS = tall
  ? [
      [0, [0, 50, 40], [0, 0, 11], 34, 0.4, 1, 62],
      [0.42, [-19, 3.2, 19], [-10, 0.7, 6], 40, 1.1, 1, 24],
      [1, [X(1), 50, 26], [X(1), 0, 0], 36, 0.35, 1, 26],
      [1.5, [X(1.5) - 6, 3.4, 15], [X(1.5) + 6, 0.4, -6], 40, 1.1, 1, 24],
      [2, [X(2), 50, 26], [X(2), 0, 0], 36, 0.35, 1, 26],
      [2.5, [X(2.5) - 4, 4, 16], [X(2.5) + 6, 0.5, -8], 40, 1.1, 1, 24],
      [3, [X(3), 50, 26], [X(3), 0, 0], 36, 0.35, 1, 26],
      [3.5, [X(3.5), 3.6, 17], [X(3.5) + 8, 0.5, -8], 40, 1.1, 1, 24],
      [4, [X(4), 40, 35], [X(4), 0, -4.2], 38, 0.4, 1, 30],
    ]
  : [
      [0, [0, 33.8, 46.4], [0, 0, 0.4], 30, 0.5, 1, 48],
      [0.42, [-31, 2.6, 17], [-22, 0.7, 6], 30, 1.1, 1, 24],
      [1, [X(1), 28.6, 28.6], [X(1), 0, -2.6], 26, 0.5, 1, 26],
      [1.5, [X(1.5) - 6, 3.4, 15], [X(1.5) + 6, 0.4, -6], 34, 1.1, 1, 24],
      [2, [X(2), 29.8, 27.5], [X(2), 0, -1.4], 26, 0.4, 1, 26],
      [2.5, [X(2.5) - 4, 4, 16], [X(2.5) + 6, 0.5, -8], 34, 1.1, 1, 24],
      [3, [X(3), 27.3, 30.2], [X(3), 0, -1.6], 26, 0.4, 1, 26],
      [3.5, [X(3.5), 3.6, 17], [X(3.5) + 8, 0.5, -8], 34, 1.1, 1, 24],
      [4, [X(4), 17, 27], [X(4), 3.9, -2], 34, 0.5, 1, 28],
    ];
// the room behind the table: red velvet, and lamps too far off to be anything but light
const ROOM = `vec3 r0=vec3(.075,.011,.008);float az=atan(d.x,-d.z),fold=.5+.5*sin(az*46.+2.*sn(vec2(az*7.,1.)));c=r0*(.35+1.3*fold*fold)*mix(.55,1.,smoothstep(-.5,.05,d.y))*(1.3-.8*smoothstep(.0,.6,d.y));c+=vec3(.012,.006,.002);
for(int k=0;k<2;k++){float s=k<1?9.:16.;float el=asin(clamp(d.y,-1.,1.));vec2 q=vec2(az*cos(el),el*1.02+float(k)*.31)*s;vec2 i=floor(q),f=fract(q)-.5;vec3 r=h23(i+float(k)*17.);float R=.17+.21*r.z,l=length(f-(r.xy-.5)*.5);float on=step(.56,fract(r.x*7.+r.y*3.))*smoothstep(.62,.40,d.y);float a=smoothstep(R,R-.05,l)*(.62+.6*smoothstep(R*.55,R*.96,l));c+=on*a*mix(vec3(1.5,.62,.16),vec3(1.3,.20,.07),step(.72,r.y))*(.35+.9*r.z)*(k<1?.9:.5);}
{float l=max(abs(d.x+.35)-.34,abs(d.z-.10)-.20);if(d.y>0.)c+=vec3(15.,9.4,4.6)*smoothstep(.06,-.05,l)*smoothstep(.45,.8,d.y);}
if(y<-.2&&gl_FragCoord.z<.9985)c=vec3(.004,.02,.011);`;

const pinned = Q.has('u'),
  over = { k: 0, to: 0, a: new T.Vector3(), p: new T.Vector3() };
const say = (t) => {
  const e = $('[data-say]');
  if (e) e.textContent = t;
};
/* what your pointer does, at each place along the table */
const act = {
  tap(w, ray, u) {
    const p = w.floor(ray, 0.1),
      at = Math.round(u);
    if (!p) return;
    if (at === 1 && w.studio) {
      const b = w.studio.ball.o.getWorldPosition(V());
      if (ray.distanceSqToPoint(b) < 1.6) return w.studio.light();
      const q = w.studio.wheelAt.position;
      if (Math.hypot(p.x - q.x, p.z - q.z) < 9 * w.studio.wheelAt.scale.x) {
        if (!w.studio.ball.on && !w.still) w.studio.ball.throw();
        else w.studio.light();
        return;
      }
      if (w.hit(w.studio.mach, ray)) return w.studio.wait();
    }
    if (at === 2 && w.deal) {
      const c = w.deal.hit(ray);
      if (c) return w.deal.flip(c);
    }
    if (at === 3 && w.hand) {
      const i = w.hand.hit(ray);
      if (i >= 0) {
        const a = posts[i].querySelector('a');
        if (w.hand.want === i || !matchMedia('(hover: none)').matches) a.click();
        else w.hand.want = i;
        return;
      }
      if (w.pack.over(p)) {
        w.pack.to = w.pack.to > 0.5 ? 0 : 1;
        return;
      }
    }
    if (at === 0 && Math.hypot(p.x - w.play.jk.at.x, p.z - w.play.jk.at.z) < 3.4 && p.z < -22) {
      w.play.jk.want = w.play.jk.want ? 0 : 1;
      w.click?.('card');
      return;
    }
    if (at === 4 && w.end) {
      const h = w.floor(ray, 3);
      if (h && Math.hypot(h.x - w.end.near[0], h.z - w.end.near[1]) < 4.5) return w.end.blow(0.2, -1, 5);
    }
    w.play.poke(p);
  },
  tick(w, dt, u) {
    over.k = w.still ? over.to : clamp(over.k + Math.sign(over.to - over.k) * dt * 0.9);
    if (Math.abs(over.k - over.to) < dt) over.k = over.to;
    const m = w.mouse,
      at = Math.round(u);
    if (!m.on || (m.idle > 0.3 && !m.held)) {
      if (!m.held) w.play.lift();
    }
    const ray = m.on ? w.ray() : null,
      p = ray && w.floor(ray, 0.3);
    if (p && m.idle < 0.3) {
      if (w.end?.held) w.end.drag(w.floor(ray, 3));
      else w.play.point(p, !!m.held && !hold, dt);
    }
    if (at === 3 && w.hand && p && !matchMedia('(hover: none)').matches) {
      w.hand.want =
        m.idle < 4 && !document.activeElement?.closest('[data-post]') ? w.hand.hit(ray) : w.hand.want;
    }
    if (hold === 'ribbon' && p) {
      w.pack.held = true;
      w.pack.to = w.pack.along(p);
    } else if (w.pack) w.pack.held = false;
    if (at === 4 && w.end?.up && w.play.f && m.idle < 0.1) {
      const h = w.floor(ray, 4),
        f = w.play.f,
        s = Math.hypot(f.vx, f.vz);
      if (h && s > 58 && Math.hypot(h.x - w.end.near[0], h.z - w.end.near[1]) < 4)
        w.end.blow(f.vx / s, f.vz / s, 6);
    }
  },
};
let hold = null;
const plan = {
  seed: 3,
  far: tall ? 1200 : 700,
  near: 0.12,
  sway: 0.55,
  sunFar: 130,
  shift: 0,
  lens: { ao: [1, 1, 200] },
  shadow: 2048,
  sky: { extra: ROOM },
  routes: [{ keys: KEYS }],
  light: [
    [
      0,
      {
        sun: [258, 25],
        sunC: [1, 0.74, 0.44],
        sunI: 11,
        env: 0.55,
        fog: [0, 0, 0, 0],
        ao: [1.3, 1.1, 200],
        sat: 1.05,
        vignette: 1.15,
        bloom: 0.9,
        shade: [0.96, 1, 1.02],
        tint: [1.03, 1, 0.95],
        grain: 0.035,
        disc: [0, 0, 0],
        glow: [0, 0, 0],
        cloud: [0, 1, 0, 0],
      },
    ],
  ],
  title(w) {
    const L = w.chips.L;
    return { w: L.w + 1, h: tall ? L.h * 0.42 : low ? L.h * 0.88 : Math.max(L.h, 34) * 0.85 };
  },
  *build(w) {
    w.tall = tall;
    w.words = words.name || 'Pranav Garg';
    w.M = {};
    const { scene } = w;
    U.uTime = w.time;
    {
      const c = document.createElement('canvas');
      c.width = c.height = 4;
      U.uTrail.value = new T.CanvasTexture(c);
    }
    w.M.felt = felt(w);
    const g = new T.PlaneGeometry(700, tall ? 500 : 240, 1, 1);
    g.rotateX(-PI / 2);
    g.setAttribute('ink', new T.BufferAttribute(new Float32Array(16), 4));
    const f = new T.Mesh(g, w.M.felt);
    f.position.set(GAP * 2, 0, tall ? 220 : 90);
    f.receiveShadow = true;
    scene.add(f);
    w.M.stuff = stuff();
    scene.add(mesh(rail(-110, GAP * 4 + 110, -30), w.M.stuff));
    w.chips = new Chips(w, scene);
    const L = w.chips.L,
      r = rng(5),
      S = [];
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU,
        e = 1 + r() * 0.35;
      S.push([Math.cos(a) * L.w * 0.56 * e, 0.4 + r() * 5, Math.sin(a) * (L.h * 0.5 + 4) * e]);
    }
    w.chips.strays(
      S.filter(
        (p) =>
          !w.chips.stacks.some((s) => Math.hypot(s.x - p[0], s.z - p[2]) < 2.2) &&
          !(p[2] > L.h * 0.5 + 1.6 && Math.abs(p[0]) < L.w * 0.47),
      ),
    );
    if (tall)
      for (const [x, z, n] of [
        [-0.4, 41, 8],
        [-0.33, 45, 5],
        [-0.44, 47, 12],
        [-0.37, 50.6, 9],
        [0.43, 43, 6],
        [0.36, 48.5, 14],
        [0.45, 52, 10],
      ])
        w.chips.pile(x * L.w, L.h * 0.5 + z, n);
    w.play = new Play(w, say);
    w.chips.write(true);
    if (!w.still && !pinned) {
      w.back = w.play.recall();
      if (!w.back) w.play.pour();
    }
    yield 'open';
    {
      const p = w.part({ from: 0.15, to: 1.9 });
      w.studio = new Studio(w, p.group, GAP, AT.studio, w.chips.T, say);
      w.studio.P0 = AT.studio.pay;
      for (const [x, z, n] of AT.studio.piles) w.chips.pile(GAP + x, z, n);
      p.update = (dt, u) => w.studio.update(dt, u);
      w.every((dt) => w.studio.lamp(dt));
    }
    yield 1;
    {
      const p = w.part({ from: 1.1, to: 2.9 }),
        D = new Deck(w, Math.max(1, N), p.group);
      w.deal = new Deal(w, p.group, D, 0, X(2), AT.work, say);
      p.update = (dt, u) => w.deal.update(dt, u);
    }
    yield 2;
    {
      const n = $$('[data-post]').length,
        k = AT.pack.n,
        p = w.part({ from: 2.1, to: 3.9 }),
        D = new Deck(w, n + k, p.group);
      w.hand = new Hand(w, p.group, D, k, X(3), AT.writing, n);
      w.pack = new Pack(w, p.group, D, 0, X(3), AT.pack);
      p.update = (dt, u) => {
        w.hand.update(dt, u);
        w.pack.update(dt, u);
      };
    }
    yield 3;
    {
      const L = AT.end.house[4],
        n = L * (L + 1) + (L * (L - 1)) / 2,
        p = w.part({ from: 3.1 }),
        D = new Deck(w, n, p.group);
      w.end = new End(w, p.group, D, 0, X(4), AT.end, w.chips.T, say);
      p.update = (dt, u) => w.end.update(dt, u);
    }
    yield 99;
  },
  opened(w) {
    PAGE.bio.z = w.chips.L.h * 0.5 + (tall ? 3.2 : low ? 2.4 : 3.4);
    if (!tall) {
      const k = Math.max(1, w.chips.L.w / 62);
      PAGE.bio.x *= k;
      PAGE.bio.w *= k;
      PAGE.bio.px /= k;
    } else {
      const k = w.chips.L.w / 15;
      PAGE.bio.x *= k;
      PAGE.bio.w *= k;
      PAGE.bio.h *= k;
      PAGE.bio.px /= k;
    }
    w.prints = Object.entries(PAGE).map(([k, s]) => {
      const i = w.stop(s.at || k);
      return new Print($(`[data-print=${k}]`), { from: i - 0.4, to: i + 0.5, ...s });
    });
    const g = AT.writing,
      a = w.stop('writing'),
      pad = 0.32;
    posts.forEach((e, i) =>
      w.prints.push(
        new Print(
          e,
          g.column
            ? {
                x: CW / 2 - 0.16,
                z: -CH / 2 + 0.3,
                w: 3.3,
                h: g.step / g.size - 0.16,
                turn: PI / 2,
                m: () => w.hand?.m[i],
                px: 26 * g.size,
                tall: 1.13,
                y: 0.03,
                from: a - 0.3,
                to: a + 0.5,
              }
            : {
                x: -CW / 2 + pad,
                z: -CH / 2 + pad,
                w: 2.24,
                h: 2.45,
                m: () => w.hand?.m[i],
                px: (low ? 23 : 42) * g.size,
                tall: 1.3,
                y: 0.03,
                from: a - 0.3,
                to: a + 0.5,
              },
        ),
      ),
    );
    const [pw, pd] = AT.end.plaque;
    ways.forEach((e, i) =>
      w.prints.push(
        new Print(e, {
          x: -pw / 2 + 0.3,
          z: -pd / 2 + 0.3,
          w: pw - 0.6,
          h: pd - 0.6,
          m: () => w.end?.plaques[i]?.o.matrixWorld,
          px: tall ? 26 : low ? 26 : 46,
          tall: tall ? 1.2 : 1.4,
          y: 0.3,
          from: w.stop('end') - 0.35,
          to: 9,
        }),
      ),
    );
  },
  camera(w, P, A, u, dt, pose) {
    w.lens = pose[6]; // the lamp swings, and the picture may come from the ceiling
    const l = w.play.lamp,
      d = w.dir;
    d.set(d.x + l.x * -0.2, d.y, d.z + l.z * -0.2).normalize();
    {
      const k = tall ? smooth(0.6, 0.3, u) : 0,
        q = U.uPool.value;
      q.y = mix(21, 62, k);
      q.z = 1 + l.z * 3 + mix(u > 0.5 ? -1 : 0, 20, k);
    }
    plan.sway = 0.55 * (1 - over.k);
    w.roll = 0.035 * over.k;
    if (over.k > 0) {
      const e = over.k * over.k * (3 - 2 * over.k),
        t = Math.tan((pose[6] * PI) / 360),
        L = w.chips.L,
        name = u < 0.5,
        h = name
          ? Math.max((L.h + (tall ? 24 : 15)) / 2 / t, (L.w * 0.59) / t / (w.W / w.H))
          : P.distanceTo(A) * 1.02,
        z = name ? (tall ? 6 : 4) : A.z + 1;
      A.lerp(over.a.set(A.x, 0, z), e);
      P.lerp(over.p.set(A.x, h, z + h * 0.03), e);
    }
  },
  tap(w, ray, u) {
    act.tap(w, ray, u);
  },
  tick(w, dt, u) {
    const c = w.cam,
      r = w.W / w.H;
    if (tall) {
      c.fov = w.lens;
      c.setViewOffset(w.W, w.H, 0, 0, w.W, w.H);
    } else if (r < 1.54) {
      c.fov = (Math.atan(Math.tan((c.fov * PI) / 360) * mix(1, 1.54 / r, smooth(0.5, 0.9, u))) * 360) / PI;
      c.updateProjectionMatrix();
    }
    if (over.k > 0) w.look.lens.blur *= 1 - over.k * 0.8;
    w.play.update(dt, u);
    act.tick(w, dt, u);
    w.chips.T.step(dt);
    w.chips.write();
    if (w.prints) for (const p of w.prints) p.place(w.cam, w.W, w.H, u);
  },
};
await loaded;
const w = await start(plan);
const go = (e, f) => {
  const b = $(e);
  if (b)
    b.addEventListener('click', () => {
      f(b);
      if (w.still) w.run(6);
    });
};
go('[data-fuse]', () => w.studio?.light());
go('[data-take]', () => w.studio?.take());
go('[data-wait]', () => w.studio?.wait());
go('[data-throw]', () => w.end?.throw());
go('[data-over]', (b) => {
  over.to = over.to ? 0 : 1;
  b.setAttribute('aria-pressed', !!over.to);
  document.documentElement.classList.toggle('over', !!over.to);
});
addEventListener('pointerdown', (e) => {
  if (e.target.closest('a, button, input') || (!w.pack && !w.end)) return;
  const u = Math.round(w.u),
    r = w.ray(e.clientX, e.clientY),
    p = w.floor(r, 0.2);
  hold = u === 3 && w.pack?.over(p) ? 'ribbon' : u === 4 && w.end?.grab(r) ? 'dice' : null;
  if (hold === 'dice') w.end.drag(w.floor(r, 3));
});
addEventListener(
  'touchstart',
  (e) => {
    if (hold === 'dice' && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
addEventListener(
  'touchmove',
  (e) => {
    if (hold === 'dice' && e.cancelable) e.preventDefault();
  },
  { passive: false },
); // a die in your fingers doesn't scroll the page
const free = () => {
  if (hold === 'dice') w.end.drop();
  if (hold === 'ribbon') w.pack.to = Math.round(w.pack.to);
  hold = null;
  w.play.lift();
};
addEventListener('pointerup', free);
addEventListener('pointercancel', free);
addEventListener('pagehide', () => w.play.remember());
{
  const b = $('[data-sound]');
  let set = null;
  if (b) {
    b.hidden = !(window.AudioContext || window.webkitAudioContext);
    b.addEventListener('click', async () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      set ||= (await import('./clatter.js')).clatter(w);
      set(on);
    });
  }
}
// the table is laid for the shape of the window, so turning a phone round lays it again
{
  let t = 0;
  addEventListener('resize', () => {
    clearTimeout(t);
    if (innerWidth && innerHeight && shape() !== kind) t = setTimeout(() => location.reload(), 500);
  });
}
// reaching a link by keyboard moves you to where it is
addEventListener('focusin', (e) => {
  const s = e.target.closest?.('.stop'),
    i = s ? w.stop(s.dataset.stop) : -1;
  if (i < 0 || !e.target.matches(':focus-visible')) return;
  const p = posts.indexOf(e.target.closest('[data-post]'));
  if (p >= 0 && w.hand) w.hand.want = p;
  ways.forEach((o, k) => {
    if (w.end) w.end.plaques[k].want = o.contains(e.target);
  });
  if (Math.round(w.u) !== i || !e.target.closest('.on'))
    scrollTo({ top: w.scrollFor(i), behavior: 'instant' });
});
addEventListener('focusout', (e) => {
  if (w.end) w.end.plaques.forEach((p) => (p.want = false));
  if (e.target.closest?.('[data-post]') && w.hand) w.hand.want = -1;
});
ways.forEach((o, k) => {
  o.addEventListener('pointerenter', () => {
    if (w.end) w.end.plaques[k].want = true;
  });
  o.addEventListener('pointerleave', () => {
    if (w.end) w.end.plaques[k].want = false;
  });
});
posts.forEach((o, k) => {
  o.addEventListener('pointerenter', () => {
    if (w.hand) w.hand.want = k;
  });
});
$('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  scrollTo({ top: w.scrollFor(1), behavior: 'instant' });
  $('#studio').tabIndex = -1;
  $('#studio').focus({ preventScroll: true });
});
{
  const s = $('[data-shuffle]');
  s?.addEventListener('input', () => {
    const p = w.pack;
    if (!p) return;
    p.to = p.wave = 0;
    p.s = s.value / 1000;
    p.dirty = true;
    if (w.still) w.run(1);
  });
  s?.addEventListener('change', () => {
    if (+s.value > 960) {
      w.pack.s = 0;
      w.pack.mix2();
      w.pack.dirty = true;
      s.value = 0;
      say('Shuffled.');
    }
  });
}
