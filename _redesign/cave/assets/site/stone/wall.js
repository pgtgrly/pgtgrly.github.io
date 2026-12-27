/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The big shapes of the wall and what water and soot did to it, for one layout of the pictures and the words.
import * as T from '../kit/three.min.js';
import { bake, stoneReady } from './bake.js';

const MOST = 76; // so many bulges
const FEW = 8; // and so many patches of soot, and places for pictures
const list = (a, n = MOST) => Array.from({ length: n }, (_, i) => new T.Vector4(...(a[i] ?? [0, 0, 0, 0])));
// box: [left, bottom, width, height] in metres. bulges: [x, y, half width, half height, how far out, how rough].
// soot: [x, y, half width, half height], where words will stand, and calm: the same for pictures. mouth: where the way out is. roof, ground: where the wall bends towards us
export function shapes(gl, { box, bulges, soot, calm, mouth, roof, ground }, size) {
  const u = {
    box: { value: new T.Vector4(...box) },
    B: { value: list(bulges.map((b) => b.slice(0, 4))) },
    M: {
      value: Array.from({ length: MOST }, (_, i) => new T.Vector2(bulges[i]?.[4] ?? 0, bulges[i]?.[5] ?? 0)),
    },
    S: { value: list(soot, FEW) },
    C: { value: list(calm, FEW) },
    mouth: { value: mouth },
    roof: { value: roof },
    ground: { value: ground },
  };
  const [w, h] = size;
  const o = { wrap: T.ClampToEdgeWrapping, mips: false };
  const first = bake(
    gl,
    w,
    h,
    `uniform vec4 box;uniform vec4 B[${MOST}],S[${FEW}],C[${FEW}];uniform vec2 M[${MOST}];uniform float mouth,roof,ground;
    void main(){
      vec2 p=box.xy+uv0*box.zw;
      vec2 q=p+vec2(fbm(p*.9,0,301,3),fbm(p*.9+7.,0,311,3))*.35;
      // the room itself: alcoves and noses, and a roof that leans out over the head
      float h=fbm(q*.62+3.,0,5,3)*.62+fbm(p*2.6+9.,0,15,4)*.075;
      float up=max(p.y-roof+fbm(vec2(p.x*.7,1.),0,25,3)*.5,0.);h+=up*up*.8;
      float down=max(ground-p.y+fbm(vec2(p.x*.9,4.),0,27,3)*.4,0.);h+=min(down*down*.5,.3);
      // the stone was laid down in beds
      float bed=q.y*3.1+fbm(p*vec2(.7,1.6),0,35,4)*1.6,f=fract(bed);
      float beds=smoothstep(-.05,.25,fbm(p*vec2(.5,.8)+20.,0,37,3));
      h+=(smoothstep(0.,.08,f)*(1.-f)*.05-.02)*beds;
      float quiet=0.;
      for(int i=0;i<${FEW};i++){if(C[i].z<=0.)break;vec2 d=abs(p-C[i].xy)-C[i].zw;quiet=max(quiet,smoothstep(.34,.0,length(max(d,0.))+min(max(d.x,d.y),0.)+fbm(p*2.,0,39,2)*.2));}
      // water hung curtains on it
      float hang=smoothstep(.1,.3,fbm(vec2(p.x*1.1,p.y*.25)+40.,0,41,3))*(1.-quiet);
      float cloth=abs(noise(vec2(p.x*7.+fbm(p*1.2,0,43,2)*2.,p.y*.35),0,45));h+=hang*(.10-cloth*.17);
      // how rough: broad calm places beside rough ones
      float keep=mix(.16,1.2,smoothstep(-.16,.2,fbm(p*1.15+60.,0,85,3)));
      keep*=1.-.8*hang;
      // where something is painted the painter chose a calm big shape with hollows on it
      float in_=0.,out_=0.,want=0.;
      for(int i=0;i<${MOST};i++){if(B[i].z<=0.)break;vec2 d=(p-B[i].xy)/B[i].zw;float r=dot(d,d);
        out_=max(out_,M[i].x*pow(max(1.-r,0.),.72));float g=exp(-r*.8);in_=max(in_,g);want=max(want,g*M[i].y);}
      keep=mix(keep,.62,quiet);keep=mix(keep,max(want,.3),smoothstep(.12,.55,in_));
      h=mix(h,fbm(q*.62+3.,0,5,3)*.16+fbm(p*2.6+9.,0,15,4)*.07-.03,max(quiet,smoothstep(.2,.75,in_))*.95)+out_*.075;
      float calm=0.;
      for(int i=0;i<${FEW};i++){if(S[i].z<=0.)break;vec2 d=abs(p-S[i].xy)-S[i].zw;calm=max(calm,smoothstep(.22,-.08,length(max(d,0.))+min(max(d.x,d.y),0.)));}
      keep=mix(keep,.3,calm*.9);h=mix(h,fbm(q*.62+3.,0,5,3)*.05+fbm(p*2.6+9.,0,15,4)*.03,calm);
      // cracks, with a lower side
      for(int k=0;k<3;k++){float fk=float(k);
        float c=p.y-(.75+fk*.62+.16*sin(p.x*(.8+fk*.33)+fk*2.)+fbm(p*2.6+fk*9.,0,45+k*7,4)*.22);
        float on=smoothstep(.02,.16,fbm(vec2(p.x*.8,fk*5.),0,57,2))*(1.-calm)*(1.-quiet)*(1.-.8*smoothstep(.3,.8,in_));
        h-=on*(.022*exp(-c*c*9000.)-.016*smoothstep(0.,-.03,c)*exp(c*4.));}
      o=vec4(h,0.,0.,keep);
    }`,
    u,
    o,
  );
  const big = bake(
    gl,
    w,
    h,
    `uniform sampler2D a;uniform vec4 box;void main(){vec2 e=1./vec2(textureSize(a,0));vec4 c=texture(a,uv0);
    o=vec4(c.x,(texture(a,uv0+vec2(e.x,0.)).x-texture(a,uv0-vec2(e.x,0.)).x)/(2.*e.x*box.z),(texture(a,uv0+vec2(0.,e.y)).x-texture(a,uv0-vec2(0.,e.y)).x)/(2.*e.y*box.w),c.w);}`,
    { a: { value: first.texture }, box: u.box },
    o,
  );
  // how high the wall is, for whoever has to hold a lamp in front of it
  const [cw, ch] = [256, 64];
  const few = bake(
    gl,
    cw,
    ch,
    'uniform sampler2D a;void main(){float h=clamp((texture(a,uv0).x+.5)/2.,0.,1.)*255.;o=vec4(floor(h)/255.,fract(h),0.,1.);}',
    { a: { value: first.texture } },
    { ...o, type: T.UnsignedByteType },
  );
  const px = new Uint8Array(cw * ch * 4);
  // This small height table only moves the lamp. The stone and its
  // lighting programs can be prepared while the GPU finishes the copy.
  let known = false;
  const high = (x, y) => {
    if (!known) return 0;
    const [a, b] = [(x - box[0]) / box[2], (y - box[1]) / box[3]].map(
      (v, i) => Math.min(0.999, Math.max(0, v)) * (i ? ch : cw),
    );
    const i = (Math.floor(b) * cw + Math.floor(a)) * 4;
    return ((px[i] + px[i + 1] / 255) / 255) * 2 - 0.5;
  };
  // x soot, y white lime, z rust, w where it is wet
  const stain = bake(
    gl,
    w >> 1,
    h >> 1,
    `uniform vec4 box;uniform vec4 B[${MOST}],S[${FEW}],C[${FEW}];uniform float mouth;
    // smoke that has settled on the rock round the words s: it climbs in tongues, thins out, and below it water has run
    float smoke(vec2 p,vec4 s,float n,float i,float shy){
      vec2 c=p-s.xy,d=abs(c)-s.zw+.09;float wide=min(1.,s.w/.2);
      float e=length(max(d,0.))+min(max(d.x,d.y),0.)-.09;
      float grow=clamp(.45+1.5*fbm(p*2.3+i*7.,0,235,3),0.,1.)*(1.-.75*shy);
      float up=smoothstep(s.w*.2,s.w,c.y)*max(0.,noise(vec2(p.x*4.6+c.y*1.4,c.y*1.3+i*5.),0,240)+.12)*(1.-.5*shy);
      e-=.035+wide*(.15*grow+.42*up);
      float k=max(smoothstep(.07,-.03,e+n*.16),.42*wide*smoothstep(.30,-.02,e+n*.5)*(1.-.6*shy));
      for(int j=0;j<3;j++){vec3 r=rnd(ivec2(int(i),j),246);float down=-(c.y+s.w),t=down/(.12+.34*r.y);
        float off=abs(c.x-(r.x*1.7-.85)*s.z-noise(vec2(p.y*5.,i+r.z*9.),0,247)*.02);
        k=max(k,wide*step(.9,wide)*smoothstep(.007,-.004,off-(.010+.007*r.z)*(1.-.45*t)-n*.012)*step(-.1,t)*smoothstep(1.,.86,t)*(.95-.35*t));}
      return k;}
    void main(){
      vec2 p=box.xy+uv0*box.zw;
      float a=fbm(p*vec2(1.7,.8)+4.,0,205,5),v=fbm(p*vec2(5.,1.3),0,215,5),n=fbm(p*6.,0,225,5);
      float quiet=0.;for(int i=0;i<${FEW};i++){if(C[i].z<=0.)break;vec2 d=abs(p-C[i].xy)-C[i].zw;quiet=max(quiet,smoothstep(.34,.0,length(max(d,0.))+min(max(d.x,d.y),0.)+fbm(p*2.,0,39,2)*.2));}
      float hang=smoothstep(.1,.3,fbm(vec2(p.x*1.1,p.y*.25)+40.,0,41,3))*(1.-quiet);
      float soot=0.;
      for(int i=0;i<${FEW};i++){if(S[i].z<=0.)break;soot=max(soot,smoke(p,S[i],n,float(i),quiet));}
      float in_=0.;for(int i=0;i<${MOST};i++){if(B[i].z<=0.)break;vec2 d=(p-B[i].xy)/B[i].zw;in_=max(in_,exp(-dot(d,d)*.9));}
      float lime=smoothstep(.0,.2,a+n*.35)*.55+hang*.8;
      lime=max(lime,max(smoothstep(.2,.7,in_)*.5,quiet*.42));
      float wet=smoothstep(.12,.26,v+a*.5)*(1.-in_)*(1.-quiet)+hang*.75;
      o=vec4(soot,clamp(lime,0.,1.),smoothstep(.04,.32,v+n*.3)*(1.-hang),clamp(wet,0.,1.)*(1.-soot));
    }`,
    u,
    { ...o, type: T.UnsignedByteType },
  );
  const ready = stoneReady().then(async () => {
    first.dispose();
    try {
      await gl.readRenderTargetPixelsAsync(few, 0, 0, cw, ch, px);
      known = true;
    } catch {
      /* the nominal lamp distance also lights a flat wall */
    } finally {
      few.dispose();
    }
  });
  return { big, stain, high, ready };
}
