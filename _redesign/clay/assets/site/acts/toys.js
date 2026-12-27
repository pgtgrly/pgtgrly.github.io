/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same six, eight or nine handmade pieces are moved between
// exposures. A still turns straight to the other end of the movement.
const tau = 2 * Math.PI;
export const mechanism = (app) => (!app || app.spell?.length ? null : app.motion || 'pour');
export const prompt = (kind, back) =>
  kind === 'attract'
    ? back
      ? 'Let the washers go'
      : 'Lift the washers'
    : kind === 'orbit'
      ? 'Spin the planets'
      : back
        ? 'Stand it up'
        : 'Tip the teapot';

export class Toy {
  constructor(root, kind) {
    this.root = root;
    this.kind = kind;
    this.parts = {};
    root.traverse((o) => {
      if (o.name) this.parts[o.name] = o;
    });
    this.k = 0;
    this.goal = 0;
    this.pose();
  }
  turn(calm) {
    this.goal = 1 - this.goal;
    if (calm) this.k = this.goal;
    this.pose();
  }
  get moving() {
    return this.k !== this.goal;
  }
  step() {
    this.k += Math.max(-0.064, Math.min(0.064, this.goal - this.k));
    this.pose();
  }
  pose() {
    const p = this.parts,
      k = this.k,
      u = k * k * (3 - 2 * k),
      b = Math.sin(Math.PI * u);
    if (this.kind === 'attract') {
      p.poles.position.x = 0.52 - 0.09 * b;
      p.poles.position.y = 0.394 + 0.32 * u + 0.055 * b;
      p.poles.rotation.z = -0.15 + 0.16 * u + 0.13 * Math.sin(2 * tau * u);
      for (let i = 0; i < 6; i++) {
        const nut = p['nut' + i],
          side = i < 3 ? -1 : 1,
          j = i % 3,
          v = Math.min(1, Math.max(0, u * 1.56 - 0.22 * j));
        nut.position.x =
          p.poles.position.x * v + side * ((1 - v) * (0.675 + j * 0.202) + v * (0.182 + j * 0.109));
        nut.position.y = 0.102 + v * 0.237 + (0.104 + j * 0.058) * Math.sin(Math.PI * v);
        nut.rotation.set(-v * 0.66, v * side * 0.41, side * (j * 0.42 - v * tau * 0.72));
      }
    } else if (this.kind === 'orbit') {
      p.planet.rotation.y = 2.57 * u;
      p.system.rotation.set(1.18 + 0.3 * Math.sin(u * tau), 0.26 * Math.cos(u * tau), u * tau * 1.45, 'YXZ');
      p.moon.rotation.z = 0.24 * Math.cos(u * Math.PI);
      p.moon.rotation.y = -u * tau * 1.62;
    } else {
      p.jug.rotation.z = -0.08 - 0.83 * u;
      p.jug.position.y = 0.424 + 0.312 * u + 0.054 * b;
      p.jug.position.x = -0.72 + 0.226 * u;
      for (let i = 0; i < 7; i++) {
        const ball = p['drop' + i],
          t = i / 7,
          j = (t + u * 1.69) % 1;
        const arc = Math.min(1, Math.max(0, (u - 0.36) * 1.75)),
          travel = arc * arc * (3 - 2 * arc);
        ball.position.set(
          (0.57 + 0.32 * Math.cos(t * tau)) * (1 - travel) + (0.035 + j * 0.48) * travel,
          (0.212 + 0.26 * Math.sin(Math.PI * t) + b * (0.19 + t * 0.21)) * (1 - travel) +
            (0.51 - j * j * 0.24 + Math.sin(j * Math.PI) * 0.08) * travel,
          0.17 * Math.sin(t * tau) * (1 - travel) + 0.083 * travel,
        );
        ball.rotation.z = j * 1.45;
        ball.scale.setScalar(0.66 + 0.4 * b);
      }
    }
  }
}
