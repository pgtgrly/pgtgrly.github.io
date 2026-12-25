// Lie on your back on a hill and look up. Every star is a real one, where it really is.
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { rad, mod, unit, days, gmst, bodies, STARS, FIGS, NAMES, CONS, milkyWay, glyph } from './sky.js';
import { earth, RIPPLE } from './earth.js';
import { FIGURES } from './figures.js';
import { lay, fill, joints } from './letters.js';
import { game, before, after } from './words.js';
import { DUST_V, DUST_F, letters, picture, PICTURES, SPARK } from './dust.js';

const root = document.documentElement,
  canvas = document.querySelector('.sky'),
  band = canvas.dataset.sky === 'band',
  query = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || query.has('still'),
  pinned = query.has('u'),
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
let pin = pinned ? +query.get('u') : null;
const stops = $$('[data-at]'),
  say = $('[data-say]'),
  yearly = $('[data-year]'),
  dial = $('[data-hour]'),
  phone = Math.min(innerWidth, innerHeight) < 560;

/* ---------- small matrices, rows first ---------- */
const mul = (A, B) => {
    const o = [];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) o.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]);
    return o;
  },
  app = (M, v) => [0, 3, 6].map((i) => M[i] * v[0] + M[i + 1] * v[1] + M[i + 2] * v[2]),
  flip = (M) => [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]],
  unitv = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  sn = (d) => Math.sin(d * rad),
  cs = (d) => Math.cos(d * rad);
const local = (lst, lat) => {
  const c = cs(lst),
    s = sn(lst),
    a = cs(lat),
    b = sn(lat);
  return [-s, c, 0, -b * c, -b * s, a, a * c, a * s, b];
}; // equator -> east, north, up
const looking = (az, alt) => [
  cs(az),
  -sn(az),
  0,
  -sn(alt) * sn(az),
  -sn(alt) * cs(az),
  cs(alt),
  cs(alt) * sn(az),
  cs(alt) * cs(az),
  sn(alt),
]; // east, north, up -> right, up, forward
const EPS = 23.4392911,
  precess = (years) => {
    const p = (years * 50.29) / 3600,
      X = [1, 0, 0, 0, cs(EPS), sn(EPS), 0, -sn(EPS), cs(EPS)],
      Z = [cs(p), -sn(p), 0, sn(p), cs(p), 0, 0, 0, 1];
    return mul(flip(X), mul(Z, X));
  }; // the slow wobble, 50.29 seconds of arc a year
const about = (ax, deg) => {
  const c = cs(deg),
    s = sn(deg),
    t = 1 - c,
    [x, y, z] = ax;
  return [
    t * x * x + c,
    t * x * y - s * z,
    t * x * z + s * y,
    t * x * y + s * z,
    t * y * y + c,
    t * y * z - s * x,
    t * x * z - s * y,
    t * y * z + s * x,
    t * z * z + c,
  ];
};

/* ---------- the times and places the page visits ---------- */
const ist = (ms) => new Date(ms + 330 * 6e4),
  today = () => {
    const t = ist(Date.now());
    return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
  };
const when = (s) => {
  if (s[0] === '@') return [s.slice(1) * 1000, 330];
  const m = s
      .replace('now', today())
      .match(/(\d+)-(\d+)-(\d+) (\d+):(\d+) ([+-])(\d+):(\d+)/)
      .slice(1),
    z = (m[5] === '-' ? -1 : 1) * (+m[6] * 60 + +m[7]);
  return [Date.UTC(m[0], m[1] - 1, m[2], +m[3], +m[4]) - z * 6e4, z];
};
const dawn = () => {
  let [ms, z] = when('now 27:00 +05:30');
  for (; ; ms += 12e4) {
    const d = days(ms),
      b = bodies(d)[0];
    if (sn(b.de) * sn(12.97) + cs(b.de) * cs(12.97) * cs(gmst(d) + 77.59 - b.ra) > -0.235) return [ms, z];
  }
}; // the moment the east begins to pale
function scene(at, lat, lon, ex = {}) {
  const [ms, zone] = at === 'dawn' ? dawn() : when(at),
    d = days(ms),
    lst = mod(gmst(d) + lon, 360),
    L = local(lst, lat),
    all = bodies(d, lst, lat).map((b) => ({ ...b, v: app(L, unit(b.ra, b.de)) }));
  return { ms, zone, lat, lon, lst, all, sun: all[0].v, moon: all[1], year: 0, ...ex };
}
const S = stops.map((e) => {
  const d = e.dataset;
  return scene(d.at, +d.lat, +d.lon, {
    az: +d.az,
    alt: +d.alt,
    fov: +(d.fov || 84),
    shape: d.shape,
    land: d.land || 'hill',
    place: d.place,
    year: +(d.years || 0),
    lines: +(d.lines || 0),
    trail: +(d.trail || 0),
    find: 'find' in d,
    high: 'high' in d,
    roll: 0,
    dawn: d.at === 'dawn',
    beam: 'beam' in d,
    look: d.look ? +d.look : null,
    tall: [+(d.paz || d.az), +(d.palt || d.alt), +(d.pfov || d.fov || 84)],
    home: [+d.az, +d.alt, +(d.fov || 84)],
  });
});

/* ---------- drawing ---------- */
const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 uRes;uniform float uT,uK,uNight,uDim;uniform mat3 uCam,uP;uniform float uLst,uLat;
const float PI=3.14159265;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}
vec3 east(vec3 e,float L){float c=cos(L),s=sin(L),a=cos(uLat),b=sin(uLat);float x=c*e.x+s*e.y,y=-s*e.x+c*e.y;return vec3(y,a*e.z-b*x,a*x+b*e.z);}
vec2 plane(vec3 c){return c.xy*2./max(1.+c.z,.05);}
vec3 dirAt(vec2 p){float r=dot(p,p);return vec3(p*4.,4.-r)/(4.+r);}
float thin(float up){return exp(-.17*(1./(max(up,0.)+.025*exp(-11.*max(up,0.)))-1.));}
`;
const QUAD = HEAD + 'in vec2 p;out vec2 uv;void main(){uv=p;gl_Position=vec4(p,0.,1.);}';
// the Milky Way, once, into a map: real brightness on a one degree grid, with finer grain and dust made up between
const MILK =
  HEAD +
  `in vec2 uv;out vec4 o;uniform sampler2D uG;
vec2 g(vec2 q){return texture(uG,vec2(q.x/360.+.5/360.,(q.y+45.)/90.)).rg*5.;}float rid(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){float n=1.-abs(vn(p)*2.-1.);s+=a*n*n;p=p*2.07+vec2(5.3,1.7);a*=.52;}return s;}
vec3 milk(vec2 q){vec2 w=vec2(fb(q*.45)-.5,fb(q*.45+40.)-.5),w2=vec2(fb(q*1.7+9.)-.5,fb(q*1.7+70.)-.5);vec2 s=q+w*5.+w2*1.8;float hi=0.,lo=g(q+w*6.).g;for(int i=0;i<9;i++){vec2 k=vec2(float(i%3)-1.,float(i/3)-1.);hi+=g(s+k*.9).r;}hi/=9.;
float far=mod(q.x+180.,360.)-180.,core=exp(-far*far/2400.),b=q.y;float f2=fb(q*2.6+w2*2.),f4=fb(q*7.),lane=rid(vec2(q.x*.10,q.y*.34)+w*1.1+3.),fine=rid(vec2(q.x*.42,q.y*.8)+w*1.4);
float cloud=fb(vec2(q.x*.17,q.y*.40)+w*1.5+11.),wisp=fb(q*vec2(.8,1.25)+w2*2.2),thread=rid(q*vec2(.9,1.5)+w2*2.6);float dust=smoothstep(.45,.68,cloud+.28*(wisp-.5))*exp(-b*b/40.)*(.74+.24*core)+smoothstep(.58,.98,fine)*exp(-b*b/55.)*.42*(.4+wisp)+smoothstep(.60,.93,lane)*exp(-b*b/26.)*.46*(.3+wisp)+smoothstep(.62,1.,thread)*exp(-b*b/30.)*.30;dust=clamp(dust,0.,.965);
float v=(.105*pow(lo,1.15)+.075*pow(max(hi-.55,0.),1.35))*(.22+.98*f2+.44*f4)*(.62+.5*core+.35*smoothstep(1.2,2.6,lo));float bare=v;v*=1.-dust;v=.62*pow(max(v,0.),.86);
vec3 c=mix(mix(vec3(.30,.46,1.),vec3(.78,.84,1.),smoothstep(.02,.30,v)),mix(vec3(1.,.50,.22),vec3(1.,.86,.62),smoothstep(.04,.40,v)),clamp(core*1.15+.12*smoothstep(1.2,2.6,lo),0.,1.))*v;
c+=vec3(.62,.24,.10)*bare*smoothstep(.10,.55,dust)*(1.-smoothstep(.55,.95,dust))*(.18+.5*core);c+=vec3(.30,.10,.42)*bare*(1.-core)*smoothstep(.45,.75,fb(q*.5+31.))*.40;
vec4 neb[20]=vec4[20](vec4(6.,-1.2,1.1,1.),vec4(287.6,-.6,1.6,1.2),vec4(209.,-19.4,1.,1.5),vec4(85.,-1.,1.7,1.),vec4(206.3,-2.,1.1,1.),vec4(160.,-12.,1.3,.8),vec4(17.,.8,.8,1.),vec4(133.9,1.,1.,1.),vec4(137.6,1.,.9,.9),vec4(78.5,1.8,2.4,.7),vec4(15.1,-.7,.6,1.),vec4(351.2,.6,.8,.8),vec4(294.8,-1.7,1.,.8),vec4(258.,-3.,6.5,.26),vec4(195.,-12.,3.2,.34),vec4(99.3,3.7,1.4,.7),vec4(203.,2.2,1.2,.6),vec4(224.,-2.2,1.2,.7),vec4(207.,-17.,2.2,.4),vec4(212.,-24.,4.5,.18));for(int i=0;i<20;i++){vec2 k=q-neb[i].xy;k.x=mod(k.x+180.,360.)-180.;k+=w2*neb[i].z*1.5;c+=mix(vec3(1.,.13,.24),vec3(1.,.42,.62),exp(-dot(k,k)*2.))*.26*neb[i].w*exp(-dot(k,k)/(neb[i].z*neb[i].z*.8))*(.10+2.1*f4*f4+.5*max(thread-.4,0.));}
{vec2 k=q-vec2(353.,17.);k.x=mod(k.x+180.,360.)-180.;k+=w2*2.;float e=exp(-dot(k,k)/9.);c+=(vec3(.24,.36,.95)*e+vec3(1.,.55,.18)*exp(-dot(k-vec2(1.4,-2.),k-vec2(1.4,-2.))/3.))*.16*(.3+f4);k=q-vec2(166.6,-23.5);k+=w2*.6;c+=vec3(.30,.48,1.)*.30*exp(-dot(k,k)/1.1)*(.4+f4);}
return c;}
// the noise has a join in it, so the two ends are laid over each other where the Milky Way is faintest
void main(){vec2 q=vec2((uv.x*.5+.5)*360.,uv.y*45.),n=vec2(q.x>187.?q.x-360.:q.x,q.y);vec3 c=milk(n);if(n.x>173.)c=mix(c,milk(n-vec2(360.,0.)),smoothstep(173.,187.,n.x));float v=max(c.r,max(c.g,c.b));vec2 px=floor(gl_FragCoord.xy);float r=h1(px),d=clamp(v*1.9,0.,.7)*.34+.006;c+=step(1.-d,r)*(.05+.8*pow(h1(px+7.),7.))*mix(vec3(.62,.78,1.),vec3(1.,.76,.52),h1(px+3.));
o=vec4(sqrt(clamp(c,0.,1.)),1.);}`;
const SKY =
  HEAD +
  RIPPLE +
  `in vec2 uv;out vec4 o;uniform sampler2D uMW;uniform vec3 uSun,uMoon,uMoonL,uPole,uCity;uniform mat3 uToEq,uToPlace;uniform float uLit,uFlash,uMoonOn,uVeil,uWater,uRough;uniform vec4 uCalm;uniform vec3 uNova;
const mat3 GAL=mat3(-.0548755604,.4941094279,-.8676661490,-.8734370902,-.4448296300,-.1980763734,-.4838350155,.7469822445,.4559837762);
void main(){vec3 c=dirAt(uv*uRes/uRes.y*uK),d=c*uCam;float wet=0.;if(d.z<0.){vec3 a=d*uToPlace;vec3 P=a*(uWater/min(a.z,-.0004));float D=length(P);vec2 s=ripple(P.xy,D,uRough);a=normalize(vec3(a.x+s.x*.8,a.y+s.y*.3,-a.z+s.y*2.2));a.z=abs(a.z);d=uToPlace*a;wet=1.;}
float up=d.z,X=thin(up),z=max(up,0.);vec3 e=uToEq*d,g=GAL*e;float l=atan(g.y,g.x)/(2.*PI),b=asin(clamp(g.z,-1.,1.))/PI*180.;
vec2 mq=vec2(fract(l),clamp(b/90.+.5,.002,.998));vec3 mw=textureGrad(uMW,mq,vec2(.0006,0.),vec2(0.,.0024)).rgb;mw=mw*mw*smoothstep(45.,34.,abs(b));
vec3 lm=vec3(.0548,.3409,-.9385);float cl=acos(clamp(dot(e,lm),-1.,1.)),sm=acos(clamp(dot(e,vec3(.2879,.0675,-.9553)),-1.,1.));mw+=vec3(.66,.78,1.)*(.13*exp(-cl*cl/.0040)+.09*exp(-sm*sm/.0011))*(.5+1.*vn(e.xy*60.))+vec3(1.,.3,.45)*.10*exp(-pow(cl/.028-.9,2.)*9.)*smoothstep(.6,.8,vn(e.xy*42.));{float an=acos(clamp(dot(e,vec3(.7402,.1373,.6582)),-1.,1.));vec3 q=e-vec3(.7402,.1373,.6582);float t=q.z*.85+q.x*.5;mw+=vec3(.95,.88,.82)*.16*exp(-an*an/.0003-t*t*1800.);}
float sa=uSun.z,day0=smoothstep(-.09,.16,sa),day=day0*(1.-uVeil),night=mix(1.-smoothstep(-.31,-.10,sa),1.,uVeil),mu=dot(d,uSun),md=dot(d,uMoon),moonUp=uLit*smoothstep(-.06,.22,uMoon.z)*uMoonOn;
vec2 cb=abs(uv-uCalm.xy)-uCalm.zw;float calm=1.-smoothstep(0.,.42,length(max(cb,0.)));
float dark=night*(1.-.22*moonUp)*(1.-.86*calm),low=1.-z;
vec3 col=mix(vec3(.0052,.0076,.0165),vec3(.0011,.0020,.0066),smoothstep(0.,.75,z))*(.35+.65*night);
// airglow: thin air shining by itself, green about a hand above the horizon, red over it, combed into waves
vec2 ag=d.xy/(z+.16);float comb=fb(ag*vec2(.55,.9)+uT*.006),fine=fb(vec2(dot(ag,vec2(.8,.6))*5.5,dot(ag,vec2(-.6,.8))*.8)+comb*2.+uT*.01),wave=.30+1.05*smoothstep(.25,.85,comb)*(.55+.9*fine);
col+=(vec3(.0040,.0215,.0118)*exp(-pow((up-.17)/.115,2.))+vec3(.0170,.0052,.0058)*exp(-pow((up-.44)/.17,2.))*.62+vec3(.0150,.0105,.0050)*exp(-z*11.))*wave*night*(1.-.55*calm);
col+=mw*2.9/(1.+1.25*mw)*pow(X,.8)*dark;
float eb=asin(clamp(dot(d,uPole),-1.,1.)),el=acos(clamp(mu,-1.,1.));col+=vec3(.95,.86,.72)*.017*exp(-abs(eb)/(.10+.12*el))*pow(1./(el+.42),1.7)*X*dark;
vec2 az=normalize(d.xy+1e-5);float cw=.5+.5*dot(az,uCity.xy);col+=vec3(1.,.44,.15)*uCity.z*pow(cw,5.)*(exp(-z*13.)+.16*exp(-z*3.6))*night;
col+=uVeil*day0*(vec3(.95,.40,.12)*exp(-z*9.)*.10+vec3(.006,.014,.046)*(.3+low));
// moonlight in the air, and the Moon: a globe, lit from where the Sun really is
col+=vec3(.0012,.0034,.0098)*moonUp*(.35+.9*low)*night;float ma=acos(clamp(md,-1.,1.));col+=vec3(.66,.74,.92)*moonUp*(.085*exp(-ma*13.)+.010*exp(-ma*3.6)+.30*exp(-ma*46.))*(.4+.6*night);
const float R=.0215;if(ma<R*1.1&&uMoonOn>.01){vec3 rt=normalize(cross(uMoon,vec3(0,0,1))),u2=cross(rt,uMoon);vec2 m=vec2(dot(d,rt),dot(d,u2))/sin(R);float r2=dot(m,m);vec3 q=vec3(m,sqrt(max(0.,1.-r2)));vec3 n=normalize(q.x*rt+q.y*u2-q.z*uMoon);
vec2 k=m*(1.+.35*r2);float mare=smoothstep(.44,.60,fb(k*1.55+vec2(3.1,8.))*.8+.30*exp(-dot(k-vec2(-.42,.30),k-vec2(-.42,.30))*3.5)+.22*exp(-dot(k-vec2(.34,.28),k-vec2(.34,.28))*7.)-.22*smoothstep(-.2,-.8,k.y)),rough=fb(k*7.+3.);vec2 pit=vec2(0.);for(int i=0;i<3;i++){float f=5.+float(i)*6.;vec2 a=k*f+float(i)*7.3,ic=floor(a),fc=fract(a)-.5;vec2 jt=vec2(h1(ic),h1(ic+9.))*.5-.25;float r=length(fc-jt),s=.10+.22*h1(ic+4.);pit+=(fc-jt)/max(r,.02)*(smoothstep(s,s*.72,r)*smoothstep(s*.3,s*.8,r)-.5*smoothstep(s*1.5,s,r)*step(s,r))*step(.35,h1(ic+2.))*(.55-.13*float(i));}
vec3 nb=normalize(n+(rt*pit.x+u2*pit.y)*(1.-.6*mare)*.8);float s0=dot(n,uMoonL),li=smoothstep(-.03,.10,s0)*clamp(dot(nb,uMoonL)*.75+.34,0.,1.);float ray=exp(-dot(k-vec2(-.08,-.70),k-vec2(-.08,-.70))*26.)*.5;vec3 mc=mix(vec3(1.02,.98,.90),vec3(.42,.44,.47),mare*.82)*(.70+.45*rough+ray)*(li*1.15)+vec3(.012,.017,.028)*(.6+.6*rough)*(1.-li);col=mix(col,mc*(1.-.35*day)+col*day*.7,smoothstep(1.02,.95,sqrt(r2))*uMoonOn);}
// sun, dawn and dusk
float tw=exp(-pow((sa+.045)/.135,2.))*(1.-uVeil),al=.5+.5*dot(az,normalize(uSun.xy+1e-5));vec3 dusk=vec3(1.,.34,.075)*exp(-z*13.)*pow(al,2.2)*1.15+vec3(.98,.48,.30)*exp(-z*5.)*pow(al,2.)*.42+vec3(.42,.24,.42)*exp(-z*3.)*.16+vec3(.035,.085,.21)*(1.1-.6*z);col+=dusk*tw*.95;
vec3 blue=mix(vec3(.080,.170,.330),vec3(.008,.036,.130),pow(z,.5))*(1.-.35*calm);blue+=vec3(1.,.88,.68)*(.09*pow(max(mu,0.),14.)+.42*pow(max(mu,0.),130.))*(1.-.8*calm);col=mix(col,blue,day);col+=vec3(1.,.93,.8)*day*(4.*smoothstep(.99985,.99997,mu)+1.1*pow(max(mu,0.),2600.));
col+=uFlash*(vec3(.34,.25,.17)*exp(-5.5*acos(clamp(dot(c,uNova),-1.,1.)))+vec3(.012,.012,.016));
col*=uDim*mix(1.,.86,wet);col=1.-exp(-col*2.3);col=pow(col,vec3(1./2.2));col=mix(col,col*col*(3.-2.*col),.35);vec2 q=uv;col*=1.-.16*dot(q,q)*(1.-day*.5);col/=1.+calm*mix(3.4,1.8,day)*max(0.,dot(col,vec3(.33))-.2);col+=(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)*.016;o=vec4(col,1.);}`;
const STAR_V =
  HEAD +
  `in vec2 q;in vec3 d;in vec4 m;in vec3 t1,t2;in vec2 w;uniform float uTrail,uMix,uTwo,uPx,uBlast,uHere,uDense,uMirror;uniform vec4 uCalm,uBeam;uniform mat3 uHand;uniform vec3 uNova;out vec4 col;out vec3 k;out vec2 kg;
vec3 tint(float b){return b<.3?mix(vec3(.36,.56,1.),vec3(.82,.90,1.),clamp((b+.25)/.55,0.,1.)):b<.95?mix(vec3(.94,.95,1.),vec3(1.,.77,.42),(b-.3)/.65):mix(vec3(1.,.77,.42),vec3(1.,.40,.13),clamp((b-.95)/.7,0.,1.));}
vec3 place(float s,float g){vec3 e=east(uP*d,uLst-s*uTrail*(1.-g));if(uMirror>.5)e.z=-e.z;vec3 a=uCam*e;if(g>0.){vec3 b=uCam*(uHand*mix(t1,t2,smoothstep(0.,1.,clamp(uTwo*1.6-fract(w.y)*.6,0.,1.))));vec3 side=cross(a,b);a=normalize(mix(a,b,g)+side*sin(g*PI)*(.35+m.w*.5));}
if(uBlast>0.){vec3 v=a-uNova*dot(a,uNova);float r=acos(clamp(dot(a,uNova),-1.,1.)),f=uBlast*2.2;a=normalize(a+normalize(v+1e-4)*.42*exp(-pow((r-f)*4.,2.))*exp(-uBlast*1.0));}return a;}
void main(){float g=uMirror>.5?0.:w.x*smoothstep(0.,1.,clamp(uMix*1.7-m.w*.7,0.,1.));vec3 c=place(q.x,g),c2=place(q.x>.5?q.x-.06:q.x+.06,g);vec2 a=plane(c),b=plane(c2),t=(b-a)*(q.x>.5?-1.:1.);vec2 n=length(t)>1e-6?normalize(t):vec2(1,0);
float mag=mix(m.x,w.y>1.5?(uDense-1.9)*.9-.1+m.w*.9:uDense+2.6*sqrt(m.w)-1.7*step(.985,m.w),g*uHere);vec3 h=c*uCam;float hz=uMirror>.5?-h.z:h.z;float X=mix(thin(hz),1.,g);float low=1.-smoothstep(.05,.6,hz);float br=pow(10.,-.25*(mag-2.75))*mix(X,1.,.1);float big=max(0.,2.6-mag);if(uBeam.w>0.)br*=1.+uBeam.w*smoothstep(.13,.03,acos(clamp(dot(c,uBeam.xyz),-1.,1.)));
float tw=1.+(.12+.5*low)*(sin(uT*(5.+m.w*7.)+m.w*90.)*.5+sin(uT*(11.+m.w*5.)+m.w*40.)*.35)*(1.-g*.3)*step(uTrail,.001);
float glow=step(.5,g)*uHere;float R=uPx*max(3.4+11.*pow(big,.9)*(1.-.62*g),glow*9.);vec2 e=q.x<.01?-n:q.x>.99?n:vec2(0.);vec2 px=a/uK*uRes.y*.5+(e+vec2(-n.y,n.x)*q.y)*R;vec2 A=plane(place(0.,g)),B=plane(place(1.,g));float L=length(B-A)/uK*uRes.y*.5;
k=vec3(q.x<.01?-1.:q.x>.99?1.:0.,q.y,big);kg=vec2(glow,R/uPx);float dimm=uTrail>0.?1.7/(1.+L/(min(R,uPx*9.)*.9)):1.;col=vec4(mix(vec3(1.),tint(m.y),.95-.4*g)*min(br,3.4)*tw*max(dimm,uTrail>0.?.16:0.)*mix(uNight,1.,g),1.);vec2 cb=abs(px/uRes*2.-uCalm.xy)-uCalm.zw;col.rgb*=mix(mix(.10,1.,smoothstep(0.,.34,length(max(cb,0.)))),1.,g);if(uMirror>.5)col.rgb*=.62;if(g<.01)col.rgb*=smoothstep(-.004,.012,hz);if(c.z<-.75||hz<-.004&&g<.01||(uNight<.004&&g<.01))px=vec2(-9e4);gl_Position=vec4(px/uRes*2.,0.,1.);}`;
const STAR_F =
  HEAD +
  `in vec4 col;in vec3 k;in vec2 kg;out vec4 o;void main(){float r=length(k.xy);float R=kg.y,p=r*R,w=1.+.42*k.z;float core=exp(-p*p*.62/w),edge=smoothstep(1.,.45,r);float halo=(.13*exp(-p*.50/w)+.026*k.z*exp(-p*.20)+.006*k.z*k.z*exp(-p*.085))*smoothstep(1.,0.,r);vec2 cr=abs(k.xy)*R;halo+=.012*k.z*k.z*(exp(-cr.x*1.9-cr.y*.20)+exp(-cr.y*1.9-cr.x*.20))*edge;float t=dot(col.rgb,vec3(.33));vec3 c=mix(col.rgb,vec3(t)*1.1,.45*core)*core*1.15+mix(col.rgb,col.rgb*col.rgb/max(t,.05),.55)*halo;c+=vec3(.8)*core*core*max(0.,t-.8);c+=kg.x*vec3(.50,.62,1.)*.016*exp(-p*p*.05)*edge;o=vec4(c,0.);}`;
const LINE_V =
  HEAD +
  `in vec2 q;in vec3 a,b;in vec4 f;in vec3 g;uniform sampler2D uG;uniform float uPx,uUnit;uniform vec4 uQuiet;uniform bool uOwn;uniform mat3 uHand;out vec2 k;out vec4 c;
vec3 pl(vec3 d){return uOwn?uCam*(uHand*d):uCam*east(uP*d,uLst);}
void main(){vec4 s=texelFetch(uG,ivec2(int(g.x),0),0);vec3 A=pl(a),B=pl(b);vec2 p=(plane(A)+f.xy*uUnit)/uK*uRes.y*.5,r=(plane(B)+f.zw*uUnit)/uK*uRes.y*.5;vec2 n=normalize(r-p+1e-5);float w=uPx*g.z*.5+1.;vec2 x=mix(p,r,q.x)+(n*(q.x*2.-1.)*.5*uPx*g.z+vec2(-n.y,n.x)*q.y)*w;k=vec2(q.y*w,uPx*g.z*.5);float vis=smoothstep(g.y,g.y+.12,s.g*1.12);vec3 h=A*uCam;vec2 qz=p/uRes*2.;vec2 cb=abs(qz-uQuiet.xy)-uQuiet.zw;float quiet=uOwn?1.:mix(.06,1.,smoothstep(0.,.12,length(max(cb,0.))));c=vec4(s.r*vis*quiet*smoothstep(-.05,.06,h.z+(uOwn?.2:0.)),s.b,0.,0.);if(A.z<-.6||B.z<-.6||c.x<.003)x=vec2(-9e4);gl_Position=vec4(x/uRes*2.,0.,1.);}`;
const LINE_F =
  HEAD +
  'in vec2 k;in vec4 c;out vec4 o;void main(){float a=smoothstep(.75,-.35,abs(k.x)-k.y);vec3 t=mix(vec3(.95,.79,.50),vec3(.55,.84,1.),c.y);o=vec4(t*a*c.x,0.);}';
// a drawn figure, laid on its own patch of sky. The lines come out of its stars and run to meet each other
const PLATE =
  HEAD +
  `in vec2 uv;out vec4 o;uniform sampler2D uInk,uWash;uniform mat3 uOnto;uniform vec4 uBox;uniform float uTurn,uAlpha,uGrow;uniform vec3 uTint;
void main(){vec3 d=dirAt(uv*uRes/uRes.y*uK),v=uOnto*d;if(v.z<.5)discard;vec2 p=v.xy*2./(1.+v.z)*57.29578*uTurn,q=(p-uBox.xy)/(uBox.zw-uBox.xy);q.y=1.-q.y;vec4 w=texture(uWash,q);float ink=texture(uInk,q).r;if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))discard;
float g=uGrow*1.3-w.g,on=smoothstep(0.,.16,g),front=exp(-g*g/.0022)*step(uGrow,.98),low=smoothstep(-.02,.06,(d*uCam).z);float sp=step(.93,h1(floor(gl_FragCoord.xy*.7)))*front*w.b;float veil=w.b*on*(.12+.88*w.r);
vec3 c=uTint*veil*.150+mix(vec3(1.,.93,.80),uTint,.16)*(ink*(on+front*.8)*.96+sp*.8);float k=uAlpha*low;o=vec4(c*k,1.-k*(veil*.10+w.b*on*.16+ink*on*.62));}`;
const BEAM =
  HEAD +
  `in vec2 uv;out vec4 o;uniform vec3 uFrom,uTo;uniform float uOn;void main(){vec2 p=uv*uRes/uRes.y*uK,a=plane(uFrom),b=plane(uTo),d=b-a;float L=length(d);d/=L;vec2 q=p-a;float s=dot(q,d),t=abs(dot(q,vec2(-d.y,d.x)));if(s<-.02){discard;}float x=max(s,0.)/L,w=.0035+.050*x*L,dust=.70+.6*vn(vec2(s*9.-uT*.10,dot(q,vec2(-d.y,d.x))*14.));float i=exp(-t*t/(w*w)*1.4)*(.030/(.10+x)+.012)*dust*smoothstep(1.35,.35,x)+exp(-t*t/(w*w)*7.)*.05/(.10+x*1.4)*smoothstep(1.2,.2,x);float r=length(q);i+=.00030/(r*r+.00022)+.012*exp(-r*22.);float e=length(p-b);i+=.018*exp(-e*e*90.);o=vec4(vec3(.62,.80,1.)*i*uOn,0.);}`;
const FLARE =
  HEAD +
  `in vec2 uv;out vec4 o;uniform vec3 uNova;uniform float uHot,uRing;void main(){vec2 p=(uv*uRes/uRes.y*uK-plane(uNova));float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(1.,.93,.82)*uHot*(.00042/(r*r+.00006)+.010/(r+.02)*exp(-r*3.4));float ray=0.;for(int i=0;i<3;i++){float t=float(i)*PI/3.+.3;vec2 q=vec2(cos(t)*p.x+sin(t)*p.y,-sin(t)*p.x+cos(t)*p.y);ray+=exp(-abs(q.y)*260.)*exp(-abs(q.x)*9.);}c+=vec3(1.,.72,.42)*ray*uHot*.55;if(uRing>0.){float R=uRing*1.7,w=.018+uRing*.05;float n=fb(vec2(a*3.,r*7.-uRing*4.));c+=mix(vec3(1.,.45,.18),vec3(.35,.75,1.),smoothstep(-w,w,r-R))*exp(-pow((r-R)/w,2.))*(.35+1.2*n)*exp(-uRing*2.3)*1.5;c+=vec3(1.,.42,.2)*smoothstep(R,R*.3,r)*.12*n*exp(-uRing*3.);}o=vec4(c,0.);}`;
const METEOR_V =
    HEAD +
    `in vec2 q;uniform vec3 uA2,uB2;uniform float uPx,uW;out vec2 k;void main(){vec2 a=plane(uCam*uA2)/uK*uRes.y*.5,b=plane(uCam*uB2)/uK*uRes.y*.5,n=normalize(b-a+1e-4);vec2 x=mix(a,b,q.x)+vec2(-n.y,n.x)*q.y*uPx*uW*mix(.4,1.,q.x)+n*(q.x-.5)*uPx*uW*2.;k=q;gl_Position=vec4(x/uRes*2.,0.,1.);}`,
  METEOR_F =
    HEAD +
    'in vec2 k;out vec4 o;uniform vec4 uHue;void main(){float s=pow(k.x,2.6),w=exp(-k.y*k.y*7.);o=vec4(mix(vec3(.35,.9,.62),uHue.rgb,smoothstep(.45,.95,k.x))*s*w*uHue.a,0.);}';

// the map again, blurred by three degrees, for the glow that has no edge
const soften = (M) => {
  const W = 360,
    H = 90,
    k = Array.from({ length: 19 }, (_, i) => Math.exp(-((i - 9) ** 2) / 22)),
    sum = k.reduce((a, b) => a + b),
    A = new Float32Array(W * H),
    out = new Uint8Array(W * H * 2);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (let i = -9; i < 10; i++) v += k[i + 9] * M[y * W + mod(x + i, W)];
      A[y * W + x] = v / sum;
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0;
      for (let i = -9; i < 10; i++) v += k[i + 9] * A[clamp(y + i, 0, H - 1) * W + x];
      out[(y * W + x) * 2] = M[y * W + x];
      out[(y * W + x) * 2 + 1] = v / sum;
    }
  return out;
};
const GOLD = 0,
  BLUE = 1,
  NG = 256,
  GR = { pole: 204, mine: 205, sun: 207 };
function begin() {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: pinned,
  });
  if (!gl) throw 'no 3D here';
  const sh = (t, s) => {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      return x;
    },
    made = [],
    make = (v, f, names) => {
      const p = gl.createProgram(),
        a = sh(gl.VERTEX_SHADER, v),
        b = sh(gl.FRAGMENT_SHADER, f);
      gl.attachShader(p, a);
      gl.attachShader(p, b);
      names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      const o = { p, a, b, u: null };
      made.push(o);
      return o;
    };
  const milk = make(QUAD, MILK, ['p']),
    sky = make(QUAD, SKY, ['p']),
    star = make(STAR_V, STAR_F, ['q', 'd', 'm', 't1', 't2', 'w']),
    line = make(LINE_V, LINE_F, ['q', 'a', 'b', 'f', 'g']),
    print1 = make(QUAD, PLATE, ['p']),
    dust = make(HEAD + DUST_V, HEAD + DUST_F, ['q']),
    ray = make(QUAD, BEAM, ['p']),
    flare = make(QUAD, FLARE, ['p']),
    dash = make(METEOR_V, METEOR_F, ['q']);
  const look = (o) => {
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
      throw gl.getShaderInfoLog(o.a) || gl.getShaderInfoLog(o.b) || gl.getProgramInfoLog(o.p);
    o.u = {};
    for (let i = 0; i < gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(o.p, i),
        l = gl.getUniformLocation(o.p, name);
      o.u[name.replace('[0]', '')] = [l, type];
    }
  };
  const use = (o, vals) => {
    gl.useProgram(o.p);
    for (const k in vals) {
      const e = o.u[k];
      if (!e) continue;
      const v = vals[k];
      switch (e[1]) {
        case gl.FLOAT:
          v.length ? gl.uniform1fv(e[0], v) : gl.uniform1f(e[0], v);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(e[0], v);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(e[0], v);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(e[0], v);
          break;
        case gl.FLOAT_MAT3:
          gl.uniformMatrix3fv(e[0], true, v);
          break;
        case gl.FLOAT_MAT4:
          gl.uniformMatrix4fv(e[0], false, v);
          break;
        default:
          gl.uniform1i(e[0], v);
      }
    }
  };
  const buf = (data, how = gl.STATIC_DRAW) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, how);
      return b;
    },
    vao = (list) => {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      for (const [i, b, n, stride, off, each] of list) {
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4);
        if (each) gl.vertexAttribDivisor(i, 1);
      }
      gl.bindVertexArray(null);
      return v;
    };
  const tex = (unit, W, H, inner, fmt, type, data, near) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    data instanceof HTMLCanvasElement
      ? gl.texImage2D(gl.TEXTURE_2D, 0, inner, fmt, type, data)
      : gl.texImage2D(gl.TEXTURE_2D, 0, inner, W, H, 0, fmt, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, near ? gl.CLAMP_TO_EDGE : gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR);
    return t;
  };
  const quad = vao([[0, buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2, 2, 0]]);

  /* stars: each one a strip, so it can stretch into a trail */
  const N = STARS.length,
    SEG = 10,
    strip = [];
  for (let i = 0; i <= SEG + 2; i++) {
    const s = i === 0 ? 0 : i === SEG + 2 ? 1 : clamp((i - 1) / SEG, 0.0101, 0.9899);
    strip.push(s, -1, s, 1);
  }
  const R = rng(77),
    fixed = new Float32Array((N + 8) * 7),
    aim = new Float32Array((N + 8) * 8),
    U3 = STARS.map((s) => unit(s[0], s[1]));
  STARS.forEach(([, , m, bv], i) => fixed.set([...U3[i], m, bv, 0, R()], i * 7));
  const fixedB = buf(fixed, gl.DYNAMIC_DRAW),
    aimB = buf(aim, gl.DYNAMIC_DRAW),
    starV = vao([
      [0, buf(new Float32Array(strip)), 2, 2, 0],
      [1, fixedB, 3, 7, 0, 1],
      [2, fixedB, 4, 7, 3, 1],
      [3, aimB, 3, 8, 0, 1],
      [4, aimB, 3, 8, 3, 1],
      [5, aimB, 2, 8, 6, 1],
    ]);
  const first = STARS.findIndex((s) => s[2] > 3.55); // stars brighter than this never leave their places

  /* lines: figures, names, coordinates */
  const segs = [];
  const put = (out, a, b, f, g, o, w) => out.push(...a, ...b, ...f, g, o, w),
    word = (
      out,
      text,
      at,
      g,
      size,
      { dx = 0, dy = 0, gap = 5, mid = true, w = 1, o0 = 0.3, o1 = 0.9 } = {},
    ) => {
      const L = [];
      let x = 0;
      for (const c of text) {
        const k = glyph(c, 24);
        if (!k) {
          x += 6 + gap;
          continue;
        }
        for (const s of k[1]) L.push(s.map((p) => [p[0] + x, p[1]]));
        x += k[0] + gap;
      }
      x -= gap;
      const k = size / 14;
      L.forEach((s, i) => {
        for (let j = 1; j < s.length; j++)
          put(
            out,
            at,
            at,
            [
              dx + (s[j - 1][0] - (mid ? x / 2 : 0)) * k,
              dy - s[j - 1][1] * k,
              dx + (s[j][0] - (mid ? x / 2 : 0)) * k,
              dy - s[j][1] * k,
            ],
            g,
            mix(o0, o1, i / L.length),
            w,
          );
      });
    };
  const toDir = (x, y) => {
    const r = x * x + y * y;
    return [(4 * x) / (4 + r), (4 * y) / (4 + r), (4 - r) / (4 + r)];
  };
  const F = FIGS.map(([id, runs], g) => {
    const c = CONS.find((c) => c[0] === id),
      all = [...new Set(runs.flat())],
      mid = unitv(all.reduce((s, i) => s.map((v, k) => v + U3[i][k]), [0, 0, 0])),
      total = runs.reduce((n, r) => n + r.length - 1, 0);
    let n = 0;
    for (const r of runs)
      for (let i = 1; i < r.length; i++) {
        const a = U3[r[i - 1]],
          b = U3[r[i]],
          cut = (p, q) => {
            const l = Math.acos(clamp(dot(p, q), -1, 1)),
              t = Math.min(0.3, 0.011 / l);
            return unitv(p.map((v, k) => mix(v, q[k], t)));
          };
        put(segs, cut(a, b), cut(b, a), [0, 0, 0, 0], g, (n++ / total) * 0.8, 1.15);
      }
    const at = c ? unit(c[2], c[3]) : mid;
    const size = Math.max(...all.map((i) => Math.acos(clamp(dot(mid, U3[i]), -1, 1))));
    if (c && !FIGURES[id]) word(segs, c[1], at, g, 1.25, { gap: 9 });
    return {
      id,
      runs,
      mid,
      at,
      name: c?.[1],
      g,
      a: 0,
      p: 0,
      b: 0,
      all,
      fig: FIGURES[id],
      size: Math.max(...all.map((i) => Math.acos(clamp(dot(mid, U3[i]), -1, 1)))),
    };
  });
  // some stops face whichever drawn figure stands best at that hour, and keep it clear of the words
  // The ground takes the foot of the picture, so the view reaches from a little under the horizon to just over the figure.
  const span = (s, lo, hi) => {
    s.alt = (lo + hi) / 2;
    s.fov = hi - lo;
  };
  // how well a figure hangs in a view (equator -> right, up, forward): on its feet or with its head up is good, on its back is not
  const hang = (f, M) => {
    const c = app(M, f.mid),
      on = (v) => {
        const t = app(M, v),
          k = t[2] / (1 + c[2]),
          x = t[0] - c[0] * k,
          y = t[1] - c[1] * k;
        return (y / (Math.hypot(x, y) || 1)) * f.fig.turn;
      },
      up = on(f.up),
      side = on(f.rt);
    if (f.fig.free) return 0.75 + 0.25 * up;
    const [a, b] = f.fig.head;
    return Math.max(up, 0.92 * (side * a + up * b)) - Math.max(0, -0.15 - up) * 2;
  };
  const settle = () => {
    const w = canvas.clientWidth / (canvas.clientHeight || 1),
      tall = w < 0.8,
      used = [];
    if (band) return;
    const lowest = (f, L) => Math.min(...f.dirs.map((d) => app(L, d)[2])),
      centre = (s, v, gx) => {
        s.az = mod(Math.atan2(v[0], v[1]) / rad, 360);
        for (let i = 0; i < 14; i++) {
          const q = app(looking(s.az, s.alt), v),
            z = 2 / (1 + q[2]);
          s.az = mod(s.az + (((q[0] * z - gx) / rad) * 0.6) / Math.max(0.3, cs(s.alt)), 360);
        }
      };
    // a figure is shown whole: beside the words on a wide screen, above them on a tall one. The first view it fits in is the closest one
    const frame = (s, box) => {
      const D = s.fig.dirs.map((d) => app(local(s.lst, s.lat), d)),
        x0 = tall ? -0.95 : Math.min(0.05, box[0] + box[2] / 0.92 + 0.05),
        x1 = tall ? 0.95 : Math.min(0.965, Math.max(x0 + 0.5, (0.965 * 1.75) / w)),
        y1 = tall ? 0.87 : 0.88,
        y0 = tall ? Math.min(0.42, box[1] + box[3] / 0.8 + 0.13) : -0.6;
      let best = null;
      for (let fov = tall ? 72 : 62; fov <= (tall ? 125 : 116); fov += 3)
        for (const lo of tall ? [-25, -28] : [-15, -18]) {
          span(s, lo, lo + fov);
          const K = fovAt(fov);
          centre(s, s.best.v, ((x0 + x1) / 2) * K * w);
          let X0, X1, Y0, Y1;
          for (let i = 0; i < 6; i++) {
            const C = looking(s.az, s.alt);
            X0 = Y0 = 9;
            X1 = Y1 = -9;
            for (const d of D) {
              const c = app(C, d),
                z = 2 / Math.max(0.1, 1 + c[2]),
                x = (c[0] * z) / K / w,
                y = (c[1] * z) / K;
              X0 = Math.min(X0, x);
              X1 = Math.max(X1, x);
              Y0 = Math.min(Y0, y);
              Y1 = Math.max(Y1, y);
            }
            s.az = mod(
              s.az + ((((X0 + X1 - (x0 + x1)) / 2) * K * w) / rad / Math.max(0.3, cs(s.alt))) * 0.8,
              360,
            );
          }
          const over =
            Math.max(0, X1 - X0 - (x1 - x0)) + Math.max(0, Y1 - y1) + Math.max(0, y0 - Y0) * (tall ? 1 : 0.3);
          if (!best || over < best.over - 0.01) best = { over, az: s.az, alt: s.alt, fov: s.fov };
          if (over < 0.012) {
            fov = 999;
            break;
          }
        }
      Object.assign(s, { az: best.az, alt: best.alt, fov: best.fov });
      return best.over;
    };
    const pick = (s, si) => {
      const tries = [],
        list = [],
        e = stops[si].dataset,
        free = e.at.startsWith('now');
      const far = free ? +e.find || 96 : 0;
      for (let m = -far; m <= far; m += 16) {
        const q = free ? scene('@' + (when(e.at)[0] / 1000 + m * 60), s.lat, s.lon) : s,
          M = local(q.lst, q.lat);
        for (const f of F) {
          if (!f.fig) continue;
          const v = app(M, f.mid),
            alt = Math.asin(v[2]) / rad;
          if (alt < 24 || alt > 72 || lowest(f, M) < 0.06) continue;
          const az = Math.atan2(v[0], v[1]) / rad - 27,
            away = (a) => Math.abs(mod(az - a + 180, 360) - 180);
          if (e.figure && e.figure !== f.id) continue;
          let k =
            hang(f, mul(looking(az + (tall ? 27 : 0), 24), M)) * 2.6 -
            (tall ? Math.max(0, alt - 60, 52 - alt) / 12 : Math.max(0, alt - 46, 34 - alt) / 14) +
            Math.min(0, 0.75 - dot(v, q.moon.v)) * 4 * q.moon.lit;
          if (s.land === 'hill') for (const a of [160, 160, 336]) k -= smooth(82, 40, away(a)) * 1.6;
          list.push([k, { ...q, fig: f, v }]);
        }
      }
      // the likeliest few are tried in the picture itself: whole, large and well hung wins
      const seen = new Map();
      for (const [k, b] of list.sort((a, b) => b[0] - a[0])) {
        const n = seen.get(b.fig) || 0;
        if (n > 2) continue;
        seen.set(b.fig, n + 1);
        Object.assign(s, { lst: b.lst, fig: b.fig, best: b });
        const over = frame(s, boxes[si] || [-0.5, 0, 0.4, 0.4]),
          C = looking(s.az, s.alt),
          K = fovAt(s.fov),
          p = app(C, [0, 0.998, 0.06]),
          z = 2 / Math.max(0.1, 1 + p[2]) / K,
          q = boxes[si] || [-9, 0, 0, 0],
          lit =
            s.land === 'hill' &&
            Math.abs((p[0] * z) / w - q[0]) < q[2] + 0.08 &&
            Math.abs(p[1] * z - q[1]) < q[3] + 0.08
              ? 0.9
              : 0,
          up = hang(b.fig, mul(C, local(b.lst, b.lat))),
          g =
            up * 3 -
            Math.max(0, 0.72 - up) * 4 -
            lit -
            (s.land === 'hill' && !s.beam
              ? 5 *
                smooth(
                  tall ? 68 : 84,
                  tall ? 54 : 70,
                  Math.abs(mod(s.az + (tall ? 5 : 8) - (tall ? 168 : 162) + 180, 360) - 180),
                )
              : 0) -
            over * (tall ? 16 : 9) -
            Math.max(0, s.fov - 82) / 16 -
            (used.includes(b.fig) ? 2.2 : 0) +
            k * 0.12;
        tries.push({ g, b, at: s.az + (s.beam ? 10 : 8) });
      }
      return tries;
    };
    // the two on the hill are chosen together: two different figures, and the lamp's boulder well away from the reading tree
    const pair = (a, b) => {
      const A = pick(S[a], a),
        B = b < 0 ? [null] : pick(S[b], b);
      let top = -99,
        got = [A[0], B[0]];
      for (const x of A)
        for (const y of B) {
          const apart = y ? Math.abs(mod(x.at - y.at + 180, 360) - 180) : 180,
            g =
              x.g +
              (y ? y.g : 0) -
              (y && x.b.fig === y.b.fig ? 2.2 : 0) -
              5 * smooth(tall ? 40 : 58, tall ? 30 : 42, apart);
          if (g > top) {
            top = g;
            got = [x, y];
          }
        }
      for (const [i, q] of [
        [a, got[0]],
        [b, got[1]],
      ])
        if (q) {
          S[i].best = q.b;
          used.push(q.b.fig);
        }
    };
    const order = S.map((s, i) => i).sort(
      (a, b) => stops[a].dataset.at.startsWith('now') - stops[b].dataset.at.startsWith('now'),
    );
    for (const si of order) {
      const s = S[si];
      if (!s.find) {
        [s.az, s.alt, s.fov] = tall ? s.tall : s.home;
        continue;
      }
      if (!s.best && stops[si].dataset.find === 'sun') s.best = { v: s.sun };
      if (!s.best) {
        const o = S.findIndex((q, i) => i > si && q.find && !q.best && q.land === s.land);
        pair(si, o);
      } else if (s.best.fig) used.push(s.best.fig);
      if (!s.best) continue;
      const v = s.best.v;
      if (s.best.fig) {
        for (const k of ['ms', 'zone', 'lst', 'all', 'sun', 'moon', 'fig']) s[k] = s.best[k];
        frame(s, boxes[si] || [-0.5, 0, 0.4, 0.4]);
      } else
        for (let up = tall ? 18 : 15; up < 70; up += 5) {
          span(s, tall ? -25 : -15, Math.asin(v[2]) / rad + up);
          const K = fovAt(s.fov);
          centre(s, v, tall ? 0 : 0.46 * K * Math.min(w, 1.7));
          const c = app(looking(s.az, s.alt), v);
          if (tall || (c[1] * 2) / (1 + c[2]) / K < 0.74) break;
        }
    }
    const by = (k) => S.find((s) => s.land === k),
      H0 = by('hill');
    if (!H0) return;
    fronts.hill ??= tall ? H0.az + 11 : H0.az;
    for (const k of ['bay', 'canal', 'basin'])
      if (by(k)) fronts[k] = by(k).az - (k === 'canal' && !tall ? 13 : 0);
    if (by('basin')) {
      const a = by('basin').az * rad;
      city.basin = [Math.sin(a), Math.cos(a), 0.15];
    }
  };
  // where on the hill the person with the lamp stands, and the one who writes, so that each is in the picture when their stop comes
  const clear = (az, tryAt) => {
    const hit = (o) =>
      smooth(15, 5, Math.abs(mod(az + o - 193 + 180, 360) - 180)) +
      smooth(15, 5, Math.abs(mod(az + o - 174 + 180, 360) - 180)) +
      0.8 * smooth(9, 3, Math.abs(mod(az + o - 158 + 180, 360) - 180));
    return tryAt.reduce((a, b) => (hit(b) < hit(a) - 0.15 ? b : a));
  };
  const seats = () => {
    const J = S.find((s) => s.beam),
      Wr = S.find((s) => s.find && s.land === 'hill' && !s.beam),
      t = asp < 0.8 ? 0 : 1;
    return {
      lampFar: t ? 9.4 : 17,
      penTall: t ? 6.8 : 5.3,
      lampAt:
        mod(
          (J ? J.az + clear(J.az, t ? [9, -9, 14, 4, -13] : [10, 22, 0, -8]) : 260) - fronts.hill + 180,
          360,
        ) - 180,
      penAt: mod((Wr ? Wr.az + (t ? 5 : 8) : 60) - fronts.hill + 180, 360) - 180,
      north: -fronts.hill,
    };
  };
  for (const f of F) {
    if (!f.fig) continue;
    const c = f.mid,
      ra = Math.atan2(c[1], c[0]),
      de = Math.asin(c[2]);
    f.rt = [Math.sin(ra), -Math.cos(ra), 0];
    f.up = [-Math.sin(de) * Math.cos(ra), -Math.sin(de) * Math.sin(ra), Math.cos(de)];
    f.dirs = f.fig.edge.map(([x, y]) => {
      const [a, b, z] = toDir(x * rad, y * rad);
      return c.map((v, k) => v * z + f.rt[k] * a + f.up[k] * b);
    });
    f.far = Math.min(...f.dirs.map((d) => dot(d, c)));
    f.flat = U3.slice(0, 700)
      .filter((d) => dot(d, c) > 0.85)
      .map((d) => {
        const z = 2 / (1 + dot(d, c)) / rad;
        return [dot(d, f.rt) * z, dot(d, f.up) * z];
      })
      .filter(([x, y]) => {
        const b = f.fig.box;
        x *= f.fig.turn;
        y *= f.fig.turn;
        return x > b[0] && x < b[2] && y > b[1] && y < b[3];
      });
  }
  for (const i in NAMES) {
    const f = F.find((f) => f.all.includes(+i));
    if (f && STARS[i][2] < 2.1 && !Object.keys(NAMES).some((j) => +j < +i && dot(U3[i], U3[j]) > 0.9965))
      word(segs, NAMES[i], U3[i], f.g, 0.92, { dx: 1.05, dy: -0.35, gap: 3.4, mid: false, w: 0.85, o0: 0.5 });
  }
  const lineQ = buf(new Float32Array([0, -1, 0, 1, 1, -1, 1, 1])),
    lineV = (b) =>
      vao([
        [0, lineQ, 2, 2, 0],
        [1, b, 3, 13, 0, 1],
        [2, b, 3, 13, 3, 1],
        [3, b, 4, 13, 6, 1],
        [4, b, 3, 13, 10, 1],
      ]),
    figB = buf(new Float32Array(segs)),
    figV = lineV(figB),
    figN = segs.length / 13,
    tagB = buf(new Float32Array(13), gl.DYNAMIC_DRAW),
    tagV = lineV(tagB),
    mineB = buf(new Float32Array(13), gl.DYNAMIC_DRAW),
    mineV = lineV(mineB);
  let mineN = 0,
    tagN = 0,
    tagged = null;
  // the name of a drawn figure stands under it, as it hangs just now
  const tag = (f, m) => {
    const o = [],
      L = local(m.lst, m.lat),
      K = fovAt(m.fov),
      P = f.dirs.map((d) => {
        const c = app(m.cam, app(L, app(m.P, d))),
          z = 2 / Math.max(0.1, 1 + c[2]);
        return [c[0] * z, c[1] * z];
      }),
      xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]),
      q = calm(m),
      foot = Math.min(...ys) - (0.04 * K) / 0.77,
      y =
        asp < 0.8 && foot / K < q[1] + q[3] / 0.8 + 0.05
          ? Math.min(0.955 * K, Math.max(...ys) + (0.034 * K) / 0.77)
          : foot,
      at = app(flip(m.P), app(flip(L), app(flip(m.cam), toDir((Math.min(...xs) + Math.max(...xs)) / 2, y))));
    word(o, f.name, at, f.g, 1.6, { gap: 8, w: 1.1 });
    tagN = o.length / 13;
    gl.bindBuffer(gl.ARRAY_BUFFER, tagB);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW);
  };
  const sunL = [];
  {
    const ln = (l, w = 1) => {
        for (let i = 1; i < l.length; i++)
          put(sunL, [0, 0, 1], [0, 0, 1], [...l[i - 1], ...l[i]], GR.sun, 0, w);
      },
      ring = (r, n = 60, a = 0, b = TAU, x = 0, y = 0, s = 1) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const t = a + ((b - a) * i) / n;
          return [x + Math.cos(t) * r, y + Math.sin(t) * r * s];
        });
    ln(ring(2.1), 1.3);
    ln(ring(2.28));
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        wavy = i % 2,
        n = 14,
        L = wavy ? 4.6 : 5.2;
      for (const o of [-1, 1])
        ln(
          Array.from({ length: n + 1 }, (_, k) => {
            const t = k / n,
              r = 2.4 + (L - 2.4) * t,
              q = a + o * (1 - t) * 0.115 + (wavy ? Math.sin(t * 7) * 0.05 : 0);
            return [Math.cos(q) * r, Math.sin(q) * r];
          }),
        );
    }
    for (const o of [-1, 1]) {
      ln(ring(0.3, 14, 0, TAU, o * 0.72, 0.42, 0.6));
      ln(ring(0.09, 8, 0, TAU, o * 0.72, 0.42));
      ln(ring(0.5, 10, 0.5, 2.64, o * 0.74, 0.5, 0.8));
      ln(ring(0.42, 8, 3.6, 5.6, o * 1.15, -0.3, 0.7));
    }
    ln([
      [-0.1, 0.5],
      [-0.22, -0.28],
      [0.05, -0.42],
      [0.26, -0.28],
    ]);
    ln(ring(0.72, 14, 3.7, 5.72, 0, -0.42, 0.8));
    ln(ring(0.5, 10, 3.9, 5.5, 0, -0.68, 0.8));
    for (let i = 0; i < 11; i++) {
      const a = -0.9 + i * 0.13;
      ln([
        [Math.cos(a) * 1.98, Math.sin(a) * 1.98],
        [Math.cos(a) * (1.35 + (0.3 * Math.abs(i - 5)) / 5), Math.sin(a) * 1.6],
      ]);
    }
  }
  const sunN = sunL.length / 13,
    sunV = lineV(buf(new Float32Array(sunL)));
  const G = new Float32Array(NG * 4),
    gT = tex(5, NG, 1, gl.RGBA32F, gl.RGBA, gl.FLOAT, G, true);

  let plates = null;
  const inkOf = (f) => {
    const S1 = clamp(((rad * H) / 2 / fovAt((S.find((s) => s.fig === f) || S[0]).fov)) * 1.3, 10, 34);
    if (!plates || (f.ink && Math.abs(f.ink.S / S1 - 1) < 0.3)) return f.ink;
    const got = plates.print(f.id, f.fig, f.flat, S1),
      put2 = (unit, old, fmt, inner, w, h, data) => {
        const t = old || gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        data instanceof HTMLCanvasElement
          ? gl.texImage2D(gl.TEXTURE_2D, 0, inner, fmt, gl.UNSIGNED_BYTE, data)
          : gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, gl.UNSIGNED_BYTE, data);
        gl.generateMipmap(gl.TEXTURE_2D);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
        return t;
      };
    return (f.ink = {
      S: S1,
      a: put2(2, f.ink?.a, gl.RED, gl.R8, 0, 0, got.ink),
      b: put2(3, f.ink?.b, gl.RGBA, gl.RGBA8, got.w, got.h, got.wash),
    });
  };
  const artOf = (canvas2, old) => {
    const t = old || gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas2);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  const netN = 16,
    net = (() => {
      const p = [];
      for (let j = 0; j < netN; j++)
        for (let i = 0; i < netN; i++)
          for (const [a, b] of [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 0],
            [1, 1],
            [0, 1],
          ])
            p.push((i + a) / netN, (j + b) / netN);
      return vao([[0, buf(new Float32Array(p)), 2, 2, 0]]);
    })();

  /* baked maps */
  const MW = phone || band ? 2048 : 4096,
    mwG = tex(0, 360, 90, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, soften(milkyWay())),
    mwT = tex(1, MW, MW / 4, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null),
    fb = gl.createFramebuffer();
  const soil = earth(gl, { HEAD, make, use, buf, rich: phone ? 0.6 : band ? 0.5 : 1 }),
    fronts = {},
    city = {
      hill: [0.85, 0.5, 0.05],
      bay: [-0.35, -0.94, 0.05],
      canal: [0, 1, 0.03],
      basin: [-0.6, -0.8, 0.15],
    },
    turnBy = (f) => [cs(f), sn(f), 0, -sn(f), cs(f), 0, 0, 0, 1]; // the frame of a place -> east, north, up

  /* ---------- what is in the sky now ---------- */
  let W = 0,
    H = 0,
    dpr = 1,
    scale = 1,
    asp = 1,
    t = 0,
    u = -9,
    hand = 0,
    vel = 0,
    tilt = 0,
    tiltTo = 0,
    shape = null,
    mixed = 0,
    two = 0,
    held = 0,
    nova = -9,
    blast = 0,
    lamp = 1,
    lampTo = 1,
    focus = null,
    hover = -9,
    last = {},
    tops = [],
    turn = null,
    turnK = 0,
    idle = 0,
    trail = 0,
    prevLst = null,
    dim = 0;
  const pt = { x: 0, y: 0, on: 0, down: null },
    shots = [],
    sats = [];
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  if (soft && !pinned && !still) scale = 0.5;
  const fit = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return false;
    dpr = Math.min(devicePixelRatio, 2) * scale;
    W = canvas.width = Math.round(w * dpr);
    H = canvas.height = Math.round(h * dpr);
    asp = w / h;
    soil.size(W, H, dpr);
    tops = stops.map((s) => s.getBoundingClientRect().top + scrollY);
    measure();
    settle();
    tagged = null;
    if (shape) {
      const s = shape;
      shape = null;
      freeArt();
      dress(s);
    }
    return true;
  };
  const fovAt = (f) => {
    const k = 2 * Math.tan((f * rad) / 4);
    return asp < 0.8 ? k * 0.94 : k;
  }; // half the height of the picture, on the plane the sky is projected to
  let sprites = [];
  const arts = {},
    freeArt = () => {
      for (const k in arts) gl.deleteTexture(arts[k]);
      for (const k in arts) delete arts[k];
    };
  const called = () => {
    const w = (document.querySelector('h1')?.textContent || '').trim().toUpperCase().split(/\s+/);
    return w.length > 3 ? [w[0], w.slice(1, -1).join(' '), w.at(-1)] : w;
  };
  function dress(
    name,
    s = S[
      Math.max(
        0,
        S.findIndex((q) => q.shape === name),
      )
    ],
  ) {
    // give the faint stars places in a picture, and draw the picture they belong to
    if (shape === name) return;
    shape = name;
    const K = fovAt(s.fov),
      hw = K * asp,
      C = flip(looking(s.az, s.alt)),
      n = N - first,
      r = rng(5),
      tall = asp < 0.8,
      D = (x, y) => app(C, toDir(x, y)),
      px = H / 2 / K,
      art = (id, k) => (arts[id] ||= artOf(picture(id, clamp(px * k * 1.25, 24, 420))));
    dress.C = C;
    let P,
      P2,
      nodes = [],
      take;
    if (name === 'name') {
      const L = lay(called(), { lead: tall ? 1.24 : 1.22, tall: tall ? 1.62 : 1 }),
        q = boxes[0] || [0, -0.5, 0, 0.2],
        hi = 1 - (tall ? 118 : 128) / canvas.clientHeight,
        lo = Math.max(q[1] + q[3] / 0.8 + (tall ? 0.09 : 0.06), tall ? 0.02 : -0.5),
        k = Math.min((hw * 2 * (tall ? 0.9 : 0.86)) / L.w, (K * (hi - lo)) / L.h),
        oy = K * (tall ? Math.max((hi + lo) / 2, hi - (L.h * k) / K / 2 - 0.03) : (hi + lo) / 2),
        pad = 0.3;
      arts.name ||= artOf(letters(L, Math.min(px * k * 1.3, 4000 / (L.w + 1)), pad));
      sprites = [{ id: 'name', at: [0, oy], half: [(L.w / 2 + pad) * k, (L.h / 2 + pad) * k], name: 1 }];
      P = fill(L.strokes, n, r).map((p) => [p[0] * k, oy + p[1] * k]);
      nodes = joints(L.strokes).map((j) => [j[0] * k, oy + j[1] * k]);
      take = 0.3;
    } else {
      // the studio's own mark, and the short word on tiles. When the bomb goes off, its dust comes down as the letters that make it the long one. No word, no tiles; no game, no Fizz
      const qs = boxes[S.indexOf(s)],
        lo = tall && qs ? qs[1] + qs[3] / 0.8 + 0.035 : 0.24,
        fit = tall ? clamp((0.955 - lo) / 0.7, 0.5, 1) : 1,
        b = (K * fit * (tall ? 0.275 : 0.37)) / 1.72,
        cx = tall ? -hw * 0.14 : hw * 0.36,
        tx = tall ? 0 : cx + b * 0.5,
        most = Math.min(tx - (tall ? -hw * 0.94 : hw * 0.03), hw * 0.94 - tx) * 2,
        ts = Math.min(K * fit * (tall ? 0.068 : 0.082), most / 2.16 / Math.max(1, after.length)),
        step = ts * 2.16,
        cy = K * (tall ? lo + 0.42 * fit : 0.4),
        ty = cy - 1.72 * b - ts * 1.06,
        row = (w, i) => tx + (i - (w.length - 1) / 2) * step,
        fz = K * fit * (tall ? 0.155 : 0.2),
        A = before,
        E = after,
        had = A.length,
        late = E.length - had;
      dress.nova = D(cx + SPARK[0] * b, cy + SPARK[1] * b);
      dress.at = D(cx, cy);
      dress.r = 1.72 * b;
      sprites = [
        ...[...E].map((c, i) => ({
          id: c,
          tile: i,
          half: PICTURES[c].slice(0, 2).map((v) => v * ts),
          a: i < had ? [row(A, i), ty] : [cx + ((i - had + 0.5) / late - 0.5) * 2 * b, cy],
          b: [row(E, i), ty],
          late: i >= had,
        })),
        ...(game
          ? [
              {
                id: 'fizz',
                at: tall
                  ? [hw * 0.66, ty + ts * 1.06 + fz * 1.02]
                  : [cx + 1.72 * b + fz * 0.72, ty + ts * 1.06 + fz * 1.02],
                half: PICTURES.fizz.slice(0, 2).map((v) => v * fz),
              },
            ]
          : []),
        { id: 'bomb', at: [cx, cy], half: PICTURES.bomb.slice(0, 2).map((v) => v * b) },
      ];
      for (const q of sprites) q.tex = art(q.id, q.half[1] / PICTURES[q.id][1]);
      const inBall = () => {
          const a = r() * TAU,
            d = Math.sqrt(r()) * 1.6 * b;
          return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
        },
        inTile = (w, i) => [row(w, i) + (r() - 0.5) * ts * 1.8, ty + (r() - 0.5) * ts * 1.8];
      P = Array.from({ length: n }, (_, i) => (i % 5 || !had ? inBall() : inTile(A, i % had)));
      P2 = had
        ? P.map((p, i) =>
            i % 5 ? (i % 2 && late ? inTile(E, had + ((i >> 1) % late)) : p) : inTile(E, i % had),
          )
        : null;
      nodes = [[cx + SPARK[0] * b, cy + SPARK[1] * b]];
      take = 0.34;
    }
    for (const q of sprites) q.tex ||= arts[q.id];
    dress.dense = name === 'name' ? 3.0 : 3.6;
    dress.s = s;
    // the brightest places go to stars with some colour to them
    const bright = Array.from({ length: 900 }, (_, i) => i)
        .sort((a, b) => Math.abs(STARS[first + b][3] - 0.45) - Math.abs(STARS[first + a][3] - 0.45))
        .slice(0, nodes.length),
      at = new Map(bright.map((j, i) => [first + j, nodes[i]])),
      pick = rng(3);
    let c = 0;
    for (let i = 0; i < n; i++) {
      const j = first + i,
        big = at.get(j);
      if (big) {
        const p = D(...big);
        aim.set([...p, ...p, 1, 2], j * 8);
        continue;
      }
      if (pick() > take) {
        aim.set([0, 0, 0, 0, 0, 0, 0, 0], j * 8);
        continue;
      }
      const o = (c++ * 7919) % n,
        p = P[o],
        q = P2 ? P2[o] : p;
      aim.set([...D(...p), ...D(...q), 1, 0], j * 8);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, aimB);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, aim);
  }
  const place = () => {
    if (band) return 0;
    if (pinned) return pin;
    const y = scrollY + 1;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    const a = tops[i],
      b = i < tops.length - 1 ? tops[i + 1] : a + 1,
      k = clamp((y - a) / (b - a));
    return i + (still ? Math.round(k) : k);
  };

  /* one moment of the sky, between two stops */
  function now() {
    const i = clamp(Math.floor(u), 0, S.length - 1),
      a = S[i],
      b = S[Math.min(S.length - 1, i + 1)],
      f = clamp(u - i),
      k = smooth(0.42, 0.97, f),
      far = Math.abs(b.ms - a.ms) > 9e7 || a.place !== b.place,
      L1 = a.lst + mod(b.lst - a.lst, 360) + (far ? 360 : 0),
      k2 = far ? mix(k, k * k * (3 - 2 * k), 0.6) : k,
      m = {
        i,
        f,
        k,
        a,
        b,
        lat: mix(a.lat, b.lat, k),
        lst: mix(a.lst, L1, k2),
        az: a.az + (mod(b.az - a.az + 180, 360) - 180) * k,
        alt: mix(a.alt, b.alt, k),
        fov: mix(a.fov, b.fov, k),
        lines: mix(a.lines, b.lines, k),
        trail: mix(a.trail, b.trail, k),
        year: 0,
        land: [a.land, b.land],
        swap: a.land === b.land ? 0 : smooth(0.35, 0.65, k),
      };
    if (a.year || b.year) m.year = a.year ? a.year * smooth(0.06, 0.5, f) * (1 - smooth(0.62, 0.98, f)) : 0;
    if (turn) {
      const q = smooth(0, 1, turnK);
      m.lst += (mod(turn.lst - m.lst + 180, 360) - 180) * q;
    }
    const Rh = about([0, cs(m.lat), sn(m.lat)], -hand),
      src = k < 0.5 ? a : b,
      seen = turn && turnK > 0.5 ? turn : src,
      fade = turn ? Math.abs(turnK - 0.5) * 2 : far ? clamp(Math.abs(k - 0.5) * 2.6 - 0.1) : 1;
    m.hand = Rh;
    m.lst += hand;
    m.fade = fade;
    m.src = seen;
    const sunA = turn && turnK > 0.5 ? turn.sun : a.sun;
    let s = unitv(sunA.map((v, j) => mix(v, turn && turnK > 0.5 ? v : b.sun[j], k)));
    if (far && !(a.sun[2] > 0 || b.sun[2] > 0)) s = [s[0], s[1], Math.min(s[2], -0.32)];
    m.sun = app(Rh, unitv(s));
    m.moon = app(Rh, seen.moon.v);
    m.lit = seen.moon.lit;
    m.cam = looking(m.az, clamp(m.alt + tilt, 4, 86));
    return m;
  }
  const project = (m, v) => {
      const c = app(m.cam, v),
        K = fovAt(m.fov),
        z = 2 / Math.max(0.05, 1 + c[2]);
      return c[2] < -0.6
        ? null
        : [
            (((c[0] * z) / K / asp) * 0.5 + 0.5) * canvas.clientWidth,
            (0.5 - ((c[1] * z) / K) * 0.5) * canvas.clientHeight,
          ];
    },
    eqTo = (m, i) => app(local(m.lst, m.lat), app(m.P, U3[i]));

  let more = query.has('two') ? 1 : 0,
    went = false;
  const boom = () => {
    nova = t;
    more = 1 - more;
    went = true;
    if (still) nova = t - 4;
  };
  function advance(dt) {
    t += dt;
    const go = place();
    u = u < -1 || still || pinned ? go : u + (go - u) * Math.min(1, dt * 7);
    idle += dt;
    if (!pt.down) {
      hand += vel * dt;
      vel *= Math.exp(-dt * 2.2);
      if ((idle > 6 && Math.abs(vel) < 0.5) || Math.abs(go - u) > 0.01)
        hand *= Math.exp(-dt * (Math.abs(go - u) > 0.01 ? 3 : 0.9));
      if (Math.abs(hand) < 0.15) hand = 0;
      tiltTo *= idle > 6 ? Math.exp(-dt * 0.8) : 1;
    }
    tilt += (tiltTo - tilt) * Math.min(1, dt * 8);
    turnK = clamp(turnK + (turn?.on ? dt : -dt) * 1.5);
    if (turn && !turn.on && !turnK) turn = null;
    const m = (last = now());
    m.P = precess(m.year);
    dim =
      m.sun[2] > -0.2 && !m.src.dawn && (Math.abs(m.k - 0.5) > 0.44 || turn)
        ? dim + dt
        : Math.max(0, Math.min(dim, 6) - dt * 5);
    m.veil =
      m.src.dawn || query.has('day')
        ? 0
        : pinned || still || band
          ? dim > 0
            ? 1
            : 0
          : smooth(1.4, 5.4, dim);
    const near = m.k < 0.5 ? m.a : m.b,
      want = near.shape,
      in0 = m.a.shape ? 1 - smooth(0.16, 0.42, m.f) : 0,
      in1 = m.b.shape && u - m.i > 0 ? smooth(0.74, 1, m.f) : 0;
    const goal = m.f < 0.5 ? in0 : in1;
    if (want && want !== shape && mixed < 0.02) dress(want, near);
    if (want === shape || !want)
      mixed =
        pinned || still
          ? goal
          : goal > mixed
            ? Math.min(goal, mixed + dt / (shape === 'name' ? 1.4 : 1.3))
            : mixed + (goal - mixed) * Math.min(1, dt * 5);
    else mixed = Math.max(0, mixed - dt * 2);
    held = shape === 'studio' && mixed > 0.9 ? held + dt : 0;
    if (held > 6 && !went && !still && !pinned) boom();
    if (!held) went = false;
    blast = t - nova < 4 && nova >= 0 ? t - nova : 0;
    two = blast && blast < 1.3 ? 1 - more : more;
    if (blast > 0.1 && blast < 2.6) lampTo = 0;
    else lampTo = 1;
    lamp += (lampTo - lamp) * Math.min(1, dt * (lampTo ? 1.6 : 14));
    // how much the sky moved since the last picture becomes the length of the trails
    const moved = prevLst == null ? 0 : m.lst - prevLst;
    prevLst = m.lst;
    const sp = Math.abs(moved) > 90 ? 0 : moved;
    trail += (clamp(sp * 2.4, -26, 26) - trail) * 0.45;
    if (pinned || still) trail = 0;
    m.long = m.trail > 1 ? Math.max(Math.abs(trail), m.trail * smooth(0, 1, 1)) : trail;
    if (Math.abs(m.long) < 0.12) m.long = 0;
    // a constellation near the pointer, or one picked now and then, draws itself
    if (!band && (hover = hover - dt) < 0) {
      hover = 0.15;
      const L = mul(m.cam, mul(local(m.lst, m.lat), m.P));
      let best = null,
        bd = 1e9;
      if (pt.on > 0 && t - pt.at < 5) {
        const K = fovAt(m.fov),
          p = toDir(
            ((pt.x / canvas.clientWidth) * 2 - 1) * K * asp,
            (1 - (pt.y / canvas.clientHeight) * 2) * K,
          );
        for (const f of F) {
          if (dot(app(L, f.mid), p) < 0.7) continue;
          for (const i of f.all) {
            const d = 1 - dot(app(L, U3[i]), p);
            if (d < bd) {
              bd = d;
              best = f;
            }
          }
        }
        if (bd > 0.012) best = null;
      } else if (mixed < 0.3 && (still ? !focus : t > (advance.next || 0))) {
        advance.next = t + 7;
        const c = F.filter(
          (f) => f.fig && app(local(m.lst, m.lat), app(m.P, f.mid))[2] > 0.3 && hang(f, L) > 0.45,
        )
          .map((f) => [f, app(L, f.mid)])
          .filter(
            ([, v]) =>
              (asp < 0.8 ? Math.abs(v[0]) < 0.3 : v[0] > 0.16 && v[0] < 0.5 * asp) &&
              Math.abs(v[1] - 0.18) < 0.3,
          )
          .map(([f, v]) => [
            f,
            f.size * 2.4 - Math.abs(v[0]) * 0.7 - Math.abs(v[1] - 0.15) + (f === focus ? -9 : 0),
          ])
          .sort((a, b) => b[1] - a[1]);
        best = c[0]?.[0] || null;
      } else best = focus;
      if (!(pt.on > 0 && t - pt.at < 5) && near.fig && Math.abs(m.k - 0.5) > 0.3) best = near.fig;
      if (pt.on > 0 || best !== focus) focus = best;
      if (focus !== tagged) {
        tagged = focus;
        focus?.fig ? tag(focus, m) : (tagN = 0);
      }
    }
    if (!band) search(m, dt);
    const seeing = Math.max(m.veil, 1 - smooth(-0.24, -0.08, m.sun[2])),
      all = m.lines * seeing * (1 - mixed * 0.6) * clamp(1 - Math.abs(m.long) / 6) * m.fade;
    for (const f of F) {
      const on = f === focus && mixed < 0.6 && !m.long ? seeing : 0,
        to = Math.max(on, all * 0.1),
        kk = pinned || still ? 1 : 1 - Math.exp(-dt * (to > f.a ? 3 : 2));
      f.a += (to - f.a) * kk;
      f.p = f.a < 0.02 ? 0 : pinned || still ? 1 : Math.min(1, f.p + dt * 0.75);
      G.set([f.a * 0.74 * (f.fig ? 1 - 0.62 * f.b : 1), f.p, 0, 0], f.g * 4);
      if (f.fig) {
        const tb = m.long ? 0 : on ? 1 : 0;
        f.b += (tb - f.b) * (pinned || still ? 1 : 1 - Math.exp(-dt * 2.4));
        f.q = f.b < 0.02 ? 0 : pinned || still ? 1 : Math.min(1, (f.q || 0) + dt * 0.34);
      }
    }
    const set = (g, a, p, h) => G.set([a, p, h, 0], g * 4);
    set(GR.sun, m.veil * smooth(-0.05, 0.1, m.sun[2]) * 0.95, 1, GOLD);
    set(GR.pole, smooth(0.05, 0.3, m.year ? 1 : 0) * 0.55, 1, GOLD);
    set(GR.mine, 0.95, 1, BLUE);
    // things that cross
    if (!still && !pinned && !band) {
      if (Math.random() < dt * 0.16 && shots.length < 3) shoot();
      if (Math.random() < dt * 0.05 && !sats.length) {
        const a = R() * TAU;
        sats.push({ a, s: 0, b: a + Math.PI + (R() - 0.5) * 1.4, hi: 0.5 + R() * 0.45 });
      }
    }
    for (const s of shots) s.t += dt;
    while (shots[0]?.t > 1.1) shots.shift();
    for (const s of sats) s.s += dt / 46;
    if (sats[0]?.s > 1) sats.length = 0;
  }
  const shoot = (v, w) => {
    const m = last;
    if (!m.cam || m.sun[2] > -0.15) return;
    const K = fovAt(m.fov),
      x = v ? 0 : (Math.random() * 1.8 - 0.9) * K * asp,
      y = v ? 0 : (0.2 + Math.random() * 0.7) * K,
      a = v || app(flip(m.cam), toDir(x, y)),
      g = -0.6 - Math.random() * 1.9,
      L = 0.16 + Math.random() * 0.3,
      c = app(m.cam, a),
      b = app(flip(m.cam), unitv([c[0] + Math.cos(g) * L, c[1] + Math.sin(g) * L, c[2]]));
    shots.push({ a, b, t: 0, w: 1.4 + Math.random() * 1.6 });
  };

  // where the words are: the sky goes quiet round them
  const calm = (m) => {
    if (band) return asp < 0.8 ? [0, 0.05, 0.85, 0.34] : [0, 0.05, 0.42, 0.3];
    const near = m.f < 0.5 ? m.i : Math.min(S.length - 1, m.i + 1),
      q = boxes[near];
    return q || [0, -3, 0.1, 0.1];
  };
  const measure = () => {
    boxes = stops.map((s, i) => {
      const c = s.querySelector('.copy');
      if (!c) return null;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      let x0 = 1e9,
        x1 = -1e9,
        a = 1e9,
        b = -1e9;
      for (const e of c.children) {
        const r = e.getBoundingClientRect();
        if (!r.height) continue;
        x0 = Math.min(x0, r.left);
        x1 = Math.max(x1, r.right);
        a = Math.min(a, r.top);
        b = Math.max(b, r.bottom);
      }
      const hh = Math.max(20, b - a);
      const base = parseFloat(getComputedStyle(c).paddingBottom);
      const y1 = innerHeight - base,
        y0 = y1 - hh;
      return [(x0 + x1) / w - 1, 1 - (y0 + y1) / h, ((x1 - x0) / w) * 0.92, (hh / h) * 0.8];
    });
  };
  let boxes = [];
  const burst = () =>
    shape === 'studio' && blast ? 1 - 0.97 * smooth(0.1, 0.75, blast) * (1 - smooth(1.9, 3.6, blast)) : 1;
  function draw() {
    if (!W) return;
    const m = last,
      K = fovAt(m.fov),
      L = local(m.lst, m.lat),
      sa = m.sun[2],
      night = Math.max(m.veil, 1 - smooth(-0.3, -0.06, sa)),
      px = dpr * (phone ? 0.8 : clamp(canvas.clientHeight / 820, 0.8, 1.5)),
      all = {
        uRes: [W, H],
        uT: t % 1000,
        uK: K,
        uCalm: calm(m),
        uNight: night * (1 - 0.15 * m.lit * smooth(-0.05, 0.3, m.moon[2])),
        uDim: 1,
        uCam: m.cam,
        uP: m.P,
        uLst: m.lst * rad,
        uLat: m.lat * rad,
        uPx: px,
        uHand: m.hand,
      };
    gl.viewport(0, 0, W, H);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(quad);
    const eclP = app(L, app(m.P, unit(270, 90 - EPS))),
      nv = dress.nova && shape === 'studio' ? unitv(app(m.cam, app(m.hand, dress.nova))) : [0, 0, -1],
      flash = blast ? Math.exp(-blast * 2.2) * 2.4 * mixed : 0,
      sunSee = m.moon.map((v, j) => m.sun[j] * 40 - v),
      cA = city[m.land[0]],
      cB = city[m.land[1]],
      kind = m.land[m.swap < 0.5 ? 0 : 1],
      here = soil.places[kind],
      front = turnBy(fronts[kind] ?? 160),
      wet = {
        uToPlace: front,
        uWater: here && here.water != null && here.water > -100 ? here.water : -40,
        uRough: here?.calm ?? 1,
      };
    const cityNow = cA.map((v, j) => mix(v, cB[j], m.swap));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, mwT);
    use(sky, {
      ...all,
      uMW: 1,
      uSun: m.sun,
      uMoon: m.moon,
      uMoonL: unitv(sunSee),
      uLit: m.lit,
      uMoonOn: m.fade * (m.long ? clamp(1.5 - Math.abs(m.long) / 9) : 1),
      uPole: eclP,
      uVeil: m.veil,
      uCity: cityNow,
      ...wet,
      uToEq: mul(flip(m.P), flip(L)),
      uFlash: flash,
      uNova: nv,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    {
      gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
      const M = mul(m.cam, mul(L, m.P));
      for (const f of F) {
        if (!f.fig || f.b < 0.02 || !plates) continue;
        const c = app(M, f.mid),
          r = Math.acos(f.far) + 0.03;
        if (c[2] < 0.1) continue;
        const z = 2 / (1 + c[2]),
          cx = (((c[0] * z) / K / asp) * 0.5 + 0.5) * W,
          cy = (((c[1] * z) / K) * 0.5 + 0.5) * H,
          R = ((r * z * 1.3) / K) * 0.5 * H,
          x0 = clamp(cx - R, 0, W) | 0,
          x1 = clamp(cx + R, 0, W) | 0,
          y0 = clamp(cy - R, 0, H) | 0,
          y1 = clamp(cy + R, 0, H) | 0;
        if (x1 <= x0 || y1 <= y0) continue;
        const t = inkOf(f);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, t.a);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, t.b);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(x0, y0, x1 - x0, y1 - y0);
        gl.bindVertexArray(quad);
        use(print1, {
          ...all,
          uInk: 2,
          uWash: 3,
          uOnto: [...app(M, f.rt), ...app(M, f.up), ...c],
          uBox: f.fig.box,
          uTurn: f.fig.turn,
          uTint: f.fig.tint,
          uAlpha: f.b,
          uGrow: f.q || 0,
        });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST);
      }
      if (mixed > 0.004 && sprites.length) {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(net);
        const To = mul(m.cam, mul(m.hand, dress.C)),
          e3 = (k) => k * k * (3 - 2 * k);
        use(dust, { ...all, uArt: 4, uTo: To, uPx: px });
        for (const q of sprites) {
          let at = q.at,
            M1 = mixed,
            out = 0,
            hot = 0.05;
          if (q.tile != null) {
            const k = e3(
              clamp(
                blast && more ? (blast - 0.5 - q.tile * 0.06) / 1.1 : blast ? 1 - (blast - 0.3) / 0.8 : more,
              ),
            );
            at = [mix(q.a[0], q.b[0], k), mix(q.a[1], q.b[1], q.late ? k * k : k)];
            if (q.late) {
              M1 = mixed * k;
              if (k < 0.01) continue;
              hot = 0.05 + 0.5 * (1 - k);
            } else if (blast)
              at = [
                at[0],
                at[1] + Math.sin(clamp((blast - 0.08 - q.tile * 0.05) / 0.5) * Math.PI) * q.half[1] * 0.8,
              ];
          } else if (q.id === 'bomb') {
            if (blast) {
              out = blast < 2.6 ? smooth(0, 0.75, blast) : 0;
              M1 = blast < 2.6 ? mixed : mixed * smooth(2.6, 3.9, blast);
              if (out > 0.995) continue;
            }
            hot = 0.16 + (blast ? 0 : 0.03 * Math.sin(t * 1.3));
          } else if (q.id === 'fizz')
            at = [
              at[0],
              at[1] +
                (blast
                  ? Math.abs(Math.sin(clamp((blast - 0.1) / 1.5) * Math.PI * 2)) *
                    q.half[1] *
                    0.55 *
                    (1 - clamp((blast - 0.1) / 1.9))
                  : still || pinned
                    ? 0
                    : Math.max(0, Math.sin(t * 1.1)) ** 24 * q.half[1] * 0.16),
            ];
          gl.activeTexture(gl.TEXTURE4);
          gl.bindTexture(gl.TEXTURE_2D, q.tex);
          use(dust, {
            uAt: at,
            uHalf: q.half,
            uM: M1,
            uOut: out,
            uSeed: (q.tile ?? 7) * 13 + 3,
            uPxU: (q.half[1] * H) / 2 / K,
            uWave: q.name ? 0.55 : 0.25,
            uName: q.name || 0,
            uHot: hot,
          });
          gl.drawArrays(gl.TRIANGLES, 0, netN * netN * 6);
        }
      }
      gl.blendFunc(gl.ONE, gl.ONE);
    }
    // planets are stars that move: they go in the spare places at the end of the list
    m.src.all.slice(2).forEach((b, i) => {
      fixed.set(
        [
          ...unit(b.ra, b.de),
          b.m,
          { Mercury: 0.5, Venus: 0.3, Mars: 1.5, Jupiter: 0.55, Saturn: 0.8 }[b.n],
          0,
          0.5,
        ],
        (N + i) * 7,
      );
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, fixedB);
    gl.bufferSubData(gl.ARRAY_BUFFER, N * 28, fixed, N * 7, 35);
    if (night > 0.004 || mixed > 0.01) {
      gl.bindVertexArray(starV);
      use(star, {
        ...all,
        uTrail: m.long * rad,
        uMix: mixed * burst(),
        uTwo: two,
        uBlast: blast * (shape === 'studio' ? 1 : 0),
        uNova: nv,
        uHere: 1,
        uMirror: 0,
        uDense: dress.dense || 2.5,
        uBeam: beam ? [...app(m.cam, beam.to), beam.on * 1.6] : [0, 0, 1, 0],
      });
      const many = m.fade > 0.5 && !m.long ? N + 5 : N;
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, strip.length / 2, many);
      if (night > 0.004 && (m.swap || !here || here.water != null)) {
        use(star, { uMirror: 1 });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, strip.length / 2, Math.min(many, 1400));
        use(star, { uMirror: 0 });
      }
    }
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, gT);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NG, 1, gl.RGBA, gl.FLOAT, G);
    const lw = {
      ...all,
      uG: 5,
      uQuiet: calm(m),
      uUnit: (rad * (phone ? 1.05 : 1) * K) / 0.77,
      uPx: Math.max(1, px),
    };
    gl.bindVertexArray(figV);
    use(line, { ...lw, uOwn: 0 });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, figAll);
    if (tagN) {
      gl.bindVertexArray(tagV);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, tagN);
    }
    if (mineN) {
      gl.bindVertexArray(mineV);
      use(line, { uOwn: 0 });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, mineN);
    }
    if (m.veil > 0.02 && sa > -0.1) {
      const f = m.sun,
        r = unitv([f[1], -f[0], 0]),
        v = [r[1] * f[2], -r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      gl.bindVertexArray(sunV);
      use(line, { uOwn: 1, uHand: [r[0], v[0], f[0], r[1], v[1], f[1], r[2], v[2], f[2]] });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sunN);
      use(line, { uHand: m.hand });
    }
    if (shape === 'studio' && mixed > 0.6) {
      gl.bindVertexArray(quad);
      use(flare, {
        ...all,
        uNova: nv,
        uHot:
          smooth(0.6, 1, mixed) *
          (0.17 + 0.05 * Math.sin(t * 2.3) * Math.sin(t * 1.4) + (blast ? 5 * Math.exp(-blast * 2.6) : 0)),
        uRing: blast,
      });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    for (const s of shots) {
      const h = smooth(0, 0.55, s.t),
        k = clamp(s.t * 1.2 - 0.35),
        at = (q) => unitv(s.a.map((v, j) => mix(v, s.b[j], q)));
      gl.bindVertexArray(lineVq);
      use(dash, {
        ...all,
        uA2: at(Math.max(0, k)),
        uB2: at(h),
        uW: s.w,
        uHue: [1, 0.96, 0.86, 1.15 * (1 - smooth(0.5, 1.05, s.t))],
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    for (const s of sats) {
      const at = (q) => {
        const p = [Math.sin(s.a), Math.cos(s.a), 0],
          r = [Math.sin(s.b), Math.cos(s.b), 0],
          z = Math.sin(q * Math.PI) * s.hi * 2;
        return unitv([mix(p[0], r[0], q), mix(p[1], r[1], q), z]);
      };
      gl.bindVertexArray(lineVq);
      use(dash, {
        ...all,
        uA2: at(s.s),
        uB2: at(s.s + 0.0012),
        uW: 1.6,
        uHue: [1, 0.95, 0.85, 1.1 * night * smooth(1, 0.7, s.s) * smooth(0, 0.06, s.s)],
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (beam) {
      gl.bindVertexArray(quad);
      use(ray, { ...all, uFrom: app(m.cam, beam.from), uTo: app(m.cam, beam.to), uOn: beam.on * night });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);
    if (here) {
      const day = smooth(-0.09, 0.16, sa) * (1 - m.veil),
        tw = Math.exp(-(((sa + 0.045) / 0.135) ** 2)) * (1 - m.veil),
        into = flip(front),
        mk = m.lit * smooth(-0.02, 0.22, m.moon[2]) * m.fade,
        sunny = day > 0.05,
        key = unitv(
          sunny
            ? app(into, [m.sun[0], m.sun[1], Math.max(0.08, m.sun[2])])
            : mk > 0.1
              ? app(into, m.moon)
              : [-0.5, 0.32, 0.8],
        ),
        kc = sunny
          ? [2.4 * day, 2.1 * day, 1.6 * day]
          : mk > 0.1
            ? [0.135, 0.165, 0.235].map((v) => v * smooth(0.1, 0.3, mk))
            : [0.04, 0.05, 0.078].map((v) => v * smooth(0.1, 0.04, mk)),
        into2 = (v) => app(into, v),
        cn = [cityNow[0], cityNow[1], 0],
        cl = Math.hypot(cn[0], cn[1]) || 1,
        glow = cityNow[2] * (1 - day),
        az = mod(m.az - (fronts[kind] ?? 160), 360) * rad,
        K2 = fovAt(m.fov),
        low = app(flip(m.cam), toDir(K2 * asp, -K2)),
        wide = Math.min(
          Math.PI,
          Math.abs(
            Math.atan2(
              Math.sin(Math.atan2(low[0], low[1]) - m.az * rad),
              Math.cos(Math.atan2(low[0], low[1]) - m.az * rad),
            ),
          ) + 0.12,
        );
      const s = {
        view: mul(m.cam, front),
        K,
        az,
        wide,
        dpr: px,
        key,
        keyC: kc,
        softly: sunny ? 1 : mk > 0.1 ? 1.3 : 9,
        up: [0.021 + 0.62 * day + 0.05 * tw, 0.031 + 0.72 * day + 0.05 * tw, 0.058 + 0.95 * day + 0.1 * tw],
        side: [0.017 + 0.3 * day + 0.12 * tw, 0.026 + 0.33 * day + 0.06 * tw, 0.03 + 0.4 * day + 0.05 * tw],
        fog: [
          0.011 + 0.16 * day + 0.06 * tw,
          0.0205 + 0.22 * day + 0.03 * tw,
          0.025 + 0.32 * day + 0.03 * tw,
        ],
        cityC: [glow, glow * 0.44, glow * 0.15],
        cityD: into2([cn[0] / cl, cn[1] / cl, 0]).slice(0, 2),
        hush: mix(kind === 'canal' ? 0.09 : 0.13, 0.42, day),
        novaD: into2(app(m.hand, dress.nova || [0, 0, 1])),
        novaC: [flash * 0.55, flash * 0.42, flash * 0.28],
        deep: [0.0016 + 0.03 * day, 0.0042 + 0.06 * day, 0.0068 + 0.09 * day],
        lamp: lamp * (1 + 0.05 * Math.sin(t * 7.3) * Math.sin(t * 3.1)) * (1 - day * 0.85),
        lampOn: (id) => (id === 'seek' ? (beam ? beam.on : 0.25) : 1),
        tent: reader(t),
        bones: [null, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, Math.sin(t * 0.7) * 0.012]],
      };
      here.since = here.since < 0 ? t : here.since;
      const rise = pinned || still || band ? 0 : (1 - smooth(0, 1.4, t - here.since)) ** 2,
        sink = (m.swap < 0.5 ? smooth(0, 0.5, m.swap) : 1 - smooth(0.5, 1, m.swap)) * 0.62 + rise * 0.5;
      soil.draw(kind, s, all);
      gl.viewport(0, 0, W, H);
      soil.lay(sink, 1, all);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }
  // the reader in the tent, as a few round shapes that the lamp throws on the cloth. Now and then a page turns
  const reader = (t) => {
    const k = t % 11,
      page = k < 1.1 ? Math.sin((k / 1.1) * Math.PI) : 0,
      nod = Math.sin(t * 0.5) * 0.012;
    return {
      a: [
        -0.27,
        -0.1,
        0.06,
        -0.26,
        -0.14 + nod,
        0.75,
        -0.22,
        -0.12,
        0.1,
        0.26,
        -0.24,
        0.3,
        -0.24,
        -0.12,
        0.5,
        0.05 - 0.1 * page,
        -0.22,
        0.36,
      ],
      b: [
        -0.3,
        -0.06,
        0.54,
        -0.24,
        -0.15 + nod,
        0.77,
        0.26,
        -0.24,
        0.3,
        0.4,
        -0.16,
        0.05,
        0.04,
        -0.24,
        0.4 + 0.1 * page,
        0.17 - 0.26 * page,
        -0.25,
        0.58 + 0.06 * page,
      ],
      r: [0.165, 0.115, 0.085, 0.065, 0.042, 0.035],
    };
  };
  // the lamp on the boulder: what it points at, and how brightly
  let beam = null;
  const search = (m, dt) => {
    const w = m.a.beam ? 1 - smooth(0.45, 0.75, m.f) : 0,
      v = m.b.beam && m.b !== m.a ? smooth(0.72, 0.95, m.f) : 0,
      on = Math.max(w, v),
      P = soil.places.hill;
    if (!P || on < 0.01 || m.land[0] !== 'hill') {
      beam = null;
      return;
    }
    const s = m.a.beam ? m.a : m.b;
    let to = s.fig ? app(m.hand, app(local(m.lst, m.lat), app(m.P, s.fig.mid))) : [0, 0.6, 0.8];
    if (pt.on > 0 && t - pt.at < 6 && !still) {
      const K = fovAt(m.fov);
      to = app(
        flip(m.cam),
        toDir(((pt.x / canvas.clientWidth) * 2 - 1) * K * asp, (1 - (pt.y / canvas.clientHeight) * 2) * K),
      );
      to = unitv([to[0], to[1], Math.max(to[2], 0.22)]);
    } else if (!still)
      to = unitv([
        to[0] + Math.sin(t * 0.31) * 0.1,
        to[1] + Math.cos(t * 0.23) * 0.1,
        to[2] + Math.sin(t * 0.19) * 0.05,
      ]);
    const q = beam && !pinned && !still ? 1 - Math.exp(-dt * 3.2) : 1,
      was = beam?.to || to;
    beam = {
      on,
      from: unitv(app(turnBy(fronts.hill), P.seek)),
      to: unitv(was.map((x, i) => mix(x, to[i], q))),
    };
  };
  const lineVq = vao([[0, lineQ, 2, 2, 0]]);

  /* ---------- what it says ---------- */
  const DIR = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
    MON = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
  let said = '';
  function tell() {
    const m = last,
      s = m.src;
    if (!s || band) return;
    const z = new Date(s.ms + s.zone * 6e4 + (hand / 15.041) * 36e5),
      hh =
        String(z.getUTCHours()).padStart(2, '0') +
        ':' +
        String(Math.floor(z.getUTCMinutes() / 5) * 5).padStart(2, '0');
    let line;
    if (m.year > 60) {
      const y = 2000 + Math.round(m.year / 50) * 50,
        P = [0, 1, 2].map((j) => m.P[6 + j]);
      let best = null,
        bd = -2;
      for (const i in NAMES) {
        const d = dot(U3[i], P);
        if (d > bd) {
          bd = d;
          best = i;
        }
      }
      line = `The year ${y.toLocaleString('en')}. ${NAMES[best]} is the bright star nearest the pole, ${Math.round(Math.acos(bd) / rad)}° from it`;
    } else {
      const Rh = m.hand,
        up = s.all
          .slice(2)
          .filter((b) => b.m < 1.6)
          .map((b) => [b.n, app(Rh, b.v)])
          .filter(([, v]) => v[2] > 0.07),
        moon = app(Rh, s.moon.v),
        day = m.sun[2] > -0.05,
        where = (v) => DIR[Math.round(mod(Math.atan2(v[0], v[1]) / rad, 360) / 45) % 8];
      line =
        `${s.place}, ${z.getUTCDate()} ${MON[z.getUTCMonth()]} ${z.getUTCFullYear()}, ${hh}. ` +
        (day
          ? 'The Sun is up'
          : moon[2] > 0
            ? `The Moon is ${Math.round(s.moon.lit * 100)}% lit, in the ${where(moon)}`
            : 'The Moon is down') +
        (up.length && !day
          ? up.length === 1
            ? `, and ${up[0][0]} is in the ${where(up[0][1])}`
            : `, and ${up
                .map((p) => p[0])
                .join(up.length === 2 ? ' and ' : ', ')
                .replace(/, (?=[^,]*$)/, ' and ')} are up`
          : '');
    }
    if (line !== said) {
      said = line;
      say.textContent = line + '.';
      if (yearly)
        yearly.textContent =
          m.year > 60
            ? 'The year ' + (2000 + Math.round(m.year / 50) * 50).toLocaleString('en')
            : '26,000 years';
      const v = z.getUTCHours() * 60 + z.getUTCMinutes();
      if (dial && document.activeElement !== dial) dial.value = mod(v - 720, 1440);
    }
  }

  /* ---------- hands ---------- */
  const joined = [];
  let from = null;
  const mineKey = 'planisphere-lines';
  try {
    joined.push(...(JSON.parse(localStorage.getItem(mineKey)) || []).slice(0, 80));
  } catch {}
  const redraw = () => {
    const o = [];
    for (const [a, b] of joined) put(o, U3[a], U3[b], [0, 0, 0, 0], GR.mine, 0, 1.15);
    if (from != null) {
      const c = U3[from];
      for (let i = 0; i < 16; i++) {
        const p = (i / 16) * TAU,
          q = ((i + 1) / 16) * TAU;
        put(o, c, c, [Math.cos(p), Math.sin(p), Math.cos(q), Math.sin(q)], GR.mine, 0, 1.3);
      }
    }
    mineN = o.length / 13;
    gl.bindBuffer(gl.ARRAY_BUFFER, mineB);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.length ? o : 13), gl.DYNAMIC_DRAW);
  };
  const wake = () => {
    if (still && !pinned)
      requestAnimationFrame(() => {
        advance(0.05);
        draw();
        tell();
      });
  };
  function tap(x, y) {
    if (shape === 'studio' && mixed > 0.8) {
      const p = project(last, app(last.hand, dress.nova)),
        c = project(last, app(last.hand, dress.at));
      if (
        p &&
        c &&
        Math.hypot(x - (p[0] + c[0]) / 2, y - (p[1] + c[1]) / 2) < Math.hypot(p[0] - c[0], p[1] - c[1]) * 1.05
      ) {
        if (!blast) boom();
        return wake();
      }
    }
    let best = -1,
      bd = 26;
    if (last.sun[2] < -0.1)
      for (let i = 0; i < 900; i++) {
        const p = project(last, eqTo(last, i));
        if (!p) continue;
        const d = Math.hypot(p[0] - x, p[1] - y) + STARS[i][2] * 1.5;
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
    if (best < 0) {
      from = null;
      const K = fovAt(last.fov),
        v = app(
          flip(last.cam),
          toDir(((x / canvas.clientWidth) * 2 - 1) * K * asp, (1 - (y / canvas.clientHeight) * 2) * K),
        );
      if (v[2] > 0.1) shoot(v);
      redraw();
      return wake();
    }
    if (from === best) from = null;
    else {
      if (from != null) {
        const k = joined.findIndex(([a, b]) => (a === from && b === best) || (a === best && b === from));
        k < 0 ? joined.push([from, best]) : joined.splice(k, 1);
        try {
          localStorage.setItem(mineKey, JSON.stringify(joined));
        } catch {}
      }
      from = best;
    }
    redraw();
    wake();
  }
  const listen = () => {
    addEventListener(
      'pointermove',
      (e) => {
        pt.x = e.clientX;
        pt.y = e.clientY;
        pt.on = 1;
        pt.at = t;
        const d = pt.down;
        if (!d) return;
        const dx = e.clientX - d.x,
          dy = e.clientY - d.y;
        d.far += Math.abs(dx) + Math.abs(dy);
        d.x = e.clientX;
        d.y = e.clientY;
        if (d.far < 6) return;
        root.classList.add('turning');
        idle = 0;
        const k = (2 * fovAt(last.fov)) / canvas.clientHeight / rad,
          side = mod(last.az, 360) > 90 && mod(last.az, 360) < 270 ? 1 : -1,
          h = dx * k * side * 1.15;
        hand += h;
        vel = clamp(vel * 0.6 + h * 9, -40, 40);
        if (e.pointerType === 'mouse') tiltTo = clamp(tiltTo + dy * k, -26, 44);
        wake();
      },
      { passive: true },
    );
    addEventListener(
      'pointerdown',
      (e) => {
        if (
          band ||
          e.button ||
          e.target.closest?.('a,button,input,label' + (e.pointerType === 'mouse' ? ',p,li,h2,h3' : ''))
        )
          return;
        pt.down = { x: e.clientX, y: e.clientY, far: 0, words: !!e.target.closest?.('p,li,h2,h3') };
        vel = 0;
        pt.x = e.clientX;
        pt.y = e.clientY;
      },
      { passive: true },
    );
    const up = (e) => {
      const d = pt.down;
      pt.down = null;
      root.classList.remove('turning');
      if (d && !d.words && d.far < 6 && e.type === 'pointerup') tap(e.clientX, e.clientY);
      if (e.pointerType !== 'mouse') pt.at = t - 2;
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    document.addEventListener('pointerleave', () => (pt.on = 0));
    dial?.addEventListener('input', () => {
      const s = last.src,
        z = new Date(s.ms + s.zone * 6e4),
        base = mod(z.getUTCHours() * 60 + z.getUTCMinutes() - 720, 1440);
      hand = ((+dial.value - base) / 60) * 15.041;
      vel = 0;
      idle = 0;
      wake();
    });
    $$('[data-turn]').forEach((e) => {
      const to = () => {
          const s = S[stops.indexOf(e.closest('[data-at]'))];
          turn = { ...scene(e.dataset.turn, s.lat, s.lon), place: s.place, on: true };
          if (still) turnK = 1;
          wake();
        },
        off = () => {
          if (turn) turn.on = false;
          if (still) {
            turnK = 0;
            turn = null;
          }
          wake();
        };
      e.addEventListener('pointerenter', to);
      e.addEventListener('focusin', to);
      e.addEventListener('pointerleave', off);
      e.addEventListener('focusout', off);
    });
    $$('[data-clear]').forEach((b) =>
      b.addEventListener('click', () => {
        joined.length = 0;
        from = null;
        try {
          localStorage.removeItem(mineKey);
        } catch {}
        redraw();
        wake();
      }),
    );
  };

  /* ---------- start ---------- */
  let tick = 0,
    slow = 0,
    told = 0;
  const frame = (n) => {
    const raw = Math.max(0, n - tick) / 1000;
    tick = n;
    if (!(band && scrollY > canvas.clientHeight)) {
      advance(Math.min(0.05, raw));
      draw();
      if ((told += raw) > 0.12) {
        told = 0;
        tell();
      }
      if (!document.hidden && raw < 1.5) {
        slow = raw > 1 / 38 ? slow + Math.min(raw, 0.4) : Math.max(0, slow - raw * 0.5);
        if (slow > 1.2 && scale > 0.4) {
          scale = Math.max(0.4, scale * 0.8);
          slow = -0.8;
          fit();
          draw();
        }
      }
    }
    requestAnimationFrame(frame);
  };
  const ready = () => {
    made.forEach(look);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, mwG);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mwT, 0);
    gl.viewport(0, 0, MW, MW / 4);
    gl.bindVertexArray(quad);
    use(milk, { uG: 0, uRes: [MW, MW / 4], uK: 1 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    {
      const o = [],
        c = unit(270, 90 - EPS),
        e = unit(0, 90),
        A = about(c, 5);
      let p = e;
      const all = [p];
      for (let i = 0; i < 72; i++) all.push((p = app(A, p)));
      for (let i = 1; i < all.length; i++) put(o, all[i - 1], all[i], [0, 0, 0, 0], GR.pole, 0, 1);
      const more = new Float32Array([...segs, ...o]);
      gl.bindBuffer(gl.ARRAY_BUFFER, figB);
      gl.bufferData(gl.ARRAY_BUFFER, more, gl.STATIC_DRAW);
      figAll = more.length / 13;
    }
    fit();
    if (band) fronts.hill = 160;
    const plan = [...new Set(S.map((s) => s.land))];
    soil.later = () => {
      if (still || band) draw();
    };
    const fetchAll = plan.reduce(
      (p, k) => p.then(() => soil.want(k, k === 'hill' && !band ? seats() : {})),
      Promise.resolve(),
    );
    if (!band) dress('name');
    redraw();
    mixed = pinned || still ? 1 : 0;
    for (let i = 0; i < 3; i++) advance(0.05);
    draw();
    tell();
    root.classList.add('lit');
    if (!band)
      import('./plates.js').then((m) => {
        plates = m;
        const todo = [...new Set(S.map((s) => s.fig).filter(Boolean))];
        const next = () => {
          const f = todo.shift();
          if (!f) return;
          inkOf(f);
          if (still && !pinned) draw();
          setTimeout(next, 120);
        };
        if (pinned) while (todo.length) inkOf(todo.shift());
        else setTimeout(next, 900);
      });
    let wide = innerWidth,
      seenAt = scrollY;
    addEventListener(
      'scroll',
      () => {
        if (innerWidth === wide) seenAt = scrollY;
      },
      { passive: true },
    );
    addEventListener('resize', () => {
      const old = tops,
        i = Math.max(
          0,
          old.findLastIndex((y) => y <= seenAt + 1),
        ),
        long = (old[i + 1] ?? old[i] + innerHeight) - old[i],
        part = (seenAt - old[i]) / (long || 1);
      if (fit()) {
        if (innerWidth !== wide && !band && !pinned) {
          wide = innerWidth;
          scrollTo({
            top: (seenAt = tops[i] + part * ((tops[i + 1] ?? tops[i] + innerHeight) - tops[i])),
            behavior: 'instant',
          });
        }
        if (still || pinned) advance(0.016);
        draw();
      }
    });
    document.fonts?.ready.then(() => {
      measure();
      tops = stops.map((s) => s.getBoundingClientRect().top + scrollY);
    });
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      root.classList.remove('lit');
    });
    canvas.addEventListener('webglcontextrestored', () => location.reload());
    if (pinned) {
      canvas.style.transition = 'none';
      window.world = {
        set focus(id) {
          focus = F.find((f) => f.id === id);
          hover = 1e9;
        },
        run: (n) => {
          for (let i = 0; i < n; i++) advance(0.05);
          draw();
          tell();
        },
        nova: (s) => {
          nova = t - s;
        },
        boom,
        hand: (h) => {
          hand = h;
          idle = -99;
        },
        trail: (d) => {
          S.forEach((s) => (s.trail = d));
        },
        joined,
        redraw,
      };
      window.photograph = (v, w = 20) => {
        pin = v;
        scrollTo({
          top: tops[Math.min(stops.length - 1, Math.floor(v))] + innerHeight * 0.12,
          behavior: 'instant',
        });
        advance.next = 0;
        focus = null;
        world.run(w);
        return [0, 0];
      };
      listen();
      Promise.all([fetchAll, import('./plates.js')]).then(() => {
        photograph(pin, 30);
        document.title += ' ready';
      });
      return;
    }
    listen();
    if (still) {
      let q = 0;
      addEventListener(
        'scroll',
        () => {
          cancelAnimationFrame(q);
          q = requestAnimationFrame(() => {
            advance(0.05);
            advance(0.05);
            draw();
            tell();
          });
        },
        { passive: true },
      );
      return;
    }
    if (band) {
      setInterval(() => {
        if (!document.hidden && scrollY < canvas.clientHeight) {
          advance(0.05);
          draw();
        }
      }, 1000);
      return;
    }
    tick = performance.now();
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => (tick = performance.now()));
  };
  let figAll = figN;
  ready();
}
const go = () => {
  if (!innerWidth || !innerHeight || !canvas.clientHeight)
    return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    console.info('The sky could not start, so the page is showing its chart.', String(e).slice(0, 1200));
    root.classList.remove('js', 'lit');
  }
};
go();
