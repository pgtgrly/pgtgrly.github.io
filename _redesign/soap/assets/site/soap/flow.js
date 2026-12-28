/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The soap inside a film. It is a flat liquid: thick patches sink, thin ones rise along the edges, and everything carries everything else.
import * as T from '../kit/three.min.js';
import { NOISE } from './noise.js';

const quad = new T.Mesh(new T.PlaneGeometry(2, 2)),
  stage = new T.Scene(),
  eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quad.frustumCulled = false;
stage.add(quad);
export function pass(r, m, to, box) {
  quad.material = m;
  r.setRenderTarget(to);
  if (box) r.setViewport(...box);
  r.render(stage, eye);
}
export const flat = (frag, u) =>
  new T.ShaderMaterial({
    uniforms: u,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'varying vec2 v;' + frag,
  });
const target = (w, h, format = T.RedFormat) =>
  new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    format,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    depthBuffer: false,
    wrapS: T.ClampToEdgeWrapping,
    wrapT: T.ClampToEdgeWrapping,
  });

export class Flow {
  // shape: a texture whose red is how far a point is from the wire (negative inside, in cells) and green says which film it belongs to
  constructor(r, w, h, shape = null, { rounds = 12, bulge = true } = {}) {
    Object.assign(this, { r, w, h, rounds, bulge });
    const two = (n) => [target(w, h, n), target(w, h, n)],
      px = { value: new T.Vector2(1 / w, 1 / h) },
      tex = () => ({ value: null }),
      blank = new T.DataTexture(new Float32Array([-99, 0, 0.5, 0]), 1, 1, T.RGBAFormat, T.FloatType);
    blank.needsUpdate = true;
    // Velocity and skin displacement each need two half-floats. The other fields are scalar.
    this.V = two(T.RGFormat);
    this.H = two();
    this.P = two();
    this.M = bulge ? two(T.RGFormat) : [];
    this.D = target(w, h);
    const S = { value: shape || blank };
    this.u = {
      px,
      S,
      V: tex(),
      H: tex(),
      P: tex(),
      D: tex(),
      M: tex(),
      dt: { value: 0.016 },
      t: { value: 0 },
      hand: { value: new T.Vector4(-9, -9, 0, 0) },
      reach: { value: 20 },
      push: { value: new T.Vector3(-9, -9, 0) },
      up: { value: 1 },
      age: { value: new Float32Array(12) },
      fresh: { value: new Float32Array(12) },
      calm: { value: shape ? 0 : 1 },
    };
    const head = `uniform sampler2D S,V,H,P,D,M;uniform vec2 px;uniform float dt,t,reach,up,calm;uniform vec4 hand;uniform vec3 push;uniform float age[12];uniform float fresh[12];float ins(vec2 p){return smoothstep(.6,-.9,texture2D(S,p).r);}${NOISE}`,
      m = (f) => flat(head + f, this.u);
    // Carry the speed along, let thick soap sink, stir with a tap
    this.mV = m(
      `void main(){vec2 a=texture2D(V,v).xy;vec2 b=texture2D(V,v-a*dt*px).xy;float i=ins(v);vec4 q=texture2D(H,v);b.y-=(q.r-.5)*dt*230.*up;vec2 w=v/px;b+=(vec2(vn(w*.045+vec2(t*.23,3.)),vn(w*.045+vec2(9.,t*.19)))-.5)*dt*(13.+65.*calm);vec2 d=(v-hand.xy)/px;b+=hand.zw*exp(-dot(d,d)/(reach*reach))*min(1.,dt*9.);b*=exp(-dt*(.55+.9*smoothstep(-5.,0.,texture2D(S,v).r)));gl_FragColor=vec4(clamp(b,-190.,190.)*i,0.,1.);}`,
    );
    const nb = `float i0=ins(v+vec2(px.x,0.)),i1=ins(v-vec2(px.x,0.)),i2=ins(v+vec2(0.,px.y)),i3=ins(v-vec2(0.,px.y));`;
    this.mD = m(
      `void main(){float a=texture2D(V,v+vec2(px.x,0.)).x-texture2D(V,v-vec2(px.x,0.)).x+texture2D(V,v+vec2(0.,px.y)).y-texture2D(V,v-vec2(0.,px.y)).y;gl_FragColor=vec4(a*.5*ins(v),0.,0.,1.);}`,
    );
    this.mP = m(
      `void main(){${nb}float c=texture2D(P,v).r,a=mix(c,texture2D(P,v+vec2(px.x,0.)).r,i0)+mix(c,texture2D(P,v-vec2(px.x,0.)).r,i1)+mix(c,texture2D(P,v+vec2(0.,px.y)).r,i2)+mix(c,texture2D(P,v-vec2(0.,px.y)).r,i3);gl_FragColor=vec4((a-texture2D(D,v).r)*.25,0.,0.,1.);}`,
    );
    this.mG = m(
      `void main(){${nb}float c=texture2D(P,v).r;vec2 g=.5*vec2(mix(c,texture2D(P,v+vec2(px.x,0.)).r,i0)-mix(c,texture2D(P,v-vec2(px.x,0.)).r,i1),mix(c,texture2D(P,v+vec2(0.,px.y)).r,i2)-mix(c,texture2D(P,v-vec2(0.,px.y)).r,i3));gl_FragColor=vec4((texture2D(V,v).xy-g)*ins(v),0.,1.);}`,
    );
    // thickness, in thousandths of a millimetre. S.b is how high in its own film a point is, 0 to 1
    const want = `float goal(vec4 s,float a){float y=s.b+(fb(v/px*.02+a)-.5)*.14;return mix(.34+.5*(1.-y),.01+1.02*pow(clamp(1.-a*.1-y,0.,1.),1.15),smoothstep(0.,.8,a));}`;
    this.mH =
      m(`${want}void main(){vec4 s=texture2D(S,v);int k=int(s.g*16.+.5);float a=age[k];vec2 q=texture2D(V,v).xy*dt*px;vec2 b=v-q;vec4 h=texture2D(H,b);vec2 f=v;vec4 r=texture2D(H,b+texture2D(V,b).xy*dt*px);vec4 c=texture2D(H,v);vec4 x0=texture2D(H,b+px*.5),x1=texture2D(H,b-px*.5),x2=texture2D(H,b+vec2(px.x,-px.y)*.5),x3=texture2D(H,b-vec2(px.x,-px.y)*.5);h=clamp(h+.5*(c-r),min(min(x0,x1),min(x2,x3)),max(max(x0,x1),max(x2,x3)));
float g=goal(s,a);h.r+=(g-h.r)*(1.-exp(-dt*.05));
vec2 w=v/px;float e=smoothstep(-7.,-1.,s.r)*step(s.r,.5);float p=vn(vec2(w.y*.16+w.x*.05,t*.7+w.x*.02));h.r+=((p>.56?.14:.98)*max(0.,1.02-s.b)+.004-h.r)*e*dt*1.5*(1.-calm);
if(calm>.5){float p2=fb(w*.035+vec2(t*.05,-t*.03));h.r+=(.1+1.15*p2*p2*1.9-h.r)*dt*.16;}
if(fresh[k]>.5){float n=fb(w*vec2(.012,.03)+float(k)*3.7);float n2=fb(w*.03+vec2(n*5.,n*3.)+float(k));h.r=g*(.9+.18*n2)+.035*sin(n*13.+s.b*6.);}
gl_FragColor=vec4(clamp(h.r,.004,1.5),h.gba);}`);
    // the film as a drum skin: it bulges when blown on and rings when let go
    this.mM = m(
      `void main(){float i=ins(v);vec2 c=texture2D(M,v).xy;float l=texture2D(M,v+vec2(px.x,0.)).x+texture2D(M,v-vec2(px.x,0.)).x+texture2D(M,v+vec2(0.,px.y)).x+texture2D(M,v-vec2(0.,px.y)).x-4.*c.x;vec2 d=(v-push.xy)/px,w=v/px;float f=push.z*exp(-dot(d,d)/(reach*reach*.5))+(fb(w*.03+vec2(t*.42,-t*.27))-.47)*90.;float z=c.y+dt*(l*2600.+f-c.y*1.5);z=clamp(z,-900.,900.);gl_FragColor=vec4((c.x+z*dt)*i,z*i,0.,1.);}`,
    );
    this.u.fresh.value.fill(1);
    this.seeding = true;
  }
  turn(k, m, into) {
    const a = this[k];
    pass(this.r, m, into || a[1]);
    if (!into) {
      a.reverse();
      this.u[k].value = a[0].texture;
    }
  }
  go(dt) {
    const u = this.u,
      r = this.r,
      was = r.getRenderTarget();
    dt = Math.min(dt, 0.034);
    u.dt.value = dt;
    u.t.value += dt;
    for (const k of this.bulge ? 'VHPM' : 'VHP') u[k].value = this[k][0].texture;
    this.turn('V', this.mV);
    this.turn('D', this.mD, this.D);
    u.D.value = this.D.texture;
    for (let i = 0; i < this.rounds; i++) this.turn('P', this.mP);
    this.turn('V', this.mG);
    this.turn('H', this.mH);
    if (this.bulge) {
      const n = Math.ceil(dt / 0.009);
      u.dt.value = dt / n;
      for (let i = 0; i < n; i++) this.turn('M', this.mM);
    }
    r.setRenderTarget(was);
    if (this.seeding) {
      this.seeding = false;
      u.fresh.value.fill(0);
    }
  }
  dispose() {
    for (const surface of [...this.V, ...this.H, ...this.P, ...this.M, this.D]) surface.dispose();
    this.u.S.value.dispose();
    for (const pass of [this.mV, this.mD, this.mP, this.mG, this.mH, this.mM]) pass.dispose();
  }
  get thick() {
    return this.H[0].texture;
  }
  get skin() {
    return this.M[0].texture;
  }
}
