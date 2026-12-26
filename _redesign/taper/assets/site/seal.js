/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sealing wax: a drop that spreads, a stamp that presses a sign into it, and a crack when the letter is opened. Every sign is made from the words of its letter.
import * as T from './kit/three.min.js';
import { noise, rng, smooth } from './kit/shape.js';
import { material } from './light.js';
import { TINTS } from './wax/matter.js';

const [RINGS, SIDES] = [58, 128];
const HIGH = 0.115; // the rim, for a seal of radius 1 this is multiplied by the radius below
const FLAT = 0.7; // the stamp covers this share of the seal

export const number = (text) =>
  [...String(text)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7);

/* A sign nobody has seen before: a ring, a flower or a star with so many points, and something small in the middle.
   Gives how far the metal was cut at x, y (-1 to 1), 0 to 1. */
function sign(seed) {
  const any = rng(seed);
  const points = 3 + Math.floor(any() * 6);
  const deep = 0.12 + 0.2 * any();
  const sharp = any() < 0.5;
  const twist = any() < 0.4 ? (any() - 0.5) * 2.4 : 0;
  const inner = Math.floor(any() * 3);
  const beads = 14 + Math.floor(any() * 4) * 4;
  const line = (d, w) => 1 - smooth(w * 0.45, w, Math.abs(d));
  return (x, y) => {
    const r = Math.hypot(x, y);
    const a = Math.atan2(y, x) + twist * r;
    const wave = sharp ? (2 / Math.PI) * Math.asin(Math.cos(a * points)) : Math.cos(a * points);
    let h = line(r - 0.86, 0.05);
    const k = (a / Math.PI) * 0.5 * beads;
    h = Math.max(
      h,
      1 - smooth(0.02, 0.045, Math.hypot((k - Math.round(k)) * ((2 * Math.PI * 0.73) / beads), r - 0.73)),
    );
    h = Math.max(h, line(r - 0.43 - deep * wave, 0.07));
    if (inner === 0) h = Math.max(h, 1 - smooth(0.1, 0.15, r));
    if (inner === 1) h = Math.max(h, line(r - 0.16, 0.055));
    if (inner === 2) h = Math.max(h, line(Math.abs(x) - Math.abs(y), 0.05) * (1 - smooth(0.2, 0.24, r)));
    return h;
  };
}
// Fetch's own: a paw with a plus in it
const paw = (x, y) => {
  let h = 1 - smooth(0.02, 0.045, Math.abs(Math.hypot(x, y) - 0.86));
  h = Math.max(h, 1 - smooth(0.24, 0.3, Math.hypot(x * 0.9, y + 0.2)));
  for (const [a, b] of [
    [-0.42, 0.14],
    [-0.16, 0.42],
    [0.16, 0.42],
    [0.42, 0.14],
  ])
    h = Math.max(h, 1 - smooth(0.09, 0.14, Math.hypot(x - a, (y - b) * 0.85)));
  if (Math.min(Math.abs(x), Math.abs(y + 0.2)) < 0.045 && Math.max(Math.abs(x), Math.abs(y + 0.2)) < 0.15)
    h = 0;
  return h;
};

const FRAG = `uniform vec3 uTint;uniform float uWet;varying float vGap;
void main(){vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 e=vec3(lump2(p*11.),lump2(p*11.+9.),lump2(p*11.+21.))-.5;n=normalize(n+e*.10);
 vec3 c=uTint*(.85+.3*lump2(p*6.));float rim=pow(1.-max(dot(n,v),0.),2.);
 vec3 o=c*(lit(p,n,.45)*1.15+day(n,.35)*1.4)+vec3(.30,.02,.006)*rim*lit(p,n,.9)*.35;o+=gleam(p,n,v,mix(.27,.08,uWet),.05)*1.25;gl_FragColor=vec4(o,1.);}`;
// aTwo: [height as a drop, height once pressed, side of the crack, how near the crack]
const VERT = `attribute vec4 aTwo;attribute vec3 aFlat;varying vec3 vP,vN;varying float vUnder,vGap;uniform float uUnder,uDrop,uPress,uCrack;
void main(){vec3 q=position;float grow=smoothstep(0.,1.,uDrop);q.xz*=mix(.12,1.,pow(grow,.6))*mix(.90,1.,uPress);q.y=mix(aTwo.x*mix(1.9,1.,grow),aTwo.y,uPress)*step(.001,uDrop);
 vec3 n=normalize(mix(normal,aFlat,uPress));float s=aTwo.z;float a=uCrack*s*.16;q.x+=s*uCrack*.035;q.y+=max(q.x*s,0.)*uCrack*.22;n.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xy;vGap=aTwo.w;
 vec4 p=modelMatrix*vec4(q,1.);vP=p.xyz;vN=mat3(modelMatrix)*n;vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*p;}`;

export function seal(text, r, { tint = 'seal', own = false } = {}) {
  const seed = number(text);
  const cut = own ? paw : sign(seed);
  const edge = (a) =>
    1 +
    0.1 * noise(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6, seed % 97) +
    0.05 * noise(Math.cos(a) * 4, Math.sin(a) * 4, seed % 89);
  const drop = (q) => HIGH * 1.35 * Math.sqrt(Math.max(0, 1 - q ** 2.6));
  const pressed = (x, z, q) => {
    const s = Math.hypot(x, z) / FLAT;
    // the wax that the stamp pushed out stands round it as a rim
    const rim =
      HIGH *
      (0.62 + 0.75 * smooth(0.97, 1.08, s)) *
      Math.sqrt(Math.max(0, 1 - Math.max(0, (q - 0.62) / 0.38) ** 2.4));
    return s < 1.03
      ? Math.min(
          rim,
          HIGH * 0.52 + HIGH * 0.42 * cut(x / FLAT, -z / FLAT) + HIGH * 0.8 * smooth(0.985, 1.03, s),
        )
      : rim;
  };
  const many = (RINGS + 1) * (SIDES + 1);
  const [pos, two] = [new Float32Array(many * 3), new Float32Array(many * 4)];
  const crackAt = (z) => 0.13 * noise(z * 4.2, seed % 71, 0) + 0.05 * noise(z * 13, seed % 71, 3);
  for (let i = 0, n = 0; i <= RINGS; i++)
    for (let j = 0; j <= SIDES; j++, n++) {
      const a = (j / SIDES) * Math.PI * 2;
      const q = (i / RINGS) ** 0.82;
      const d = q * edge(a);
      const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
      pos.set([x * r, 0, z * r], n * 3);
      const c = x - crackAt(z);
      two.set([drop(q) * r * 3.1, pressed(x, z, q) * r * 3.1, c < 0 ? -1 : 1, Math.abs(c)], n * 4);
    }
  const idx = [];
  for (let i = 0; i < RINGS; i++)
    for (let j = 0; j < SIDES; j++) {
      const a = i * (SIDES + 1) + j;
      const b = a + SIDES + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('aTwo', new T.BufferAttribute(two, 4));
  // the way it faces, as a drop and once it has been pressed
  const facing = (w) => {
    const h = new T.BufferGeometry();
    h.setIndex(idx);
    const p = pos.slice();
    for (let n = 0; n < many; n++) p[n * 3 + 1] = two[n * 4 + w];
    h.setAttribute('position', new T.BufferAttribute(p, 3));
    h.computeVertexNormals();
    return h.attributes.normal;
  };
  g.setAttribute('normal', facing(0));
  g.setAttribute('aFlat', facing(1));
  const own1 = {
    uDrop: { value: 1 },
    uPress: { value: 1 },
    uCrack: { value: 0 },
    uWet: { value: 0 },
    uTint: { value: new T.Vector3(...TINTS[tint]) },
  };
  const mesh = new T.Mesh(g, material(FRAG, { uniforms: own1, vert: VERT }));
  mesh.frustumCulled = false;
  return Object.assign(mesh, { own: own1, r });
}
