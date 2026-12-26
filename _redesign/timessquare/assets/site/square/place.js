/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The square: a red stair to stand on, two avenues, a narrow tower between them with the great display on it, and signs on everything.
import * as T from '../kit/three.min.js';
import { Bag, Lamps, K } from './stuff.js';
import { Yard, IRON } from './build.js';
import { rng } from '../kit/shape.js';
import { tower } from './tower.js';
import { canyon } from './canyon.js';
import { displays } from './displays.js';
import { street } from './street.js';

export const WALL = 33,
  Z0 = -40,
  BACK = 52,
  EYE = [0, 5.2, 15.5];
// how big things are, on a wide screen and on a tall one
export const plan = (narrow) =>
  narrow ? { X: 13.6, lo: 9.4, hi: 26.2, deep: 8, tw: 9.4 } : { X: 17, lo: 9.4, hi: 27.4, deep: 8, tw: 12 };
export function* square(w, signs) {
  const b = new Bag(1 << 17),
    g = new Bag(256),
    L = new Lamps([-116, -1, -230], [116, 62, 62], w.phone ? 3.4 : 2.8),
    r = rng(7),
    y = new Yard(b, L, signs, r),
    { narrow } = w,
    P = (w.shape = plan(narrow)),
    S = signs.id,
    SC = w.stuff.u.uSc.value,
    SN = w.stuff.u.uSn.value,
    SG = w.stuff.u.uSg.value;
  const lay = (x0, z0, x1, z1, h, c, k) =>
      g.face(
        [
          [x0, h, z1],
          [x1, h, z1],
          [x1, h, z0],
          [x0, h, z0],
        ],
        [0, 1, 0],
        c,
        k,
        null,
        0,
        0,
        0,
        255,
      ),
    curb = (x0, z0, x1, z1) => {
      g.to(0, 0, 0);
      lay(x0, z0, x1, z1, 0.15, '#7d7973', K.walk);
      g.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.149, z1 - z0, '#6f6b66', K.walk, { no: 'tu' });
    };
  lay(-WALL - 1, -300, WALL + 1, 64, 0, '#232428', K.road);
  curb(-13, -23, 13, BACK + 1);
  for (const s of [-1, 1]) {
    const a = s * 27,
      e = s * (WALL + 1);
    curb(Math.min(a, e), -23, Math.max(a, e), 64);
    curb(Math.min(a, e), -300, Math.max(a, e), Z0 + 0.5);
  }
  curb(-P.X - 2.2, -300, P.X + 2.2, Z0 + 2.4);
  /* a screen: steel behind, a lit face, a walkway under it. i is its number in the list of lights; without "light" it only shows what number i shows */
  const panel = (
    i,
    x,
    lo,
    wide,
    high,
    {
      film,
      gain = 1,
      light = false,
      z = 0.8,
      frame = '#0c0d10',
      px = wide * 14,
      uv = [0, 0, 1, 1],
      glow = 0,
    } = {},
  ) => {
    b.box(x, lo - 0.25, z / 2, wide + 0.5, high + 0.5, z - 0.06, frame, K.metal, { no: 'b' });
    b.wall(x - wide / 2, lo, x + wide / 2, lo + high, z, '#ffffff', K.screen, {
      uv,
      seed: Math.min(255, px / 4),
      a: i,
    });
    if (light) {
      const c = b.out(x, lo + high / 2, z);
      SC[i].set(...c, wide / 2);
      SN[i].set(b.s, b.c, high / 2, film);
      SG[i] = gain;
    } else if (glow) {
      const c = b.out(x, lo + high / 2, z + 1.2);
      L.add(
        c,
        [9, 7, 8].map((v) => (v * glow * wide * high) / 40),
        Math.max(wide, high) * 0.3,
        26,
        [b.s, 0, b.c],
      );
    }
  };
  const neon = (x, lo, ww, hh, z, col, t = 0.16) => {
    for (const [X0, Y0, W0, H0] of [
      [x, lo - t, ww + t * 2, t],
      [x, lo + hh, ww + t * 2, t],
      [x - ww / 2 - t / 2, lo, t, hh],
      [x + ww / 2 + t / 2, lo, t, hh],
    ]) {
      b.box(X0, Y0, z, W0, H0, 0.2, '#0a0a0d', K.metal);
      b.wall(X0 - W0 / 2, Y0, X0 + W0 / 2, Y0 + H0, z + 0.12, col, K.lamp, { seed: 44, b: 255 });
    }
  };
  const catwalk = (x, lo, wide, z = 1.5) => {
    b.box(x, lo - 0.75, z / 2, wide + 0.4, 0.06, z, '#17191c', K.metal, { no: 'b' });
    for (const h of [0.4, 0.85]) b.box(x, lo - 0.75 + h, z, wide + 0.4, 0.04, 0.04, IRON, K.metal);
    for (let i = 0; i <= Math.round(wide / 1.6); i++)
      b.box(
        x - wide / 2 + (i * wide) / Math.round(wide / 1.6),
        lo - 0.75,
        z,
        0.04,
        0.9,
        0.04,
        IRON,
        K.metal,
        { no: 'tu' },
      );
  };
  yield;
  const { dark, fr } = yield* tower({ w, b, y, narrow, P, SC, SN, SG, panel, neon });
  const { L1 } = yield* canyon({ b, g, r, y, S, lay, curb, panel, catwalk });
  yield* displays({ w, b, L, y, narrow, SC, SN, SG, panel, neon, catwalk, dark, fr, L1 });
  street({ w, b, L, y, narrow, neon });
  yield;
  const uL = L.done(),
    m = new T.Mesh(b.done(), w.stuff.city(uL)),
    marks = `{float wear=smoothstep(.28,.5,fb(p*2.1+5.));float ax=abs(p.x);float cr=step(13.2,ax)*step(ax,26.8)*(step(-28.6,p.y)*step(p.y,-24.6)+step(-39.,p.y)*step(p.y,-35.2))*smoothstep(0.,.03+aa,.24-abs(fract(p.x/1.2)-.5));float zb=step(ax,13.)*step(-39.,p.y)*step(p.y,-24.)*step(abs(ax-7.),2.2)*smoothstep(0.,.03+aa,.24-abs(fract(p.y/1.2)-.5));float ln=step(-300.,p.y)*smoothstep(.07+aa,.05,abs(ax-21.5))*step(.5,fract(p.y/6.))*(1.-step(-40.,p.y)*step(p.y,-23.));float pt=max(max(cr,zb),ln)*mix(.35,1.,wear);al=mix(al,vec3(.72,.7,.64)*(.8+.3*mid),pt);b*=1.-pt*.6;ro=mix(ro,.6,pt);}`,
    gm = new T.Mesh(g.done(), w.stuff.ground(uL, marks));
  m.frustumCulled = gm.frustumCulled = false;
  return { city: m, ground: gm, uL };
}
