/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What things in the room are made of. Every material is also lit by the picture on the screen.
import * as T from './kit/three.min.js';
import { paint, painted } from './kit/geo.js';
import { stuff } from './kit/look.js';

export const BEIGE = [0.76, 0.69, 0.55];

// one colour for a whole piece, and how it takes the light
export const dye = (g, [r, gr, b], { rough = 0.6, metal = 0, glow = 0 } = {}) =>
  paint(g, new T.Color(r, gr, b), rough, metal, glow);

// a shape turned on a wheel. `points` are [from the middle, height]; a smooth one is drawn through them
export function turned(points, { smooth = 0, round = 64 } = {}) {
  let line = points.map(([a, b]) => new T.Vector2(a, b));
  if (smooth) {
    const curve = new T.CatmullRomCurve3(
      points.map(([a, b]) => new T.Vector3(a, b, 0)),
      false,
      'centripetal',
    );
    line = curve.getPoints(smooth).map((p) => new T.Vector2(Math.max(0, p.x), p.y));
  }
  return new T.LatheGeometry(line, round);
}

// The baked grain belongs to this light. The room can be rebuilt at a
// new aspect ratio without allocating three more pairs of render targets.
const surfaces = new WeakMap();
function finish(look) {
  const plastic = look.tile({
    size: 512,
    bump: 0.004,
    dark: 0,
    height: 'h=.5+.5*tf(p,48.)*.3+tn(p*160.,160.)*.12;',
    colour: 'c=vec3(.93+.07*tf(p,6.));rough=.52+.12*tf(p,12.);',
  });
  // boards of dark wood: growth rings cut lengthways, pores that follow them, and a seam now and then
  const wood = look.tile({
    size: 1024,
    bump: 0.05,
    dark: 0.3,
    height: `float board=floor(p.y*4.),in_=fract(p.y*4.);float x=p.x+board*.37;
      float bend=tf(vec2(x*2.,p.y*4.),2.)*.5+tf(vec2(x,p.y*2.)+board*.2,4.)*.35;
      float rings=.5+.5*sin((p.y*4.+bend*1.7)*52.);rings=pow(rings,1.6);
      float pores=smoothstep(.62,.9,tn(vec2(p.x*24.,p.y*340.),340.))*(.35+.65*rings);
      float seam=smoothstep(0.,.012,in_)*smoothstep(1.,.988,in_);
      h=.5+.05*rings-.07*pores-.25*(1.-seam);id=vec3(rings,fract(board*.618+.2),pores);`,
    colour:
      'c=mix(vec3(.115,.048,.022),vec3(.245,.112,.050),id.x*.55+.35*tf(p,3.))*(.78+.44*id.y)*(1.-.55*id.z);c*=smoothstep(.2,.45,h);rough=.34+.22*id.z+.08*id.x;',
  });
  const wall = look.tile({
    size: 512,
    bump: 0.012,
    dark: 0,
    height: 'h=.5+tf(p,24.)*.25+tn(p*90.,90.)*.1;',
    colour: 'c=vec3(.92+.08*tf(p,5.));rough=.93;',
  });
  return { plastic, wall, wood };
}
export function matter(look, tube) {
  if (!surfaces.has(look)) surfaces.set(look, finish(look));
  const { plastic, wall, wood } = surfaces.get(look);
  const lit = (m) => tube.light(m);
  return {
    beige: lit(stuff(plastic, { scale: 0.8, tint: BEIGE, vary: 0.05, key: 'beige' })),
    desk: lit(stuff(wood, { map: 'flat', scale: 0.17, vary: 0.1, key: 'desk' })),
    wall: lit(stuff(wall, { scale: 0.22, tint: [0.17, 0.13, 0.27], vary: 0.1, key: 'wall' })),
    paint: lit(painted({ key: 'things' })),
    coat: lit(painted({ key: 'coat', coat: 0.8 })),
    glass: glass(tube),
  };
}

// clear glass: what shines on it is added, and it hides a little at its edges, where you look through more of it
function glass(tube) {
  const m = tube.light(
    new T.MeshPhysicalMaterial({
      color: 0x0a1210,
      roughness: 0.04,
      side: T.DoubleSide,
      envMapIntensity: 1.6,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.blending = T.CustomBlending;
  m.blendSrc = T.OneFactor;
  m.blendDst = T.OneMinusSrcAlphaFactor;
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    before(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);vec3 side=mix(vec3(.10,.16,.34),vec3(.62,.36,.15),smoothstep(-.7,.7,normal.x));
      gl_FragColor=vec4(outgoingLight+side*rim*.62+vec3(.004,.006,.007),.05+.4*rim);`,
    );
  };
  const key = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => key() + ' clear';
  return m;
}
