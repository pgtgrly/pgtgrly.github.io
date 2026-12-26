/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera's glass and the film stock: what moves is drawn out, what is out of focus turns into discs, light spreads in the lens and again in the film, the bright parts burn towards white, and the grain never sits still.
import { HEAD } from './gpu.js';

const SMALLER =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uFrom; uniform float uFirst;
void main(){ vec2 e=1./vec2(textureSize(uFrom,0)); vec3 c=texture(uFrom,at).rgb*.25; float w=.25; for(int i=0;i<4;i++){ vec2 s=vec2(i%2,i/2)*2.-1.; c+=texture(uFrom,at+s*e).rgb*.125; w+=.125; } for(int i=0;i<4;i++){ vec2 s=i<2?vec2(i*2-1,0):vec2(0,i*2-5); c+=texture(uFrom,at+s*e*2.).rgb*.0625; w+=.0625; } c/=w; if(uFirst>0.) c=min(c,vec3(24.)); o=vec4(c,1.); }`;
const LARGER =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uFrom, uOwn; uniform float uKeep;
void main(){ vec2 e=1./vec2(textureSize(uFrom,0)); vec3 c=vec3(0.); for(int y=-1;y<2;y++) for(int x=-1;x<2;x++) c+=texture(uFrom,at+vec2(x,y)*e).rgb*float((2-abs(x))*(2-abs(y)))/16.; o=vec4(mix(texture(uOwn,at).rgb,c,uKeep),1.); }`;
// a squeezed lens draws the brightest lights out sideways
const STREAK =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uFrom; uniform float uWide, uFloor;
void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-8;i<=8;i++){ float k=exp(-float(i*i)*.035); vec3 s=texture(uFrom,at+vec2(float(i)*uWide,0.)).rgb; c+=(uFloor>0.?max(s-uFloor,0.):s)*k; w+=k; } o=vec4(c/w,1.); }`;

// a real lens: every point that is out of focus becomes a small disc of light. What lies behind never spreads over what is sharp before it
const DISCS =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uPic, uFar; uniform float uMost, uFocus, uIris, uPix;
// how far the lens spreads a point, in dots: less than nothing before the point of focus
float spread(vec2 q){ float d=exp2(texture(uFar,q).r); return clamp(uIris*(d-uFocus)/uFocus/(d*uPix)*.5,-40.,40.); }
void main(){ vec2 e=1./vec2(textureSize(uPic,0)); float own=spread(at); vec3 c=min(texture(uPic,at).rgb,vec3(40.)); float w=1., over=0.; const int N=48;
  for(int i=0;i<N;i++){ float k=sqrt((float(i)+.5)/float(N)), a=float(i)*2.39996; vec2 q=at+vec2(cos(a),sin(a))*k*uMost*e; float r=spread(q), reach_=r>0.?min(r,max(abs(own),.0)):-r; float v=smoothstep(-1.,1.,reach_-k*uMost); c+=min(texture(uPic,q).rgb,vec3(40.))*v; w+=v; if(r<-1.) over+=v; }
  o=vec4(c/w,max(smoothstep(.9,2.4,abs(own)),smoothstep(0.,.25,over/float(N)*3.))); }`;

// the shutter stays open for a while: every point is drawn out along the way it has moved since the last picture
const TRAIL =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uPic, uFar; uniform mat3 uAxes, uAxesWas; uniform vec4 uLens, uLensWas; uniform vec3 uMoved; uniform float uOpen, uFrame;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec2 q=at*2.-1.; float d=exp2(texture(uFar,at).r); vec3 P=(uAxes*normalize(vec3((q-uLens.zw)/uLens.xy,1.)))*d+uMoved, c=P*uAxesWas; vec2 go=c.z>.2?(q-(c.xy/c.z*uLensWas.xy+uLensWas.zw))*.5*uOpen:vec2(0.);
  float l=length(go); go*=min(1.,.075/max(l,1e-5)); vec3 s=vec3(0.); float w=0., j=hash(gl_FragCoord.xy+uFrame)-.5; for(int i=0;i<11;i++){ float k=(float(i)+j)/10.-.5; vec2 u=at+go*k; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) continue; s+=min(texture(uPic,u).rgb,vec3(30.)); w+=1.; } o=vec4(s/max(w,1.),1.); }`;

const FINISH =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uPic, uDisc, uGlow, uWide, uStreak; uniform vec4 uInk; uniform vec2 uSize; uniform float uFrame, uFade, uGain, uFlare;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float speck(vec2 p){ vec2 i=floor(p), f=fract(p); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
vec3 stock(vec3 x){ x=mat3(.88,.07,.05, .075,.86,.065, .05,.08,.87)*x; x=max(vec3(0.),x*uGain-.003); return (x*(6.2*x+.5))/(x*(6.2*x+1.7)+.06); }
void main(){ vec2 c=at*2.-1.; vec3 h=texture(uPic,at).rgb; float r2=dot(c,c); h.r=mix(h.r,texture(uPic,at-c*.0011*r2).r,.8); h.b=mix(h.b,texture(uPic,at+c*.0011*r2).b,.8); vec4 disc=texture(uDisc,at); h=mix(h,disc.rgb,disc.a);
  vec3 g=texture(uGlow,at).rgb, w=texture(uWide,at).rgb, s=texture(uStreak,at).rgb;
  h=mix(h,g,.15)+w*.10; h+=dot(g,vec3(.5,.35,.15))*vec3(1.,.20,.05)*.075; h+=s*vec3(.30,.55,1.)*uFlare;
  h*=1.-.30*smoothstep(.35,2.1,r2); vec2 e=(abs(c-uInk.xy)-uInk.zw)/vec2(.34,.40); float dim=smoothstep(1.,0.,length(max(e,0.))); h*=1.-.80*dim;
  vec3 x=clamp(stock(h),0.,1.); x=x*(1.-vec3(.020,.010,.036))+vec3(.020,.010,.036);
  vec2 p=at*uSize/1.35+vec2(hash(vec2(uFrame,1.)),hash(vec2(uFrame,2.)))*400.; vec3 n=vec3(speck(p),speck(p+77.),speck(p+151.))-.5; float l=dot(x,vec3(.3,.6,.1)); n=mix(vec3(n.g),n,.45); x+=n*.062*(.30+1.5*sqrt(max(l,0.))*(1.-l*.8));
  o=vec4(x*uFade,1.); }`;

// the city as it is seen straight on, laid over its own picture on the monitor while the camera goes through the glass
const THROUGH =
  HEAD +
  `in vec2 at; out vec4 o; uniform sampler2D uFrom; uniform vec2 uPart; uniform float uMuch; void main(){ o=vec4(texture(uFrom,(at-.5)*uPart+.5).rgb*uMuch,uMuch); }`;

const LEVELS = 7;

export function film({ gl, program, target, into, use, cover }) {
  const smaller = program('smaller', SMALLER);
  const larger = program('larger', LARGER);
  const streak = program('streak', STREAK);
  const trail = program('trail', TRAIL);
  const discs = program('discs', DISCS);
  const finish = program('finish', FINISH);
  const through = program('through', THROUGH);
  let down = [];
  let up = [];
  let line = [];
  let lens = null;
  let drawn = null;
  return {
    // `shape`: the proportions of the picture, which has the window in its middle
    lay(picture, shape, much) {
      const a = gl.canvas.width / gl.canvas.height;
      into(null);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      use(through, { uFrom: picture.t, uPart: a > shape ? [1, shape / a] : [a / shape, 1], uMuch: much });
      cover();
      gl.disable(gl.BLEND);
    },
    size(w, h) {
      for (const t of [...down, ...up, ...line, ...(lens ? [lens, drawn] : [])]) t.drop();
      lens = target(Math.round(w / 2), Math.round(h / 2));
      drawn = target(w, h, { format: gl.R11F_G11F_B10F });
      const at = (i) => [Math.max(2, Math.round(w / 2 ** i)), Math.max(2, Math.round(h / 2 ** i))];
      const format = gl.R11F_G11F_B10F;
      down = Array.from({ length: LEVELS }, (_, i) => target(...at(i + 1), { format }));
      up = Array.from({ length: LEVELS - 1 }, (_, i) => target(...at(i + 1), { format }));
      line = [0, 1].map(() =>
        target(Math.max(2, Math.round(w / 8)), Math.max(2, Math.round(h / 4)), { format }),
      );
    },
    // `moved`: { uAxesWas, uLensWas, uMoved, uOpen } while the camera travels, or null. `to`: draw into this instead of the page
    develop(picture, view, { ink, frame, fade = 1, gain = 1, flare = 0.2, moved = null, to = null }) {
      let from = picture;
      if (moved) {
        into(drawn);
        use(trail, { ...view, ...moved, uPic: picture.t, uFar: picture.second, uFrame: frame % 61 });
        cover();
        from = drawn;
      }
      const sharp = from;
      into(lens);
      use(discs, { ...view, uPic: sharp.t, uFar: picture.second, uMost: Math.min(40, picture.h * 0.028) });
      cover();
      down.forEach((t, i) => {
        into(t);
        use(smaller, { uFrom: from.t, uFirst: i ? 0 : 1 });
        cover();
        from = t;
      });
      for (let i = LEVELS - 2; i >= 0; i--) {
        into(up[i]);
        use(larger, { uFrom: (up[i + 1] || down[i + 1]).t, uOwn: down[i].t, uKeep: 0.62 });
        cover();
      }
      into(line[0]);
      use(streak, { uFrom: down[1].t, uWide: 0.004, uFloor: 3.2 });
      cover();
      into(line[1]);
      use(streak, { uFrom: line[0].t, uWide: 0.021, uFloor: 0 });
      cover();
      into(to);
      use(finish, {
        uPic: sharp.t,
        uDisc: lens.t,
        uGlow: up[0].t,
        uWide: up[3].t,
        uStreak: line[1].t,
        uInk: ink,
        uSize: [picture.w, picture.h],
        uFrame: frame % 997,
        uFade: fade,
        uGain: gain,
        uFlare: flare,
      });
      cover();
    },
  };
}
