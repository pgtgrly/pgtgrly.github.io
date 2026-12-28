/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// All the paint on the wall, laid down in a picture of its own before the wall is lit: x red earth, y charcoal, z scraped to the
// bright rock, w yellow earth. How much of each really stays is the stone's business: see `spray`, `rub` and `stick`.
import * as T from '../kit/three.min.js';
import { layers } from '../hand/layers.js';
import { NOISE } from './noise.js';
import { HEAD } from './bake.js';
import { LIGHT } from './light.js';

const ONE_LESS = 203; // what is there already, less what comes on top: each pigment for itself
const grid = new T.PlaneGeometry(1, 1, 48, 32);
grid.translate(0.5, 0.5, 0);
// a sheet for the graphics card: up to four pigments in one
export function pack(sheets, at) {
  const { pixels, w, h } = layers(sheets, at);
  return texture(pixels, w, h);
}
export function texture(d, w, h, dynamic = false) {
  const t = new T.DataTexture(d, w, h);
  t.flipY = true;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.anisotropy = 4;
  // There is one renderer. A static pigment sheet is never edited after
  // upload and a lost context returns the page to its HTML version.
  if (!dynamic)
    t.onUpdate = () => {
      t.image.data = null;
      t.onUpdate = null;
    };
  t.needsUpdate = true;
  return t;
}
export const VERT = `uniform sampler2D big;uniform vec4 bigBox,place;out vec2 p;
  void main(){p=place.xy+position.xy*place.zw;float z=textureLod(big,(p-bigBox.xy)/bigBox.zw,0.).x;gl_Position=projectionMatrix*viewMatrix*vec4(p,z,1.);}`;
export const HOLD = `
float grit(vec2 p){return rnd(ivec2(floor(p*420.)),3).x*.55+rnd(ivec2(floor(p*190.)),4).y*.45;}
// blown from the mouth: fine drops that lie closer and closer
float spray(float a,float g){return clamp((a*1.42-(.10+.92*g))/.34,0.,1.);}
// rubbed on with a pad: it takes on the high grains first
float rub(float a,float g,float hi){return clamp((a*1.5-(.72-.5*hi)*(.55+.9*g))/.4,0.,1.);}
// a burnt stick skips over whatever lies low
float stick(float a,float g,float hi){return clamp((a*1.42-(.98-.78*hi)*(.7+.5*g))/.26,0.,1.);}
`;
export const paintMaterial = (u, uniforms, body) =>
  new T.ShaderMaterial({
    glslVersion: '300 es',
    uniforms: { ...u, ...uniforms },
    vertexShader: VERT,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: ONE_LESS,
    fragmentShader: `${HEAD}in vec2 p;out vec4 o;${NOISE}${LIGHT}${HOLD}uniform vec4 place;
      ${body}`,
  });
export const decal = (material, order = 0) => {
  const m = new T.Mesh(grid, material);
  m.frustumCulled = false;
  m.renderOrder = order;
  return m;
};
// a painting that stays: it can be blown on from a point, and washed off from above
export function picture(u, map, place, order) {
  const own = {
    map: { value: map },
    place: { value: new T.Vector4(...place) },
    from: { value: new T.Vector3(0, 0, 9) }, // blown on: from where, and how far it has got
    wash: { value: 0 },
    much: { value: 1 },
  };
  const m = decal(
    paintMaterial(
      u,
      own,
      `uniform sampler2D map;uniform vec3 from;uniform float wash,much;
    void main(){
      vec2 q=(p-place.xy)/place.zw;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)discard;
      vec4 a=texture(map,q)*much;
      Stone s=stone(p);float g=grit(p),hi=clamp(smoothstep(-.7,.8,s.deep)*.45+smoothstep(.25,.75,s.grain)*.6,0.,1.);
      a*=smoothstep(0.,.16,from.z-length(p-from.xy)-fbm(p*9.,0,61,2)*.1);
      // water comes down in streaks and takes the high places first
      float run=wash*1.35-(1.-q.y)-noise(vec2(p.x*24.,p.y*1.5),0,71)*.16-(1.-hi)*.06;
      a*=1.-smoothstep(0.,.10,run)*.97;
      o=vec4(spray(a.x,g),stick(a.y,g,hi),rub(a.z,g,hi),spray(a.w,g));
    }`,
    ),
    order,
  );
  return Object.assign(m, { own });
}
