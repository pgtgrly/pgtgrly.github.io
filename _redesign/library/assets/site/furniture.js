/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands about in it: tables, lamps, chairs, the stove, and the little room behind the door.
import * as T from './kit/three.min.js';
import { V, at, join, box, ball, can, ring, turn, pipe, blob, geo } from './kit/geo.js';
import { rng, smin, egg, TAU } from './kit/shape.js';
import { hall, BAY, WIDE } from './light.js';
import { DOOR } from './hall.js';
import { WOOD, DARK, BRASS, p, solid } from './timber.js';

// the green glass over a reading lamp
function shade() {
  const n = 12,
    P = [],
    I = [],
    len = 0.46;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (i / n),
      r = 0.115;
    for (const x of [-len / 2, len / 2]) P.push(x, 1.2 + Math.sin(a) * r * 0.95, Math.cos(a) * r * 1.15);
    if (i < n) {
      const k = i * 2;
      I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  return geo(P, null, I);
}
// books that somebody has out
function piles() {
  const L = [];
  const R = rng(12);
  for (const [x, z, n] of [
    [-1.1, -0.2, 4],
    [0.95, 0.3, 3],
    [1.2, -0.35, 5],
    [-0.7, 0.42, 2],
  ]) {
    let y = 0.8;
    for (let i = 0; i < n; i++) {
      const h = 0.03 + R() * 0.035,
        w = 0.24 + R() * 0.05,
        d = 0.17 + R() * 0.04,
        a = (R() - 0.5) * 0.8,
        c = ['#5a1e16', '#22362a', '#243246', '#6b4420', '#3a1a14'][(R() * 5) | 0];
      L.push(
        p(at(box(w, h, d, 0.004, 1), x, y + h / 2, z, 0, a), c, 0.55, 0, 3),
        p(
          at(box(w - 0.01, h - 0.008, d, 0.002, 1), x + 0.004, y + h / 2, z + 0.004, 0, a),
          '#d9c597',
          0.9,
          0,
          3,
        ),
      );
      y += h;
    }
  }
  return L;
}
function chair(z, r) {
  const c = [p(at(box(0.44, 0.05, 0.42, 0.02, 1), 0, 0.45, 0), '#4a1713', 0.7, 0, 3)];
  for (const x of [-0.19, 0.19]) {
    c.push(
      p(at(can(0.02, 0.015, 0.45, 8), x, 0.22, 0.18), WOOD, 0.35, 0, 1),
      p(at(can(0.022, 0.016, 0.98, 8), x, 0.49, -0.19, -0.06), WOOD, 0.35, 0, 1),
    );
  }
  for (const y of [0.62, 0.76, 0.9])
    c.push(p(at(box(0.4, 0.06, 0.018, 0.006, 1), 0, y, -0.21 - (y - 0.6) * 0.06), WOOD, 0.33, 0, 0));
  return c.map((g) => at(g, 0, 0, 0, 0, r).translate(0, 0, z));
}
// two on each side of a table
const seats = () =>
  [-0.95, 0.95].flatMap((x) =>
    [...chair(0.95, Math.PI + 0.1 * x), ...chair(-0.95, 0.12 * x)].map((g) => g.translate(x, 0, 0)),
  );
function table() {
  const L = [];
  // a reading table
  L.push(
    p(at(box(3.3, 0.06, 1.35, 0.02, 2), 0, 0.77, 0), '#5a2b15', 0.2, 0, 0),
    p(at(box(3.1, 0.1, 1.15, 0.01, 1), 0, 0.69, 0), DARK, 0.4, 0, 0),
  );
  for (const x of [-1.45, 1.45])
    for (const z of [-0.5, 0.5])
      L.push(
        p(
          at(
            turn(
              [
                [0.05, 0],
                [0.055, 0.04],
                [0.03, 0.08],
                [0.05, 0.2],
                [0.035, 0.34],
                [0.055, 0.5],
                [0.04, 0.58],
                [0.05, 0.66],
              ],
              14,
            ),
            x,
            0,
            z,
          ),
          WOOD,
          0.3,
          0,
          1,
        ),
      );
  L.push(
    p(at(box(2.5, 0.006, 0.5, 0.002, 1), 0, 0.803, 0.36), '#123322', 0.7, 0, 3),
    p(at(box(2.5, 0.006, 0.5, 0.002, 1), 0, 0.803, -0.36), '#123322', 0.7, 0, 3),
  );
  L.push(
    p(
      at(
        turn(
          [
            [0.13, 0],
            [0.13, 0.015],
            [0.1, 0.03],
            [0.03, 0.05],
            [0.018, 0.1],
            [0.03, 0.16],
            [0.016, 0.2],
            [0.014, 0.42],
            [0.02, 0.44],
          ],
          20,
        ),
        0,
        0.8,
        0,
      ),
      BRASS,
      0.2,
      1,
      3,
    ),
  );
  L.push(
    p(at(can(0.012, 0.012, 0.5, 8), 0, 1.235, 0, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
    p(at(can(0.022, 0.022, 0.3, 10), 0, 1.24, 0, 0, 0, Math.PI / 2), '#ffbd6a', 0.5, 0, 2),
  );
  L.push(...piles());
  return L;
}
// the tables, 4.8 metres apart, each under its lamp
function tables(scene, out, mat, m, name) {
  const L = table(),
    desk = name.narrow ? null : join(L.map((g) => g.clone())),
    n = 6,
    tab = new T.InstancedMesh(join([...L, ...seats()]), mat, n),
    sh = new T.InstancedMesh(
      shade(),
      hall({
        key: 'shade',
        side: T.DoubleSide,
        frag: 'float bx=fract(W.x/4.8+.5)-.5,hot=exp(-bx*bx*4.8*4.8*26.);c=vec3(.004,.05,.022);r=.12;e=gl_FrontFacing?(vec3(.004,.05,.02)+vec3(.05,.3,.06)*hot*hot)*uDim*(.35+1.1*smoothstep(1.33,1.2,W.y)):vec3(1.,.72,.34)*(.5+2.*hot)*uDim;',
      }),
      n,
    );
  for (let i = 0; i < n; i++) {
    i < 2 && name.narrow
      ? m.makeScale(0, 0, 0)
      : m.makeTranslation(i < 2 ? i * 4.5 - 2.25 : (i - 0.5) * 4.8, 0, WIDE / 2);
    sh.setMatrixAt(i, m);
    if (i < 2) m.makeScale(0, 0, 0);
    tab.setMatrixAt(i, m);
  }
  if (desk)
    for (const x of [-2.25, 2.25]) {
      const o = new T.Mesh(desk, mat);
      o.position.set(x, 0, WIDE / 2);
      scene.add(o);
    }
  tab.frustumCulled = sh.frustumCulled = false;
  scene.add(tab, sh);
  out.tables = tab;
}
// three globes that hang from the roof
function globes(scene, m) {
  const G = [];
  G.push(
    p(ball(0.27, 32, 24), '#ffcf96', 0.3, 0, 2),
    p(at(ring(0.28, 0.012, 40, 8), 0, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
    p(at(can(0.07, 0.09, 0.08, 16), 0, 0.29, 0), BRASS, 0.2, 1, 3),
    p(at(can(0.008, 0.008, 9, 6), 0, 4.8, 0), BRASS, 0.4, 1, 3),
    p(at(ball(0.035, 12, 8), 0, -0.3, 0), BRASS, 0.2, 1, 3),
  );
  const pen = new T.InstancedMesh(
    join(G),
    solid({ key: 'pen', frag: 'if(k>1.5&&k<2.5){e=c*vec3(1.,.86,.62)*(2.6+1.6*max(dot(N,V),0.))*uDim;}' }),
    3,
  );
  for (let i = 0; i < 3; i++) pen.setMatrixAt(i, m.makeTranslation((i - 0.5) * 9.6, 8.7, WIDE / 2));
  pen.frustumCulled = false;
  scene.add(pen);
}
// the ladder on its rail
function rolling(scene, out, mat) {
  const l = [],
    h = 5.7,
    x0 = 0.26;
  l.push(p(at(can(0.018, 0.018, 26.4, 10), -3.6, 5.55, 0.2, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3));
  const rail = new T.Mesh(join(l), mat);
  scene.add(rail);
  const d = [];
  for (const x of [-x0, x0]) {
    d.push(
      p(
        at(box(0.05, h, 0.075, 0.012, 1), x, h / 2 - 0.02, 0.2 + 1.05 / 2 + 0.0, -Math.atan(1.05 / h)),
        '#6a3418',
        0.3,
        0,
        1,
      ),
      p(at(can(0.07, 0.07, 0.035, 20), x, 0.07, 1.26, 0, 0, Math.PI / 2), '#17100c', 0.5, 0, 3),
      p(at(can(0.02, 0.02, 0.06, 10), x, 0.07, 1.26, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3),
      p(
        pipe([V(x, h - 0.18, 0.24), V(x, h - 0.02, 0.18), V(x, h - 0.1, 0.13)], 0.012, 6, 10),
        BRASS,
        0.2,
        1,
        3,
      ),
    );
  }
  for (let i = 1; i < 18; i++) {
    const y = i * 0.305,
      z = 0.2 + 1.05 * (1 - y / h) + 0.0;
    d.push(p(at(box(x0 * 2, 0.03, 0.085, 0.008, 1), 0, y, z), '#5a2b15', 0.28, 0, 0));
  }
  out.ladder = new T.Mesh(join(d), mat);
  scene.add(out.ladder);
}
// someone's lantern
function lantern(scene, out, mat) {
  const g = [p(ball(0.055, 16, 12), '#ffb25a', 0.5, 0, 2)];
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * TAU;
    g.push(p(at(can(0.005, 0.005, 0.22, 5), Math.cos(t) * 0.085, 0, Math.sin(t) * 0.085), BRASS, 0.3, 1, 3));
  }
  g.push(
    p(at(can(0.03, 0.1, 0.07, 12), 0, 0.14, 0), BRASS, 0.25, 1, 3),
    p(at(can(0.1, 0.1, 0.02, 12), 0, -0.12, 0), BRASS, 0.25, 1, 3),
    p(at(ring(0.05, 0.006, 20, 6), 0, 0.22, 0), BRASS, 0.25, 1, 3),
  );
  out.lantern = new T.Mesh(join(g), mat);
  scene.add(out.lantern);
}
export function furnish(scene, out, mat, m, name) {
  tables(scene, out, mat, m, name);
  globes(scene, m);
  rolling(scene, out, mat);
  lantern(scene, out, mat);
}
/* what is behind the secret door: a green room with a lamp, an armchair and a kettle's worth of quiet */
export function nook() {
  const L = [],
    x0 = -0.7,
    x1 = BAY + 0.7,
    w = x1 - x0,
    H = 5.7,
    D = 3.5,
    c = BAY / 2,
    G = '#0a271d',
    P = (g, k, r = 0.5, m = 0, kd = 3) => p(g, k, r, m, kd);
  L.push(
    P(new T.PlaneGeometry(w, H).translate(c, H / 2, -D), G, 0.8, 0, 5),
    P(new T.PlaneGeometry(D, H).rotateY(Math.PI / 2).translate(x0, H / 2, -D / 2), G, 0.8, 0, 5),
    P(new T.PlaneGeometry(D, H).rotateY(-Math.PI / 2).translate(x1, H / 2, -D / 2), G, 0.8, 0, 5),
    P(new T.PlaneGeometry(w, D).rotateX(-Math.PI / 2).translate(c, 0.015, -D / 2), '#4a2412', 0.4, 0, 0),
    P(new T.PlaneGeometry(w, D).rotateX(Math.PI / 2).translate(c, H, -D / 2), DARK, 0.8, 0, 0),
  );
  L.push(
    P(at(box(w, 0.95, 0.04, 0.005, 1), c, 0.475, -D + 0.02), WOOD, 0.35, 0, 1),
    P(at(box(w, 0.06, 0.08, 0.01, 1), c, 0.98, -D + 0.04), '#6a3418', 0.3, 0, 0),
  );
  for (let i = 0; i < 6; i++)
    L.push(P(at(box(0.48, 0.62, 0.02, 0.01, 1), x0 + 0.36 + i * 0.6, 0.5, -D + 0.05), '#5e2f18', 0.3, 0, 1));
  L.push(P(at(new T.CircleGeometry(1.15, 48).rotateX(-Math.PI / 2), c, 0.025, -1.9), '#6b1713', 0.95, 0, 6)); // an armchair by the wall
  {
    const f = (x, y, z) => {
        const X = Math.abs(x);
        let d = egg(X, y, z, 0, 0.33, 0.06, 0.33, 0.16, 0.36);
        d = smin(d, egg(X, y, z, 0, 0.72, -0.24, 0.36, 0.5, 0.13), 0.08);
        d = smin(d, egg(X, y, z, 0.39, 0.46, 0.02, 0.1, 0.17, 0.36), 0.05);
        return smin(d, egg(X, y, z, 0.3, 0.9, -0.2, 0.13, 0.2, 0.12), 0.08);
      },
      g = blob(f, [-0.56, 0.05, -0.45], [0.56, 1.32, 0.5], 0.032);
    L.push(P(at(g, 0.25, 0, -2.75, 0, 0.55), '#7a2417', 0.75, 0, 7));
  }
  L.push(
    P(at(can(0.16, 0.13, 0.42, 24), 2.05, 0.62 + 0.2, -2.95), '#d79a45', 0.25, 1),
    P(at(can(0.3, 0.3, 0.03, 32), 2.05, 0.6, -2.95), WOOD, 0.3, 0, 0),
    P(at(can(0.03, 0.05, 0.6, 12), 2.05, 0.3, -2.95), WOOD, 0.3, 0, 1),
  );
  {
    const s = turn(
      [
        [0.08, 0.2],
        [0.2, 0.0],
        [0.36, -0.16],
        [0.35, -0.16],
        [0.19, 0.0],
        [0.07, 0.19],
      ],
      32,
    );
    L.push(
      P(at(s, c, 4.95, -1.7), BRASS, 0.22, 1),
      P(at(ball(0.1, 20, 14), c, 4.87, -1.7), '#ffbe70', 0.5, 0, 2),
      P(at(can(0.01, 0.01, 0.7, 6), c, 5.45, -1.7), BRASS, 0.3, 1),
    );
  }
  const m = solid({
    key: 'nook',
    frag: `vec3 l=vec3(${(DOOR * BAY + c).toFixed(3)},4.55,-1.7)-W;float q=dot(l,l),nl=max(dot(N,normalize(l)),0.);if(k>4.5&&k<5.5){vec2 g=(abs(vN.x)>.5?W.zy:W.xy)*vec2(2.1,1.55);g.x+=.5*mod(floor(g.y),2.);vec2 a=fract(g)-.5;float rr=length(a*vec2(1.,.8)),an=atan(a.y,a.x),pe=smoothstep(.02,-.02,rr-.2-.1*cos(an*6.)*step(.0,1.))-smoothstep(.02,-.02,rr-.12-.05*cos(an*6.));float st=smoothstep(.03,.0,abs(abs(a.x)-.42+.06*sin(a.y*12.))-.012);c=mix(c,c*1.9+vec3(.004,.008,.003),max(pe,st)*.6);r=.75;}else if(k>5.5&&k<6.5){float rr=length(W.xz-vec2(${(DOOR * BAY + c).toFixed(3)},-1.9));c=mix(c,vec3(.5,.24,.06),smoothstep(.02,.0,abs(fract(rr*4.3)-.5)-.04));c*=.7+.6*vn(W*170.);}else if(k>6.5){c*=.75+.5*vn(W*140.);r=.8;}e+=c*(1.-m*.6)*vec3(1.,.66,.36)*uDim*(k>1.5&&k<2.5?0.:1.)*(8.5*nl/(1.+q*.6)+.06);`,
  });
  const M = new T.Mesh(join(L), m);
  return M;
}
