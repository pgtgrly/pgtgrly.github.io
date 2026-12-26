/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What flies about for a second or two: scraps of paper, shreds of balloon, sparks and dust.
import { gl, Program, layout } from './gpu.js';
import { hex } from './hall/pen.js';
import { LIGHT } from './hall/room.js';

const MOST = 420;
const SIZE = 12; // numbers for each
export class Bits {
  constructor() {
    this.list = [];
    this.data = new Float32Array(MOST * SIZE);
    this.store = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.store);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    const step = SIZE * 4;
    this.shape = layout([
      [0, this.store, 4, gl.FLOAT, false, step, 0, 1],
      [1, this.store, 4, gl.FLOAT, false, step, 16, 1],
      [2, this.store, 4, gl.FLOAT, false, step, 32, 1],
    ]);
    // a: where and how large; b: colour and how solid (above 1: a scrap of paper); c: how it is turned
    this.seen = new Program(
      `layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; uniform mat4 uAll; uniform vec3 uR,uU; out vec2 vQ; flat out vec4 vB; ` +
        LIGHT +
        `
void main(){ vec2 q=vec2(gl_VertexID==1||gl_VertexID==3?1.:-1.,gl_VertexID>1?1.:-1.); vQ=q; vec3 p,n=vec3(0,1,0); if(b.a>1.){ float s=sin(c.x),k=cos(c.x),u=sin(c.y),v=cos(c.y); vec3 x=vec3(k,s*u,s*v),y=vec3(0.,v,-u); n=cross(x,y); p=a.xyz+(x*q.x*c.z+y*q.y)*a.w; } else p=a.xyz+(normalize(uR)*q.x+normalize(uU)*q.y)*a.w;
  vec3 l=daylight(a.xyz,n)/3.14+SUNRAD*(b.a>1.?abs(dot(n,SUN)):.6)*sunny(a.xyz)/3.14; vB=vec4(b.rgb*(c.w>0.?vec3(c.w):l),b.a); gl_Position=uAll*vec4(p,1.); }`,
      `in vec2 vQ; flat in vec4 vB; out vec4 o; void main(){ float k=vB.a>1.?1.:vB.a*pow(max(0.,1.-dot(vQ,vQ)),1.5); o=vec4(vB.rgb*k,k); }`,
    );
  }
  /* one more. kind: 'scrap', 'dust' or 'spark' */
  add(kind, [x, y, z], [u, v, w], { ink = '#ffffff', size = 0.01, life = 2, wide = 1 } = {}) {
    if (this.list.length >= MOST) return;
    const r = Math.random;
    this.list.push({
      kind,
      p: [x, y, z],
      v: [u, v, w],
      ink: hex(ink),
      size,
      life,
      left: life,
      wide,
      a: r() * 6,
      b: r() * 6,
      da: (r() - 0.5) * 14,
      db: (r() - 0.5) * 14,
    });
  }
  burst(at, inks, n, speed, { up = 0.6, size = 0.011, life = 2.6 } = {}) {
    for (let i = 0; i < n; i++) {
      const [a, e, s] = [Math.random() * 6.283, Math.random(), speed * (0.35 + 0.65 * Math.random())];
      const h = Math.sqrt(1 - e * e);
      this.add('scrap', at, [Math.cos(a) * h * s, (e * 0.9 + up * 0.4) * s, Math.sin(a) * h * s], {
        ink: inks[i % inks.length],
        size: size * (0.7 + 0.7 * Math.random()),
        life: life * (0.6 + 0.5 * Math.random()),
        wide: 0.45 + 0.4 * Math.random(),
      });
    }
  }
  tick(dt) {
    for (const b of this.list) {
      b.left -= dt;
      const { p, v } = b;
      const drag = Math.exp(-dt * (b.kind === 'spark' ? 1.5 : b.kind === 'dust' ? 2.2 : 2.8));
      v[1] -= dt * { scrap: 5.2, dust: -0.02, spark: 5 }[b.kind];
      for (let i = 0; i < 3; i++) {
        v[i] *= drag;
        p[i] += v[i] * dt;
      }
      b.a += b.da * dt;
      b.b += b.db * dt;
      if (p[1] < 0.004) {
        p[1] = 0.004;
        v.fill(0);
        b.da = b.db = 0;
        if (b.kind === 'scrap') b.b = Math.PI / 2;
      }
    }
    this.list = this.list.filter((b) => b.left > 0);
  }
  draw(values, light = 1) {
    const { list, data } = this;
    if (!list.length) return;
    list.forEach((b, i) => {
      const k = b.left / b.life;
      const scrap = b.kind === 'scrap';
      const size = scrap
        ? b.size * Math.min(1, k * 5)
        : b.kind === 'dust'
          ? b.size * (2.2 - 1.2 * k)
          : b.size * k;
      data.set([...b.p, size, ...b.ink, scrap ? 2 : b.kind === 'dust' ? 0.16 * k : 1], i * SIZE);
      data.set([b.a, b.b, b.wide, b.kind === 'spark' ? 9 * light : 0], i * SIZE + 8);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, this.store);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, list.length * SIZE));
    this.seen.use(values);
    gl.bindVertexArray(this.shape);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.depthMask(false);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}
