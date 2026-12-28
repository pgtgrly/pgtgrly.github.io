/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera itself: what is out of focus melts into discs, lamps bloom, and the picture is developed like slide film.
const WHERE = 'in vec2 at; out vec4 colour; uniform sampler2D t; uniform vec2 dot1;';
// half the size. Keeps how blurred each spot has to be: minus in front of the focus, plus behind it
const HALF = `${WHERE} uniform vec4 focus; uniform vec2 size;
// behind the machine: the dark workshop, a few lamps in it
vec3 behind(){ vec2 u=vec2(at.x,(at.y-1.)*size.y/size.x); vec3 far=vec3(.0060,.0038,.0026); for(int i=0;i<7;i++){ float f=float(i); vec2 o=vec2(fract(f*.618+.07),-fract(f*.381+.05)*.42); float r=.035+.03*fract(f*.77); float d=length(u-o); far+=mix(vec3(1.,.42,.12),vec3(.45,.6,.9),step(.8,fract(f*.29)))*.05*smoothstep(r,r*.9,d)*(.55+.45*smoothstep(r*.6,r,d)); } return far; }
void main(){ vec4 s=vec4(0.); float near=1e9; for(int i=0;i<4;i++){ vec4 c=textureLod(t,at+dot1*(vec2(i&1,i>>1)-.5),0.); c=c.a<.01?vec4(behind(),120.):vec4(min(c.rgb,vec3(40.)),c.a); float w=1./(1.+max(c.r,max(c.g,c.b))*.15); s+=vec4(c.rgb*w,w); near=min(near,c.a); }
  float c=clamp((near-focus.x)/near*focus.y,-focus.z,focus.w); colour=vec4(s.rgb/s.w,c); }`;
const blur = (count) => `${WHERE} uniform float most;
void main(){ vec4 mid=textureLod(t,at,0.); vec3 sum=mid.rgb; float w=1.; float own=abs(mid.a), step1=log2(max(1.,most*.22));
  const float G=2.39996323;   for(int i=1;i<${count};i++){ float r=sqrt(float(i)/${count - 1}.)*most; float a=float(i)*G; vec4 s=textureLod(t,at+vec2(cos(a),sin(a))*r*dot1,step1); float c=s.a>0.?min(abs(s.a),own+1.5*step(s.a,mid.a+1.)):abs(s.a); float k=smoothstep(r-1.,r+1.,c); sum+=s.rgb*k; w+=k; }
  colour=vec4(sum/w,own); }`;
// the gaps between those few looks, filled in
const fill = (count) => `${WHERE}
void main(){ vec4 mid=textureLod(t,at,0.); vec3 sum=mid.rgb; float w=1.; float r=mid.a*.24; if(r>.4) for(int i=1;i<${count};i++){ float a=float(i)*2.39996323; vec4 s=textureLod(t,at+vec2(cos(a),sin(a))*r*sqrt(float(i)/${count - 1}.)*dot1,0.); float k=clamp(s.a/mid.a*1.6-.6,0.,1.); sum+=s.rgb*k; w+=k; } colour=vec4(sum/w,mid.a); }`;
const DOWN = `${WHERE} uniform float first;
void main(){ vec3 s=vec3(0.); float w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 c=textureLod(t,at+vec2(x,y)*dot1*1.4,0.).rgb; if(first>.5) c=max(c-vec3(.85),0.)*.8+c*.03; float k=(x==0?2.:1.)*(y==0?2.:1.); s+=c*k; w+=k; } colour=vec4(s/w,1.); }`;
const UP = `${WHERE} uniform sampler2D wide; uniform float k;
void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++) s+=textureLod(wide,at+dot1*(vec2(i&1,i>>1)-.5)*1.5,0.).rgb*.25; colour=vec4(textureLod(t,at,0.).rgb+s*k,1.); }`;
const FILM = `${WHERE} uniform sampler2D soft,glow; uniform vec4 focus; uniform vec2 size; uniform float expose,time;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// a shoulder for the bright lamps that keeps their colour, then a little more black
vec3 develop(vec3 c){ c*=expose; float m=max(c.r,max(c.g,c.b))+1e-5; vec3 tint=c/m; float l=m*(1.+m*.055)/(m+.62)*1.10; float white=smoothstep(1.4,9.,m); vec3 r=mix(tint,vec3(1.,.95,.84),white*.75)*l;
  vec3 each=c*(1.+c*.055)/(c+.62)*1.10; r=mix(r,each,.45); return clamp(r,0.,1.); }
void main(){ vec4 s=textureLod(t,at,0.); float c=clamp(abs((s.a-focus.x)/s.a*focus.y),0.,max(focus.z,focus.w)); vec4 b=vec4(0.); for(int i=0;i<4;i++) b+=textureLod(soft,at+dot1*(vec2(i&1,i>>1)-.5)*2.,0.)*.25; float k=s.a<.01?1.:smoothstep(.6,1.9,c); vec3 q=mix(s.rgb,b.rgb,k); q+=textureLod(glow,at,0.).rgb*.12;
  vec2 m=(at-.5)*vec2(min(1.,size.x/size.y),min(1.,size.y/size.x)); q*=1.-dot(m,m)*.85;
  q=develop(q); q=pow(q,vec3(1./2.2)); q=mix(q,q*q*(3.-2.*q),.30);
  q+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*(.030-.016*q); colour=vec4(q,1.); }`;

export function lens(g) {
  const { gl } = g;
  const p = {
    half: g.program('half', HALF),
    blur: g.program('blur', blur(g.basic ? 19 : 44)),
    fill: g.program('fill', fill(g.basic ? 7 : 14)),
    down: g.program('down', DOWN),
    up: g.program('up', UP),
    film: g.program('film', FILM),
  };
  let rooms = null;
  const pass = (to, program, values) => {
    g.into(to);
    g.use(program, values);
    g.cover();
  };
  return {
    fit(w, h) {
      rooms?.all.forEach((r) => r.drop());
      const [hw, hh] = [w >> 1, h >> 1];
      const half = g.target(hw, hh, { levels: 4 });
      const rough = g.target(hw, hh);
      const soft = g.target(hw, hh);
      const chain = [];
      for (let i = 1, [cw, ch] = [hw >> 1, hh >> 1]; i <= 6 && Math.min(cw, ch) > 4; i++, cw >>= 1, ch >>= 1)
        chain.push([g.target(cw, ch), g.target(cw, ch)]);
      rooms = { half, rough, soft, chain, all: [half, rough, soft, ...chain.flat()], w, h };
    },
    // scene: colours with the distance to the eye. focus: how far, how strong; the most blur in front and behind, in dots of the half picture
    develop(scene, { focus, strength, most = [10, 14], expose = 1, time = 0 }) {
      const { half, rough, soft, chain, w, h } = rooms;
      const f = [focus, strength * h, ...most.map((v) => (v * h) / 800)];
      gl.disable(gl.BLEND);
      pass(half, p.half, { t: scene, dot1: [1 / w, 1 / h], focus: f, size: [w, h] });
      half.settle();
      pass(rough, p.blur, { t: half.t, dot1: [1 / half.w, 1 / half.h], most: Math.max(f[2], f[3]) });
      pass(soft, p.fill, { t: rough.t, dot1: [1 / half.w, 1 / half.h] });
      chain.forEach(([to], i) => {
        const from = i ? chain[i - 1][0] : soft;
        pass(to, p.down, { t: from.t, dot1: [1 / from.w, 1 / from.h], first: i ? 0 : 1 });
      });
      for (let i = chain.length - 2; i >= 0; i--) {
        const wide = i === chain.length - 2 ? chain[i + 1][0] : chain[i + 1][1];
        pass(chain[i][1], p.up, { t: chain[i][0].t, wide: wide.t, dot1: [1 / wide.w, 1 / wide.h], k: 0.85 });
      }
      pass(null, p.film, {
        t: scene,
        soft: soft.t,
        dot1: [1 / soft.w, 1 / soft.h],
        glow: chain[0][1].t,
        focus: f,
        size: [w, h],
        expose,
        time,
      });
    },
  };
}
