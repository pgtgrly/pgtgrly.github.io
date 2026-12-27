/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Calm ground for the words. A printed map stops its line work around a name, so every line of text gets its own clear strip and every longer note its own frame.
const HEAD = `#version 300 es
precision highp float;`;
export const CALM_V = `${HEAD}in vec2 a;in vec4 b;in vec4 c;uniform vec4 uView;uniform vec2 uRes;out vec2 vp;flat out vec4 vb;flat out vec4 vc;void main(){vp=a;vb=b;vc=c;vec2 s=(a-uView.xy)/uView.z;gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,0.,1.);}`;
// b: middle and half size; c: frame or strip, one screen pixel in units
export const CALM_F = `${HEAD}in vec2 vp;flat in vec4 vb;flat in vec4 vc;uniform vec4 uView;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float box(vec2 d,vec2 s,float r){vec2 q=abs(d)-s+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 d=vp-vb.xy;float u=vc.y,px=uView.z;vec3 pa=vec3(.985,.968,.915);if(vc.x>.5){vec2 q=abs(d)-vb.zw;float e=max(q.x,q.y),k=7.*u-length(q);e=max(e,k);float a=1.-smoothstep(-px*.6,px*.6,e);float w=max(px*.55,.7*u),l=max(1.-smoothstep(w-px*.5,w+px*.5,abs(e+1.2*u)),.8*(1.-smoothstep(px*.1,px*1.1,abs(e+4.4*u))));o=vec4(mix(pa,vec3(.17,.15,.17),l)*a,a);return;}
float e=box(d,vb.zw,6.*u)+(n(vp/u*.11)-.5)*5.*u+(n(vp/u*.45)-.5)*1.6*u;float a=.95*(1.-smoothstep(-2.6*u,.8*u,e));o=vec4(pa*a,a);}`;
export function calmGround(g, map, L) {
  const was = map.style.transform;
  map.style.transform = 'none';
  const o = map.getBoundingClientRect(),
    k = L.k,
    u = 1 / k,
    D = [],
    I = [];
  const add = (l, t, r, b, kind) => {
    const x = (l + r) / 2,
      y = (t + b) / 2,
      w = (r - l) / 2,
      h = (b - t) / 2,
      m = 6 * u,
      i = D.length / 10;
    for (const [p, q] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      D.push(x + p * (w + m), y + q * (h + m), x, y, w, h, kind, u, 0, 0);
    I.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const up = L.top + L.rim,
    X = (v) => (v - o.left) * u,
    Y = (v) => (v - o.top) * u - up,
    range = document.createRange();
  for (const e of map.querySelectorAll('[data-at]')) {
    const note = e.classList.contains('note'),
      R = [];
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      if (!walk.currentNode.data.trim()) continue;
      range.selectNodeContents(walk.currentNode);
      for (const r of range.getClientRects()) if (r.width > 2) R.push([r.left, r.top, r.right, r.bottom]);
    }
    if (note)
      for (const b of e.querySelectorAll('.go > *, .apps-nav')) {
        const r = b.getBoundingClientRect();
        if (r.width) R.push([r.left, r.top, r.right, r.bottom]);
      }
    if (!R.length) continue;
    if (note) {
      const px = L.small ? 13 : 18,
        py = L.small ? 12 : 15;
      add(
        X(Math.min(...R.map((r) => r[0])) - px),
        Y(Math.min(...R.map((r) => r[1])) - py),
        X(Math.max(...R.map((r) => r[2])) + px),
        Y(Math.max(...R.map((r) => r[3])) + py),
        1,
      );
    } else for (const r of R) add(X(r[0] - 7), Y(r[1] - 3), X(r[2] + 8), Y(r[3] + 3), 0);
  }
  map.style.transform = was;
  return D.length ? g.mesh([2, 4, 4], new Float32Array(D), new Uint32Array(I)) : null;
}
