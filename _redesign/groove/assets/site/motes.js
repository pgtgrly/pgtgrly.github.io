/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sparks, smoke and scraps: small round things that fly, drawn over the picture where they are.
const MOST = 160,
  { cos, exp, random, sin, PI } = Math;
const VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec3 uEye; uniform mat3 uLook; uniform float uLens; uniform vec2 uRes; out vec4 v;
void main(){ vec3 d=transpose(uLook)*(a.xyz-uEye); gl_Position=vec4(d.x/(d.z*uLens)*uRes.y/uRes.x,d.y/(d.z*uLens),0.,1.); if(d.z<1.) gl_Position=vec4(9.); gl_PointSize=clamp(a.w/(d.z*uLens)*uRes.y,1.,uRes.y*.5); v=b; }`,
  FS = `#version 300 es
precision highp float; in vec4 v; out vec4 o; // v.w below nought is smoke: the whole part says which puff, the rest how thick
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f*=f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float puff(vec2 p,float s){ vec2 q=p*1.9+s*vec2(3.7,9.1); float w=n(q)*.55+n(q*2.3)*.3+n(q*5.1)*.15; return smoothstep(.95,.15,length(p)+(w-.5)*1.3); }
void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if(r>1.) discard;
  if(v.w>=0.){ float k=v.w*smoothstep(1.,.55,r); o=vec4(v.rgb*k,k*.4); return; }
  float s=floor(-v.w), d=puff(p,s)*smoothstep(1.,.7,r), lit=clamp(.5+(d-puff(p+vec2(-.22,-.26),s))*1.1,.12,1.); d*=fract(-v.w); o=vec4(v.rgb*(.3+1.9*lit)*d,d); }`;
export class Motes {
  constructor(m) {
    this.m = m;
    this.p = m.make(FS, VS, 'motes');
    this.list = [];
    this.data = new Float32Array(MOST * 8);
    const { gl } = m;
    this.vao = gl.createVertexArray();
    this.buffer = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
    }
    gl.bindVertexArray(null);
    this.plain = gl.createVertexArray();
  }
  throw(kind, [x, y, z]) {
    const add = (n, make) => {
      for (let i = 0; i < n; i++) {
        const a = random() * 2 * PI,
          up = random();
        this.list.push({ x, y, z, age: 0, one: i, ...make(a, up, random()) });
      }
    };
    if (kind === 'fuse') {
      add(5, (a, up, r) => ({
        vx: cos(a) * 46 * r,
        vy: sin(a) * 46 * r,
        vz: 30 + 70 * up,
        size: 1.2 + r,
        life: 0.3 + 0.3 * r,
        tone: 'spark',
      }));
      add(1, (a, up, r) => ({
        vx: cos(a) * 5,
        vy: sin(a) * 5,
        vz: 26,
        size: 9 + 6 * r,
        life: 1.3,
        tone: 'smoke',
        grow: 16,
      }));
    }
    if (kind === 'bang') {
      add(46, (a, up, r) => ({
        vx: cos(a) * (90 + 260 * r),
        vy: sin(a) * (90 + 260 * r),
        vz: 60 + 330 * up,
        size: 1.6 + 2 * r,
        life: 0.5 + 0.7 * r,
        tone: 'spark',
      }));
      add(18, (a, up, r) => ({
        vx: cos(a) * (70 + 190 * r),
        vy: sin(a) * (70 + 190 * r),
        vz: 80 + 230 * up,
        size: 4 + 5 * r,
        life: 1.1,
        tone: 'soot',
      }));
      add(16, (a, up, r) => ({
        vx: cos(a) * 95 * r,
        vy: sin(a) * 95 * r,
        vz: 30 + 130 * up,
        size: 20 + 20 * r,
        life: 1.2 + 1.5 * r,
        tone: 'smoke',
        grow: 34,
      }));
    }
    if (kind === 'tape')
      add(5, (a, up, r) => ({
        vx: cos(a) * 30,
        vy: sin(a) * 30,
        vz: 50 + 40 * up,
        size: 2 + r,
        life: 0.7,
        tone: 'tape',
      }));
    if (this.list.length > MOST) this.list.splice(0, this.list.length - MOST);
  }
  step(dt) {
    for (const p of this.list) {
      const heavy = p.tone === 'smoke' ? 0 : 520,
        drag = exp(-(p.tone === 'smoke' ? 1.6 : 0.7) * dt);
      p.age += dt;
      p.vz = (p.vz - heavy * dt) * drag;
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.z < -12 && p.vz < 0 && heavy) {
        p.z = -12;
        p.vz *= -0.4;
      }
      p.size += (p.grow ?? 0) * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }
  draw(into, view) {
    const n = this.list.length;
    if (!n) return;
    const { m, data } = this,
      { gl } = m;
    this.list.forEach((p, i) => {
      const k = 1 - p.age / p.life,
        [r, g, b, a] = {
          spark: [5 * k + 1, 2.6 * k * k + 0.3, 0.7 * k * k, k],
          soot: [0.012, 0.009, 0.008, 1],
          smoke: [
            0.1 + 0.5 * k ** 7,
            0.083 + 0.17 * k ** 7,
            0.074,
            -(p.one + 0.6 * k * (1 - exp(-p.age * 9))),
          ],
          tape: [0.8, 0.32, 0.04, 1],
        }[p.tone];
      data.set([p.x, p.y, p.z, p.size, r, g, b, a], i * 8);
    });
    m.use(this.p, into, { uEye: view.eye, uLens: view.lens });
    gl.uniformMatrix3fv(this.p.u.uLook, false, view.look);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 8);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, n);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.plain);
  }
}
