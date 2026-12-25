// The trucks in the round. Boards, chrome, tassels, chains, tyres. z = 0 is the back board and the truck goes away from you, towards -z.
import * as T from './kit/three.min.js';
import { at, box, can, ball, ring, turn, pipe, join, paint, painted, V } from './kit/geo.js';
import { bomb } from './kit/studio.js';
import * as B from './boards.js';
import { mix, TAU } from './kit/shape.js';
const tex = (cv, srgb) => {
  const t = new T.CanvasTexture(cv);
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace;
  t.anisotropy = 8;
  return t;
};
// a lamp close by must not burn a hole in the paint
const calm = (sh) => {
  sh.fragmentShader = sh.fragmentShader.replace(
    '#include <lights_fragment_end>',
    '#include <lights_fragment_end>\nclearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.55));reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.9));',
  );
};
// enamel over wood: thick, glossy, a little uneven, and in the real light of the hour
export const enamel = (b, o = {}) => {
  const mask = tex(b.mask, false);
  return new T.MeshPhysicalMaterial({
    map: tex(b.paint, true),
    roughnessMap: mask,
    metalnessMap: mask,
    bumpMap: mask,
    bumpScale: 1.6,
    roughness: 1,
    metalness: 1,
    clearcoat: 0.8,
    clearcoatRoughness: 0.09,
    ...o,
    onBeforeCompile: calm,
    customProgramCacheKey: () => 'enamel',
  });
};
const chromeM = new T.MeshPhysicalMaterial({ color: '#e8ecf0', roughness: 0.07, metalness: 1 }),
  rubber = new T.MeshStandardMaterial({ color: '#15151a', roughness: 0.82 }),
  solidM = painted({ coat: 0.4 }),
  dark = new T.MeshStandardMaterial({ color: '#1c1a1b', roughness: 0.7, metalness: 0.3 });
export const lampM = new T.MeshPhysicalMaterial({
    color: '#a00808',
    roughness: 0.12,
    clearcoat: 1,
    emissive: '#ff1608',
    emissiveIntensity: 0.25,
  }),
  amberM = new T.MeshPhysicalMaterial({
    color: '#d86a08',
    roughness: 0.12,
    clearcoat: 1,
    emissive: '#ff8a10',
    emissiveIntensity: 0,
  }),
  headM = new T.MeshPhysicalMaterial({
    color: '#fff7dc',
    roughness: 0.1,
    clearcoat: 1,
    emissive: '#ffe2a0',
    emissiveIntensity: 0.2,
  }),
  bulbs = [0, 1, 2, 3].map(
    (i) =>
      new T.MeshStandardMaterial({
        color: ['#ff3b1f', '#ffd23a', '#3bd06a', '#4aa8ff'][i],
        roughness: 0.25,
        emissive: ['#ff2a10', '#ffb514', '#1fe060', '#2a86ff'][i],
        emissiveIntensity: 0.3,
      }),
  );
export { chromeM, solidM };
const plane = (w, h) => new T.PlaneGeometry(w, h);
// tassels that swing with the bumps
export const wind = { value: 0 },
  bump = { value: 0 };
const tasselG = join(
    [
      paint(at(can(0.006, 0.006, 0.07, 5), 0, -0.035, 0), '#2a1a12'),
      paint(at(ball(0.03, 9, 7), 0, -0.075, 0), '#ffffff', 0.4),
      paint(
        turn(
          [
            [0, 0],
            [0.024, -0.005],
            [0.03, -0.03],
            [0.042, -0.16],
            [0.05, -0.19],
            [0.035, -0.187],
            [0.03, -0.17],
            [0, -0.175],
          ],
          11,
        ),
        '#ffffff',
        0.85,
      ),
    ].map((g, i) => (i === 2 ? at(g, 0, -0.09, 0) : g)),
  ),
  threadM = painted({
    vary: 0,
    vhead: 'uniform float uWind,uBump;',
    uniforms: { uWind: wind, uBump: bump },
    vert: '{float k=min(0.,position.y),ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*3.1+instanceMatrix[3].z*2.;\n#endif\ntransformed.z+=k*(.35*sin(uWind*5.+ph)*.5+.25+uBump*.5)*-1.;transformed.x+=k*.28*sin(uWind*3.7+ph*1.7);}',
    frag: 'diffuseColor.rgb*=.72+.28*sin(atan(vO.z,vO.x)*22.);',
    key: 'tassel',
    side: T.DoubleSide,
  });
export const TAS = ['#d4121c', '#ffc414', '#0d9a4c', '#1a56d6', '#e0218a', '#ff7a14'];
export function tassels(n, place, s = 1, cols = TAS) {
  const m = new T.InstancedMesh(tasselG, threadM, n),
    M = new T.Matrix4(),
    c = new T.Color();
  for (let i = 0; i < n; i++) {
    const [x, y, z, q = 1] = place(i / Math.max(1, n - 1), i);
    M.makeScale(s * q, s * q, s * q);
    M.setPosition(x, y, z);
    m.setMatrixAt(i, M);
    m.setColorAt(i, c.set(cols[i % cols.length]));
  }
  m.castShadow = true;
  return m;
}
const dome = (r, x, y, z = 0, q = [9, 5]) => {
  const g = new T.SphereGeometry(r, q[0], q[1], 0, TAU, 0, Math.PI / 2);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, z);
  return g;
};
const wheel = (() => {
  const tyre = turn(
      [
        [0.3, -0.13],
        [0.47, -0.14],
        [0.515, -0.11],
        [0.525, 0],
        [0.515, 0.11],
        [0.47, 0.14],
        [0.3, 0.13],
      ],
      36,
    ),
    lugs = [];
  for (let i = 0; i < 30; i++) lugs.push(at(box(0.05, 0.02, 0.24), 0, 0.525, 0, 0, i % 2 ? 0.4 : -0.4, 0));
  const L = lugs.map((g, i) => {
    const a = (i / 30) * TAU;
    g.rotateX(0);
    const q = new T.Matrix4().makeRotationZ(a);
    g.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI / 2));
    g.applyMatrix4(new T.Matrix4().makeRotationX(0));
    return g.applyMatrix4(q);
  });
  tyre.rotateX(Math.PI / 2);
  const t = join([tyre, ...L]);
  t.rotateY(Math.PI / 2);
  const hub = join([
    paint(at(can(0.3, 0.3, 0.2, 26), 0, 0, 0, 0, 0, Math.PI / 2), '#c9141b', 0.3),
    paint(at(can(0.2, 0.24, 0.24, 22), 0, 0, 0, 0, 0, Math.PI / 2), '#ffc917', 0.3),
    paint(at(can(0.09, 0.12, 0.34, 16), 0, 0, 0, 0, 0, Math.PI / 2), '#dfe4ea', 0.1, 1),
    ...Array.from({ length: 8 }, (_, i) =>
      paint(
        at(
          can(0.022, 0.022, 0.29, 6),
          0,
          Math.cos((i / 8) * TAU) * 0.165,
          Math.sin((i / 8) * TAU) * 0.165,
          0,
          0,
          Math.PI / 2,
        ),
        '#dfe4ea',
        0.1,
        1,
      ),
    ),
  ]);
  return [t, hub];
})();
// an outline like the top of a painted cupboard
const ogee = (w, h) => {
  const s = new T.Shape(),
    W = w / 2;
  s.moveTo(-W, 0);
  s.lineTo(W, 0);
  s.lineTo(W, h * 0.42);
  s.bezierCurveTo(W * 0.9, h * 0.42, W * 0.86, h * 0.62, W * 0.7, h * 0.6);
  s.bezierCurveTo(W * 0.5, h * 0.58, W * 0.5, h * 0.84, W * 0.3, h * 0.82);
  s.bezierCurveTo(W * 0.16, h * 0.82, W * 0.12, h, 0, h);
  s.bezierCurveTo(-W * 0.12, h, -W * 0.16, h * 0.82, -W * 0.3, h * 0.82);
  s.bezierCurveTo(-W * 0.5, h * 0.84, -W * 0.5, h * 0.58, -W * 0.7, h * 0.6);
  s.bezierCurveTo(-W * 0.86, h * 0.62, -W * 0.9, h * 0.42, -W, h * 0.42);
  s.closePath();
  return s;
};
const crownG = (w, h) => {
  const g = new T.ExtrudeGeometry(ogee(w, h), { depth: 0.05, bevelEnabled: false, curveSegments: 16 }),
    p = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
  return g;
};
const rim = (w, h, r, z) => {
  const pts = ogee(w, h)
    .getPoints(16)
    .map((p) => V(p.x, p.y, z))
    .slice(1);
  return pipe(pts, r, 6, 120);
};
let sides = null;
const sideM = (v) => {
    sides ||= [];
    return (sides[v] ||= enamel(B.side(620, 200, 2048, v)));
  },
  shared = {};

/* kind: which back. w wide, h the height of the back board */
export function truck(kind, w, h, px, v = 0, high = h > w) {
  const g = new T.Group(),
    y0 = 1.5,
    top = y0 + h,
    W = w / 2,
    len = 6.2,
    add = (geom, mat, x = 0, y = 0, z = 0, shadow = true) => {
      const m = new T.Mesh(geom, mat);
      m.position.set(x, y, z);
      m.castShadow = shadow;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
  g.userData.y0 = y0;
  g.userData.bh = h;
  const chrome = [],
    tint = [],
    dk = [];
  const bk = B.back(kind, w * 100, h * 100, px, high);
  g.userData.field = bk.field;
  g.userData.ink = bk.ink;
  const board = add(plane(w, h), enamel(bk.board), 0, y0 + h / 2, 0);
  g.userData.board = board;
  add(new T.BoxGeometry(w - 0.02, h, len), dark, 0, y0 + h / 2, -len / 2 - 0.02);
  const cw = w + 0.16,
    ch = 0.56,
    cr = add(
      crownG(cw, ch),
      [enamel(B.crown(kind, cw * 100, ch * 100, Math.round(px * 0.7))), chromeM],
      0,
      top - 0.01,
      -0.03,
    );
  cr.userData.crown = true;
  if (kind !== 'studio') chrome.push(at(rim(cw, ch, 0.02, 0.03), 0, top - 0.01, 0));
  const gh = 0.5,
    gm = enamel(B.gate(kind, w * 100, gh * 100, Math.round(px * 0.8)));
  add(plane(w, gh), gm, 0, y0 - 0.06 - gh / 2, 0.03);
  add(new T.BoxGeometry(w, gh + 0.02, 0.05), dark, 0, y0 - 0.06 - gh / 2, 0);
  const bm = (shared.bm ||= enamel(B.beam(300, 26, 1024, 0))),
    bu = add(box(w * 1.02, 0.26, 0.12, 0.02), bm, 0, 0.74, 0.1);
  void bu;
  add(
    plane(0.62, 0.17),
    (shared['plate' + kind] ||= enamel(
      B.plate({ studio: '* * * *', name: 'OK' }[kind] || 'STOP', 62, 17, 512),
    )),
    0,
    0.74,
    0.165,
  );
  // corner posts, rails, studs, all chromed
  for (const s of [-1, 1]) {
    chrome.push(at(can(0.045, 0.045, h + 0.52, 16), s * W, y0 + h / 2 - 0.26, 0.03));
    chrome.push(at(ball(0.075, 18, 12), s * W, top + 0.06, 0.03));
    chrome.push(at(can(0.02, 0.05, 0.1, 14), s * W, top + 0.15, 0.03));
    chrome.push(at(ball(0.035, 12, 8), s * W, top + 0.22, 0.03));
  }
  for (const y of [y0 + h, y0 - 0.03, y0 - 0.06 - gh])
    chrome.push(at(can(0.028, 0.028, w, 12), 0, y, 0.035, 0, 0, Math.PI / 2));
  const nx = Math.round(w / 0.155),
    ny = Math.round(h / 0.155);
  for (let i = 1; i < nx; i++)
    chrome.push(
      dome(0.018, -W + (w * i) / nx, y0 + h - 0.118, 0.004),
      dome(0.018, -W + (w * i) / nx, y0 + 0.118, 0.004),
    );
  for (let i = 1; i < ny; i++)
    for (const s of [-1, 1]) chrome.push(dome(0.018, s * (W - 0.118), y0 + (h * i) / ny, 0.004));
  // latches and chains
  for (const s of [-1, 1]) {
    tint.push(paint(at(box(0.07, 0.2, 0.05, 0.012), s * (W - 0.16), y0 - 0.05, 0.06), '#d8dde2', 0.15, 1));
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push([mix(s * (W - 0.12), s * 0.5, t), y0 - 0.62 - 0.32 * Math.sin(t * Math.PI) * 0.7, 0.2]);
    }
    for (let i = 0; i < 26; i++) {
      const t = (i + 0.5) / 26,
        X = mix(s * (W - 0.1), s * 0.42, t),
        Y = 0.6 - 0.17 * Math.sin(t * Math.PI);
      tint.push(
        paint(
          at(new T.TorusGeometry(0.022, 0.007, 6, 10), X, Y, 0.17, i % 2 ? Math.PI / 2 : 0, 0, 0.3 * s),
          '#cfd4da',
          0.18,
          1,
        ),
      );
      if (i % 4 === 2) {
        const L = [];
        for (let k = 0; k <= 12; k++) {
          const a = (k / 12) * TAU;
          L.push(
            new T.Vector2(
              Math.sin(a) ** 3 * 0.04,
              (0.8 * Math.cos(a) - 0.3 * Math.cos(2 * a) - 0.1 * Math.cos(3 * a)) * 0.045,
            ),
          );
        }
        tint.push(
          paint(
            at(
              new T.ExtrudeGeometry(new T.Shape(L), { depth: 0.012, bevelEnabled: false }),
              X,
              Y - 0.075,
              0.165,
            ),
            i % 8 === 2 ? '#d4121c' : '#ffc414',
            0.15,
            0.6,
          ),
        );
      }
    }
  }
  // lamps
  for (const s of [-1, 1]) {
    for (const [dx, m] of [
      [0.16, lampM],
      [0.4, amberM],
    ]) {
      const l = add(dome(0.075, 0, 0, 0, [20, 8]), m, s * (W - dx), 0.74, 0.165, false);
      l.scale.z = 0.5;
      chrome.push(at(ring(0.085, 0.014, 26, 8), s * (W - dx), 0.74, 0.165));
    }
  }
  // underneath
  dk.push(
    at(box(0.14, 0.2, len + 1.6), -0.45, 0.98, -len / 2),
    at(box(0.14, 0.2, len + 1.6), 0.45, 0.98, -len / 2),
    at(can(0.07, 0.07, w * 0.7, 12), 0, 0.55, -1.5, 0, 0, Math.PI / 2),
    at(ball(0.2, 16, 12), 0, 0.55, -1.5),
  );
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      dk.push(at(box(0.08, 0.025, 1.3 - i * 0.26), s * 0.62, 0.72 - i * 0.03, -1.5));
  const fm = (shared.flap ||= enamel(B.flap(60, 56, 256)));
  for (const s of [-1, 1]) add(plane(0.62, 0.56), fm, s * (W - 0.38), 0.44, -0.62);
  const ws = [];
  for (const [z, d] of [
    [-1.5, 1],
    [-6.9, 0],
  ])
    for (const s of [-1, 1])
      for (let k = 0; k <= d; k++) {
        const q = new T.Group();
        q.position.set(s * (W - 0.2 - k * 0.32), 0.53, z);
        q.add(new T.Mesh(wheel[0], rubber));
        if (!k) q.add(new T.Mesh(wheel[1], solidM));
        q.children.forEach((o) => {
          o.castShadow = true;
        });
        g.add(q);
        ws.push(q);
      }
  g.userData.wheels = ws;
  // the long sides, and a little cab beyond
  const sm = sideM(v);
  for (const s of [-1, 1]) {
    const m = add(plane(len, h), sm, s * (W + 0.005), y0 + h / 2, -len / 2 - 0.02);
    m.rotation.y = (s * Math.PI) / 2;
    for (let i = 0; i <= 5; i++)
      chrome.push(at(can(0.03, 0.03, h, 10), s * (W + 0.01), y0 + h / 2, -0.02 - (i * len) / 5));
    chrome.push(
      at(can(0.03, 0.03, len, 10), s * (W + 0.01), y0 + h, -len / 2, Math.PI / 2),
      at(can(0.03, 0.03, len, 10), s * (W + 0.01), y0, -len / 2, Math.PI / 2),
    );
    tint.push(
      paint(at(box(0.03, 0.3, len * 0.55, 0.01), s * (W - 0.04), 1.18, -3.9), '#ffc917', 0.3),
      paint(at(box(0.4, 0.4, 0.9, 0.03), s * (W - 0.3), 1.0, -3.6), '#c9141b', 0.25),
    );
  }
  tint.push(paint(at(box(w * 0.92, 1.9, 1.7, 0.1), 0, 1.95, -len - 1.05), '#ee4419', 0.25));
  {
    const dm = (shared.door ||= enamel(B.door(170, 190, 640)));
    for (const s of [-1, 1]) {
      const m = add(plane(1.7, 1.9), dm, s * (w * 0.46 + 0.012), 1.95, -len - 1.05);
      m.rotation.y = (s * Math.PI) / 2;
      chrome.push(
        at(box(0.05, 0.05, 0.9), s * (w * 0.46 + 0.03), 2.86, -len - 1.05),
        at(box(0.05, 0.05, 0.9), s * (w * 0.46 + 0.03), 2.16, -len - 1.05),
        at(box(0.05, 0.74, 0.05), s * (w * 0.46 + 0.03), 2.51, -len - 0.62),
        at(box(0.05, 0.74, 0.05), s * (w * 0.46 + 0.03), 2.51, -len - 1.48),
        at(can(0.012, 0.012, 0.5, 8), s * (w * 0.5 + 0.16), 2.8, -len - 1.8, 0, 0, Math.PI / 2),
        at(box(0.24, 0.4, 0.05, 0.02), s * (w * 0.5 + 0.42), 2.7, -len - 1.8),
      );
    }
  }
  const cab = add(crownG(w * 1.02, 0.75), sm, 0, Math.max(top - 0.2, 2.95), -len - 0.3);
  cab.castShadow = true;
  // bulbs along the top, tassels under every edge
  for (let q = 0; q < 4; q++) {
    const L = [];
    for (let i = q; i < 40; i += 4) {
      const t = i / 39,
        p = [mix(-W + 0.08, W - 0.08, t), y0 - 0.03, 0.075];
      L.push(at(ball(0.02, 8, 6), ...p));
    }
    add(join(L), bulbs[q], 0, 0, 0, false);
  }
  const nt = Math.round(w / 0.105);
  g.add(tassels(nt, (t) => [mix(-W + 0.06, W - 0.06, t), y0 - 0.56, 0.06], 0.95));
  g.add(
    tassels(Math.round(len / 0.14), (t, i) => [W + 0.05, y0 - 0.03, -0.1 - t * (len - 0.2)], 1.1),
    tassels(Math.round(len / 0.14), (t, i) => [-W - 0.05, y0 - 0.03, -0.1 - t * (len - 0.2)], 1.1),
  );
  // black plaits against the evil eye, as big as you can get them
  {
    const pl = tassels(2, (t, i) => [(i ? 1 : -1) * (W + 0.07), 0, 0.06, 1], 1, ['#101014', '#101014']);
    const M = new T.Matrix4();
    for (let i = 0; i < 2; i++) {
      M.makeScale(1.25, 3.1, 1.25);
      M.setPosition((i ? 1 : -1) * (W + 0.07), top - 0.02, 0.07);
      pl.setMatrixAt(i, M);
    }
    g.add(pl);
  }
  add(join(chrome), chromeM);
  add(join(tint), solidM);
  add(join(dk), dark);
  return g;
}
// a cheaper one coming the other way
export function oncoming(v, w, h) {
  const g = new T.Group(),
    fm = enamel(B.front(w * 100, (h + 1.4) * 100, 640, v)),
    H = h + 1.4,
    m = new T.Mesh(plane(w, H), fm);
  m.position.set(0, H / 2 + 0.7, 0);
  const body = new T.Mesh(new T.BoxGeometry(w * 0.98, h + 0.5, 7), dark);
  body.position.set(0, 1.25 + h / 2, -3.55);
  g.add(m, body);
  for (const s of [-1, 1]) {
    const q = new T.Mesh(plane(7, h), sideM((v + 1) % 3));
    q.position.set((s * w) / 2, 1.5 + h / 2, -3.6);
    q.rotation.y = (s * Math.PI) / 2;
    const l = new T.Mesh(dome(0.13, 0, 0, 0, [18, 8]), headM);
    l.position.set(s * w * 0.36, 1.32, 0.02);
    g.add(q, l);
    for (const z of [-0.9, -5.6]) {
      const k = new T.Mesh(wheel[0], rubber);
      k.position.set(s * (w / 2 - 0.2), 0.53, z);
      g.add(k);
    }
  }
  const c = new T.Mesh(crownG(w * 1.1, 0.7), [fm, chromeM]);
  c.position.set(0, H + 0.68, 0);
  g.add(
    c,
    tassels(24, (t) => [mix(-w / 2, w / 2, t), 0.82, 0.06], 1.2),
  );
  g.traverse((o) => {
    o.castShadow = true;
  });
  return g;
}

/* the studio's truck: a round black tanker with a cracked face, and a fuse for an exhaust */
export function bomber(w, h, px) {
  const g = truck('studio', w, h * (h > w ? 0.66 : 0.72), px, 2, h > w),
    big = h > w,
    top = 1.5 + h * (big ? 0.66 : 0.72),
    R = big ? w * 0.335 : w * 0.168,
    S = big ? w * 0.172 : w * 0.128,
    up = R * 0.8 + S * 0.82,
    D = bomb({ fine: 1.5 }),
    black = new T.MeshPhysicalMaterial({
      color: '#0b0b0e',
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      onBeforeCompile: calm,
      customProgramCacheKey: () => 'black',
    }),
    iv = new T.MeshPhysicalMaterial({ color: '#f4f0e6', roughness: 0.3, clearcoat: 1 }),
    or = new T.MeshPhysicalMaterial({ color: '#ff4a12', roughness: 0.24, clearcoat: 1 });
  g.children
    .filter((o) => o.userData.crown)
    .forEach((o) => {
      o.visible = false;
    });
  const b = new T.Group();
  b.position.set(0, top + up, -R * 1.02);
  b.scale.setScalar(R);
  const parts = {};
  for (const [k, m] of [
    ['body', black],
    ['cap', black],
    ['fuse', iv],
    ['star', iv],
    ['crack', iv],
  ]) {
    const o = (parts[k] = new T.Mesh(D[k], m));
    o.castShadow = true;
    b.add(o);
  }
  parts.crack.rotation.set(-0.25, -0.62, 0);
  parts.crack.scale.setScalar(1.002);
  // a proper cracked face: two eyes and a zigzag that lights up when it is honked at
  const face = [];
  for (const s of [-1, 1]) {
    const e = ball(0.13, 18, 12);
    e.scale(1, 1.5, 0.45);
    const a = s * 0.33,
      u = 0.12;
    e.rotateY(a);
    e.translate(Math.sin(a) * 0.97 * Math.cos(u), Math.sin(u) * 1.0, Math.cos(a) * 0.97 * Math.cos(u));
    face.push(e);
  }
  const fc = new T.Mesh(join(face), iv);
  b.add(fc);
  parts.face = fc;
  const zig = [
    [-0.34, -0.26],
    [-0.2, -0.4],
    [-0.07, -0.24],
    [0.07, -0.42],
    [0.2, -0.24],
    [0.34, -0.38],
  ].map(([x, y]) => V(x, y, Math.sqrt(1 - x * x - y * y) + 0.004));
  const mouth = new T.Mesh(
    join(
      zig.slice(1).map((p, i) => pipe([zig[i], zig[i].clone().lerp(p, 0.5).setLength(1.006), p], 0.03, 7, 6)),
    ),
    iv.clone(),
  );
  mouth.material.emissive = new T.Color('#ff5a1f');
  mouth.material.emissiveIntensity = 0;
  b.add(mouth);
  parts.mouth = mouth;
  const discs = new T.Mesh(at(can(R * 1.42, R * 1.42, 0.06, 60), 0, 0, 0, Math.PI / 2), iv),
    d2 = new T.Mesh(at(can(R * 1.26, R * 1.26, 0.07, 60), 0, 0, 0.01, Math.PI / 2), or);
  for (const o of [discs, d2]) {
    o.position.set(0, top + up, -R * 1.5);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
  }
  g.add(b);
  g.userData.bomb = b;
  g.userData.parts = parts;
  g.userData.end = D.end.clone();
  lettersOn(g, w, top, S);
  {
    const m = enamel(B.fizzboard(512));
    m.transparent = false;
    m.alphaTest = 0.5;
    m.side = T.DoubleSide;
    const H = big ? w * 0.3 : w * 0.27,
      f = new T.Mesh(at(plane(H * 0.77, H), 0, H * 0.47, 0), m),
      q = new T.Group();
    f.castShadow = true;
    q.add(f);
    q.position.set(big ? w * 0.375 : w * 0.385, top, -0.3);
    g.add(q);
    g.userData.fizz = q;
  }
  return g;
}
// the letters the studio is working on, in a row at the bomb's feet
function lettersOn(g, w, top, S) {
  const out = [];
  [...'CATER'].forEach((ch, i) => {
    const b = B.crate(ch, i > 2),
      m = new T.Mesh(box(S, S, S * 0.7, S * 0.12, 3), solidM),
      f = new T.Mesh(plane(S * 0.8, S * 0.8), enamel(b));
    paint(m.geometry, i > 2 ? '#ffb81c' : '#fbfaf2', 0.25);
    f.position.z = S * 0.352;
    const q = new T.Group();
    q.add(m, f);
    q.traverse((o) => {
      o.castShadow = true;
    });
    q.userData = { i, S };
    g.add(q);
    out.push(q);
  });
  g.userData.letters = out;
  g.userData.top = top;
  return g;
}
