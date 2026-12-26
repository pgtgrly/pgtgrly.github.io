/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Places and turns for things made of parts, and a puppet: joints that hang from one another and ease towards a pose.
// A place is twelve numbers: three rows of a turn, then where it is.
const { cos, sin } = Math;

export const ORIGIN = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];

export function times(a, b) {
  const o = new Array(12);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++)
      o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
    o[9 + r] = a[r * 3] * b[9] + a[r * 3 + 1] * b[10] + a[r * 3 + 2] * b[11] + a[9 + r];
  }
  return o;
}

// turned first round z, then round x, then round y
export function place([x, y, z], [a = 0, b = 0, c = 0] = []) {
  const [ca, sa, cb, sb, cc, sc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)];
  return [
    cb * cc + sb * sa * sc,
    sb * sa * cc - cb * sc,
    sb * ca,
    ca * sc,
    ca * cc,
    -sa,
    cb * sa * sc - sb * cc,
    sb * sc + cb * sa * cc,
    cb * ca,
    x,
    y,
    z,
  ];
}

export const reach = (m, [x, y, z]) => [
  m[0] * x + m[1] * y + m[2] * z + m[9],
  m[3] * x + m[4] * y + m[5] * z + m[10],
  m[6] * x + m[7] * y + m[8] * z + m[11],
];

// a rod from one point to another: its long side is y
export function rod(a, b) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(...d) || 1e-4;
  const y = d.map((v) => v / l);
  const up = Math.abs(y[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
  let x = [up[1] * y[2] - up[2] * y[1], up[2] * y[0] - up[0] * y[2], up[0] * y[1] - up[1] * y[0]];
  const k = Math.hypot(...x);
  x = x.map((v) => v / k);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return {
    m: [
      x[0],
      y[0],
      z[0],
      x[1],
      y[1],
      z[1],
      x[2],
      y[2],
      z[2],
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
    ],
    long: l / 2,
  };
}

export class Puppet {
  // joints: { name: [parent or null, [x, y, z]] }, parents first. pieces: [joint, { at, turn, half, … }]. size: metres to one unit
  constructor(joints, pieces, size) {
    this.size = size;
    this.at = [0, 0, 0];
    this.face = 0; // which way it stands: 0 looks towards us
    this.joints = Object.entries(joints).map(([name, [parent, at]]) => ({
      name,
      parent,
      at,
      now: [0, 0, 0],
      to: [0, 0, 0],
      move: [0, 0, 0],
      moved: [0, 0, 0],
      m: ORIGIN,
    }));
    this.by = Object.fromEntries(this.joints.map((j) => [j.name, j]));
    this.pieces = pieces.map(([joint, p]) => ({
      joint: this.by[joint],
      ...p,
      set: place(p.at ?? [0, 0, 0], p.turn),
      out: { ...p, half: p.half.map((h) => h * size), round: (p.round ?? 0) * size },
    }));
  }
  // a pose is { joint: [turn x, y, z, move x, y, z] }; what it leaves out goes back to rest
  aim(pose, dt, quick = 9) {
    const k = 1 - Math.exp(-dt * quick);
    for (const j of this.joints) {
      const p = pose[j.name] ?? [];
      for (let i = 0; i < 3; i++) {
        j.now[i] += ((p[i] ?? 0) - j.now[i]) * k;
        j.moved[i] += ((p[i + 3] ?? 0) - j.moved[i]) * k;
      }
    }
  }
  // all pieces where they are now
  parts() {
    const s = this.size;
    const root = place(this.at, [0, this.face, 0]);
    for (const j of this.joints)
      j.m = times(
        j.parent ? this.by[j.parent].m : root,
        place(
          j.at.map((v, i) => (v + j.moved[i]) * s),
          j.now,
        ),
      );
    return this.pieces
      .filter((p) => !p.hidden)
      .map((p) => {
        const set = [...p.set];
        for (const i of [9, 10, 11]) set[i] *= s;
        p.out.m = times(p.joint.m, set);
        return p.out;
      });
  }
  point(joint, at = [0, 0, 0]) {
    return reach(
      this.by[joint].m,
      at.map((v) => v * this.size),
    );
  }
}
