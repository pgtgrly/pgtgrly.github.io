/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The window itself, worked out for each point of the picture: what light comes through it, what light it sends back, and what every drop of water on it does to both.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { TILE } from './breath.js';

const FRAGMENT = `${GLSL.NOISE}
uniform sampler2D tBack,tGlow,tHaze,tAll,tRoom,tBreath,tTracks,tWater,tDrops;
uniform vec3 uEye,uLamp,uTint,uMost,uMist;uniform vec2 uMid,uSpan,uMapMid,uMapSpan,uAll;uniform vec4 uQuiet[5],uRound;uniform float uOn,uDim,uLight,uTime,uGrain,uSize,uWide,uFine,uHaze;
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
const float WET=1.333;
// everything outside, for a ray that has left the glass
vec3 world(vec3 d,float soft){vec2 k=d.xy/max(-d.z,.10);return min(textureLod(tAll,clamp(.5+.5*k/uAll,.004,.996),soft).rgb,uMost*mix(1.,.24,smoothstep(0.,3.5,soft)));}
// the lit carriage, for a ray that comes back in
vec3 inside(vec3 d,vec3 at){vec3 l=uLamp-at;float r=length(l),c=max(dot(d,l/r),0.);return uOn*uTint*(smoothstep(.9945,.9985,c)*26.+pow(c,24.)*1.1+pow(c,3.)*.16)+(uOn*.5+uDim)*uTint*vec3(.030,.030,.032)*(1.+d.y);}
// through a drop on this side of the glass, and through one on the far side. g: which way its surface leans
vec3 near(vec3 V,vec2 g,vec3 at,float soft){vec3 N=vec3(g,sqrt(max(.02,1.-dot(g,g))));vec3 a=refract(V,N,1./WET),b=refract(a,vec3(0.,0.,1.),WET);float f=.02+.98*pow(1.-max(dot(-V,N),0.),5.);vec3 c=dot(b,b)<.1?inside(reflect(a,vec3(0.,0.,1.)),at)*.6:world(b,soft);return mix(c,inside(reflect(V,N),at),f);}
vec3 beyond(vec3 V,vec2 g,vec3 at,float soft){vec3 N=vec3(-g,sqrt(max(.02,1.-dot(g,g))));vec3 a=refract(V,vec3(0.,0.,1.),1./WET),b=refract(a,N,WET);float f=.02+.98*pow(1.-max(dot(-a,N),0.),4.);vec3 r=inside(reflect(a,N),at)*.8;return dot(b,b)<.1?r:mix(world(b,soft),r,f);}
// the droplet at a point of the glass: leans, and how much of the point it covers. more: how many there are and how big
vec3 droplet(vec2 m,float zoom,float grow,sampler2D map,vec2 mid,vec2 span,float all,out float id,out float wide){
wide=0.;
vec2 q=m*zoom/${TILE.toFixed(3)}*uSize;vec4 t=texelFetch(tDrops,ivec2(mod(floor(q),uSize)),0);id=t.a;if(t.a<.002)return vec3(0.);vec2 to=(t.rg*255.-128.)/12.;vec2 c=floor(q)+.5-to;float R=t.b*255./24.;
vec2 at=c/uSize*${TILE.toFixed(3)}/zoom;float have=all;if(have<0.)have=texture2D(map,(at-mid)/span+.5).r;else have*=1.-.9*texture2D(map,(at-mid)/span+.5).r;
float k=smoothstep(t.a*.55,t.a*.55+.35,have);R*=k*(.62+.38*min(have,1.))*grow*(1.+.35*clamp(have-1.,0.,1.));if(R<.35)return vec3(0.);
vec2 d=q-c;float an=atan(d.y,d.x);R*=1.+.09*sin(an*2.+t.a*40.)+.06*sin(an*3.+t.a*90.);float px=uSize*zoom*uSpan.x/uWide/${TILE.toFixed(3)},l=length(d)/R,w=px/R;wide=1./w;return vec3(d/max(length(d),1e-4)*min(l,1.)*.93,clamp((1.-l)/w+.5,0.,1.));}
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){
vec2 m=uMid+(vUv-.5)*uSpan;vec3 at=vec3(m,0.),V=normalize(at-uEye);
vec4 B=texture2D(tBreath,(m-uMapMid)/uMapSpan+.5);float breath=B.r,film=B.g;
vec4 W=texture2D(tWater,vUv);
// a small drop holds the whole view in a few points of the picture, so each point takes the average of what it covers
float fine=max(0.,log2(max(1e-3,length(abs(dFdx(W.xy))+abs(dFdy(W.xy)))*.19/uAll.x*float(textureSize(tAll,0).x))));
vec3 haze=texture2D(tGlow,vUv).rgb*mix(.62,.42,uOn)+texture2D(tHaze,vUv).rgb*mix(.80,.72,uOn);haze*=uHaze;
// the lamp on the glass: brighter the nearer it is, and the room gives some of it back everywhere
vec3 L=uLamp-at;float l2=dot(L,L);vec3 lit=uOn*uTint*vec3(1.08,1.00,.86)*(.0720*L.z/(l2*sqrt(l2))+.25)+uDim*uTint*.06+(1.-uOn)*uMist*(1.08-.42*smoothstep(-.4,.5,vUv.y-.5))*(uRound.z>0.?mix(.55,1.95,exp(-dot((m-uRound.xy)/uRound.zw,(m-uRound.xy)/uRound.zw))):1.);
// 1. the world, through clean glass that a finger has left a little greasy
vec2 smear=film*(vec2(sn(m*vec2(900.,240.)),sn(m*vec2(240.,900.)))-.5)*.0055;
vec3 c=texture2D(tBack,vUv+smear).rgb;c+=haze*(.035+.05*film)+lit*(.012+.030*film);
// 2. the outside of the glass: spray, then drops
float id,wide;float hush=1.;for(int i=0;i<5;i++){vec4 q=uQuiet[i];if(q.z<=q.x)continue;vec2 e=max(q.xy-m,m-q.zw);hush=min(hush,smoothstep(0.,.006,length(max(e,0.))+min(max(e.x,e.y),0.)));}
float spray=(.05+.36*smoothstep(.48,.8,sn(m*31.+4.)))*hush*mix(.75,1.,uOn);
vec3 s=droplet(m+3.71,.62,.85,tTracks,uMapMid+3.71,uMapSpan,spray,id,wide);if(s.z>0.)c=mix(c,beyond(V,s.xy,at,1.),s.z);
if(W.a<0.)c=mix(c,beyond(V,W.xy,at,fine),min(1.,-W.a));
// 3. the carriage, twice: a window has two panes
vec3 room=texture2D(tRoom,vUv).rgb+.45*texture2D(tRoom,(vUv-.5)*.972+.5).rgb;float mirror=.13;
c+=room*mirror;
// 4. the breath
if(breath>.02){float more;vec3 d=droplet(m,uFine,1.,tBreath,uMapMid,uMapSpan,-1.,id,more);
vec2 lampward=normalize(L.xy);vec3 S=haze+lit;
c=mix(mix(c,min(c,S*2.+.1),smoothstep(.02,.25,breath)),S*.95,clamp(breath*1.3-.026,0.,.965));
// a droplet smaller than a point of the picture is only part of the haze
if(d.z>0.){float big=dot(d.xy,d.xy),seen=smoothstep(.6,2.4,more);vec3 img=near(V,d.xy,at,3.);
float shade=1.+((.20*dot(d.xy,-lampward)+.5*smoothstep(.80,.97,dot(normalize(vec3(d.xy,.55)),normalize(vec3(lampward,.75)))))*uOn+.26*dot(d.xy,vec2(0.,-1.))*(1.-uOn)+.16*(id-.5)-.30*big*big*big+.06)*seen;float lens=.16+.42*smoothstep(3.5,14.,more);c=mix(c,S*shade*(1.04-lens)+min(img,S*2.2)*lens,d.z*min(1.,breath*2.));}}
// 5. drops on this side
if(W.a>0.){vec3 k=near(V,W.xy,at,fine)+lit*.10*smoothstep(.5,.95,length(W.xy));c=mix(c,k,min(1.,W.a));}
// the lens and the film
c+=texture2D(tHaze,vUv).rgb*.045;
vec2 e=vUv-.5;c*=uLight*mix(1.,smoothstep(1.02,.22,length(e*vec2(.95,1.05))),.55);
c=aces(c*1.3);float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,1.08);c*=mix(vec3(.93,1.,1.09),vec3(1.03,1.,.965),smoothstep(0.,.6,y));
c=pow(max(c,0.),vec3(1./2.2));c+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*uGrain*(1.1-y);gl_FragColor=vec4(c,1.);}`;

export class Glass {
  constructor(look, { drops, size }) {
    this.look = look;
    const S = () => ({ value: null });
    const V = (n) => ({ value: new T[`Vector${n}`]() });
    this.u = {
      tBack: S(),
      tGlow: S(),
      tHaze: S(),
      tAll: S(),
      tRoom: S(),
      tBreath: S(),
      tTracks: S(),
      tWater: S(),
      tDrops: { value: drops },
      uEye: V(3),
      uLamp: V(3),
      uTint: { value: new T.Vector3(1, 0.62, 0.3) },
      uMid: V(2),
      uSpan: V(2),
      uMapMid: V(2),
      uMapSpan: V(2),
      uAll: V(2), // how far up and across the picture of everything goes
      uMist: { value: new T.Vector3(0.033, 0.042, 0.062) }, // what breath looks like with no lamp on it
      uOn: { value: 1 },
      uDim: { value: 0 },
      uLight: { value: 1 },
      uTime: { value: 0 },
      uGrain: { value: 0.03 },
      uSize: { value: size },
      uFine: { value: 1 }, // how fine the breath is
      uRound: { value: new T.Vector4() }, // where the towns light it from behind when there is no lamp: a middle and a size
      uHaze: { value: 1 }, // how much of the light outside gets caught in it
      uQuiet: { value: Array.from({ length: 5 }, () => new T.Vector4()) }, // places with words over them: hardly a drop there
      uMost: { value: new T.Vector3(1, 1, 1) }, // as bright as a drop can get
      uWide: { value: 1 }, // points across the picture
    };
    this.pane = look.mat(FRAGMENT, this.u);
    this.soft = look.mat(
      'uniform sampler2D tG;uniform vec2 uDir;void main(){vec3 c=texture2D(tG,vUv).rgb*.1964;for(int i=1;i<5;i++){float f=float(i)*1.5,w=exp(-f*f/11.)*.1964;c+=(texture2D(tG,vUv+uDir*f).rgb+texture2D(tG,vUv-uDir*f).rgb)*w;}gl_FragColor=vec4(c/1.0,1.);}',
      { tG: S(), uDir: V(2) },
    );
  }
  blur(from, by, to) {
    const u = this.soft.uniforms;
    u.tG.value = from.texture;
    u.uDir.value.set(1 / by.width, 0);
    this.look.blit(this.soft, by);
    u.tG.value = by.texture;
    u.uDir.value.set(0, 1 / to.height);
    this.look.blit(this.soft, to);
  }
  draw() {
    this.look.blit(this.pane, null);
  }
}
