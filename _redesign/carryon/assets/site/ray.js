/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The X-ray itself. Every shape adds, for each pixel, where the ray leaves it and takes away where the ray came in: what is left is its thickness.
// Times how dense it is, for soft, mixed and metal stuff, and the sums become a colour the way an airport machine does it.
import { gpu, HEAD } from './gpu.js';
import { NAMES, slot, takes } from './matter.js';

const SEE = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aAt; layout(location=1) in float aStuff;
uniform mat4 uView; uniform vec4 uPut[3]; uniform vec3 uTakes[${NAMES.length}]; uniform float uFade;
out vec3 vAt; flat out vec3 vTakes;
void main(){ vec4 p=vec4(aAt,1.); vAt=vec3(dot(uPut[0],p),dot(uPut[1],p),dot(uPut[2],p)); vTakes=uTakes[int(aStuff+.5)]*uFade; gl_Position=uView*vec4(vAt,1.); }`,
  THICK =
    HEAD +
    `in vec3 vAt; flat in vec3 vTakes; uniform vec3 uEye, uMid; uniform float uMark; out vec4 o;
void main(){ float t=distance(vAt,uEye)-distance(uMid,uEye); o=vec4(vTakes,uMark)*(gl_FrontFacing?-t:t); }`,
  SOFTEN =
    HEAD +
    `uniform sampler2D uFrom; uniform vec2 uRes, uStep; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/uRes; o=texture(uFrom,uv)*.204; for(int i=1;i<5;i++){ float w=exp(-float(i*i)*.12)*.204; o+=(texture(uFrom,uv+uStep*float(i))+texture(uFrom,uv-uStep*float(i)))*w; } o/=.204*(1.+2.*(exp(-.12)+exp(-.48)+exp(-1.08)+exp(-1.92))); }`,
  // from sums to colour. How metallic the stuff is gives the hue, how much of it there is the depth
  SHOW =
    HEAD +
    `uniform sampler2D uSum, uSoft; uniform vec2 uRes; uniform float uDpr, uTime, uCrisp; uniform int uOver; uniform vec3 uOnly; uniform vec4 uLens; out vec4 o;
// what is seen at p: itself, or what a glass held there makes bigger (x, y, radius, how strong)
vec2 through(vec2 p){ vec2 d=p-uLens.xy; float r=length(d)/max(1.,uLens.z); return r<1.?uLens.xy+d/mix(uLens.w,1.,pow(r,7.)):p; }
vec3 hue(float f){ vec3 soft=vec3(.075,.66,2.75), mid=vec3(1.62,.40,1.75), hard=vec3(2.05,1.06,.17); return f<.5?mix(soft,mid,smoothstep(.06,.5,f)):mix(mid,hard,smoothstep(.5,.86,f)); }
vec3 ink(vec4 s, float tb, float g){
  s=max(s,0.); s.rgb*=uOnly; float t=s.r+s.g+s.b, f=(s.g*.5+s.b)/max(1e-4,t);
  float e=(t-tb)/(.3+max(t,tb)); // the machine sharpens every edge
  t=max(0.,t*(1.+uCrisp*e))*g;
  float d=.95*log(1.+1.75*t)*(t+.03)/(t+.15); // thin cloth stays nearly white, and thick things go dark slowly, so what lies behind them can still be seen
  return exp(-hue(f)*d-vec3(.13,.13,.10)*max(0.,t-1.8)/(1.+.12*t));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec4 b=max(texture(uSoft,through(gl_FragCoord.xy)/uRes),0.); float tb=dot(b.rgb,uOnly);
  float g=1.+(grain(floor(gl_FragCoord.xy/uDpr*1.5),floor(uTime*12.))-.5)*.07;
  vec3 c=vec3(0.); // colours are averaged, not thicknesses: smooth edges on dark things
  for(int y=0;y<uOver;y++) for(int x=0;x<uOver;x++) c+=ink(textureLod(uSum,through(floor(gl_FragCoord.xy)+(vec2(x,y)+.5)/float(uOver))/uRes,0.),tb,g);
  c/=float(uOver*uOver); vec2 q=uv-.5; c*=vec3(1.)-vec3(.05,.045,.035)*dot(q,q)*1.6;
  o=vec4(c,1.);
}`;

export function machine(canvas, keep) {
  const g = gpu(canvas, keep),
    { gl } = g,
    see = g.make(THICK, SEE, 'see'),
    soften = g.make(SOFTEN, undefined, 'soften'),
    show = g.make(SHOW, undefined, 'show');
  takes.n = 3;
  let film = null,
    sum = null,
    half = [];
  const most = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));

  const glass = slot('glass');
  // sends a forged thing to the card
  const load = (forge) => {
    const n = forge.stuff.length,
      at = new Float32Array(n * 4);
    let far = [Infinity, Infinity, Infinity],
      near = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) {
        const v = (at[i * 4 + k] = forge.points[i * 3 + k]);
        if (v < far[k]) far[k] = v;
        if (v > near[k]) near[k] = v;
      }
      at[i * 4 + 3] = forge.stuff[i];
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(forge.faces), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return {
      vao,
      glass: forge.stuff.includes(glass),
      count: forge.faces.length,
      mid: [0, 1, 2].map((k) => (far[k] + near[k]) / 2),
      size: [0, 1, 2].map((k) => near[k] - far[k]),
    };
  };

  const resize = (w, h, samples) => {
    if (film && film.w === w && film.h === h && film.samples === samples) return;
    if (film) {
      gl.deleteFramebuffer(film);
      gl.deleteRenderbuffer(film.r);
      g.kill(sum);
      half.forEach(g.kill);
    }
    const r = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(most, samples), gl.RGBA16F, w, h);
    film = Object.assign(gl.createFramebuffer(), { w, h, r, samples });
    gl.bindFramebuffer(gl.FRAMEBUFFER, film);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r);
    sum = g.target(g.tex(w, h));
    half = [0, 1].map(() => g.target(g.tex(Math.ceil(w / 2), Math.ceil(h / 2))));
  };

  const none = gl.createVertexArray();
  // `things`: [{ mesh, put (3 by 4), fade }], seen from `eye` through `view`
  const draw = (
    things,
    { view, eye, dpr, time, only = [1, 1, 1], crisp = 0.6, over = 1, lens = [0, 0, 0, 1], part = null },
  ) => {
    resize(canvas.width * over, canvas.height * over, over > 1 ? 2 : 4);
    g.use(see, film, { uEye: eye, uTakes: takes });
    gl.uniformMatrix4fv(see.u.uView, false, view);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (const { mesh, put: m, fade = 1, mark = 0 } of things) {
      if (fade < 0.002) continue;
      const [x, y, z] = mesh.mid,
        rows = [m[0], m[3], m[6], m[9], m[1], m[4], m[7], m[10], m[2], m[5], m[8], m[11]];
      rows.n = 4;
      g.put({
        uPut: rows,
        uFade: fade,
        uMark: mark,
        uMid: [0, 1, 2].map((r) => m[r] * x + m[3 + r] * y + m[6 + r] * z + m[9 + r]),
      });
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(none);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, film);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sum);
    gl.blitFramebuffer(0, 0, film.w, film.h, 0, 0, film.w, film.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const r = 1.1 * dpr * over;
    g.use(soften, half[0], { uFrom: sum.t[0], uStep: [r / film.w, 0] });
    g.tri();
    g.use(soften, half[1], { uFrom: half[0].t[0], uStep: [0, r / film.h] });
    g.tri();
    g.use(show, null, {
      uSum: sum.t[0],
      uSoft: half[1].t[0],
      uDpr: dpr,
      uTime: time,
      uOnly: only,
      uCrisp: crisp,
      uLens: lens,
    });
    gl.uniform1i(show.u.uOver, over);
    if (part) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(...part);
    }
    g.tri();
    gl.disable(gl.SCISSOR_TEST);
  };
  return { ...g, load, draw };
}
