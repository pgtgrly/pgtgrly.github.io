/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A signal sail hoisted from the yard. The weave, seams and gold piping
// bend with the fabric. All ships use one cut of canvas and one texture.
import * as T from './kit/three.min.js';
import { drawn, sheet, V } from './kit/geo.js';
import { draw } from './marks.js';

// A fouled anchor for voyages without a cargo of apps.
export const anchor = {
  mark: 'M46 30A13 13 0 1 1 54 30V37H68V45H54V79Q70 76 76 61L66 63L82 45L90 67L84 64Q76 83 50 92Q24 83 16 64L10 67L18 45L34 63L24 61Q30 76 46 79V45H32V37H46Z M44 18A6 6 0 1 0 56 18A6 6 0 1 0 44 18Z',
};
const palettes = {
  attract: ['#9a1c28', '#ffdb7c', '#fff7df', 1],
  orbit: ['#251e58', '#65e1dc', '#ffda6b', 2],
  pour: ['#05646a', '#fff2bb', '#9ef7ff', 3],
};
const body = `vec3 cloth(vec2 q) {
  float d=1.-q.y, t=uTime*(2.8+uFlow*.18), a=4.8*q.x+3.*d;
  float wind=mix(.25,1.,uFill);
  float kick=sin(uKick*2.2)*uKick*uTack;
  float z=(.085+d*.21)*wind*sin(a+t)+.35*wind*d*d + kick*d*.43*sin(a+t*1.35);
  float x=q.x-.5+d*(.026*wind-.018*sin(a*.65+t*.7)-kick*.078);
  float y=q.y-.5-.028*sin(q.x*3.14159)+.012*d*sin(t+q.x*4.);
  y+=kick*.094*d*(sin(q.x*4.+t*uFlow*.8)+.65);
  return vec3(x,y,z+.023*sin(23.*q.x+2.5*d+t));
}`;

function pattern(ctx, w, h, app, [bg, thread, ink]) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.strokeStyle = thread;
  ctx.lineWidth = 6;
  ctx.strokeRect(9, 9, w - 18, h - 18);
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.restore();
  const radius = Math.min(w, h) * 0.52;
  for (const d of [-1, 1]) {
    const x = w / 2 + d * (w * 0.25 + radius * 0.35);
    ctx.fillStyle = thread;
    for (let i = 1; i <= 5; i++) {
      const y = (h * i) / 6;
      const r = i === 3 ? 9 : 5;
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x, y - r * 2);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#12172a';
  draw(ctx, app, w / 2 + 2, h / 2 + 5, radius * 1.78);
  ctx.fillStyle = ink;
  draw(ctx, app, w / 2, h / 2, radius * 1.78);
  for (const x of [19, w - 19]) {
    ctx.beginPath();
    ctx.arc(x, 19, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#c09042';
    ctx.fill();
    ctx.strokeStyle = '#fff7c8';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export class Signal {
  constructor(s, cloth) {
    const w = s.w,
      narrow = w.narrow;
    this.map = drawn(narrow ? 448 : 384, narrow ? 256 : 352, () => {});
    this.map.anisotropy = 2;
    this.kick = { value: 0 };
    this.flow = { value: 1 };
    this.tack = { value: 1 };
    const clothSet = cloth(w, {
      map: this.map,
      vert: body,
      head: 'uniform float uKick,uFill,uFlow,uTack;',
      uniforms: { uTack: this.tack, uKick: this.kick, uFill: s.uFill, uFlow: this.flow },
      key: 'signal',
      thru: 0.48,
      frag: 'diffuseColor.rgb*=.94+.18*vn(vQ*vec2(206.,134.))-.023*cos(vQ.x*480.)-.027*cos(vQ.y*644.);',
    });
    const sail = (this.sail = new T.Mesh(
      sheet(32, 22, (a, b) => [a, b, 0]),
      clothSet.m,
    ));
    sail.customDepthMaterial = clothSet.d;
    sail.frustumCulled = false;
    sail.position.copy(narrow ? V(-0.76, 12.66, 1.86) : V(6.22, 9.29, 0.64));
    sail.scale.copy(narrow ? V(3.88, 2.03, 0.55) : V(5.36, 4.83, 1.2));
    sail.rotation.z = narrow ? -0.04 : -0.16;
    sail.visible = false;
    s.group.add(sail);
  }
  raise(app) {
    this.sail.visible = !!app;
    if (!app) return;
    const set = palettes[app.motion] ?? ['#48214b', '#f2b14b', '#f7f4da', 1];
    this.flow.value = set[3];
    this.map.repaint((x, w, h) => pattern(x, w, h, app, set));
    this.kick.value = 0.97;
    this.tack.value = 1;
  }
  catchWind(still) {
    // A still can alternate between both tacks without waiting for a wave.
    this.tack.value *= -1;
    this.kick.value = still ? 0.95 : 1.3;
  }
  tick(dt) {
    this.kick.value *= Math.exp(-dt * 3.55);
  }
}
