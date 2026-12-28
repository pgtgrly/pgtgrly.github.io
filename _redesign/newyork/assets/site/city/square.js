/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The square at dusk, after rain: two avenues run past a narrow block, and the block wears the name.
import * as T from '../kit/three.min.js';
import { Bag, Lamps, K } from './stuff.js';
import { Yard, BRICK, PALE, DARK } from './build.js';
import { sign, CAPS } from './caps.js';
import person from '../words.js';
import { front } from './shop.js';
import { stairs } from './subway.js';
import { rng } from '../kit/shape.js';

export const X0 = 15,
  ROAD = 19.5,
  FAR = 32.5,
  WALL = 37;
export function* square(w, signs) {
  const b = new Bag(1 << 17),
    g = new Bag(256),
    L = new Lamps([-40, -1, -200], [40, 46, 72], 1.7),
    r = rng(41),
    y = new Yard(b, L, signs, r),
    { narrow } = w;
  // ground
  const lay = (x0, z0, x1, z1, h, c, k, o = {}) =>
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
      lay(x0, z0, x1, z1, 0.15, '#8d8982', K.walk);
      const c = '#7d7a74';
      g.box((x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.149, z1 - z0, c, K.walk, { no: 'tu' });
    };
  for (const q of [
    [-WALL - 1, -62, WALL + 1, 90],
    [-WALL - 1, -420, WALL + 1, -72],
    [-WALL - 1, -72, -18.4, -62],
    [-16, -72, WALL + 1, -62],
  ])
    lay(...q, 0, '#26272b', K.road);
  curb(-ROAD, -62, ROAD, 4.6);
  curb(-ROAD, -90, ROAD, -72);
  curb(-16, -72, ROAD, -62);
  curb(-ROAD, -72, -18.4, -62);
  curb(-ROAD, -230, ROAD, -108);
  curb(-WALL - 1, -90, -FAR, 90);
  curb(FAR, -90, WALL + 1, 90);
  curb(-WALL - 1, -230, -FAR, -108);
  curb(FAR, -230, WALL + 1, -108);
  yield;
  /* the block in the middle, and the name on its front */
  b.to(0, 0, 0);
  const [first, last] = person.name.toUpperCase().split(/\s+/);
  const W = X0 * 2,
    H1a = narrow ? 8.6 : 5.35,
    H2a = narrow ? 11.2 : 7.3,
    low = narrow ? 11.4 : w.sideways ? 9.8 : 8.9,
    top = low + H1a + H2a + 2,
    words = [
      sign(
        w.word && [...w.word].every((c) => CAPS[c]) ? w.word : last,
        0,
        low + 0.4,
        0.3,
        H2a,
        1.1,
        narrow ? 0.62 : 0.5,
        narrow ? 0.652 : 1,
      ),
      sign(first, 0, low + H2a + 1, 0.3, H1a, 1.1, narrow ? 0.6 : 0.46, narrow ? 0.622 : 1),
    ];
  // dark wall and steel behind the letters
  b.box(0, 0, -6, W, top + 0.6, 11.4, '#17131a', K.metal, { no: 'bu' });
  for (let i = -5; i <= 5; i++) b.bar([i * 2.9, low - 0.4, -0.1], [i * 2.9, top, -0.1], 0.06, '#0d080b');
  for (const h of [low - 0.1, low + H2a + 0.7, top - 0.3])
    b.bar([-X0 + 0.2, h, 0], [X0 - 0.2, h, 0], 0.1, '#120a0d');
  for (let i = -5; i < 5; i++) {
    b.bar([i * 2.9, low, -0.16], [(i + 1) * 2.9, low + H2a + 0.7, -0.16], 0.03, '#0d080b');
    b.bar([(i + 1) * 2.9, low + H2a + 0.7, -0.16], [i * 2.9, top - 0.3, -0.16], 0.03, '#0d080b');
  }
  w.bulbs = [];
  words.forEach((q, j) => {
    for (const G of q.faces) {
      const g2 = G.index ? G.toNonIndexed() : G,
        p = g2.attributes.position,
        n = g2.attributes.normal,
        A = [[], []],
        N = [[], []];
      for (let i = 0; i < p.count; i += 3) {
        const k = n.getZ(i) > 0.8 ? 0 : 1;
        for (let v = i; v < i + 3; v++) {
          A[k].push(p.getX(v), p.getY(v), p.getZ(v));
          N[k].push(n.getX(v), n.getY(v), n.getZ(v));
        }
      }
      [0, 1].forEach((k) => {
        const Q = new T.BufferGeometry();
        Q.setAttribute('position', new T.BufferAttribute(new Float32Array(A[k]), 3));
        Q.setAttribute('normal', new T.BufferAttribute(new Float32Array(N[k]), 3));
        b.shape(Q, k ? '#ff3a22' : '#c81a12', K.lamp, { seed: k ? 9 : 2 });
      });
    }
    for (const d of q.dots) w.bulbs.push([d[0], d[1], d[2], d[3] + j * 10]);
    for (const [x, yy] of q.mids) {
      for (const k of [-0.25, 0.25]) L.add([x, yy + k * 6, 4.2], [96, 47, 17], 2.4, 48, [0, -0.15, 1]);
      L.add([x, yy, 2.4], [13, 1.8, 1], 1.6, 20, null);
    }
  });
  w.words = words;
  yield;
  /* under it: the canopy of a theatre, where the line about me is spelled out on a lit board */
  const cw = W - 1.4,
    cz = 4.2;
  const bh = narrow ? 4.8 : w.sideways ? 3.5 : 2.3;
  b.box(0, 5.2, cz / 2, cw, bh + 0.6, cz, '#4a0f10', K.metal, { no: 'b' });
  b.wall(-cw / 2 + 0.3, 5.5, cw / 2 - 0.3, 5.5 + bh, cz + 0.03, '#fff1cf', K.lamp, { seed: 5 });
  for (let i = 0; i < 3; i++)
    b.box(0, 5.5 + (i * bh) / 2, cz + 0.05, cw - 0.6, 0.03, 0.04, '#6b5a43', K.metal);
  w.marquee = { at: [0, 5.5 + bh, cz + 0.08], width: cw - 0.6, high: bh };
  for (const s of [5.32, 5.66 + bh])
    for (let i = 0; i < 74; i++) w.bulbs.push([-cw / 2 + 0.2 + ((cw - 0.4) * i) / 73, s, cz + 0.08, 90 + i]);
  for (let i = 0; i < 26; i++)
    for (let j = 0; j < 4; j++)
      w.bulbs.push([-cw / 2 + 0.6 + ((cw - 1.2) * i) / 25, 5.15, 0.6 + j * 0.95, 200 + i + j]);
  for (let i = 0; i < 7; i++) {
    L.add([(i - 3) * 4, 4.8, 2.6], [34, 21, 10], 1, 20, [0, -1, 0]);
    L.add([(i - 3) * 4, 6.6, 5], [34, 27, 17], 1.4, 26, [0, -0.1, 1]);
  }
  // doors and frames under the canopy
  const n = 9,
    dw = (W - 2) / n;
  for (let i = 0; i < n; i++) {
    const a = -X0 + 1 + i * dw,
      q = i % 3 !== 1;
    b.wall(
      a + 0.1,
      0.15,
      a + dw - 0.1,
      4.6,
      -0.25,
      q ? '#5b431f' : '#ffffff',
      q ? K.shop : K.sign,
      q
        ? { uv: [-1, -1, 1, 1], seed: 70 + i, a: ((dw - 0.2) / 8) * 255, b: (4.45 / 8) * 255 }
        : { seed: 1, a: signs.id[['pigeon', 'cup', 'fetch'][Math.floor(i / 3)]], b: 9 },
    );
    b.box(a, 0, -0.1, 0.2, 5, 0.4, '#7b5a22', K.metal, { no: 'u' });
  }
  b.box(X0 - 1, 0, -0.1, 0.2, 5, 0.4, '#7b5a22', K.metal, { no: 'u' });
  b.wall(-X0, 4.6, X0, 5.3, 0, '#4a0f10', K.metal);
  for (const s of [-1, 1]) b.box(s * (X0 - 0.5), 0, -0.1, 1, 5.3, 0.3, '#c9b795', K.stone, { no: 'bu' });
  /* the tower that stands behind the sign */
  b.to(-X0, 0, -12);
  y.tower(W, {
    depth: 34,
    h: 86,
    base: 0,
    gh: top + 0.4,
    col: '#a88f78',
    trim: '#c0a78c',
    steps: 3,
    ground: 'none',
    crown: true,
    cw: 2.5,
  });
  /* the sides of the block */
  const side = (x, z0, z1, turn, plan) => {
    let at = 0;
    const len = Math.abs(z1 - z0);
    for (const [f, ww, o] of plan) {
      if (at + ww > len + 0.1) break;
      const dir = turn > 0 ? -1 : 1;
      b.to(x, 0, (turn > 0 ? z0 : z1) + dir * at, turn > 0 ? Math.PI / 2 : -Math.PI / 2);
      f(ww, o);
      at += ww;
    }
  };
  const H1 =
      (o = {}) =>
      (ww) =>
        y.house(ww, { sign: o.sign, floors: o.f || 5, depth: 12, ...o }),
    T1 = (o) => (ww) => y.tower(ww, o);
  // facing the left avenue, read from the far end towards you. The studio's shop is left open for its own builder
  const SH = narrow ? 8.4 : 4.4;
  const west = [
    [H1({ sign: 'books', f: 6, escape: true, brick: BRICK[0] }), 10],
    [H1({ sign: 'records', f: 5, brick: BRICK[3] }), 9],
    [T1({ depth: 13, h: 46, sign: ['diner', 'tailor'], col: '#9c4f3a', base: 3 }), 18],
    [H1({ sign: 'pizza', f: 6, escape: true, brick: BRICK[1] }), 9],
    [H1({ sign: 'news', f: 4, brick: BRICK[6], ground: 'none', gh: SH, escape: false }), 11],
    [H1({ sign: 'noodles', f: 5, escape: true, brick: BRICK[2] }), 10],
    [H1({ sign: 'coffee', f: 6, brick: BRICK[5] }), 11],
  ];
  side(-X0, 0, -90, -1, west);
  w.shop = front(w, b, y, L, signs, SH);
  stairs(b, y, L, -17.2, -62);
  yield;
  const east = [
    [H1({ sign: 'flowers', f: 6, brick: BRICK[5], escape: true }), 12],
    [H1({ sign: 'deli', f: 5, brick: BRICK[2] }), 10],
    [T1({ depth: 13, h: 52, sign: ['hardware', 'shoes'], col: '#b9a98c' }), 20],
    [H1({ sign: 'bagels', f: 6, escape: true }), 11],
    [H1({ sign: 'laundry', f: 5 }), 12],
    [H1({ sign: 'fruit', f: 6 }), 14],
  ];
  side(X0, -12, -90, 1, east);
  yield;
  /* over the way, both sides */
  const row = (x, turn, seed, near) => {
    const q = turn > 0 ? -1 : 1;
    let z = turn > 0 ? 82 : -420;
    const end = turn > 0 ? -420 : 82;
    while (q * (end - z) > 3) {
      if (turn > 0 && z < -89 && z > -107.9) {
        z = -108;
        continue;
      }
      if (turn < 0 && z < -90 && z > -108.5) {
        z = -90;
        continue;
      }
      const far = z < -120,
        big = r() < (near(z) ? 0.5 : 0.62),
        ww = big ? 16 + r() * 12 : 8 + r() * 5;
      let u = Math.min(ww, Math.abs(end - z));
      if (turn > 0 && z > -90 && z - u < -90) u = z + 90;
      if (turn < 0 && z < -108 && z + u > -108) u = -108 - z;
      b.to(x, 0, z, (turn * Math.PI) / 2);
      if (u > 5) {
        if (big)
          y.tower(u, {
            depth: 26,
            h: 42 + r() * 74,
            base: far ? 0 : 3,
            kind: r() < 0.34 ? K.curtain : K.wall,
            col: y.pick([...PALE, '#8f5a44', '#7a4a3c', '#a58e74']),
            sign: [
              y.pick(['coffee', 'books', 'shoes', 'hardware', 'diner']),
              y.pick(['deli', 'flowers', 'records', 'fruit']),
            ],
            ground: far ? 'plain' : 'shop',
            crown: r() < 0.18,
            gh: 5,
          });
        else
          y.house(u, {
            floors: 4 + Math.floor(r() * 4),
            cheap: far,
            sign: y.pick(['deli', 'pizza', 'laundry', 'tailor', 'bagels', 'noodles', 'fruit', 'shoes']),
            ground: far ? 'none' : 'shop',
            escape: !far && r() < 0.6,
          });
      }
      z += q * u;
    }
  };
  row(-WALL, 1, 1, (z) => z > -20);
  yield;
  row(WALL, -1, 2, (z) => z > -20);
  yield;
  /* signs that hang out, and pictures on the walls */
  b.to(-WALL, 0, 0, Math.PI / 2);
  y.blade(-8, 7, 0.4, 'hotel', 9, [26, 7, 5]);
  y.blade(16, 6, 0.4, 'eat', 6, [24, 14, 4]);
  y.blade(42, 6, 0.4, 'bar', 5, [20, 6, 14]);
  y.poster(-22, 9, 0.6, 'hotdog', 15, 9.4, 15, 60, [1, 0.75, 0.35]);
  y.poster(4, 8, 0.6, 'fetch', 7, 11.2, 13, 34);
  b.to(WALL, 0, 0, -Math.PI / 2);
  y.blade(-14, 7, 0.4, 'jazz', 8, [6, 16, 28]);
  y.blade(24, 7, 0.4, 'hotel', 8, [26, 7, 5]);
  y.poster(6, 8, 0.6, 'moon', 16, 10, 16, 60, [0.8, 0.5, 1]);
  y.poster(-4, 22, 0.6, 'pigeon', 8, 12.8, 12, 34, [1, 0.5, 0.4]);
  // the big eye
  b.to(WALL, 0, 0, -Math.PI / 2);
  b.box(26, 8.5, 0.5, 18.6, 11.8, 0.5, DARK, K.metal, { no: 'b' });
  b.wall(17, 8.8, 35, 20, 0.78, '#ffffff', K.led);
  L.add([WALL - 2.5, 14, 26], [90, 44, 38], 4, 44, [-1, 0, 0]);
  b.to(-X0, 0, 0, -Math.PI / 2);
  y.blade(-20, 5, 0.3, 'jazz', 5.4, [5, 13, 24]);
  y.blade(-54, 5, 0.3, 'eat', 5, [22, 12, 4]);
  b.to(X0, 0, 0, Math.PI / 2);
  y.blade(30, 5.4, 0.3, 'bar', 5, [20, 6, 14]);
  /* on the pavements */
  b.to(0, 0.15, 0);
  for (const z of [-14, -44, -74, -128, -168]) {
    y.crook(-ROAD + 0.7, z, -1);
    y.crook(ROAD - 0.7, z - 6, 1);
  }
  for (const z of [52, 22, -30, -66, -124]) {
    y.mast(-FAR - 0.8, z, 5);
    y.mast(FAR + 0.8, z - 8, -5);
  }
  y.signal(-ROAD + 0.8, 3.4, 1, 2, -5);
  y.signal(ROAD - 0.8, 3.4, 1, 0, 5);
  y.signal(-FAR - 0.8, 11, 1, 2, 5);
  y.signal(FAR + 0.8, 11, 1, 0, -5);
  y.signal(-ROAD + 0.8, -88.6, 1, 0, -5);
  y.hydrant(-ROAD + 0.9, -9);
  y.hydrant(FAR + 1, 18);
  y.basket(ROAD - 1.1, 1.6);
  y.basket(-ROAD + 1.1, -20);
  y.basket(-FAR - 1, 26);
  y.boxes(-ROAD + 1.6, 2.2, 4);
  y.boxes(FAR + 0.7, 24, 3);
  y.cart(FAR + 2.2, 31);
  b.to(0, 0, 0);
  y.stack(-25.4, -13);
  w.stackAt = [-25.4, 2.5, -13];
  yield;
  const uL = L.done(),
    city = w.stuff.city(uL),
    m = new T.Mesh(b.done(), city),
    paint = `{float wear=smoothstep(.28,.5,fb(p*2.1+5.));float zb=step(abs(p.x+17.4),3.4)*step(9.,p.y)*step(p.y,60.)*smoothstep(.0,.03+aa,.25-abs(fract(p.y/1.25)-.5));float cr=step(4.9,p.y)*step(p.y,8.4)*step(19.8,abs(p.x))*step(abs(p.x),32.3)*smoothstep(.0,.03+aa,.24-abs(fract(p.x/1.2)-.5));cr+=step(-107.,p.y)*step(p.y,-103.5)*step(19.8,abs(p.x))*step(abs(p.x),32.3)*smoothstep(.0,.03+aa,.24-abs(fract(p.x/1.2)-.5));float ln=step(p.y,1.)*smoothstep(.07+aa,.05,abs(abs(abs(p.x)-26.)-2.15))*step(.5,fract(p.y/6.));float st=smoothstep(.2+aa,.18,abs(p.y-11.))*step(19.8,abs(p.x))*step(abs(p.x),32.3)*0.;float pt=max(max(zb,cr),max(ln,st))*mix(.35,1.,wear);al=mix(al,vec3(.72,.7,.64)*(.8+.3*mid),pt);b*=1.-pt*.6;ro=mix(ro,.6,pt);
float mh=length(p-vec2(-24.2,-6.));float hole=smoothstep(.42+aa,.4,mh);al=mix(al,vec3(.09)*(.6+.8*step(.5,fract(p.x*9.))*step(.5,fract(p.y*9.))),hole);}`,
    gm = new T.Mesh(g.done(), w.stuff.ground(uL, paint));
  m.frustumCulled = gm.frustumCulled = false;
  gm.userData.ground = true;
  return { city: m, ground: gm, lamps: L, uL };
}
