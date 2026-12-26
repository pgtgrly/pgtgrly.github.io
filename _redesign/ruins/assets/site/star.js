/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A small star in a cage. Nearly out: a dark crust with fire in the cracks. Awake: white gold, boiling, throwing loops.
import * as T from './kit/three.min.js';
import { mix, TAU } from './kit/shape.js';
import { V, at, ball, pipe, join, turn, mesh } from './kit/geo.js';
import { box, faces, thin } from './lean.js';
import { ways, versions } from './sight.js';
import { ngon, mould, cornice, column, plate, spire, rect } from './shapes.js';
import { U, STAR } from './stone.js';

const N3 = `float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}
float f3(vec3 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.;a*=.5;}return s;}`;
export const R = 9;
export function star(w, scene) {
  const g = new T.Group();
  g.position.set(...STAR);
  scene.add(g);
  const u = { uTime: U.uTime, uWake: U.uWake, uFeed: U.uFeed, uGate: U.uGate, uFlash: { value: 0 } };
  const body = new T.Mesh(
    ball(R, 48, 32),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: u,
      vertexShader:
        'varying vec3 vP,vN,vV;void main(){vP=position;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader: `${N3}varying vec3 vP,vN,vV;uniform float uTime,uWake,uFeed,uFlash,uGate;void main(){vec3 d=normalize(vP);float mu=max(dot(normalize(vN),normalize(vV)),0.),t=uTime*(.05+.25*max(uWake,uFeed));
vec3 q=d*2.4+vec3(0.,t*.6,t*.3);float a=f3(q+1.7*f3(q*1.3+t)),b=f3(d*7.+a*2.-t*1.7);float crack=smoothstep(.10,.0,abs(a-.50))*(.35+.65*b),hot=smoothstep(.55,.85,a+.25*(b-.5));
float beat=.75+.25*sin(uTime*1.1)*sin(uTime*.37+1.);vec3 em=vec3(.055,.010,.004)*(.4+b)+vec3(3.4,.62,.09)*crack*(.45+.55*mu)*beat+vec3(2.2,.30,.03)*hot*.7*beat;em+=vec3(1.5,.22,.03)*pow(1.-mu,2.5)*.55*beat;
float gr=f3(d*11.+t*2.)*.55+.45*f3(d*23.-t*3.);float spot=smoothstep(.36,.27,a);vec3 aw=mix(vec3(5.2,2.3,.55),vec3(9.5,7.4,4.6),smoothstep(.30,.68,gr+.25*(a-.5)))*(.35+.65*pow(mu,.55));aw*=1.-.75*spot;aw+=vec3(6.,2.6,.6)*pow(1.-mu,3.);
float k=clamp(uWake+uFeed*uFeed*.55,0.,1.);k=smoothstep(0.,1.,clamp(k*1.9-(1.-b)*.9*(1.-uWake),0.,1.));em+=vec3(1.25,.20,.02)*uGate*(.3+.7*mu);vec3 c=mix(em*(1.+uFeed*2.+uGate*.7),aw,k)+vec3(20.,18.,15.)*uFlash;gl_FragColor=vec4(c,1.);}`,
    }),
  );
  body.renderOrder = 1;
  g.add(body);
  // the air round it, always facing you
  const halo = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: u,
      vertexShader: `varying vec2 vU;void main(){vU=position.xy*5.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*${(R * 5).toFixed(1)};gl_Position=projectionMatrix*p;}`,
      fragmentShader: `${N3}varying vec2 vU;uniform float uTime,uWake,uFeed,uFlash,uGate;void main(){float r=length(vU);if(r<.96||r>5.)discard;vec2 d=vU/r;float t=uTime;float s=f3(vec3(d*2.6,r*.45-t*.12)),l=f3(vec3(d*7.,r*.9-t*.3+4.));float fall=exp(-(r-1.)*mix(5.5,1.35,max(uWake,max(uFeed*.6,uGate*.45))));float fade=smoothstep(5.,2.6,r);
vec3 a=vec3(1.0,.16,.025)*fall*(.5+.9*s)*.8,b=vec3(1.0,.66,.32)*(fall*(.35+1.5*s*l*2.)*1.05+.05*exp(-(r-1.)*.7));float pl=smoothstep(.62,.80,f3(vec3(d*1.7,t*.05+2.)));float loop=smoothstep(.07,.0,abs(r-1.-pl*.55*(.6+.4*sin(t*.4+d.x*9.))))*pl;b+=vec3(2.2,.65,.18)*loop*1.4;
vec3 c=mix(a*(1.+uFeed*2.5+uGate*.5),b,clamp(uWake+uFeed*.4,0.,1.));c+=vec3(1.,.9,.75)*uFlash*4.*exp(-(r-1.)*.6);gl_FragColor=vec4(c*fade,1.);}`,
    }),
  );
  halo.renderOrder = 2;
  halo.frustumCulled = false;
  g.add(halo);
  const lamp = new T.PointLight('#ff5a22', 60, 0, 1);
  lamp.position.set(...STAR);
  if (!w.phone) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.camera.near = 16;
    lamp.shadow.camera.far = 16.2;
    /* nothing yet: the scene opens the shadow out once the street is standing */ lamp.shadow.bias = -0.004;
    lamp.shadow.normalBias = 0.08;
    lamp.shadow.autoUpdate = false;
    lamp.shadow.needsUpdate = true;
  }
  scene.add(lamp);
  return { g, body, halo, lamp, u };
}
/* what holds it: eight stone ribs that bend like a Gothic vault, on a drum of lotus columns, with brass rings that used to turn */
export function cage(bag, w, scene, M) {
  const b = bag.in(0, 0, 0),
    C = STAR[1];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16,
      q = b.in(0, 0, 0, a),
      pts = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16,
        th = mix(-1.02, 1.36, t),
        r = 15.2 + 1.4 * Math.cos(th * 2);
      pts.push(V(Math.cos(th) * r, C + Math.sin(th) * r * 1.06, 0));
    }
    const rib = pipe(pts, (t) => 0.95 * mix(1.1, 0.55, t), 6, 32),
      line = pipe(
        pts.map((p) => p.clone().add(V(-0.75, 0, 0))),
        0.16,
        4,
        28,
      );
    q.pair('pale', rib, thin(rib, 4, 3));
    q.pair('gold', line, thin(line, 3, 4));
    q.in(9.6, 0, 0).pair('pale', column('lotus', 7.2, 1.15), column('lotus', 7.2, 1.15, 0));
    q.put('carve', at(box(5.2, 1.2, 3.2, 0.08, 1), 9.4, 7.7, 0));
    q.in(17.2, 0, 0).put(
      'sand',
      mould(rect(3.4, 3), [
        [0.8, 0],
        [0.8, 1.6],
        [0.3, 2.2],
        [0, 14],
        [-0.4, 15],
        [-0.6, 22],
      ]),
    );
    q.in(17.2, 22, 0).put('pale', spire(1.1, 7, 4));
    q.put(
      'sand',
      plate(
        ((p) => [...p, ...p.map(([x, y]) => [x, y + 1.1]).reverse()])(
          Array.from({ length: 9 }, (_, k) => {
            const t = k / 8;
            return [mix(16, 13.2, t), mix(8, 13.5, Math.sin((t * Math.PI) / 2))];
          }),
        ),
        1.1,
      ).translate(0, 0, 0.55),
    );
  }
  b.put('pale', at(new T.TorusGeometry(7.6, 0.7, 6, 40), 0, 8.6, 0, Math.PI / 2));
  b.in(0, 36.2, 0).put(
    'gold',
    turn(
      [
        [0, -1],
        [2.4, -0.6],
        [2.6, 0],
        [1.2, 0.5],
        [0.5, 1.6],
        [0.9, 2.4],
        [0.3, 3.4],
        [0.12, 7],
        [0, 7.2],
      ],
      20,
    ),
  );
  b.put('verd', mould(ngon(16, 4.6), cornice(1.2, 0.8)).translate(0, 35, 0));
  const rings = [];
  for (const [r, t, tilt, sp] of [
    [11.4, 0.3, 0.42, 0.1],
    [12.5, 0.24, -1.0, -0.07],
    [13.5, 0.2, 1.45, 0.045],
  ]) {
    const n = 72,
      L = [
        new T.TorusGeometry(r, t, 5, 80),
        at(new T.TorusGeometry(r, t * 0.5, 4, 72), 0, 0, 1),
        at(new T.TorusGeometry(r, t * 0.5, 4, 72), 0, 0, -1),
      ];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU,
        q = k % 6 ? 0.12 : 0.4;
      L.push(at(faces(q, q, 2.1, 'rltb'), Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a));
    }
    const [g, close, plain] = versions(join(L), new T.TorusGeometry(r, t * 1.8, 4, 40)),
      o = mesh(g, M.gold);
    o.position.set(0, C, 0);
    ways(o, { close, plain, reach: 400, box: new T.Box3(V(-15, -15, -15), V(15, 15, 15)) });
    o.rotation.set(tilt, tilt * 0.7, 0);
    o.userData = { tilt, sp };
    scene.add(o);
    rings.push(o);
  }
  return rings;
}
