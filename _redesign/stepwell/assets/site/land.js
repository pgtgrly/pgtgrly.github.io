/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands round the rim: trees with real leaves on them, pavilions, dry grass.
import * as T from './kit/three.min.js';
import { stuff } from './kit/look.js';
import { mix, smooth, clamp, fbm, rng, TAU } from './kit/shape.js';
import { V, at, box, can, turn, join, mesh, Many, sheet, rock, drawn } from './kit/geo.js';
import { tree, thinStuff, blade } from './kit/nature.js';
import { R, U, HEAD } from './well.js';
import { still, bare } from './lighter.js';

// one twig: a stalk with a row of narrow leaves on each side, the way a neem grows
const twig = (r) =>
  drawn(512, 512, (x, W, H) => {
    x.clearRect(0, 0, W, H);
    x.lineCap = 'round';
    const leaf = (px, py, a, l, w, c) => {
      x.save();
      x.translate(px, py);
      x.rotate(a);
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(l * 0.25, -w * 1.1, l * 0.7, -w * 0.9, l, l * 0.06);
      x.bezierCurveTo(l * 0.72, w * 0.75, l * 0.25, w * 0.8, 0, 0);
      x.fillStyle = c;
      x.fill();
      x.strokeStyle = 'rgba(235,240,190,.35)';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(l * 0.5, -w * 0.12, l * 0.96, l * 0.05);
      x.stroke();
      x.restore();
    };
    for (const [bx, ang, len, n] of [
      [256, 0, 486, 11],
      [250, -0.62, 330, 7],
      [262, 0.66, 330, 7],
    ]) {
      x.save();
      x.translate(bx, H - 4 - (ang ? 70 : 0));
      x.rotate(ang);
      x.strokeStyle = '#6b6a35';
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(10, -len * 0.5, 0, -len * 0.93);
      x.stroke();
      for (let i = 0; i < n; i++) {
        const t = (i + 0.8) / n,
          y = -len * t * 0.92,
          l = (ang ? 74 : 104) * (1.05 - 0.5 * t) * (0.85 + r() * 0.3);
        for (const s of [-1, 1])
          leaf(
            4 * Math.sin(t * 3),
            y,
            s > 0 ? -0.55 - 0.5 * t + (r() - 0.5) * 0.25 : Math.PI + 0.55 + 0.5 * t + (r() - 0.5) * 0.25,
            l,
            l * 0.17,
            `hsl(${74 + r() * 26} ${42 + r() * 18}% ${34 + r() * 24}%)`,
          );
      }
      x.restore();
    }
  });

export function* land(w) {
  const { look, scene } = w,
    r = rng(21),
    D = w.detail,
    tile = w.tile,
    mat = w.stoneMat;
  const lie = (w.land = (x, z) => {
      const m = Math.max(Math.abs(x), Math.abs(z)),
        k = smooth(R + 3, R + 26, m);
      return (
        (fbm(x * 0.05, 0, z * 0.05) * 1.6 + 0.5) * k + fbm(x * 0.013, 3, z * 0.013) * 9 * smooth(60, 200, m)
      );
    }),
    L = [],
    O = 260;
  for (let s = 0; s < 4; s++)
    L.push(
      sheet(48, 34, (u, v) => {
        const d = R + Math.pow(v, 3) * O,
          x = (u * 2 - 1) * d,
          p = [
            [x, -d],
            [d, x],
            [-x, d],
            [-d, -x],
          ][s];
        return [p[0], v ? lie(...p) : 0, p[1]];
      }),
    );
  const earth = look.tile({
    size: 512,
    bump: 0.7,
    height: 'h=.02*tf(p,8.);grains(p,40.,.4,.5,.5,h,id);grains(p,15.,.12,.5,.6,h,id);',
    colour:
      'c=mix(vec3(.45,.34,.21),vec3(.62,.49,.32),tf(p,6.));if(id.x>0.)c=mix(c,vec3(.45,.36,.27)*(.5+id.y),.6);rough=.95;',
  });
  // near the rim the ground is paved
  const ground = mesh(
    join(L),
    stuff(earth, {
      map: 'flat',
      scale: 0.16,
      vary: 0.3,
      head: HEAD,
      uniforms: U,
      extra: `float m=max(abs(W.x),abs(W.z)),pv=smoothstep(${R + 3.6},${R + 2.4},m+1.2*wn(W*.7));vec2 f=abs(fract(vec2(W.x/1.7+.5*mod(floor(W.z/1.1),2.),W.z/1.1))-.5);float j=smoothstep(.47,.49,max(f.x*1.02,f.y));c=mix(c,vec3(.52,.40,.27)*(.75+.5*hs(floor(vec2(W.x/1.7+.5*mod(floor(W.z/1.1),2.),W.z/1.1))))*(1.-.55*j),pv);c*=1.-.4*uWet;c=mix(c,vec3(.10,.15,.035)*(.7+h),uGreen*smoothstep(.3,.6,wn(W*.4)));`,
      key: 'land',
    }),
    { cast: false },
  );
  ground.userData.noMirror = true;
  scene.add(ground);
  yield;

  /* a low wall, and a small pavilion on each corner */
  const par = [];
  for (let s = 0; s < 4; s++)
    for (let i = -7; i <= 7; i++) {
      if (Math.abs(i) < 1 && s === 2) continue;
      const x = i * 3.1,
        p = [
          [x, -R - 0.55],
          [R + 0.55, x],
          [x, R + 0.55],
          [-R - 0.55, x],
        ][s];
      par.push(
        at(
          box(3.06, 0.42, 0.62, 0.05, 1),
          p[0],
          0.21 + (r() - 0.5) * 0.03,
          p[1],
          0,
          (s % 2 ? Math.PI / 2 : 0) + (r() - 0.5) * 0.01,
        ),
      );
    }
  const post = join([
      at(box(0.5, 0.34, 0.5, 0.03, 1), 0, 0.17, 0),
      at(
        turn(
          [
            [0.2, 0.34],
            [0.24, 0.42],
            [0.17, 0.5],
            [0.16, 1.7],
            [0.21, 1.78],
            [0.17, 1.86],
            [0.26, 2.0],
            [0.3, 2.1],
          ],
          12,
        ),
        0,
        0,
        0,
      ),
      at(box(0.62, 0.16, 0.62, 0.03, 1), 0, 2.16, 0),
    ]),
    kiosk = [at(box(4.6, 0.5, 4.6, 0.06, 1), 0, 0.25, 0), at(box(4.1, 0.3, 4.1, 0.05, 1), 0, 0.62, 0)];
  for (const a of [-1, 0, 1])
    for (const b of [-1, 0, 1]) if (a || b) kiosk.push(at(post.clone(), a * 1.6, 0.76, b * 1.6));
  for (let q = 0; q < 4; q++)
    kiosk.push(
      at(
        sheet(20, 3, (u, v) => {
          const d = 1.8 + v * 0.85;
          return [(u * 2 - 1) * d, 3.2 - v * 0.38, d];
        }),
        0,
        0,
        0,
        0,
        (q * Math.PI) / 2,
      ),
    );
  kiosk.push(
    at(box(3.9, 0.34, 3.9, 0.04, 1), 0, 3.17, 0),
    at(can(1.72, 1.8, 0.42, 28), 0, 3.5, 0),
    at(
      turn(
        [
          [1.86, 0],
          [1.8, 0.1],
          [1.78, 0.5],
          [1.62, 1.0],
          [1.28, 1.48],
          [0.8, 1.82],
          [0.36, 1.98],
          [0.4, 2.06],
          [0.14, 2.14],
          [0.2, 2.32],
          [0.1, 2.46],
          [0.05, 2.7],
          [0.001, 2.95],
        ],
        32,
      ),
      0,
      3.7,
      0,
    ),
  );
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    kiosk.push(at(box(0.05, 0.06, 1.0, 0.02, 1), Math.sin(a) * 1.35, 4.95, Math.cos(a) * 1.35, 0.95, a));
  }
  const pavilion = join(kiosk);
  for (const [x, z, s] of [
    [-22.6, -29, 1.15],
    [22.6, -29, 1.15],
    [-29, 6, 1.1],
    [29, 26, 1.1],
  ]) {
    const m = mesh(pavilion, mat);
    m.position.set(x, lie(x, z) - 0.1, z);
    m.scale.setScalar(s);
    scene.add(m);
    still(w, m);
  }
  const wall = mesh(join(par), mat);
  scene.add(wall);
  still(w, wall);
  yield;

  /* trees: the wood grows by dividing, and every twig on it is a small card cut to the shape of its leaves */
  const tex = twig(r),
    bark = stuff(tile, { scale: 0.7, tint: [0.42, 0.4, 0.36], local: true, key: 'bark' }),
    u = { uGreen: U.uGreen, tLeaf: { value: tex } },
    leafM = (w.leafMat = thinStuff(w.wind, {
      sway: 0.06,
      vary: 0.22,
      rough: 0.5,
      back: 1.25,
      colours: false,
      uniforms: u,
      head: 'uniform float uGreen;uniform sampler2D tLeaf;',
      cut: 'vec4 lt=texture2D(tLeaf,vL);if(lt.a<.42)discard;diffuseColor.rgb*=lt.rgb*lt.rgb*1.5;diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.12,.98,.72),diffuseColor.rgb*vec3(.6,1.02,.5),uGreen);',
      key: 'twig',
    })),
    depth = new T.MeshDepthMaterial({
      depthPacking: T.RGBADepthPacking,
      map: tex,
      alphaTest: 0.42,
      side: T.DoubleSide,
    });
  const card = (across, along) =>
    sheet(across, along, (a, b) => {
      const x = a - 0.5;
      return [x * (0.92 - 0.1 * b), b * (1 - 0.16 * b), -0.3 * b * b - Math.abs(x) * 0.22];
    });
  const crown = (t, n, fold, { size = [0.8, 1.5], loose = 0.5, flat = 0, seed = 5 } = {}) => {
    const q = rng(seed),
      m = new Many(card(...fold), leafM, n, { colours: true }),
      c = V(),
      hi = t.tips.reduce((a, p) => Math.max(a, p[0].y), 0);
    for (const p of t.tips) c.add(p[0]);
    c.multiplyScalar(1 / t.tips.length);
    for (let i = 0; i < n; i++) {
      const [p, d] = t.tips[Math.floor(q() * t.tips.length)],
        a = q() * TAU,
        s = mix(size[0], size[1], q()),
        ox = p.x - c.x,
        oz = p.z - c.z,
        l = Math.hypot(ox, oz) || 1,
        out = clamp(Math.hypot(ox, p.y - c.y, oz) / 5),
        up = clamp(((p.y - c.y) / (hi - c.y)) * 0.5 + 0.5);
      const dx = (ox / l) * 0.7 + Math.cos(a) * 0.7 + d.x * 0.5,
        dz = (oz / l) * 0.7 + Math.sin(a) * 0.7 + d.z * 0.5,
        dy = flat ? (q() - 0.4) * 0.3 : 0.35 - q() * 0.9; // the stalk points out and droops; the card faces up
      m.aim(
        p.x + (q() - 0.5) * loose,
        p.y + (q() - 0.5) * loose,
        p.z + (q() - 0.5) * loose,
        dx * 0.25,
        1,
        dz * 0.25,
        s,
        dx,
        dy,
        dz,
      );
      const v = mix(0.42, 1.12, out * 0.55 + up * 0.45) * mix(0.85, 1.15, q());
      m.tint(i, new T.Color(v * mix(1, 1.12, up), v, v * 0.8));
    }
    m.done().mesh.computeBoundingSphere();
    return m.mesh;
  };
  const neem = tree({
      seed: 11,
      height: 10,
      girth: 0.44,
      levels: 5,
      spread: 0.52,
      up: 0.16,
      split: [2, 3],
      twist: 0.8,
      bare: 0.3,
    }),
    thorn = tree({
      seed: 6,
      height: 7,
      girth: 0.26,
      levels: 4,
      spread: 0.98,
      up: 0.02,
      split: [3, 4],
      twist: 0.6,
      bare: 0.34,
    });
  bare(neem.wood, 0.03);
  bare(thorn.wood, 0.03);
  yield;
  const cn = crown(neem, Math.round(5200 * D), [2, 1], { size: [0.9, 1.7], loose: 0.9 }),
    ct = crown(thorn, Math.round(3000 * D), [1, 1], { size: [0.5, 1], loose: 0.6, flat: 1, seed: 8 });
  yield;
  const plant = (t, c, x, z, s, q, near = false) => {
    const o = new T.Group(),
      k = new T.InstancedMesh(c.geometry, c.material, 1);
    k.instanceMatrix = c.instanceMatrix;
    k.instanceColor = c.instanceColor;
    k.count = c.count;
    k.castShadow = near;
    k.receiveShadow = true;
    k.customDepthMaterial = depth;
    const wood = mesh(t.wood, bark);
    o.add(wood, k);
    o.position.set(x, lie(x, z) - 0.1, z);
    o.rotation.y = q;
    Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
    scene.add(o);
    still(w, wood);
    still(w, k, c.boundingSphere);
  };
  plant(neem, cn, -33, -40, 1.2, 0.6);
  plant(neem, cn, 13, -50, 1.05, 2.4);
  plant(neem, cn, 41, -34, 1.25, 4.2);
  plant(neem, cn, -31, 30, 1.2, 5.3, true);
  for (const [x, z, s, q] of [
    [-9, -46, 1, 0],
    [30, -45, 1.2, 1.9],
    [-50, -58, 1.3, 4],
    [2, -72, 1.4, 1],
    [56, -70, 1.4, 3],
    [-24, -76, 1.2, 2],
    [-44, 6, 1.2, 1],
    [44, 40, 1.2, 0],
    [74, -46, 1.5, 5],
    [-78, -40, 1.5, 3],
  ])
    plant(thorn, ct, x, z, s, q);
  yield;
  // dry grass: whole tufts by the rim, a few straws each further out
  const straw = thinStuff(w.wind, {
      color: '#a59360',
      sway: 0.16,
      vary: 0.3,
      uniforms: { uGreen: U.uGreen },
      head: 'uniform float uGreen;',
      cut: 'diffuseColor.rgb*=.4+.7*vL.y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.24,.04)*(.5+vL.y),uGreen);',
    }),
    n = Math.round(2000 * D),
    tuft = (blades, bends) =>
      new Many(
        join(
          Array.from({ length: blades }, (_, i) =>
            at(
              blade(0.035 * (bends < 2 ? 1.6 : 1), 0.5, bends),
              (r() - 0.5) * 0.3,
              0,
              (r() - 0.5) * 0.3,
              0,
              i * 0.9,
              0,
              0.6 + r() * 0.6,
            ),
          ),
        ),
        straw,
        n,
        { shadow: false },
      ),
    near = tuft(7, 2),
    away = tuft(4, 1),
    grass = new T.Group();
  for (let i = 0; i < n; i++) {
    const a = r() * TAU,
      d = R + 3.4 + Math.pow(r(), 2) * 60,
      x = Math.cos(a) * d * 1.35,
      z = Math.sin(a) * d * 1.35;
    if (Math.max(Math.abs(x), Math.abs(z)) < R + 3) continue;
    (d < R + 15 ? near : away).put(x, lie(x, z), z, 0, r() * 6, 0, 0.4 + r() * 0.6);
  }
  grass.add(near.done().mesh, away.done().mesh);
  for (const m of grass.children) m.userData.noMirror = true;
  scene.add(grass);
  const rocks = new Many(rock(3, 2), mat, 60);
  for (let i = 0; i < 60; i++) {
    const a = r() * TAU,
      d = 38 + r() * 60,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      s = 0.3 + r() * r() * 1.7;
    rocks.put(x, lie(x, z), z, r(), r() * 6, 0, s);
  }
  rocks.mesh.castShadow = false;
  scene.add(rocks.done().mesh);
  still(w, rocks.mesh);
  w.every((dt, u) => (grass.visible = rocks.mesh.visible = ground.visible = u < 2.2 || u > 8.5)); // from down in the well you don't see the ground above
}
