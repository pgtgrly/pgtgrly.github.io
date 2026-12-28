/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is hidden. Each stop has a word cut from thick letters and something standing under it, written as distances.
// Nothing here is ever drawn: the liquid finds it.
import { write, ink } from './kit/strokes.js';
import wordsData, { after } from './speller.js';
import { draw } from './marks.js';
import { CREW } from './kit/mascot-sdf.js';
const G = `uniform vec4 uFl;
float ro(vec3 q,vec3 b,float r){q=abs(q)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 d=b-a;p-=a;return length(p-d*clamp(dot(p,d)/dot(d,d),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r,float s){vec3 d=b-a;p-=a;float t=clamp(dot(p,d)/dot(d,d),0.,1.);return length(p-d*t)-mix(r,s,t);}
float disc(vec3 p,float R,float h,float r){vec2 w=vec2(length(p.xy)-R+r,abs(p.z)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float drum(vec3 p,float R,float h,float r){vec2 w=vec2(length(p.xz)-R+r,abs(p.y)-h+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float hoop(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
float egg(vec3 p,vec3 r){float k=length(p/r),m=length(p/(r*r));return k*(k-1.)/max(m,1e-4);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float flat2(vec2 p){vec2 u=vec2((p.x-uFl.x)/uFl.z,(uFl.y-p.y)/uFl.w),c=clamp(u,.004,.996);return texture(uFlat,c).x+length((u-c)*uFl.zw);}
float word(vec3 p,float T,float r){vec2 w=vec2(flat2(p.xy)+r,abs(p.z)-T+r);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
`;
// box: where it stands (centre x, y, z and half sizes). see: half the width that must fit, eye height, and where the pool meets the screen (-1 foot, 1 head)
const one = (o) => ({ cell: 0.0135, z: 0.5, ...o });
export const FORMS = {
  name: {
    glsl: `float F(vec3 p){return word(p,.2,.05);}float K(vec3 p){return 1.;}`,
    wide: one({
      box: [0, 0.01, 0, 2.06, 1.14, 0.26],
      hw: 2.42,
      line: -0.72,
      pool: -1.1,
      words: [
        { x: 0, y: 0.56, w: 3.96, h: 1, line: 0, bold: 0.205 },
        { x: 0, y: -0.56, w: 3.96, h: 1, line: 1, bold: 0.25 },
      ],
    }),
    tall: one({
      cell: 0.0155,
      box: [0, 0.35, 0, 2.06, 2.32, 0.26],
      hw: 2.1,
      top: 2.57,
      line: -0.16,
      dim: -0.36,
      pool: -1.9,
      words: [
        { x: 0, y: 1.62, w: 3.96, h: 1.9, line: 0, bold: 0.105 },
        { x: 0, y: -0.78, w: 3.96, h: 2.2, line: 1, bold: 0.125 },
      ],
    }),
  },
  // a cabinet of index cards, the first kind of search engine, and a glass to read them with
  work: {
    glsl: `uniform vec3 uAt;
float F(vec3 p){float d=word(p,.15,.035);vec3 q=p-uAt;
vec3 c=q-vec3(-.36,-.02,-.05);float b=ro(c-vec3(0.,-.03,0.),vec3(.70,.50,.26),.03);b=min(b,ro(c-vec3(0.,.50,.01),vec3(.77,.045,.32),.025));b=min(b,ro(c-vec3(0.,-.56,.01),vec3(.75,.05,.31),.02));
vec2 g=vec2(.455,.315),id=clamp(floor((c.xy+vec2(0.,.03))/g+.5),vec2(-1.),vec2(1.));vec3 r=vec3(c.xy+vec2(0.,.03)-id*g,c.z-.26);bool out1=id.x>.5&&id.y>-.5&&id.y<.5;float zo=out1?.26:0.;
float f=ro(r-vec3(0.,0.,zo*.5+.01),vec3(.195,.128,.022+zo*.5),.014);f=max(f,-ro(r-vec3(0.,.055,zo+.045),vec3(.085,.035,.014),.008));f=min(f,length(r-vec3(0.,-.035,zo+.075))-.034);f=min(f,cap(r,vec3(0.,-.035,zo),vec3(0.,-.035,zo+.07),.014));
if(out1)for(int i=0;i<4;i++){float k=float(i);f=min(f,ro(r-vec3(.012*sin(k*5.),.17+.022*sin(k*3.7),.05+k*.052),vec3(.165,.09,.006),.005));}
b=min(b,f);
vec3 m=q-vec3(.70,.10,.30);m.xz=rot(.18)*m.xz;float l=hoop(m,.37,.046);l=min(l,max(abs(length(m.xy)-.37)-.026,abs(m.z)-.075)-.012);vec2 a=normalize(vec2(.42,-.91));l=smin(l,cap(m,vec3(a*.40,0.),vec3(a*.50,0.),.032),.02);l=min(l,cone(m,vec3(a*.52,0.),vec3(a*.80,0.),.052,.066));l=min(l,length(m-vec3(a*.83,0.))-.066);
return min(d,min(b,l));}
float K(vec3 p){return p.y>uAt.y+.62?1.:(p.x-uAt.x>.36?3.:2.);}`,
    wide: one({
      at: [-1.0, -0.52, 0.05],
      box: [-0.62, 0, 0.05, 1.72, 1.14, 0.62],
      hw: 2.42,
      line: -0.72,
      pool: -1.1,
      words: [{ x: -0.66, y: 0.72, w: 3.16, h: 0.62, sel: '#h-work', bold: 0.185 }],
      quiet: [1.05, 9],
    }),
    tall: one({
      at: [0, -0.5, 0.05],
      box: [0, 0.1, 0.05, 1.26, 1.24, 0.62],
      hw: 1.3,
      top: 1.15,
      line: -0.02,
      dim: -0.1,
      pool: -1.1,
      words: [{ x: 0, y: 0.84, w: 2.36, h: 0.62, sel: '#h-work', bold: 0.145 }],
    }),
  },
  // The studio casts its pictures in relief. A word game has a rack of letter moulds instead.
  studio: {
    glsl: `uniform vec3 uAt,uRow,uRack;
float star(vec2 p){float d=9.;for(int i=0;i<3;i++){float a=float(i)*1.0472;vec2 q=rot(a)*p;d=min(d,length(vec2(q.x,max(abs(q.y)-.085,0.)))-.026);}return d;}
float bombs(vec3 q){float d=disc(q-vec3(0.,0.,-.20),.60,.05,.03);d=min(d,hoop(q-vec3(0.,0.,-.15),.585,.045));vec3 c=q-vec3(-.06,-.08,.06);float b=length(c)-.375;
b=smax(b,-(cap(c,vec3(-.02,.40,.36),vec3(.03,.18,.40),.018)),.01);b=smax(b,-(cap(c,vec3(.03,.18,.40),vec3(-.10,.07,.42),.018)),.01);b=smax(b,-(cap(c,vec3(-.10,.07,.42),vec3(.02,-.10,.42),.016)),.01);
b=smax(b,-(length(c-vec3(-.17,.10,.335))-.052),.012);b=smax(b,-(length(c-vec3(.17,.10,.335))-.052),.012);b=smax(b,-(cap(c,vec3(-.13,-.14,.345),vec3(0.,-.19,.37),.022)),.01);b=smax(b,-(cap(c,vec3(0.,-.19,.37),vec3(.14,-.13,.345),.022)),.01);
vec3 n=normalize(vec3(.5,.86,.06));b=min(b,cap(c,n*.36,n*.44,.105)-.012);b=min(b,cap(c,n*.44,vec3(.33,.52,.05),.030));b=min(b,cap(c,vec3(.33,.52,.05),vec3(.44,.545,.07),.028));vec3 s=c-vec3(.53,.52,.12);b=min(b,length(vec2(max(star(s.xy),0.),max(abs(s.z)-.02,0.)))+min(star(s.xy),0.)*.0-.014);return min(d,b);}
${CREW}
// Cut a bezel and leave the two bars proud of the recess. The cast
// carries their faces in the same red as everything else in this room.
float castBot(vec3 p,vec4 pose){
 float d=bot(p,pose).x;
 d=smax(d,-ro(p-vec3(0.,.74,.28),vec3(.28,.175,.055),.04),.012);
 vec3 e=vec3(abs(p.x)-.12,p.y-.74,p.z-.245);
 return min(d,cap(e,vec3(0.,-.055,0.),vec3(0.,.055,0.),.035));
}
float castDog(vec3 p,float wag){
 float d=dog(p,wag).x;
 d=smax(d,-ro(p-vec3(0.,.827,.3),vec3(.15,.09,.059),.031),.008);
 vec3 e=vec3(abs(p.x)-.069,p.y-.835,p.z-.261);
 return min(d,cap(e,vec3(0.,-.026,0.),vec3(0.,.026,0.),.024));
}
float F(vec3 p){
 vec3 t=p-uRow;
 if(uRack.x<.5){
  float d=9.; // the changing emblem is sampled directly, only the two figures need a solid here
  d=min(d,castBot((t-vec3(.85,-.09,-.045))/.69,vec4(.1,2.48,.2,0.))*.69);
  d=min(d,castDog((t-vec3(-.87,-.09,-.06))/.68,.72)*.68);
  return d;
 }
 float d=bombs(p-uAt),stepX=uRack.z;
 float side=(uRack.x-1.)*.5,i=clamp(floor(t.x/stepX+side+.5),0.,uRack.x-1.)-side;
 vec3 r=vec3(t.x-i*stepX,t.yz);float b=ro(r,vec3(.46*stepX,.205,.17),.035);
 float g=flat2(p.xy);b=max(b,-max(g,-(r.z-.142)));b=min(b,length(vec2(max(g+.012,0.),max(abs(r.z-.16)-.028,0.)))-.012);
 d=min(d,b);
 d=min(d,castDog((t-vec3(.98,.205,-.08))/.41,.8)*.41);
 return min(d,castBot((t-vec3(.63,.205,0.))/.58,vec4(2.1,.25,0.,0.))*.58);
}
float K(vec3 p){
 vec3 t=p-uRow;
 if(uRack.x<.5) return abs(t.x)>.62&&t.y<.75?6.:3.;
 if(t.y<.215&&abs(t.x)<1.1)return t.x<(uRack.y-uRack.x*.5)*uRack.z?4.:5.;
 if(t.x>.32&&t.y<.94&&t.y>.2)return 6.;
 return 3.;
}`,
    wide: one({
      at: [0.22, 0.02, 0],
      row: [0.64, -0.885, 0.2],
      fly: 0.62,
      box: [0.64, -0.155, 0.06, 1.24, 0.975, 0.5],
      hw: 2.12,
      hh: 1.3,
      line: -0.72,
      pool: -1.1,
      words: [],
      tiles: 1,
      quiet: [-9, -0.62],
    }),
    tall: one({
      at: [-0.42, 0.02, 0],
      row: [0, -0.885, 0.2],
      fly: 0.62,
      box: [0, -0.155, 0.06, 1.24, 0.975, 0.5],
      hw: 1.21,
      top: 0.74,
      line: 0.04,
      dim: -0.05,
      pool: -1.1,
      words: [],
      tiles: 1,
    }),
  },
  // three microphones, one for each talk
  talks: {
    glsl: `uniform vec3 uAt;uniform float uGap;
float stand(vec3 p,float top){float d=cap(p,vec3(0.,-.62,0.),vec3(0.,top,0.),.022);d=min(d,drum(p-vec3(0.,-.585,0.),.21,.035,.02));return min(d,drum(p-vec3(0.,-.2,0.),.04,.05,.012));}
float F(vec3 p){float d=word(p,.15,.035);vec3 q=p-uAt;
vec3 a=q+vec3(uGap,0.,0.);float m=stand(a,.0);vec3 b=a-vec3(0.,.27,.03);b.yz=rot(-.12)*b.yz;float h=ro(b,vec3(.175,.27,.13),.125);float rib=abs(fract(b.y/.068)-.5)*.068;h=smax(h,-(rib-.010+step(.22,abs(b.y))),.012);h=min(h,ro(b,vec3(.03,.285,.142),.02));h=min(h,ro(b-vec3(0.,-.02,0.),vec3(.188,.022,.14),.02));m=min(m,h);
a=q;m=min(m,stand(a,.12));b=a-vec3(0.,.16,.10);b.yz=rot(.62)*b.yz;b.xy=rot(-.16)*b.xy;h=cone(b,vec3(0.,-.22,0.),vec3(0.,.12,0.),.050,.078);h=min(h,drum(b-vec3(0.,.17,0.),.105,.022,.012));vec3 e=b-vec3(0.,.27,0.);float w=length(e)-.142;w+=.0045*sin(atan(e.x,e.z)*18.)*sin(e.y*88.);h=min(h,w);h=min(h,hoop(e.xzy,.142,.012));m=min(m,h);m=min(m,ro(a-vec3(0.,.10,.05),vec3(.05,.05,.07),.02));
a=q-vec3(uGap,0.,0.);m=min(m,stand(a,-.02));b=a-vec3(0.,.27,.04);h=hoop(b,.275,.026);h=min(h,disc(b,.155,.075,.03));h=max(h,-disc(b-vec3(0.,0.,.075),.115,.012,.006));for(int i=0;i<5;i++){float y=(float(i)-2.)*.042;h=min(h,cap(b,vec3(-sqrt(.0132-y*y),y,.068),vec3(sqrt(.0132-y*y),y,.068),.008));}
vec3 s=vec3(abs(b.xy),b.z);h=min(h,cap(s,vec3(.10,.10,0.),vec3(.195,.195,0.),.011));m=min(m,h);
return min(d,m);}
float K(vec3 p){vec3 q=p-uAt;return q.y>.66?1.:q.x<-uGap*.5?2.:q.x>uGap*.5?4.:3.;}`,
    wide: one({
      at: [0.88, -0.48, 0.05],
      gap: 0.78,
      box: [0.82, 0, 0.05, 1.42, 1.14, 0.5],
      hw: 2.42,
      line: -0.72,
      pool: -1.1,
      words: [{ x: 0.84, y: 0.7, w: 2.6, h: 0.66, sel: '#h-talks', bold: 0.235 }],
      quiet: [-9, -0.55],
    }),
    tall: one({
      at: [0, -0.48, 0.05],
      gap: 0.74,
      box: [0, 0.1, 0.05, 1.26, 1.24, 0.5],
      hw: 1.3,
      top: 1.15,
      line: 0.06,
      dim: -0.02,
      pool: -1.1,
      words: [{ x: 0, y: 0.82, w: 2.3, h: 0.66, sel: '#h-talks', bold: 0.24 }],
    }),
  },
  // a typewriter with a sheet in it
  blog: {
    glsl: `uniform vec3 uAt;
float F(vec3 p){float d=word(p,.15,.035);vec3 q=p-uAt;float b=ro(q-vec3(0.,-.50,.02),vec3(.80,.10,.46),.06);vec3 k=q-vec3(0.,-.29,-.14);b=smin(b,ro(k,vec3(.76,.20,.24),.09),.05);
vec3 w=q-vec3(0.,-.115,.10);b=smax(b,-egg(w,vec3(.37,.165,.30)),.03);for(int i=0;i<9;i++){float a=(float(i)-4.)*.30;b=min(b,cap(w,vec3(sin(a)*.10,-.13,.06),vec3(sin(a)*.33,-.09+cos(a)*.135,-.16),.010));}
vec3 r=q-vec3(0.,.035,-.17);float c=length(vec2(max(abs(r.x)-.80,0.),length(r.yz)-.0))-.085;b=min(b,max(c,abs(r.x)-.82));vec3 s=vec3(abs(r.x),r.yz);float n=length(s.yz);float kn=max(n-.105+.006*sin(atan(s.y,s.z)*16.),abs(s.x-.93)-.055);b=min(b,kn);b=min(b,max(n-.03,abs(s.x-.85)-.06));b=min(b,ro(q-vec3(0.,.075,-.085),vec3(.70,.012,.012),.01));
b=min(b,cap(q,vec3(-.80,.06,-.05),vec3(-.98,.18,.05),.018));b=min(b,length(q-vec3(-.985,.185,.055))-.034);
vec3 g=q-vec3(0.,.24,-.235);g.z+=.35*g.y*g.y;b=min(b,ro(g,vec3(.47,.27,.012),.010)*.85);
for(int i=0;i<3;i++){float f=float(i);vec3 t=q-vec3((f-1.)*.045,-.415+f*.075,.42-f*.125);float N=5.-floor(f*.5),x=clamp(floor(t.x/.142+.5),-N+0.,N);t.x-=x*.142;t.yz=rot(.42)*t.yz;b=min(b,drum(t,.053,.013,.008));b=min(b,cap(t,vec3(0.,-.12,0.),vec3(0.,0.,0.),.012));}
b=min(b,ro(q-vec3(0.,-.455,.50),vec3(.36,.018,.035),.016));return min(d,b);}
float K(vec3 p){vec3 q=p-uAt;return q.y>.53?1.:q.y>.14?3.:2.;}`,
    wide: one({
      at: [-0.92, -0.5, 0.0],
      box: [-0.92, 0, 0.02, 1.36, 1.14, 0.56],
      hw: 2.42,
      line: -0.72,
      pool: -1.1,
      words: [{ x: -0.92, y: 0.7, w: 2.3, h: 0.66, sel: '#h-blog', bold: 0.235 }],
      quiet: [0.62, 9],
    }),
    tall: one({
      at: [0, -0.5, 0.0],
      box: [0, 0.1, 0.02, 1.26, 1.24, 0.56],
      hw: 1.3,
      top: 1.15,
      line: 0.06,
      dim: -0.02,
      pool: -1.1,
      words: [{ x: 0, y: 0.82, w: 2.2, h: 0.66, sel: '#h-blog', bold: 0.24 }],
    }),
  },
  // five keys on a rail
  links: {
    glsl: `uniform vec3 uAt;uniform float uGap,uBig;
float key(vec3 p,float n){vec3 q=p;float d=hoop(q-vec3(0.,.215,0.),.05,.014);q.y-=.03;float b;if(n<.5)b=hoop(q,.125,.034);else if(n<1.5){vec2 e=abs(q.xy)-vec2(.10);b=length(vec2(length(max(e,0.))+min(max(e.x,e.y),0.)-.03,q.z))-.032;}else if(n<2.5){b=9.;for(int i=0;i<3;i++){float a=float(i)*2.0944+1.5708;b=min(b,hoop(q-vec3(cos(a),sin(a),0.)*.088+vec3(0.,.012,0.),.062,.026));}}else if(n<3.5){vec2 e=rot(.7854)*q.xy;e=abs(e)-.095;b=length(vec2(length(max(e,0.))+min(max(e.x,e.y),0.)-.02,q.z))-.032;}else b=min(hoop(q,.125,.030),hoop(q,.058,.022));
q=p;d=min(d,smin(b,cap(q,vec3(0.,-.13,0.),vec3(0.,-.60,0.),.030),.02));d=min(d,drum(q-vec3(0.,-.16,0.),.055,.022,.012));d=min(d,drum(q-vec3(0.,-.215,0.),.044,.012,.008));
float h=.045*(1.+mod(n,2.));d=min(d,ro(q-vec3(.075,-.52,0.),vec3(.075,.028,.022),.006));d=min(d,ro(q-vec3(.062,-.445,0.),vec3(.06,.020,.022),.006));d=min(d,ro(q-vec3(.115,-.535-h*.4,0.),vec3(.022,.03+h*.4,.022),.006));if(n>1.5)d=min(d,ro(q-vec3(.055,-.59,0.),vec3(.05,.016,.022),.006));return min(d,length(q-vec3(0.,-.625,0.))-.034);}
float F(vec3 p){float d=word(p,.15,.035);vec3 q=p-uAt;float n=clamp(floor(q.x/uGap+.5),-2.,2.);vec3 k=vec3(q.x-n*uGap,q.yz);d=min(d,cap(q,vec3(-2.35*uGap,.30,-.03),vec3(2.35*uGap,.30,-.03),.034));d=min(d,length(vec3(abs(q.x)-2.4*uGap,q.y-.30,q.z+.03))-.058);
vec3 h=k-vec3(0.,.262,0.);d=min(d,max(hoop(h.zyx-vec3(0.,.015,0.),.052,.013),-1.));k.xz=rot(.35*sin(n*2.3+.6))*k.xz;return min(d,key(k/uBig,n+2.)*uBig);}
float K(vec3 p){vec3 q=p-uAt;return q.y>.5?1.:q.y>.24?7.:2.+clamp(floor(q.x/uGap+.5),-2.,2.)+2.;}`,
    wide: one({
      at: [0, -0.06, 0],
      gap: 0.82,
      big: 1,
      box: [0, 0.1, 0, 2.12, 1.04, 0.3],
      hw: 2.42,
      line: -0.72,
      pool: -1.1,
      words: [{ x: 0, y: 0.73, w: 3.7, h: 0.62, sel: '#h-links', bold: 0.235 }],
    }),
    tall: one({
      at: [0, 0.22, 0],
      gap: 0.49,
      big: 1,
      box: [0, 0.3, 0, 1.27, 1.05, 0.3],
      hw: 1.3,
      top: 1.28,
      line: -0.42,
      pool: -1.1,
      words: [{ x: 0, y: 0.97, w: 2.36, h: 0.62, sel: '#h-links', bold: 0.19 }],
    }),
  },
};
// the strip over the blog: a short word, or for a post just the edge that it drips from
FORMS.band = {
  glsl: `uniform float uBar;float F(vec3 p){if(uBar>.5)return ro(p-vec3(0.,.86,-.02),vec3(9.,.10,.16),.05);return word(p,.18,.045);}float K(vec3 p){return 1.;}`,
  wide: one({
    bar: 1,
    box: [0, 0.2, 0, 7, 0.78, 0.24],
    vh: 0.84,
    hw: 3,
    line: -0.62,
    pool: -0.52,
    words: [],
  }),
  word: one({
    bar: 0,
    box: [0, 0.06, 0, 1.5, 0.5, 0.24],
    vh: 0.84,
    fit: 1.55,
    hw: 3,
    line: -0.62,
    pool: -0.52,
    words: [{ x: 0, y: 0.06, w: 2.7, h: 0.92, bold: 0.23, sel: '[data-word]' }],
  }),
};
export const ORDER = ['name', 'work', 'studio', 'talks', 'blog', 'links'];
export const glsl = (k) => G + FORMS[k].glsl;

// The words are cut here, from strokes: drawn once, then turned into "how far is the nearest edge".
const words = (w, k) => {
  const s =
    k === 'name'
      ? wordsData.name.toUpperCase().split(/\s+/)[w.line]
      : (document.querySelector(w.sel)?.dataset.word || document.querySelector(w.sel)?.textContent || '')
          .trim()
          .replace(/[^A-Za-z0-9 .\-+/:'!&]/g, (c) => c.normalize('NFD')[0]);
  return w.part === undefined
    ? s
    : s.split(/\s+/).reduce(
        (a, x, i, l) => {
          a[i < l.length - 1 ? 0 : 1] += (a[i < l.length - 1 ? 0 : 1] ? ' ' : '') + x;
          return a;
        },
        ['', ''],
      )[w.part] || ' ';
};
export function letters(k, F, app, rack) {
  const [bx, by, , hx, hy] = F.box,
    W = F.tiles && !rack[0] ? 384 : 1024,
    H = Math.round((W * hy) / hx),
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }),
    S = W / (2 * hx),
    X = (v) => (v - bx + hx) * S,
    Y = (v) => (by + hy - v) * S;
  x.strokeStyle = '#fff';
  const put = (s, cx, cy, w, h, bold) => {
    if (!s.trim()) return;
    const t = write([s], { height: 1, gap: 0.3 }),
      b = bold * h;
    ink(x, t, X(cx), Y(cy), ((w - b) * S) / t.box.w, (h - b) * S, b * S);
  };
  for (const w of F.words) {
    const s = words(w, k),
      n = s.length,
      best = w.h * 1.02 * n;
    put(s, w.x, w.y, Math.min(w.w, best), w.h, w.bold);
  }
  if (F.tiles) {
    if (rack[0]) {
      const [n, , pitch] = rack;
      [...after].forEach((s, i) =>
        put(s, F.row[0] + (i - (n - 1) * 0.5) * pitch, F.row[1], pitch * 0.56, 0.265, 0.24),
      );
    } else if (app) {
      x.fillStyle = '#fff';
      draw(x, app, X(F.row[0]), Y(-0.07), S * 1.55);
    } else {
      x.beginPath();
      x.arc(X(F.row[0]), Y(0.1), S * 0.46, 0, Math.PI * 2);
      x.lineWidth = S * 0.087;
      x.stroke();
    }
  }
  const a = x.getImageData(0, 0, W, H).data,
    n = W * H,
    inn = new Float32Array(n),
    out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = a[i * 4 + 3] / 255;
    inn[i] = v >= 1 ? 1e9 : v <= 0 ? 0 : v > 0.5 ? (v - 0.5) ** 2 : 0;
    out[i] = v <= 0 ? 1e9 : v >= 1 ? 0 : v < 0.5 ? (0.5 - v) ** 2 : 0;
  }
  edt(inn, W, H);
  edt(out, W, H);
  for (let i = 0; i < n; i++) out[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) / S;
  c.width = c.height = 1;
  return { d: out, W, H, rect: [bx - hx, by + hy, 2 * hx, 2 * hy] };
}
function edt(g, W, H) {
  const N = Math.max(W, H),
    f = new Float64Array(N),
    v = new Int32Array(N),
    z = new Float64Array(N + 1);
  const run = (o, st, n) => {
    for (let i = 0; i < n; i++) f[i] = g[o + i * st];
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] + q * q - f[r] - r * r) / (2 * (q - r));
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const r = q - v[k];
      g[o + q * st] = r * r + f[v[k]];
    }
  };
  for (let i = 0; i < W; i++) run(i, W, H);
  for (let j = 0; j < H; j++) run(j * W, 1, W);
}
