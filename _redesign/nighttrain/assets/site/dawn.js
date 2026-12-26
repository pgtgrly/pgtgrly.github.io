/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The world behind the last carriage at sunrise: rails that run away to a point, a wet beach, the sea with the sun just out of it, and wires that dip and rise from pole to pole.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';

const HIGH = 3.3; // the eye over the rails
const SEA = 7.5; // and over the water
const POLES = 46; // metres from one to the next

const FRAGMENT = `${GLSL.NOISE}
uniform vec3 uEye;uniform vec2 uTan,uShift;uniform vec4 uBlur;uniform float uS,uT,uDark,uDay;
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float sf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*sn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float circle(float far){return uBlur.x*abs(uBlur.y-1./far)+uBlur.w;}
// the line curves gently away to the right
float bend(float z){return z*z*.00016;}
vec3 sun(){return normalize(vec3(-.30,.030+.060*uDay,-1.));}
vec3 sky(vec3 d){vec3 S=sun();float y=max(d.y,0.),s=max(dot(d,S),0.);
vec3 c=mix(vec3(.92,.42,.17),vec3(.62,.40,.34),smoothstep(0.,.10,y));c=mix(c,vec3(.23,.29,.42),smoothstep(.05,.30,y));c=mix(c,vec3(.085,.135,.25),smoothstep(.22,.75,y));c*=.55+.45*uDay;
c+=vec3(1.,.42,.12)*(pow(s,14.)*.75+pow(s,120.)*1.5);
// long low clouds, lit from under their edges
vec2 q=vec2(d.x*1.6-uT*.0015,y*9.)+3.;float n=sf(q+vec2(sf(q*.6)*.9,0.));float k=smoothstep(.50,.74,n)*smoothstep(.02,.07,y)*smoothstep(.62,.22,y);float under=clamp((n-sf(q+vec2(0.,-.42)+vec2(sf(q*.6)*.9,0.)))*2.6+.45,0.,1.);
c=mix(c,mix(vec3(.17,.155,.21),vec3(1.10,.46,.22)*(.45+1.1*pow(s,3.)),under)*(.55+.45*uDay),k*.86);
return c;}
void main(){vec2 k=(vUv*2.-1.)*uTan+uShift;vec3 d=normalize(vec3(k,-1.));vec3 S=sun();float haze=uBlur.w*2.+uBlur.x*uBlur.y;vec3 c;
float disc=smoothstep(.0230+haze,.0230-haze*.6,length(d.xy/-d.z-S.xy/-S.z));vec3 up=sky(d);up+=vec3(1.,.80,.50)*disc*11.;c=up;
float D=1e5;
if(d.y<0.){float h=-d.y;
// the sea, to the left
float ts=${SEA.toFixed(1)}/h;vec2 w=vec2(d.x*ts,-d.z*ts);float far=smoothstep(40.,1500.,ts);
vec2 g=vec2(0.);float a=1.;for(int i=0;i<4;i++){float f=.10*pow(2.4,float(i));vec2 p=w*vec2(f*.55,f*1.3)+vec2(uT*.12*float(i+1),uT*.28);float fade=smoothstep(1.8,.3,f*ts*haze*30.+f*ts*ts*uBlur.w*.6);g+=a*fade*(vec2(sn(p),sn(p+7.7))-.5);a*=.62;}
vec3 N=normalize(vec3(g.x*.16,1.,g.y*.42));vec3 R=reflect(d,N);R.y=abs(R.y);float fr=.03+.97*pow(1.-max(dot(-d,N),0.),5.);
vec3 sea=mix(vec3(.012,.034,.045),sky(R)*.92,clamp(fr,0.,1.));
// the road of light under the sun, in pieces
float road=exp(-pow((d.x/-d.z-S.x/-S.z)/(.022+.26*h),2.));float spark=mix(smoothstep(.55,.80,sn(w*vec2(.45,1.5)+vec2(uT*.5,uT*.9))+g.x*.4),.42,far);sea+=vec3(1.,.62,.28)*road*spark*(1.9+2.4*far)*(.4+.6*uDay);
c=mix(sea,sky(vec3(d.x,.004,d.z)),smoothstep(.0055,.0,h)*.8);
// the beach: foam that comes and goes, wet sand that holds the sky, then dry sand and grass
float tb=${(SEA - 0.6).toFixed(1)}/h;vec2 b=vec2(d.x*tb-bend(-d.z*tb),-d.z*tb);float along=b.y+uS;float shore=-15.5-6.*sin(along*.004)-3.*sin(along*.011+1.);float tide=1.7*sin(uT*.33+along*.012)+.8*sin(along*.06+uT*.2);float e=b.x-shore-tide;float bl=circle(tb)*tb+.05;
if(e>-7.){float foam=smoothstep(.35+bl,.0,abs(e+.25*sn(b*1.4)))+.5*smoothstep(.30,.0,abs(e+3.6+sn(b*.7+uT*.1)))*smoothstep(.4,.7,sn(b*.9));
float wet=smoothstep(4.6,.4,e);vec3 sand=mix(vec3(.30,.20,.125),vec3(.115,.082,.062),wet)*(.35+.65*uDay)*(.85+.3*sn(b*vec2(.6,.25)));vec3 mir=sky(normalize(vec3(d.x,-d.y+.004,d.z)))+vec3(1.,.62,.3)*exp(-pow((d.x/-d.z-S.x/-S.z)/(.02+.10*h),2.))*1.6;
sand=mix(sand,mir,wet*(.16+.62*pow(1.-h,6.)));vec3 land=mix(sea,sand,smoothstep(-bl,bl+.2,e));land+=vec3(.95,.72,.55)*foam*.42*(.4+.6*uDay);
c=mix(c,land,smoothstep(-7.,-5.5,e));}
// the bank the rails are on
float t=${HIGH.toFixed(1)}/h;float z=-d.z*t,x=d.x*t-bend(z);float dip=${(HIGH + 0.05).toFixed(2)};bl=circle(t)*t;float S0=z+uS;
float edge=-3.1-.5*sn(vec2(S0*.12,1.))-.25*sn(vec2(S0*.5,3.));
if(x>edge-1.2){float m=uBlur.z;float grain=mix(sn(vec2(x*16.,S0*7.))*.5+sn(vec2(x*37.,S0*17.))*.5,.5,smoothstep(.01,.16,bl+m*.3));
vec3 low=S;vec3 stone=vec3(.115,.098,.088)*(.45+1.1*grain)*(.30+.70*uDay);
float grass=max(smoothstep(-1.75,-2.5,x),smoothstep(5.3,6.4,x+.6*sn(vec2(S0*.3,9.))));stone=mix(stone,vec3(.085,.074,.030)*(.4+1.*sn(vec2(x*9.,S0*1.6)))*(.35+.65*uDay)+vec3(.24,.11,.03)*smoothstep(.55,.9,sn(vec2(x*5.,S0*.8)))*.35*uDay,grass);
c=mix(c,stone,smoothstep(-bl-.05,bl+.25,x-edge));
for(int i=0;i<2;i++){float q=x-float(i)*3.6;float sl=fract(S0/.62);float w2=clamp((bl*.5+m*.5)/.62,.03,.5);float tie=mix(smoothstep(.0,w2,sl)*smoothstep(.42+w2,.42,sl),.40,smoothstep(.12,.45,w2))*smoothstep(1.28+bl,1.22-bl,abs(q));c=mix(c,vec3(.075,.060,.052)*(.35+.65*uDay),tie*.85);
float r=abs(abs(q)-.75);float on=smoothstep(.040+bl,.026-min(bl,.02),r)*min(1.,.034/(bl+.012)+.25);vec3 shine=mix(vec3(.16,.13,.12),sky(normalize(vec3(d.x*.6+.10,-d.y*.6+.02,d.z)))*1.05,.72)+vec3(1.,.52,.20)*(i==0?.75:.5)*smoothstep(.55,.05,h)*uDay;
c=mix(c,vec3(.03),smoothstep(.11+bl,.05,r)*.6);c=mix(c,shine,on);}
D=t;}
float air=1.-exp(-max(D<1e4?D:min(ts,3000.),0.)*.0011);c=mix(c,sky(vec3(d.x,.012,d.z))*.95,air*.75);}
// the land to the right: a headland far off, and a dark hill nearer
float az=d.x/-d.z,el=d.y/-d.z;
float cape=.020*smoothstep(-.02,.20,az)*(1.+.5*sn(vec2(az*24.,1.)))+.010*sn(vec2(az*9.,4.));cape*=smoothstep(-.03,.05,az);c=mix(c,mix(vec3(.20,.16,.21),sky(vec3(d.x,.02,d.z)),.45)*(.6+.4*uDay),smoothstep(haze,-haze,el-cape)*step(0.,el+.004)*smoothstep(-.03,.0,az));
float hb=smoothstep(.10,.75,az);float hill=.02+.42*hb*hb+.035*sf(vec2(az*7.+uS*.00035,2.))*smoothstep(.06,.3,az);float tree=.020*sn(vec2(az*130.,7.))*sn(vec2(az*57.,3.))*smoothstep(.10,.35,az);if(az>.05&&el<hill+tree+haze){vec3 dark=mix(vec3(.050,.040,.045),vec3(.150,.082,.045),smoothstep(-.04,.0,el-hill-tree)*uDay)*(.55+.6*sf(vec2(az*22.,el*40.)));float base=-.012;c=mix(c,dark,smoothstep(haze,-haze,el-hill-tree)*smoothstep(base-.05,base,el)*smoothstep(.05,.10,az));}
// poles along the line, and their wires
{float X=5.6;float t=X/max(az,1e-3);for(int i=0;i<4;i++)t=(X+bend(t))/max(az,1e-3);if(az>.0&&t<900.){float y=el*t+uEye.y*0.+${HIGH.toFixed(1)};float f=fract((t+uS)/${POLES}.0);float sagg=1.-4.*(f-.5)*(f-.5);float bl2=circle(t)*t+uBlur.z*.02+.004;for(int i=0;i<3;i++){float yy=6.9-.42*float(i)-.85*sagg;float a2=smoothstep(.016+bl2,.0,abs(y-yy))*min(1.,.016/bl2*1.5);c=mix(c,vec3(.035,.026,.028),a2);}}
for(int i=0;i<16;i++){float z=float(i)*${POLES}.0+${POLES}.0-mod(uS,${POLES}.0);if(z<1.6)continue;float xx=(X+bend(z))/z;float bl2=circle(z)+uBlur.z*xx/z*.5;float w=.085/z;float top=(7.2-${HIGH.toFixed(1)})/z,bot=(-.4-${HIGH.toFixed(1)})/z;float a2=smoothstep(w+bl2,w-bl2,abs(az-xx))*min(1.,w/(bl2+1e-5)*1.6)*smoothstep(top+bl2,top-bl2,el)*step(bot,el);for(int j=0;j<2;j++){float ya=(6.75-.62*float(j)-${HIGH.toFixed(1)})/z;a2=max(a2,smoothstep(.6/z+bl2,.6/z-bl2,abs(az-xx))*smoothstep(.055/z+bl2,.055/z-bl2,abs(el-ya))*min(1.,.055/z/(bl2+1e-5)*1.6));}c=mix(c,vec3(.040,.030,.030),a2);}}
// a few gulls over the water
for(int i=0;i<5;i++){float f=float(i);vec2 p=vec2(-.42+.13*f+.03*sin(uT*.10+f*2.),.115+.022*sin(f*2.7)+.010*sin(uT*.22+f));vec2 q=(vec2(az,el)-p)/(.010+.003*sin(f*5.));float flap=.35+.45*sin(uT*(3.1+.4*f)+f*2.);float wing=q.y-flap*abs(q.x)*(1.-.45*abs(q.x))*1.2;float a2=smoothstep(.16+haze*60.,.02,abs(wing))*smoothstep(1.15,.9,abs(q.x));c=mix(c,vec3(.10,.075,.085),a2*.85);}
gl_FragColor=vec4(max(c,0.)*uDark,1.);}`;

export class Dawn {
  constructor(look) {
    this.look = look;
    this.uniforms = {
      uEye: { value: new T.Vector3() },
      uTan: { value: new T.Vector2() },
      uShift: { value: new T.Vector2() },
      uBlur: { value: new T.Vector4() },
      uS: { value: 0 },
      uT: { value: 0 },
      uDark: { value: 1 },
      uDay: { value: 0.5 }, // how far the sun has come up, 0 to 1
    };
    this.all = look.mat(FRAGMENT, this.uniforms);
  }
  draw(target, { eye, mid, span, open, focus, moved }) {
    const u = this.uniforms;
    u.uEye.value.copy(eye);
    u.uTan.value.set(span[0] / 2 / eye.z, span[1] / 2 / eye.z);
    u.uShift.value.set((mid[0] - eye.x) / eye.z, (mid[1] - eye.y) / eye.z);
    u.uBlur.value.set(open, 1 / focus, moved, (u.uTan.value.y * 1.2) / target.height);
    this.look.blit(this.all, target);
  }
}
