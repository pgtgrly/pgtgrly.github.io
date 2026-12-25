// The evening itself: light scattered through real air, and cloud a mile and a half up with the low sun shining into it from underneath.
import { COMMON, QUAD } from './flock.js';
import { mix, clamp } from './kit/shape.js';

// Six moments. alt is how high the sun stands for the air, at and r where its disc is drawn; key, top and low are the light on the cloud from the sun, from above and from below.
export const HOURS = [
  {
    alt: 6.5,
    blush: 0.75,
    at: [0.135, 0.1],
    r: 0.03,
    haze: 1.5,
    ev: 0.56,
    lit: 1.1,
    key: [8.8, 4.9, 2.1],
    top: [0.24, 0.27, 0.34],
    low: [0.38, 0.28, 0.22],
    tilt: 0.03,
    sun: [60, 42, 20],
    cover: 0.56,
    stars: 0,
    lamp: 0,
    ring: 0,
    moon: -0.3,
    mist: 0.8,
    warm: [1.02, 1, 0.97],
  },
  {
    alt: 3.4,
    blush: 0.85,
    at: [0.22, 0.085],
    r: 0.042,
    haze: 1.9,
    ev: 0.8,
    lit: 1.15,
    key: [9.5, 4.5, 1.7],
    top: [0.22, 0.22, 0.33],
    low: [0.38, 0.23, 0.18],
    tilt: -0.005,
    sun: [44, 22, 7],
    cover: 0.6,
    stars: 0,
    lamp: 0,
    ring: 0,
    moon: -0.3,
    mist: 1,
    warm: [1.03, 0.99, 0.96],
  },
  {
    alt: 1.4,
    blush: 1.1,
    at: [0.33, 0.262],
    r: 0.172,
    haze: 2.4,
    ev: 1.7,
    lit: 1.3,
    key: [8.6, 3.0, 1.25],
    top: [0.24, 0.19, 0.3],
    low: [0.4, 0.19, 0.17],
    tilt: -0.04,
    sun: [2.7, 0.2, 0.012],
    cover: 0.6,
    stars: 0,
    lamp: 0.15,
    ring: 1,
    moon: -0.3,
    mist: 1,
    warm: [1.03, 0.98, 0.98],
  },
  {
    alt: -2.6,
    blush: -0.35,
    at: [0.2, -0.14],
    r: 0.172,
    haze: 1.7,
    ev: 1.0,
    lit: 0.17,
    key: [5.6, 1.9, 1.15],
    top: [0.036, 0.042, 0.095],
    low: [0.075, 0.038, 0.055],
    tilt: -0.09,
    sun: [2.7, 0.2, 0.012],
    cover: 0.6,
    stars: 0.3,
    lamp: 1,
    ring: 0,
    moon: -0.12,
    mist: 0.9,
    warm: [1.02, 0.97, 1.04],
  },
  {
    alt: -6.6,
    blush: -1.5,
    at: [0.2, -0.45],
    r: 0.172,
    haze: 1.2,
    ev: 20,
    lit: 1.7,
    key: [0.44, 0.31, 0.47],
    top: [0.06, 0.096, 0.22],
    low: [0.08, 0.092, 0.155],
    tilt: -0.1,
    sun: [2.7, 0.2, 0.012],
    cover: 0.46,
    stars: 0.75,
    lamp: 1,
    ring: 0,
    moon: 0.16,
    mist: 0.9,
    warm: [0.96, 0.98, 1.06],
  },
  {
    alt: -10,
    blush: -1,
    at: [0.2, -0.8],
    r: 0.172,
    haze: 1,
    ev: 50,
    lit: 2.1,
    key: [0.2, 0.25, 0.36],
    top: [0.026, 0.046, 0.11],
    low: [0.031, 0.042, 0.074],
    tilt: 0.2,
    sun: [2.7, 0.2, 0.012],
    cover: 0.44,
    stars: 1,
    lamp: 1,
    ring: 0,
    moon: 0.335,
    mist: 1,
    warm: [0.92, 0.99, 1.08],
  },
];
export const hour = (u) => {
  const i = clamp(Math.floor(u), 0, HOURS.length - 2),
    k = clamp(u - i),
    a = HOURS[i],
    b = HOURS[i + 1],
    out = {};
  for (const n in a)
    out[n] = Array.isArray(a[n])
      ? a[n].map((v, j) => mix(v, b[n][j], k))
      : n === 'ev'
        ? Math.exp(mix(Math.log(a[n]), Math.log(b[n]), k))
        : mix(a[n], b[n], k);
  return out;
};

/* a block of noise to build cloud, ripples and wood from: r billows, g finer billows, b finest, a smooth */
const GRAIN =
  COMMON +
  `in vec2 uv;out vec4 o;uniform float uZ;
vec3 h3(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673U,3812015801U,2798796415U);uint n=(q.x^q.y^q.z);uvec3 r=uvec3(n,n*16807U,n*48271U);r^=r>>15;r*=uvec3(2246822519U);r^=r>>13;return vec3(r)*(1./4294967295.);}
float cells(vec3 p,int f){p*=float(f);ivec3 i=ivec3(floor(p));vec3 r=fract(p);float m=9.;for(int k=0;k<27;k++){ivec3 q=ivec3(k%3,(k/3)%3,k/9)-1,c=(i+q+f)%f;vec3 v=vec3(q)+h3(c+f*31)-r;m=min(m,dot(v,v));}return 1.-clamp(sqrt(m),0.,1.);}
float soft(vec3 p,int f){p*=float(f);ivec3 i=ivec3(floor(p));vec3 r=fract(p),w=r*r*r*(r*(r*6.-15.)+10.);float s=0.;for(int k=0;k<8;k++){ivec3 q=ivec3(k&1,(k>>1)&1,k>>2);vec3 g=h3((i+q)%f+f*17)*2.-1.,a=mix(1.-w,w,vec3(q));s+=dot(g,r-vec3(q))*a.x*a.y*a.z;}return s;}
void main(){vec3 p=vec3(uv,uZ);float s=soft(p,3)*.62+soft(p,6)*.30+soft(p,12)*.15+soft(p,24)*.07;s=clamp(s*.95+.5,0.,1.);float a=cells(p,4)*.62+cells(p,8)*.26+cells(p,16)*.12,b=cells(p,8)*.62+cells(p,16)*.38,c=cells(p,16)*.7+cells(p,24)*.3;o=vec4(clamp((s-(a-1.))/(2.-a),0.,1.),b,c,s);}`;

/* the air. Sunlight comes in through the whole thickness of it, loses its blue on the way, and what is left is scattered towards the eye */
const AIR =
  COMMON +
  `in vec2 uv;out vec4 o;uniform vec4 uBox;uniform vec3 uTo,uMoonTo;uniform float uHaze,uEv,uNight,uBlush;
const float R0=6360.,R1=6460.;const vec3 BR=vec3(5.8,13.5,33.1)*1e-3,BO=vec3(1.0,3.5,.13)*1e-3;
vec3 through(vec3 p,vec3 l){float b=dot(p,l),c=dot(p,p),h=sqrt(max(c-b*b,0.))-R0,shade=b<0.?smoothstep(-5.,9.,h):1.;if(shade<=0.)return vec3(0);float t=-b+sqrt(b*b-c+R1*R1),d=t/12.;vec3 s=vec3(0);for(int i=0;i<12;i++){float y=max(length(p+l*d*(float(i)+.5))-R0,0.);s+=vec3(exp(-y/8.),exp(-y/1.25),max(0.,1.-abs(y-25.)/15.))*d;}return shade*exp(-BR*s.x-uHaze*4.4e-3*s.y-BO*s.z);}
vec3 sky(vec3 v,vec3 l,float I){vec3 p=vec3(0,R0+.03,0),sum=vec3(0),od=vec3(0);float b=dot(p,v),T=-b+sqrt(b*b-dot(p,p)+R1*R1),m=dot(v,l),was=0.,g=.78,g2=.55;float pr=.0597*(1.+m*m),pm=.1193*((1.-g*g)*(1.+m*m))/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));pm=mix(pm,.1193*((1.-g2*g2)*(1.+m*m))/((2.+g2*g2)*pow(1.+g2*g2-2.*g2*m,1.5)),.5);
for(int i=0;i<40;i++){float t=T*pow((float(i)+1.)/40.,2.4),d=t-was;vec3 q=p+v*(was+d*.5);was=t;float y=max(length(q)-R0,0.);vec3 w=vec3(exp(-y/8.),exp(-y/1.25),max(0.,1.-abs(y-25.)/15.))*d;od+=w*.5;vec3 k=exp(-BR*od.x-uHaze*4.4e-3*od.y-BO*od.z),s=through(q,l);sum+=k*s*(BR*w.x*(pr+.030)+uHaze*4.0e-3*w.y*(pm+.022));od+=w*.5;}return sum*I;}
void main(){vec2 d=mix(uBox.xy,uBox.zw,uv);vec3 v=normalize(vec3(d.x,max(d.y,.0015),-1.));vec3 c=sky(v,uTo,20.*uEv);c*=mix(vec3(1),vec3(1.04,.80,.72),uBlush*smoothstep(.45,.0,v.y));if(uNight>0.)c+=sky(v,uMoonTo,.55*uNight)*vec3(.80,.95,1.25);o=vec4(c,1.);}`;

export const LIGHT = `uniform sampler2D uAir,uCloud,uVeil,uDim;uniform highp sampler3D uN;uniform vec4 uBox;uniform vec2 uSunAt,uMoonAt;uniform float uSunR,uTime,uStars,uLamp,uRing,uMist,uPx,uThick;uniform vec3 uSun,uKey,uTop,uLow,uWarm;
vec3 airAt(vec2 d){return texture(uAir,(vec2(d.x,max(d.y,.002))-uBox.xy)/(uBox.zw-uBox.xy)).rgb;}
float sunleft(){return texelFetch(uDim,ivec2(0),0).r;}
// how much a haze between us and a thing lights up when it is looked at towards the sun
float ahead(vec2 d){vec2 s=(d-uSunAt)*vec2(1.,.8);return exp(-dot(s,s)*9.)*.75+.25*exp(-dot(s,s)*1.6);}
`;

/* the cloud: a layer from 1.5 to 3 km, marched from the eye, with a second march towards the sun at every step */
const CLOUD =
  COMMON +
  LIGHT +
  `in vec2 uv;out vec4 o;uniform sampler2D uPrev;uniform vec3 uTo;uniform float uKeep,uJit,uCover,uTurn,uLitCloud;uniform int uSteps;
const float A=1.5,B=2.95;
float thick(vec3 p,bool fine){float h=(p.y-A)/(B-A);if(h<=0.||h>=1.)return 0.;float gone=length(p.xz);vec2 sv=vec2(p.x,p.y)/-p.z-uSunAt;p.xz+=vec2(.018,.006)*uTime+vec2(uTurn,3.);vec2 r=vec2(p.x*.96+p.z*.28,p.z*.96-p.x*.28);float big=texture(uN,vec3(r*vec2(.021,.030),.31)).a*.62+texture(uN,vec3(r*vec2(.062,.105)+.37,.73)).a*.38;
float c=smoothstep(.26,.80,big+(uCover-.5)*.9-.62*smoothstep(12.,34.,gone)-uRing*1.2*smoothstep(uSunR*3.1,uSunR*1.35,length(sv*vec2(.75,1.))+(big-.5)*uSunR*3.4));if(c<=0.)return 0.;vec4 n=texture(uN,vec3(r.x*.19,p.y*.30,r.y*.26));float roof=.42+.58*n.a;float prof=smoothstep(0.,.10,h)*smoothstep(roof,roof*.38,h);float d=clamp((n.r*prof-(1.-c*.80))/(c*.80),0.,1.);if(!fine||d<=0.)return d;
vec4 m=texture(uN,vec3(r.x*.72,p.y*.95,r.y*.80)+n.a*.1);float e=mix(m.g,1.-m.g,smoothstep(.1,.5,h))*.66+m.b*.34;return clamp((d-e*.36*(1.-d*.7))/(1.-e*.30),0.,1.);}
float hg(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
void main(){vec2 d=mix(uBox.xy,uBox.zw,uv);vec3 v=normalize(vec3(d.x,max(d.y,.004),-1.));float t0=A/v.y,t1=min(B/v.y,95.),m=dot(v,uTo);float jit=fract(h2(gl_FragCoord.xy)+uJit);vec3 sum=vec3(0);float T=1.,far=0.,wt=0.;float f0=hg(m,.82),f1=hg(m,.45),f2=hg(m,.10);
if(t0<90.){float st=(t1-t0)/float(uSteps),t=t0+st*jit;for(int i=0;i<uSteps;i++,t+=st){vec3 p=v*t;float n=thick(p,true);if(n>0.){float od=0.,s=.045,q=.03;for(int k=0;k<6;k++){od+=thick(p+uTo*q,k<2)*s;q+=s;s*=1.85;}
 od*=5.;float h=(p.y-A)/(B-A);// light that has bounced once, twice, many times goes deeper each time and forgets where it came from
 float s1=exp(-od)*f0*1.05+exp(-od*.42)*f1*.62+exp(-od*.13)*f2*.42;float dust=1.-.55*exp(-n*6.);vec3 L=uKey*s1*dust*uLitCloud+mix(uLow*(1.-h*.7),uTop,smoothstep(.0,.9,h))*(.50+.5*exp(-n*3.));
 float a=1.-exp(-n*4.6*st*min(1.,3.2/st));sum+=T*a*L;far+=T*a*t;wt+=T*a;T*=1.-a;if(T<.015){T=0.;break;}}}}
// ice, five miles up, combed into streaks
vec3 c=vec3(0);{float tt=8./v.y;float hole=1.-uRing*smoothstep(uSunR*2.,uSunR*1.25,length(d-uSunAt));vec2 g=v.xz*tt;if(tt<120.){float w=texture(uN,vec3(g*vec2(.011,.017)+uTime*.00006,.12)).a;vec2 k=vec2(g.x*.83+g.y*.55,g.y*.83-g.x*.55);float i=texture(uN,vec3(k*vec2(.085,.030)+w*.35,.55)).a*.6+texture(uN,vec3(k*vec2(.26,.075)+w*.6,.9)).a*.4;float a=smoothstep(.40,.86,i*.8+w*.36-.06)*.34*smoothstep(95.,34.,tt)*hole;c=(uKey*uLitCloud*.3*(f1*.55+f0*.05+.018)+uTop*.55)*a;sum+=T*c;T*=1.-a*.45;}}
// the further off, the more it goes over to the colour of the air in front of it
if(wt>0.){far/=wt;float k=1.-exp(-pow(far*.024,1.35));vec3 b=airAt(d);sum=mix(sum,b*wt,k);}
vec4 now=vec4(sum,T);vec4 was=texture(uPrev,uv);o=mix(now,was,uKeep);if(any(isnan(o))||any(isinf(o)))o=vec4(0,0,0,1);}`;

/* everything beyond the marsh, for the eye and for the water: air, stars, sun, moon, cloud, and the far shore */
export const BEYOND = `
float crowns(float x,float s,float k){float v=0.;for(int i=-1;i<=1;i++){float c=floor(x*s)+float(i),a=hash(c*1.7+k),b=hash(c*2.9+k+4.),e=hash(c*.77+k+8.);float q=(x-(c+.15+.7*a)/s)*s/(.45+.75*b);v=max(v,(.30+.70*e*e)*sqrt(max(0.,1.-q*q)));}return v;}
vec3 far(vec2 d,vec3 c,float px){if(d.y>.075)return c;vec3 hz=airAt(vec2(d.x,.004)),day=(uTop*.55+uLow*.45);float sl=sunleft(),fw=ahead(d);
for(int i=0;i<4;i++){float f=float(i),h,x=d.x+f*3.7;if(i<2)h=.024-.009*f+(.024-.006*f)*(texture(uN,vec3(x*(.42+.3*f),.21+f*.3,.4)).a-.3)*1.7+.0014*texture(uN,vec3(x*9.,.3,f)).a;else{float w=texture(uN,vec3(x*(.9+f*.4),.6,.7)).a;h=.0062-.0014*(f-2.)+.016*smoothstep(.36,.78,w)*crowns(x,46.+f*21.,f*9.)*(1.2-.28*f+.5)+.008*crowns(x,130.+f*60.,f*5.)*smoothstep(.3,.6,w)+.0035*texture(uN,vec3(x*21.,.8,f*.2)).g;}
 float t=smoothstep(px*.8,-px*.8,d.y-h);if(t<=0.)continue;float deep=f<.5?.13:f<1.5?.25:f<2.5?.50:.74;
 vec3 g=day*mix(vec3(.10,.11,.08),vec3(.050,.055,.030),f/3.)*(.6+.9*texture(uN,vec3(d.x*30.,d.y*42.,f*.3)).g);float foot=exp(-max(d.y,0.)*(f>1.5?150.:70.))*uMist;
 vec3 veil=hz*(.86+.34*fw*sl);vec3 l=mix(veil,g,deep*(1.-.62*foot));l+=uKey*fw*.020*sl*(1.-deep*.6)*smoothstep(h-.010,h,d.y);c=mix(c,l,t);}
return c;}
vec3 beyond(vec2 d,float px,float discs){float e=max(d.y,0.);vec3 c=airAt(d);vec2 at=(vec2(d.x,e)-uBox.xy)/(uBox.zw-uBox.xy);vec4 k=texture(uCloud,at);
if(uStars>.01){vec2 g=d*88.,i=floor(g);float h=h2(i);vec2 q=vec2(h2(i+3.),h2(i+9.))*.8+.1;float tw=.72+.28*sin(uTime*(1.+h*3.)+h*90.);float m=smoothstep(.93,1.,h);c+=mix(vec3(.75,.85,1.),vec3(1.,.86,.7),h2(i+5.))*m*m*tw*uStars*1.6*exp(-pow(length(fract(g)-q)/(.030+px*70.),2.))*smoothstep(.02,.22,e);
 vec2 mw=vec2(d.x*.8+d.y*.6,d.y*.8-d.x*.6);float band=exp(-pow((mw.y-.28+.06*(texture(uN,vec3(mw*1.4,.2)).a-.5))*7.,2.));c+=vec3(.05,.058,.085)*uStars*uStars*band*(.3+1.4*pow(texture(uN,vec3(mw*2.3,.6)).a,2.))*smoothstep(.03,.3,e);}
float sl=sunleft();vec2 s=d-uSunAt;float l=length(s);
if(uSunAt.y>-uSunR*1.4){float big=smoothstep(.05,.14,uSunR);float disc=smoothstep(uSunR+px,uSunR-px,l),limb=sqrt(max(0.,1.-l*l/(uSunR*uSunR)));vec3 sc=uSun*mix(1.,mix(.50,1.,limb),.55+.35*big);if(big>0.){float low=smoothstep(uSunR,-uSunR,s.y);sc*=mix(vec3(1),vec3(.86,.46,.40),low*.62*big);float bar=texture(uN,vec3(d.x*.7+.2,d.y*7.,.4)).a*.6+texture(uN,vec3(d.x*1.9,d.y*21.,.8)).a*.4;sc*=1.-big*.42*smoothstep(.50,.68,bar)*smoothstep(uSunR*1.1,-uSunR*.7,s.y);}
 c=mix(c,sc,disc*discs);c+=uSun*vec3(1.,.86,.72)*(uSunR*uSunR)*(.030/(l*l+uSunR*uSunR*.55))*(1.-disc)*(1.-big*.8)*sl;
 if(uRing>.01){float r=(l-uSunR*1.125)/(uSunR*.105);float halo=smoothstep(1.35,.72,abs(r));c=mix(c,vec3(1.5,1.30,1.04)*(.93+.07*texture(uN,vec3(d*2.2,.3)).a),halo*uRing*.86*discs);}}
vec2 mo=d-uMoonAt;float ml=length(mo);if(uMoonAt.y>-.1){float R=.043,up=smoothstep(0.,.3,uMoonAt.y);vec3 mc=mix(vec3(1.,.62,.34),vec3(.95,.97,1.),up);c+=mc*(.0009/(ml*ml+.004)+.10*exp(-ml*7.))*smoothstep(-.1,.10,uMoonAt.y);float md=smoothstep(R+px,R-px,ml);if(md>0.){vec2 q=mo/R;float z=sqrt(max(0.,1.-dot(q,q)));vec3 n=vec3(q,z);float sea=texture(uN,n*.21+vec3(.31,.12,.4)).a*.65+texture(uN,n*.52+.2).a*.35,pit=texture(uN,n*1.3).g;float lit=smoothstep(-.12,.5,dot(n,normalize(vec3(-.62,.30,.72))));c=mix(c,mc*(1.75*mix(.50,1.,smoothstep(.40,.60,sea))*(.86+.24*pit))*(lit*.94+.03),md*discs);}}
c=c*k.a+k.rgb;return c;}
// the flock is thick enough to stand between us and the light
float veil(vec2 d){return exp(-texture(uVeil,(d-uBox.xy)/(uBox.zw-uBox.xy)).r*uThick);}
`;

const dir = (x, y) => {
  const l = Math.hypot(x, y, 1);
  return [x / l, y / l, -1 / l];
};
export function sky(gl, make, w, tools) {
  const { pass, tex, room, bind } = tools,
    prog = { grain: make(QUAD, GRAIN), air: make(QUAD, AIR), cloud: make(QUAD, CLOUD) },
    K = {};
  const G = 64,
    n = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_3D, n);
  gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, G, G, G);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.REPEAT],
    [gl.TEXTURE_WRAP_T, gl.REPEAT],
    [gl.TEXTURE_WRAP_R, gl.REPEAT],
  ])
    gl.texParameteri(gl.TEXTURE_3D, k, v);
  K.noise = n;
  let cut = false;
  K.grain = () => {
    if (cut) return;
    cut = true;
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.viewport(0, 0, G, G);
    gl.useProgram(prog.grain.p);
    gl.bindVertexArray(tools.quad);
    for (let z = 0; z < G; z++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, n, 0, z);
      gl.uniform1f(prog.grain.u.uZ, (z + 0.5) / G);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.deleteFramebuffer(f);
  };
  const AW = 160,
    AH = 112,
    air = tex(AW, AH, gl.RGBA16F),
    fa = room(air);
  K.air = air;
  let CW = 2,
    CH = 2,
    cl = [],
    fc = [],
    c = 0;
  K.size = (W, H, k) => {
    const a = clamp(W / H, 0.4, 2.6),
      q = Math.sqrt(k / a);
    CW = Math.round(q * a);
    CH = Math.round(q);
    cl.forEach((t) => gl.deleteTexture(t));
    fc.forEach((f) => gl.deleteFramebuffer(f));
    cl = [0, 1].map(() => tex(CW, CH, gl.RGBA16F));
    fc = cl.map((t) => room(t));
    K.cloud = cl[0];
    seen = -9;
  };
  let seen = -9,
    band = 0,
    count = 0,
    turn = 0;
  // the eye never moves and cloud is slow, so each frame only refines what is there. When the light is changing it is worked out afresh
  K.step = (h, u, { patient = 0, steps = 34, bands = 3 } = {}) => {
    const moved = Math.abs(u - seen) > 0.0015;
    if (moved) {
      seen = u;
      const p = prog.air;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fa);
      gl.viewport(0, 0, AW, AH);
      gl.useProgram(p.p);
      gl.uniform4f(p.u.uBox, ...w.box);
      const a = (h.alt * Math.PI) / 180,
        s = dir(h.at[0], 0),
        c0 = Math.cos(a);
      gl.uniform3f(p.u.uTo, s[0] * c0, Math.sin(a), s[2] * c0);
      gl.uniform3f(p.u.uMoonTo, ...dir(w.moonAt[0], Math.max(0.02, h.moon)));
      gl.uniform1f(p.u.uNight, h.stars * h.stars * clamp((h.moon + 0.1) * 4));
      gl.uniform1f(p.u.uHaze, h.haze);
      gl.uniform1f(p.u.uBlush, h.blush);
      gl.uniform1f(p.u.uEv, h.ev);
      gl.bindVertexArray(tools.quad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      count = 0;
    }
    const go = (i, n, keep) => {
      const p = prog.cloud,
        j = 1 - c;
      pass(p, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fc[j]);
      gl.viewport(0, 0, CW, CH);
      bind(p.u.uPrev, cl[c], 6);
      const night = clamp(-h.alt / 3 - 1.2),
        t = [mix(h.at[0], w.moonAt[0], night), mix(h.tilt, 0.28, night)];
      gl.uniform3f(p.u.uTo, ...dir(...t));
      gl.uniform1f(p.u.uCover, h.cover);
      gl.uniform1f(p.u.uLitCloud, h.lit);
      gl.uniform1f(p.u.uTurn, w.turn || 0);
      gl.uniform1f(p.u.uJit, (turn = (turn + 0.61803) % 1));
      gl.uniform1i(p.u.uSteps, steps);
      gl.uniform1f(p.u.uKeep, keep);
      gl.bindVertexArray(tools.quad);
      if (n > 1) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fc[c]);
        gl.blitFramebuffer(0, 0, CW, CH, 0, 0, CW, CH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, Math.floor((CH * i) / n), CW, Math.ceil(CH / n) + 1);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
      c = j;
      K.cloud = cl[c];
    };
    if (patient) {
      for (let i = 0; i < patient; i++) go(0, 1, i ? i / (i + 1) : 0);
      count = 99;
    } else if (count < 6) {
      go(0, 1, count ? 0.55 : 0.25);
      count++;
    } else {
      go(band, bands, 0.9);
      band = (band + 1) % bands;
    }
  };
  return K;
}
