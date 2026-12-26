/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the hall that is not glass, in one shader.
import * as T from '../kit/three.min.js';
import { NOISE, LIGHT, LIT } from './light.js';

// aM: roughness, what it is made of, glow. Kinds: 0 cut stone, 1 wall in courses, 2 floor, 3 oak, 4 brass or iron, 5 wax, 6 flame, 7 plain
export function matter(light, tiles, { side = T.FrontSide } = {}) {
  const u = {
    ...light.u,
    tSc: { value: tiles.stone.c },
    tSn: { value: tiles.stone.n },
    tOc: { value: tiles.oak.c },
    tOn: { value: tiles.oak.n },
    uWet: { value: new T.Vector4(0, 0, 0, 0) },
  };
  return new T.ShaderMaterial({
    side,
    uniforms: u,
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
gl_FragColor=vec4(lit(vP+g*.004,n,v,c,r,sh,o)+gl,1.);}`,
  });
}
