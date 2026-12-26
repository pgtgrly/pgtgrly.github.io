/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands between us and the wall: columns of dripstone that pass by, nearer than the paintings, with the light behind them.
import * as T from '../kit/three.min.js';
import { NOISE } from './noise.js';
import { HEAD } from './bake.js';
import { away } from '../stage.js';

const make = (u) =>
  new T.ShaderMaterial({
    glslVersion: '300 es',
    uniforms: { lamp: u.lamp, fire: u.fire, day: u.day },
    vertexShader: `${NOISE}out vec3 w,n;out float a;
    // how far it stands out: folds from top to bottom, and rings where the water ran slower for a while
    float out_(vec3 v,vec2 s){vec2 q=normalize(v.xz+1e-5);return noise(q*1.5+vec2(s.x,v.y*3.1+s.y),0,101)*.62+noise(q*3.+vec2(s.y,v.y*1.3),0,102)*.17+(1.-smoothstep(.0,.30,abs(fract(v.y*5.3+s.y+.3*noise(q*2.,0,100))-.5)))*.13;}
    vec3 turned(vec3 v,float a){return vec3(v.x*cos(a)-v.z*sin(a),v.y,v.x*sin(a)+v.z*cos(a));}
    void main(){vec2 s=modelMatrix[3].xz*3.;vec3 big=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
      vec3 v=vec3(position.x,(modelMatrix*vec4(position,1.)).y,position.z);a=out_(v,s);
      vec4 g=modelMatrix*vec4(position.x*(1.+a),position.y,position.z*(1.+a),1.);w=g.xyz;
      vec3 r=normalize(vec3(position.x,0.,position.z)+1e-5),side=vec3(-r.z,0.,r.x);
      n=normalize(normalize(normal/big)+side*(out_(turned(v,-.1),s)-out_(turned(v,.1),s))*4.+vec3(0.,(out_(v,s)-out_(v+vec3(0.,.02,0.),s))*big.x*50.,0.));
      gl_Position=projectionMatrix*viewMatrix*g;}`,
    fragmentShader: `${HEAD}in vec3 w,n;in float a;out vec4 o;uniform vec3 lamp,fire;uniform vec4 day;${NOISE}
    void main(){vec3 to=lamp-w;float d=length(to);vec3 b=vec3(noise(w.xy*70.,0,103),noise(w.yz*70.,0,104),noise(w.xz*70.,0,105));
      vec3 m=normalize(n+b*.5);vec3 c=mix(vec3(.42,.31,.20),vec3(.66,.56,.42),smoothstep(-.1,.3,a+noise(w.xy*9.,0,106)*.3));
      float l=max(dot(m,to/d),0.),thin=max(dot(-m,to/d),0.);
      vec3 v=normalize(cameraPosition-w),h=normalize(to/d+v);
      // the stone lets a little light through where it is thin, at its edges
      thin*=.03+.8*pow(1.-abs(dot(normalize(n),v)),2.2);
      o=vec4(c*(fire*(l+thin)/(d*d+.10)+fire*.06/(d*d+.35)*(.4+.6*max(m.y*.5+.5,0.))+vec3(.0035,.0042,.006)+day.rgb*(.25+.5*max(m.x,0.))*smoothstep(day.w-2.6,day.w+.6,w.x))+fire*pow(max(dot(m,h),0.),60.)*.5*step(0.,dot(m,to))/(d*d+.10),1.);}`,
  });
// t: 0 at the foot of it, on the roof or on the ground, 1 at its tip
const swell = (t, at, wide) => Math.exp(-(((t - at) / wide) ** 2));
const hanging = (t) =>
  (0.16 +
    0.84 * (1 - t) ** 1.15 +
    0.16 * swell(t, 0.36, 0.09) +
    0.12 * swell(t, 0.62, 0.07) +
    0.07 * swell(t, 0.86, 0.05)) *
    Math.min(1, ((1 - t) * 14) ** 0.5) +
  1.1 * Math.max(0, 1 - t * 4.5) ** 2;
const standing = (t) =>
  (1 - t * 0.5 + 0.12 * swell(t, 0.45, 0.1)) * Math.min(1, ((1 - t) * 4) ** 0.55) +
  0.9 * Math.max(0, 1 - t * 3) ** 2;
// a round body with that outline. down: it hangs
function body(outline, down) {
  const g = new T.CylinderGeometry(1, 1, 1, 36, 90, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const r = Math.max(0.002, outline(p.getY(i) * (down ? -1 : 1) + 0.5));
    p.setX(i, p.getX(i) * r);
    p.setZ(i, p.getZ(i) * r);
  }
  g.computeVertexNormals();
  return g;
}
// beside each other between two stops: [hangs, sideways, thickness, how much of it one sees, how near]
const GROUPS = [
  [
    [true, 0, 0.13, 0.52, 0.8],
    [true, 0.2, 0.085, 0.3, 0.66],
    [true, -0.17, 0.065, 0.24, 0.74],
    [true, 0.34, 0.045, 0.16, 0.66],
    [false, 0.05, 0.13, 0.16, 0.8],
  ],
  [
    [true, 0.03, 0.15, 0.36, 0.86],
    [true, -0.23, 0.1, 0.56, 0.68],
    [true, 0.26, 0.06, 0.26, 0.72],
    [false, -0.1, 0.17, 0.24, 0.84],
    [false, 0.17, 0.11, 0.13, 0.74],
  ],
  [
    [true, 0.06, 0.12, 0.44, 0.74],
    [true, -0.16, 0.08, 0.32, 0.68],
    [true, 0.25, 0.055, 0.22, 0.74],
    [false, -0.12, 0.14, 0.14, 0.78],
  ],
];
const HIDDEN = 0.24; // so much of each is beyond the edge of the picture
export function columns(u, L) {
  const m = make(u);
  const [hang, stand] = [body(hanging, true), body(standing, false)];
  const k = L.tall ? 0.8 : 1;
  return L.at.slice(1).flatMap((p, i) =>
    GROUPS[i % GROUPS.length].map(([down, dx, thick, seen, near]) => {
      const c = new T.Mesh(down ? hang : stand, m);
      const long = seen * k + HIDDEN;
      const edge = (p.view[1] / 2) * (1 - near / away(p.s)) + HIDDEN; // what is nearer fills more of the picture
      c.scale.set(thick * k, long, thick * k);
      c.position.set(p.x - L.gap / 2 + dx * k, p.y + (down ? 1 : -1) * (edge - long / 2), near);
      return c;
    }),
  );
}
