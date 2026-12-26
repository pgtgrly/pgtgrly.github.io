/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last of it: up the stairs into the first sun, a look over the valley, and round to the rock you came out of.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { PAINT, Wall } from './wall.js';
import { STONE } from './bodies.js';
import { merge, stone, tint } from './clay.js';
import { dog } from './crew.js';
import { panel, solid } from './panel.js';
import { BOOT, SAND, dice, sand } from './pattern.js';
import { frame } from './room-name.js';
import { barefoot, mark } from './stock.js';
import { WHO } from './party.js';

const LONG = 12;
const HIGH = 6.2;
const DOOR = [4.1, 5.0, 2.05];
const MID = (DOOR[0] + DOOR[1]) / 2;
const SUN = new T.Vector3(-0.36, 0.235, 0.9).normalize(); // low, behind you when you face the rock
const [THIN, FAR] = [0.62, 2.0]; // your shadow at that hour

/* five pairs of boots go in. One comes out */
const IN = [
  [MID - 0.55, 0.2, 0.74],
  [MID - 0.26, 0.5, 0.69],
  [MID + 0.02, 0.15, 0.8],
  [MID + 0.3, 0.6, 0.62],
  [MID + 0.56, 0.35, 0.71],
];
const OUT = [MID - 1.15, 0.3, 0.76];
function ways(scale) {
  // x runs towards the rock here, y from right to left
  const w = sand(
    scale,
    8,
    LONG,
    IN.map(([x, a, s]) => [x, a, s]),
  );
  const boot = new Path2D(BOOT);
  const r = dice(3);
  for (let i = 0, x = OUT[1]; x < 7.4; i++, x += OUT[2]) {
    w.cut.save();
    w.cut.translate(x, w.h - (OUT[0] + 0.62 * (x / 8) ** 3) - (i % 2 ? 0.09 : -0.09) + (r() - 0.5) * 0.04);
    w.cut.rotate(Math.PI + (i % 2 ? 0.13 : -0.13));
    w.cut.scale(0.0085, i % 2 ? -0.0085 : 0.0085);
    w.cut.fillStyle = '#0f0';
    w.cut.fill(boot);
    w.cut.restore();
  }
  return w;
}
// the hill, and the smoothed part of it round the entrance
function rock(scale, way = true) {
  const w = new Wall(LONG, HIGH, scale);
  if (!way) return w;
  frame(w, ...DOOR);
  w.dye.fillStyle = PAINT.yellow;
  w.dye.fillRect(DOOR[0] - 0.34, DOOR[2] + 0.2, DOOR[1] - DOOR[0] + 0.68, 0.2);
  w.dye.fillStyle = PAINT.blue;
  for (let x = DOOR[0] - 0.3; x < DOOR[1] + 0.28; x += 0.12) w.dye.fillRect(x, DOOR[2] + 0.2, 0.05, 0.2);
  return w;
}

/* the sky, the far side of the valley, the green by the river. Painted by direction, on the inside of a ball */
function valley() {
  const m = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { uSun: { value: SUN }, uTime: { value: 0 }, uOn: { value: 1 } },
    vertexShader:
      'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*20.,1.);}',
    fragmentShader: `varying vec3 vD;uniform vec3 uSun;uniform float uTime,uOn;
float h1(float n){return fract(sin(n*127.1)*43758.5);}float vn1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
float fb2(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
float ridge(float a,float s){return vn1(a*3.1+s)*.55+vn1(a*7.7+s*2.)*.27+vn1(a*19.+s*3.)*.12+vn1(a*47.+s)*.06;}
void main(){vec3 d=normalize(vD);float a=atan(d.x,-d.z),y=d.y;a=a<0.?a+6.2832:a;float s=max(dot(d,uSun),0.);vec3 haze=vec3(.86,.43,.20)*(.42+.75*s*s);
vec3 c=mix(haze*1.05,vec3(.085,.17,.33),smoothstep(-.04,.44,y));c+=vec3(1.,.50,.18)*(pow(s,7.)*.30+pow(s,60.)*.8)+vec3(1.,.84,.58)*smoothstep(.99965,.99988,s)*18.+vec3(1.,.66,.34)*pow(s,900.)*1.4;
// long thin cloud, lit from below
vec2 q=d.xz/(max(y,0.)+.16);float cl=fb2(q*vec2(1.5,4.2)+vec2(uTime*.002,0.));c+=vec3(1.,.55,.30)*smoothstep(.50,.80,cl)*smoothstep(.03,.12,y)*smoothstep(.62,.22,y)*(.22+.8*pow(s,3.));
// hills, the far ones almost air: beds of rock on top, slopes of what fell off below
for(int i=0;i<3;i++){float f=float(i);float high=.105-.034*f+(.085-.02*f)*(ridge(a,f*7.+2.)-.45);float cut=smoothstep(.0014,-.0014,y-high),low=(high-y)*22.;float gully=fb2(vec2(a*(34.-6.*f)+f*9.,y*26.))-.5;float cliff=smoothstep(.75,.35,low+gully*.9);vec3 k=mix(vec3(.27,.145,.095),vec3(.40,.215,.13),cliff)*(1.+cliff*.35*(vn1((high-y)*300.+gully*3.)-.5))*(1.+gully*1.5);k=mix(k,haze,.68-.22*f+.12*smoothstep(.4,1.4,low));c=mix(c,k,cut);}
// fields, palms and the river
float g=smoothstep(.024,.019,y);vec3 green=mix(vec3(.035,.065,.022),vec3(.13,.16,.05),vn2(vec2(a*42.,y*620.)));green=mix(green,haze,.20+.42*smoothstep(-.012,.024,y));float grove=smoothstep(.35,.62,fb2(vec2(a*23.,3.)));float palms=smoothstep(.0,.0025,.0215+grove*(.009*vn1(a*260.)+.007*step(.62,vn1(a*90.))*vn1(a*520.))-y);c=mix(c,mix(vec3(.05,.062,.03),haze,.3),palms);c=mix(c,green,g);
float w=smoothstep(.0035,.0,abs(y+.0005-.005*sin(a*2.)-.0012*vn1(a*30.))-.0030);c=mix(c,mix(vec3(.30,.27,.27),haze*1.5,.6)+vec3(2.2,1.2,.5)*pow(s,14.)*(.5+.5*vn2(vec2(a*500.,y*3000.))),w*.92);
// the desert floor below, seen from the height of the hill
if(y<-.008){vec2 p=d.xz/-y*2.6,t=normalize(uSun.xz);float far=length(p),k=fb2(p*.36);float up=fb2(p*.36+t*.16)-k,fine=(fb2(p*2.3+t*.2)-fb2(p*2.3))*exp(-far*.02);float lit=clamp(.62-up*3.6*exp(-far*.012)-fine*1.6,0.,1.);vec3 sand=mix(vec3(.15,.078,.046),vec3(.52,.29,.15),lit)*(.72+.55*fb2(p*.09+7.));float bed=abs(fb2(p*.11+3.)-.5);sand=mix(sand,vec3(.66,.40,.225),smoothstep(.030,.008,bed)*.75);sand*=1.-.35*smoothstep(.016,.030,bed)*smoothstep(.055,.034,bed);vec2 g2=floor(p*2.2),o2=vec2(h2(g2),h2(g2+9.))*.6+.2;float bush=step(.80,h2(g2+31.))*smoothstep(.10+.10*h2(g2+5.),.05,length((fract(p*2.2)-o2)*vec2(1.,.8)));sand=mix(sand,vec3(.055,.045,.022),bush*.8*exp(-far*.03));sand=mix(sand,haze*.8,1.-exp(-far*.008));c=mix(c,sand,smoothstep(-.009,-.022,y+.006*(vn1(a*21.)-.5)));}
gl_FragColor=vec4(c*uOn,1.);}`,
  });
  const mesh = new T.Mesh(new T.SphereGeometry(1, 32, 16), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = -5;
  return mesh;
}

export function room(look, stock, { small, tall, story }) {
  const group = new T.Group();
  const face = sheet(
    look,
    rock,
    {
      seed: 91,
      kept: 0.55,
      soot: 0,
      sunk: 0.02,
      wild: 1,
      care: [DOOR[0] - 0.42, -1, DOOR[1] - DOOR[0] + 0.84, DOOR[2] + 1.5],
      flat: tall ? [MID - 1.75, 3.24, 3.45, 3.4] : [MID + 1.7, 0.55, 3.5, 4.4],
    },
    { first: 60, full: small ? 170 : 240, room: 6 },
  );
  const hill = sheet(
    look,
    (k) => rock(k, false),
    { seed: 91, soot: 0, wild: 1, at: LONG },
    { first: 50, full: small ? 110 : 150, room: 6 },
  );
  const shelf = sheet(
    look,
    (k) => sand(k, 8, 10),
    { ...SAND, seed: 37 },
    { first: 30, full: small ? 60 : 100, room: 6 },
  );
  const floor = sheet(look, ways, { ...SAND, seed: 33 }, { first: 60, full: small ? 130 : 200, room: 6 });
  const far = valley();
  group.add(
    far,
    panel(face, {
      origin: [0, 0, 0],
      across: [1, 0, 0],
      up: [0, 1, 0],
      small,
      relief: 0.16,
      holes: [[DOOR[0], -1, DOOR[1], DOOR[2]]],
    }),
    panel(floor, { origin: [LONG, 0, 8], across: [0, 0, -1], up: [-1, 0, 0], small }),
  );
  // more of the hill, on both sides and above
  for (const x of [-LONG, LONG])
    group.add(panel(hill, { origin: [x, 0, 0], across: [1, 0, 0], up: [0, 1, 0], relief: 0.16, small }));
  group.add(panel(hill, { origin: [0, HIGH, 0], across: [1, 0, 0], up: [0, 1, -0.35], relief: 0.16, small }));
  for (const x of [0, LONG + 10])
    group.add(panel(shelf, { origin: [x, 0, 8], across: [0, 0, -1], up: [-1, 0, 0], small }));

  /* the way up: steps in a cut passage, dark below and bright at the top */
  const deepen = (g) => {
    const p = g.getAttribute('position');
    const c = g.getAttribute('color');
    for (let i = 0; i < p.count; i++) {
      const k = Math.min(1, Math.max(0.02, 1 + p.getZ(i) / 2.6)) ** 2.2;
      c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
    }
    return g;
  };
  const N = 11;
  const run = 0.32;
  const rise = 0.19;
  const box = (...a) => stone(...a, STONE);
  const flight = [];
  for (let i = 0; i < N; i++)
    flight.push(box(DOOR[0], -rise * (i + 1) - 0.02, -(i + 1) * run, DOOR[1] - DOOR[0], rise + 0.02, run));
  const passage = Array.from({ length: 12 }, (_, i) => -i * run).flatMap((z, i) => [
    box(DOOR[0] - 0.3, -rise * 13, z - run, 0.3, rise * 13 + DOOR[2] - Math.max(0, i - 1) * rise * 0.9, run),
    box(DOOR[1], -rise * 13, z - run, 0.3, rise * 13 + DOOR[2] - Math.max(0, i - 1) * rise * 0.9, run),
    box(DOOR[0] - 0.3, DOOR[2] - Math.max(0, i - 1) * rise * 0.9, z - run, DOOR[1] - DOOR[0] + 0.6, 0.3, run),
  ]);
  passage.push(box(DOOR[0] - 0.5, -rise * 16, -run * 12 - 0.1, DOOR[1] - DOOR[0] + 1, rise * 16 + 1, 0.1)); // nothing to see at the bottom
  const stairs = solid(deepen(merge(flight)), { shine: 0.02 });
  const sides = solid(deepen(merge(passage)), { shine: 0.02, side: T.DoubleSide });
  const within = new T.Group();
  within.add(stairs, sides);
  group.add(within);

  // you, with the sun at your back
  const you = mark(
    (c) => {
      c.translate(0, 3.4);
      c.scale(0.034, -0.034);
      c.fillStyle = '#2a1408';
      for (const d of WHO.staff.slice(0, 3)) c.fill(new Path2D(d));
    },
    { origin: [0, 0, 0], across: [1, 0, 0], up: [0, 1, 0], w: 3.4, h: 3.4, scale: 120 },
  );
  you.material.fragmentShader =
    'varying vec2 vU;uniform sampler2D tM;uniform float uSeen;void main(){float a=texture2D(tM,vU,1.+3.4*vU.y).a*uSeen;gl_FragColor=vec4(.05,.022,.012,a*.62*smoothstep(1.02,.55,vU.y));}';
  group.add(you);
  // bare feet, as far as the light
  const bare = barefoot(
    [
      [MID + 0.12, -1.3],
      [MID + 0.12, 0.34],
    ],
    { step: 0.5 },
  );
  // the door is to his right
  const hound = mark(
    (c) => {
      const w = new Wall(0.5, 0.34, 500);
      w.figure(dog({ pose: 'sit' }), 0.25, 0.02, 0.3, { sketch: true });
      c.save();
      c.scale(1, -1);
      c.drawImage(w.dye.canvas, 0, -0.34, 0.5, 0.34);
      c.restore();
    },
    { origin: [DOOR[0] - 0.66, 0.16, 0.006], across: [1, 0, 0], up: [0, 1, 0], w: 0.5, h: 0.34, scale: 500 },
  );
  bare.name = 'prints';
  hound.name = 'fetch';
  group.add(bare, hound);
  // boulders along the edge of the shelf you stand on: below it is the valley
  const r = dice(8);
  const big = Array.from({ length: 58 }, (_, i) => [
    -7 + i * 0.5 + r() * 0.5,
    7.7 + r() * 0.5,
    0.07 + 0.42 * r() ** 2.6,
  ]);
  const boulders = big.map(([x, z, s]) => {
    const g = new T.SphereGeometry(s, 26, 18);
    const p = g.getAttribute('position');
    // knocked off along a few flat faces
    const faces = Array.from({ length: 9 }, () => [
      new T.Vector3(r() - 0.5, r() - 0.35, r() - 0.5).normalize(),
      s * (0.62 + 0.3 * r()),
    ]);
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (const [n, d] of faces) v.addScaledVector(n, -0.92 * Math.max(0, v.dot(n) - d));
      p.setXYZ(i, ...v.toArray());
      const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
      const q = 1 / s;
      const k =
        1 + 0.04 * Math.sin(c * q * 4.1 + a * q * 3 + x * 9) + 0.03 * Math.sin(b * q * 9 + c * q * 7 + x);
      p.setXYZ(i, a * k * 1.25 + x, b * k * 0.72 + s * 0.3, c * k + z);
    }
    g.computeVertexNormals();
    return tint(g, [0.42, 0.3, 0.185]);
  });
  group.add(solid(merge(boulders), { shine: 0.0, grain: 0.7 }));

  const fov = tall ? 72 : 47;
  const at = (p, yaw, tilt = 0, f = fov) => ({ p, yaw, tilt, fov: f });
  const out = Math.PI;
  const end = tall ? at([MID - 0.1, 1.62, 6.0], 0.0, -0.02) : at([MID + 0.55, 1.62, 6.4], 0.06, 0.02);
  return {
    group,
    last: true,
    over: 1.5,
    sun: SUN,
    who: [],
    party: [],
    sky: [0.075, 0.085, 0.125],
    lantern: { at: [0, 2, 40], power: 0 },
    lens: { exposure: 0.86, vignette: 0.7, sat: 1.1, glow: 0.5, blur: 0.02, ao: [0.35, 0.5, 12] },
    path: [
      [-0.5, at([MID, 0.15, -2.7], out, 0.24, tall ? 78 : 58)],
      [-0.27, at([MID, 1.42, -0.55], out, 0.05, tall ? 78 : 56)],
      [-0.12, at([MID, 1.62, 1.6], out + 0.05, 0.03)],
      [0.03, at([MID + 0.2, 1.64, 3.4], out - 0.12, 0.02)],
      [0.27, end],
      [0.6, { ...end, p: [end.p[0], end.p[1], end.p[2] - 0.35] }],
    ],
    reach: { at: [0, 0, 1], min: [0, 0, 1], max: [9, 3, 1] },
    rest: [MID, 1, 1],
    lamps: [],
    focus: 6,
    step({ time, cam, light, torch }) {
      torch.group.visible = false;
      // the sun is a very large flame a long way off
      light.uTorch.value.copy(cam.position).addScaledVector(SUN, 60);
      light.uFire.value.set(1, 0.71, 0.44).multiplyScalar(60 * 60 * 1.3);
      light.uAir.value = 0;
      far.position.copy(cam.position);
      far.material.uniforms.uTime.value = time;
      // your shadow lies from your feet towards the rock
      const [dx, dz] = [-SUN.x, -SUN.z];
      const l = Math.hypot(dx, dz);
      const [ux, uz] = [dx / l, dz / l];
      you.matrix.set(-uz * THIN, ux * FAR, 0, 0, 0, 0, 1, 0.012, ux * THIN, uz * FAR, 0, 0, 0, 0, 0, 1);
      const [fx, fz] = [cam.position.x - 0.05, cam.position.z - 0.2];
      you.matrix.elements[12] = fx + uz * 1.7 * THIN;
      you.matrix.elements[14] = fz - ux * 1.7 * THIN;
      you.matrixWorldNeedsUpdate = true;
      you.seen = Math.min(1, Math.max(0, (cam.position.z - 0.9) * 0.8));
      bare.visible = !story.caught;
    },
    leave({ torch, light }) {
      torch.group.visible = true;
      light.uAir.value = AIR;
    },
  };
}
const AIR = 0.0068;
