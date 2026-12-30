/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the city is made of. Every surface is worked out by a shader once, then worn down by the same rain, moss and starlight.
import * as T from './kit/three.min.js';
import { stuff } from './kit/look.js';
import { tiler } from './tiles.js';

export const U = {
  uWake: { value: 0 },
  uWave: { value: 0 },
  uFeed: { value: 0 },
  uTime: { value: 0 },
  uWalk: { value: 0 },
  uPulse: { value: new T.Vector4(-99, -99, -99, -99) },
  uLamp: { value: 0 },
  uFill: { value: 999 }, // up to what height that fire is let in, in metres: see kindle.js
  uGate: { value: 0 }, // how much of the star's fire comes through the glass in the name, while you stand outside
};

/* the bricklayer's rows: q is the place in blocks, f inside one, r three numbers for it, j the distance to its edge */
const ROWS = (x, y, w, h, skew = 0.21) =>
  `vec2 q=p*vec2(${x}.,${y}.);float row=floor(q.y);q.x+=.5*mod(row,2.)+${skew}*sin(row*2.4);vec2 bc=vec2(mod(floor(q.x),${x}.),row),f=fract(q);vec3 r=h23(bc+3.);vec2 ed=min(f,1.-f)*vec2(${w},${h});float j=min(ed.x,ed.y);`;
// the city's own ornament: a star in its rings, over and over
const ORN = `float st8(vec2 g,float R){g=abs(g);if(g.y>g.x)g=g.yx;float a=max(g.x,(g.x+g.y)*.7071);return a-R;}
float khat(vec2 g,float R){vec2 a=abs(g),b=abs(vec2(g.x+g.y,g.x-g.y)*.7071);return min(max(a.x,a.y),max(b.x,b.y))-R;}`;

const T_ = {
  sand: [
    1024,
    ROWS(4, 8, 1.5, 0.75) +
      'j+=.05*(tf(p,20.)-.5);float e=smoothstep(.004,.05,j);h=.0052*e*(.7+.5*r.x)+.006*(tf(p,9.)-.5)+.0028*(tf(p,36.)-.5);h-=.004*smoothstep(.6,.74,tf(p+.2,14.));h-=.0014*smoothstep(.64,.7,tn(p*vec2(1.,3.)*30.,90.));id=vec3(r.x,r.y,e);',
    'c=mix(vec3(.50,.345,.195),vec3(.66,.50,.32),id.x);c=mix(c,vec3(.56,.30,.17),.4*step(.78,id.y));c*=.74+.52*tf(p,18.);c*=.9+.2*tn(p*260.,260.);c*=mix(.42,1.,id.z);rough=.94;',
  ],
  pale: [
    1024,
    ROWS(3, 6, 2, 1, 0.3) +
      'float e=smoothstep(.002,.03,j+.02*(tf(p,24.)-.5));h=.0036*e+.0045*(tf(p,7.)-.5)+.0016*(tf(p,44.)-.5);h-=.0034*smoothstep(.62,.76,tf(p+.4,11.));id=vec3(r.x,r.y,e);',
    'float v=abs(tf(p+.1*tf(p,5.),6.)-.5);c=mix(vec3(.60,.565,.49),vec3(.75,.715,.64),id.x);c=mix(c,vec3(.42,.40,.37),.5*smoothstep(.05,.0,v));c*=.82+.36*tf(p,15.);c*=mix(.45,1.,id.z);rough=.7;',
  ],
  conc: [
    1024,
    'float b=p.y*20.,r=h11(floor(b)+7.),f=fract(b),e=min(f,1.-f)/20.;h=.0022*(r-.5)+.0014*smoothstep(0.,.0024,e)+.0011*(tn(vec2(p.x*7.+r*7.,p.y*180.),7.)-.5)+.0040*(tf(p,6.)-.5);vec2 q=p*vec2(3.,4.);vec2 t=(fract(q)-.5)/vec2(3.,4.);float o=length(t);h-=.004*smoothstep(.0052,.004,o);h-=.0035*smoothstep(.67,.8,tf(p+.6,13.));id=vec3(r,smoothstep(.0052,.004,o),tf(p,7.));',
    'c=vec3(.40,.385,.355)*(.78+.32*id.x);c*=.72+.56*tf(p,9.);c*=1.-.55*id.y;c=mix(c,vec3(.34,.17,.075),.55*smoothstep(.62,.78,tf(p*vec2(1.,1.)+.3,8.)));c*=.92+.16*tn(p*300.,300.);rough=.92;',
  ],
  brick: [
    512,
    ROWS(6, 18, 0.5, 0.16, 0.13) +
      'float e=smoothstep(.004,.022,j+.01*(tf(p,30.)-.5));h=.0042*e*(.5+r.x)+.0022*(tf(p,30.)-.5);id=vec3(r.x,r.y,e);',
    'c=mix(vec3(.36,.125,.062),vec3(.55,.25,.125),id.x);c=mix(c,vec3(.62,.42,.22),step(.8,id.y)*.7);c=mix(vec3(.44,.38,.30),c,id.z);c*=.7+.6*tf(p,16.);rough=.92;',
  ],
  // glazed tile, laid in eight-pointed stars; every piece sits a little crooked, so the light breaks on it
  zell: [
    1024,
    'vec2 q=p*6.,g=fract(q)-.5,k=floor(q);float s=khat(g,.34),d=abs(s);float s2=khat(g,.17);d=min(d,abs(s2));vec2 g2=fract(q+.5)-.5;float s3=khat(g2,.10);d=min(d,abs(s3));float part=s2<0.?0.:s<0.?1.:s3<0.?2.:3.;float sec=part==1.||part==3.?floor((atan(g.y,g.x)+3.1416)/.7854+.5):0.;if(part==1.){float a=atan(g.y,g.x)+.3927;a=abs(mod(a,.7854)-.3927);d=min(d,length(g)*sin(max(.3927-a,0.)));}vec3 r=h23(mod(k+(part>1.5?floor(fract(q)+.5):vec2(0.)),6.)+part*17.+sec*3.1);float e=smoothstep(.004,.020,d);float lost=step(.955,r.z)*step(.5,part);h=.0030*e+dot(g,r.xy-.5)*.010*e-lost*.008;id=vec3(part/4.+.05,r.x,lost>0.?0.:e);',
    'float k=floor(id.x*4.);vec3 A=vec3(.015,.075,.24),B=vec3(.02,.30,.34),C=vec3(.74,.66,.48),D=vec3(.62,.27,.04);c=k<.5?D:k<1.5?mix(A,B,step(.35,id.y)):k<2.5?A*1.1:C;c*=.72+.5*id.y;c=mix(vec3(.42,.36,.27),c,id.z);c*=.88+.24*tf(p,30.);rough=mix(.9,.13+.12*id.y,id.z);',
    ORN,
  ],
  // broken tile set in mortar, for the letters
  shard: [
    1024,
    'vec3 k=cells(p,15.);float e=smoothstep(.03,.085,k.x);vec2 g=fract(p*15.)-.5;h=.0030*e+dot(g,h23(vec2(k.z*91.,k.z*37.)).xy-.5)*.0048*e;id=vec3(k.z,h11(k.z*77.),e);',
    'vec3 A=vec3(.010,.045,.20),B=vec3(.012,.19,.33),C=vec3(.03,.38,.40),D=vec3(.80,.50,.10);c=mix(A,B,smoothstep(.2,.6,id.x));c=mix(c,C,smoothstep(.66,.8,id.x));c=mix(c,D,step(.94,id.y));c*=.75+.5*id.y;c=mix(vec3(.26,.22,.17),c,id.z);rough=mix(.9,.10+.12*id.y,id.z);',
  ],
  // relief cut into stone: rings, rays and a running stair
  carve: [
    1024,
    'vec2 q=p*4.,g=fract(q)-.5;float r=length(g),a=atan(g.y,g.x);float d=abs(r-.40)-.028;d=min(d,abs(r-.12)-.022);float ray=abs(fract(a*8./6.2832)-.5)/8.*6.2832*r;d=min(d,max(ray-.022*smoothstep(.10,.34,r)-.006,max(.16-r,r-.355)));vec2 c2=abs(fract(q+.5)-.5);float dia=c2.x+c2.y;d=min(d,abs(dia-.17)-.02);d=min(d,dia-.07);vec2 bb=min(fract(q),1.-fract(q));d=min(d,max(abs(max(abs(g.x),abs(g.y))-.48)-.012,.18-dia));h=.0085*smoothstep(.018,-.012,d+.018*(tf(p,24.)-.5))+.004*(tf(p,12.)-.5)+.0016*(tf(p,50.)-.5);h-=.005*smoothstep(.6,.76,tf(p+.7,9.));id=vec3(smoothstep(.02,-.01,d),tf(p,6.),0.);',
    'c=mix(vec3(.36,.24,.135),vec3(.68,.53,.35),id.x);c*=.74+.5*tf(p,14.);c*=.92+.16*tn(p*280.,280.);rough=.92;',
    ORN,
  ],
  roof: [
    512,
    'vec2 q=p*vec2(8.,6.);float f=fract(q.x)-.5,row=fract(q.y);vec3 r=h23(mod(floor(q),vec2(8.,6.))+5.);h=.030*sqrt(max(.0,.25-f*f))*(1.-.18*row)-.010*row-.006*smoothstep(.93,1.,row)+.002*(tf(p,20.)-.5)-.02*step(.965,r.z);id=vec3(r.x,r.y,row);',
    'c=mix(vec3(.03,.13,.10),vec3(.05,.22,.20),id.x);c=mix(c,vec3(.30,.16,.05),step(.86,id.y)*.8);c*=.6+.8*tf(p,12.);c=mix(c,vec3(.06,.075,.02),.7*smoothstep(.5,.72,tf(p+.3,7.)));rough=.34+.4*tf(p,9.);',
  ],
  wood: [
    512,
    'vec2 q=vec2(p.x*8.,p.y);float k=floor(q.x);vec3 r=h23(vec2(k,2.));float f=min(fract(q.x),1.-fract(q.x));h=.006*smoothstep(0.,.05,f)+.003*(tn(vec2(p.x*90.,p.y*5.+r.x*5.),90.)-.5)+.003*(tf(p,6.)-.5);id=vec3(r.x,tn(vec2(p.x*120.,p.y*6.),120.),smoothstep(0.,.06,f));',
    'c=mix(vec3(.12,.07,.042),vec3(.25,.165,.10),id.y)*(.7+.6*id.x);c=mix(c,vec3(.27,.255,.225),.55*tf(p,5.));c*=mix(.3,1.,id.z);rough=.88;',
  ],
  iron: [
    512,
    'float s=smoothstep(.44,.56,tf(p,9.));h=.0032*s+.0025*(tf(p,30.)-.5);id=vec3(s,tf(p,24.),0.);',
    'c=mix(mix(vec3(.11,.042,.018),vec3(.30,.115,.035),id.y),vec3(.075,.17,.15)*(.7+.5*id.y),id.x);rough=mix(.95,.48,id.x);',
  ],
  gold: [
    512,
    'float s=smoothstep(.70,.64,tf(p,11.));h=.0016*(tf(p,28.)-.5)+.0014*s+.0030*(tf(p,5.)-.5);id=vec3(s,tf(p,40.),0.);',
    'c=mix(vec3(.17,.05,.025),vec3(.93,.60,.20)*(.8+.3*id.y),id.x);rough=mix(.9,.26+.25*id.y,id.x);',
  ],
  verd: [
    512,
    'h=.003*(tf(p,16.)-.5)+.002*(tn(vec2(p.x*60.,p.y*4.),60.)-.5);id=vec3(tf(p,7.),tn(vec2(p.x*50.,p.y*3.),50.),0.);',
    'c=mix(vec3(.10,.27,.215),vec3(.26,.47,.38),id.x);c=mix(c,vec3(.14,.075,.035),smoothstep(.55,.8,id.y)*.8);rough=.72;',
  ],
  black: [
    1024,
    'h=.0022*(tf(p,10.)-.5)+.0012*(tf(p,60.)-.5);h-=.0030*smoothstep(.66,.8,tf(p+.3,17.));id=vec3(tf(p,14.),tn(p*340.,340.),smoothstep(.66,.8,tf(p+.3,17.)));',
    'c=mix(vec3(.012,.013,.017),vec3(.03,.031,.036),id.x);c+=.05*step(.985,id.y);c=mix(c,vec3(.10,.095,.09),id.z);rough=mix(.34,.85,max(id.z,.35*id.x));',
  ],
  mud: [
    1024,
    'h=.006*(tf(p,6.)-.5)+.0032*(tf(p,24.)-.5)+.0012*(tn(p*vec2(90.,60.),30.)-.5);float ck=abs(tf(p+.1*tf(p,9.),7.)-.5);h-=.004*smoothstep(.022,.0,ck);float ln=abs(fract(p.y*7.+.08*tf(p,5.))-.5);h-=.0018*smoothstep(.06,.0,ln);id=vec3(tf(p,8.),smoothstep(.022,.0,ck),tn(vec2(p.x*170.,p.y*60.),20.));',
    'c=mix(vec3(.33,.205,.12),vec3(.55,.385,.24),id.x);c*=.78+.4*tf(p,21.);c*=1.-.5*id.y;c=mix(c,vec3(.70,.56,.34),.35*step(.86,id.z));rough=.96;',
  ],
  bark: [
    512,
    'float g=tn(vec2(p.x*22.+3.*tf(p*vec2(1.,1.),4.),p.y*3.),22.);h=.016*abs(g-.5)+.006*(tf(p,16.)-.5);id=vec3(g,tf(p,8.),0.);',
    'c=mix(vec3(.13,.10,.072),vec3(.33,.285,.225),smoothstep(.0,.35,abs(id.x-.5)*2.)*.6+.4*id.y);c*=.7+.5*tf(p,30.);rough=.95;',
  ],
  // big worn flags with grit and moss between them
  flags: [
    1024,
    'vec3 k=cells(p,6.);float e=smoothstep(.015,.075,k.x+.03*(tf(p,24.)-.5));vec2 g=fract(p*6.)-.5;h=.0075*e+dot(g,h23(vec2(k.z*71.,k.z*13.)).xy-.5)*.006*e+.0032*(tf(p,20.)-.5);vec3 gi=vec3(0.);float hg=.001;grains(p,60.,.8,.42,.3,hg,gi);h=max(h,hg*.7);id=vec3(k.z,gi.x,e);',
    'c=mix(vec3(.30,.235,.165),vec3(.47,.395,.30),id.x);c*=.7+.55*tf(p,17.);c=mix(vec3(.11,.095,.055)*(.7+.8*id.y),c,id.z);c=mix(c,vec3(.07,.09,.022),.75*(1.-id.z)*smoothstep(.35,.6,tf(p,8.)));rough=.93;',
  ],
};

/* rain, moss, damp and the light that comes back. "sea" is how high the water stands */
const HEAD =
  'uniform float uWake,uWave,uFeed,uTime,uWalk,uLamp,uGate,uFill;uniform vec4 uPulse;float fbn(vec3 p){return wn(p)*.55+wn(p*2.1+3.)*.3+wn(p*4.3+7.)*.15;}float lit(vec3 W){float d=length(W.xz);return uWake*smoothstep(uWave+14.,uWave-6.,d);}float crest(vec3 W){float d=length(W.xz)-uWave;return uWake*step(uWave,850.)*exp(-d*d*.011);}';
const WEAR = (moss = 1, grime = 1) => {
  const num = (v) => (typeof v === 'number' ? v.toFixed(2) : v);
  return `{float cq=abs(fbn(vec3(W.x*.30,W.y*.075,W.z*.30)+vec3(wn(W*.8)*.22,0.,wn(W*.7)*.2))-.5),cw=wn(W*.11+9.);float ck=smoothstep(.0042,.0008,cq)*smoothstep(.52,.68,cw);c*=1.-.82*ck;rough=mix(rough,1.,ck);c*=mix(vec3(1.),vec3(.62,.60,.62),smoothstep(.50,.78,wn(W*.17+3.)*.7+.3*wn(W*.6))*.75);}float up=smoothstep(.35,.9,G.y),n1=fbn(W*.45),n2=wn(W*2.3);
{float s=wn(vec3((W.x+W.z)*1.6,W.y*.13,W.x*.2))*.6+.4*wn(vec3((W.x-W.z)*4.1,W.y*.22,9.));c*=mix(1.,.50,${num(grime)}*(1.-up)*smoothstep(.44,.80,s));c*=mix(1.,.80+.4*n1,.8);
float damp=smoothstep(3.2,.0,W.y+1.6*(n1-.5)*2.);c=mix(c,c*vec3(.42,.42,.32)+vec3(.006,.009,.002),damp*.85);rough=mix(rough,.42,damp*.6*step(W.y,.9));
float ms=smoothstep(.50,.66,n1*.62+n2*.30+up*.24-.06)*mix(.10,1.,up)+.55*smoothstep(.62,.8,n1)*damp;ms=clamp(ms*${num(moss)},0.,1.);vec3 mc=mix(vec3(.028,.043,.008),vec3(.11,.135,.026),wn(W*7.)*.7+.3*n2);c=mix(c,mc*(.6+.8*h),ms);rough=mix(rough,1.,ms);n=normalize(n+(vec3(wn(W*13.),wn(W*13.+5.),wn(W*13.+9.))-.5)*.9*ms);}`;
};

// far houses: each is broken off at its own height, and green has got into the walls
const FAR = `if(vK>0.){float bk=wn(floor(W*vec3(.55,1.3,.55))*.23+vK*40.),lim=mix(9.,96.,fract(vK*7.31));if(W.y+(bk-.5)*26.>lim)discard;float iv=fbn(W*vec3(.12,.07,.12)+vK*9.)+.30*(wn(W*2.6)-.5);iv=smoothstep(.56,.66,iv+.16*smoothstep(12.,0.,W.y));vec3 ic=mix(vec3(.022,.038,.008),vec3(.12,.16,.035),wn(W*3.7));c=mix(c,ic,iv);rough=mix(rough,.9,iv);if(!gl_FrontFacing)c*=.35;}`;
export function surfaces(w) {
  const paint = tiler(w.look),
    get = (k) => {
      const [size, height, colour, head] = T_[k];
      return paint.tile(k, { size: w.phone ? 512 : size, height, colour, head });
    };
  const S = (tile, o = {}) =>
    stuff(get(tile), {
      vary: 0.28,
      head: HEAD,
      uniforms: U,
      key: 'r' + tile,
      ...o,
      extra: (o.plain ? '' : WEAR(o.moss, o.grime)) + (o.extra || '') + (o.far ? FAR : ''),
    });
  // a window: dark, until the light gets there
  const WIN =
    'if(vT.x>900.){float k=lit(W),fl=.75+.25*sin(uTime*1.7+vT.y*50.);c=vec3(.012,.012,.016);rough=.25;o=1.;n=normalize(G);glow+=mix(vec3(1.9,.80,.24),vec3(1.5,1.05,.62),fract(vT.y*7.))*k*fl*(1.+3.*crest(W))*step(.22,fract(vT.y*13.7));}';
  // most stones are one shader with different numbers in it, so the graphics card has a third of the work to do before the first picture
  const NUM = 'uniform float uS,uV;uniform vec2 uMg;uniform vec3 uGa,uGb,uGc;',
    LIT =
      'glow+=c*vec3(1.9,1.02,.42)*crest(W)+(c*uGa+uGb*mix(1.,h,uGc.y))*max(lit(W),uFeed*uGc.x);glow+=mix(c*vec3(1.5,1.7,1.6),vec3(1.6,.50,.07)*(.5+2.4*dot(c,vec3(.3,.5,.2))),smoothstep(24.,8.,length(vec2(W.x*.5,W.y-9.))))*uGate*uGc.z*smoothstep(uFill+.7,uFill-.7,W.y);',
    v3 = (a = [0, 0, 0]) => ({ value: new T.Vector3(...a) }),
    shared = (
      tile,
      {
        scale,
        map = 'tri',
        metal = 0,
        moss = 1,
        grime = 1,
        vary = 0.28,
        side = T.FrontSide,
        far = 0,
        shine = {},
      },
    ) => {
      const m = stuff(get(tile), {
          map,
          scale: 0.5123,
          vary: 0.7321,
          side,
          head: HEAD + NUM,
          key: 'stone' + far,
          uniforms: {
            ...U,
            uS: { value: scale },
            uV: { value: vary },
            uMg: { value: new T.Vector2(moss, grime) },
            uGa: v3(shine.c),
            uGb: v3(shine.add),
            uGc: { value: new T.Vector3(shine.fed || 0, shine.high || 0, shine.gate || 0) },
          },
          extra: WEAR('uMg.x', 'uMg.y') + WIN + LIT + (far ? FAR : ''),
        }),
        first = m.onBeforeCompile;
      m.metalness = metal;
      m.onBeforeCompile = (sh, r) => {
        first(sh, r);
        sh.fragmentShader = sh.fragmentShader
          .replaceAll('0.5123', 'uS')
          .replaceAll('0.4611', 'uS*.9')
          .replaceAll('0.7321', 'uV');
      };
      return m;
    };
  const gilt = { add: [0.1, 0.062, 0.022], fed: 1 },
    out = {
      sand: shared('sand', { scale: 1 / 6 }),
      pale: shared('pale', { scale: 1 / 6 }),
      conc: shared('conc', { scale: 1 / 5 }),
      brick: shared('brick', { scale: 1 / 3 }),
      mud: shared('mud', { scale: 1 / 6, moss: 0.5 }),
      zell: shared('zell', { scale: 1 / 4, moss: 0.5, grime: 0.35, shine: { c: [0.05, 0.045, 0.035] } }),
      zellU: shared('zell', { scale: 1, map: 'uv', moss: 0.4, grime: 0.35 }),
      shard: shared('shard', {
        scale: 1 / 3.2,
        moss: 0.25,
        grime: 0.3,
        vary: 0.2,
        shine: { c: [3.36, 3.15, 2.52], add: [0.021, 0.21, 0.252], fed: 0.75, high: 1, gate: 1 },
      }),
      carve: shared('carve', { scale: 1 / 4 }),
      carveU: shared('carve', { scale: 1, map: 'uv', moss: 0.8 }),
      roof: shared('roof', { scale: 1 / 2, map: 'uv', moss: 0.55, grime: 0.3 }),
      wood: shared('wood', { scale: 1 / 2, moss: 0.6 }),
      iron: shared('iron', { scale: 1 / 1.6, moss: 0.35, grime: 0.4 }),
      gold: shared('gold', { scale: 1 / 1.5, metal: 1, moss: 0.15, grime: 0.25, shine: gilt }),
      verd: shared('verd', { scale: 1 / 3, metal: 0.25, moss: 0.4 }),
      black: shared('black', { scale: 1 / 2.4, moss: 0.3, grime: 0.2 }),
      slab: S('black', {
        scale: 1 / 2.4,
        plain: 1,
        key: 'slab',
        extra:
          'float e1=smoothstep(.74,.92,wn(W*1.9)*.6+wn(W*7.)*.4);c=mix(c,vec3(.045,.05,.02),e1*.35)*.42;rough=max(rough,.5);',
      }),
      bark: shared('bark', { scale: 1 / 2.2, moss: 1.1, grime: 0.4 }),
      flags: S('flags', { map: 'flat', scale: 1 / 7, moss: 0.8 }),
      flagsT: shared('flags', { scale: 1 / 7, moss: 0.7 }),
      sheet: shared('iron', { scale: 1 / 1.6, moss: 0.2, grime: 0.5, side: T.DoubleSide }),
      lamp: S('gold', {
        scale: 1,
        plain: 1,
        key: 'lamp',
        extra:
          'c=vec3(.10,.12,.10);rough=.12;o=1.;n=normalize(G);{float k=lit(W);glow+=vec3(4.2,2.3,.85)*k*(.8+.2*sin(uTime*3.+W.x*9.+W.z));}',
      }),
      dark: new T.MeshStandardMaterial({ color: '#07070a', roughness: 0.9 }),
      line: S('gold', {
        scale: 1 / 1.5,
        metal: 1,
        moss: 0,
        grime: 0.15,
        key: 'line',
        extra:
          'float on=smoothstep(uWalk-7.,uWalk+1.,W.z+abs(W.x)*.2),pu=pow(.5+.5*sin(W.z*.42+uTime*5.5),7.);glow+=mix(vec3(.10,.95,.80),vec3(1.5,.85,.32),max(uWake,uFeed))*(on*(.30+1.9*pu)+lit(W)*.5);',
      }),
      glass: new T.MeshPhysicalMaterial({
        color: '#8fb9a4',
        roughness: 0.14,
        metalness: 0,
        transparent: true,
        opacity: 0.3,
        side: T.DoubleSide,
        depthWrite: false,
        envMapIntensity: 1.7,
        emissive: '#7d6a3a',
        emissiveIntensity: 0.55,
      }),
    };
  const away = {
      gold: { scale: 1 / 1.5, metal: 1, moss: 0.15 },
      verd: { scale: 1 / 3, metal: 0.25, moss: 0.4 },
      roof: { scale: 1 / 2, map: 'uv', moss: 0.9 },
      conc: { scale: 1 / 5 },
      brick: { scale: 1 / 3 },
      wood: { scale: 1 / 2 },
      zell: { scale: 1 / 4 },
    },
    M2 = {};
  out.paint = paint;
  out.far = (k) => (M2[k] ||= shared(k, { scale: 1 / 6, ...away[k], far: 1, side: T.DoubleSide }));
  return out;
}
export { HEAD, WEAR };
