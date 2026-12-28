/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stone's skin, worked out once on the graphics card: one sheet that comes round again after a metre or two.
import { compileScene } from '../linking.js';
import * as T from '../kit/three.min.js';
import { NOISE } from './noise.js';

const quad = new T.PlaneGeometry(2, 2);
const eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export const HEAD = `precision highp float;precision highp int;precision highp sampler2D;`;
// Queue the two skin programs and the four layout programs together. Only
// the latter are needed again, when the size of the wall changes.
let first = [];
const layout = new Map();
export async function stoneReady() {
  if (!first) return;
  const surfaces = first;
  first = null;
  await Promise.all(surfaces.map((s) => s.ready));
  for (const s of surfaces) s.draw();
}
export function bake(
  gl,
  w,
  h,
  body,
  uniforms = {},
  { wrap = T.RepeatWrapping, mips = true, type = T.HalfFloatType } = {},
) {
  const t = new T.WebGLRenderTarget(w, h, {
    type,
    depthBuffer: false,
    generateMipmaps: mips,
    minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter,
    magFilter: T.LinearFilter,
    wrapS: wrap,
    wrapT: wrap,
    anisotropy: mips ? 8 : 1,
  });
  let m = layout.get(body);
  if (m) {
    for (const [key, source] of Object.entries(uniforms)) m.uniforms[key].value = source.value;
  } else {
    m = new T.ShaderMaterial({
      glslVersion: '300 es',
      uniforms: Object.fromEntries(Object.entries(uniforms).map(([key, u]) => [key, { value: u.value }])),
      depthTest: false,
      depthWrite: false,
      vertexShader: 'out vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `${HEAD}in vec2 uv0;out vec4 o;${NOISE}\n${body}`,
    });
    if (!mips) layout.set(body, m);
  }
  const mesh = new T.Mesh(quad, m);
  mesh.frustumCulled = false;
  const s = new T.Scene().add(mesh);
  const draw = () => {
    const was = gl.getRenderTarget();
    gl.setRenderTarget(t);
    gl.render(s, eye);
    gl.setRenderTarget(was);
    if (mips) m.dispose();
    else for (const slot of Object.values(m.uniforms)) slot.value = null;
  };
  if (first && gl.getContext().getExtension('KHR_parallel_shader_compile')) {
    gl.setRenderTarget(t);
    first.push({ ready: compileScene(gl, s, eye), draw });
    gl.setRenderTarget(null);
  } else draw();
  return t;
}
// high: x how high in cm, y fine grain, z and w stains. lean: xy which way it leans, z how deep it lies, w which hollow it is
export function skin(gl, size, cells) {
  const high = bake(
    gl,
    size,
    size,
    `void main(){
      vec2 p=uv0,w=vec2(fbm(p*4.,4,3,3),fbm(p*4.,4,9,3))*.05;
      int n=${cells};
      vec2 b=bowls((p+w*.6)*float(n),n,21,.55,9.),wide=bowls((p+w*.7).yx*float(n/2),n/2,29,.6,9.);
      float small=bowls((p+w)*float(n*3),n*3,55,.4,7.).x;
      float where=smoothstep(-.12,.2,fbm(p*3.,3,71,3)),large=smoothstep(.02,.2,fbm(p*3.,3,171,3))*.75;
      float grain=fbm(p*48.,48,31,4);
      float pits=1.-smoothstep(0.,.16,bowls(p*70.,70,77,0.,20.).x);
      float tiny=bowls(p*110.,110,91,.3,12.).x;
      float h=mix(b.x*1.35,wide.x*2.1,large)+small*.16*(1.-where*.6)+fbm(p*9.,9,13,4)*.7;
      float fine=grain*.17+tiny*.05-pits*pits*.06;
      o=vec4(h+fine,fine*4.+.5,fbm(p*5.,5,111,5),fbm(p*14.,14,141,4));
    }`,
  );
  const lean = bake(
    gl,
    size,
    size,
    `uniform sampler2D high;void main(){
      vec2 e=vec2(1./${size}.,0.);
      float a=texture(high,uv0).x;
      vec2 g=vec2(texture(high,uv0+e.xy).x-texture(high,uv0-e.xy).x,texture(high,uv0+e.yx).x-texture(high,uv0-e.yx).x)/(2.*e.x);
      float m=0.;for(int k=0;k<12;k++){float q=float(k)*.5236;m+=texture(high,uv0+vec2(cos(q),sin(q))*${(0.42 / cells).toFixed(5)}).x;}
      vec2 w=vec2(fbm(uv0*4.,4,3,3),fbm(uv0*4.,4,9,3))*.05;
      o=vec4(g,a-m/12.,bowls((uv0+w*.6)*${cells}.,${cells},21,.55,9.).y);
    }`,
    { high: { value: high.texture } },
  );
  return { high: high.texture, lean: lean.texture };
}
