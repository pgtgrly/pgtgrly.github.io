/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The socket takes a second kind of cartridge: an oscilloscope. A brass
// collar holds its phosphor screen, with a physical row of bars below it.
import * as T from './kit/three.min.js';
import { Many, join, paint, drawn } from './kit/geo.js';
import { draw } from './marks.js';
import { apps } from './apps.js';
import { spelling } from './words.js';

const tau = 2 * Math.PI;
const inks = {
  attract: ['#ff6232', '#4ccfff'],
  orbit: ['#ffc348', '#dc72ff'],
  pour: ['#46fff0', '#ffbd3d'],
};
function grid(ctx, n, app, wide) {
  const [a, b] = inks[app?.motion] ?? inks.pour;
  const h = n / 2;
  ctx.save();
  const centre = ctx.createRadialGradient(h, h, 0, h, h, h);
  centre.addColorStop(0, '#135856');
  centre.addColorStop(1, '#001121');
  ctx.fillStyle = centre;
  ctx.fillRect(0, 0, n, n);
  ctx.translate(h, h);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#4fd1da4d';
  ctx.beginPath();
  for (let k = -8; k <= 8; k++) {
    ctx.moveTo(-h, (k * h) / 8);
    ctx.lineTo(h, (k * h) / 8);
    ctx.moveTo((k * h) / 8, -h);
    ctx.lineTo((k * h) / 8, h);
  }
  ctx.stroke();
  for (let k = 0; k < 60; k++) {
    ctx.rotate(tau / 60);
    ctx.fillStyle = k % 5 ? '#56bcbc' : '#fffdd1';
    ctx.fillRect(-1.4, h * (k % 5 ? 0.94 : 0.895), 2.8, h * 0.09);
  }
  const face = ctx.createLinearGradient(...(app?.motion === 'attract' ? [-h, 0, h, 0] : [0, -h, 0, h]));
  face.addColorStop(0.41, a);
  face.addColorStop(0.59, b);
  ctx.fillStyle = face;
  ctx.shadowBlur = n * 0.052;
  ctx.shadowColor = a;
  draw(ctx, app, 0, wide ? 0 : n * 0.075, n * (wide ? 0.78 : 0.683));
  ctx.shadowBlur = 0;
  for (let y = -h; y <= h; y += 4) {
    ctx.fillStyle = '#00181040';
    ctx.fillRect(-h, y, n, 1);
  }
  const glass = ctx.createLinearGradient(0, -h, 0, h);
  glass.addColorStop(0, '#e1f8ff40');
  glass.addColorStop(0.38, '#ffffff00');
  glass.addColorStop(0.94, '#86fff400');
  glass.addColorStop(1, '#86fff459');
  ctx.fillStyle = glass;
  ctx.fillRect(-h, -h, n, n);
  ctx.restore();
}

function instrument(S) {
  const b = S.B.big,
    wide = S.B.layout === 'wide';
  const [x, z, w] = b.studio,
    [px, pz, pw] = b.plate;
  const rx = wide ? 165.2 : px,
    rz = wide ? 133 : pz - 22.9;
  const r = w * 0.39;
  const body = [];
  const block = (x, y, z, w, h, d, col, rough = 0.45, metal = 0.12) => {
    body.push(paint(new T.BoxGeometry(w, h, d).translate(x, y, z), col, rough, metal));
  };
  const drum = (x, y, z, r, h, c, m = 0.5, n = 64) => {
    body.push(paint(new T.CylinderGeometry(r, r, h, n).translate(x, y, z), c, 0.3, m));
  };
  // Cast flange, brass pins, insulating ring and the two binding posts.
  drum(x, 1.18, z, w * 0.49, 2.3, '#1b3636');
  drum(x, 2.72, z, w * 0.473, 1.12, '#d39c45', 0.81);
  drum(x, 3.96, z, w * 0.433, 1.36, '#161c1a');
  drum(x, 4.67, z, r * 1.014, 0.35, '#cfad85', 0.92);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    const X = x + Math.cos(a) * w * 0.454,
      Z = z + Math.sin(a) * w * 0.454;
    drum(X, 3.56, Z, 0.58, 0.58, '#dbcbb7', 0.76, 8);
    block(X, 3.87, Z, 0.72, 0.1, 0.18, '#3d3227');
  }
  if (!wide)
    for (let i = 0; i < 2; i++) {
      const a = x + w * (i ? 0.81 : 0.62),
        c = z - 5.2;
      drum(a, 1.04, c, 3.58, 2.07, '#edbc76', 0.73, 24);
      drum(a, 3.03, c, 3.09, 2.22, i ? '#211f1f' : '#c73b18', 0.14, 24);
      drum(a, 4.21, c, 1.87, 0.28, '#b4a9a4', 0.57, 24);
      drum(a, 4.37, c, 1.27, 0.18, '#101516', 0.02, 24);
    }
  const span = pw * 0.85;
  block(rx, 3.72, rz, span + 3, 1.36, 9.25, '#a88943', 0.35, 0.69);
  block(rx, 4.5, rz, span + 2, 0.56, 8.47, '#041619');
  for (const dir of [-1, 1])
    for (let i = 0; i < 22; i++)
      block(rx + span * (i / 21 - 0.5), 3.51, rz + dir * 4.92, 1, 0.32, 1.25, '#d0a457', 0.34, 0.68);
  const parts = S.one(join(body), S.lacquer);
  let owner,
    hue,
    clock = 0;
  const screen = drawn(384, 384, (c, n) => grid(c, n, apps.app, wide));
  const face = S.one(
    new T.CircleGeometry(r, 76).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: screen }),
    { cast: false },
  );
  face.position.set(x, 4.92, z);
  const n = 64;
  const bars = new Many(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), n, {
    colours: true,
    shadow: false,
    receive: false,
  });
  S.scene.add(bars.mesh);
  function tune(app) {
    if (app === owner) return;
    if (owner) screen.repaint((c, n) => grid(c, n, app, wide));
    clock = 0;
    owner = app;
    hue = (inks[app?.motion] ?? inks.pour).map((t) => new T.Color(t));
  }
  function tick(dt, state) {
    if (Math.abs(state.u - 2) > 0.87) return;
    if (!state.still) clock += dt;
    const k = state.whole ? -1 : 1;
    const t = clock * k * (1 + (state.over || 0) * 4);
    const f = owner?.motion;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n - 0.5;
      const line =
        f === 'attract'
          ? Math.sin(t * 5 + Math.abs(u) * 38) * (1 - 0.7 * Math.abs(u))
          : f === 'orbit'
            ? Math.sin(t * 2 + u * 13) * Math.cos(t * 1.4 + u * 6)
            : Math.sin(25 * u - t * 3.2) * 0.6 + Math.sin(9 * u - t * 1.2) * 0.39;
      const h = state.whole ? 1.2 + 0.86 * Math.abs(line) : 0.68;
      bars.put(rx + u * span, 4.98, rz + line * 2.75 * k, 0, 0, 0, (span / n) * 0.77, 0.28, h, i);
      bars.tint(i, hue[Number((f === 'attract' ? u : line) * k > 0)]);
    }
    bars.done();
    face.material.color.setScalar(1.45 + 0.35 * Math.sin(t * 3) + (state.over || 0) * 1.35);
  }
  return {
    tune,
    tick,
    show(on) {
      parts.visible = face.visible = bars.mesh.visible = on;
    },
  };
}

export function tune(S) {
  const app = apps.app;
  S.radio = !!app && !spelling(app).before;
  for (const part of [S.stBase, S.can, S.crack, S.cap, S.star, ...S.socks]) part.visible = !S.radio;
  for (const t of S.tiles) t.g.visible = !S.radio;
  if (S.radio) {
    S.signal ??= instrument(S);
    S.signal.tune(app);
  }
  S.signal?.show(S.radio);
}
