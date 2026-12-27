/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The chisel. Turns the cutting instructions into depth, then lays the signs out on the wheels, the lintel and the stela.
import * as T from './kit/three.min.js';
import { LIST, CELL } from './signs.js';
export const COLS = 10,
  ROWS = 8;
// one day moves both rims by the same amount, so the wheels have to be 260 to 365
export const RH = 2.6,
  RT = (RH * 260) / 365,
  RELIEF = 0.17,
  TOOTH = 0.066;
export const RING = [0, 0.655, 1.135, 1.7]; // the 260 day wheel in three stones: middle and numbers, day signs, the toothed rim. RING[1] to RING[2] is numbers
const SHAPE = { b: 0, e: 1, l: 2, a: 3, f: 4, c: 3, s: 2 },
  WHAT = { '+': 0, o: 1, '-': 2, x: 3 };
function pieces() {
  const box = [],
    A = [],
    B = [],
    K = [],
    add = (cell, what, sh, n) => {
      let a, b, x0, y0, x1, y1;
      const m = 9;
      if (sh === 'b' || sh === 'f') {
        const [x, y, w, h, r = 2, t = 0] = n,
          turn = sh === 'f' ? 0 : t,
          R = turn ? Math.hypot(w, h) : 0,
          X = turn ? R : w,
          Y = turn ? R : h;
        a = [x, y, w, h];
        b = [r, sh === 'f' ? n[5] : turn, 0, 0];
        [x0, y0, x1, y1] = [x - X, y - Y, x + X, y + Y];
      } else if (sh === 'e') {
        const [x, y, w, h, t = 0] = n,
          R = t ? Math.max(w, h) : 0;
        a = [x, y, w, h];
        b = [0, t, 0, 0];
        [x0, y0, x1, y1] = [x - (R || w), y - (R || h), x + (R || w), y + (R || h)];
      } else if (sh === 'l') {
        a = n.slice(0, 4);
        b = [n[4], 0, 0, 0];
        [x0, y0, x1, y1] = [
          Math.min(n[0], n[2]) - n[4],
          Math.min(n[1], n[3]) - n[4],
          Math.max(n[0], n[2]) + n[4],
          Math.max(n[1], n[3]) + n[4],
        ];
      } else {
        const [x, y, r] = n,
          full = sh === 'c',
          from = full ? 0 : n[3],
          to = full ? 360 : n[4],
          w = full ? n[3] : n[5];
        a = [x, y, r, (from + to) / 2];
        b = [(to - from) / 2, w, 0, 0];
        [x0, y0, x1, y1] = [x - r - w, y - r - w, x + r + w, y + r + w];
      }
      box.push(Math.max(-3, x0 - m), Math.max(-3, y0 - m), Math.min(103, x1 + m), Math.min(103, y1 + m));
      A.push(...a);
      B.push(...b);
      K.push(cell % COLS, Math.floor(cell / COLS), SHAPE[sh], WHAT[what]);
    };
  LIST.forEach((text, cell) => {
    for (const one of text.split(';')) {
      const t = one.trim().split(' ');
      if (t.length < 4) continue;
      const n = t.slice(1).map(Number);
      if (t[0] === 's') {
        const [x, y, r0, r1, a0, a1, w] = n,
          k = Math.max(8, Math.round(Math.abs(a1 - a0) / 22));
        let q = null;
        for (let i = 0; i <= k; i++) {
          const f = i / k,
            r = r0 + (r1 - r0) * f,
            a = ((a0 + (a1 - a0) * f) * Math.PI) / 180,
            p = [x + r * Math.cos(a), y + r * Math.sin(a)];
          if (q) add(cell, 'o', 'l', [...q, ...p, w * (1 - 0.25 * f)]);
          q = p;
        }
      } else add(cell, t[0][0], t[0][1], n);
    }
  });
  const g = new T.InstancedBufferGeometry(),
    f = (a, n) => new T.InstancedBufferAttribute(new Float32Array(a), n);
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aBox', f(box, 4));
  g.setAttribute('aA', f(A, 4));
  g.setAttribute('aB', f(B, 4));
  g.setAttribute('aK', f(K, 4));
  g.instanceCount = K.length / 4;
  return g;
}
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// every plate below is written with these: sg(cell, place 0 to 1, y up) gives how proud the stone stands there and whether it is the raised part of the sign
const HEAD = `varying vec2 vUv;uniform sampler2D tA;uniform float uLod;const float PI=3.14159265;
vec2 sg(float c,vec2 q){if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)return vec2(0.);vec2 k=vec2(mod(c,${COLS}.),floor(c/${COLS}.+.001));return textureLod(tA,(k+mix(vec2(.035),vec2(.965),q))/vec2(${COLS}.,${ROWS}.),uLod).rg;}
float bar(float d,float w){return sqrt(max(0.,1.-d*d/(w*w)));}
float bx(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// a strip of twisted cord: along, across (-1 to 1)
float rope(float u,float v){float e=1.-v*v;if(e<=0.)return 0.;float t=fract(u+v*.35)*2.-1.;return sqrt(e)*(.45+.55*sqrt(max(0.,1.-t*t)));}
float bead(vec2 q,float r){return sqrt(max(0.,1.-dot(q,q)/(r*r)));}`;
export class Chisel {
  constructor(r, { cell = 224 } = {}) {
    this.r = r;
    this.plates = new Set();
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.s = new T.Scene();
    this.s.add(this.quad);
    this.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const W = cell * COLS,
      H = cell * ROWS,
      raw = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false });
    this.blit(
      new T.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: 'void main(){gl_FragColor=vec4(-1.);}',
        depthTest: false,
      }),
      raw,
    );
    this.quad.material.dispose();
    const cut = new T.Mesh(
      pieces(),
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        side: T.DoubleSide,
        transparent: true,
        blending: T.CustomBlending,
        blendEquation: 104,
        blendSrc: T.OneFactor,
        blendDst: T.OneFactor,
        vertexShader: `attribute vec4 aBox,aA,aB,aK;varying vec2 p;varying vec4 a,b,k;void main(){p=mix(aBox.xy,aBox.zw,position.xy);a=aA;b=aB;k=aK;vec2 q=(aK.xy+vec2(.035)+vec2(p.x,100.-p.y)*.0093)/vec2(${COLS}.,${ROWS}.);gl_Position=vec4(q*2.-1.,0.,1.);}`,
        fragmentShader: `varying vec2 p;varying vec4 a,b,k;vec2 turn(vec2 q,float d){float t=radians(d),c=cos(t),s=sin(t);return vec2(c*q.x+s*q.y,-s*q.x+c*q.y);}float bx(vec2 q,vec2 h,float r){q=abs(q)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){float d;vec2 q=p-a.xy;if(k.z<.5)d=bx(turn(q,b.y),a.zw,min(b.x,min(a.z,a.w)));else if(k.z<1.5){q=turn(q,b.y);float u=length(q/a.zw),v=length(q/(a.zw*a.zw));d=v<1e-5?-min(a.z,a.w):u*(u-1.)/v;}else if(k.z<2.5){vec2 e=a.zw-a.xy;d=length(q-e*clamp(dot(q,e)/max(dot(e,e),1e-4),0.,1.))-b.x;}else if(k.z<3.5){q=turn(q,a.w);float h=radians(b.x),t=atan(q.y,q.x);d=abs(t)<h?abs(length(q)-a.z)-b.y:length(vec2(q.x,abs(q.y))-a.z*vec2(cos(h),sin(h)))-b.y;}else d=abs(bx(q,a.zw,b.x))-b.y*.5;
float v=-d*.01;gl_FragColor=k.w<.5?vec4(v,-1.,-1.,-1.):k.w<1.5?vec4(-1.,v,-1.,-1.):k.w<2.5?vec4(-1.,-1.,v,-1.):vec4(-1.,-1.,-1.,v);}`,
      }),
    );
    cut.frustumCulled = false;
    const s = new T.Scene();
    s.add(cut);
    r.setRenderTarget(raw);
    r.render(s, this.c);
    cut.geometry.dispose();
    cut.material.dispose();
    const lets = Object.values(CELL.letter),
      lo = Math.min(...lets),
      hi = Math.max(...lets);
    this.atlas = new T.WebGLRenderTarget(W, H, {
      type: T.HalfFloatType,
      format: T.RGFormat,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.lod = 0;
    // depth from distance: steep sides, a rounded top, a line cut just inside the edge of each letter
    this.blit(
      new T.ShaderMaterial({
        vertexShader: VS,
        uniforms: { t: { value: raw.texture } },
        depthTest: false,
        fragmentShader: `varying vec2 vUv;uniform sampler2D t;float dome(float d,float a,float b){return d<=0.?0.:.66*smoothstep(0.,1.,min(d/a,1.))+.34*(1.-pow(1.-min(d/b,1.),2.));}void main(){vec4 r=texture2D(t,vUv);vec2 c=floor(vUv*vec2(${COLS}.,${ROWS}.));float id=c.x+c.y*${COLS}.,h=0.,m=0.;
if(id>${lo - 0.5}&&id<${hi + 0.5}){float d=min(r.x,-r.w);h=dome(d,.030,.21);float g=(d-.062)/.0135;h-=.27*exp(-g*g)*step(0.,d);h-=.30*smoothstep(-.004,.016,r.z);h=max(h,.92*dome(r.y,.018,.05));m=smoothstep(.0,.02,d);}
else{h=.50*dome(r.x,.028,.16);float q=min(r.y,r.x+.03);h+=.50*dome(q,.020,.075);m=smoothstep(.0,.014,q);h-=.36*smoothstep(-.003,.017,r.z)*step(0.,r.x);}gl_FragColor=vec4(max(h,0.),m,0.,1.);}`,
      }),
      this.atlas,
    );
    this.quad.material.dispose();
    raw.dispose();
    r.setRenderTarget(null);
  }
  // A portrait and a landscape court use different stones. Retire all
  // the offscreen carvings as well as the meshes carrying them.
  dispose() {
    for (const p of this.plates) p.dispose();
    this.plates.clear();
    this.atlas.dispose();
    this.quad.geometry.dispose();
  }
  blit(m, to) {
    this.quad.material = m;
    this.r.setRenderTarget(to);
    this.r.render(this.s, this.c);
  }
  /* one carved surface: r how proud the stone stands in metres, g what is on it (0 bare, .5 red, 1 blue, 2 jade, 3 shell) */
  plate(w, h, body, uniforms = {}, texels = 1) {
    const t = new T.WebGLRenderTarget(w, h, {
      type: T.HalfFloatType,
      format: T.RGFormat,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    t.texture.anisotropy = 4;
    const m = new T.ShaderMaterial({
      vertexShader: VS,
      depthTest: false,
      uniforms: {
        tA: { value: this.atlas.texture },
        uLod: { value: Math.max(0, Math.log2(texels)) },
        ...uniforms,
      },
      fragmentShader: HEAD + body,
    });
    const again = () => {
      this.blit(m, t);
      this.r.setRenderTarget(null);
    };
    again();
    const plate = {
      t: t.texture,
      again,
      u: m.uniforms,
      dispose() {
        t.dispose();
        m.dispose();
      },
    };
    this.plates.add(plate);
    return plate;
  }
}
/* the two wheels. A tooth is five days; 73 of them on the year, 52 on the other, so both stand as they stood again after 18,980 days */
export const PH = 1.8 * Math.PI,
  PT = 0.2 * Math.PI,
  rim = (R, n, a, g) => {
    const c = Math.cos(n * a + g),
      s = Math.max(-1, Math.min(1, c * 1.9));
    return R + TOOTH * (1.5 * s - 0.5 * s * s * s);
  };
const RIM = `float rim(float R,float n,float a,float g){float s=clamp(cos(n*a+g)*1.9,-1.,1.);return R+${TOOTH}*(1.5*s-.5*s*s*s);}`;
export const HAAB = `${RIM}uniform float uSize;void main(){vec2 p=(vUv-.5)*uSize;float r=length(p),a=atan(p.y,p.x),h=0.,m=0.,D=mod((PI-a)/(2.*PI)*365.+.5,365.),E=rim(${RH.toFixed(4)},73.,a,${PH.toFixed(6)})-r;
if(r>2.36){float in5=fract(D/5.),d1=fract(D)-.5,arc=2.*PI*2.455/365.;h=.060*smoothstep(0.,.035,E);vec2 q=vec2(r-2.455,d1*arc);float five=step(.8,in5);h+=.022*bead(q,.0185+.0*five);h-=.030*smoothstep(.0045,.0015,abs(abs(in5-.5)-.5)*5.*arc)*step(2.42,r);m=five*step(length(q),.019)*2.;h=mix(h,.075+.03*rope(a*365./(2.*PI)/2.5,(r-2.385)/.022),step(abs(r-2.385),.022));}
else if(r>1.66){float M=floor(D/20.),span=M>17.5?5.:20.,f=(D-M*20.)/span,w=2.*PI*r*span/365.,W=2.*PI*2.0*span/365.;h=.012;vec2 q=vec2((2.335-r)/.65,f);if(span<6.){q=vec2((2.335-r)/.65,f);float s=.165;vec2 k=vec2((r-2.20)/s,(f-.5)*w/s);k=vec2(-k.x,k.y)+.5;vec2 o=sg(40.+18.,k);h+=.085*o.x;m=o.y*.5;for(int i=0;i<5;i++){vec2 e=vec2(r-2.02+float(i)*.072,(f-.5)*w);h+=.05*bead(e,.027);}}else{float s=.60;vec2 k=vec2((2.0-r)/s,(f-.5)*w/s)+.5;vec2 o=sg(40.+M,k);h+=.118*o.x;m=o.y*(mod(M,2.)<.5?.5:1.);}
float e=min(f,1.-f)*w;h=max(h,.075*smoothstep(.020,.006,e));}
else if(r>1.02){h=.030+.045*rope(a*60./(2.*PI),(r-1.635)/.024);float n=26.,f=a/(2.*PI)*n;vec2 q=vec2((r-1.05)/.55,fract(f));q.y=mod(floor(f),2.)<.5?q.y:1.-q.y;vec2 o=sg(${CELL.scroll}.,vec2(q.y,q.x));h+=.075*o.x;m=o.y*step(.55,fract(f*.5+.25))*1.;}
else{h=.05+.045*rope(a*40./(2.*PI),(r-.99)/.026);if(r<.955){vec2 o=sg(${CELL.flower}.,p/1.86+.5);h=.03+.125*o.x;m=o.y*.5;}if(r<.235){h=.14+.075*sqrt(max(0.,1.-r*r/.0552));m=2.;}else if(r<.275)h=.05;else if(r<.315){h=.14;m=3.;}}
h*=smoothstep(-.004,.012,E);gl_FragColor=vec4(h,m,0.,1.);}`;
export const TZOL = `${RIM}uniform float uSize;void main(){vec2 p=(vUv-.5)*uSize;float r=length(p),a=atan(p.y,p.x),h=0.,m=0.,E=rim(${RT.toFixed(4)},52.,a,${PT.toFixed(6)})-r;
if(r>${RING[3].toFixed(3)}){float D=mod(a/(2.*PI)*260.+.5,260.),in5=fract(D/5.),d1=fract(D)-.5,arc=2.*PI*1.752/260.;h=.060*smoothstep(0.,.035,E);vec2 q=vec2(r-1.752,d1*arc);float five=step(.8,in5);h+=.020*bead(q,.0165);h-=.030*smoothstep(.0045,.0015,abs(abs(in5-.5)-.5)*5.*arc);m=five*step(length(q),.017)*2.;}
else if(r>${RING[2].toFixed(3)}){float f=mod(a/(2.*PI)*20.,20.),n=floor(f);f=fract(f);h=.014;float w=2.*PI*r/20.,e=min(f,1.-f)*w;vec2 k=vec2((r-1.418)/.50,(f-.5)*w/.455)+.5;vec2 o=sg(20.+n,k);h+=.118*o.x;m=o.y*(mod(n,2.)<.5?1.:.5);h=max(h,.05*smoothstep(.012,.004,e));h=max(h,.07*max(smoothstep(.022,.006,abs(r-1.683)),smoothstep(.022,.006,abs(r-1.152))));}
else if(r>${RING[1].toFixed(3)}){float f=mod(a/(2.*PI)*13.,13.),n=floor(f);f=fract(f);h=.022;float w=2.*PI*r/13.,e=min(f,1.-f)*w;vec2 k=vec2((r-.895)/.45,(f-.5)*w/.45)+.5;vec2 o=sg(1.+n,k);h+=.105*o.x;m=o.y*.5;h=max(h,.055*smoothstep(.012,.004,e));h=max(h,.07*max(smoothstep(.022,.006,abs(r-1.118)),smoothstep(.022,.006,abs(r-.672))));}
else{h=.05+.04*rope(a*28./(2.*PI),(r-.625)/.024);if(r<.595){vec2 o=sg(${CELL.flower}.,p/1.16+.5);h=.03+.12*o.x;m=o.y;}if(r<.15){h=.13+.06*sqrt(max(0.,1.-r*r/.0225));m=2.;}else if(r<.18)h=.05;else if(r<.21){h=.13;m=3.;}}
h*=smoothstep(-.004,.012,E);gl_FragColor=vec4(h,m,0.,1.);}`;
/* the lintel: the name in six by two blocks, today's two signs at the ends of the second row. uDay: number, sign, number, month (they roll) */
export const LINTEL = `uniform vec2 uSize;uniform vec2 uCell,uPitch;uniform float uWord[12];uniform vec4 uDay;
vec2 roll(float base,float n,float mm,vec2 q){float f=floor(n),k=smoothstep(.6,1.,n-f);q.y+=k;if(q.y>1.){q.y-=1.;f+=1.;}return sg(base+mod(f,mm),q);}
void main(){vec2 p=(vUv-.5)*uSize;float h=0.,m=0.,E=-bx(p,uSize*.5-.02,.05);h=.150*smoothstep(0.,.04,E);float I=-bx(p,uSize*.5-.155,.07);if(I>0.)h=mix(h,.028,smoothstep(0.,.022,I));
{float d=-bx(p,uSize*.5-.088,.07);float t=(abs(p.x)/uSize.x>abs(p.y)/uSize.y?p.y:p.x);h=max(h,(.150+.02*rope(t*7.,(d-.0)/.03))*step(abs(d),.03));}
vec2 g=p/uPitch+vec2(3.,1.),c=floor(g);if(c.x>=0.&&c.x<6.&&c.y>=0.&&c.y<2.){vec2 q=(fract(g)-.5)*uPitch/uCell+.5;int i=int(c.x+(1.-c.y)*6.);float w=uWord[i];
if(w>=0.){vec2 o=sg(w,q);h=max(h,.028+.140*o.x);m=o.y*.5;}else if(w>-1.5||w>-2.5){bool month=w<-1.5;vec2 a=vec2(q.x,(q.y-.815)/.47+.5),b=vec2(q.x,q.y/.625);vec2 o=q.y>.64?(month?roll(0.,uDay.z,20.,a):roll(1.,uDay.x,13.,a)):(month?roll(40.,uDay.w,19.,b):roll(20.,uDay.y,20.,b));h=max(h,.028+.120*o.x);m=o.y;}}
gl_FragColor=vec4(h,m,0.,1.);}`;
/* the stela: the long count from the biggest unit down, a number beside each */
export const STELA = `uniform vec2 uSize;uniform float uCount[5];void main(){vec2 p=(vUv-.5)*uSize;float h=0.,m=0.,E=-bx(p,uSize*.5-.02,.09);h=.13*smoothstep(0.,.045,E);float I=-bx(p,uSize*.5-.14,.05);if(I>0.)h=mix(h,.026,smoothstep(0.,.02,I));
float top=uSize.y*.5-.17;{vec2 q=(p-vec2(0.,top-.31))/vec2(1.02,.60)+.5;vec2 o=sg(${CELL.flower}.,vec2((p.x-.0)/.60+.5,q.y));if(o.x>0.){h=max(h,.026+.12*o.x);m=o.y*.5;}for(int s=0;s<2;s++){float k=s==0?-1.:1.;vec2 e=vec2((p.x*k-.44)/.32+.5,q.y);vec2 u=sg(${CELL.scroll}.,e);if(u.x>0.){h=max(h,.026+.085*u.x);m=u.y;}}}
float H=.655,y=(top-.66-p.y)/H,i=floor(y);if(i>=0.&&i<5.){float f=1.-fract(y);int n=int(i);float v=uCount[n],a=floor(v),k=smoothstep(.6,1.,v-a),M=n==3?18.:20.;vec2 q=vec2((p.x+.335)/.60+.5,(f-.5)*H/.60+.5);
q.y+=k;if(q.y>1.){q.y-=1.;a+=1.;}a=mod(a,M);vec2 t=vec2(1.-q.y,q.x);vec2 o=sg(a,q);h=max(h,.026+.110*o.x);if(o.x>0.)m=o.y*.5;vec2 z=vec2((p.x-.315)/.62+.5,(f-.5)*H/.62+.5);o=sg(59.+i,z);h=max(h,.026+.115*o.x);if(o.x>0.)m=o.y;}
gl_FragColor=vec4(h,m,0.,1.);}`;
