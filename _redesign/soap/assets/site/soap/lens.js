/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: the room goes soft behind the films, the sun shows in the steam, and bright things glow a little.
import * as T from '../kit/three.min.js';
import { NOISE } from './noise.js';
import { DAY } from './morning.js';
import { CAST } from './house.js';
import { flat, pass } from './flow.js';

const HF = {
    type: T.HalfFloatType,
    format: T.RGBAFormat,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  },
  plain = { ...HF, depthBuffer: false };
const DEPTH = `uniform sampler2D uZ;uniform vec2 uNF;float far(vec2 p){float z=texture2D(uZ,p).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}`,
  COC = `uniform vec3 uF;float coc(float z){float a=uF.y*(z-uF.x)/z;return clamp(abs(a)-uF.z*.12,0.,uF.z);}`;

export class Lens {
  constructor(r, u, { soft = false, samples = 4 } = {}) {
    Object.assign(this, { r, soft, samples });
    this.A = new T.WebGLRenderTarget(4, 4, {
      ...HF,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
      depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType),
    });
    this.B = new T.WebGLRenderTarget(4, 4, { ...HF, samples });
    this.D = new T.WebGLRenderTarget(4, 4, plain);
    this.G = new T.WebGLRenderTarget(4, 4, plain);
    this.G2 = new T.WebGLRenderTarget(4, 4, plain);
    this.C = new T.WebGLRenderTarget(4, 4, {
      ...plain,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    });
    this.M = new T.WebGLRenderTarget(4, 4, {
      ...HF,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    });
    this.L = new T.WebGLRenderTarget(soft ? 512 : 768, soft ? 512 : 768, {
      type: T.HalfFloatType,
      format: T.RGBAFormat,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: true,
      depthBuffer: false,
    });
    const v = (x) => ({ value: x }),
      s = (this.u = {
        tA: v(null),
        tB: v(null),
        tD: v(null),
        tG: v(null),
        tC: v(null),
        uZ: v(this.A.depthTexture),
        uNF: v(new T.Vector2(50, 20000)),
        uF: v(new T.Vector3(1500, 30, 40)),
        uR: v(new T.Vector2()),
        uX: v(new T.Vector3()),
        uY: v(new T.Vector3()),
        uW: v(new T.Vector3()),
        uEye: v(new T.Vector3()),
        uHush: v(new T.Vector4(0, 0, 0, 0)),
        uHushW: v(0.3),
        uSign: v(0),
        uNav: v(new T.Vector3(0, 0.9, 0.95)),
        uLoose: v(1),
        uSeed: v(0),
        uDir: v(new T.Vector2()),
        uFade: v(1),
        uSteam: v(1),
      });
    // blur by depth. A near sharp thing never smears over what is behind it
    this.mD = flat(
      `uniform sampler2D tA;uniform vec2 uR;${DEPTH}${COC}void main(){float z=far(v),c=coc(z);float lod=log2(1.+c*${soft ? '.62' : '.44'}),ro=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec3 s=textureLod(tA,v,lod).rgb;float w=1.;for(int i=1;i<${soft ? 22 : 44};i++){float a=float(i)*2.39996+ro,q=sqrt(float(i)/${soft ? 22 : 44}.)*uF.z;vec2 p=v+vec2(cos(a),sin(a))*q/uR;float z2=far(p),c2=coc(z2);if(z2>z)c2=min(c2,c*1.6);float k=smoothstep(q-2.5,q+2.5,c2);vec3 e=textureLod(tA,p,lod).rgb;k*=1.+min(2.,dot(e,vec3(.25)));s+=e*k;w+=k;}gl_FragColor=vec4(s/w,clamp(c/3.,0.,1.));}`,
      s,
    );
    this.mG = flat(
      `uniform vec3 uX,uY,uW,uEye;uniform float uSeed,uSteam;${DEPTH}${NOISE}${DAY}${CAST}void main(){vec2 p=v*2.-1.;vec3 d=uW+uX*p.x+uY*p.y;float L=min(far(v),14000.),j=h1(gl_FragCoord.xy+uSeed);vec3 s=vec3(0.);float tr=1.;const int N=${soft ? 20 : 34};float ds=L/float(N),dl=length(d),ph=1.75+1.9*pow(max(dot(d/dl,SUN),0.),3.);for(int i=0;i<N;i++){vec3 P=uEye+d*ds*(float(i)+j);if(P.z>3900.||P.x>10600.)break;float n=fb(P.xy*.0011+vec2(P.z*.0009-uTime*.02,-uTime*.05)),e=.000013*(.2+1.0*n);vec2 b=max(abs(P.xz-vec2(0.,-1150.))-vec2(1500.,400.),0.);e+=uSteam*.00017*exp(-dot(b,b)/2.5e5)*smoothstep(800.,900.,P.y)*exp(-max(P.y-850.,0.)/620.)*smoothstep(.36,.72,fb(P.xz*.0024+vec2(P.y*.0022-uTime*.10,uTime*.03)));e+=.000012*uOpen*smoothstep(6500.,10000.,P.x)*n;e*=smoothstep(150.,2100.,length(P-uEye));float a=1.-exp(-e*ds*dl);float sn=sunAt(P);vec3 l=vec3(.06,.095,.14)+SUNC*vec3(.82,.95,1.08)*sn*ph*(sn>.01?through(P,1.):vec3(1.));l+=uOpen*vec3(1.0,.95,.85)*smoothstep(6000.,10600.,P.x)*smoothstep(2600.,300.,abs(P.z-300.)+P.y*.3);s+=tr*a*l;tr*=1.-a;}gl_FragColor=vec4(s,tr);}`,
      { ...s, ...u },
    );
    this.mB = flat(
      `uniform sampler2D tC;uniform vec2 uDir;void main(){vec4 s=texture2D(tC,v)*.28;for(int i=1;i<4;i++){float w=i==1?.20:i==2?.11:.05;s+=(texture2D(tC,v+uDir*float(i)*1.4)+texture2D(tC,v-uDir*float(i)*1.4))*w;}gl_FragColor=s;}`,
      s,
    );
    // hush: the side of the room where the words are lies in shadow
    this.mC = flat(
      `uniform sampler2D tA,tB,tD,tG;uniform vec4 uHush;uniform float uHushW,uLoose,uSign;uniform vec3 uNav;${DEPTH}${COC}void main(){vec4 d=vec4(0.);{vec2 o=.9/vec2(textureSize(tD,0));d=.25*(texture2D(tD,v+o)+texture2D(tD,v-o)+texture2D(tD,v+vec2(o.x,-o.y))+texture2D(tD,v-vec2(o.x,-o.y)));}vec4 b=texture2D(tB,v),g=texture2D(tG,v);vec3 c=mix(texture2D(tA,v).rgb,d.rgb,d.a);c=c*g.a+g.rgb;
 // Shade the sunlit windows behind the wire, leaving the films and reflections in front intact.
 float shade=uSign*smoothstep(.46,.24,abs(v.y-.56));
 c*=mix(1.,.64/(1.+dot(c,vec3(.3,.55,.15))/.16),shade);
 vec2 q=max(abs(v-uHush.xy)-uHush.zw,0.)/vec2(.055,.075);float h=uHush.z>0.?uHushW*exp(-dot(q,q)):0.;{float k=uNav.x*smoothstep(uNav.y,uNav.z,v.y);h=max(h,k);b.rgb*=1.-.7*k;}{float k=.92*smoothstep(.13,.05,v.y),l=max(uLoose*h,k);b.rgb*=mix(1.,.5/(1.+dot(b.rgb,vec3(.3,.55,.15))/.09),l);b.a*=1.-.5*l;h=max(h,k);}c*=1.-h*.18;c*=mix(1.,1./(1.+dot(c,vec3(.3,.55,.15))/.105),h);c=c*(1.-b.a)+b.rgb;gl_FragColor=vec4(min(c,vec3(30.)),1.);}`,
      s,
    );
    this.mE = flat(
      `uniform sampler2D tC;uniform vec2 uR;uniform float uSeed,uFade;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec3 toS(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}vec3 tc(vec2 p){return textureLod(tC,p,0.).rgb;}float lu(vec3 c){float l=dot(c,vec3(.3,.59,.11));return l/(1.+l);}vec3 aa(vec2 p){vec2 o=1./vec2(textureSize(tC,0));vec3 m=tc(p);float M=lu(m),a=lu(tc(p+o*vec2(-1.,1.))),b=lu(tc(p+o)),d=lu(tc(p-o)),e=lu(tc(p+o*vec2(1.,-1.))),lo=min(M,min(min(a,b),min(d,e))),hi=max(M,max(max(a,b),max(d,e)));if(hi-lo<max(.012,hi*.10))return m;vec2 k=vec2((d+e)-(a+b),(a+d)-(b+e));k=vec2(-((a+b)-(d+e)),((a+d)-(b+e)));float r=1./(min(abs(k.x),abs(k.y))+max((a+b+d+e)*.03,.004));k=clamp(k*r,-8.,8.)*o;vec3 A=.5*(tc(p+k*(1./3.-.5))+tc(p+k*(2./3.-.5))),B=A*.5+.25*(tc(p-k*.5)+tc(p+k*.5));float l=lu(B);return l<lo||l>hi?A:B;}
void main(){vec3 c=aa(v),g=textureLod(tC,v,2.).rgb*.30+textureLod(tC,v,3.5).rgb*.30+textureLod(tC,v,5.).rgb*.40;c=mix(c,g,.085);vec2 q=v-.5;c*=1.-.42*dot(q,q);float m=max(c.r,max(c.g,c.b));float t=m<.55?m:.55+.45*(1.-exp(-(m-.55)/.62));c*=t/max(m,1e-4);c=mix(c,vec3(t),smoothstep(.9,4.,m)*.55);c=toS(c);c=mix(c,c*c*(3.-2.*c),.30);c+=(h(gl_FragCoord.xy+uSeed)-.5)*.012;gl_FragColor=vec4(c*uFade,1.);}`,
      s,
    );
  }
  size(w, h) {
    this.w = w;
    this.h = h;
    const { u } = this;
    this.A.setSize(w, h);
    this.B.setSize(w, h);
    // A passes through the defocus filter. Keep extra samples for the sharp
    // foreground at lower resolutions. Both pass through the final AA filter.
    this.B.samples = !this.soft && w * h <= 1.4e6 ? this.samples : 0;
    this.D.setSize(w >> 1, h >> 1);
    this.G.setSize(w >> 2, h >> 2);
    this.G2.setSize(w >> 2, h >> 2);
    this.C.setSize(w, h);
    this.M.setSize(w >> 1, h >> 1);
    u.uR.value.set(w >> 1, h >> 1);
  }
  // back: the room. front: what is near and sharp
  render(back, front, cam, { focus, blur, fresh = true }) {
    const { r, u } = this,
      clear = (t) => {
        r.setRenderTarget(t);
        r.clear();
      };
    const e = cam.matrixWorld.elements,
      ty = 1 / cam.projectionMatrix.elements[5],
      tx = 1 / cam.projectionMatrix.elements[0];
    u.uX.value.set(e[0], e[1], e[2]).multiplyScalar(tx);
    u.uY.value.set(e[4], e[5], e[6]).multiplyScalar(ty);
    u.uW.value.set(-e[8], -e[9], -e[10]);
    u.uEye.value.copy(cam.position);
    u.uNF.value.set(cam.near, cam.far);
    u.uF.value.set(focus, blur * this.h * 0.5, Math.min(this.soft ? 16 : 26, this.h * 0.02));
    u.uSeed.value = (u.uSeed.value + 7.31) % 89;
    if (fresh) {
      clear(this.A);
      r.render(back, cam);
    }
    u.tA.value = this.A.texture;
    if (fresh) pass(r, this.mD, this.D);
    u.tD.value = this.D.texture;
    if (fresh) {
      pass(r, this.mG, this.G);
      u.tC.value = this.G.texture;
      u.uDir.value.set(1 / this.G.width, 0);
      pass(r, this.mB, this.G2);
      u.tC.value = this.G2.texture;
      u.uDir.value.set(0, 1 / this.G.height);
      pass(r, this.mB, this.G);
    }
    u.tG.value = this.G.texture;
    clear(this.B);
    r.render(front, cam);
    u.tB.value = this.B.texture;
    pass(r, this.mC, this.C);
    u.tC.value = this.C.texture;
    r.setRenderTarget(null);
    pass(r, this.mE, null);
  }
}
