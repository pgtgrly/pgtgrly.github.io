/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass of the monitor: a real curved tube with a beam, three colours of dots, and light that falls out of it on to the room.
import * as T from './kit/three.min.js';

export const BULGE = 7.6; // the glass is a piece of a ball this big, in units of ten centimetres
const THICK = 0.05;
const GAIN = 1.5; // how bright the whitest dot is, next to the room

// how far the glass falls back from its middle at x, y
export const sag = (x, y) => (x * x + y * y) / (2 * BULGE);

const PHOSPHOR = `
varying vec2 vPic;varying vec3 vLocal;uniform sampler2D uSignal;uniform vec2 uDots,uPane;uniform float uTriads,uGain,uPower,uClock;uniform vec3 uEye;varying vec3 vRoom;uniform vec3 uStand;
float dust(vec2 p){vec2 i=floor(p),f=fract(p)-.5;vec3 r=fract(sin(vec3(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3)),dot(i,vec2(419.2,371.9))))*43758.5453);return r.z>.93?smoothstep(.16*r.x+.03,0.,length(f-(r.xy-.5)*.6)):0.;}
vec3 picture(vec2 uv,float lod){return pow(textureLod(uSignal,uv,lod).rgb,vec3(2.2));}
// what the front of the glass gives back: a window behind you with its blind half down, and the lamp
vec3 mirror(vec3 n){
  vec3 e=normalize(vRoom-uStand),r=reflect(e,n);if(r.z<.05)return vec3(0.);
  vec2 p=(vRoom+r*((13.-vRoom.z)/r.z)).xy-vec2(-6.4,6.6),a=abs(p);
  float frame=smoothstep(2.3,2.24,a.x)*smoothstep(3.0,2.94,a.y)*smoothstep(.05,.11,abs(p.x))*smoothstep(.05,.11,abs(p.y+.4));
  float blind=p.y>.3?smoothstep(.12,.3,abs(fract(p.y*3.2)-.5)):1.;
  float fres=.045+.95*pow(1.-max(dot(-e,n),0.),5.);
  return vec3(.30,.42,.78)*frame*mix(.35,1.,blind)*(1.-.25*p.y/3.)*fres*1.15;
}
vec3 tube(){
  vec3 look=normalize(vLocal-uEye); // the dots sit behind the thickness of the glass
  vec2 uv=vPic+look.xy/max(.2,-look.z)*${THICK.toFixed(3)}/uPane;
  
  vec2 px=uv*uDots;float foot=max(length(dFdx(px)),length(dFdy(px))); // dots of the picture in one dot of yours
  vec3 far=pow(texture2D(uSignal,uv).rgb,vec3(2.2)),c=far;
  float near=smoothstep(.62,.26,foot);
  if(near>0.){
    float row=floor(px.y-.5);vec3 beam=vec3(0.);
    for(int j=0;j<=1;j++){
      float y=row+float(j)+.5,x=px.x-.5,i=floor(x),f=x-i;f=smoothstep(.18,.82,f);
      vec3 a=picture(vec2((i+.5)/uDots.x,y/uDots.y),0.),b=picture(vec2((i+1.5)/uDots.x,y/uDots.y),0.),q=mix(a,b,f);
      vec3 wide=.30+.24*sqrt(q);float d=px.y-y;beam+=q*exp(-d*d/(wide*wide))*(.62/wide);
    }
    c=mix(c,beam,near);
  }
  float pitch=uTriads*3.,fine=length(fwidth(uv))*pitch,mask=smoothstep(.95,.38,fine);
  if(mask>0.){
    vec2 g=vec2(uv.x*pitch,uv.y*pitch*uDots.y/uDots.x/.866);float r=floor(g.y),o=mod(r,2.)*.5,i=floor(g.x-o);
    vec2 d=vec2(fract(g.x-o)-.5,(fract(g.y)-.5)*.866);float k=mod(i-(r-mod(r,2.))*.5-r,3.);
    vec3 lit=vec3(k<.5,k>.5&&k<1.5,k>1.5);float dot_=smoothstep(.47,.30,length(d));
    c*=mix(vec3(1.),lit*dot_*2.35+.52,mask); // a softer mask than a real one, or the colours turn
  }
  c+=(picture(uv,3.)*.055+picture(uv,5.)*.05); // light spreads inside the glass
  vec2 e=(abs(uv-.5)-.5)*uDots;vec2 q=max(e+46.,0.);float round_=length(q)-46.,edge=1.-smoothstep(-1.2,.8,round_);
  c*=edge;c+=vec3(.004,.0036,.005);
  float roll=.985+.015*sin((uv.y*2.+uClock*.35)*6.2831); // the slow bar that rolls up every old tube
  c*=roll*(1.-.24*dot(uv-.5,uv-.5));
  float specks=dust(vLocal.xy*17.)+dust(vLocal.xy*41.+3.)*.6;
  return c*uGain*uPower*(1.-.35*min(specks,1.))+specks*(picture(uv,6.)*.05+.002);
}`;

// What the screen throws on everything near it: twelve patches of its own picture, and a blurred mirror for smooth things.
const SPILL_HEAD = `
uniform sampler2D uSignal;uniform mat4 uTubeIn,uCamOut;uniform vec2 uPane;uniform float uSpill,uLast;
vec3 patchOf(vec2 uv,float lod){return pow(textureLod(uSignal,uv,lod).rgb,vec3(2.2));}`;
const SPILL = `
{
  vec3 P=(uTubeIn*uCamOut*vec4(-vViewPosition,1.)).xyz,N=normalize(mat3(uTubeIn)*mat3(uCamOut)*normal),E=normalize(mat3(uTubeIn)*mat3(uCamOut)*normalize(vViewPosition));
  if(P.z>-.02){
    vec3 sum=vec3(0.);
    for(int j=0;j<3;j++)for(int i=0;i<4;i++){
      vec2 uv=(vec2(float(i),float(j))+.5)/vec2(4.,3.);vec3 S=vec3((uv-.5)*uPane,.02),L=S-P;float d2=dot(L,L)+.02;L/=sqrt(d2);
      sum+=patchOf(uv,uLast-2.)*max(dot(N,L),0.)*(max(-L.z,0.)*.75+.25)/d2;
    }
    float area=uPane.x*uPane.y/12.;reflectedLight.directDiffuse+=sum*area*uSpill*diffuseColor.rgb*.3183*3.;
    vec3 R=reflect(-E,N);
    if(R.z<-.001){
      float t=-P.z/R.z;vec2 uv=(P+R*t).xy/uPane+.5;float r=material.roughness,blur=clamp(log2(r*r*t/uPane.x*900.+1.),0.,uLast);
      float soft=.004+r*r*t*.35;vec2 in_=smoothstep(-soft,soft,uv)*smoothstep(-soft,soft,1.-uv);
      float fres=.04+.96*pow(1.-max(dot(E,normalize(E+R)),0.),5.);
      reflectedLight.directSpecular+=patchOf(clamp(uv,0.,1.),blur)*in_.x*in_.y*mix(vec3(fres),diffuseColor.rgb,metalnessFactor)*uSpill*(1.-r*.75);
    }
  }
}`;

export class Tube {
  // `size` is how wide and how high the picture is, in the room
  constructor(screen, size) {
    this.w = size.w;
    this.h = size.h;
    this.dots = { w: screen.w, h: screen.h };
    this.u = {
      uSignal: { value: screen.signal.texture },
      uDots: { value: new T.Vector2(screen.w, screen.h) },
      uTriads: { value: screen.w }, // one group of three colours to a dot of the picture
      uGain: { value: GAIN },
      uPower: { value: 1 },
      uClock: { value: 0 },
      uEye: { value: new T.Vector3(0, 0, 9) },
      uStand: { value: new T.Vector3() },
      uTubeIn: { value: new T.Matrix4() },
      uCamOut: { value: new T.Matrix4() },
      uPane: { value: new T.Vector2(size.w, size.h) },
      uSpill: { value: GAIN * 1.5 },
      uLast: { value: Math.floor(Math.log2(Math.max(screen.w, screen.h))) },
    };
    this.mesh = new T.Mesh(this.shape(), this.glass());
    this.mesh.receiveShadow = false;
    this.point = new T.Vector3();
    this.eye = new T.Vector3();
  }

  // a sheet that bulges, a little larger than the opening it sits behind
  shape() {
    const more = 1.06;
    const g = new T.PlaneGeometry(this.w * more, this.h * more, 40, 40);
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const pic = new Float32Array(p.count * 2);
    const v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      p.setZ(i, -sag(x, y));
      v.set(x / BULGE, y / BULGE, 1).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
      pic.set([x / this.w + 0.5, y / this.h + 0.5], i * 2);
    }
    g.setAttribute('aPic', new T.BufferAttribute(pic, 2));
    return g;
  }

  glass() {
    const m = new T.MeshPhysicalMaterial({
      color: 0x050507,
      roughness: 0.09,
      metalness: 0,
      envMapIntensity: 0.12, // the window it shows is drawn sharp, in mirror()
    });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.u);
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute vec2 aPic;varying vec2 vPic;varying vec3 vLocal,vRoom;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvPic=aPic;vLocal=position;vRoom=(modelMatrix*vec4(position,1.)).xyz;',
        );
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform mat4 uCamOut;' + PHOSPHOR)
        .replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=tube()+mirror(normalize(mat3(uCamOut)*normal));',
        ) // lamps show in it as the room does, soft, and not as burning dots
        .replace(
          '#include <lights_fragment_end>',
          '#include <lights_fragment_end>\nreflectedLight.directSpecular=vec3(0.);',
        );
    };
    m.customProgramCacheKey = () => 'outbreak tube';
    return m;
  }

  // lets a material be lit by the picture on the screen
  light(material) {
    const before = material.onBeforeCompile;
    const key = material.customProgramCacheKey.bind(material);
    material.onBeforeCompile = (sh, r) => {
      before.call(material, sh, r);
      Object.assign(sh.uniforms, this.u);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + SPILL_HEAD)
        .replace('#include <lights_fragment_end>', SPILL + '\n#include <lights_fragment_end>');
    };
    material.customProgramCacheKey = () => key() + ' spill';
    return material;
  }

  /* ---- from the page to the dots of the picture, and back. Both follow the bend of the glass ---- */
  // where on the picture is the point `x, y` of a page `wide` by `high`? Answers [dot, dot], also a little outside the glass
  toDots(camera, x, y, wide, high) {
    const eye = this.eye.setFromMatrixPosition(camera.matrixWorld);
    const way = this.point
      .set((x / wide) * 2 - 1, 1 - (y / high) * 2, 0.5)
      .unproject(camera)
      .sub(eye);
    eye.sub(this.mesh.getWorldPosition(new T.Vector3()));
    let deep = 0;
    let px = 0;
    let py = 0;
    for (let i = 0; i < 4; i++) {
      const k = (deep - eye.z) / way.z;
      px = eye.x + way.x * k;
      py = eye.y + way.y * k;
      deep = -sag(px, py) - THICK;
    }
    return [(px / this.w + 0.5) * this.dots.w, (0.5 - py / this.h) * this.dots.h];
  }
  toPage(camera, dx, dy, wide, high) {
    const x = (dx / this.dots.w - 0.5) * this.w;
    const y = (0.5 - dy / this.dots.h) * this.h;
    const p = this.mesh.localToWorld(this.point.set(x, y, -sag(x, y) - THICK)).project(camera);
    return [(p.x * 0.5 + 0.5) * wide, (0.5 - p.y * 0.5) * high];
  }

  // once a frame, before the picture is taken
  follow(camera, time) {
    this.mesh.updateMatrixWorld();
    this.u.uTubeIn.value.copy(this.mesh.matrixWorld).invert();
    this.u.uCamOut.value.copy(camera.matrixWorld);
    this.u.uEye.value.copy(camera.position).applyMatrix4(this.u.uTubeIn.value);
    this.u.uStand.value.copy(camera.position);
    this.u.uClock.value = time;
  }
}
