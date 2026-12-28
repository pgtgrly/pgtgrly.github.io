/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room: a tall window on the left, a painted wall a long way behind, a wooden table with a green plate on it.
import * as T from '../kit/three.min.js';
import { Look, stuff } from '../kit/look.js';
import { plastic, plate } from './plastic.js';
import { canvas, now, phone, pin, still, time } from './now.js';

export const look = new Look(canvas, { still });
export const scene = new T.Scene();
// A short screen can put the camera 900 studs from the model.
// Keep room behind the little stage for the table and the sunlit wall.
export const cam = new T.PerspectiveCamera(22, 1, 4, 1450);
export const V = (x, y, z) => new T.Vector3(x, y, z);
const gl = look.r.getContext(),
  card = gl.getExtension('WEBGL_debug_renderer_info'),
  soft = /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
if (soft && !still && pin == null) look.scale = 0.42;
look.samples = soft && !still ? 0 : phone ? 2 : 4;
canvas.addEventListener('webglcontextlost', () => canvas.classList.add('wait'));

/* the room: a tall window on the left, a painted wall a long way behind, a wooden table */
{
  const s = new T.Scene(),
    M = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }),
    add = (w, h, c, i, p) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), M(c, i));
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      s.add(m);
      return m;
    };
  s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), M('#f4ead9', 0.42)));
  for (const [a, b] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ])
    add(4.6, 5.6, '#ffffff', 11, [-15 + a * 2.6, 6.4 + b * 6.2, 5 + a * 4.6]);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) add(1.9, 2.3, '#ffffff', 5.5, [-9.5 + i * 2.25, -5.2 + j * 2.75, 15.5]);
  for (let j = 0; j < 2; j++) add(1.5, 3.4, '#e6f2ff', 5, [6.4, -4.6 + j * 3.9, 15.5]);
  add(8, 5, '#dcecff', 1.6, [16, 7, 8]);
  add(26, 9, '#ffe9cf', 1.2, [0, 15, 4]);
  add(16, 10, '#7fb3c8', 0.7, [0, 5, -20]);
  const f = new T.Mesh(new T.CircleGeometry(28, 24), M('#c99a62', 0.5));
  f.rotation.x = Math.PI / 2;
  f.position.y = -5;
  s.add(f);
  const pm = new T.PMREMGenerator(look.r);
  scene.environment = pm.fromScene(s, 0.012, 0.1, 100).texture;
  scene.environmentIntensity = 0.72;
  pm.dispose();
}
export const sun = new T.DirectionalLight('#fff1da', 3.5),
  aim = new T.Object3D();
sun.castShadow = true;
sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.09;
sun.shadow.radius = 2.4;
sun.target = aim;
scene.add(sun, aim);
look.r.shadowMap.autoUpdate = false;
const wall = new T.Mesh(
  new T.PlaneGeometry(900, 420),
  new T.ShaderMaterial({
    uniforms: { uT: time },
    vertexShader:
      'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vP;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
float pane(vec2 p,vec2 a,vec2 b){vec2 q=smoothstep(a-3.,a+3.,p)*(1.-smoothstep(b-3.,b+3.,p));return q.x*q.y;}
void main(){vec2 p=vP;vec3 c=mix(vec3(.17,.40,.50),vec3(.29,.55,.63),smoothstep(-120.,140.,p.y-p.x*.35));vec2 w=vec2(p.x+(p.y)*.42,p.y);float s=0.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 o=vec2(28.+float(i)*50.,-20.+float(j)*52.);s+=pane(w,o,o+vec2(44.,46.));}
vec2 l1=vec2(w.x*.8+w.y*.6,(w.y*.8-w.x*.6)*2.6),l2=vec2(w.x*.7-w.y*.7,(w.y*.7+w.x*.7)*2.9);float leaf=smoothstep(.46,.68,n(l1*.062+vec2(sin(uT*.35)*.22,uT*.015)))*.8+smoothstep(.52,.74,n(l2*.075+vec2(sin(uT*.5+1.)*.25,3.)))*.7;s*=1.-.78*clamp(leaf*(1.-smoothstep(-10.,110.,w.x-w.y*.5)),0.,1.);c+=vec3(.62,.50,.30)*s*.95;gl_FragColor=vec4(c,1.);}`,
  }),
);
wall.position.set(0, 40, -150);
scene.add(wall);
const wood = look.tile({
  size: phone ? 512 : 1024,
  height:
    'float k=floor(p.y*5.),v=fract(p.y*5.),j=smoothstep(0.,.012,min(v,1.-v)),g=tf(vec2(p.x*1.+k*.37,p.y*9.),4.);h=.5*j+.012*tf(vec2(p.x*3.,p.y*90.),2.);id=vec3(g,j,h21(vec2(k,3.)));',
  colour:
    'float l=abs(fract(tf(vec2(p.x+id.z,p.y*3.),2.)*6.+id.z)-.5)*2.,f=tf(vec2(p.x*5.,p.y*150.),2.);c=mix(vec3(.70,.46,.25),vec3(.82,.59,.36),l*.6+f*.28);c*=(.90+.14*id.z+.08*id.x)*mix(.45,1.,id.y);rough=.40+.10*f;',
});
const table = new T.Mesh(
  new T.PlaneGeometry(620, 560),
  stuff(wood, { map: 'flat', scale: 0.011, vary: 0.08 }),
);
table.rotation.x = -Math.PI / 2;
table.position.set(0, -0.36, 176);
table.receiveShadow = true;
scene.add(table);

// the plate: how far it reaches to each side, to the back and to the front
export const EDGE = phone ? 59 : 68,
  BACK = -17,
  FRONT_EDGE = 25;
export const onPlate = (x, z) => Math.abs(x) < EDGE && z > BACK && z < FRONT_EDGE;
// what the printed faces do: where they look (right, up), how far the eyes are open, how glad they are
export const faces = {
  uBotch: { value: new T.Vector4(0, 0, 1, 0) },
  uFetch: { value: new T.Vector4(0, 0, 1, 0) },
};
export const mat = plastic({ uT: time, ...faces }, !phone);
const green = new T.Color('#2f9446'),
  board = plate(scene, mat, -EDGE, BACK, EDGE * 2, FRONT_EDGE - BACK, [green.r, green.g, green.b], phone);

/* turning the plate, and all that stands on it. It slides back as it comes round, so that its corners stay off the page of words */
const MID = (BACK + FRONT_EDGE) / 2,
  away = () => -Math.abs(Math.sin(now.turn)) * (EDGE - 21);
export function swing(p, q) {
  const c = Math.cos(now.turn),
    s = Math.sin(now.turn),
    x = p[0],
    z = p[2] - MID;
  p[0] = x * c + z * s;
  p[2] = MID + z * c - x * s + away();
  if (!q) return p;
  const a = Math.cos(now.turn / 2),
    b = Math.sin(now.turn / 2),
    [i, j, k, w] = q;
  q[0] = a * i + b * k;
  q[1] = a * j + b * w;
  q[2] = a * k - b * i;
  q[3] = a * w - b * j;
  return p;
}
// from the room back to the plate
export function unswing([x, y, z]) {
  const c = Math.cos(now.turn),
    s = Math.sin(now.turn),
    d = z - MID - away();
  return [x * c - d * s, y, MID + d * c + x * s];
}
export function turnPlate() {
  for (const m of board) {
    m.rotation.y = now.turn;
    const [x, , z] = swing([0, 0, 0]);
    m.position.set(x, 0, z);
  }
}
