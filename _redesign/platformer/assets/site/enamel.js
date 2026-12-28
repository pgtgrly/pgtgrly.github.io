/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// On the back of the studio badge, a stamped enamel pin. The same
// brass blank and the same tiny sheet of ink are used for every app.
import * as T from './kit/three.min.js';
import { list } from './words.js';
import { draw } from './marks.js';
import { hear } from './noise.js';
import { still } from './page.js';
const { PI, cos, sin, abs } = Math;
const colours = {
  attract: ['#d44a36', '#8d2919'],
  orbit: ['#23569a', '#101b44'],
  pour: ['#0a9a91', '#0d475d'],
};
function stamp(ctx, app) {
  const [light, deep] = colours[app.motion] || ['#9360ab', '#35204b'];
  const disk = (r, ink) => {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(128, 128);
  const brass = ctx.createLinearGradient(-108, -98, 100, 106);
  for (const [at, shade] of [
    [0, '#a66528'],
    [0.23, '#ffc861'],
    [0.38, '#fff5c2'],
    [0.5, '#d89b40'],
    [0.8, '#ffe995'],
    [1, '#84411c'],
  ])
    brass.addColorStop(at, shade);
  ctx.fillStyle = brass;
  ctx.fillRect(-128, -128, 256, 256);
  disk(122, '#5d361f');
  disk(120, brass);
  disk(111, deep);
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = brass;
    ctx.fillRect(-1.9, -108, 3.8, i % 4 ? 4 : 9);
    ctx.rotate(PI / 24);
  }
  disk(96, brass);
  disk(90, deep);
  const field = ctx.createRadialGradient(-28, -38, 5, 0, 0, 104);
  field.addColorStop(0, light);
  field.addColorStop(1, deep);
  disk(87, field);
  ctx.fillStyle = '#fff4d61d';
  for (let i = 0; i < 32; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-2, -86);
    ctx.lineTo(4, -86);
    ctx.fill();
    ctx.rotate(PI / 16);
  }
  ctx.fillStyle = '#100f1e';
  draw(ctx, app, 0, 6, 143);
  ctx.fillStyle = brass;
  draw(ctx, app, 0, 1, 143);
  ctx.fillStyle = '#fff6dd';
  draw(ctx, app, -1, -2, 139);
  ctx.beginPath();
  ctx.arc(0, 0, 86, PI * 1.1, PI * 1.94);
  ctx.quadraticCurveTo(-18, -42, -81, -27);
  ctx.fillStyle = '#ffffff29';
  ctx.fill();
  ctx.restore();
}

export function reverse({ scene, disc, face, X, R, tip }) {
  const card = new T.Group();
  card.position.copy(disc.position);
  face.position.sub(disc.position);
  disc.position.set(0, 0, 0);
  card.add(face, disc);
  scene.add(card);
  // Include the material in the scene's parallel warm-up, but don't
  // allocate or upload its pixels until somebody visits the other side.
  let plate, print;
  if (list.some((app) => !app.spell?.length)) {
    print = new T.Texture();
    print.colorSpace = T.SRGBColorSpace;
    plate = new T.Mesh(
      face.geometry,
      new T.MeshStandardMaterial({ map: print, metalness: 0.12, roughness: 0.4 }),
    );
    plate.position.z = -0.214;
    plate.rotation.y = PI;
    plate.visible = false;
    card.add(plate);
  }
  let surface,
    painted,
    next,
    angle = 0,
    from = 0,
    to = 0,
    at = 0;
  const paint = () => {
    if (!next || next === painted) return;
    if (!surface) {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      surface = c.getContext('2d', { alpha: false });
      print.image = c;
    }
    stamp(surface, next);
    print.needsUpdate = true;
    painted = next;
  };
  function turn(side, instant) {
    from = angle;
    to = side ? PI : 0;
    at = still || instant ? 0 : performance.now();
  }
  return {
    select(app, first) {
      next = app && !app.spell?.length ? app : null;
      turn(next, first);
    },
    flip() {
      if (!next) return;
      turn(!to);
      hear('letter', X, { n: to ? 3 : 4 });
    },
    pose() {
      if (next) paint();
      if (at) {
        const t = Math.min(1, (performance.now() - at) / 415);
        angle = from + (to - from) * t * t * (3 - 2 * t);
        if (t >= 1) at = 0;
      } else angle = to;
      const s = sin(angle),
        c = cos(angle);
      if (plate) plate.visible = angle > 0.001;
      card.rotation.y = angle;
      card.position.z = 0.51 + R * abs(s);
      tip.value.set(0.214 * s, 1 / Math.max(0.015, c));
      return angle > 0.005;
    },
  };
}
