// Light. The sun stands outside; every ray that reaches the hall has come through one pane or another, so for any point inside
// we walk back towards the sun, see where that line crosses the window, and take the colour of the glass there.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';

export const NOISE =
  GLSL.NOISE +
  `
uniform float uT;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float f2(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
/* everything the glass can show of the world outside: d is the way you look */
export const OUTSIDE = `
uniform vec3 uS,uZen,uHor,uDisc,uLand;uniform vec4 uWx;uniform float uFlash,uStar; // uWx: rain, snow, cloud, wind
vec3 outside(vec3 d,float soft){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(clamp(y*1.25,0.,1.),.6));float s=max(dot(d,uS),0.);
vec2 q=d.xy/max(-d.z,.2);float cl=smoothstep(.62-.42*uWx.z,.98-.34*uWx.z,f2(q*vec2(1.5,3.2)+vec2(uT*.006,0.)+3.));c=mix(c,mix(uHor*1.25,uZen*.8+uHor*.35,uWx.z),cl*.7);
c+=uDisc*(pow(s,7.)*.05+pow(s,60.)*.16+(1.-soft)*pow(s,900.)*1.2);
if(uStar>0.&&soft<.5){vec2 g=q*46.,i=floor(g);vec3 r=h23(i);c+=uStar*smoothstep(.10*r.z,0.,length(fract(g)-.2-.6*r.xy))*pow(r.z,6.)*2.5;}
float h1=.10+.075*n2(vec2(q.x*2.1+3.,1.))+.05*n2(vec2(q.x*5.+9.,4.)),h2=.015+.07*n2(vec2(q.x*3.3+31.,2.))+(1.-soft)*.02*n2(vec2(q.x*70.,8.));float e=mix(.004,.09,soft);
c=mix(c,mix(uLand,uHor,.55),smoothstep(h1+e,h1-e,q.y));c=mix(c,uLand*(.8+.5*n2(q*vec2(9.,40.))),smoothstep(h2+e,h2-e,q.y));return c+uFlash*vec3(.8,.9,1.2)*(.5+f2(q*3.));}`;
export const LIGHT = `
uniform sampler2D uWin,uSh;uniform vec4 uWR;uniform vec3 uS2,uSC,uSC2,uAmb[6],uAmbP[6],uPool,uPoolC,uCan[4],uCanC,uFill;uniform mat4 uShM;
vec3 pane(vec2 q,float l){vec2 u=vec2(q.x/uWR.x*.5+.5,(q.y-uWR.z)/uWR.y),e=smoothstep(vec2(-.004),vec2(.004),u)*smoothstep(vec2(1.004),vec2(.996),u);return textureLod(uWin,u,l).rgb*e.x*e.y;}
vec3 beam(vec3 p,vec3 S,float more){if(S.z>-.03||p.z<.01)return vec3(0.);float t=p.z/-S.z;return pane(p.xy+S.xy*t,log2(max(1.,t*.0085*uWR.w))+more);}
float shade(vec3 p){vec4 s=uShM*vec4(p,1.);vec3 c=s.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float k=0.;for(int i=0;i<4;i++)k+=step(c.z-.0022,texture2D(uSh,c.xy+(vec2(i&1,i>>1)-.5)*.0011).x);return k*.25;}`;
const LIT = `
vec3 lit(vec3 p,vec3 n,vec3 v,vec3 alb,float rough,float shine,float o){float ns=dot(n,uS);vec3 D=vec3(0.),R=vec3(0.);
if(ns>0.){vec3 b=beam(p,uS,0.)*uSC*shade(p+n*.03);D+=b*ns;vec3 h=normalize(uS+v);float a=rough*rough+.004;float x=max(dot(n,h),0.);x=x*x*(a*a-1.)+1.;R+=b*ns*min(a*a/(3.14*x*x)*.04,3.)*shine;}
if(uSC2.r>0.){float k=dot(n,uS2);if(k>0.)D+=beam(p,uS2,1.)*uSC2*k;}
vec3 A=vec3(0.);for(int i=0;i<6;i++){vec3 d=uAmbP[i]-p;float l=dot(d,d);d/=sqrt(l);A+=uAmb[i]*max(dot(n,d)*.8+.2,0.)*clamp(-d.z*1.4+.15,0.,1.)/(l+2.5);}
{vec3 d=uPool-p;float l=dot(d,d);d/=sqrt(l+.01);A+=uPoolC*max(dot(n,d)*.75+.25,0.)/(l+6.);}
for(int i=0;i<4;i++){vec3 d=uCan[i]-p;float l=dot(d,d);d/=sqrt(l+.001);D+=uCanC*max(dot(n,d)*.85+.15,0.)/(l+.12);}
A+=uFill*(.6+.4*n.y);
vec3 r=reflect(-v,n);if(r.z<-.04&&shine>.02){float t=p.z/-r.z;vec2 q=p.xy+r.xy*t;float f=(.035+.965*pow(1.-max(dot(n,v),0.),5.))*shine,l=log2(max(1.,t*rough*rough*1.6*uWR.w)+1.);vec3 w=vec3(0.);for(int i=-1;i<2;i++)w+=pane(q+vec2(0.,float(i)*t*rough*.16),l);R+=w/3.*uWinL*f;}
return alb*(D*mix(1.,o,.4)+A*o)+R*o;}`;

export class Light {
  constructor(look, win) {
    this.look = look;
    const v3 = (a = 0, b = 0, c = 0) => ({ value: new T.Vector3(a, b, c) }),
      list = (n) => ({ value: Array.from({ length: n }, () => new T.Vector3()) });
    this.res = win.tall ? 640 : 1024;
    const w = this.res,
      h = Math.round((w * win.H) / win.W);
    this.win = new T.WebGLRenderTarget(w, h, {
      type: T.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
    });
    this.sh = new T.WebGLRenderTarget(1024, 1024, {
      depthTexture: new T.DepthTexture(1024, 1024, T.UnsignedIntType),
    });
    this.sh.depthTexture.minFilter = this.sh.depthTexture.magFilter = T.NearestFilter;
    this.u = {
      uWin: { value: this.win.texture },
      uSh: { value: this.sh.depthTexture },
      uWR: { value: new T.Vector4(win.W / 2, win.H, win.sill, w / win.W) },
      uS: v3(0, 0.7, -0.7),
      uS2: v3(0.5, 0.5, -0.7),
      uSC: v3(4, 4, 4),
      uSC2: v3(),
      uAmb: list(6),
      uAmbP: list(6),
      uPool: v3(0, 0, 4),
      uPoolC: v3(),
      uCan: list(4),
      uCanC: v3(),
      uFill: v3(),
      uWinL: v3(1, 1, 1),
      uShM: { value: new T.Matrix4() },
      uZen: v3(0.3, 0.5, 0.9),
      uHor: v3(0.9, 0.95, 1),
      uDisc: v3(8, 7, 6),
      uLand: v3(0.1, 0.15, 0.08),
      uWx: { value: new T.Vector4() },
      uT: { value: 0 },
      uFlash: { value: 0 },
      uStar: { value: 0 },
      uDust: { value: 1 },
      uCamP: v3(),
    };
    this.cam = new T.OrthographicCamera(-9, 9, 9, -9, 1, 46);
    this.black = new T.MeshBasicMaterial({ side: T.DoubleSide });
    this.black.colorWrite = false;
    // shafts: walk each line of sight through the dusty air and add up the light met on the way
    const U = look.U;
    look.mRays = look.mat(
      NOISE +
        'uniform vec3 uS,uWinL;' +
        LIGHT +
        `uniform sampler2D tD;uniform mat4 uInv,uCam;uniform float uDust;uniform vec4 uWx;void main(){vec4 a=uInv*vec4(vec3(vUv,texture2D(tD,vUv).x)*2.-1.,1.);vec3 e=(uCam*vec4(a.xyz/a.w,1.)).xyz,o=uCam[3].xyz;vec3 d=e-o;float L=length(d);d/=L;L=min(L,40.);if(d.z<0.)L=min(L,(o.z-.02)/-d.z);float t0=max(0.,(o.z-13.)/max(-d.z,.01));float n=${win.tall ? '22.' : '28.'},st=max(L-t0,0.)/n,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058)))+uT*.37);vec3 s=vec3(0.);float mu=max(dot(d,uS),0.),ph=.35+1.5*pow(mu,3.)+2.2*pow(mu,24.);for(float i=0.;i<n;i++){vec3 p=o+d*(t0+(i+j)*st);if(p.y<0.||p.z<.02)continue;float k=.55+.9*n2(p.xy*.8+vec2(p.z*.7,uT*.05))*n2(p.zy*1.7+vec2(uT*.04,-uT*.03));s+=beam(p,uS,.5)*shade(p)*k*exp(-p.y*.05);
if(uSC2.r>0.)s+=beam(p,uS2,2.)*uSC2/max(uSC.g,.05)*.4;}vec3 g=vec3(0.);for(int i=0;i<4;i++){vec3 q=uCan[i]-o;float b=clamp(dot(q,d),0.,L);g+=uCanC*.012/(dot(q-d*b,q-d*b)+.02);}s=max(vec3(0.),mix(vec3(dot(s,vec3(.3,.55,.15))),s,1.9))*mix(.42,1.,smoothstep(.0,.35,e.z));gl_FragColor=vec4(s*st*uSC*ph*uDust+g,1.);}`,
      { ...this.u, tD: U.tD, uInv: U.uInv, uCam: U.uCam },
    );
  }
  // the hall's own shadows: pews, columns, candlesticks, the cat
  shadows(scene, hide) {
    const { cam, u } = this,
      S = u.uS.value,
      r = this.look.r;
    cam.position.set(0, 2.5, 5).addScaledVector(S, 22);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 2.5, 5);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();
    u.uShM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const was = hide.map((o) => o.visible);
    hide.forEach((o) => (o.visible = false));
    scene.overrideMaterial = this.black;
    r.setRenderTarget(this.sh);
    r.clear();
    r.render(scene, cam);
    scene.overrideMaterial = null;
    hide.forEach((o, i) => (o.visible = was[i]));
    r.setRenderTarget(null);
  }
}
// one shader for all that is not glass. aM: roughness, what it is made of, glow. Kinds: 0 cut stone, 1 wall in courses, 2 floor, 3 oak, 4 brass or iron, 5 wax, 6 flame, 7 plain
export function matter(light, tiles, { extra = '', uniforms = {}, side = T.FrontSide, defines = {} } = {}) {
  const u = {
    ...light.u,
    tSc: { value: tiles.stone.c },
    tSn: { value: tiles.stone.n },
    tOc: { value: tiles.oak.c },
    tOn: { value: tiles.oak.n },
    uWet: { value: new T.Vector4(0, 0, 0, 0) },
    ...uniforms,
  };
  return new T.ShaderMaterial({
    side,
    uniforms: u,
    defines,
    vertexColors: true,
    vertexShader:
      'attribute vec3 aM;varying vec3 vP,vN,vC,vM,vO;void main(){vec4 w=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;n=mat3(instanceMatrix)*n;\n#endif\nw=modelMatrix*w;vO=position;vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);vC=color;vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:
      NOISE +
      'varying vec3 vP,vN,vC,vM,vO;uniform vec3 uS,uWinL,uCamP;uniform sampler2D tSc,tSn,tOc,tOn;uniform vec4 uWet;' +
      LIGHT +
      LIT +
      `
void grain(sampler2D C,sampler2D N,vec3 p,vec3 g,float s,float b,out vec3 c,out vec3 n,out float o,out float h){vec3 w=pow(abs(g),vec3(6.));w/=w.x+w.y+w.z;vec4 x=texture2D(C,p.zy*s),y=texture2D(C,p.xz*s+.3),z=texture2D(C,p.xy*s+.6),a=texture2D(N,p.zy*s),d=texture2D(N,p.xz*s+.3),e=texture2D(N,p.xy*s+.6);c=x.rgb*x.rgb*w.x+y.rgb*y.rgb*w.y+z.rgb*z.rgb*w.z;vec3 t=vec3(0.,a.y*2.-1.,a.x*2.-1.)*w.x+vec3(d.x*2.-1.,0.,d.y*2.-1.)*w.y+vec3(e.x*2.-1.,e.y*2.-1.,0.)*w.z;n=normalize(g+t*b);o=a.z*w.x+d.z*w.y+e.z*w.z;h=a.w*w.x+d.w*w.y+e.w*w.z;}
// joints between blocks: how deep, which block, and which way the edge leans
float joint(vec2 q,vec2 s,float gap,out vec2 id,out vec2 lean){float r=floor(q.y/s.y);q.x+=mod(r,2.)*s.x*.5+h11(r)*.3;id=vec2(floor(q.x/s.x),r);vec2 f=vec2(fract(q.x/s.x)*s.x,fract(q.y/s.y)*s.y);vec2 a=min(f,s-f);lean=vec2(a.x<gap*2.?sign(f.x-s.x*.5)*smoothstep(gap*2.,gap*.5,a.x):0.,a.y<gap*2.?sign(f.y-s.y*.5)*smoothstep(gap*2.,gap*.5,a.y):0.);return smoothstep(gap,gap*.35,min(a.x,a.y));}
void main(){vec3 g=normalize(vN);if(!gl_FrontFacing)g=-g;vec3 v=normalize(uCamP-vP),c,n,gl=vec3(0.);float o=1.,h=.5,r=vM.x,k=vM.y,sh=0.;vec2 id,le;
if(k<2.5){grain(tSc,tSn,vP,g,k<1.5?.55:.40,k<1.5?.9:.35,c,n,o,h);c*=vC;if(k>.5&&k<1.5){vec2 q=abs(g.z)>.7?vP.xy:vP.zy;float j=joint(q,vec2(1.05,.46),.012,id,le);vec3 t=vec3(0.);if(abs(g.z)>.7)t.xy=le;else t.zy=le;n=normalize(n+t*.5);c*=mix(1.,.4,j)*(.78+.44*h21(id));o*=1.-.6*j;}
if(k>1.5){vec2 q=vP.xz;float j=joint(q,vec2(1.32,.92),.008,id,le);vec3 z=h23(id+3.);c=mix(c,c*vec3(.55,.5,.5),step(.80,z.x))*(.80+.40*z.y);n=normalize(vec3(n.x*.55+(z.x-.5)*.012+le.x*.35,1.,n.z*.55+(z.z-.5)*.012+le.y*.35));float worn=exp(-vP.x*vP.x*.25)*.5+.5*f2(vP.xz*.9);r=mix(.34,.13,clamp(worn*1.1,0.,1.))+.25*(1.-h);sh=mix(.65,1.25,worn)*(1.-j);c*=mix(1.,.35,j);o*=1.-.5*j;if(uWet.w>0.){float d=length((vP.xz-uWet.xy)*vec2(1.,1.25))+.16*n2(vP.xz*4.)+.05*n2(vP.xz*13.);float w=smoothstep(uWet.w,uWet.w-.10,d);n=normalize(mix(n,vec3(0.,1.,0.),w));if(w>0.)for(int i=0;i<3;i++){float t=uT*1.4+float(i)*.37,f=fract(t);vec2 a=uWet.xy+(h23(vec2(floor(t),float(i))).xy-.5)*uWet.w*.9,b=vP.xz-a;float l=length(b),y=sin((l-f*.7)*52.)*exp(-abs(l-f*.7)*16.)*(1.-f)*w;n.xz+=b/(l+.01)*y*.10;}n=normalize(n);r=mix(r,.03,w);sh=mix(sh,3.,w);c*=mix(1.,.45,w);}}}
else if(k<3.5){grain(tOc,tOn,vP.zxy*vec3(1.,1.,1.),g.zxy,.7,.5,c,n,o,h);n=n.yzx;c*=vC;r=.30+.3*(1.-h);sh=.9;}
else{c=vC;n=g;sh=k<4.5?3.:.3;}
if(k>4.5&&k<5.5)gl+=c*uCanC*.05*smoothstep(-.35,.0,vO.y);if(k>5.5&&k<6.5){float y=clamp(vO.y*3.2+.5,0.,1.);gl=mix(vec3(.25,.45,1.2),vec3(2.6,1.35,.34),smoothstep(0.,.35,y))*uCanC*1.1*(1.05-y*.5);c=vec3(0.);}
${extra}
gl_FragColor=vec4(lit(vP+g*.004,n,v,c,r,sh,o)+gl,1.);}`,
  });
}
export { LIT };
