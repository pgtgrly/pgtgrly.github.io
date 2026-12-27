/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The windscreen: rain on it, wipers over it, and the world streaming past at the edges when you go fast.
// It is written into the last step of the picture (kit/look.js), after everything else has been drawn.
import * as T from '../kit/three.min.js';
import { clamp } from '../kit/shape.js';

const RAD = Math.PI / 180;

export function windscreen(look) {
  const m = look.mFinal;
  const [a, b] = m.fragmentShader.split('void main(){');
  const u = {
    uRain: { value: 0 },
    uWipe: { value: 0 },
    uFlow: { value: 0 },
    uVan: { value: new T.Vector2(0.5, 0.5) }, // the point everything streams away from
    uLead: { value: new T.Vector4(0, 2, 4, 14) }, // where the truck in front is: it keeps still
    uTan: { value: new T.Vector2(1, 0.5) },
    uSlow: { value: 0 },
    uYaw: { value: new T.Vector2(1, 0) },
  };
  Object.assign(m.uniforms, u);
  m.fragmentShader =
    a +
    `uniform float uRain,uWipe,uFlow;uniform vec2 uVan,uTan;uniform vec4 uLead;uniform float uSlow;uniform vec2 uYaw;float moves(vec2 u,out float d){d=dist(u);float x0=(u.x*2.-1.)*d*uTan.x,x=x0*uYaw.x-d*uYaw.y,f=d*uYaw.x+x0*uYaw.y,y=(u.y*2.-1.)*d*uTan.y;return d<1.6?0.:abs(x-uLead.x)<uLead.y&&f>uLead.z&&f<uLead.w&&y>-2.1?uSlow:1.;}float seg(vec2 p,float a){vec2 d=vec2(sin(a),cos(a));float k=clamp(dot(p,d),.12,.80);return length(p-d*k);}
float wetness(vec2 p,out float bl){float w=1.;bl=0.;for(int i=0;i<2;i++){vec2 q=p-vec2(i==0?-.52*min(uAspect,1.6)*.62:.10*min(uAspect,1.6),-.46);float r=length(q),a=atan(q.x,q.y),ph=fract(uWipe),sw=-1.15+2.3*(.5-.5*cos(ph*6.2832));if(r>.1&&r<.82&&abs(a)<1.17){float x=acos(clamp(1.-(a+1.15)/1.15,-1.,1.))/6.2832,s1=fract(ph-x),s2=fract(ph-(1.-x));w=min(w,smoothstep(.0,.75,min(s1,s2)));}bl=max(bl,smoothstep(.006,.003,seg(q,sw))*step(r,.82));}return w;}
vec2 drops(vec2 u,float wet,out float hi){vec2 o=vec2(0.);hi=0.;vec2 p=u*vec2(uAspect,1.);for(int k=0;k<3;k++){float N=k==0?11.:k==1?22.:44.;vec2 q=p*N+float(k)*7.3;vec2 c=floor(q);vec3 r=h23(c);float life=fract(uTime*(.10+.12*r.z)+r.x*7.),R=(k==2?.30:.36)*(.4+.6*r.y)*smoothstep(0.,.12,life)*(1.-smoothstep(.75,1.,life))*mix(.25,1.,wet)*uRain*step(.35,r.z+uRain*.35);vec2 f=fract(q)-.5-(r.xy-.5)*.3;f.y*=.86;float d=length(f);if(d<R){vec2 n=f/R;o=-n*(.35+.65*dot(n,n))*(k==0?.10:k==1?.06:.03)/vec2(uAspect,1.);hi=pow(max(0.,dot(normalize(vec3(n,.7)),normalize(vec3(-.5,.75,.6)))),14.)*.55;}}return o;}
void main(){vec2 U=vUv;float bl=0.,hi=0.,depth;float road=moves(vUv,depth);if(uRain>.01&&depth>1.5&&road>.5){float wt=wetness((vUv-.5)*vec2(uAspect,1.),bl);U=clamp(vUv+drops(vUv,wt,hi),.002,.998);if(dist(U)<1.5||moves(U,depth)<.5)U=vUv;bl*=min(1.,uRain*2.);}` +
    b
      .replaceAll('vUv', 'U')
      .replace(
        'vec3 c=mix(s,b.rgb,b.a)',
        'if(uFlow>.02){float d,e2,mv=moves(U,d);if(mv>.05&&d<160.){vec2 to=U-uVan;float n=1.,jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))-.5,m=min(uFlow*mv/d,.16);for(int i=-5;i<6;i++){vec2 uu=clamp(uVan+to*(1.+(float(i)+jt)/5.*m),.001,.999);if(abs(moves(uu,e2)-mv)<.1){s+=texture2D(tC,uu).rgb;n+=1.;}}s/=n;b.a*=.0;}}b.a*=mix(.22,1.,smoothstep(1.1,1.8,dist(U)));vec3 c=mix(s,b.rgb,b.a)',
      )
      .replace('c=aces(c*1.35);', 'c=c*(1.-bl*.94)+hi*uHighC();c=aces(c*1.35);')
      .replaceAll('uHighC()', 'vec3(.7,.78,.85)');
  m.needsUpdate = true;
  // the cab is small and close: its shade reaches centimetres, not half a metre, and it is a little out of focus, not lost
  const shade = look.mAO;
  shade.fragmentShader = shade.fragmentShader.replace(
    'float R=uAO.x,',
    'float R=uAO.x*mix(.09,1.,smoothstep(1.1,1.8,-p.z)),',
  );
  shade.needsUpdate = true;
  const p = new T.Vector3();
  return {
    // cur: the truck in front, wet: 0 to 1, speed in metres a second
    tick({ cam, fov, cur, wide, wet, speed, t, still }) {
      const tan = Math.tan((fov * RAD) / 2);
      u.uRain.value = clamp((wet - 0.4) * 2);
      u.uWipe.value = still ? 0.78 : t / 1.5;
      u.uFlow.value = clamp(speed / 15, 0, 1.6) * 0.34;
      u.uTan.value.set(tan * cam.aspect, tan);
      p.set(0, 1.4, 0).applyMatrix4(cur.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
      const yaw = cam.rotation.y - cur.rotation.y;
      const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
      const far = -p.z * cos + p.x * sin;
      u.uYaw.value.set(cos, sin);
      u.uLead.value.set(p.x * cos + p.z * sin, wide / 2 + 0.75, Math.max(0.4, far - 0.7), far + 9);
      u.uSlow.value = far > 1.6 ? 0 : 0.12;
      p.set(-Math.sin(cur.rotation.y), Math.sin(cur.rotation.x), -1)
        .multiplyScalar(400)
        .add(cam.position)
        .project(cam);
      u.uVan.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
    },
  };
}
