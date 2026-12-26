/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Faces: eyes, lids, brows and a mouth, drawn as an inker's marks on a sheet laid over the head.
import * as T from '../kit/three.min.js';
import { clamp, mix } from '../kit/shape.js';
import { P, pen } from '../pen.js';
import { INKS, solid } from './gear.js';

/* a sheet laid on a carved surface from the front, for drawing on */
export function decal(f, x0, x1, y0, y1, n = 34, lift = 0.006, far = 1, id = 51) {
  const g = new T.PlaneGeometry(1, 1, n, n),
    p = g.attributes.position,
    u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = mix(x0, x1, u.getX(i)),
      y = mix(y0, y1, u.getY(i));
    let z = far,
      k = 0;
    for (; k < 40; k++) {
      const d = f(x, y, z);
      if (d < 0.001) break;
      z -= Math.max(d * 0.8, 0.002);
      if (z < -0.2) break;
    }
    p.setXYZ(i, x, y, z + lift);
  }
  g.computeVertexNormals();
  return P(g, [0, 0, 0], { line: 0, id });
}

/* faces: eyes, lids, brows and mouth as an inker's marks. Units: the head is about .35 across its half */
const FACE = `uniform vec4 uEye,uBrow,uMou,uAt;uniform vec3 uSkin,uIn;uniform vec2 uSoot;in vec2 vU;float el(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);}
float sg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 e=b-a,w=p-a;float h=clamp(dot(w,e)/dot(e,e),0.,1.);return length(w-e*h)-mix(r0,r1,h);}`;
const FRAG = `vec2 p=vP.xy;bool on=false;c=uSkin;float aw=fwidth(p.x)*.8+1e-5;
for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 e=vec2(p.x*s-uAt.x,p.y-uAt.y),r=vec2(uAt.z,uAt.w);e.x*=1.;float d=el(e,r),lid=mix(-r.y*1.15,r.y*1.25,uEye.z),low=-r.y*mix(1.3,.35,uEye.w);
float top=lid-e.x*uBrow.y*.5;bool open=e.y<top&&e.y>low+abs(e.x)*.3*uEye.w;
if(d<.012){on=true;if(d<0.&&open){c=vec3(0.);flt=1.;vec2 q=vec2(p.x*s,p.y)-uAt.xy-vec2(uEye.x*s,uEye.y)*r*.46;float pu=el(q,r*uBrow.w),gl=el(q-vec2(-.35*s,.35)*r*uBrow.w,r*uBrow.w*.3);K=max(K,smoothstep(aw,-aw,pu)*smoothstep(-aw,aw,gl));K=max(K,smoothstep(.008+aw,.008-aw,abs(e.y-top))*step(-r.y,top));}K=max(K,smoothstep(.0065+aw,.0065-aw,abs(d+.001)-.004*smoothstep(-.02,.06,e.y)));if(d<0.&&!open){flt=max(flt,.0);K=max(K,smoothstep(.007+aw,.007-aw,abs(e.y-min(top,r.y))));}}
vec2 b=vec2(p.x*s,p.y)-uAt.xy-vec2(0.,uAt.w*1.42+uBrow.x);float bw=uBrow.z,bd=min(sg(b,vec2(-uAt.z*1.05,-uBrow.y*.055),vec2(uAt.z*.1,uBrow.y*.02+.014),bw*.85,bw),sg(b,vec2(uAt.z*.1,uBrow.y*.02+.014),vec2(uAt.z*1.35,uBrow.y*.05-.012),bw,bw*.2));if(bw>0.&&bd<aw){on=true;K=max(K,smoothstep(aw,-aw,bd));}}
{vec2 m=p-vec2(uMou.w,uIn.x);float w=uMou.z,x=m.x/w,cu=uMou.y*(x*x-.25)*w*1.1;if(abs(x)<1.25){float op=uMou.x*w*sqrt(max(0.,1.-x*x)),y=m.y-cu,ti=smoothstep(1.02,.8,abs(x)),up=y-op*.35,dn=-(y+op*1.0);if(uMou.x>.04&&abs(x)<1.&&up<0.&&dn<0.){on=true;flt=1.;c=vec3(0.,.85,.7);float th=op*.35-.03*smoothstep(.1,.4,uMou.x);if(y>th){c=vec3(0.);K=max(K,smoothstep(.006,.002,abs(y-th)));}else{float to=el(m-vec2(0.,cu-op*.95),vec2(w*.55,op*.55));if(to>0.)K=1.;}}
float ld=min(abs(up),uMou.x>.04?abs(dn):9.);float lw=(.0075+.004*(1.-abs(x)))*ti;if(abs(x)<1.03&&ld<lw+aw){on=true;K=max(K,smoothstep(lw+aw,lw-aw,ld));}for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 q=m-vec2(s*w,uMou.y*.75*w*1.1);float cd=abs(length(q-vec2(-s*.02,0.))-.022);if(q.x*s>-.004&&cd<.005){on=true;K=max(K,smoothstep(.005+aw,.005-aw,cd));}}}}
if(uIn.y>0.){for(int i=0;i<6;i++){float f=float(i),s=mod(f,2.)*2.-1.;vec2 q=p-vec2(s*(.17+.035*floor(f/2.)),uIn.z-.012*floor(f/2.)*s);if(length(q)<.0075){on=true;K=1.;}}}
if(uSoot.x>0.){float so=vn(p*13.+3.)*.6+vn(p*31.)*.4+smoothstep(.12,.34,length(p-vec2(0.,-.02)))*.35;if(so>1.12-uSoot.x*.62&&K<.5&&flt<.5){on=true;K=max(K,smoothstep(.35,.65,fract((p.x+p.y*1.4)*60.))*.9);}}
if(!on)discard;`;
export class Face {
  constructor(
    sdf,
    {
      eye = [0.108, 0.045, 0.083, 0.108],
      skin = INKS.skin,
      mouth = -0.16,
      wide = 0.1,
      brow = 0.018,
      pupil = 0.46,
      freckle = 0,
      fy = -0.09,
      box: b = [-0.3, 0.3, -0.3, 0.3],
      far = 1,
      id = 51,
    } = {},
  ) {
    const u = (this.u = {
      uEye: { value: new T.Vector4(0, 0, 1, 0) },
      uBrow: { value: new T.Vector4(0, 0, brow, pupil) },
      uMou: { value: new T.Vector4(0, 0.5, wide, 0) },
      uAt: { value: new T.Vector4(...eye) },
      uSkin: { value: new T.Vector3(...skin) },
      uIn: { value: new T.Vector3(mouth, freckle, fy) },
      uSoot: { value: new T.Vector2(0, 0) },
    });
    this.wide = wide;
    this.mesh = solid(
      decal(sdf, ...b, 40, 0.007, far, id),
      pen({ key: 'face', uniforms: u, head: FACE, vhead: 'out vec2 vU;', vert: 'vU=uv;', frag: FRAG }),
    );
    this.mesh.userData.noCast = true;
  }
  /* look: x, y in -1..1. lid: 1 open, 0 shut. squint 0..1. brow: height, slant (minus is angry). mouth: open 0..1, smile -1..1 */
  set({
    look = [0, 0],
    lid = 1,
    squint = 0,
    brow = [0, 0],
    open = 0,
    smile = 0.5,
    wide = 1,
    side = 0,
    soot = 0,
    pupil,
  } = {}) {
    const u = this.u;
    u.uEye.value.set(clamp(look[0], -1, 1), clamp(look[1], -1, 1), lid, squint);
    u.uBrow.value.x = brow[0];
    u.uBrow.value.y = brow[1];
    if (pupil) u.uBrow.value.w = pupil;
    u.uMou.value.set(open, smile, this.wide * wide, side);
    u.uSoot.value.x = soot;
  }
}
