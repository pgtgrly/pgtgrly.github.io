/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch at work: a pose is a handful of numbers, and here it becomes a puppet.
// Hands and feet are put where the pose says, and arms and legs are rolled anew between the joints, as clay round a wire is.
import * as T from '../kit/three.min.js';
import { clamp, mix } from '../kit/shape.js';
import { stuff, LAYER } from '../film/stuff.js';
import { layer } from '../film/unpack.js';

// from one pose to another. Numbers go half way, faces are swapped in the middle
export const tween = (a, b, t) => {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => tween(v, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = tween(a[k], b[k], t);
    return o;
  }
  return t < 0.5 ? a : b;
};
/* a list of [time, pose, way in]: the pose at time t. Every pose is laid over the first one, so a line only says what changes */
export const ease = {
  slow: (t) => t * t * (3 - 2 * t),
  snap: (t) => 1 - (1 - t) ** 3, // quick to arrive
  over: (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, // too far, then back
  hold: (t) => (t < 1 ? 0 : 1),
};
export function score(list) {
  const whole = [];
  let sum = {};
  for (const [at, pose, how = 'slow'] of list) whole.push([at, (sum = lay(sum, pose)), how]);
  return (t) => {
    let i = whole.findIndex(([at]) => at > t);
    if (i === 0) return whole[0][1];
    if (i < 0) return whole.at(-1)[1];
    const [a, from] = whole[i - 1],
      [b, to, how] = whole[i];
    return tween(from, to, ease[how]((t - a) / (b - a)));
  };
}
export const lay = (a, b) => {
  const o = { ...a };
  for (const [k, v] of Object.entries(b))
    o[k] = v && typeof v === 'object' && !Array.isArray(v) && a[k] ? lay(a[k], v) : v;
  return o;
};

const V = (a) => new T.Vector3(...a),
  a = new T.Vector3(),
  b = new T.Vector3(),
  c = new T.Vector3(),
  n = new T.Vector3(),
  M = new T.Matrix4(),
  Q = new T.Quaternion();

// a roll of clay round a wire, bent again for every pose
const SIDES = 12,
  STEPS = 20;
class Limb {
  constructor(root, spec, thick) {
    const count = (SIDES + 1) * (STEPS + 1),
      I = [];
    this.thick = thick;
    this.at = new T.BufferAttribute(new Float32Array(count * 3), 3);
    this.way = new T.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < STEPS; i++)
      for (let j = 0; j < SIDES; j++) {
        const k = i * (SIDES + 1) + j;
        I.push(k, k + SIDES + 1, k + 1, k + 1, k + SIDES + 1, k + SIDES + 2);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', this.at);
    g.setAttribute('normal', this.way);
    g.setAttribute('fold', new T.BufferAttribute(new Float32Array(count).fill(0.52), 1));
    g.setIndex(I);
    this.mesh = new T.Mesh(g, stuff(spec));
    this.mesh.userData.spec = spec;
    this.mesh.frustumCulled = false;
    this.mesh.layers.set(LAYER.live);
    root.add(this.mesh);
  }
  bend(points) {
    const curve = new T.CatmullRomCurve3(points, false, 'centripetal'),
      side = n.set(0.31, 0.2, 0.93);
    for (let i = 0, k = 0; i <= STEPS; i++) {
      const t = i / STEPS,
        r =
          mix(this.thick[0], this.thick[1], t) *
          Math.sqrt(clamp(1 - Math.abs(t * 2 - 1) ** 24)) *
          (1 + 0.05 * Math.sin(t * 23 + this.thick[0] * 90));
      curve.getPoint(t, a);
      curve.getTangent(t, b);
      side.addScaledVector(b, -side.dot(b)).normalize();
      c.crossVectors(b, side);
      for (let j = 0; j <= SIDES; j++, k++) {
        const w = ((j % SIDES) / SIDES) * Math.PI * 2,
          x = Math.cos(w),
          y = Math.sin(w),
          X = side.x * x + c.x * y,
          Y = side.y * x + c.y * y,
          Z = side.z * x + c.z * y,
          q = r * (1 + 0.045 * Math.sin(w * 2 + i * 0.7));
        this.at.setXYZ(k, a.x + X * q, a.y + Y * q, a.z + Z * q);
        this.way.setXYZ(k, X, Y, Z);
      }
    }
    this.at.needsUpdate = this.way.needsUpdate = true;
  }
}
// where an elbow goes: two bones of one length, bent towards `pole`
const elbow = (from, to, bone, pole) => {
  const way = to.clone().sub(from),
    l = way.length(),
    out = pole
      .clone()
      .addScaledVector(way, -pole.dot(way) / (l * l || 1))
      .normalize();
  return from
    .clone()
    .add(to)
    .multiplyScalar(0.5)
    .addScaledVector(out, Math.sqrt(Math.max(0, bone * bone - l * l * 0.25)));
};

class Puppet {
  constructor(root) {
    this.root = root;
    layer(root, 'live');
    this.parts = {};
    root.traverse((o) => o.name && (this.parts[o.name] ??= o));
    this.stuffs = new Set();
    root.traverse((o) => o.isMesh && this.stuffs.add(o));
  }
  // one of a box of faces
  swap(box, name) {
    for (const one of this.parts[box].children) one.visible = one.name === name;
  }
  // somebody has pressed a thumb on them: a face for that, a few poses long, over whatever they were doing
  poked() {
    this.poke = 9;
  }
  /* the pose the shot asked for, or what a poke makes of it */
  pose(p) {
    this.last = p;
    this.bend(this.poke > 0 ? lay(p, this.feel(this.poke, p)) : p);
  }
  // one pose on, for a shot that holds still. True if there was anything to do
  feels() {
    if (!this.poke) return false;
    this.poke--;
    if (this.last) this.pose(this.last);
    return true;
  }
  // prints change a little between two pictures, because hands were on it
  boil(k) {
    let i = 0;
    for (const o of this.stuffs)
      o.material.uniforms.press.value =
        0.035 * Math.sin(k * 2.4 + i++ * 1.7) + 0.02 * ((k * 7 + i) % 5 === 0 ? 1 : 0);
  }
  // a string or a rope for something a puppet holds, in the set and bent like a limb
  string(set, thick, tone) {
    return new Limb(set, { kind: 'paper', tone, rough: 0.9 }, [thick, thick]);
  }
  has(o) {
    while (o && o !== this.root) o = o.parent;
    return !!o;
  }
  // a place in the set, as the puppet sees it
  here(p) {
    return this.root.worldToLocal(V(p));
  }
  joint(name, x, y, z) {
    const o = this.parts[name];
    o.updateMatrix();
    return new T.Vector3(x, y, z).applyMatrix4(o.matrix);
  }
}

export class Botch extends Puppet {
  constructor(root) {
    super(root);
    const spec = (tone, more) => ({ kind: 'clay', tone, print: 1.15, marble: 0.4, ...more }),
      orange = spec('#d8522a', { tone2: '#a93a1a', print: 1.4, seed: 4 }),
      rust = spec('#963816', { tone2: '#d8522a', seed: 5 });
    this.limbs = {
      L: new Limb(root, orange, [0.1, 0.074]),
      R: new Limb(root, orange, [0.1, 0.074]),
      l: new Limb(root, rust, [0.125, 0.105]),
      r: new Limb(root, rust, [0.125, 0.105]),
    };
    for (const l of Object.values(this.limbs)) this.stuffs.add(l.mesh);
  }
  feel(k, p) {
    const [x, y, z] = p.head ?? [0, 0, 0],
      s = p.squash ?? 1;
    return k > 6
      ? {
          eyes: 'shut',
          mouth: 'o',
          brows: [-0.5, 0.8],
          head: [x + 0.16, y, z],
          squash: s * (k > 7 ? 0.86 : 0.94),
        }
      : {
          eyes: k > 2 ? 'glad' : 'open',
          mouth: 'grin',
          brows: [1, 0.1],
          head: [x - 0.1, y, z + 0.12 * (k % 2 ? 1 : -1)],
          squash: s * (k > 5 ? 1.07 : 1),
        };
  }
  /* { at, turn, lean, up, body, sway, head, L: { at, to, back, grip, out, set }, R, l: [x, y, z, turn, tilt], r, eyes, mouth, look, brows: [lift, tilt] } */
  bend(p) {
    const { root, parts, limbs } = this;
    root.position.set(...(p.at ?? [0, 0, 0]));
    root.rotation.set(p.lean?.[0] ?? 0, p.turn ?? 0, p.lean?.[1] ?? 0, 'YXZ');
    root.scale.setScalar(p.size ?? 1);
    root.updateMatrixWorld();
    parts.body.position.set(p.sway?.[0] ?? 0, p.up ?? 0.44, p.sway?.[1] ?? 0);
    parts.body.rotation.set(...(p.body ?? [0, 0, 0]), 'YXZ');
    const s = p.squash ?? 1; // 1: at rest. Less: pressed flat, and wider for it
    parts.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
    parts.head.rotation.set(...(p.head ?? [0, 0, 0]), 'YXZ');
    parts.head.position.y = 0.69 + (p.neck ?? 0);
    const look = p.look ?? [0, 0];
    for (const k of ['eyeL', 'eyeR']) {
      this.swap(k, p.eyes ?? 'open');
      parts[k].position.x = (k === 'eyeL' ? 0.17 : -0.17) + 0.045 + look[0] * 0.07;
      parts[k].position.y = 0.035 + look[1] * 0.05;
    }
    this.swap('mouth', p.mouth ?? 'smile');
    parts.mouth.position.set(0.05 + look[0] * 0.05, -0.16 + look[1] * 0.02, 0.452);
    const [lift, tilt] = p.brows ?? [0, 0];
    for (const [k, i] of [
      ['browR', -1],
      ['browL', 1],
    ]) {
      parts[k].position.y = 0.375 + lift * 0.07;
      parts[k].rotation.z = -i * (0.3 + tilt * 0.5);
    }
    for (const [k, i] of [
      ['L', 1],
      ['R', -1],
    ]) {
      const h = p[k] ?? {},
        from = this.joint('body', i * 0.31, 0.465, 0.02),
        to = h.at ? (h.set ? this.here(h.at) : V(h.at)) : new T.Vector3(i * 0.5, 0.42, 0.12),
        pole = V(h.out ?? [i * 0.7, -0.35, -0.6]),
        hand = parts[`hand${k}`];
      if (to.distanceTo(from) > 0.98) to.sub(from).setLength(0.98).add(from); // an arm is only so long
      const mid = elbow(from, to, 0.42, pole),
        way = h.to ? V(h.to) : to.clone().sub(mid),
        back = h.back ? V(h.back) : new T.Vector3(i, 0.35, 0.2);
      if (h.set) {
        Q.copy(root.quaternion).invert();
        if (h.to) way.applyQuaternion(Q);
        if (h.back) back.applyQuaternion(Q);
      }
      limbs[k].bend([from, mid, to]);
      // the fingers point along `way`, the back of the hand looks along `back`
      const y = way.normalize().negate(),
        x = back.negate(),
        z = new T.Vector3().crossVectors(x, y).normalize();
      x.crossVectors(y, z);
      hand.quaternion.setFromRotationMatrix(M.makeBasis(x.negate(), y, z.negate()));
      hand.position.copy(to).addScaledVector(y, 0.03);
      for (const one of hand.children) one.visible = one.name === (h.grip ? 'grip' : 'flat');
    }
    for (const [k, i] of [
      ['l', 1],
      ['r', -1],
    ]) {
      const f = p[k] ?? [i * 0.2, 0.1, 0.04, i * 0.16],
        hip = this.joint('body', i * 0.17, 0.04, 0.02),
        foot = parts[k === 'l' ? 'bootL' : 'bootR'];
      foot.position.set(f[0], f[1], f[2]);
      foot.rotation.set(f[4] ?? 0, f[3] ?? 0, 0, 'YXZ');
      const top = new T.Vector3(0, 0.2, -0.05).applyQuaternion(foot.quaternion).add(foot.position);
      limbs[k].bend([hip, elbow(hip, top, 0.3, new T.Vector3(i * 0.25, 0.3, 1)), top]);
    }
  }
}

export class Fetch extends Puppet {
  constructor(root) {
    super(root);
    const ivory = { kind: 'clay', tone: '#cfc49c', tone2: '#a9875a', print: 1.15, marble: 0.4, seed: 6 },
      wire = { kind: 'metal', tone: '#8b8782', rough: 0.34, metal: 1 };
    this.legs = Object.fromEntries(
      ['frontL', 'frontR', 'backL', 'backR'].map((k) => [
        k,
        new Limb(root, ivory, k[0] === 'f' ? [0.092, 0.07] : [0.085, 0.066]),
      ]),
    );
    this.tail = new Limb(root, wire, [0.024, 0.024]);
    for (const l of Object.values(this.legs)) this.stuffs.add(l.mesh);
  }
  feel(k, p) {
    const [x, y, z] = p.head ?? [0, 0, 0];
    return k > 6
      ? { eyes: 'shut', mouth: 'shut', head: [x + 0.14, y, z], ears: [-0.6, 0.3] }
      : {
          eyes: 'glad',
          mouth: 'open',
          head: [x - 0.18, y, z + 0.16 * (k % 2 ? 1 : -1)],
          ears: [0.6, -0.5],
          tail: [k % 2 ? 0.9 : -0.9, 0],
        };
  }
  /* { at, turn, up, body, sit, head, neck, look, ears: [left, right], eyes, mouth, tail: [wag, curl], frontL: [x, y, z, turn, tilt, roll], ..., set: ['frontL'] } */
  bend(p) {
    const { root, parts, legs } = this,
      sit = p.sit ?? 0;
    root.position.set(...(p.at ?? [0, 0, 0]));
    root.rotation.set(0, p.turn ?? 0, 0);
    root.scale.setScalar(p.size ?? 1);
    root.updateMatrixWorld();
    parts.body.position.set(
      p.sway?.[0] ?? 0,
      (p.up ?? 0) + mix(0.55, 0.56, sit),
      mix(0, -0.1, sit) + (p.sway?.[1] ?? 0),
    );
    const lean = p.body ?? [0, 0, 0];
    parts.body.rotation.set(lean[0] - 0.82 * sit, lean[1], lean[2], 'YXZ');
    parts.neck.position.set(0, mix(0.13, 0.1, sit), mix(0.42, 0.5, sit));
    parts.neck.rotation.x = mix(0.55, 0.95, sit);
    parts.collar.position.set(0, mix(0.2, 0.13, sit), mix(0.45, 0.55, sit));
    parts.collar.rotation.x = mix(0.45, 0.95, sit);
    parts.head.position.set(0, mix(0.27, 0.2, sit), mix(0.5, 0.66, sit)).add(V(p.neck ?? [0, 0, 0]));
    // the head looks where the pose says, whatever the body does
    parts.head.quaternion
      .copy(parts.body.quaternion)
      .invert()
      .multiply(Q.setFromEuler(new T.Euler(...(p.head ?? [0, 0, 0]), 'YXZ')));
    const look = p.look ?? [0, 0];
    for (const k of ['eyeL', 'eyeR']) {
      this.swap(k, p.eyes ?? 'open');
      parts[k].position.x = (k === 'eyeL' ? 0.098 : -0.098) - 0.02 + look[0] * 0.05;
      parts[k].position.y = 0.075 + look[1] * 0.03;
    }
    this.swap('mouth', p.mouth ?? 'shut');
    const [e, f] = p.ears ?? [0, 0];
    parts.earL.rotation.set(-0.12, 0, 0.22 + e);
    parts.earR.rotation.set(0.1, -0.2, -2.6 + f);
    parts.body.updateMatrix();
    for (const [k, i, z] of [
      ['frontL', 1, 0.32],
      ['frontR', -1, 0.32],
      ['backL', 1, -0.3],
      ['backR', -1, -0.3],
    ]) {
      const front = z > 0,
        q = p[k] ?? [i * 0.19, 0.05, front ? 0.36 : mix(-0.34, 0.14, sit), 0],
        foot = parts[k],
        from = this.joint('body', i * (front ? 0.19 : 0.2), front ? -0.08 : -0.1, z),
        at = p.set?.includes(k) ? this.here(q.slice(0, 3)) : new T.Vector3(q[0], q[1], q[2]);
      foot.position.copy(at);
      foot.rotation.set(q[4] ?? 0, q[3] ?? 0, q[5] ?? 0, 'YXZ');
      const top = new T.Vector3(0, 0.07, -0.02).applyQuaternion(foot.quaternion).add(at);
      if (!front) {
        const thigh = parts[k === 'backL' ? 'thighL' : 'thighR'];
        thigh.position.copy(from).add(c.set(0, mix(0, 0.02, sit), mix(0, 0.05, sit)));
        if (sit > 0.5) thigh.position.y = Math.max(0.24, thigh.position.y);
        thigh.scale.setScalar(mix(0.82, 1, sit));
        thigh.rotation.x = parts.body.rotation.x * 0.4;
      }
      legs[k].bend([
        from,
        elbow(from, top, front ? 0.27 : 0.26, new T.Vector3(i * 0.15, 0, front ? -1 : 1)),
        top,
      ]);
    }
    const [wag, curl] = p.tail ?? [0, 0],
      t0 = this.joint('body', 0, 0.06, -0.47),
      up = mix(1, 0.7, sit),
      end = new T.Vector3(
        t0.x + 0.12 * Math.sin(wag * 1.3) + 0.1 * wag,
        t0.y + 0.44 * up - curl * 0.3,
        t0.z - 0.2 - 0.12 * curl,
      );
    this.tail.bend([
      t0,
      new T.Vector3(t0.x, t0.y - 0.0, t0.z - 0.14),
      new T.Vector3(t0.x + 0.1 * wag, t0.y + 0.2 * up, t0.z - 0.25),
      end,
    ]);
    parts.tip.position.copy(end).add(c.set(0.02 * wag, 0.05, 0));
    parts.tip.rotation.set(0, 0.4, 0.15 - wag * 0.6);
  }
}

/* how four legs go: d is how far it has walked. For Fetch */
export const walk = (d, long = 0.5) => {
  const foot = (x, z, shift) => {
    const p = ((((d / long + shift) % 1) + 1) % 1) * 2, // first half on the floor going back, second half through the air
      on = p < 1;
    return [
      x,
      0.05 + (on ? 0 : 0.13 * Math.sin((p - 1) * Math.PI)),
      z + long * 0.5 * (on ? 0.5 - p : p - 1.5),
      0,
      on ? 0 : 0.35 * Math.sin((p - 1) * Math.PI),
    ];
  };
  return {
    frontL: foot(0.18, 0.36, 0),
    frontR: foot(-0.18, 0.36, 0.5),
    backL: foot(0.18, -0.34, 0.75),
    backR: foot(-0.18, -0.34, 0.25),
    up: 0.025 * Math.abs(Math.sin((d / long) * Math.PI * 2)),
    body: [0.03 * Math.sin((d / long) * Math.PI * 4), 0, 0.04 * Math.sin((d / long) * Math.PI * 2)],
  };
};
