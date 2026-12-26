/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall: a dark stone room at the foot of the window. All of it is one shape in one draw, so the light can be the expensive part.
import * as T from '../kit/three.min.js';
import { join, mesh, turn } from '../kit/geo.js';
import { clamp } from '../kit/shape.js';
import { matter } from './matter.js';
import { masonry, tone } from './stone.js';
import { pews, candles } from './oak.js';

const surfaces = (look) => ({
  stone: look.tile({
    size: 1024,
    bump: 0.9,
    height:
      'float u=tf(p,5.),b=tf(p+.37,22.);vec3 k=cells(p,34.);h=.030*u+.010*b;float pit=smoothstep(.62,.75,tn(p*46.,46.))*smoothstep(.45,.62,tn(p*9.,9.));h-=pit*.005;h-=.010*smoothstep(.035,.0,abs(tf(p+.11,6.)-.47))*smoothstep(.5,.7,tn(p*5.,5.));id=vec3(k.z,u,pit);',
    colour:
      'float u=tf(p+.2,4.),b=tf(p+.6,17.);c=mix(vec3(.62,.58,.52),vec3(.94,.90,.82),smoothstep(.25,.75,u));c=mix(c,c*vec3(.80,.72,.62),smoothstep(.45,.75,b)*.6);c*=mix(1.,.90,id.z);rough=.75;',
  }),
  oak: look.tile({
    size: 512,
    bump: 0.7,
    height:
      'float w=tf(p+.3,3.);float g=tf(vec2(p.x+.02*w,p.y*9.),6.),f=tn(vec2(p.x*4.,p.y*96.),96.);h=.018*g+.007*f*f;id=vec3(g,f,w);',
    colour:
      'c=mix(vec3(.20,.105,.05),vec3(.56,.34,.18),smoothstep(.2,.8,id.x*.7+id.y*.35));c*=.8+.4*id.z;rough=.5;',
  }),
});
const FLAME = [
  [0.0, 0],
  [0.55, 0.1],
  [0.85, 0.3],
  [0.8, 0.55],
  [0.45, 1.05],
  [0.12, 1.6],
  [0, 1.8],
];

export function hall(light, look, pl) {
  const tiles = surfaces(look),
    mat = matter(light, tiles),
    { shapes, flames } = candles(pl.tall),
    room = mesh(join([masonry(pl), ...pews(pl.tall), ...shapes]), mat),
    fire = new T.InstancedMesh(tone(turn(FLAME, 10), [1, 1, 1], 0.5, 6), mat, flames.length),
    one = new T.Object3D();
  room.frustumCulled = fire.frustumCulled = false;
  return {
    room,
    fire,
    mat,
    tiles,
    flames,
    lit: flames.map(() => 0), // how far each one is burning
    own: [], // the ones a visitor lit or put out
    flicker(t) {
      flames.forEach(([x, y, z, q], i) => {
        const a = clamp(this.lit[i]),
          j = Math.sin(t * 7 + i * 4) * 0.06 + Math.sin(t * 13 + i) * 0.04;
        one.position.set(x, y, z);
        one.rotation.set(j * 0.6, 0, j);
        one.scale.set(q * 0.42 * a, q * 1.1 * a * (1 + j), q * 0.42 * a);
        one.updateMatrix();
        fire.setMatrixAt(i, one.matrix);
      });
      fire.instanceMatrix.needsUpdate = true;
    },
  };
}
