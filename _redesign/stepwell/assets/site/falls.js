/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whatever pours down the stairs: sand in May, water in July. A thin curtain hangs from the edge of a ledge, and the next one starts where it lands.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import { Many } from './kit/geo.js';
import { N, DH, HALL, half, lipAt, U } from './well.js';

export function falls(
  w,
  {
    cover = 0.6,
    wide = [1, 2.6],
    speed = 3.4,
    color = [0.8, 0.9, 0.95],
    grain = 0,
    seed = 4,
    reach = 0.14,
  } = {},
) {
  const r = rng(seed),
    D = w.phone ? 0.7 : 1,
    u = {
      uT: w.time,
      uAmt: { value: 0 },
      uC: { value: new T.Vector3(...color) },
      uLit: { value: new T.Vector3(1, 1, 1) },
      uLevel: U.uLevel,
    };
  const g = new T.PlaneGeometry(1, 1, 1, 5),
    m = new Many(
      g,
      new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        vertexShader: `uniform float uT;varying vec2 vU;varying vec3 vK;varying float vY;void main(){vU=uv;vec4 o=instanceMatrix[3];float s=fract(sin(dot(o.xyz,vec3(12.98,78.23,37.72)))*43758.5),W=length(instanceMatrix[0].xyz),t=1.-uv.y;vec3 p=position;p.z+=${reach.toFixed(2)}*sqrt(t)-.10*(1.-smoothstep(0.,.12,t));p.x*=1.-.12*t;vec4 q=modelMatrix*instanceMatrix*vec4(p,1.);vY=q.y;vK=vec3(s,W,0.);gl_Position=projectionMatrix*viewMatrix*q;}`,
        fragmentShader: `uniform float uT,uAmt,uLevel;uniform vec3 uC,uLit;varying vec2 vU;varying vec3 vK;varying float vY;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){if(vY<uLevel)discard;float x=vU.x*vK.y,t=1.-vU.y,y=2.*sqrt(t+.02),v=y*1.5-uT*${speed.toFixed(2)}*(.85+.3*vK.x),q=vK.x*61.;float a=n(vec2(x*7.+q,v*.9)),b=n(vec2(x*19.+q*2.,v*1.7)),c=n(vec2(x*2.1+q*3.,v*.35)),d=n(vec2(x*46.+q,v*${grain ? '14.' : '3.2'}));
float e=smoothstep(0.,.16,vU.x+.10*(c-.5))*smoothstep(1.,.84,vU.x+.10*(a-.5)),s=a*.42+b*.30+c*.34+d*${grain ? '.34' : '.16'},k=smoothstep(mix(1.05,.52,uAmt),mix(1.25,.92,uAmt),s*(.55+.45*e));k*=e*smoothstep(0.,.04,t+.01);float foam=${grain ? '0.' : 'smoothstep(.78,1.,t)*(.35+.65*b)*e*uAmt*.7'};
gl_FragColor=vec4(uC*uLit*(.55+.6*b+.35*d),clamp(k*${grain ? '.95' : '.80'}+foam,0.,1.)*smoothstep(0.,.1,uAmt));}`,
      }),
      900,
      { shadow: false, receive: false },
    );
  const spin = [0, -Math.PI / 2, Math.PI, Math.PI / 2];
  for (const s of [0, 1, 2, 3]) {
    const lanes = [];
    for (let x = -23; x < 23; x += 1.1 + (r() * 1.9) / D)
      if (r() < cover) lanes.push([x, wide[0] + r() * (wide[1] - wide[0])]);
    for (let k = 0; k < N; k++)
      for (const [x0, wd] of lanes) {
        const x = x0 + (r() - 0.5) * 0.5;
        if (Math.abs(x) + wd * 0.5 > half(k) - 0.3 || (s === 1 && Math.abs(x) < HALL + 1.6)) continue;
        const a = lipAt(s, k, x),
          p = [
            [x, -a],
            [a, x],
            [-x, a],
            [-a, -x],
          ][s];
        m.put(p[0], -k * DH - DH / 2, p[1], 0, spin[s], 0, wd, DH, 1);
      }
  }
  const o = m.done().mesh;
  o.renderOrder = 3;
  o.userData.u = u;
  o.light = (L) => {
    const k = L.sunI * 0.1;
    u.uLit.value.set(
      L.hor[0] * L.env * 0.75 + L.sunC[0] * k,
      L.hor[1] * L.env * 0.75 + L.sunC[1] * k,
      L.hor[2] * L.env * 0.75 + L.sunC[2] * k,
    );
  };
  return o;
}
