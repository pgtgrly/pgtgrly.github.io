/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The desk and what lies on it, the cover, and dust in the lamplight.
import { look, scene, PW, PH, tight, phone } from './lamp.js';
import * as T from './kit/three.min.js';
import { stuff } from './kit/look.js';
import { PI } from './page.js';
import { drawn, box, join, paint, at, can, pipe, V } from './kit/geo.js';
import { rng, TAU } from './kit/shape.js';
import { cut } from './leaves.js';
import { card, smoothed, strip } from './paper.js';
import { bare } from './stock.js';
import { ink, write } from './kit/strokes.js';
import words from './words.js';

/* the desk */
const wood = look.tile({
  size: phone ? 512 : 1024,
  bump: 0.5,
  head: '',
  height:
    'float b=floor(p.y*3.),y=fract(p.y*3.);float r=tf(p+b*.37,3.);float g=tn(vec2(p.x*5.+b*3.,p.y*230.),230.);float s=.5+.5*sin((y+r*.55)*26.+b*9.);float gap=smoothstep(.0,.012,min(y,1.-y));h=.5+.03*(g-.5)+.012*s;h*=mix(.45,1.,gap);id=vec3(s,r,b);',
  colour:
    'float f=tn(vec2(p.x*7.+id.z*5.,p.y*300.),300.);float y=fract(p.y*3.);c=mix(vec3(.135,.060,.028),vec3(.30,.145,.066),id.x*.42+.40*f+.18*id.y);c*=.80+.16*mod(id.z*1.7,2.);c*=1.-.3*smoothstep(.66,.95,f);c*=mix(.35,1.,smoothstep(.0,.014,min(y,1.-y)));rough=.40+.22*f;',
});
export const desk = new T.Mesh(
  new T.PlaneGeometry(120, 90),
  stuff(wood, { map: 'flat', scale: 0.062, vary: 0.25, bump: 0.6 }),
);
desk.rotation.x = -PI / 2;
desk.position.y = -1.32;
desk.receiveShadow = true;
scene.add(desk);
export const blockL = new T.Group();
export const blockR = new T.Group();
const sidesTex = drawn(64, 512, (x) => {
  x.fillStyle = '#efe5cf';
  x.fillRect(0, 0, 64, 512);
  const r = rng(2);
  for (let y = 0; y < 512; y += 36) {
    x.fillStyle = `rgba(70,45,25,${0.35 + r() * 0.3})`;
    x.fillRect(0, y, 64, 5);
    x.fillStyle = '#fffaf0';
    x.fillRect(0, y + 5, 64, 5);
  }
});
const edgeM = new T.MeshStandardMaterial({ map: sidesTex, roughness: 0.95 });
const cover = new T.MeshStandardMaterial({ color: '#8a1f1f', roughness: 0.62 });
for (const [g, s] of [
  [blockL, -1],
  [blockR, 1],
]) {
  const m = new T.Mesh(new T.BoxGeometry(PW, 0.95, PH), [edgeM, edgeM, cut, cut, edgeM, edgeM]),
    c = new T.Mesh(box(PW + 0.45, 0.16, PH + 0.6, 0.06), cover);
  m.position.set((s * PW) / 2, -0.63, 0);
  c.position.set((s * (PW + 0.45)) / 2, -1.2, 0);
  m.castShadow = m.receiveShadow = c.castShadow = c.receiveShadow = true;
  g.add(m, c);
  g.m = m;
  scene.add(g);
}
{
  // things left on it
  const P = [],
    red = '#c8352b',
    put = (g) => P.push(g);
  const pen = (x, z, a, c) => {
    const h = join([
      paint(at(new T.CylinderGeometry(0.24, 0.24, 6.4, 6), 0, 0, 0), c, 0.35),
      paint(at(can(0.05, 0.24, 0.75, 6), 0, 3.57), '#e3bd8a', 0.8),
      paint(at(can(0.0, 0.055, 0.2, 6), 0, 3.98), '#1c1c20', 0.5),
      paint(at(can(0.25, 0.25, 0.42, 16), 0, -3.35), '#c9b27a', 0.3, 1),
      paint(at(can(0.23, 0.23, 0.45, 16), 0, -3.75), '#e08a86', 0.8),
    ]);
    h.rotateZ(PI / 2);
    h.rotateY(a);
    h.translate(x, -1.09, z);
    put(h);
  };
  const PM = new T.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.3,
  });
  const edgeX = PW + (tight ? 0.9 : 1.5);
  pen(-edgeX - 0.3, 2.2, 1.35, '#2f7fe0');
  pen(edgeX + 0.7, -5.2, 1.9, red);
  const m = new T.Mesh(join(P), PM);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  const steel = new T.MeshStandardMaterial({ color: '#c3c8d0', roughness: 0.34, metalness: 0.55 }),
    blade = (s) => {
      const g = join([
        card(
          [
            [-0.05, 0],
            [0.36, 0.1],
            [0.3, 3.6],
            [0.0, 4.4],
          ],
          '#fff',
          { t: 0.1 },
        ),
      ]);
      g.rotateZ(s * 0.22);
      return g;
    },
    sc = new T.Group(),
    b1 = new T.Mesh(join([blade(1), at(blade(-1), 0, 0, 0.12)]), steel),
    h = new T.Mesh(
      join(
        [-1, 1].map((s) =>
          pipe(
            smoothed(
              [
                [0, 0],
                [s * 0.5, -1.2],
                [s * 0.75, -2.5],
                [s * 1.5, -3.5],
                [s * 0.9, -4.1],
                [s * 0.15, -3.0],
                [s * 0.1, -1.6],
              ],
              3,
            ).map((p) => V(p[0], p[1], 0.1)),
            0.17,
            8,
            60,
            true,
          ),
        ),
      ),
      new T.MeshPhysicalMaterial({ color: '#e2481f', roughness: 0.35, clearcoat: 1 }),
    );
  sc.add(b1, h);
  sc.rotation.set(-PI / 2, 0, -0.5);
  sc.position.set(PW + (tight ? 2 : 2.7), -1.22, 4.4);
  sc.traverse((o) => {
    o.castShadow = o.receiveShadow = true;
  });
  scene.add(sc);
  const r = rng(8),
    hues = ['#f2a21f', '#17606a', '#ff5a1f', '#bfe7f8', '#f4f0e6', '#b3202c', '#5cb8a6'],
    bits = [];
  for (let i = 0; i < 46; i++) {
    const n = 3 + Math.floor(r() * 3),
      s = 0.15 + r() * 0.6,
      a0 = r() * TAU,
      g = card(
        Array.from({ length: n }, (_, k) => {
          const a = a0 + (k / n) * TAU;
          return [Math.cos(a) * s * (0.6 + r() * 0.8), Math.sin(a) * s * (0.6 + r() * 0.8)];
        }),
        hues[i % 7],
        { t: 0.03 },
      ),
      sd = r() < 0.5 ? -1 : 1,
      away = r();
    g.rotateX(-PI / 2);
    g.rotateY(r() * 6);
    if (r() < 0.4) g.rotateX((r() - 0.5) * 0.35);
    if (away < 0.55) g.translate(sd * (PW + 0.8 + r() * 4.5), -1.27, (r() - 0.5) * PH * 1.15);
    else g.translate((r() - 0.5) * PW * 2.4, -1.27, (away < 0.8 ? -1 : 1) * (PH / 2 + 0.8 + r() * 2.6));
    bits.push(g);
  }
  const o = new T.Mesh(join(bits), bare);
  o.castShadow = o.receiveShadow = true;
  scene.add(o);
}
const ribbon = new T.Mesh(
  (() => {
    const g = join([
      card(
        strip(
          [
            [0, 0],
            [0.1, -2],
            [-0.15, -3.2],
            [0.25, -4.6],
          ],
          0.5,
        ),
        '#d8402c',
        { t: 0.03 },
      ),
    ]);
    g.rotateX(-PI / 2);
    return g;
  })(),
  bare,
);
ribbon.position.set(0.05, -1.27, PH / 2 - 1);
ribbon.castShadow = ribbon.receiveShadow = true;
scene.add(ribbon);
// the cover, for the moment before it opens
let front;
function makeCover() {
  const W = 1000,
    H = Math.round((W * PH) / PW),
    scale = phone ? 0.5 : 1;
  const coverT = drawn(W * scale, Math.round(H * scale), (x) => {
    x.scale(scale, scale);
    x.fillStyle = '#8a1f1f';
    x.fillRect(0, 0, W, H);
    x.translate(W / 2, H * 0.5);
    for (let i = 0; i < 40; i++) {
      x.fillStyle = i % 2 ? '#94262a' : '#801a1c';
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, 1600, (i / 40) * TAU, ((i + 1) / 40) * TAU);
      x.fill();
    }
    x.setTransform(scale, 0, 0, scale, 0, 0);
    x.strokeStyle = '#f2c14e';
    x.lineWidth = 10;
    x.strokeRect(50, 50, W - 100, H - 100);
    x.lineWidth = 3;
    x.strokeRect(72, 72, W - 144, H - 144);
    (words.name ?? '')
      .toUpperCase()
      .split(' ')
      .slice(0, 3)
      .forEach((s, i) => {
        const t = write(s, { height: 1, gap: 0.3 }),
          k = Math.min(160, (W * 0.68) / t.box.w);
        ink(x, t, W / 2, H * (0.38 + i * 0.17), k, k * 1.17, k * 0.195);
      });
  });
  const cv = new T.Group();
  const m = new T.Mesh(box(PW + 0.45, 0.16, PH + 0.6, 0.06), cover),
    f = new T.Mesh(
      new T.PlaneGeometry(PW + 0.3, PH + 0.4),
      new T.MeshStandardMaterial({ map: coverT, roughness: 0.6 }),
    );
  m.position.set((PW + 0.45) / 2, 0.1, 0);
  f.rotation.x = -PI / 2;
  f.position.set((PW + 0.45) / 2, 0.185, 0);
  m.castShadow = m.receiveShadow = f.receiveShadow = true;
  cv.add(m, f);
  scene.add(cv);
  return {
    cv,
    release() {
      scene.remove(cv);
      coverT.dispose();
      coverT.image.width = coverT.image.height = 1;
      m.geometry.dispose();
      f.geometry.dispose();
      f.material.dispose();
    },
  };
}
// The cover opens once. Skip its print entirely for those who start on a spread.
export function frontCover(angle) {
  if (angle != null) {
    front ??= makeCover();
    front.cv.rotation.z = angle;
  } else if (front) {
    front.release();
    front = null;
  }
}
// dust in the lamplight
const DN = phone ? 90 : 220;
const dustP = new Float32Array(DN * 3);
const dr = rng(3);
for (let i = 0; i < DN; i++) dustP.set([(dr() - 0.5) * PW * 2.6, dr() * 13, (dr() - 0.5) * PH * 1.4], i * 3);
export const dust = new T.Points(
  (() => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(dustP, 3));
    return g;
  })(),
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uK: { value: 1 }, uH: { value: 800 } },
    vertexShader:
      'uniform float uT,uH;varying float vA;void main(){vec3 p=position;float s=fract(sin(p.x*91.7+p.z*13.1)*4375.5);p+=vec3(sin(uT*.13+s*40.),sin(uT*.1+s*70.)*.8,cos(uT*.11+s*50.))*1.1;p.y=mod(p.y-uT*.05*(.5+s),13.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=uH*(.0009+.0016*s)*30./-v.z;vA=(.25+.75*s)*(.6+.4*sin(uT*(.6+s)+s*30.));}',
    fragmentShader:
      'varying float vA;uniform float uK;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.8,.55)*vA*uK*.5*smoothstep(.5,.0,d),1.);}',
  }),
);
dust.frustumCulled = false;
scene.add(dust);
