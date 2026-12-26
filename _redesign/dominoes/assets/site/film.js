/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// From light to a photograph: dust in the beams, a lens with a depth of field, glare round the windows, and film.
import { gl, Program, Target, COVER, cover } from './gpu.js';
import { LIGHT } from './hall/room.js';

/* The beams: how much lit dust there is between here and what a pixel sees */
const BEAMS =
  `in vec2 at; out vec4 o; uniform vec3 uEye,uR,uU,uF; uniform sampler2D uSharp; uniform float uTime; uniform vec2 uSize;` +
  LIGHT +
  `
void main(){ vec3 d=uF+at.x*uR+at.y*uU; float l=length(d); d/=l; float far=min(texture(uSharp,at*.5+.5).a,26.); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float s=0.; const float N=30.; for(float i=0.;i<N;i++){ float t=far*(i+j)/N; vec3 p=uEye+d*t; float y=p.y; float m=.55+.9*soft(p.xz*1.3+vec2(p.y*.8+uTime*.03,uTime*.02))*soft(p.zy*.9+4.); s+=sunny(p)*m*(1.+.35*exp(-y*.6)); }
  float c=dot(d,SUN),g=.42; float ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.5+.42; o=vec4(vec3(1.,.80,.56)*s/N*far*.0052*ph*15.5/3.,far); }`;
const SMOOTH = `in vec2 at; out vec4 o; uniform sampler2D uFrom; uniform vec2 uStep; void main(){ vec2 u=at*.5+.5; vec4 c=texture(uFrom,u); vec3 s=c.rgb; float w=1.; for(float i=1.;i<4.;i++)for(float k=-1.;k<2.;k+=2.){ vec4 q=texture(uFrom,u+uStep*i*k); float g=exp(-i*i*.16)*exp(-abs(q.a-c.a)*.8); s+=q.rgb*g; w+=g; } o=vec4(s/w,c.a); }`;
/* The lens: anything not at the right distance spreads into a disc */
const LENS = `in vec2 at; out vec4 o; uniform sampler2D uSharp; uniform vec3 uFocus; uniform vec2 uSize; uniform float uMost,uFine;
float disc(float d){ return min(uMost,uFocus.y*abs(1./uFocus.x-1./max(d,.01))); }
void main(){ vec2 u=at*.5+.5,px=1./uSize; vec4 c=texture(uSharp,u); float me=disc(c.a); vec3 s=min(c.rgb,vec3(14.)); float n=1.,r=.6; float turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*.25;
  float grow=max(.35,uMost*uMost/uFine); for(float a=turn;r<uMost;a+=2.39996323){ vec2 q=u+vec2(cos(a),sin(a))*px*r; vec4 k=texture(uSharp,q); float d=disc(k.a); if(k.a>c.a)d=clamp(d,0.,me*2.); float m=smoothstep(r-.5,r+.5,d); s+=mix(s/n,min(k.rgb,vec3(14.)),m); n++; r+=grow/r; } o=vec4(s/n,me); }`;
/* Single specks in the beams. Each is as wide as the lens makes it */
const MOTES =
  `out vec3 vC; out vec2 vQ; out float vD; uniform mat4 uAll; uniform vec3 uFocus,uFrom,uRoom; uniform vec2 uSize; uniform float uTime; ` +
  LIGHT +
  `
void main(){ int i=gl_VertexID/6,k=gl_VertexID%6; vec2 q=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); float f=float(i); vec3 h=vec3(hash(vec2(f,1.)),hash(vec2(f,2.)),hash(vec2(f,3.))),g=vec3(hash(vec2(f,4.)),hash(vec2(f,5.)),hash(vec2(f,6.)))-.5;
  vec3 p=uFrom+uRoom*fract(h+uTime*g*vec3(.006,.004,.006)+.01*sin(uTime*.4*g+f)); vec4 c=uAll*vec4(p,1.); vD=c.w; float r=max(1.,uFocus.y*2.*abs(1./uFocus.x-1./max(c.w,.05)))+uSize.y*.0011/max(c.w,.3); float s=smoothstep(.35,.9,sunny(p))*step(.35,soft(p.xz*.8+p.y)); r*=.55+1.1*h.y*h.y;
  float dim=min(.62,3.4*(.3+h.x)/(r*r)); vC=vec3(1.,.88,.68)*s*dim; vQ=q; gl_Position=s<.05||c.w<.12?vec4(2.,2.,2.,1.):vec4(c.xy/c.w+q*(r+.7)*2./uSize,0.,1.); }`;
const MOTE = `in vec3 vC; in vec2 vQ; in float vD; out vec4 o; uniform sampler2D uSharp; uniform vec2 uSize; void main(){ float l=length(vQ); o=vec4(vC*smoothstep(1.,.55,l)*step(vD,texture(uSharp,gl_FragCoord.xy/uSize).a),1.); }`;
/* and the print */
const PRINT = `in vec2 at; out vec4 o; uniform sampler2D uSharp,uSoft,uBeams; uniform float uExpose,uTime,uDark; uniform vec2 uSize; uniform vec4 uFade;
vec3 wide(sampler2D t,vec2 u,float l){ vec2 e=exp2(l)/vec2(textureSize(t,0)); return (textureLod(t,u+e*vec2(-.5,-.5),l).rgb+textureLod(t,u+e*vec2(.5,-.5),l).rgb+textureLod(t,u+e*vec2(-.5,.5),l).rgb+textureLod(t,u+e*vec2(.5,.5),l).rgb)*.25; }
float grain(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 agx(vec3 v){ v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;
  v=clamp((log2(max(v,1e-10))+12.47393)/16.500069,0.,1.); vec3 a=v*v,b=a*a; v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
  float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.32)); l=dot(v,vec3(.2126,.7152,.0722)); v=(l+(v-l)*1.42)*1.12;
  return mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v; }
void main(){ vec2 u=at*.5+.5; vec4 a=texture(uSharp,u),b=texture(uSoft,u); vec3 c=mix(a.rgb,b.rgb,smoothstep(.55,1.5,b.a));
  c+=texture(uBeams,u).rgb; vec3 g=wide(uSoft,u,2.)*.30+wide(uSoft,u,3.)*.26+wide(uSoft,u,4.)*.2+wide(uSoft,u,5.)*.14+wide(uSoft,u,6.)*.1; c=mix(c,g,.045); c+=max(g-1.8,0.)*vec3(.075,.052,.036);
  vec2 q=at*vec2(.9,1.); c*=1.-.30*smoothstep(.45,1.75,dot(q,q)); c=mix(c,c*uFade.rgb,uFade.a*smoothstep(uDark+.35,uDark-.55,at.y));
  c=agx(c*uExpose); c+=(grain(gl_FragCoord.xy+fract(uTime*7.)*311.)-.5)*.020*(1.-.5*c.g); o=vec4(clamp(c,0.,1.),1.); }`;

export class Film {
  constructor() {
    this.beams = new Program(COVER, BEAMS);
    this.smooth = new Program(COVER, SMOOTH);
    this.lens = new Program(COVER, LENS);
    this.print = new Program(COVER, PRINT);
    this.motes = new Program(MOTES, MOTE);
    this.none = gl.createVertexArray();
  }
  size(w, h, { samples, beams = 4 }) {
    for (const t of [this.sharp, this.soft, this.air, this.air2, this.mirror]) t?.free();
    this.w = w;
    this.h = h;
    const part = (k) => [Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))];
    this.sharp = new Target(w, h, { samples, depth: true });
    this.mirror = new Target(...part(2), { depth: true, mips: true });
    this.soft = new Target(...part(2), { mips: true });
    this.air = new Target(...part(beams));
    this.air2 = new Target(...part(beams));
  }
  develop({
    eye,
    all,
    fine,
    motes = 260,
    box,
    most = 0.03,
    expose,
    time,
    focus,
    blur,
    fade = [1, 1, 1, 0],
    dark = -0.4,
  }) {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    const { sharp, soft, air, air2 } = this;
    air.into();
    this.beams.use({ ...eye, uSharp: sharp, uTime: time, uSize: [air.w, air.h] });
    cover();
    for (const [to, from, step] of [
      [air2, air, [1.3 / air.w, 0]],
      [air, air2, [0, 1.3 / air.h]],
    ]) {
      to.into();
      this.smooth.use({ uFrom: from, uStep: step });
      cover();
    }
    // blur: how wide a disc something at infinity makes, as a part of the picture's height, for focus at one metre
    soft.into();
    const wide = blur * soft.h;
    this.lens.use({
      uSharp: sharp,
      uFocus: [focus, wide, 0],
      uSize: [soft.w, soft.h],
      uFine: fine ? 1100 : 260,
      uMost: Math.min(soft.h * most, Math.max(1, (wide / focus) * 3)),
    });
    cover();
    soft.done();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.w, this.h);
    this.print.use({
      uSharp: sharp,
      uSoft: soft,
      uBeams: air,
      uExpose: expose,
      uTime: time,
      uSize: [this.w, this.h],
      uFade: fade,
      uDark: dark,
    });
    cover();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    this.motes.use({
      uAll: all,
      uFocus: [focus, wide, 0],
      uFrom: box[0],
      uRoom: box[1],
      uSize: [this.w, this.h],
      uTime: time,
      uSharp: sharp,
    });
    gl.bindVertexArray(this.none);
    gl.drawArrays(gl.TRIANGLES, 0, motes * 6);
    gl.disable(gl.BLEND);
  }
}
