/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What wax looks like: light goes in under the wick, wanders about, and comes out again warmer the further it got.
import * as T from '../kit/three.min.js';
import { material } from '../light.js';

export const PRINTS = 8; // so many fingerprints stay
export const TINTS = {
  ivory: [0.88, 0.7, 0.44],
  honey: [0.8, 0.47, 0.13],
  seal: [0.42, 0.018, 0.012],
  ink: [0.03, 0.026, 0.028],
  teal: [0.03, 0.12, 0.11],
};

const FRAG = `
uniform vec4 uWick[3],uPrint[${PRINTS}];uniform vec3 uTint,uDeep;uniform float uGlow,uSmoothness;
// the ridges of a fingertip: arches that close round a middle, broken here and there
vec3 press(vec3 p,vec3 n,inout float dull){for(int i=0;i<${PRINTS};i++){vec3 d=p-uPrint[i].xyz;float r=length(d);if(uPrint[i].w<=0.||r>.17)continue;
 vec3 t=normalize(cross(n,vec3(0.,0.,1.)+n.yzx*.01)),b=cross(n,t);vec2 q=vec2(dot(d,t),dot(d,b)*.74);float a=lump(vec3(q*9.,float(i)*3.1))*.05;vec2 c=q-vec2(.01,-.02);float w=length(c)+a+.35*max(-q.y,0.)*abs(q.x)*6.;
 float in1=smoothstep(.115,.075,length(q))*uPrint[i].w,ph=w*340.,br=smoothstep(.2,.35,lump(vec3(q*60.,1.)));vec2 g=normalize(c+1e-4)*cos(ph)*br;
 n=normalize(n+(t*g.x+b*g.y)*.42*in1-(t*q.x+b*q.y)*4.2*in1*smoothstep(.03,.1,length(q)));dull=max(dull,in1*.6);}return n;}
void main(){if(vUnder<0.)discard;
 vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float dull=0.;n=press(p,n,dull);
 vec3 e=vec3(lump2(p*7.),lump2(p*7.+31.),lump2(p*7.+63.))-.5;n=normalize(n+e*.10);
 float hot=0.;vec3 inner=vec3(0.);
 for(int i=0;i<3;i++){if(uWick[i].w<=.003)continue;vec3 d=p-uWick[i].xyz;float r=length(d*vec3(1.,.82,1.))+.02;
  // what is left of each colour after that much wax
  vec3 through=exp(-r*uDeep);
  inner+=uWick[i].w*through*(.62*exp(-r*1.15)+.13/(r*r*7.+.32));
  hot=max(hot,uWick[i].w*smoothstep(.30,.10,length(d.xz)+max(-d.y-.03,0.)*3.));}
 float cloudy=.86+.28*lump2(p*3.3+5.);
 vec3 c=uTint*cloudy;
 // very near a flame it gets no whiter than wax
 vec3 near=lit(p,n,.55);near/=1.+.30*near.r;vec3 o=c*(near*.9+day(n,.4));
 // near an edge the light has less wax to cross
 float edge=pow(1.-max(dot(n,v),0.),2.);
 inner/=1.+.22*inner.r;o+=inner*uGlow*mix(uTint,vec3(1.),.45)*cloudy*(.86+.35*edge);
 // melted wax is clear and wet, set wax is satin
 float rough=mix(uSmoothness+dull*.25,.09,hot);
 o=mix(o,o*vec3(1.05,.93,.76),hot*.6);
 o+=gleam(p,n,v,rough,.045)*(1.+hot);
 o+=uDay*pow(1.-max(dot(n,v),0.),3.)*.5*smoothstep(-.3,.6,dot(n,normalize(uDayAt)));
 gl_FragColor=vec4(o,1.);}`;

export function wax({ tint = 'ivory', glow = 1, rough = 0.42 } = {}) {
  const own = {
    uWick: { value: [0, 1, 2].map(() => new T.Vector4(0, -99, 0, 0)) },
    uPrint: { value: Array.from({ length: PRINTS }, () => new T.Vector4(0, -99, 0, 0)) },
    uTint: { value: new T.Vector3(...TINTS[tint]) },
    uDeep: { value: new T.Vector3(0.52, 1.55, 3.9) },
    uGlow: { value: glow },
    uSmoothness: { value: rough },
  };
  const m = material(FRAG, { uniforms: own });
  m.own = own;
  return m;
}

// a lump of wax on the scene: { lump, mesh, mat }. `spec` goes to the worker
export function pillar(world, id, spec, { kind = 'candle', ...look } = {}) {
  const lump = world.foundry.cast(id, { kind, ...spec });
  const mat = wax(look);
  const mesh = new T.Mesh(lump.geo, mat);
  mesh.frustumCulled = false;
  return { lump, mesh, mat };
}
