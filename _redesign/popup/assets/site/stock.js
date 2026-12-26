/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The card everything is cut from.
import { look, w } from './lamp.js';
import { stuff } from './kit/look.js';
import * as T from './kit/three.min.js';
import { V } from './kit/geo.js';

/* stuff to make things from */
export const grain = look.tile({
  size: 512,
  bump: 0.5,
  dark: 0.4,
  height:
    'h=.5+.10*(tf(p,24.)-.5)+.05*(tf(p.yx,90.)-.5);vec2 q=p*46.;for(int i=0;i<3;i++){float fi=float(i);vec2 c=floor(q+fi*.37),f=fract(q+fi*.37)-.5;vec3 r=h23(mod(c,46.)+fi*9.);float a=r.x*6.283;f+=(r.yz-.5)*.5;float d=abs(dot(f,vec2(-sin(a),cos(a))))+max(abs(dot(f,vec2(cos(a),sin(a))))-.33,0.)*3.;h+=.05*smoothstep(.045,.0,d);}',
  colour: 'float s=tf(p+.3,60.);c=vec3(.90+.16*s-.05*step(.985,h21(floor(p*300.))));rough=.93;',
});
const pin3 = (o) =>
  stuff(grain, { map: 'tri', scale: 0.5, local: true, colours: true, vary: 0.04, bump: 0.3, ...o });
export const uNight = { value: 0 };
const glowing = (m, k0, k1) => {
  const f = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    f(s);
    s.fragmentShader = s.fragmentShader.replace(
      'totalEmissiveRadiance+=glow;',
      `totalEmissiveRadiance+=diffuseColor.rgb*mix(${k0.toFixed(2)},${k1.toFixed(2)},uNight);`,
    );
  };
  return m;
};
look.r.localClippingEnabled = true;
// each spread has its own stock of card, and nothing on it can show through the two pages it sits between
w.stock = () => {
  const cut = [new T.Plane(V(0, 1, 0), 0.012), new T.Plane(V(0, 1, 0), 0.012)],
    own = (m) => {
      m.side = T.DoubleSide;
      m.clippingPlanes = cut;
      m.clipShadows = true;
      return m;
    },
    lit = (key) =>
      own(
        stuff(grain, {
          map: 'tri',
          scale: 0.5,
          local: true,
          colours: true,
          vary: 0.04,
          bump: 0.3,
          head: 'uniform float uNight;',
          uniforms: { uNight },
          key,
        }),
      );
  return {
    cut,
    paper: own(pin3({})),
    paperTint: own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })),
    glow: glowing(lit('win'), 0.2, 1.25),
    glowMoon: glowing(lit('moon'), 0.1, 1.1),
    printed: (t) =>
      own(
        stuff(grain, {
          map: 'tri',
          scale: 0.5,
          local: true,
          vary: 0.03,
          bump: 0.3,
          head: 'uniform sampler2D uPrint;',
          extra: 'if(abs(G.z)>.5)c*=texture2D(uPrint,vT).rgb;',
          uniforms: { uPrint: { value: t } },
          key: 'print',
        }),
      ),
  };
};
export const bare = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide });
