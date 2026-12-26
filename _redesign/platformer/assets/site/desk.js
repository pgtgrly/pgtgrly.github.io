/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The real things: a desk by a window, seen from above, and what is lying on it. One unit is one centimetre. x runs right, y up the desk, z towards you.
import * as T from './kit/three.min.js';

import './pen.js';
import { daylight } from './daylight.js';
import { surfaces } from './surfaces.js';
import { litter } from './litter.js';
import { stationery } from './stationery.js';

export function makeDesk(look, scene, { tall, soft }) {
  const D = { tick: [], look };
  daylight({ look, scene, soft, D });
  const { oak, plain, M, dull } = surfaces({ look, scene, soft, D });

  const desk = D.add(
    new T.PlaneGeometry(520, 150),
    D.drawn({
      tile: oak,
      scale: 0.04,
      colour: [1, 1, 1],
      vary: 0.16,
      bump: 0.8,
      raw: 1,
      cell: 0.13,
      key: 'oak',
    }),
  );
  desk.castShadow = false;
  desk.position.set(150, 0, 0);
  litter({ scene, D, dull });
  stationery({ scene, D, plain, M, dull });
  // every kind of paper is one material: a colour, a ruling (1 squares, 2 lines, 3 dots, 4 flecks), and whether you'd draw on it with a light pencil
  D.paper = (colour, { pat = 0, dark = 0, raw = 0, ox = 0, oy = 0, cell = 0.1, rough = 1 } = {}) => {
    const m = D.drawn({
      colour,
      rough,
      key: 'sheet',
      head: 'uniform vec4 uKind;uniform vec4 uAlso;',
      uniforms: {
        uKind: { value: new T.Vector4(pat, dark, raw, cell) },
        uAlso: { value: new T.Vector4(ox, oy, 0, 0) },
      },
      extra:
        'float pt=uKind.x;vec2 pq=W.xy-uAlso.xy;if(pt>.5&&pt<1.5){vec2 fw=max(fwidth(pq*2.),vec2(.03)),g=abs(fract(pq*2.+.5)-.5)/fw;c*=mix(vec3(1.),vec3(.55,.72,.88),max(1.-min(g.x*.8,1.),1.-min(g.y*.8,1.))*.7);}else if(pt>1.5&&pt<2.5){float fw=max(fwidth(pq.y*1.41),.03),g=abs(fract(pq.y*1.41+.5)-.5)/fw;c*=mix(vec3(1.),vec3(.58,.72,.86),(1.-min(g*.7,1.))*.8);c*=mix(vec3(1.),vec3(.95,.5,.5),1.-smoothstep(.015,.04,abs(pq.x-.55)));}else if(pt>2.5&&pt<3.5){vec2 g=fract(pq*2.)-.5;c*=1.-.35*(1.-smoothstep(.05,.10,length(g)));}else if(pt>3.5){c*=.86+.28*wn(vec3(pq*vec2(3.,11.),1.));c*=1.-.35*step(.82,wn(vec3(pq*17.,4.)));}',
      cellU: 1,
    });
    m.shadowSide = T.DoubleSide;
    return m;
  };
  return D;
}
