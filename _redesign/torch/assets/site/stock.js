/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What several rooms are built from: one night sky, one sandy floor, one piece of plain plaster, and the prints that bare feet leave.
import * as T from './kit/three.min.js';
import { sheet } from './carve.js';
import { PLAIN, SAND, STARS, plain, sand, stars } from './pattern.js';
import { light, LIGHT } from './light.js';
import { panel } from './panel.js';

const LONG = 10;
const WIDE = 5.4;
// five pairs of boots came this way: how far across, where the first print is, how long a step
const WALKED = [
  [1.05, 0.2, 0.74],
  [1.42, 0.5, 0.68],
  [1.75, 0.1, 0.8],
  [2.1, 0.62, 0.61],
  [2.4, 0.33, 0.71],
];

export function stock(look) {
  return {
    edge: sheet(look, (k) => plain(k, 5.4, 4.6), PLAIN, { first: 50, full: 130, shared: true }),
    night: sheet(look, (k) => stars(k, LONG, WIDE), STARS, { first: 60, full: 130, shared: true }),
    ground: sheet(look, (k) => sand(k, LONG, WIDE, WALKED), SAND, { first: 60, full: 130, shared: true }),
  };
}
/* a floor and a ceiling, from x0 to x1 and from the wall at z = 0 out to z = wide */
export function floorAndSky(s, { x0 = 0, x1 = LONG, wide = 3.2, high = 3.2, small }) {
  const long = Math.min(LONG, x1 - x0);
  const g = new T.Group();
  g.add(
    panel(s.ground, {
      origin: [x0, 0, wide],
      across: [1, 0, 0],
      up: [0, 0, -1],
      crop: [long, Math.min(WIDE, wide)],
      small,
    }),
  );
  g.add(
    panel(s.night, {
      origin: [x0, high, 0],
      across: [1, 0, 0],
      up: [0, 0, 1],
      crop: [long, Math.min(WIDE, wide)],
      small,
    }),
  );
  return g;
}

/* Prints of bare feet in the sand, one line of them through `points` ([x, z], …). They take their light from the same flame as the floor they are in. */
export function barefoot(points, { step = 0.62, size = 0.25 } = {}) {
  const spots = [];
  let left = 1;
  let need = 0.1;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const long = Math.hypot(dx, dz);
    const [u, v] = [dx / long, dz / long];
    let at = need;
    for (; at < long; at += step) {
      spots.push([
        a[0] + u * at - v * 0.085 * left,
        a[1] + v * at + u * 0.085 * left,
        Math.atan2(u, v),
        left,
      ]);
      left = -left;
    }
    need = at - long;
  }
  const g = new T.PlaneGeometry(1, 1);
  const m = new T.ShaderMaterial({
    uniforms: { ...light, uSeen: { value: 1 } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    blending: T.CustomBlending,
    blendSrc: T.DstColorFactor,
    blendDst: T.ZeroFactor,
    vertexShader:
      'varying vec2 vU;varying vec3 vW,vA,vB;void main(){vU=uv*2.-1.;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vA=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(1.,0.,0.));vB=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(0.,1.,0.));gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `${LIGHT}varying vec2 vU;varying vec3 vW,vA,vB;uniform float uSeen;
float blob(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return smoothstep(1.25,.55,length(p));}
// heel, the outer edge, the ball, five toes
float foot(vec2 p){float h=blob(p,vec2(.02,-.68),vec2(.27,.24));h=max(h,blob(p,vec2(.16,-.2),vec2(.17,.5))*.8);h=max(h,blob(p,vec2(.0,.34),vec2(.38,.24)));h=max(h,blob(p,vec2(-.25,.76),vec2(.14,.17)));for(int i=0;i<4;i++)h=max(h,blob(p,vec2(-.02+float(i)*.15,.80-float(i)*.055),vec2(.088,.10))*.9);return h;}
void main(){float e=.05,h=foot(vU);float gx=foot(vU+vec2(e,0.))-foot(vU-vec2(e,0.)),gy=foot(vU+vec2(0.,e))-foot(vU-vec2(0.,e));vec3 n=normalize(vec3(0.,1.,0.)+(vA*gx*2.2+vB*gy)*1.1);vec3 l=normalize(uTorch-vW);float k=max(dot(n,l),0.)/max(l.y,.12);k=mix(1.,clamp(k,.42,1.6)*mix(1.,.62,h),smoothstep(0.,.25,h+abs(gx)+abs(gy)));gl_FragColor=vec4(vec3(mix(1.,k,uSeen)),1.);}`,
  });
  const mesh = new T.InstancedMesh(g, m, spots.length);
  const o = new T.Object3D();
  spots.forEach(([x, z, turn, side], i) => {
    o.position.set(x, 0.004, z);
    o.rotation.set(-Math.PI / 2, 0, turn + Math.PI, 'YXZ');
    o.rotation.set(0, turn + Math.PI, 0);
    o.rotateX(-Math.PI / 2);
    o.scale.set(size * 0.5 * side, size, 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  m.side = T.DoubleSide;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

/* Paint that somebody put there later: a small picture on a wall, with nothing behind it. wet: how much it still shines. Set .seen to hide or show it. */
export function mark(draw, { origin, across, up, w, h, scale = 400, wet = 0 }) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const x = c.getContext('2d');
  x.scale(c.width / w, -c.height / h);
  x.translate(0, -h);
  draw(x);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 4;
  const A = new T.Vector3(...across).normalize();
  const B = new T.Vector3(...up).normalize();
  const uniforms = {
    ...light,
    tM: { value: t },
    uSeen: { value: 1 },
    uWet: { value: wet },
    uN: { value: A.clone().cross(B) },
  };
  const m = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader:
      'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `${LIGHT}varying vec2 vU;varying vec3 vW;uniform sampler2D tM,uGrainN;uniform vec3 uN;uniform float uSeen,uWet;void main(){vec4 k=texture2D(tM,vU);vec3 n=normalize(uN+(texture2D(uGrainN,vU*vec2(${w.toFixed(2)},${h.toFixed(2)})).xyz*2.-1.)*.12),l=uTorch-vW,V=normalize(uEye-vW);float r2=dot(l,l);l/=sqrt(r2);vec3 f=uFire*fall(r2);vec3 c=k.rgb*k.rgb;vec3 o=c*(f*max(dot(n,l),0.)+bounce(vW,n)+others(vW,n))+f*uWet*(pow(max(dot(n,normalize(l+V)),0.),50.)*.4);gl_FragColor=vec4(o+air(vW),k.a*uSeen);}`,
  });
  const g = new T.PlaneGeometry(w, h).translate(w / 2, h / 2, 0);
  const mesh = new T.Mesh(g, m);
  mesh.matrixAutoUpdate = false;
  mesh.matrix.makeBasis(A, B, A.clone().cross(B)).setPosition(...origin);
  mesh.renderOrder = 1;
  Object.defineProperty(mesh, 'seen', {
    set(v) {
      uniforms.uSeen.value = v;
      mesh.visible = v > 0.01;
    },
    get: () => uniforms.uSeen.value,
  });
  return mesh;
}
