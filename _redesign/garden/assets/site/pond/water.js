/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water: rings run over it, the bed shows through it, and it freezes in winter.
import * as T from '../kit/three.min.js';
import { smooth } from '../kit/shape.js';
import { V, geo, mesh } from '../kit/geo.js';
import { GLSL, stuff } from '../kit/look.js';

export const LEVEL = -0.07, // how high it stands
  SPEED = 1.25; // how fast a ring runs

/* Rings on the water, in one place for everything that feels them: the surface, the bed seen through it, the fish and the leaves */
export const WAVE = `uniform vec4 uDrop[8];uniform float uT,uIce;
vec3 wave(vec2 p){vec3 o=vec3(0.);for(int i=0;i<8;i++){vec4 d=uDrop[i];float t=uT-d.z;if(d.w<=0.||t<=0.||t>6.5)continue;vec2 e=p-d.xy;float R=length(e)+1e-3,x=${SPEED.toFixed(2)}*t-R;if(x<0.)continue;float a=d.w*exp(-t*.55-x*1.9)*smoothstep(0.,.14,x)*smoothstep(6.5,5.,t);o.x+=a*sin(x*15.);o.yz-=e/R*a*cos(x*15.)*15.;}
o.yz+=vec2(cos(p.x*2.3+p.y*1.1+uT*1.1)*.012+cos(p.x*5.1-p.y*3.+uT*1.9)*.010,cos(p.y*2.7-p.x*.8+uT*.9)*.012+cos(p.y*5.7+p.x*2.+uT*1.7)*.010);return o*(1.-uIce);}`;
// the light that waves gather into a net on the bed, and what the water takes away on the way down
export const UNDER = `uniform vec3 uSunH;float net(vec2 p,float t){mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);vec3 a=vec3(p,t)*m*.5,b=a*m*.4,c=b*m*.3;return pow(min(min(length(.5-fract(a)),length(.5-fract(b))),length(.5-fract(c))),6.)*18.;}
vec3 sunk(vec3 c,vec3 p){float d=max(0.,${LEVEL.toFixed(2)}-p.y);if(d<=0.)return c;float n=net(p.xz*.62+uSunH.xz*d,uT*.16);c*=.80+(1.-uIce)*1.5*n*smoothstep(.0,.18,d);return c*exp(-d*vec3(1.35,.50,.74))+vec3(.0015,.006,.0052)*smoothstep(0.,.6,d);}`;
export const bent = (p, k = '1.') =>
  `{vec3 q=${p};float dd=max(0.,${LEVEL.toFixed(2)}-q.y);if(dd>0.){vec2 g=wave(q.xz).yz;OFF=vec3(g.x,0.,g.y)*dd*${k};}}`;

export class Water {
  constructor(w) {
    this.w = w;
    this.drops = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0));
    this.last = 0;
    const s = w.sand.u;
    this.u = {
      uDrop: { value: this.drops },
      uT: w.time,
      uIce: { value: 0 },
      uSunH: s.uSunH,
      uSnow: s.uSnow,
      uSeas: s.uSeas,
      uLeaf: w.uLeaf,
      uPT: s.uPT,
      uPB: s.uPB,
      uSunC: { value: V() },
      uHor: { value: V() },
      uZen: { value: V() },
    };
  }
  get frozen() {
    return this.u.uIce.value > 0.5;
  }
  ring(x, z, power, delay = 0) {
    this.drops[this.last++ % 8].set(x, z, this.w.t + delay, power);
  }
  surface([a, b, c, d]) {
    const g = geo(
        [a, LEVEL, b, c, LEVEL, b, a, LEVEL, d, c, LEVEL, d],
        [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        [0, 2, 1, 1, 2, 3],
      ),
      m = mesh(g, (this.skin ||= surface(this.u)), { cast: false, receive: false });
    m.renderOrder = 3;
    return m;
  }
  bed(g) {
    return mesh(g, (this.ground ||= bed(this.w, this.u)), { cast: false });
  }
  // the sky in it is the sky of the hour
  step() {
    const { u, w } = this,
      L = w.light;
    u.uIce.value = smooth(0.1, 0.34, u.uSnow.value);
    if (!L) return;
    u.uHor.value.set(...L[5]).multiplyScalar(L[6] * 1.25);
    u.uZen.value.set(...L[4]).multiplyScalar(L[6] * 1.25);
    u.uSunC.value.set(...L[2]).multiplyScalar(L[3]);
  }
}

const surface = (u) =>
  new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader:
      'varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `${GLSL.NOISE}varying vec3 vW;uniform sampler2D uPT;uniform vec4 uPB;uniform vec3 uSunH,uSunC,uHor,uZen;uniform float uSnow,uLeaf,uSeas;${WAVE}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float cr(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=g+h23(i+g).xy-f;float d=dot(q,q);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
void main(){vec2 p=vW.xz,q=(p-uPB.xy)*uPB.zw;vec4 t=texture2D(uPT,q);float d=t.r-.5,dp=t.g*2.;if(d>.012)discard;vec3 wv=wave(p);vec2 e=vec2(.035,0.),m=p*2.1+vec2(uT*.22,uT*.13),m2=p*4.7-vec2(uT*.2,-uT*.27);float n0=vn(m)+.4*vn(m2);vec2 g=wv.yz+(1.-uIce)*vec2(vn(m+e)+.4*vn(m2+e*2.)-n0,vn(m+e.yx)+.4*vn(m2+e.yx*2.)-n0)/e.x*.020;
vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(cameraPosition-vW),R=reflect(-v,n);R.y=abs(R.y);float f=.035+.965*pow(1.-max(dot(n,v),0.),5.);
// the sky in it, and the tree that stands over it
vec3 sky=mix(uHor,uZen,pow(clamp(R.y,0.,1.),.6));vec2 o=p*.75+R.xz/max(R.y,.25)*3.2;float lv=smoothstep(.42,.60,vn(o*1.1)*.55+vn(o*3.7+uT*.05)*.30+vn(o*9.)*.15)*mix(.25,1.,uLeaf);sky=mix(sky*1.25,vec3(.05,.085,.03)*(.6+uSunC*.12),lv*.85);
float sp=pow(max(dot(R,uSunH),0.),420.)*7.+pow(max(dot(R,uSunH),0.),40.)*.16;vec3 c=sky*(f+.035+length(wv.yz)*.12)+uSunC*sp*(1.-lv*.7);
float a=.10+.34*smoothstep(.0,1.3,dp);vec3 body=mix(vec3(.030,.052,.036),vec3(.012,.040,.036),smoothstep(0.,1.2,dp));c+=body*a;a+=f;
// a bright line where it climbs the shore
c+=sky*.16*smoothstep(.03,.0,abs(d+.012));
// ice, with snow blown over it
if(uIce>.001){float k=smoothstep(.02,.10,min(cr(p*1.3+vn(p*3.)*.3),cr(p*3.1+4.)+.05)),s=0.,am=.5;vec2 sp_=p*.9+vn(p*2.3)*.5;for(int i=0;i<5;i++){s+=am*vn(sp_);sp_=mat2(1.6,1.2,-1.2,1.6)*sp_+3.7;am*=.5;}s=smoothstep(.50,.60,s+uSnow*.40-.16+smoothstep(-.45,.0,d)*.12);vec3 ic=mix(vec3(.62,.74,.80),vec3(.20,.31,.36),.55*smoothstep(0.,1.2,dp))*(.75+.5*(1.-k))*(uSunC*.10+uHor*.35);ic=mix(ic,vec3(.80,.86,.94)*(uSunC*.17+uHor*.30),s);float ia=mix(.62,.985,s);c=mix(c,ic*ia+uSunC*pow(max(dot(reflect(-v,vec3(0.,1.,0.)),uSunH),0.),30.)*.2,uIce);a=mix(a,ia,uIce);}
gl_FragColor=vec4(c,clamp(a,0.,1.));}`,
  });

function bed(w, u) {
  const tile = w.look.tile({
    size: w.phone ? 512 : 1024,
    bump: 1.2,
    dark: 1.1,
    height:
      'h=.002*tf(p,5.);grains(p,11.,.62,.62,.42,h,id);grains(p+.31,19.,.75,.62,.4,h,id);grains(p+.63,38.,.9,.6,.4,h,id);',
    colour:
      'vec3 g1=mix(vec3(.30,.27,.22),vec3(.55,.50,.42),id.x);g1=mix(g1,vec3(.20,.22,.24),step(.72,id.y));g1=mix(g1,vec3(.50,.33,.22),step(.90,id.z));c=mix(vec3(.26,.22,.15),g1,step(.0035,h));c*=.85+.3*tn(p*160.,160.);rough=.6;',
  });
  return stuff(tile, {
    map: 'flat',
    scale: 0.34,
    vary: 0.25,
    uniforms: u,
    vhead: WAVE,
    vert: `{vec3 OFF=vec3(0.);${bent('transformed', '1.5')}transformed+=OFF;}`,
    head: `uniform float uT,uIce;${UNDER}`,
    extra: `c=mix(c,vec3(.12,.13,.055)*(.6+.8*wn(W*9.)),.55*smoothstep(.45,.70,wn(W*1.3+4.)*.7+wn(W*4.)*.3));c*=mix(.40,1.,smoothstep(.30,.75,G.y));c=sunk(c*1.25,W);rough=.75;`,
    key: 'bed',
  });
}
