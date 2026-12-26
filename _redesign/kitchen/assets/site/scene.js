/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A kitchen seen from right above, from breakfast to the washing up. The page scrolls as usual; the lens goes with it.
import words, { after } from './words.js';
import {
  open,
  gl,
  soft,
  compiled,
  Program,
  Sheet,
  WHOLE,
  cover,
  square,
  clamp,
  mix,
  smooth,
} from './kitchen/gl.js';
import { SLOPE, QUAD_V, COPY, HOB } from './kitchen/stuff.js';
import { SHADE, LOOK, BOKEH, FINISH, DRIFT, CALM } from './kitchen/light.js';
import { Pan, SIDE } from './kitchen/pan.js';
import { JUG, PAT, KNOB } from './kitchen/props.js';
import { Soup, TABLE } from './kitchen/soup.js';
import { Pass, COUNTER } from './kitchen/pass.js';
import { Board, BOARD } from './kitchen/board.js';
import { Last, STONE } from './kitchen/sink.js';
import { Bits, KIND } from './kitchen/bits.js';
import { sounds } from './kitchen/sound.js';

const root = document.documentElement,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  ask = new URLSearchParams(location.search),
  still = ask.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches,
  pin = ask.has('u') ? +ask.get('u') || 0 : null;
const canvas = $('.world'),
  title = document.title;
open(canvas);
const frame = () => new Promise((go) => requestAnimationFrame(go));
if ('scrollRestoration' in history && pin !== null) history.scrollRestoration = 'manual';
const parts = $$('.part').map((el) => ({
    el,
    name: el.classList[1],
    y: 0,
    h: 0,
    a: new Sheet('col', 'col', 'deep'),
    g: new Sheet('four'),
    old: true,
    step: 0,
  })),
  part = Object.fromEntries(parts.map((p) => [p.name, p]));
let W = 0,
  H = 0,
  K = 30,
  dpr = 1,
  Q = 1,
  fine = 1,
  pad = 80,
  high = 60,
  phone = false,
  time = 0,
  shown = 0,
  quality = 1;
const live = pin === null && !still,
  defs = `#define STEPS ${live ? (soft ? 9 : 16) : 22}\n#define REFINE ${live ? (soft ? 3 : 4) : 5}\n#define TAPS ${live ? (soft ? 14 : 24) : 34}\n`;
const P = {
  slope: new Program(WHOLE, SLOPE),
  copy: new Program(QUAD_V, COPY),
  high: new Program(
    WHOLE,
    'in vec2 vU; out float o; uniform sampler2D uG; void main(){ vec4 g=texture(uG,vU); o=g.z/max(g.w,.001); }',
  ),
  shade: new Program(WHOLE, defs + SHADE),
  look: new Program(WHOLE, defs + LOOK),
  bokeh: new Program(WHOLE, defs + BOKEH),
  finish: new Program(WHOLE, FINISH),
  drift: new Program(WHOLE, DRIFT),
  calm: new Program(WHOLE, CALM),
  hob: new Program(WHOLE, HOB),
  jug: new Program(QUAD_V, JUG),
  pat: new Program(QUAD_V, PAT),
  knob: new Program(QUAD_V, KNOB),
  rub: new Program(
    WHOLE,
    `in vec2 vU; out float o; uniform sampler2D uS; uniform vec4 uAt; uniform float uAsp,uDt; void main(){ vec2 d=(vU-uAt.xy)*vec2(uAsp,1.); float s=texture(uS,vU).r-uDt*.03; o=clamp(max(s,uAt.w*(1.-smoothstep(uAt.z*.6,uAt.z,length(d)))),0.,1.); }`,
  ),
  soup: new Program(WHOLE, TABLE),
  pass: new Program(WHOLE, COUNTER),
  board: new Program(WHOLE, BOARD),
  sink: new Program(WHOLE, STONE),
};
const view = new Sheet('col', 'four', 'col'),
  tall = new Sheet('mip', 'one'),
  dark = new Sheet('col'),
  dusk = new Sheet('col'),
  raw = new Sheet('four'),
  soften = new Sheet('mip', 'four'),
  steam = [new Sheet('one'), new Sheet('one')],
  mist = [new Sheet('one').size(160, 100).begin([0, 0, 0, 0]), new Sheet('one').size(160, 100)],
  sound = sounds(),
  loose = new Bits(90);
let haze = 0,
  wind = 0,
  night = 0;
const slips = $$('.slip'),
  pan = new Pan(soft && pin === null ? 320 : 512),
  soup = new Soup(),
  pass = new Pass(words),
  board = new Board(),
  last = new Last();
board.back = view;
board.copy = P.copy;
{
  const { soup: a, pass: b, board: c, sink: d, ...first } = P;
  await compiled(
    frame,
    scrollY > 200 || !live ? undefined : [...Object.values(first), ...Object.values(pan.p), loose.p],
  );
}

const spot = (p, s) => {
  const r = $(s, p.el).getBoundingClientRect(),
    o = p.el.getBoundingClientRect();
  return [(r.left + r.width / 2) / K, (r.top - o.top + r.height / 2) / K];
};
const fit = () => {
  Q = fine * quality;
  canvas.width = Math.round(W * Q);
  canvas.height = Math.round(H * Q);
};
function measure() {
  W = canvas.clientWidth || innerWidth;
  H = canvas.clientHeight || innerHeight;
  dpr = Math.min(devicePixelRatio || 1, 2);
  phone = W / H < 0.95;
  const tallest = part.hob.el.offsetHeight;
  K = (phone ? Math.min(W * 0.56, tallest * 0.4) : Math.min(tallest * 0.525, W * 0.36)) / 14.6;
  if (phone && W >= 640) K = Math.min(K, 25, W * 0.0305);
  high = (1.75 * Math.hypot(W, H)) / K / 1.25;
  pad = Math.round(Math.max(W, H) * 0.06);
  fine = Math.min(dpr, phone ? 2 : 1.5, Math.max(0.8, Math.sqrt(3e6 / (W * H)))) * (soft && live ? 0.5 : 1);
  fit();
  for (const p of parts) {
    const r = p.el.getBoundingClientRect();
    p.keep = $$('.copy', p.el).map((c) => {
      const b = c.getBoundingClientRect();
      return [(b.left - 14) / K, (b.top - r.top - 14) / K, (b.right + 14) / K, (b.bottom - r.top + 14) / K];
    });
    p.y = r.top + scrollY;
    p.h = r.height;
    p.old = true;
    p.step = 0;
  }
  lampAt[0] = W * (phone ? 0.5 : 0.6);
  lampAt[1] = part.pass.y + part.pass.h * (phone ? 0.62 : 0.46);
  lampAt[2] = part.sink.y + part.sink.h * (phone ? 0.5 : 0.4);
  part.hob.pan = spot(part.hob, '.pan');
  part.hob.bowl = [...spot(part.hob, '.berries'), 3.9, 0];
  part.hob.knob = spot(part.hob, '.knob');
  {
    const p = part.sink,
      b = p.keep[0],
      w = W / K,
      h = p.h / K;
    last.place(
      [0, 0, w, h],
      [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[2] - b[0]) / 2, (b[3] - b[1]) / 2],
      [...spot(p, '.dinner'), phone ? 8 : 8.6],
      spot(p, '.rag'),
    );
    last.crumbs({ popcorn: soup.bangs ? 16 : 0, burnt: pan.burnt ? 18 : 0, cuts: board.cuts });
  }
  {
    const p = part.board,
      r = p.el.getBoundingClientRect(),
      w = W / K,
      h = p.h / K;
    p.board = [w / 2, h / 2, w / 2 - (phone ? 0.35 : 1.1), h / 2 - (phone ? 0.6 : 0.55)];
    board.wide = w;
    board.place(
      $$('.veg', p.el).map((e) => {
        const b = e.getBoundingClientRect();
        return [b.left / K, b.right / K, (b.top - r.top + b.height / 2) / K, b.height / K];
      }),
    );
  }
  {
    const p = part.pass,
      r = p.el.getBoundingClientRect(),
      c = $('.copy', p.el).getBoundingClientRect(),
      a = phone ? 12 : 26;
    p.slate = [
      (c.left + c.width / 2) / K,
      (c.top - r.top + c.height / 2) / K,
      (c.width / 2 + a) / K,
      (c.height / 2 + a) / K,
    ];
    p.dish = [...spot(p, '.salt'), 2.5, 0];
    pass.plate = [...spot(p, '.plate'), phone ? 7 : 7.2];
    if (!phone) {
      const low = Math.max(...$$('.tickets li', p.el).map((e) => e.getBoundingClientRect().bottom)) + 26,
        R = clamp((r.bottom - 18 - low) / 2 / K, 4.4, 7.2);
      pass.plate[2] = R;
      pass.plate[1] = Math.max(pass.plate[1], (low - r.top) / K + R);
    } // the plate keeps clear of every slip
    pass.bell = spot(p, '.bell');
    const t = $('.tickets', p.el).getBoundingClientRect();
    p.rail = (t.top - r.top) / K - 1.0;
    pass.slips = $$('.tickets li', p.el).map((e) => {
      const b = e.getBoundingClientRect();
      return [b.left / K, (b.top - r.top) / K, b.width / K, b.height / K];
    });
  }
  {
    const p = part.soup,
      b = spot(p, '.bowl');
    soup.at = b;
    soup.egg = [...spot(p, '.egg'), 5.9];
    soup.pot = [...spot(p, '.pot'), 5];
    soup.timer = [...spot(p, '.timer'), -0.22];
    soup.keep = p.keep;
    soup.deep = p.h / K;
    p.cloth = phone
      ? [W / K / 2 - 1.2, p.keep[0][3] / 2 - 2, W / K / 2, p.keep[0][3] / 2 + 3]
      : [(W / K) * 0.15, (p.h / K) * 0.5, (W / K) * 0.212, (p.h / K) * 0.5 - 0.9];
    const n = p.keep[1];
    p.rag = phone
      ? [W / K / 2 + 0.3, (n[1] + n[3]) / 2 + 0.2, W / K / 2 - 0.8, (n[3] - n[1]) / 2 + 0.7]
      : [0, 0, 0, 0];
  }
}
const bakes = {
  hob: (p) => [
    P.hob,
    { uPan: [...p.pan, phone ? 0.95 : 0.8, 0], uKnob: [0, 0, 0, 0], uEdge: p.h / K - 1.6, uBowl: p.bowl },
  ],
  soup: () => [
    P.soup,
    {
      uBowlAt: [...soup.at, 9.4, 0],
      uEgg: [...soup.egg, 2.5],
      uPot: [...soup.pot, 0.5],
      uCloth: part.soup.cloth,
      uRag: part.soup.rag,
      uTurn: 0.045,
    },
  ],
  pass: (p) => [P.pass, { uSlate: p.slate, uDish: p.dish, uRail: p.rail }],
  board: (p) => [P.board, { uBoard: p.board }],
  sink: () => [P.sink, { uPlate: [...last.plate, 0], uTall: 0 }],
};
const STRIPS = 14;
// painted in strips, so that getting the next part ready never holds up the picture
function bake(p, all = true) {
  const [prog, u] = (bakes[p.name] || bakes.hob)(p.pan ? p : { ...p, pan: [90, 90] }),
    m = pad,
    w = W + 2 * m,
    over = p.name === 'hob' ? 8 * K : 0;
  if (!p.step) {
    p.box = [-m / K, 0, w / K, (p.h + over) / K];
    p.a.free();
    p.a.size(w * fine, (p.h + over) * fine);
    p.g.size(p.a.w, p.a.h);
  }
  gl.enable(gl.SCISSOR_TEST);
  do {
    const y = Math.floor((p.a.h * p.step) / STRIPS);
    p.a.begin();
    gl.scissor(0, y, p.a.w, Math.floor((p.a.h * (p.step + 1)) / STRIPS) - y);
    prog.use({ uBox: p.box, uSize: [W / K, p.h / K] }, u);
    cover();
  } while (++p.step < STRIPS && all);
  gl.disable(gl.SCISSOR_TEST);
  if (p.step >= STRIPS) {
    p.g.begin();
    P.slope.use({ uH: p.a.t[2], uE: (0.5 * p.a.w) / p.box[2] });
    cover();
    gl.deleteTexture(p.a.t[2]);
    p.old = false;
    p.step = 0;
  }
}
const ahead = () => {
  gl.disable(gl.BLEND);
  for (const p of parts) {
    const d = Math.max(p.y - shown - H, shown - p.y - p.h);
    if (d > H * 1.6 && !p.old) {
      p.a.free();
      p.g.free();
      p.old = true;
    }
  }
  const p = parts.find((p) => p.old && Math.max(p.y - shown - H, shown - p.y - p.h) < H * 0.9);
  if (p) bake(p, false);
};
// the hours: breakfast, noon, the evening rush, late sun, night
const HOURS = {
  hob: {
    sun: [-0.62, -0.42, 0.5],
    sunC: [2.5, 1.95, 1.35],
    keyC: [0.95, 1.0, 1.06],
    sky: [0.15, 0.15, 0.15],
    warm: [0.075, 0.058, 0.045],
    focus: 0.3,
    lens: 0.115,
    gobo: 1,
    fog: 0.55,
    exp: 1,
  },
  soup: {
    sun: [-0.6, -0.5, 0.74],
    sunC: [1.75, 1.6, 1.38],
    keyC: [0.8, 0.85, 0.9],
    sky: [0.23, 0.24, 0.25],
    warm: [0.11, 0.095, 0.08],
    focus: 2.7,
    lens: 0.075,
    gobo: 0,
    fog: 0.32,
    exp: 0.86,
  },
};
HOURS.pass = {
  ...HOURS.soup,
  sunC: [0, 0, 0],
  keyC: [0.2, 0.27, 0.4],
  sky: [0.07, 0.075, 0.09],
  warm: [0.075, 0.05, 0.03],
  focus: 0.8,
  lens: 0.09,
  fog: 0.6,
  exp: 1.02,
  lampC: [1.95, 1.2, 0.62],
};
HOURS.board = {
  ...HOURS.soup,
  sun: [-0.74, -0.34, 0.4],
  sunC: [2.5, 1.62, 0.82],
  keyC: [0.62, 0.62, 0.66],
  sky: [0.15, 0.155, 0.17],
  warm: [0.11, 0.08, 0.05],
  focus: 1.8,
  lens: 0.05,
  fog: 0.42,
  exp: 0.93,
};
HOURS.sink = {
  ...HOURS.soup,
  sunC: [0, 0, 0],
  keyC: [0.24, 0.34, 0.56],
  sky: [0.045, 0.055, 0.08],
  warm: [0.05, 0.035, 0.025],
  focus: 2.6,
  lens: 0.062,
  fog: 0.6,
  exp: 1.05,
  lampC: [1.7, 1.08, 0.58],
  mist: 1,
  steam: [0.36, 0.36, 0.4],
};
for (const h in HOURS) {
  HOURS[h].lampC ||= [0, 0, 0];
  HOURS[h].mist ||= 0;
  HOURS[h].steam ||= [0.8, 0.85, 0.9];
}
HOURS.pass.steam = [0.75, 0.6, 0.42];
const blend = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i], k)) : mix(a, b, k));
let hour = HOURS.hob;
const LATE = [0, 0, 0.15, -0.15, 0.22]; // dark words need the light to stay a little longer
const clock = () => {
  const mid = shown + H / 2;
  let i = 0;
  while (i < parts.length - 1 && mid > parts[i].y + parts[i].h - H * 0.52) i++;
  const x = i ? (mid - parts[i].y) / H : 1,
    k = smooth(-0.3 + LATE[i], 0.3 + LATE[i], x),
    a = HOURS[parts[Math.max(0, i - 1)].name],
    b = HOURS[parts[i].name],
    o = {};
  for (const s in a) o[s] = blend(a[s], b[s], k);
  if (night) {
    const n = smooth(0, 1, night),
      d = smooth(6, 11, night),
      out = part.sink.on ? 1 : 0;
    o.lampC = o.lampC.map((x) => x * (1 - n * out));
    o.sunC = o.sunC.map((x, i) => mix(x, HOURS.hob.sunC[i] * 1.3, d * out));
    o.keyC = o.keyC.map((x, i) => mix(x, HOURS.hob.keyC[i] * 0.8, d * out));
    o.sky = o.sky.map((x, i) => mix(x, HOURS.hob.sky[i], d * out));
    o.warm = o.warm.map((x, i) => mix(x, HOURS.hob.warm[i], d * out));
    o.gobo = d * out;
  }
  return (hour = o);
};
const light = () => {
    const h = clock();
    return {
      uSunD: norm(...h.sun),
      uSunC: h.sunC,
      uKeyD: norm(-0.7, -0.55, 0.62),
      uKeyC: h.keyC,
      uSky: h.sky,
      uWarm: h.warm,
      uLamp:
        h.lampC[0] > 0.02
          ? [
              lampAt[0] / K,
              (mix(lampAt[1], lampAt[2], smooth(part.board.y - H / 2, part.board.y + H / 2, shown)) - shown) /
                K,
              30,
            ]
          : [0, 0, 0],
      uLampC: h.lampC,
    };
  },
  lampAt = [0, 0, 0];
const norm = (...v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
let dead = false; // if the browser takes the picture away, the page goes back to paper, and starts over once it can
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  dead = true;
  root.classList.remove('js', 'lit');
});
canvas.addEventListener('webglcontextrestored', () => {
  const k = 'kitchen-again',
    t = Date.now();
  try {
    if (t - (sessionStorage.getItem(k) || 0) < 60000) return;
    sessionStorage.setItem(k, t);
  } catch {
    return;
  }
  location.reload();
});
function draw() {
  if (dead) return;
  gl.disable(gl.BLEND);
  const top = shown - pad,
    tall_ = H + 2 * pad,
    vw = (W + 2 * pad) / K,
    vh = tall_ / K;
  const seen = parts.filter((p) => p.y < top + tall_ && p.y + p.h > top);
  for (const p of seen) if (p.old) bake(p);
  view.size((W + 2 * pad) * Q, tall_ * Q).begin([0, 0, 0, 1], [0, 0, 0, 1], [0.5, 0, 0, 1]);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (const p of seen.toReversed())
    (P.copy.use({
      uRect: p.box,
      uView: [-pad / K, (top - p.y) / K, vw, vh],
      uC: p.a.t[0],
      uM: p.a.t[1],
      uG: p.g.t[0],
    }),
      square());
  const hob = part.hob,
    on = seen.includes(hob);
  if (on) {
    const V = [-pad / K, (top - hob.y) / K, vw, vh],
      [x, y] = hob.pan;
    pan.draw(hob.pan, V, time, Math.max(0.035, 0.8 / (K * Q)));
    for (const b of pan.pats)
      (P.pat.use({
        uRect: [x + b.x - 1.5, y + b.y - 1.5, 3, 3],
        uView: V,
        uAt: [x + b.x, y + b.y, b.m, b.a],
        uUp: b.h,
        uT: time,
      }),
        square());
    loose.draw(V, [x, y]);
    {
      const [kx, ky] = hob.knob;
      P.knob.use({
        uRect: [kx - 2.4, ky - 2.4, 4.8, 4.8],
        uView: V,
        uAt: [kx, ky, 0, -pan.flame * 2.6],
        uT: 0,
      });
      square();
    }
    if (pan.jug) {
      const j = pan.jug,
        k = smooth(0, 1, j.k),
        o = 1 - k;
      P.jug.use({
        uRect: [x + j.x - 2 + o * 16, y + j.y - 11 - o * 12, 18, 14],
        uView: V,
        uAt: [x + j.x + o * 16, y + j.y - o * 12, 8.2 + 2 * o, j.flow],
        uT: time,
      });
      square();
    }
  }
  if (seen.includes(part.soup)) soup.draw([-pad / K, (top - part.soup.y) / K, vw, vh], time);
  if (seen.includes(part.pass)) pass.draw([-pad / K, (top - part.pass.y) / K, vw, vh], time);
  if (seen.includes(part.board)) board.draw(part.board, [-pad / K, (top - part.board.y) / K, vw, vh]);
  if (seen.includes(part.sink)) last.draw(part.sink, [-pad / K, (top - part.sink.y) / K, vw, vh], time);
  gl.disable(gl.BLEND);
  tall.size(view.w / 2, view.h / 2).begin();
  P.high.use({ uG: view.t[1] });
  cover();
  tall.mips();
  const L = light(),
    Top =
      seen.includes(part.soup) && ((soup.blown && soup.blown < 3) || soup.lid.v)
        ? 11
        : seen.includes(part.board)
          ? board.knife.on
            ? 10.5
            : 6.2
          : on && pan.jug
            ? 11.6
            : on && pan.fly
              ? 8.2
              : 5.6,
    Low = -5.3;
  dark.size(view.w * 0.5, view.h * 0.5).begin();
  P.shade.use({ uH: tall.t[0], uCm: [1 / vw, 1 / vh], uJ: 0, uTop: Top }, L, {
    uLamp: [L.uLamp[0] + pad / K, L.uLamp[1] + pad / K, L.uLamp[2]],
  });
  cover();
  dusk.size(dark.w, dark.h).begin();
  P.calm.use({ uS: dark.t[0] });
  cover();
  raw.size(W * Q, H * Q).begin();
  P.look.use(
    {
      uC: view.t[0],
      uG: view.t[1],
      uM: view.t[2],
      uS: dusk.t[0],
      uSee: [W, H],
      uPad: [pad, pad],
      uK: K,
      uHc: high,
      uTop: Top,
      uLow: Low,
      uT: time,
      uLens: hour.lens,
      uFocus: hour.focus,
      uFire: on ? pan.flame * (phone ? 0.76 : 1) : 0,
      uHot: 0,
      uPan: [hob.pan[0], hob.pan[1] + (hob.y - shown) / K, 0, 0],
      uGobo:
        night && part.sink.on
          ? [last.plate[0] - 3, last.plate[1] - 2 + (part.sink.y - shown) / K, 0.5, hour.gobo]
          : [hob.pan[0] - 4, hob.pan[1] - 3 + (hob.y - shown) / K, 0.5, hour.gobo],
    },
    L,
  );
  cover();
  soften.size(raw.w / 2, raw.h / 2).begin();
  const R = Math.min(18, Math.max(W, H) * 0.0105);
  P.bokeh.use({ uC: raw.t[0], uPx: [1 / W, 1 / H], uR: R });
  cover();
  soften.mips();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  P.finish.use({
    uC: raw.t[0],
    uB: soften.t[0],
    uSteam: steam[0].t[0],
    uRes: [W, H],
    uExp: hour.exp,
    uT: time,
    uFog: hour.fog,
    uSteamC: hour.steam,
    uMist: mist[0].t[0],
    uMisty: hour.mist || 0,
    uHaze: haze,
  });
  cover();
}

// time passes
const near = (p) => {
  const top = shown,
    y = p.y;
  return clamp((Math.min(top + H, y + p.h) - Math.max(top, y)) / Math.min(H, p.h));
};
let was = 0,
  poll = 0;
const paper = () =>
  slips.forEach((s, i) => {
    const t = pass.out[i] < 1 && live ? `translateY(${(pass.out[i] - 1) * 100}%)` : '';
    if (s.was !== t) s.style.transform = s.was = t;
  });
function run(dt) {
  if (dead) return;
  time += dt;
  const { hob, soup: so, pass: pa, board: bo, sink: si } = part;
  for (const p of parts) p.on = near(p) > 0.02;
  if (si.on && !si.was)
    last.crumbs({ popcorn: soup.bangs ? 16 : 0, burnt: pan.burnt ? 18 : 0, cuts: board.cuts });
  si.was = si.on;
  if (hob.on || !pan.ready) pan.run(dt);
  if (so.on) soup.run(dt, stir);
  pass.run(dt, near(pa) > 0.3);
  if (bo.on) board.run(dt, near(bo) > 0.45);
  else board.knife.on = false;
  if (si.on) last.run(dt, near(si) > 0.3);
  if (hob.on)
    loose.run(
      dt,
      (x, y, b) => {
        const r = Math.hypot(x, y);
        return r < 12
          ? b.kind === KIND.berry
            ? 0.1
            : 0.12
          : r < 14.6
            ? 4.7 * clamp((r - 11.7) / 2.2) ** 2.3
            : -4.9;
      },
      (b, s) => {
        if (s > 30) sound.drop(0.6);
        const r = Math.hypot(b.x, b.y);
        if (r > 11.6 && r < 14.5) {
          b.v[0] -= (b.x / r) * 14;
          b.v[1] -= (b.y / r) * 14;
        }
      },
    );
  paper();
  if (pass.seen && !pass.told) {
    pass.told = true;
    sound.print();
  }
  // what is burning fills the room, until somebody opens the window
  poll -= dt;
  if (poll < 0 && hob.on) {
    poll = 0.6;
    pan.look();
    if (pan.dose > 2.4) pan.burnt = true;
    report();
  }
  if (!hob.on) pan.smoke *= 1 - dt;
  haze = clamp(haze + dt * (Math.min(0.12, pan.smoke * 0.34) - haze * 0.03 - wind * 0.5));
  if (haze > 0.72 && !wind) {
    wind = 0.001;
    tell('Somebody opens the window.');
  }
  if (wind) {
    wind += dt * 0.5;
    if (wind > 2.4) wind = 0;
  }
  if (night) {
    night += dt;
    if (!si.on) night = 0;
  }
  if (last.clean > 0.955 && !night && si.on && !still) {
    night = 0.001;
    sound.off();
    tell('All clean. Lights off.');
  }
  sound.room(
    {
      wet: Math.min(0.3, pan.wet) + (pan.jug?.on ? 0.03 : 0),
      fire: pan.flame,
      near: near(hob),
      soup: near(so),
    },
    dt,
  );
  if (sound.on && so.on && soup.left > 0 && !soup.blown && Math.floor(time) !== Math.floor(time - dt))
    sound.tick();
  breathe(dt);
}
function breathe(dt) {
  const w = Math.min(256, W / 5),
    h = (w * H) / W,
    h0 = part.hob,
    [x, y] = h0.pan,
    s = SIDE * K;
  if (steam[0].w !== Math.round(w)) steam.forEach((t) => t.size(w, h).begin([0, 0, 0, 0]));
  gl.disable(gl.BLEND);
  steam[1].begin();
  const list = new Float32Array(32),
    add = (i, p, px, py, r, k) => {
      if (p.on) list.set([(px * K) / W, (py * K + p.y - shown) / H, (r * K) / H, k], i * 4);
    };
  add(0, part.soup, soup.at[0] - 1.5, soup.at[1] + 1, 5, 0.3);
  add(1, part.soup, soup.at[0] + 2.4, soup.at[1] - 2, 4, 0.22);
  if (soup.blown && soup.blown < 2) add(2, part.soup, soup.pot[0], soup.pot[1], 4, 2.2);
  if (soup.lit)
    add(3, part.soup, soup.egg[0] + 1.6 * (1 - soup.fuse), soup.egg[1] - 1.6 * (1 - soup.fuse), 0.7, 1.6);
  add(4, part.pass, pass.plate[0], pass.plate[1] - 1, 4.4, 0.42 + (pass.slide ? 0.6 : 0));
  add(5, part.sink, last.plate[0], last.plate[1] - 0.5, 4.2, last.bites.length < 7 ? 0.34 : 0);
  P.drift.use({
    uS: steam[0].t[0],
    uN: pan.near.t[0],
    uAt: [(x * K) / W, (y * K + h0.y - shown) / H, s / W, s / H],
    uPuffs: list,
    uDt: dt,
    uT: time,
    uAsp: W / H,
    uShift: [0, (shown - was) / H],
    uMore: h0.on ? [1.25, 2.4] : [0, 0],
    uWind: [wind > 0 ? 0.28 : 0, h0.on ? -0.075 * Math.max(0, pan.flame - 0.5) : 0],
  });
  cover();
  steam.reverse();
  was = shown;
  if (part.sink.on) {
    mist[1].begin();
    P.rub.use({
      uS: mist[0].t[0],
      uAt: [mouse.x / W, mouse.y / H, 0.12, mouse.rub ? 1 : 0],
      uAsp: W / H,
      uDt: dt,
    });
    cover();
    mist.reverse();
    mouse.rub = false;
  }
}

// hands
const mouse = { x: 0, y: 0, down: false, rub: false, touch: false },
  stir = { on: false, x: 0, y: 0, vx: 0, vy: 0 };
let hold = 0;
const place = (p, x, y, h = 0) => {
  const k = h / high;
  return [(x + (W / 2 - x) * k) / K, (y + (H / 2 - y) * k + shown - p.y) / K];
};
const under = (y) => parts.find((p) => y + shown >= p.y && y + shown < p.y + p.h) || parts[0];
const tell = (s) => {
  const e = $('#say');
  if (e.textContent !== s) e.textContent = s;
};
let state = '';
const report = () => {
  const d = pan.dose,
    s =
      pan.at < pan.path.length
        ? ''
        : d > 3.6
          ? 'The pancakes are burnt.'
          : d > 1.5
            ? 'The pancakes are getting dark.'
            : d > 0.45
              ? 'The pancakes are golden.'
              : '';
  if (s && s !== state) {
    state = s;
    tell(s);
  }
  if (d > 0.2) last.done = clamp(d * 1.5, 0.8, 6);
};
const HEATS = [
  ['off', 0],
  ['low', 0.3],
  ['high', 1],
];
const flame = (i) => {
  pan.fire = HEATS[i][1];
  pan.auto = pan.auto && i > 0;
  $('[data-do=flame]').textContent = 'Flame: ' + HEATS[i][0];
  $('[data-do=flame]').dataset.i = i;
  sound[i ? 'gas' : 'tap']();
};
const seed = (kind, n, r, at, spread = 2.2, h = 8) => {
  for (let i = 0; i < n; i++)
    loose.add(
      kind,
      at[0] + (Math.random() - 0.5) * spread,
      at[1] + (Math.random() - 0.5) * spread,
      h + Math.random() * 2,
      r * (0.75 + 0.5 * Math.random()),
      [(Math.random() - 0.5) * 26, (Math.random() - 0.5) * 26, -20 - 30 * Math.random()],
    );
};
const ROUNDS = [
  [-5.2, -4.4],
  [5.3, -4.0],
  [0.2, 5.4],
];
let round = 0;
const DO = {
  flame: (b) => flame(((+b.dataset.i || 1) + 1) % 3),
  flip: () => {
    pan.auto = false;
    pan.ready = true;
    if (!pan.flip()) tell('There is nothing to flip yet.');
  },
  butter: () => {
    pan.butter((Math.random() - 0.5) * 13, (Math.random() - 0.5) * 11);
    sound.plop();
  },
  again: () => {
    pan.toss(() => {
      pan.clean();
      loose.list = [];
      pan.ready = false;
      haze *= 0.4;
      flame(1);
      pan.fire = 0.55;
      round = 0;
    });
    sound.whoosh();
  },
  pour: () => {
    const go = () => {
      pan.round(...ROUNDS[round++ % 3]);
      sound.pour();
    };
    pan.ready = true;
    if (!pan.fire) flame(1);
    if (pan.fly || pan.ladle) return;
    if (!pan.mine || (round && round % 3 === 0)) {
      pan.toss(go);
      sound.whoosh();
    } else go();
  },
  sound: (b) => {
    const on = sound.toggle();
    b.setAttribute('aria-pressed', on);
  },
  bomb: () => {
    if (still) {
      soup.word === after.length ? (soup.reset(), few(soup, 60)) : caterer();
      return;
    }
    if (!soup.light()) tell('It has gone off. Give it a moment.');
  },
  bell: () => {
    pass.ring();
    sound.bell();
  },
  bite: () => {
    if (last.bite() === 'more') {
      tell('Here are some more.');
      sound.plop();
    } else sound.bite();
  },
  wipe: () => {
    last.auto();
  },
  morning: () => {
    scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
    DO.again();
  },
};
addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-do]');
  if (b) {
    DO[b.dataset.do]?.(b);
    if (still)
      nudge({ bomb: 1, bite: 2, pour: 130, again: 440, flame: 100, wipe: 300, bell: 60 }[b.dataset.do] || 40);
  }
});
const inPan = (x, y) => {
  const [a, b] = place(part.hob, x, y),
    dx = a - part.hob.pan[0],
    dy = b - part.hob.pan[1];
  return Math.hypot(dx, dy) < 12.4 ? [dx, dy] : null;
};
const busy = (e) => e.target.closest?.('a, button, input');
addEventListener('pointerdown', (e) => {
  mouse.touch = e.pointerType === 'touch';
  if (busy(e) || e.button) return;
  mouse.down = true;
  move(e);
  const p = under(e.clientY),
    { clientX: x, clientY: y } = e;
  if (p === part.hob) {
    const q = inPan(x, y);
    if (q) {
      hold = 1;
      const go = () => {
        if (hold && pan.at >= pan.path.length) pan.hand = { x: q[0], y: q[1], px: q[0], py: q[1] };
      };
      mouse.touch ? setTimeout(go, 160) : go();
    } else {
      const [a, b] = place(p, x, y, -4);
      if (Math.hypot(a - p.knob[0], b - p.knob[1]) < 2.6) DO.flame($('[data-do=flame]'));
      else if (Math.hypot(a - p.bowl[0], b - p.bowl[1]) < 4.4) {
        seed(KIND.berry, 4, 0.78, [(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8], 3);
        sound.shake();
      }
    }
  }
  if (p === part.soup) {
    const [a, b] = place(p, x, y, 2),
      d = (q, r) => Math.hypot(a - q[0], b - q[1]) < r;
    if (d(soup.timer, 3.4)) {
      soup.left = Math.max(0.001, soup.left - 0.25);
      sound.tick();
    } else if (d(soup.egg, 5.4) || d(soup.pot, 5)) DO.bomb();
  }
  if (p === part.pass) {
    const [a, b] = place(p, x, y, 1.5),
      d = (q, r) => Math.hypot(a - q[0], b - q[1]) < r;
    if (d(pass.bell, 4)) DO.bell();
    else if (d(p.dish, 2.8)) {
      pass.salt();
      sound.shake();
    } else if (d(pass.plate, 7)) {
      pass.salt();
      sound.shake();
    }
  }
  if (p === part.board) {
    const [a, b] = place(p, x, y, 2),
      v = board.at(a, b);
    if (v) {
      board.idle = -3;
      board.done = 15;
      board.chop(v, a);
    }
  }
  if (p === part.sink) {
    const [a, b] = place(p, x, y, 2);
    if (last.bites.length < 7 && Math.hypot(a - last.plate[0], b - last.plate[1]) < 5.6)
      DO.bite && (last.bite(a, b), sound.bite());
    else last.wipe(...place(p, x, y));
  }
  if (still) nudge(4);
});
function move(e) {
  const x = e.clientX,
    y = e.clientY,
    p = under(y),
    t = performance.now(),
    dt = Math.max(0.008, (t - (mouse.t || 0)) / 1000);
  mouse.x = x;
  mouse.y = y;
  mouse.t = t;
  mouse.rub = true;
  const q = place(p, x, y, 3);
  stir.on = p === part.soup && Math.hypot(q[0] - soup.at[0], q[1] - soup.at[1]) < 8.6 && !busy(e);
  if (stir.on) {
    const a = q[0] - soup.at[0],
      b = q[1] - soup.at[1];
    if (dt < 0.2) {
      stir.vx = clamp((a - stir.x) / dt, -40, 40);
      stir.vy = clamp((b - stir.y) / dt, -40, 40);
    }
    stir.x = a;
    stir.y = b;
    stir.t = time;
  }
  if (pan.hand) {
    const h = inPan(x, y);
    if (h) {
      pan.hand.x = h[0];
      pan.hand.y = h[1];
    }
  }
  if (p === part.pass && !busy(e)) {
    const [a, b] = place(p, x, y);
    for (const s of pass.slips || [])
      if (a > s[0] && a < s[0] + s[2] && b > s[1] && b < s[1] + s[3] + 1)
        pass.wind = Math.min(1, pass.wind + 0.06);
  }
  board.knife.hand = null;
  if (p === part.board && !mouse.touch && !busy(e)) {
    const [a, b] = place(p, x, y, 3),
      v = board.at(a, b);
    if (v) {
      board.knife.hand = [a, b + 5.5];
      if (!board.knife.on) {
        board.knife.x = a + 4;
        board.knife.y = b + 6;
        board.knife.up = 6;
      }
      board.idle = -2;
    }
  }
  if (p === part.sink && !busy(e) && !last.way?.length && (mouse.down || !mouse.touch)) {
    const [a, b] = place(p, x, y);
    if (mouse.down || Math.hypot(a - last.plate[0], b - last.plate[1]) > last.plate[2] - 1) last.wipe(a, b);
  }
  if (still && (pan.hand || stir.on || (p === part.sink && (mouse.down || !mouse.touch)))) nudge(1);
}
addEventListener(
  'touchmove',
  (e) => {
    if (pan.hand && e.cancelable) e.preventDefault();
  },
  { passive: false },
);
addEventListener('pointermove', move);
const up = () => {
  mouse.down = false;
  hold = 0;
  if (pan.hand) {
    pan.hand = null;
    if (pan.jug) pan.jug.on = 0;
  }
  if (mouse.touch) stir.on = false;
};
addEventListener('pointerup', (e) => {
  if (hold && !pan.hand && mouse.touch && pan.at >= pan.path.length) {
    const q = inPan(e.clientX, e.clientY);
    if (q) {
      for (let i = 0; i < 9; i++) pan.pour(q[0], q[1], 0.1, 0.7);
      pan.mine = true;
    }
  }
  up();
});
addEventListener('pointercancel', up);
document.addEventListener('pointerleave', () => {
  up();
  stir.on = false;
  board.knife.hand = null;
});
$$('.posts-list li').forEach((li, i) => {
  const go = () => {
    if (still) return;
    board.idle = -2;
    const v = board.veg[i];
    if (v && !board.plan.length) board.next(v);
  };
  $('a', li).addEventListener('pointerenter', go);
  $('a', li).addEventListener('focus', go);
});
// some of the popcorn comes down one stop up, in the pan
const over = (b) => {
  const x = b.x - part.hob.pan[0],
    y = b.y + part.hob.h / K - part.hob.pan[1],
    up = b.v[2],
    T = (up + Math.sqrt(Math.max(0, up * up + 286 * (b.z + 1)))) / 143,
    r = Math.hypot(x + b.v[0] * T, y + b.v[1] * T);
  if (!b.down && (r < 11 || (r > 14.8 && b.x + b.v[0] * T > part.hob.pan[0])))
    loose.add(b.kind, x, y, b.z, b.r, b.v, { slow: b.slow, id: b.id, a: b.a, w: b.w });
};
soup.on = {
  over,
  fuse: () => sound.fuse(),
  ring: () => sound.ring(),
  bang: () => {
    sound.bang();
    tell(after ? `${after}. And popcorn.` : 'Popcorn.');
  },
  land: (b, s) => {
    if (s > 60) Math.random() < 0.5 ? sound.pop() : sound.drop();
  },
};
pan.on = { flip: () => sound.whoosh(), slap: () => sound.slap() };
board.on = { cut: () => sound.chop() };

// the lens follows the page
const stop = (u) => {
  const i = clamp(Math.floor(u), 0, parts.length - 1),
    a = parts[i],
    b = parts[i + 1];
  return Math.min(b ? mix(a.y, b.y, u - i) : a.y, root.scrollHeight - H);
};
const settle = (n) => {
  for (let i = 0; i < n; i++) run(0.05);
};
window.world = {
  soup,
  pass,
  board,
  last,
  pan,
  P,
  DO,
  parts,
  get K() {
    return K;
  },
  run(n = 1) {
    settle(n);
    draw();
    return true;
  },
  draw,
};
window.photograph = (u, warm = 1) => {
  scrollTo(0, stop(u));
  shown = scrollY;
  was = shown;
  settle(Math.round(warm * 20));
  draw();
  return true;
};
// for anyone who would rather nothing moved: the same kitchen with everything already done
const few = (o, n, ...more) => {
    for (let i = 0; i < n; i++) o.run(0.05, ...more);
  },
  caterer = () => {
    if (soup.blown || soup.word === after.length) soup.reset();
    few(soup, 50);
    soup.light();
    few(soup, 150);
  };
let due = 0;
const nudge = (n) => {
  if (due) {
    due = Math.max(due, n);
    return;
  }
  due = n;
  requestAnimationFrame(() => {
    const n = due;
    due = 0;
    shown = scrollY;
    settle(n);
    draw();
  });
};
measure();
let begun = false;
const again = () => {
  if (!begun) return;
  measure();
  shown = was = scrollY;
  draw();
};
addEventListener('resize', () => {
  if (canvas.clientWidth !== W || canvas.clientHeight !== H) again();
});
document.fonts?.ready.then(again);
const show = () => {
  begun = true;
  shown = was = scrollY;
  if (live) run(0.016);
  draw();
  root.classList.add('lit');
};
if (pin !== null) {
  shown = was = 0;
  if (pin < 0.9) settle(Math.round(+(ask.get('warm') ?? 21) * 20));
  else pan.ready = true;
  photograph(pin, +(ask.get('warm') ?? 6));
  begun = true;
  root.classList.add('lit');
  document.title = title + ' ready';
} else if (still) {
  for (let i = 0; i < 43; i++) {
    few(pan, 10);
    await frame();
  }
  pan.look();
  report();
  caterer();
  await frame();
  pass.seen = true;
  few(pass, 70);
  board.began = 1;
  few(board, 560, true);
  for (const p of parts) p.on = near(p) > 0.02;
  for (let i = 0; i < 40; i++) breathe(0.05);
  show();
  if (ask.has('still')) document.title = title + ' ready';
  addEventListener(
    'scroll',
    () => {
      if (!due) {
        due = 1;
        requestAnimationFrame(() => {
          due = 0;
          shown = scrollY;
          for (const p of parts) p.on = near(p) > 0.02;
          for (let i = 0; i < 12; i++) breathe(0.08);
          draw();
        });
      }
    },
    { passive: true },
  );
} else {
  shown = was = scrollY;
  pan.ready = shown > part.soup.y;
  show();
  let then = performance.now(),
    last_ = then,
    lag = 0,
    count = 0,
    ups = 2,
    low = soft ? 0.8 : 0.5,
    moved = 0,
    from = scrollY;
  const lively = (t) => {
    if (scrollY !== from) {
      from = scrollY;
      moved = t;
    }
    const { hob, soup: so, board: bo, pass: pa, sink: si } = part;
    return (
      t - moved < 700 ||
      t - (mouse.t || 0) < 900 ||
      (hob.on && (pan.jug || pan.fly || loose.list.some((b) => !b.down))) ||
      (so.on && (soup.lit || soup.ring > 0 || (soup.blown && soup.blown < 5))) ||
      (pa.on && (pass.slide || pass.wind > 0.05 || pass.out.some((o) => o > 0 && o < 1))) ||
      (bo.on && (board.plan.length || board.fall.length || board.knife.on)) ||
      (si.on && (last.way?.length || night))
    );
  };
  let rest = false;
  compiled(frame).then(() => (rest = true));
  const loop = (t) => {
    if (dead) return;
    requestAnimationFrame(loop);
    if (document.hidden) {
      then = last_ = t;
      return;
    }
    const gap = t - last_;
    last_ = t;
    if (gap < 1500) {
      lag += gap;
      count++;
    }
    if (count >= 40) {
      const g = lag / count;
      lag = count = 0;
      if (g > 21 && quality > low) {
        quality = Math.max(low, quality * (g > 34 ? 0.72 : 0.86));
        fit();
      } else if (g < 17.4 && quality < 1 && ups) {
        ups--;
        quality = Math.min(1, quality * 1.14);
        fit();
      }
    }
    if (t - then < (lively(t) ? 13 : 30)) return;
    const real = (t - then) / 1000;
    then = t;
    shown = scrollY;
    for (let i = Math.min(3, Math.ceil(real / 0.1)), d = Math.min(0.1, real / i); i > 0; i--) run(d);
    if (rest) ahead();
    draw();
  };
  requestAnimationFrame(loop);
}
