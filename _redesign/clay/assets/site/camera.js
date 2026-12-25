// The camera and the clay. Everything on the set is a "roll": a sausage with a spine of a few points, each with its own thickness.
// Balls, discs, cones and letters are all rolls, so any scene can be squashed into any other.
export const K = 12,
  MOST = 330,
  DENTS = 10; // points in a spine, rolls on the set, dents at once
const W = K + 3;
const COMMON = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D uD;uniform mat4 uVP,uSun;uniform float uBoil;uniform vec4 uDent[${DENTS}];uniform vec4 uPush[${DENTS}];
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// a = (how far along the body, angle of the rounded end, angle round)
const ROLL =
  COMMON +
  `in vec3 a;out vec3 vP,vN,vT;out vec2 vQ;flat out vec4 vC;flat out vec4 vI;uniform bool uShade;
vec4 k(int i,int r){return texelFetch(uD,ivec2(clamp(i,0,${K - 1}),r),0);}
void main(){int r=gl_InstanceID;vec4 o=texelFetch(uD,ivec2(${K},r),0),c=texelFetch(uD,ivec2(${K + 1},r),0),i=texelFetch(uD,ivec2(${K + 2},r),0);
float s=a.x*${K - 1}.,f=fract(s);int j=int(floor(s));if(j>=${K - 1}){j=${K - 2};f=1.;}vec4 p0=k(j-1,r),p1=k(j,r),p2=k(j+1,r),p3=k(j+2,r);
vec4 q=.5*((2.*p1)+(-p0+p2)*f+(2.*p0-5.*p1+4.*p2-p3)*f*f+(-p0+3.*p1-3.*p2+p3)*f*f*f),d=.5*((-p0+p2)+2.*(2.*p0-5.*p1+4.*p2-p3)*f+3.*(-p0+3.*p1-3.*p2+p3)*f*f);
float R=max(mix(p1.w,p2.w,f),0.);if(R<.0005){gl_Position=vec4(0.,0.,-9.,1.);return;}
vec3 T=normalize(d.xyz+1e-7),n0=o.yzw,B=cross(T,n0);float bl=length(B);B=bl<.05?normalize(cross(T,vec3(.31,.2,.93))):B/bl;vec3 N=cross(B,T);
float ct=cos(a.z),st=sin(a.z),cp=cos(a.y),sp=sin(a.y),fl=o.x;vec3 rad=B*ct+N*st*fl;
float slope=clamp(d.w/max(length(d.xyz),.02),-1.5,1.5);vec3 P=q.xyz+R*(rad*cp+T*sp),n=normalize((B*ct*fl+N*st)*cp+T*fl*(sp-slope*step(abs(sp),.001)));
float seed=i.y;vec3 L=vec3(ct*R,st*R,a.x*i.x+sp*R);float sz=min(R,.5);
P+=n*sz*(.11*(n3(L*5.+seed*7.+uBoil*.37)-.5)+.075*(n3(L*13.+seed*3.+uBoil*1.7)-.5))*i.z;
for(int m=0;m<${DENTS};m++){vec4 e=uDent[m];if(e.w<=0.)continue;vec3 v=P-e.xyz;vec3 w=uPush[m].xyz;float al=dot(v,w);vec3 side=v-w*al;float D=length(side)/e.w;if(D<1.7&&al>-e.w*1.2&&al<e.w*1.3){float h=max(0.,1.-D*D);P+=w*uPush[m].w*h*h*ss(-1.2,-.1,-al/e.w)*1.;P-=w*uPush[m].w*.22*exp(-pow((D-1.12)*4.5,2.));}}
vP=P;vN=n;vT=T;vQ=vec2(a.x*i.x+sp*R+seed*3.1,(a.z)*R);vC=c;vI=vec4(seed,R,i.z,i.w);gl_Position=(uShade?uSun:uVP)*vec4(P,1.);}`;
const LIGHT = `uniform sampler2D uSh;uniform vec3 uEye,uL,uPaper;uniform float uFlick;out vec4 o;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shade(vec3 P,vec3 N,float soft){vec4 q=uSun*vec4(P+N*.018,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float z=s.z-.0008,rot=ign(gl_FragCoord.xy)*6.283,b=0.,n=0.;for(int i=0;i<12;i++){float t=float(i),r=sqrt((t+.5)/12.);vec2 u=vec2(cos(t*2.4+rot),sin(t*2.4+rot))*r*.034;float d=texture(uSh,s.xy+u).r;if(d<z){b+=d;n++;}}if(n<.5)return 1.;float w=clamp((z-b/n)*.62*soft,.0016,.034);float l=0.;for(int i=0;i<22;i++){float t=float(i),r=sqrt((t+.5)/22.);vec2 u=vec2(cos(t*2.4+rot),sin(t*2.4+rot))*r*w;l+=step(z,texture(uSh,s.xy+u).r);}return l/22.;}
vec4 pack(vec3 c){return vec4(sqrt(clamp(c*.5,0.,1.)),1.);}
`;
const CLAY =
  COMMON +
  `in vec3 vP,vN,vT;in vec2 vQ;flat in vec4 vC,vI;` +
  LIGHT +
  `
float print1(vec2 q,float sd,float ats){vec2 g=q/.27,c=floor(g);float s=h2(c+sd*17.);if(s>.40)return 0.;vec2 m=(g-c-.5-(vec2(h2(c+sd+3.),h2(c+sd+9.))-.5)*.26)*.27;float a=s*40.;m=mat2(cos(a),sin(a),-sin(a),cos(a))*m;float mask=ss(.115,.055,length(m*vec2(1.,.74)));if(mask<=0.)return 0.;m.y+=.03;float d=length(m*vec2(1.,.62))+.010*vn(m*26.+s*50.)+.007*vn(m*60.);return sin(d*330.)*mask*ats*(.45+.75*vn(q*9.+sd));}
float hgt(vec2 q,float sd,float ats){float h=.0040*print1(q,sd,ats);h+=.0105*vn(q*8.+sd*5.)+.0050*vn(q*23.+sd);float t=vn(q*vec2(1.6,34.)+sd*9.);h-=.0065*ss(.74,.92,t)*ss(.45,.7,vn(q*3.+sd*2.));vec2 k=floor(q*3.1),u=fract(q*3.1)-.5;float r=h2(k+sd*31.);if(r>.80){float an=r*50.;vec2 w=mat2(cos(an),sin(an),-sin(an),cos(an))*(u-(r-.9));h-=.011*ss(.055,.0,abs(w.y))*ss(.34,.1,abs(w.x));}return h;}
void main(){vec3 N=normalize(vN),T=normalize(vT-N*dot(N,vT)),B=cross(N,T),V=normalize(uEye-vP);float sd=vI.x+floor(uBoil)*.013*vI.z,kind=vI.w;vec2 q=vQ+vec2(h1(uBoil+vI.x),h1(uBoil*1.7+vI.x))*.006*vI.z;
vec3 base=vC.rgb;float rough=.50,spec=.55;
if(kind<.5){float ats=ss(.0135,.004,max(length(dFdx(q)),length(dFdy(q))));float e=.0026,h=hgt(q,sd,ats),hx=hgt(q+vec2(e,0.),sd,ats),hy=hgt(q+vec2(0.,e),sd,ats);float fade=ss(.02,.09,vI.y);N=normalize(N-(T*(hx-h)+B*(hy-h))/e*1.35*fade);float st=vn(q*vec2(1.6,11.)+vI.x*4.);base*=.93+.14*st;base=mix(base,base*base*1.15,.35*ss(.006,-.004,h));float sp=vn(q*34.+vI.x*20.);base=mix(base,mix(vec3(.9,.85,.75),vec3(.12,.1,.12),step(.5,h1(vI.x*7.))),.55*ss(.93,.97,sp)*fade);rough=.46+.2*vn(q*14.);}
else if(kind<1.5){rough=.16;spec=1.2;}
else if(kind<2.5){float g=vn(vec2(q.x*3.,q.y*46.)+vn(q*4.)*5.);base*=.72+.45*g;rough=.6;}
else if(kind<3.5){float w=sin(q.x*170.)*sin(q.y*170.);base*=.86+.2*w;N=normalize(N+(T*cos(q.x*170.)+B*cos(q.y*170.))*.13);rough=.95;spec=.12;}
for(int m=0;m<${DENTS};m++){vec4 e=uDent[m];if(e.w<=0.||kind>.5)continue;vec3 w=uPush[m].xyz,v=vP-e.xyz;vec3 side=v-w*dot(v,w);float D=length(side)/e.w;if(D<1.5&&abs(dot(v,w))<e.w*1.6){float k=uPush[m].w/e.w;float sl=D<1.?4.*D*(1.-D*D):-1.2*exp(-pow((D-1.12)*4.5,2.));N=normalize(N-side/max(length(side),1e-4)*sl*k*.9);vec2 z=vec2(dot(side,normalize(cross(w,vec3(0,1,.1)))),side.y);float rd=length(z*vec2(1.,.7)+vec2(0.,.02))+.008*vn(z*30.);N=normalize(N+side/max(length(side),1e-4)*cos(rd*300.)*.16*ss(1.,.7,D));}}
if(kind>3.5){o=pack(base*1.6);return;}
float nl=dot(N,uL),sh=shade(vP,normalize(vN),1.);float wrap=ss(-.38,1.,nl);vec3 key=vec3(1.,.955,.88)*1.62*uFlick;vec3 lit=key*(max(nl,0.)*sh*.78+wrap*wrap*.24*mix(.55,1.,sh));
vec3 sss=base*vec3(1.05,.72,.60);float up=N.y*.5+.5;vec3 amb=mix(uPaper*.40,vec3(.44,.50,.60),up)+vec3(.20,.22,.28)*max(dot(N,normalize(vec3(.85,.25,.55))),0.);
vec3 c=base*(lit+amb)+sss*key*.10*ss(-.5,.35,nl)*(1.-ss(.35,.9,nl));
vec3 H=normalize(uL+V);float nh=max(dot(N,H),0.),a2=rough*rough*rough*rough,dd=nh*nh*(a2-1.)+1.,D=a2/(3.14159*dd*dd),F=.035+.5*pow(1.-max(dot(N,V),0.),5.);c+=key*D*F*spec*.55*max(nl,0.)*sh;
vec3 Rf=reflect(-V,N);float box=ss(.16*rough+.62,.80,dot(Rf,normalize(vec3(-.55,.62,.56))))*.10+ss(.55,.95,dot(Rf,normalize(vec3(.8,.35,.45))))*.05;c+=vec3(1.,.98,.95)*box*spec*(.5+.5*sh);c+=vec3(.9,.95,1.)*pow(1.-max(dot(N,V),0.),3.)*.07*(.4+up);
o=pack(c);}`;
// the curved sheet of paper behind and under everything
const PAPER_V =
  COMMON +
  'in vec2 a;out vec3 vP,vN;void main(){float z0=-2.6,r=3.4,s=a.y;vec3 p,n;if(s<0.){p=vec3(a.x,0.,z0-s);n=vec3(0,1,0);}else{float t=min(s/r,1.5707963);p=vec3(a.x,r-r*cos(t)+max(0.,s-r*1.5707963),z0-r*sin(t));n=vec3(0.,cos(t),sin(t));}vP=p;vN=n;gl_Position=uVP*vec4(p,1.);}';
const PAPER_F =
  COMMON +
  `in vec3 vP,vN;uniform vec3 uP0,uP1;uniform float uCut,uSpot;` +
  LIGHT +
  `void main(){vec2 q=vec2(vP.x,vP.z-vP.y);vec3 N=normalize(vN);float f=vn(q*70.)+vn(q*vec2(150.,40.))*.6,f2=vn(q*1.3+4.);N=normalize(N+vec3((vn(q*2.1)-.5)*.05+(vn(q*90.)-.5)*.05,0.,(vn(q*2.1+9.)-.5)*.05));
float ed=vP.x*.96+(vP.z-vP.y)*.06+.06*(vn(vec2(q.y*2.,uCut))-.5)-uCut;vec3 base=mix(uP0,uP1,ss(.006,-.006,ed));float drop=ed>0.?exp(-ed*7.)*.40+exp(-ed*28.)*.3:0.;float lip=ss(.05,.0,abs(ed+.02));
base*=.95+.035*f+.05*f2;float nl=max(dot(N,uL),0.),sh=shade(vP,N,1.5);vec3 key=vec3(1.,.97,.93)*1.34*uFlick;float pool=mix(1.,exp(-dot(vP.xz-vec2(-.4,.4),vP.xz-vec2(-.4,.4))*.022),.42);vec3 c=base*(key*(.30*sh+.70*nl*sh)*pool*mix(.88,1.,nl)+vec3(.40,.43,.50)*(.62+.38*pool));c*=1.-drop;c+=lip*.05;o=pack(c);}`;
const FLAT = `#version 300 es
in vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
  POST = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;uniform sampler2D uC,uZ,uA;uniform vec2 uRes;uniform vec4 uCam;uniform float uT;
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float lin(vec2 u){float z=texture(uZ,u).r;return uCam.x*uCam.y/(uCam.y-z*(uCam.y-uCam.x));}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`; // uCam: near, far, tan of half the height, aspect
const AO =
  POST +
  `uniform vec2 uShift;vec3 at(vec2 u){float z=lin(u);return vec3((u*2.-1.-uShift)*vec2(uCam.z*uCam.w,uCam.z)*z,-z);}
void main(){vec3 P=at(uv);vec2 e=1.6/uRes;vec3 r=at(uv+vec2(e.x,0.))-P,l=P-at(uv-vec2(e.x,0.)),t=at(uv+vec2(0.,e.y))-P,b=P-at(uv-vec2(0.,e.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b,N=normalize(cross(dx,dy));float ph=ign(gl_FragCoord.xy)*6.283,s=0.,s2=0.;
for(int i=0;i<16;i++){float t=(float(i)+.5)/16.,a=float(i)*2.4+ph,R=mix(.05,.62,t*t);vec2 u=uv+vec2(cos(a),sin(a))*R/(-P.z*uCam.z*2.)*vec2(1./uCam.w,1.);vec3 v=at(u)-P;float d=length(v),c=max(dot(v/d,N)-.10,0.);s+=c*ss(1.05,.2,d);}o=vec4(vec3(clamp(1.-s/16.*2.9,0.,1.)),1.);}`;
const MIX =
  POST +
  `uniform float uFocus,uBlur;void main(){vec3 c=texture(uC,uv).rgb;c=c*c*2.;float a=0.,w=0.,z=lin(uv);for(int x=-1;x<3;x++)for(int y=-1;y<3;y++){vec2 u=uv+(vec2(x,y)-.5)*2./uRes;float k=exp(-abs(lin(u)-z)*9.)+.001;a+=texture(uA,u).r*k;w+=k;}a/=w;vec3 m=c/(max(max(c.r,c.g),c.b)+.05);c*=mix(vec3(1.),pow(vec3(a),1.25-.55*m),.92);float k=(z-uFocus)/z*uBlur;k=sign(k)*max(0.,abs(k)-.0012);o=vec4(sqrt(clamp(c*.5,0.,1.)),clamp(k*16.+.5,0.,1.));}`;
const LENS =
  POST +
  `uniform float uBig;uniform vec2 uGate;void main(){vec2 u0=uv+uGate/uRes;vec4 c0=texture(uC,u0);float k0=(c0.a-.5)/16.;float n=.35;vec3 s=c0.rgb*c0.rgb*n;float r=uBig*.9,ph=ign(gl_FragCoord.xy)*6.283;vec2 as=vec2(uRes.y/uRes.x,1.);
for(int i=0;i<56;i++){float f=(float(i)+.7)/56.,R=f*.026,a=float(i)*2.39996+ph;vec2 u=u0+vec2(cos(a),sin(a))*R*as;vec4 q=texture(uC,u);float k=(q.a-.5)/16.;float ak=abs(k);if(k>k0)ak=min(ak,abs(k0)*1.6);float m=ss(R-.0018,R+.0004,ak)*ss(.0003,.0014,ak);vec3 v=q.rgb*q.rgb;v*=1.+1.4*ss(.62,.95,max(v.r,max(v.g,v.b)))*m;s+=mix(s/n,v,m)*f;n+=f;}
vec3 c=s/n*2.;c=c*(1.+c*.10)/(1.+c*.26);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.42);float g=dot(c,vec3(.3,.55,.15));c=mix(vec3(g),c,1.12);vec2 q=uv-.5;c*=1.-.34*dot(q,q);c+=(h2(gl_FragCoord.xy+uT*37.)-.5)*.026;o=vec4(c,1.);}`;

export function camera(canvas, opt = {}) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: !!opt.keep,
  });
  if (!gl) throw 'no 3D here';
  const made = [],
    make = (v, f, names) => {
      const p = gl.createProgram(),
        S = (t, s) => {
          const x = gl.createShader(t);
          gl.shaderSource(x, s);
          gl.compileShader(x);
          gl.attachShader(p, x);
          return x;
        },
        a = S(gl.VERTEX_SHADER, v),
        b = S(gl.FRAGMENT_SHADER, f);
      names.forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      const o = { p, a, b, u: {} };
      made.push(o);
      return o;
    };
  const clay = make(ROLL, CLAY, ['a']),
    dark = make(ROLL, '#version 300 es\nprecision mediump float;void main(){}', ['a']),
    paper = make(PAPER_V, PAPER_F, ['a']),
    ao = make(FLAT, AO, ['a']),
    mixer = make(FLAT, MIX, ['a']),
    lens = make(FLAT, LENS, ['a']);
  const link = () =>
    made.forEach((o) => {
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
        throw gl.getShaderInfoLog(o.a) || gl.getShaderInfoLog(o.b) || gl.getProgramInfoLog(o.p);
      for (let i = 0; i < gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i++) {
        const { name, type } = gl.getActiveUniform(o.p, i);
        o.u[name.replace('[0]', '')] = [gl.getUniformLocation(o.p, name), type];
      }
    });
  const use = (o, v) => {
    gl.useProgram(o.p);
    for (const k in v) {
      const e = o.u[k];
      if (!e) continue;
      const x = v[k];
      switch (e[1]) {
        case gl.FLOAT:
          gl.uniform1f(e[0], x);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(e[0], x);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(e[0], x);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(e[0], x);
          break;
        case gl.FLOAT_MAT4:
          gl.uniformMatrix4fv(e[0], true, x);
          break;
        default:
          gl.uniform1i(e[0], x);
      }
    }
  };
  const mesh = (v, n, idx) => {
    const o = gl.createVertexArray();
    gl.bindVertexArray(o);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0);
    if (idx) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return [o, idx ? idx.length : v.length / n];
  };
  const grid = (rows, n, wrap = 0) => {
    const I = [];
    for (let i = 0; i < rows - 1; i++)
      for (let j = 0; j < n; j++) {
        const a = i * (n + 1) + j,
          b = a + n + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    return I;
  };
  const small = opt.small,
    R = small ? 20 : 26,
    C = small ? 7 : 9,
    Bd = small ? 18 : 26,
    rows = [];
  for (let i = 0; i <= C; i++) rows.push([0, (-Math.PI / 2) * (1 - i / C)]);
  for (let i = 1; i < Bd; i++) rows.push([i / Bd, 0]);
  for (let i = 0; i <= C; i++) rows.push([1, ((Math.PI / 2) * i) / C]);
  const tube = mesh(
    rows.flatMap(([s, p]) =>
      Array.from({ length: R + 1 }, (_, j) => [s, p, -Math.PI / 2 + (j / R) * Math.PI * 2]).flat(),
    ),
    3,
    grid(rows.length, R),
  );
  const PX = 24,
    PY = 40,
    sheet = mesh(
      Array.from({ length: PY + 1 }, (_, i) => {
        const s = -9 + (i / PY) * 22;
        return Array.from({ length: PX + 1 }, (_, j) => [(j / PX - 0.5) * 40, s]).flat();
      }).flat(),
      2,
      grid(PY + 1, PX),
    ),
    quad = mesh([-1, -1, 3, -1, -1, 3], 2);
  const tex = (inner, w, h, fmt, type, f = gl.LINEAR) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    into = (color, depth) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      if (color) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
      if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      return f;
    };
  const data = new Float32Array(W * MOST * 4),
    dT = tex(gl.RGBA32F, W, MOST, gl.RGBA, gl.FLOAT, gl.NEAREST),
    SH = small ? 1024 : 2048,
    shT = tex(gl.DEPTH_COMPONENT24, SH, SH, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST),
    shF = into(null, shT);
  let w = 0,
    h = 0,
    t = null;
  const size = (W2, H2) => {
    if (W2 === w && H2 === h) return;
    w = canvas.width = W2;
    h = canvas.height = H2;
    if (t) {
      t.tex.forEach((x) => gl.deleteTexture(x));
      t.fb.forEach((x) => gl.deleteFramebuffer(x));
      t.rb.forEach((x) => gl.deleteRenderbuffer(x));
    }
    const n = Math.min(opt.soft ? 0 : 4, gl.getParameter(gl.MAX_SAMPLES)),
      rc = gl.createRenderbuffer(),
      rz = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rc);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rz);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
    const ms = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rz);
    const c = tex(gl.RGBA8, w, h, gl.RGBA, gl.UNSIGNED_BYTE),
      z = tex(gl.DEPTH_COMPONENT24, w, h, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST),
      hw = Math.ceil(w / 2),
      hh = Math.ceil(h / 2),
      A = tex(gl.R8, hw, hh, gl.RED, gl.UNSIGNED_BYTE),
      m = tex(gl.RGBA8, w, h, gl.RGBA, gl.UNSIGNED_BYTE);
    t = {
      c,
      z,
      A,
      m,
      hw,
      hh,
      ms,
      res: into(c, z),
      aoF: into(A),
      mF: into(m),
      tex: [c, z, A, m],
      rb: [rc, rz],
    };
    t.fb = [ms, t.res, t.aoF, t.mF];
  };
  const mul = (A, B) => {
      const o = new Float32Array(16);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += A[i * 4 + k] * B[k * 4 + j];
      return o;
    },
    look = (e, c) => {
      const f = [e[0] - c[0], e[1] - c[1], e[2] - c[2]],
        n = Math.hypot(...f),
        z = f.map((v) => v / n),
        x0 = [z[2], 0, -z[0]],
        xl = Math.hypot(...x0) || 1,
        x = x0.map((v) => v / xl),
        y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]],
        d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
      return [...x, d(x), ...y, d(y), ...z, d(z), 0, 0, 0, 1];
    };
  const L = [-0.5, 0.74, 0.45],
    ll = Math.hypot(...L);
  for (let i = 0; i < 3; i++) L[i] /= ll;
  // draws one frame of film
  const shoot = ({
      n,
      eye,
      to,
      tan,
      shift,
      focus,
      blur,
      papers,
      cut,
      paper,
      dents = [],
      boil = 0,
      tick = 0,
      flick = 1,
      reach = 5.2,
      gate = [0, 0],
    }) => {
      const near = 2,
        far = 40,
        asp = w / h,
        V = look(eye, to),
        Pm = [
          1 / (tan * asp),
          0,
          -shift[0],
          0,
          0,
          1 / tan,
          -shift[1],
          0,
          0,
          0,
          -(far + near) / (far - near),
          (-2 * far * near) / (far - near),
          0,
          0,
          -1,
          0,
        ],
        VP = mul(Pm, V),
        S0 = [to[0], 1.2, 0],
        Ls = look([S0[0] + L[0] * 12, S0[1] + L[1] * 12, S0[2] + L[2] * 12], S0),
        O = [1 / reach, 0, 0, 0, 0, 1 / reach, 0, 0, 0, 0, -1 / 11, -1.09, 0, 0, 0, 1],
        Sun = mul(O, Ls),
        dv = new Float32Array(DENTS * 4),
        pv = new Float32Array(DENTS * 4);
      dents.slice(0, DENTS).forEach((d, i) => {
        dv.set([...d.at, d.r], i * 4);
        pv.set([...d.dir, d.deep], i * 4);
      });
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dT);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, n, gl.RGBA, gl.FLOAT, data.subarray(0, W * n * 4));
      const all = {
        uD: 0,
        uSh: 1,
        uVP: VP,
        uSun: Sun,
        uBoil: boil,
        uDent: dv,
        uPush: pv,
        uEye: eye,
        uL: L,
        uPaper: paper,
        uFlick: flick,
        uP0: papers[0],
        uP1: papers[1],
        uCut: cut,
      };
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shF);
      gl.viewport(0, 0, SH, SH);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bindVertexArray(tube[0]);
      use(dark, { ...all, uShade: 1 });
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      gl.drawElementsInstanced(gl.TRIANGLES, tube[1], gl.UNSIGNED_SHORT, 0, n);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.ms);
      gl.viewport(0, 0, w, h);
      gl.clearColor(...paper.map((v) => Math.sqrt(v * 0.5)), 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, shT);
      use(clay, { ...all, uShade: 0 });
      gl.drawElementsInstanced(gl.TRIANGLES, tube[1], gl.UNSIGNED_SHORT, 0, n);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(sheet[0]);
      use(paper0, all);
      gl.drawElements(gl.TRIANGLES, sheet[1], gl.UNSIGNED_SHORT, 0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.ms);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.res);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(quad[0]);
      const post = {
        uC: 2,
        uZ: 3,
        uA: 4,
        uRes: [w, h],
        uCam: [near, far, tan, asp],
        uShift: shift,
        uT: tick % 97,
        uFocus: focus,
        uBlur: blur,
        uGate: gate,
      };
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, t.c);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, t.z);
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.aoF);
      gl.viewport(0, 0, t.hw, t.hh);
      use(ao, { ...post, uRes: [t.hw, t.hh] });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindTexture(gl.TEXTURE_2D, t.A);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.mF);
      gl.viewport(0, 0, w, h);
      use(mixer, post);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, t.m);
      use(lens, post);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
    paper0 = paper;
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  return { link, size, shoot, soft, data };
}
