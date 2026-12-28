/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The window sign is built from glass tubing. Each globe runs round the
// outer rail, reflected in the wet paving below the window.
import * as T from '../kit/three.min.js';
import { drawn, paint, join, Many, V } from '../kit/geo.js';
import { loops, draw } from '../marks.js';

const TAU = 2 * Math.PI;
export const colours = (app) =>
  ({
    attract: ['#fc4123', '#19aeff', '#3a1430'],
    orbit: ['#ffcc30', '#f541c8', '#35094e'],
    pour: ['#4cfff1', '#ffb225', '#0b3356'],
  })[app?.motion] ?? ['#ffe896', '#ff6a2e', '#1b173e'];

export function glass(x, n, app) {
  const [a, b, night] = colours(app);
  x.fillStyle = night;
  x.fillRect(0, 0, n, n);
  x.save();
  x.translate(n / 2, n / 2);
  x.strokeStyle = a;
  x.globalAlpha = 0.24;
  x.lineWidth = n * 0.022;
  for (let i = 0; i < 24; i++) {
    x.rotate(TAU / 24);
    x.beginPath();
    x.moveTo(n * 0.16, 0);
    x.lineTo(n * 0.7, 0);
    x.stroke();
  }
  x.globalAlpha = 1;
  const ink = x.createLinearGradient(
    ...(app?.motion === 'attract' ? [-0.32 * n, 0, 0.32 * n, 0] : [0, -0.34 * n, 0, 0.34 * n]),
  );
  ink.addColorStop(0.4, a);
  ink.addColorStop(0.6, b);
  x.shadowBlur = n * 0.064;
  x.shadowColor = b;
  x.fillStyle = ink;
  draw(x, app, 0, 0, n * 0.84);
  x.restore();
}

export class Neon {
  constructor(studio) {
    const room = studio.room;
    const h = studio.rad * (studio.w.narrow ? 1.45 : 1.4);
    this.root = new T.Group();
    this.root.position.copy(studio.home);
    if (studio.w.narrow) {
      this.root.position.x += 0.1 * h;
      this.root.position.y += 0.43 * h;
    } else {
      // Hang the glass above the actors so Fetch can sit beside Botch.
      this.root.position.set(1.4, 4.14, -0.92);
      const rails = [-1, 1].map((dir) =>
        paint(
          new T.CylinderGeometry(0.071, 0.071, 2.4, 8).translate(1.4 + dir * 2.05, 8.62, -1.01),
          '#d38d64',
          0.39,
          0.8,
        ),
      );
      this.rails = new T.Mesh(join(rails), room.mat());
      room.g.add(this.rails);
    }
    this.root.scale.setScalar(h);
    const wheel = new T.Mesh(
      join([
        paint(new T.CylinderGeometry(1, 1, 0.22, 80).rotateX(Math.PI / 2), '#160d19', 0.35, 0.35),
        paint(new T.TorusGeometry(0.982, 0.036, 7, 80).translate(0, 0, 0.113), '#f69232', 0.18, 0.8),
      ]),
      room.mat(),
    );
    this.root.add(wheel);
    const screen = (this.screen = drawn(384, 384, () => {}));
    const face = new T.Mesh(new T.CircleGeometry(0.95, 80), new T.MeshBasicMaterial({ map: screen }));
    face.position.z = 0.12;
    this.root.add(face);
    this.light = new T.MeshBasicMaterial({ color: new T.Color(3, 2.2, 1.05) });
    this.rim = new Many(new T.SphereGeometry(1, 8, 6), this.light, 34, { shadow: false, receive: false });
    this.root.add(this.rim.mesh);
    room.g.add(this.root);
    this.time = 0;
  }
  put(app) {
    this.time = 0;
    this.flash = 0;
    this.blaze = false;
    this.root.visible = !!app;
    if (this.rails) this.rails.visible = !!app;
    if (!app || this.app === app) return;
    this.app = app;
    this.screen.repaint((x, n) => glass(x, n, app));
    const [a, b, night] = colours(app);
    this.high = new T.Color(a).multiplyScalar(2.45);
    this.low = new T.Color(night);
    this.light.color.copy(new T.Color(b)).multiplyScalar(2.85).addScalar(0.24);
    this.glass ??= new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.1, 1.74) });
    if (this.tubes) {
      this.root.remove(this.tubes);
      this.tubes.geometry.dispose();
    }
    const paths = loops(app, 2.2).map((outline) => {
      const curve = new T.CatmullRomCurve3(
        outline.map(([x, y]) => V(x * 1.596, y * 1.596, 0.166)),
        true,
      );
      return new T.TubeGeometry(curve, Math.max(12, outline.length), 0.018, 5, true);
    });
    this.tubes = new T.Mesh(join(paths), this.glass);
    this.root.add(this.tubes);
  }
  pulse() {
    this.blaze = !this.blaze;
    this.flash = 1;
  }
  tick(dt, still) {
    if (!this.root.visible) return;
    if (!still) {
      this.time += dt;
      this.flash = Math.max(0, this.flash - dt * 0.43);
    }
    const t = this.time,
      boost = still ? Number(this.blaze) : this.flash;
    const f = this.app.motion;
    this.glass.color.setScalar(1.18 + boost * 2.6);
    this.root.rotation.y = Math.sin(t * 1.46) * 0.24;
    this.root.rotation.z = f === 'orbit' ? 0.12 * Math.sin(t * 2) : 0;
    const n = this.rim.n;
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n;
      const wave = f === 'attract' ? Math.cos(a) * Math.PI * 3 : f === 'pour' ? Math.sin(a) * 5 : 3 * a;
      const r = 0.88 + boost * 0.11;
      const size = 0.025 + 0.018 * (1 + Math.sin(wave - t * 4)) + 0.017 * boost;
      this.rim.put(r * Math.cos(a), r * Math.sin(a), 0.175, 0, 0, 0, size, size, size, i);
    }
    this.rim.done();
  }
}
