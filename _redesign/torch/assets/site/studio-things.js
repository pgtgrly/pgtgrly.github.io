/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands in the studio's room: stones with letters, the black ball with a wick, a small wall of loose stones, and a blue penguin.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { Wall } from './wall.js';
import { block, both, egg, limb, merge, sculpt, stone } from './clay.js';
import { dice } from './pattern.js';
import { panel, solid } from './panel.js';
import { font } from './faces.js';

const rgb = (h) => new T.Color(h).convertSRGBToLinear().toArray();
const STONE = [0.52, 0.42, 0.28];

/* Letters, each cut into a stone of its own and gilded. Gives the stones in one group, their feet on y = 0 and their faces at z = 0. */
export function lettered(look, text, size, { small, room }) {
  const n = text.length;
  const wide = n * size;
  const h = size * 1.06;
  const s = sheet(
    look,
    (k) => {
      const w = new Wall(wide, h, k);
      w.deep = true;
      const c = w.cut;
      c.fillStyle = '#f00';
      c.textAlign = 'center';
      [...text].forEach((letter, i) => {
        c.save();
        c.translate((i + 0.5) * size, h * 0.2);
        c.scale(1, -1);
        const px = 100;
        c.scale(1 / px, 1 / px);
        c.font = font(size * 0.86 * px);
        c.lineJoin = 'round';
        c.strokeStyle = '#f00';
        c.lineWidth = size * 0.069 * px;
        c.fillText(letter, 0, 0);
        c.strokeText(letter, 0, 0);
        c.restore();
      });
      c.fillStyle = '#0f0';
      for (let i = 1; i < n; i++) c.fillRect(i * size - 0.0045, 0, 0.009, h);
      return w;
    },
    { seed: 61, kept: 1, gold: 1, soot: 0, deep: 0.0085 },
    { first: 160, full: small ? 420 : 560, room },
  );
  const group = new T.Group();
  const face = panel(s, {
    origin: [0, 0, 0],
    across: [1, 0, 0],
    up: [0, 1, 0],
    small,
    relief: 0.03,
    // A line of fire runs through the gilding as the flame passes.
    extra: {
      end: `float innerEdge=smoothstep(.0025,.007,-s.x);
        float edgeFire=.19*innerEdge+leaf*(.30+.44*exp(-12.*abs(P.x-uTorch.x)));
        o+=vec3(1.,.63,.22)*edgeFire*smoothstep(0.,.45,uFire.r);`,
    },
  });
  const blocks = solid(
    merge(
      Array.from({ length: n }, (_, i) => stone(i * size + 0.004, 0, -0.2, size - 0.008, h, 0.198, STONE)),
    ),
    { shine: 0.02 },
  );
  group.add(face, blocks);
  return {
    group,
    wide,
    h,
    put(x, y, z) {
      face.material.uniforms.uO.value.set(x, y, z);
      blocks.position.set(x, y, z);
    },
  };
}

/* The black ball: glazed, cracked across its face, on a stand of four legs, with a linen wick; and behind it the orange disc in its pale ring that the studio signs with. */
const R = 0.155;
export function bomb(foot) {
  const group = new T.Group();
  const ball = new T.SphereGeometry(R, 72, 56);
  const pos = ball.getAttribute('position');
  const col = new Float32Array(pos.count * 3);
  // the crack runs down the face from the top, with two side shoots
  const line = [
    [0.03, 0.96],
    [-0.05, 0.62],
    [0.07, 0.4],
    [-0.09, 0.1],
    [0.03, -0.12],
    [-0.05, -0.4],
  ];
  const more = [
    [
      [0.07, 0.4],
      [0.3, 0.26],
      [0.36, 0.1],
    ],
    [
      [-0.09, 0.1],
      [-0.33, 0.02],
      [-0.4, -0.16],
    ],
  ];
  const near = (x, y, l) => {
    let d = 9;
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]];
      const t = Math.min(
        1,
        Math.max(
          0,
          ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) /
            ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2),
        ),
      );
      d = Math.min(d, Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t));
    }
    return d;
  };
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = [pos.getX(i) / R, pos.getY(i) / R, pos.getZ(i) / R];
    const d = z > 0 ? Math.min(near(x, y, line), ...more.map((l) => near(x, y, l))) : 9;
    const k = Math.max(0, 1 - d / 0.055);
    col.set([0.012 + 0.9 * k, 0.011 + 0.34 * k, 0.012 + 0.08 * k], i * 3);
  }
  ball.setAttribute('color', new T.BufferAttribute(col, 3));
  const black = solid(ball, { shine: 1.5, tight: 90, grain: 0.4 });
  black.position.y = foot + R * 1.02;
  const wood = rgb('#5b3a1e');
  const legs = [-1, 1].flatMap((x) =>
    [-1, 1].map((z) => stone(x * 0.12 - 0.014, 0, z * 0.1 - 0.014, 0.028, foot + 0.02, 0.028, wood)),
  );
  const stand = solid(
    merge([
      ...legs,
      stone(-0.15, foot - 0.03, -0.12, 0.3, 0.035, 0.24, wood),
      stone(-0.13, foot * 0.35, 0.088, 0.26, 0.022, 0.02, wood),
      stone(-0.13, foot * 0.35, -0.108, 0.26, 0.022, 0.02, wood),
    ]),
    { shine: 0.05 },
  );
  const wick = new T.CatmullRomCurve3(
    [
      [0, foot + R * 1.95, 0],
      [0.02, foot + R * 2.3, 0.01],
      [0.075, foot + R * 2.55, 0.02],
      [0.07, foot + R * 2.95, 0.0],
    ].map((p) => new T.Vector3(...p)),
  );
  const tube = (r, t, tone) => {
    const g = new T.TubeGeometry(wick, 24, r, 8);
    const c = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < c.length; i += 3) c.set(tone, i);
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    return g;
  };
  const cord = solid(tube(0.009, 24, rgb('#e8dcc0')), { shine: 0.02 });
  // the disc and its ring, standing just behind
  const round = (a, b, tone, z) => {
    const g = new T.RingGeometry(a, b, 64, 1);
    const c = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < c.length; i += 3) c.set(tone, i);
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    const m = solid(g, { shine: 0.12, side: T.DoubleSide, casts: false });
    m.position.set(0, 0, z);
    return m;
  };
  const disc = round(0, R * 1.72, [1, 0.42, 0.07], 0);
  const ring = round(R * 1.72, R * 2.0, rgb('#f4f0e6'), 0);
  const plate = new T.Group();
  plate.position.set(0, foot + R * 1.25, -0.24);
  plate.add(disc, ring);
  group.add(black, stand, cord, plate);
  let down = 0;
  return {
    group,
    black,
    cord,
    wick,
    top: foot + R * 2.95,
    middle: foot + R,
    /* after the bang the stand goes over one way and the disc lies down the other */
    fall() {
      down = 0.001;
    },
    step(dt) {
      if (!down || down > 1) return;
      down = Math.min(1.001, down + dt * 1.35);
      const k = Math.min(1, down);
      const e = k < 0.8 ? (k / 0.8) ** 2 : 1 - 0.035 * Math.sin(((k - 0.8) / 0.2) * Math.PI);
      stand.rotation.z = 1.52 * e;
      stand.position.set(0.1 * e, 0.12 * Math.sin(Math.PI * e), 0.12 * e);
      plate.rotation.x = -1.54 * e;
      plate.position.set(-0.1 * e, (foot + R * 1.25) * (1 - e) + 0.02, -0.24 + 0.52 * e);
    },
  };
}

/* The spark: six short arms like an asterisk, pale, turning slowly. No flashing. */
export function spark() {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      uT: { value: 0 },
      uOn: { value: 0 },
      uAt: { value: new T.Vector3() },
      uSize: { value: 0.16 },
    },
    vertexShader:
      'varying vec2 vU;uniform vec3 uAt;uniform float uSize;void main(){vU=uv*2.-1.;vec4 c=viewMatrix*vec4(uAt,1.);c.xy+=position.xy*uSize;c.z+=.04;gl_Position=projectionMatrix*c;}',
    fragmentShader:
      'varying vec2 vU;uniform float uT,uOn;void main(){float a=atan(vU.y,vU.x)+uT*.7,r=length(vU);float k=abs(fract(a/6.28318*6.+.5)-.5)/6.*6.28318*r;float arm=smoothstep(.075,.03,k)*smoothstep(.82+.06*sin(uT*7.),.6,r);float g=exp(-r*r*7.)*.5;vec3 c=vec3(1.,.93,.8)*arm*3.+vec3(1.,.5,.15)*g;gl_FragColor=vec4(c*uOn*smoothstep(1.,.8,r),1.);}',
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return mesh;
}

/* A short wall of loose stones with plaster over it, that hides the last letters. fall() brings it down. */
export function falseWall(w, h, deep = 0.12) {
  const r = dice(31);
  const rows = 4;
  const parts = [];
  for (let j = 0; j < rows; j++) {
    const cuts = [0];
    while (cuts.at(-1) < w - 0.09) cuts.push(Math.min(w, cuts.at(-1) + 0.1 + r() * 0.13));
    if (w - cuts.at(-2) < 0.08) cuts.splice(-2, 1);
    for (let i = 1; i < cuts.length; i++)
      parts.push({
        x: (cuts[i - 1] + cuts[i]) / 2,
        y: ((j + 0.5) * h) / rows,
        w: cuts[i] - cuts[i - 1],
        h: h / rows,
      });
  }
  const g = stone(-0.5, -0.5, -0.5, 1, 1, 1, [1, 1, 1]);
  const base = solid(g, { shine: 0.02 });
  const mesh = new T.InstancedMesh(base.geometry, base.material, parts.length);
  mesh.layers.enable(1);
  mesh.frustumCulled = false;
  const o = new T.Object3D();
  const c = new T.Color();
  for (const p of parts)
    Object.assign(p, {
      px: p.x,
      py: p.y,
      pz: -deep / 2,
      vx: 0,
      vy: 0,
      vz: 0,
      r: new T.Euler(),
      s: [0, 0, 0],
      still: true,
    });
  const put = () =>
    parts.forEach((p, i) => {
      o.position.set(p.px, p.py, p.pz);
      o.rotation.copy(p.r);
      o.scale.set(p.w - 0.006, p.h - 0.006, deep);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.setRGB(...STONE.map((t) => t * (1.0 + 0.3 * Math.sin(i * 7.7)))));
    });
  put();
  return {
    mesh,
    down: false,
    /* from: where the bang is, in the wall's own metres. ground: where the floor is below it */
    fall(from, ground) {
      this.down = true;
      this.ground = ground;
      for (const p of parts) {
        const [dx, dy, dz] = [p.px - from[0], p.py - from[1], 0.35];
        const l = Math.hypot(dx, dy, dz);
        const k = 1.5 / (0.35 + l);
        Object.assign(p, {
          vx: (dx / l) * k + (r() - 0.5) * 0.8,
          vy: (dy / l) * k + 0.7 + r() * 0.8,
          vz: 0.6 + r() * 1.3,
          s: [r() * 9 - 4.5, r() * 9 - 4.5, r() * 9 - 4.5],
          still: false,
        });
      }
    },
    /* everything where it ends up, at once */
    settle(ground) {
      this.fall([w / 2, h / 2], ground);
      for (let i = 0; i < 90; i++) this.step(0.03);
    },
    step(dt) {
      if (!this.down) return;
      let any = false;
      for (const p of parts) {
        if (p.still) continue;
        any = true;
        p.vy -= 9.8 * dt;
        p.px += p.vx * dt;
        p.py += p.vy * dt;
        p.pz = Math.max(p.pz + p.vz * dt, -deep / 2);
        p.r.x += p.s[0] * dt;
        p.r.y += p.s[1] * dt;
        p.r.z += p.s[2] * dt;
        const floor = this.ground + Math.min(p.h, deep) / 2;
        if (p.py < floor) {
          p.py = floor;
          p.vy = Math.abs(p.vy) > 0.9 ? -p.vy * 0.24 : 0;
          p.vx *= 0.55;
          p.vz *= 0.55;
          p.s = p.s.map((q) => q * 0.4);
          if (!p.vy) {
            p.still = true;
            p.r.x = Math.round(p.r.x / (Math.PI / 2)) * (Math.PI / 2);
            p.r.z = Math.round(p.r.z / Math.PI) * Math.PI;
          }
        }
      }
      if (any) {
        put();
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

/* A small penguin of blue glaze, the kind of thing people were given for company. */
export function penguin() {
  const [blue, pale, beak, ink] = ['#3d9fd6', '#e3f0ea', '#f0a23c', '#0e1a26'].map(rgb);
  const g = sculpt(
    [
      [egg(0, 0.13, 0, 0.082, 0.125, 0.074), 0, blue],
      [egg(0, 0.255, 0.004, 0.06, 0.06, 0.058), 0.03, blue],
      [egg(0, 0.12, 0.03, 0.062, 0.1, 0.056), 0.006, pale],
      [both((q) => egg(q * 0.024, 0.262, 0.04, 0.024, 0.026, 0.02)), 0.004, pale],
      [both((q) => egg(q * 0.024, 0.266, 0.059, 0.0085, 0.01, 0.005)), 0, ink],
      [limb([0, 0.247, 0.05], [0, 0.24, 0.084], 0.014, 0.004), 0.004, beak],
      [both((q) => limb([q * 0.072, 0.19, 0.0], [q * 0.108, 0.09, 0.012], 0.018, 0.011)), 0.01, blue],
      [both((q) => egg(q * 0.036, 0.012, 0.034, 0.03, 0.013, 0.045)), 0.006, beak],
      [block(0, 0.0, 0.012, 0.075, 0.008, 0.07, 0.006), 0.004, blue],
    ],
    { min: [-0.14, -0.012, -0.1], max: [0.14, 0.33, 0.11], cell: 0.0058 },
  );
  return solid(g, { shine: 0.9, tight: 55, grain: 0.5 });
}

/* smoke and stone dust that comes off the bang and hangs in the light */
export function puff(n = 34) {
  const g = new T.PlaneGeometry(1, 1);
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uT: { value: 9 },
      uAt: { value: new T.Vector3() },
      uLit: { value: new T.Vector3(1, 0.6, 0.3) },
    },
    vertexShader:
      'attribute vec4 aD;varying vec2 vU;varying float vA;uniform float uT;uniform vec3 uAt;void main(){vU=uv*2.-1.;float t=uT*(.7+.5*aD.w);float go=1.-exp(-t*2.2);vec3 c=uAt+aD.xyz*go*.95+vec3(0.,.06*t,.0);vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*(.16+.62*go)*(.7+.6*aD.w);vA=smoothstep(0.,.08,uT)*exp(-uT*.75);gl_Position=projectionMatrix*v;}',
    fragmentShader:
      'varying vec2 vU;varying float vA;uniform vec3 uLit;void main(){float r=dot(vU,vU);gl_FragColor=vec4(uLit,exp(-r*3.2)*smoothstep(1.,.5,r)*vA*.34);}',
  });
  const r = dice(4);
  const d = new Float32Array(n * 4).map((_, i) => (i % 4 === 3 ? r() : (r() - 0.5) * 1.7));
  const mesh = new T.InstancedMesh(g, m, n);
  g.setAttribute('aD', new T.InstancedBufferAttribute(d, 4));
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return mesh;
}
