/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your own train at the platform: green paint, wet with rain, and rooms behind the windows that are worked out for the place you look in from.
import * as T from './kit/three.min.js';
import { at, box, can, join, sheet } from './kit/geo.js';
import { rng } from './kit/shape.js';
import { folk } from './folk.js';
import { rounded } from './stock.js';

export const SIDE = -1.92; // and where the side of the train is
export const PITCH = 1.95; // from one window of the train to the next
export const CAR = 21;
const GREEN = [0.012, 0.045, 0.036];

/* our own train, standing with its lamps lit. Somebody is awake in some of the windows */
export function train(place) {
  const paint = (place.paint = new T.MeshPhysicalMaterial({
    color: new T.Color(...GREEN),
    roughness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  }));
  const { brass, rubber } = place.stuff;
  const dark = new T.MeshStandardMaterial({ color: new T.Color(0.012, 0.012, 0.013), roughness: 0.6 });
  const cars = place.small ? 3 : 4;
  const long = cars * CAR;
  const from = 7; // where the train begins, a little behind you
  const profile = sheet(1, 26, (u, w) => {
    // the side stands straight, then turns into the roof
    const y = w < 0.6 ? 0.28 + (w / 0.6) * 2.55 : 2.83 + Math.sin(((w - 0.6) / 0.4) * 1.5) * 0.62;
    const x = w < 0.6 ? 0 : -(1 - Math.cos(((w - 0.6) / 0.4) * 1.5)) * 1.5;
    return [SIDE + x, y, from - u * long];
  });
  place.add(profile, paint).receiveShadow = true;
  const holes = [];
  const rims = [];
  const lines = [];
  for (let c = 0; c < cars; c++) {
    const z0 = from - c * CAR;
    lines.push(at(box(0.02, 3.1, 0.34), SIDE - 0.05, 1.75, z0)); // the bellows between two carriages
    for (let i = 0; i < 9; i++) {
      const z = z0 - 2.75 - i * PITCH;
      holes.push([z, c * 9 + i]);
      const rim = rounded(1.34, 0.98, 0.11);
      rim.holes.push(rounded(1.22, 0.86, 0.07));
      rims.push(
        at(
          new T.ExtrudeGeometry(rim, {
            depth: 0.02,
            bevelEnabled: true,
            bevelSize: 0.008,
            bevelThickness: 0.008,
            bevelSegments: 2,
            curveSegments: 6,
          }),
          SIDE + 0.004,
          1.86,
          z,
          0,
          Math.PI / 2,
          0,
        ),
      );
    }
  }
  place.add(join(rims), rubber);
  place.add(join(lines), dark);
  place.add(
    join([
      at(box(0.012, 0.03, long), SIDE + 0.006, 1.22, from - long / 2),
      at(box(0.012, 0.012, long), SIDE + 0.006, 1.15, from - long / 2),
      at(box(0.012, 0.02, long), SIDE + 0.006, 2.5, from - long / 2),
    ]),
    brass,
  );
  place.add(box(0.5, 0.5, long), dark, SIDE - 0.4, 0.02, from - long / 2);
  panes(place, holes);
  door(place, from - 7.05, dark);
}

/* rooms behind the windows: worked out for each point from where you look in */
function panes(place, list) {
  const n = list.length;
  const g = new T.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([0, -0.44, 0.62, 0, -0.44, -0.62, 0, 0.44, -0.62, 0, 0.44, 0.62], 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const r = rng(19);
  const a = new Float32Array(n * 4);
  list.forEach(([z, i], k) => a.set([z, i, r() < 0.2 ? 0.05 : 0.6 + 0.5 * r(), r()], k * 4));
  g.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
  g.instanceCount = n;
  place.rooms = {
    tFolk: { value: folk() },
    uT: { value: 0 },
  };
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: place.rooms,
      vertexShader: `attribute vec4 a;varying vec3 vP,vD;varying vec4 vA;void main(){vA=a;vP=position;vec3 w=vec3(${(SIDE + 0.012).toFixed(3)},1.86,a.x)+position;vD=w-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform sampler2D tFolk;uniform float uT;varying vec3 vP,vD;varying vec4 vA;
void main(){vec3 d=normalize(vD);d.x=min(d.x,-1e-3);vec3 p=vP;float on=vA.z;vec3 lamp=vec3(1.,.60,.27);
// the back wall of the compartment, its two sides and its ceiling
float t=1.5/-d.x;vec3 q=p+d*t;float tz=((d.z>0.?.86:-.86)-p.z)/d.z,ty=((d.y>0.?.62:-1.4)-p.y)/d.y;float k=min(t,min(tz,ty));q=p+d*k;
vec3 c=k==tz?vec3(.40,.25,.12)*(.85+.15*step(.06,abs(fract(q.x*2.1)-.5))):k==ty?vec3(.60,.47,.30):vec3(.36,.22,.11)*(.8+.2*step(.5,fract(q.z*2.4)));
float glow=.42/(.30+dot(q-vec3(-1.35,.30,.0),q-vec3(-1.35,.30,.0)));c*=lamp*glow*on;c+=lamp*on*smoothstep(.13,.04,length((q-vec3(-1.45,.30,0.)).yz))*1.7;
if(k==tz){vec2 e=q.xy-vec2(-.62,.16);float d2=dot(e,e);c+=vec3(.40,.25,.12)*lamp*on*.10/(.05+d2)+lamp*on*smoothstep(.115,.05,length(e*vec2(1.,.8)))*1.9;}
// curtains
float fold=.7+.3*sin(p.z*90.),edge=.47-.05*sin(p.y*3.+vA.w*9.);float cur=smoothstep(edge,edge+.02,abs(p.z));
// and somebody
float who=floor(vA.w*8.);float far=.13/-d.x;vec3 s=p+d*far;vec2 u=vec2(.5-s.z/1.02,(s.y+.48)/.98);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&fract(vA.w*37.)<.62){vec4 f=textureLod(tFolk,(vec2(mod(who,4.),floor(who/4.))+vec2(.02+.96*u.x,.01+.98*u.y))*vec2(.25,.5),1.2);c=mix(c,f.rgb*f.rgb*lamp*on*.7,f.a*.96);}
c=mix(c,vec3(.30,.055,.030)*fold*lamp*on*.55,cur);
c+=vec3(.010,.012,.016)*(1.+p.y);gl_FragColor=vec4(c*1.15,1.);}`,
    }),
  );
  m.frustumCulled = false;
  place.scene.add(m);
}

function door(place, z, dark) {
  const { brass } = place.stuff;
  const glow = new T.MeshBasicMaterial({ color: new T.Color(0.62, 0.35, 0.145) });
  place.add(at(new T.PlaneGeometry(0.86, 2.1), 0, 0, 0, 0, Math.PI / 2, 0), glow, SIDE + 0.014, 1.42, z);
  place.add(
    join([
      at(box(0.03, 2.2, 0.05), SIDE + 0.02, 1.42, z - 0.45),
      at(box(0.03, 2.2, 0.05), SIDE + 0.02, 1.42, z + 0.45),
      at(box(0.36, 0.04, 0.8), SIDE + 0.16, 0.12, z),
    ]),
    dark,
  );
  place.add(join([-0.52, 0.52].map((d) => at(can(0.012, 0.012, 1.1, 10), SIDE + 0.06, 1.5, z + d))), brass);
  place.light([1, 0.58, 0.26], 1.6, [SIDE + 0.5, 1.7, z]);
}
