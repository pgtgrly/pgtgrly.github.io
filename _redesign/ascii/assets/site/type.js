// A camera that sees in letters. The place is drawn small and never shown; each cell of the page looks at its own bit of it and picks a character.
import * as T from './kit/three.min.js';

export const SX = 4,
  SY = 6,
  KIND = {
    blank: 0,
    words: 1,
    water: 2,
    grass: 3,
    leaf: 4,
    solid: 5,
    rune: 6,
    dots: 7,
    sky: 8,
    beam: 9,
    block: 10,
  },
  SLOTS = 56,
  LINES = 128;
const FONT = '"SF Mono", ui-monospace, Menlo, "Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace',
  FULL = `#version 300 es`;
export const code = (c) => {
  const k =
      {
        '’': "'",
        '‘': "'",
        '“': '"',
        '”': '"',
        '–': '-',
        '—': '-',
        '…': '.',
        'é': 'e',
        '\u00a0': ' ',
        '→': '>',
      }[c] || c,
    n = k.charCodeAt(0) - 32;
  return n < 0 || n > 94 ? 0 : n;
};
export const HASH = `float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;

const CELL = `precision highp float;precision highp int;precision highp sampler2D;layout(location=0) out vec4 o;uniform sampler2D tA,tB,tText,tLine,tOver;uniform vec2 uCells;uniform float uTime,uFront,uDusk,uRain,uAspect,uLamp;uniform vec4 uSlot[${SLOTS}];uniform vec4 uHole[8];uniform float uHoleA[8];uniform vec3 uMouse;
${HASH}
#define W ivec2(${SX},${SY})
ivec2 lim;vec4 A(ivec2 p){return texelFetch(tA,clamp(p,ivec2(0),lim),0);}vec4 B(ivec2 p){return texelFetch(tB,clamp(p,ivec2(0),lim),0);}
float dep(vec4 b){return (b.r*255.*256.+b.g*255.)/65535.*600.;}
int G(int c){return c-32;}
int stream(int page,int i){vec4 s=uSlot[page];int n=int(texelFetch(tLine,ivec2(${LINES},page),0).b*255.+.5)*256+int(texelFetch(tLine,ivec2(${LINES},page),0).a*255.+.5),o=int(texelFetch(tLine,ivec2(${LINES},page),0).r*255.+.5)*256+int(texelFetch(tLine,ivec2(${LINES},page),0).g*255.+.5);n=max(n,1);i=((i%n)+n)%n;i+=o;return int(texelFetch(tText,ivec2(i%1024,i/1024),0).r*255.+.5);}
int words(int page,int col,int row){vec4 s=uSlot[page];int c=col-int(s.x),r=row-int(s.y);if(r>=0&&r<${LINES}&&c>=-1&&c<=int(s.z)){vec4 L=texelFetch(tLine,ivec2(r,page),0);int st=int(L.r*255.+.5)*256+int(L.g*255.+.5),n=int(L.b*255.+.5);if(c<0||c>=n)return 0;st+=c;return int(texelFetch(tText,ivec2(st%1024,st/1024),0).r*255.+.5);}return stream(page,(r+400)*83+c);}
void main(){ivec2 c=ivec2(gl_FragCoord.xy),p0=c*W;lim=ivec2(uCells)*W-1;int row=int(uCells.y)-1-c.y,col=c.x;vec2 cf=vec2(c)+.5,sc=cf/uCells;
 // is it night here yet? it comes over the page like a tide
 float front=uFront*1.5-.25,wave=(sc.x*.55+(1.-sc.y)*.35)+vn(cf*.12)*.12+h2(cf)*.05;bool night=wave<front;float near=abs(wave-front);
 ivec2 m=p0+ivec2(${SX / 2},${SY / 2});vec4 a=A(m),b=B(m);float id=b.b,dm=dep(b);
 float lum=0.,nn=0.,cnt=0.,sil=0.;vec2 s=vec2(0.);vec3 q=vec3(0.);float dmin=1e9;vec4 na=a;
 for(int j=0;j<${SY};j++)for(int i=0;i<${SX};i++){ivec2 p=p0+ivec2(i,j);vec4 u=A(p),v=B(p);float d=dep(v);if(abs(v.b-id)<.003){lum+=night?u.g:u.r;nn+=1.;}
  for(int k=0;k<2;k++){vec4 w=B(p+(k==0?ivec2(1,0):ivec2(0,1)));float e=dep(w),lo=min(d,e),jump=abs(d-e)/lo;bool step_=abs(w.b-v.b)>.003;if(min(d,e)>590.)step_=false;if(!step_&&jump<.35)continue;float strong=jump>.12?1.:0.;if(strong<.5&&lo>75.)continue;vec2 t=(vec2(i,j)+(k==0?vec2(1.,.5):vec2(.5,1.)))/vec2(W);t.x-=.5;t.y-=.5;t.y*=uAspect;s+=t;q+=vec3(t.x*t.x,t.y*t.y,t.x*t.y);cnt+=1.;sil+=strong;if(lo<dmin){dmin=lo;na=d<e?u:A(p+(k==0?ivec2(1,0):ivec2(0,1)));}}}
 lum/=max(nn,1.);int ik=int(a.b*255.+.5),ink=ik>>4,kind=ik&15,page=int(a.a*255.+.5);float am=night?lum:1.-lum;int g=0;float tint=0.;float r1=b.a;
 if(uLamp>0.&&night&&kind!=0&&kind!=8){vec2 dv=(cf-uMouse.xy)*vec2(1.,uAspect);am+=uLamp*.55*exp(-dot(dv,dv)/(uCells.x*uCells.x*.006));}
 if(kind==1){g=words(page,col,row);am=max(am,.24);tint=.03*am+.42*am*am*am;}
 else if(kind==10){g=words(page,col,row);am=.62;tint=.96;} // printed solid, with the words left in paper
 else if(kind==2){float cr=r1;int dr=int(floor(uTime*(1.2+1.8*h1(float(row)*3.1))*(h1(float(row))>.5?1.:-1.)));if(cr>.90)g=G(126);else{g=stream(page,row*61+col+dr);}am=mix(am*.75,.72,smoothstep(.6,.95,cr));if(am<.14)g=0;tint=am*am*.20;}
 else if(kind==3){float k=am*1.25+(r1-.5)*.5;g=k<.22?0:k<.36?G(46):k<.48?G(44):k<.60?(r1>.5?G(39):G(58)):k<.75?(r1>.5?G(59):G(34)):k<.92?(r1>.6?G(118):r1>.3?G(105):G(124)):(r1>.5?G(119):G(89));tint=max(0.,am-.25)*.20;}
 else if(kind==4){float k=am*1.15+(r1-.5)*.45;g=k<.15?0:k<.28?G(46):k<.40?G(58):k<.52?G(111):k<.64?G(37):k<.78?G(56):k<.92?G(38):G(64);tint=am*am*.34;}
 else if(kind==5){float k=clamp(am,0.,1.);g=k<.1?0:k<.2?G(46):k<.3?G(58):k<.42?G(61):k<.55?G(43):k<.68?G(42):k<.82?G(35):k<.92?G(37):G(64);tint=am*am*.5;}
 else if(kind==6){g=int(r1*255.+.5);tint=(night?1.:.3)*am*.35;}
 else if(kind==7){float k=am+(r1-.5)*.6;g=k<.3?0:k<.5?G(46):k<.7?G(39):G(58);}
 else if(kind==8){if(am>.12){g=words(page,col,row);}am=am*.9;}
 else if(kind==9){g=stream(page,row*61+col+int(uTime*14.));am=max(am,.75);ink=3;tint=.22;}
 float al=.34+.66*smoothstep(.0,.5,am),wt=clamp(floor((am-.30)*5.5),0.,3.);if(am<.03&&kind!=1)g=0;
 // outlines
 if(cnt>2.5){s/=cnt;q=q/cnt-vec3(s.x*s.x,s.y*s.y,s.x*s.y);float an=.5*atan(2.*q.z,q.x-q.y),dg=abs(an)*57.296;int e;if(dg<27.){float y=s.y/uAspect+.5;e=y<.34?99:y<.72?100:101;}else if(dg>76.)e=96;else e=an>0.?97:98;g=e;int nk=int(na.b*255.+.5);ink=(nk>>4);float nl=night?na.g:1.-na.r;bool st=sil>cnt*.35;al=st?1.:.72;wt=st?2.:1.;if(night){al*=mix(.55,1.,smoothstep(.02,.32,nl));}else if(dmin>90.)al*=.7;tint*=kind==10?.52:.5;}
 // rain is made of what you'd expect
 if(uRain>.0){float R=float(row),x=float(col)+floor(R*.42);float h=h1(x*1.7+3.),sp=26.+h*18.,y=R-uTime*sp*1.6,len=30.+h*46.,k=mod(y+h*517.,len),n=floor((y+h*517.)/len);if(k<2.6+h*3.&&h2(vec2(x,n))<uRain*.62){g=97;ink=1;al=.62+.3*h;wt=1.;}}
 // the edge of night
 if(near<.035&&uFront>.001&&uFront<.999){g=stream(0,col*7+row*131+int(uTime*30.));al=1.;wt=3.;ink=2;}
 vec4 ov=texelFetch(tOver,ivec2(col,row),0);int og=int(ov.r*255.+.5);if(og>0){g=og==127?0:og;al=1.;wt=2.;ink=int(ov.g*255.+.5);tint=0.;}
 for(int i=0;i<8;i++){vec4 h=uHole[i];if(uHoleA[i]<.01)continue;vec2 lo=vec2(h.x,h.y),hi=vec2(h.z,h.w),f=vec2(float(col)+.5,float(row)+.5);vec2 k=max(lo-f,f-hi);float d=max(k.x,k.y*2.);d+=(h2(cf*1.3)-.35)*4.5;if(d<(uHoleA[i]*1.6-1.)*6.){g=0;tint=0.;}}
 o=vec4(float(g)/255.,al,(wt+float(ink)*8.)/255.,((night?128.:0.)+clamp(tint,0.,1.)*127.)/255.);}`;
const PAPER = `precision highp float;precision highp sampler2D;layout(location=0) out vec4 o;uniform sampler2D tC;uniform vec2 uCell,uCells;uniform float uH,uBang;uniform vec3 uPaper[2],uInk[16];void main(){vec2 p=vec2(gl_FragCoord.x,gl_FragCoord.y-uH);ivec2 c=ivec2(floor(p/uCell));vec4 v=texelFetch(tC,clamp(c,ivec2(0),ivec2(uCells)-1),0);int k=int(v.a*255.+.5),n=k>>7,i=int(v.b*255.+.5)>>3;o=vec4(mix(uPaper[n],uInk[i+n*8],float(k&127)/127.*(1.-smoothstep(0.,.22,uBang)+smoothstep(4.1,5.1,uBang))),1.);}`;
const GLYPHV = `precision highp float;precision highp int;precision highp sampler2D;in vec3 position;uniform sampler2D tC;uniform vec2 uCell,uCells,uRes;uniform float uH,uTime,uBang,uBangN;uniform vec2 uBangP;uniform vec4 uRing[4];uniform vec3 uInk[16],uPaper[2],uMouse;out vec2 vU;out vec4 vC;${HASH}
void main(){int id=gl_InstanceID;ivec2 c=ivec2(id%int(uCells.x),id/int(uCells.x));vec4 v=texelFetch(tC,c,0);int g=int(v.r*255.+.5),wi=int(v.b*255.+.5),w=wi&7,ik=wi>>3,n=int(v.a*255.+.5)>>7;if(g==0){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 mid=(vec2(c)+.5)*uCell+vec2(0.,uH),off=vec2(0.);float rot=0.,sz=1.;float r=h2(vec2(c)),r2=h2(vec2(c)+91.7),r3=h2(vec2(c)*1.7+13.);
 // everything thrown out, everything put back
 if(uBang<9.){vec2 d=mid-uBangP;float L=length(d)+1.;d/=L;float lag=L/uRes.y*.22,t=max(0.,uBang-lag),S=uRes.y;vec2 vel=d*S*(.55+1.1*r)*(.5+.9*exp(-L/S*2.))+vec2((r2-.5)*.5*S,S*(.25+.55*r3));vec2 p=mid+vec2(vel.x*(1.-exp(-t*1.3))/1.3,vel.y*t-S*1.45*t*t);float heap=uCell.y*(.5+floor(r2*r2*9.))+uH;float land=step(p.y,heap);p.y=max(p.y,heap);p.x=clamp(p.x,uCell.x,uRes.x-uCell.x);float home=smoothstep(0.,1.,clamp((uBang-2.9-(1.-mid.y/S)*1.6-r*.35)*2.2,0.,1.));off=(p-mid)*(1.-home);rot=(r-.5)*16.*t*(1.-land)*(1.-home)+(r3-.5)*3.*land*(1.-home);}
 for(int i=0;i<4;i++){vec4 q=uRing[i];if(q.w<=0.)continue;vec2 d=mid-q.xy;float L=length(d)+.1,x=(L-q.z)/(uRes.y*.05);off+=d/L*exp(-x*x)*q.w*uRes.y*.03;}
 vec2 k=position.xy*uCell*sz;float cs=cos(rot),sn=sin(rot);k=mat2(cs,sn,-sn,cs)*k;vec2 px=mid+off+k;gl_Position=vec4(px/uRes*2.-1.,0.,1.);vU=vec2(float(g%16)+position.x+.5,float(g/16+w*8)+.5-position.y)*uCell;vC=vec4((int(v.a*255.+.5)&127)>70?uPaper[n]:uInk[ik+n*8],v.g);}`;
const GLYPHF = `precision highp float;precision highp sampler2D;in vec2 vU;in vec4 vC;layout(location=0) out vec4 o;uniform sampler2D tAtlas;void main(){float a=texture(tAtlas,vU/vec2(textureSize(tAtlas,0))).r*vC.a;o=vec4(vC.rgb*a,a);}`;
const hex = (s) => {
  const n = parseInt(s.slice(1), 16);
  return new T.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export class Type {
  constructor(canvas, { day, night, keep }) {
    if (!document.createElement('canvas').getContext('webgl2')) throw 'no WebGL 2';
    const r = (this.r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: keep,
    }));
    r.autoClear = false;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.info.autoReset = false;
    r.debug.onShaderError = (g, p, v, f) => {
      console.info(g.getShaderInfoLog(v), g.getShaderInfoLog(f));
      this.broken = true;
    };
    const V = T.Vector4,
      U = (this.U = {
        tA: { value: null },
        tB: { value: null },
        tC: { value: null },
        tText: { value: null },
        tLine: { value: null },
        tOver: { value: null },
        tAtlas: { value: null },
        uCells: { value: new T.Vector2() },
        uCell: { value: new T.Vector2() },
        uRes: { value: new T.Vector2() },
        uH: { value: 0 },
        uTime: { value: 0 },
        uFront: { value: 0 },
        uDusk: { value: 0 },
        uRain: { value: 0 },
        uAspect: { value: 1.8 },
        uLamp: { value: 0 },
        uSlot: { value: Array.from({ length: SLOTS }, () => new V()) },
        uHole: { value: Array.from({ length: 8 }, () => new V()) },
        uHoleA: { value: new Float32Array(8) },
        uMouse: { value: new T.Vector3(-99, -99, 0) },
        uBang: { value: 99 },
        uBangN: { value: 0 },
        uBangP: { value: new T.Vector2() },
        uRing: { value: Array.from({ length: 4 }, () => new V()) },
        uPaper: { value: [hex(day.paper), hex(night.paper)] },
        uInk: { value: [...day.ink, ...night.ink].map(hex) },
      });
    const raw = (v, f, o = {}) =>
        new T.RawShaderMaterial({
          glslVersion: '300 es',
          vertexShader: v,
          fragmentShader: f,
          uniforms: U,
          depthTest: false,
          depthWrite: false,
          ...o,
        }),
      tri = new T.BufferGeometry();
    tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const VS = 'precision highp float;in vec3 position;void main(){gl_Position=vec4(position,1.);}',
      one = (m) => {
        const s = new T.Scene(),
          k = new T.Mesh(tri, m);
        k.frustumCulled = false;
        s.add(k);
        return s;
      };
    this.sCell = one(raw(VS, CELL));
    this.sPaper = one(raw(VS, PAPER));
    const q = new T.InstancedBufferGeometry();
    q.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3),
    );
    q.setIndex([0, 1, 2, 0, 2, 3]);
    this.quads = q;
    const m = new T.Mesh(
      q,
      raw(GLYPHV, GLYPHF, {
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
      }),
    );
    m.frustumCulled = false;
    this.sGlyph = new T.Scene();
    this.sGlyph.add(m);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.atlas = document.createElement('canvas');
    this.pages = [];
  }
  // the words. pages: a list of strings; each gets a row of line starts so it can be set to any width
  texts(list) {
    const all = [];
    this.pages = list.map((s) => {
      const g = [...(s.replace(/\s+/g, ' ').trim() + '  ')].map(code),
        at = all.length;
      all.push(...g);
      return { g, at, n: g.length, width: -1 };
    });
    const h = Math.ceil(all.length / 1024),
      t = new Uint8Array(1024 * h);
    t.set(all);
    const X = new T.DataTexture(t, 1024, h, T.RedFormat);
    X.needsUpdate = true;
    this.U.tText.value = X;
    this.line = new Uint8Array((LINES + 1) * SLOTS * 4);
    const L = (this.U.tLine.value = new T.DataTexture(this.line, LINES + 1, SLOTS));
    L.needsUpdate = true;
    this.pages.forEach((p, i) => {
      const o = (i * (LINES + 1) + LINES) * 4;
      this.line.set([p.at >> 8, p.at & 255, p.n >> 8, p.n & 255], o);
    });
    if (all.length > 65535) console.info('too many words', all.length);
  }
  // set a page to a width, breaking lines between words
  wrap(i, w) {
    const p = this.pages[i];
    if (!p || p.width === w) return;
    p.width = w;
    let k = 0;
    for (let l = 0; l < LINES; l++) {
      while (p.g[k % p.n] === 0 && k % p.n) k++;
      let s = k % p.n,
        e = Math.min(w, p.n - s),
        n = e;
      if (s + e < p.n && p.g[s + e] !== 0) {
        while (n > 0 && p.g[s + n - 1] !== 0) n--;
        if (n < w * 0.4) n = e;
      }
      n = Math.min(255, Math.max(1, n));
      const o = (i * (LINES + 1) + l) * 4,
        a = p.at + s;
      this.line[o] = a >> 8;
      this.line[o + 1] = a & 255;
      this.line[o + 2] = n;
      k = s + n;
      if (k >= p.n) k = 0;
    }
    this.U.tLine.value.needsUpdate = true;
  }
  // letters are drawn afresh at the exact size of a cell, so they are always sharp
  size(w, h, dpr, across) {
    const r = this.r,
      U = this.U,
      X = Math.round(w * dpr),
      Y = Math.round(h * dpr),
      cw = Math.max(4, Math.round(X / across)),
      ch = Math.round(cw * 1.8),
      cols = Math.ceil(X / cw),
      rows = Math.ceil(Y / ch);
    if (this.key === [X, Y, cw].join()) return;
    this.key = [X, Y, cw].join();
    Object.assign(this, { X, Y, cw, ch, cols, rows, dpr });
    r.setPixelRatio(1);
    r.setSize(X, Y, false);
    U.uRes.value.set(X, Y);
    U.uCell.value.set(cw, ch);
    U.uCells.value.set(cols, rows);
    U.uH.value = Y - rows * ch;
    U.uAspect.value = ch / cw;
    const near = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false };
    if (!this.scene) {
      this.scene = new T.WebGLRenderTarget(cols * SX, rows * SY, { count: 2, ...near });
      this.cells = new T.WebGLRenderTarget(cols, rows, { depthBuffer: false, ...near });
      U.tA.value = this.scene.textures[0];
      U.tB.value = this.scene.textures[1];
      U.tC.value = this.cells.texture;
    } else {
      this.scene.setSize(cols * SX, rows * SY);
      this.cells.setSize(cols, rows);
    }
    this.quads.instanceCount = cols * rows;
    const over = (this.over = new Uint8Array(cols * rows * 4));
    U.tOver.value?.dispose();
    U.tOver.value = new T.DataTexture(over, cols, rows);
    U.tOver.value.needsUpdate = true;
    const A = this.atlas,
      c = A.getContext('2d', { willReadFrequently: false });
    A.width = cw * 16;
    A.height = ch * 32;
    c.fillStyle = '#000';
    c.fillRect(0, 0, A.width, A.height);
    c.fillStyle = c.strokeStyle = '#fff';
    c.textBaseline = 'alphabetic';
    c.font = `100px ${FONT}`;
    const fs = (cw / (c.measureText('M').width / 100)) * 1.02;
    c.lineJoin = 'round';
    for (let k = 0; k < 4; k++) {
      c.font = `${k ? (k > 1 ? 700 : 500) : 400} ${fs}px ${FONT}`;
      for (let g = 1; g < 95; g++) {
        const x = (g % 16) * cw,
          y = (k * 8 + (g >> 4)) * ch;
        c.save();
        c.beginPath();
        c.rect(x, y, cw, ch);
        c.clip();
        const dy = g === 10 ? fs * 0.17 : 0;
        c.fillText(String.fromCharCode(g + 32), x, y + ch * 0.74 + dy);
        if (k > 2) {
          c.lineWidth = fs * 0.055;
          c.strokeText(String.fromCharCode(g + 32), x, y + ch * 0.74 + dy);
        }
        c.restore();
      }
      // our own / \ | _ - that reach the edges of the cell and join up
      const lw = Math.max(1, cw * [0.11, 0.145, 0.19, 0.24][k]);
      for (const [g, L] of [
        [96, [0.5, 0, 0.5, 1]],
        [97, [0, 1, 1, 0]],
        [98, [0, 0, 1, 1]],
        [99, [0, 0.94, 1, 0.94]],
        [100, [0, 0.5, 1, 0.5]],
        [101, [0, 0.06, 1, 0.06]],
      ]) {
        const x = (g % 16) * cw,
          y = (k * 8 + (g >> 4)) * ch;
        c.save();
        c.beginPath();
        c.rect(x, y, cw, ch);
        c.clip();
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(x + L[0] * cw, y + L[1] * ch);
        c.lineTo(x + L[2] * cw, y + L[3] * ch);
        c.stroke();
        c.restore();
      }
    }
    U.tAtlas.value?.dispose();
    const X2 = new T.CanvasTexture(A);
    X2.flipY = false;
    X2.generateMipmaps = false;
    X2.minFilter = X2.magFilter = T.LinearFilter;
    X2.colorSpace = T.NoColorSpace;
    U.tAtlas.value = X2;
  }
  // words said out loud, straight onto the page
  shout(list) {
    this.over.fill(0);
    for (const { x, y, s, ink = 2, clear = 1 } of list) {
      const x0 = Math.round(x - s.length / 2),
        y0 = Math.round(y);
      for (let i = -clear; i < s.length + clear; i++) {
        const X = x0 + i;
        if (X < 0 || X >= this.cols || y0 < 0 || y0 >= this.rows) continue;
        const o = (y0 * this.cols + X) * 4;
        this.over[o] = code(s[i] || ' ') || 127;
        this.over[o + 1] = ink;
      }
    }
    this.U.tOver.value.needsUpdate = true;
  }
  draw(scene, cam) {
    const r = this.r;
    r.info.reset();
    r.setRenderTarget(this.scene);
    r.clear(true, true, false);
    r.render(scene, cam);
    this.tris = r.info.render.triangles;
    r.setRenderTarget(this.cells);
    r.render(this.sCell, this.cam);
    r.setRenderTarget(null);
    r.render(this.sPaper, this.cam);
    r.render(this.sGlyph, this.cam);
  }
}
