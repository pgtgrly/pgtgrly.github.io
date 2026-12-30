/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the box is made of: crackled paint, black plastic, steel, rubber and white enamel. All of it is lit by the tube too.
import * as T from './kit/three.min.js';
import { stuff } from './kit/look.js';

export function paint(tube) {
  const { look, u, phone, scene } = tube;
  const m = (tile, o) =>
    stuff(tile, {
      ...o,
      head: tube.lit + (o.head || ''),
      extra:
        (o.extra || '') + `glow+=thrown(W,n,c,${(o.sr ?? 0.7).toFixed(2)},${(o.shine ?? 0.3).toFixed(2)});`,
      uniforms: { ...u, ...o.uniforms },
      key: o.key,
    });
  const crackle = look.tile({
      size: 1024,
      bump: 1.0,
      dark: 0.9,
      height:
        'vec3 a=cells(p+.004*vec2(tn(p*40.,40.),tn(p.yx*40.+9.,40.)),64.);h=.5+.26*smoothstep(.0,.30,a.x)+.05*tf(p,30.);id=a;',
      colour: 'c=vec3(.040,.042,.046)*(.8+.5*id.z);rough=.50+.2*tf(p,50.);',
    }),
    smoothT = look.tile({
      size: 256,
      bump: 0.25,
      dark: 0.3,
      height: 'h=.5+.05*tf(p,30.);',
      colour: 'c=vec3(1.)*(.95+.1*tf(p.yx,20.));rough=.42+.12*tf(p,12.);',
    }),
    brushed = look.tile({
      size: 512,
      bump: 0.35,
      dark: 0.2,
      height: 'h=.5+.06*tn(vec2(p.x*400.,p.y*8.),400.);',
      colour: 'c=vec3(.75);rough=.34;',
    });
  tube.mPanel = m(crackle, { map: 'flat', scale: 0.5, bump: 1, vary: 0.2, shine: 0.16, key: 'panel' });
  tube.mBlack = m(smoothT, {
    scale: 0.6,
    local: false,
    vary: 0.05,
    tint: [0.022, 0.023, 0.026],
    shine: 0.5,
    sr: 0.45,
    rough: 0.8,
    coat: 0.3,
    key: 'black',
  });
  tube.mSteel = m(brushed, {
    scale: 0.5,
    vary: 0.1,
    metal: 0.85,
    rough: 0.8,
    shine: 0.6,
    sr: 0.5,
    tint: [0.62, 0.64, 0.68],
    key: 'steel',
  });
  tube.mRubber = m(smoothT, {
    scale: 0.6,
    vary: 0.05,
    tint: [0.012, 0.013, 0.015],
    shine: 0.22,
    sr: 0.5,
    rough: 1.1,
    key: 'rubber',
  });
  tube.mWhite = m(smoothT, { scale: 0.6, vary: 0.05, tint: [0.82, 0.86, 0.9], shine: 0.1, key: 'white' });
  tube.mPanel.onBeforeCompile = ((f) => (s) => {
    f(s);
    s.fragmentShader = s.fragmentShader
      .replace('W.xz*uSizes.x', 'W.xy*uSizes.x')
      .replace('W.xz*uSizes.y', 'W.xy*uSizes.y')
      .replaceAll('vec3(t.x,0.,-t.y)', 'vec3(t.x,t.y,0.)');
  })(tube.mPanel.onBeforeCompile);
  const key = (tube.key = new T.SpotLight('#a9bfe0', 620, 0, 0.5, 1, 2));
  key.position.set(-7, 15, 19);
  key.castShadow = true;
  // Keep a soft edge on the small switches at either density.
  key.shadow.mapSize.setScalar(phone ? 1024 : 1536);
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = phone ? 5 : 3.75;
  key.shadow.camera.near = 6;
  key.shadow.camera.far = 50;
  key.target.position.set(1, 0, 0);
  scene.add(key, key.target);
  const warm = (tube.warm = new T.SpotLight('#ff9a4a', 520, 0, 0.6, 1, 2));
  warm.position.set(25, -9, 9);
  warm.target.position.set(8, 0, 0);
  scene.add(warm, warm.target);
}
