/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The courtyard floor: slabs of black limestone, just washed, and whatever lies on it. One shader lights it all, from lamps, sky and sun.
import { Look, GLSL } from '../kit/look.js';
import * as T from '../kit/three.min.js';

export const LAMPS = 8,
  THINGS = 16;
const V3 = (x, y, z) => ({ value: new T.Vector3(x, y, z) });
export const SKY = `uniform vec3 uZen,uHor,uDawn,uSunD,uSunC;uniform float uStars,uT;
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
vec3 heaven(vec3 d,float soft){float y=max(d.y,0.),az=max(dot(normalize(d.xz+1e-5),normalize(uSunD.xz)),0.);vec3 c=mix(uHor,uZen,pow(y,.6));c+=uDawn*pow(az,3.)*exp(-y*2.4)*1.6;
float cl=n1(d.xz/(y+.35)*2.2+3.)*.65+n1(d.xz/(y+.35)*5.)*.35;c+=(uDawn*.9+uHor*.35)*smoothstep(.45,.85,cl)*(.35+az)*exp(-y*1.1);
if(uStars>0.&&soft<.2){vec2 q=d.xz/(d.y+.2)*38.,i=floor(q);vec3 r=h23(i);c+=uStars*vec3(.85,.93,1.1)*smoothstep(.16*r.z+.03,0.,length(fract(q)-.2-.6*r.xy))*pow(r.z,6.)*26.*(.7+.3*sin(uT*2.+r.x*60.));}
float s=max(dot(d,uSunD),0.);c+=uSunC*(pow(s,900.)*14.+pow(s,60.)*.35);return c;}`;
export class Floor {
  constructor(look, { still = false } = {}) {
    this.look = look;
    this.still = still;
    const px = look.low || matchMedia('(max-width: 700px)').matches ? 512 : 1024;
    // black limestone, rubbed smooth by feet: fine pits, faint veins, chisel marks that never quite went
    this.stone = look.tile({
      size: px,
      bump: 0.8,
      dark: 0.7,
      height: `float a=tf(p,5.),b=tf(p+.37,22.),v=abs(tn(p*7.+tf(p,9.)*1.6,7.)-.5);h=a*.028+b*.010+tn(p*96.,96.)*.0022;float k=tn(p*vec2(14.,14.)+a*3.,14.);h-=smoothstep(.66,.9,k)*.007;h-=smoothstep(.025,0.,v)*.0035;vec3 g=cells(p+a*.02,9.);h+=(g.z-.5)*.006*smoothstep(0.,.12,g.x);id=vec3(smoothstep(.03,0.,v),k,g.z);`,
      colour: `float k=tf(p+.2,6.),b=tn(p*160.,160.);c=mix(vec3(.030,.034,.040),vec3(.062,.066,.072),k*.9+b*.22);c=mix(c,vec3(.15,.155,.16),id.x*.32);c=mix(c,vec3(.075,.062,.05),smoothstep(.62,.9,id.y)*.4);c*=.86+.28*id.z;c+=smoothstep(.93,1.,b)*.05;rough=.42+.3*k-.12*id.z;`,
    });
    const list = (n, f) => ({ value: Array.from({ length: n }, f) });
    this.u = {
      uC: { value: this.stone.c },
      uN: { value: this.stone.n },
      uEye: V3(0, 3, 0),
      uT: { value: 0 },
      uWet: { value: 1 },
      uShine: { value: 1 },
      uLift: { value: 1.05 },
      uDoor: { value: new T.Vector4(0, 0, 1, 0) },
      uSlab: { value: new T.Vector4(0.92, 0.6, 0, 0) },
      uTexel: { value: 0.0016 },
      uZen: V3(0.006, 0.01, 0.024),
      uHor: V3(0.012, 0.018, 0.036),
      uDawn: V3(0, 0, 0),
      uSunD: V3(0.6, 0.2, -0.7),
      uSunC: V3(0, 0, 0),
      uAmb: V3(0.03, 0.042, 0.075),
      uStars: { value: 1 },
      uLp: list(LAMPS, () => new T.Vector4(0, 0.1, 0, 0)),
      uLc: { value: new T.Vector3(1, 0.56, 0.2) },
      uTh: list(THINGS, () => new T.Vector4(0, 0, 0, 0)),
      uHand: { value: new T.Vector4(0, 0, 0, 0) },
      uBang: { value: new T.Vector4(0, 0, 9, 0) },
      uSweep: { value: new T.Vector4(0, 0, 0, 0) },
    };
    this.plane = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.blank = new T.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1);
    this.blank.needsUpdate = true;
  }
  patch() {
    const u = {
      ...T.UniformsUtils.clone(T.UniformsLib.lights),
      ...this.u,
      uF: { value: this.blank },
      uR: { value: new T.Vector4(0, 0, 1, 1) },
      uFs: { value: new T.Vector2(1, 1) },
      uLod: { value: 0 },
    };
    const m = new T.ShaderMaterial({
      uniforms: u,
      lights: true,
      vertexShader: `varying vec3 vP;\n#include <common>\n#include <shadowmap_pars_vertex>\nvoid main(){vec4 worldPosition=modelMatrix*vec4(position,1.);vP=worldPosition.xyz;
#if NUM_DIR_LIGHT_SHADOWS > 0
vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*worldPosition;
#endif
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
      fragmentShader: `varying vec3 vP;\n#include <common>\n#include <packing>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>
${GLSL.NOISE}${SKY}
uniform sampler2D uC,uN,uF;uniform vec3 uEye,uAmb,uLc;uniform vec4 uDoor,uR,uSlab,uHand,uBang,uSweep;uniform vec2 uFs;uniform float uWet,uShine,uLift,uTexel,uLod;uniform vec4 uLp[${LAMPS}],uTh[${THINGS}];
const float TOP=.0052;
float fh(vec2 p){vec2 q=(p-uR.xy)/uR.zw;return textureLod(uF,vec2(.5+.5*q.x,.5-.5*q.y),uLod).a;}
// how much of a light at L is left after the ridges of flour between here and there
float ridge(vec2 p,float h0,vec3 L,float reach,float j){vec2 d=L.xz;float l=length(d);d/=l;float s=L.y/l,o=0.;for(int i=0;i<SHADE;i++){float t=reach*(float(i)+.35+.65*j)/float(SHADE);o=max(o,(fh(p+d*t)*TOP-(h0+s*t))/(.0009+t*.05));}return 1.-clamp(o,0.,1.);}
float things(vec3 P,vec3 L,float D){float o=1.;for(int i=0;i<${THINGS};i++){vec4 t=uTh[i];if(t.w<=0.)continue;vec3 c=t.xyz-P;float a=dot(c,L);if(a<=0.||a>D-t.w*.8)continue;float d=length(c-L*a);o*=mix(.12,1.,smoothstep(t.w*(1.-.32*min(a/t.w*.3,1.)),t.w*(1.+.05+.22*a/t.w*.4),d));}return o;}
float ggx(float nh,float r){float a=r*r,b=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*b*b+1e-6);}
void main(){vec2 p=vP.xz;vec3 V=normalize(uEye-vP);float jit=h21(gl_FragCoord.xy);
/* slabs */
vec2 s=uSlab.xy;float row=floor((p.y+uSlab.w)/s.y),off=(.5+.24*(h11(row+3.)-.5))*mod(row,2.)*s.x+uSlab.z,col=floor((p.x+off)/s.x);vec2 id=vec2(col,row),f=vec2(p.x+off,p.y+uSlab.w)-id*s;vec3 hs=h23(id+11.);
float wob=(texture2D(uN,p*.9).a-.5)*.012;vec2 e=min(f,s-f);float edge=min(e.x,e.y)+wob;float rnd=length(max(vec2(.02)-e,0.));edge=min(edge,.02-rnd+wob);float joint=1.-smoothstep(.0025,.0055,edge),lip=smoothstep(.016,.004,edge);
float t0=floor(hs.x*4.)*1.5708;mat2 M=mat2(cos(t0),-sin(t0),sin(t0),cos(t0));vec2 q=M*(p*1.05)+hs.yz*7.;vec4 a=texture2D(uC,q),b=texture2D(uN,q);vec4 a2=texture2D(uC,q*3.7+.3),b2=texture2D(uN,q*3.7+.3);
vec3 c=a.rgb*a.rgb*(.55+a2.rgb*a2.rgb*9.);c*=.72+.62*hs.y;c=mix(c,c*vec3(1.05,.98,.88),hs.z);float rough=a.w,occ=b.z*mix(1.,b2.z,.5);
vec2 g=((b.xy*2.-1.)+(b2.xy*2.-1.)*.55)*M;g.y=-g.y;c=mix(c,vec3(.040,.034,.028)*(.6+.8*b2.a),joint);occ*=1.-.55*joint;rough=mix(rough,.9,joint);
/* the water left on it */
float low=texture2D(uN,p*.31+hs.yz*.05).a*.62+texture2D(uN,p*.83).a*.38,pool=smoothstep(.54,.40,low)*uWet*(1.-joint*.6),damp=clamp(uWet*1.3-.15*b2.a,0.,1.);
float sw=0.;if(uSweep.w>0.){float d=p.y-uSweep.y+.10*sin(p.x*5.+uSweep.z*3.)+.05*sin(p.x*13.-uSweep.z*5.);sw=smoothstep(0.,-.05,d)*smoothstep(-.75,-.12,d)*uSweep.w;pool=max(pool,sw);damp=max(damp,smoothstep(0.,-.05,d));}
c*=mix(1.,.52,damp*.8);vec3 n=normalize(vec3(g.x*.62+(hs.x-.5)*.012,1.,g.y*.62+(hs.z-.5)*.012));n=normalize(n+vec3(0.,0.,0.)+lip*vec3(0.));
vec3 film=normalize(vec3(g.x*.05+(hs.x-.5)*.010,1.,g.y*.05+(hs.z-.5)*.010));if(sw>0.){float ph=uSweep.z;film=normalize(film+sw*.09*vec3(cos(p.x*21.+p.y*13.+ph*7.)+cos(p.x*47.-p.y*31.-ph*11.)*.6,0.,cos(p.y*34.-ph*9.+p.x*9.)+cos(p.y*71.+p.x*23.+ph*8.)*.5));}
vec3 fn=normalize(mix(n,film,max(pool,.55*damp)));float fr=mix(mix(rough,.36,damp),.045,pool);
/* flour and powder */
vec2 fq=(p-uR.xy)/uR.zw,fu=vec2(.5+.5*fq.x,.5-.5*fq.y);vec4 F=texture2D(uF,fu);float up=0.;vec2 gr=vec2(0.);if(uFs.x>1.){vec2 o=1.3*exp2(uLod)/uFs;float l=texture2D(uF,fu-vec2(o.x,0.)).a,r=texture2D(uF,fu+vec2(o.x,0.)).a,d=texture2D(uF,fu-vec2(0.,o.y)).a,w=texture2D(uF,fu+vec2(0.,o.y)).a;gr=vec2(r-l,d-w);up=F.a;}
/* close up, the powder is grains: a fine sharp one laid over the picture, which would look soft on its own */
float near1=smoothstep(.9,.35,uTexel*1000.);vec3 gn=h23(floor(fu*uFs));vec2 bump1=vec2(0.);if(near1>0.&&up>.01&&up<1.){vec2 q=p/.00062;vec2 c0=floor(q),f0=q-c0;float best=9.;vec2 to=vec2(0.);vec3 id=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec3 r=h23(c0+g);vec2 d=g+.15+.7*r.xy-f0;float l=dot(d,d);if(l<best){best=l;to=d;id=r;}}bump1=-to*1.5*near1;up=mix(up,clamp(up+(id.z-.5)*.22-(sqrt(best)-.35)*.24,0.,1.),near1);gn=mix(gn,id,near1);}
float lay=mix(smoothstep(.05,.34,up),smoothstep(.13,.24,up),near1),h0=up*TOP;vec3 fc=F.rgb*F.rgb*mix(1.,.80+.34*gn.x,near1);vec3 nf=normalize(vec3(-gr.x*1.5+bump1.x,1.,-gr.y*1.5+bump1.y)+(gn-.5)*.2);
/* light */
vec3 dif=uAmb*(.55+.45*occ),fl=uAmb*uLift,spec=vec3(0.);float ho=1.;if(uHand.w>0.){vec2 hd=p-uHand.xy;float r=length(hd*vec2(1.,.82));ho=1.-uHand.w*.55*smoothstep(.085,.012,r);}
vec3 R=reflect(-V,fn);
for(int i=0;i<${LAMPS};i++){vec4 lp=uLp[i];if(lp.w<=.001)continue;vec3 L=lp.xyz-vP;float D=length(L);L/=D;float at=lp.w/(D*D+.018),sh=things(vP,L,D);float rs=lay>.0||at>.6?ridge(p,h0,L*D,min(.075,D*.8),jit):1.;sh*=mix(1.,ho,step(uHand.w*.001,.5));
dif+=uLc*at*sh*rs*max(dot(n,L),0.);fl+=uLc*at*sh*mix(rs,1.,.12)*max(dot(nf,L)*.8+.2,0.);
vec3 H=normalize(L+V);float F1=.03+.97*pow(1.-max(dot(V,H),0.),5.);spec+=uLc*at*sh*rs*ggx(max(dot(fn,H),0.),max(fr,.10))*F1*.25*max(L.y,0.)*1.6;
/* the flame itself, seen in the water */
vec3 fp=lp.xyz-vP;fp.y*=.46;vec3 Rr=normalize(R*vec3(1.,.46,1.));float tt=dot(fp,Rr),dd=length(fp-Rr*tt),wd=.0075+fr*fr*tt*1.1;spec+=vec3(1.,.62,.26)*lp.w*(1.-lay)*F1*55.*smoothstep(0.,.02,tt)*(.0075*.0075/(wd*wd))*exp(-dd*dd/(wd*wd));}
/* a door stands open at the top of the yard and its light falls across the stones */
if(uDoor.w>.002&&p.y-uDoor.y<uDoor.z*3.){vec3 L=normalize(vec3(-.30,.34,-.95));float dz=p.y-uDoor.y+.25,x=p.x-dz*.30,half1=.62*uDoor.z+dz*.16,pen=.03+dz*.13,m=smoothstep(half1+pen,half1-pen,abs(x))*smoothstep(-.3,.0,dz)*(1.-.0*dz)*exp(-dz*.85)*mix(.62,1.,smoothstep(.0,.02+dz*.05,abs(x)-.0));float at=uDoor.w*m;if(at>.002){float rs=ridge(p,h0,L,.05,jit)*ho;vec3 dc=vec3(1.,.66,.36)*at;dif+=dc*rs*max(dot(n,L),0.)*1.6;fl+=dc*mix(rs,1.,.12)*max(dot(nf,L)*.75+.25,0.)*1.5;vec3 H=normalize(L+V);spec+=dc*rs*ggx(max(dot(fn,H),0.),max(fr,.2))*.03*.8;}}
if(sw>0.){float ph=uSweep.z;vec2 q=p*31.+vec2(sin(p.y*37.+ph*3.6)+sin(p.x*11.-ph*2.)*1.4,cos(p.x*33.-ph*3.2)+cos(p.y*13.+ph*1.6)*1.4)*.8;float k1=abs(sin(q.x+sin(q.y*1.3+ph*1.7)))*.5+abs(sin(q.y*1.1+cos(q.x*1.2-ph*2.1)))*.5;float net=pow(1.-k1,4.5);spec+=sw*(1.-lay)*(uAmb*.5+uSunC*.09)*(net*1.7+.07);}
float fv=.028+.972*pow(1.-max(dot(V,fn),0.),5.);
if(uSunC.r>.0005){float sh=0.;
#if NUM_DIR_LIGHT_SHADOWS > 0
for(int i=0;i<6;i++){float an=(float(i)+jit)*2.4,r=sqrt((float(i)+.5)/6.)*.0035;vec4 sc=vDirectionalShadowCoord[0];sc.xy+=vec2(cos(an),sin(an))*r;sh+=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,sc);}sh/=6.;
#else
sh=1.;
#endif
float rs=ridge(p,h0,uSunD,.05,jit);sh*=ho;dif+=uSunC*sh*rs*max(dot(n,uSunD),0.);fl+=uSunC*sh*mix(rs,1.,.1)*max(dot(nf,uSunD)*.85+.15,0.);vec3 H=normalize(uSunD+V);spec+=uSunC*sh*rs*ggx(max(dot(fn,H),0.),max(fr,.16))*.03*.25;}
vec3 refl=heaven(normalize(R),fr)*mix(.55,1.,occ);
vec3 lit=c*dif*(.35+.65*occ)+refl*uShine*fv*mix(.6,1.,pool)*(1.-joint*.8)+spec*occ;
vec3 heap=fc*fl*.92;float edgeWet=smoothstep(.02,.12,up)*(1.-lay);lit=mix(lit,heap,lay);lit=mix(lit,fc*fl*.5,edgeWet*.35);
if(uBang.w>0.){float d=length(p-uBang.xy);lit+=vec3(1.,.55,.2)*uBang.w*exp(-d*3.2)*(c*6.+fc*lay*1.2);}
gl_FragColor=vec4(lit,1.);}`,
      defines: { SHADE: this.shade || 9 },
    });
    const o = new T.Mesh(this.plane, m);
    o.receiveShadow = true;
    o.frustumCulled = false;
    o.u = u;
    o.lay = (x, z, w, h, sheet) => {
      o.position.set(x, 0, z);
      o.scale.set(w, 1, h);
      u.uR.value.set(x, z, w / 2, h / 2);
      u.uF.value = sheet ? sheet.rt.texture : this.blank;
      u.uFs.value.set(sheet ? sheet.pw : 1, sheet ? sheet.ph : 1);
      o.updateMatrixWorld();
    };
    return o;
  }
}
// Someone bending over the floor. Usually they look straight down from a little to the south, and then the floor fits the page exactly, so
// words on the page lie still on the stone. In between they come down low. low: 0 straight down, 1 low; turn: to the side, in radians
export class Eye {
  constructor() {
    this.cam = new T.PerspectiveCamera();
    this.cam.matrixAutoUpdate = true;
    this.cam.rotation.order = 'YXZ';
    this.hit = new T.Vector3();
  }
  see(x, z, w, h, low = 0, turn = 0) {
    const c = this.cam,
      up = Math.max(1.9 * h, 0.3),
      d = up * 1.2323,
      e0 = Math.atan(1 / 0.72),
      e = e0 + (0.52 - e0) * low,
      t = Math.PI / 2 + (0.52 - Math.PI / 2) * low,
      deep = d * Math.cos(t - e),
      v = d * Math.sin(t - e),
      n = up * 0.18,
      s = n / deep;
    this.up = up;
    c.near = n;
    c.far = d * 14;
    c.position.set(
      x + Math.sin(turn) * d * Math.cos(e),
      d * Math.sin(e),
      z + Math.cos(turn) * d * Math.cos(e),
    );
    c.rotation.set(-t, turn, 0);
    c.projectionMatrix.makePerspective(
      (-w / 2) * s,
      (w / 2) * s,
      (v + h / 2) * s,
      (v - h / 2) * s,
      n,
      c.far,
      c.coordinateSystem,
      c.reversedDepth,
    );
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld();
  }
  // the place on the floor under a point of the window (-1 to 1 both ways)
  under(nx, ny, o = {}) {
    const v = this.hit.set(nx, ny, 0.5).unproject(this.cam),
      p = this.cam.position,
      k = p.y / Math.max(1e-6, p.y - v.y);
    o.x = p.x + (v.x - p.x) * k;
    o.z = p.z + (v.z - p.z) * k;
    return o;
  }
}
export { Look };
