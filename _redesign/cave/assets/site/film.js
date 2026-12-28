/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From light to picture: a glow round the flame, the way film takes bright and dark, a little grain.
import { compileScene } from './linking.js';
import * as T from './kit/three.min.js';
import { NOISE } from './stone/noise.js';
import { sampleLimit } from './surface.js';
import { HEAD } from './stone/bake.js';

export function film(gl, soft) {
  const warming = [];
  const type = T.HalfFloatType;
  const choose = sampleLimit(gl.getContext());
  const main = new T.WebGLRenderTarget(4, 4, { type, samples: soft ? 0 : choose(2) });
  const paint = new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const small = [0, 1, 2, 3, 4].map(() => new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false }));
  const eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = (fragment, uniforms) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        glslVersion: '300 es',
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'out vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `${HEAD}in vec2 q;out vec4 o;${NOISE}${fragment}`,
      }),
    );
    m.frustumCulled = false;
    const s = new T.Scene().add(m);
    if (gl.getContext().getExtension('KHR_parallel_shader_compile')) warming.push(compileScene(gl, s, eye));
    return (to) => {
      gl.setRenderTarget(to);
      gl.render(s, eye);
    };
  };
  const du = { a: { value: null }, e: { value: new T.Vector2() } };
  const down = pass(
    `uniform sampler2D a;uniform vec2 e;void main(){vec3 c=vec3(0.);for(int k=0;k<4;k++){vec2 d=vec2(k&1,k>>1)*2.-1.;c+=min(texture(a,q+d*e).rgb,vec3(30.));}o=vec4(c*.25,1.);}`,
    du,
  );
  const u = { a: { value: main.texture }, t: { value: 0 }, wide: { value: 1 }, up: { value: 1 } };
  small.forEach((s, i) => (u[`g${i}`] = { value: s.texture }));
  const last = pass(
    `uniform sampler2D a,g0,g1,g2,g3,g4;uniform float t,wide,up;
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec3 c=texture(a,q).rgb,g=texture(g1,q).rgb*.2+texture(g2,q).rgb*.25+texture(g3,q).rgb*.3+texture(g4,q).rgb*.4;
    c+=g*.085;vec2 v=(q-.5)*vec2(min(wide,1.6),1.);c*=1.-.35*dot(v,v);
    c=pow(aces(c*1.02*up),vec3(1./2.2));c+=(rnd(ivec2(gl_FragCoord.xy),int(t*24.)).x-.5)*.022;o=vec4(c,1.);}`,
    u,
  );
  return {
    warming,
    main,
    paint,
    u,
    size(w, h) {
      main.setSize(w, h);
      paint.setSize(w, h);
      small.forEach((s, i) => s.setSize(Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1))));
      u.wide.value = w / h;
    },
    show(t) {
      let from = main;
      for (const s of small) {
        du.a.value = from.texture;
        du.e.value.set(0.5 / from.width, 0.5 / from.height);
        down(s);
        from = s;
      }
      u.t.value = t;
      last(null);
    },
  };
}
