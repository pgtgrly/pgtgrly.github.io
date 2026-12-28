/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { prepared } from './linking.js';
// Works out once where the light goes: every lamp under the islands throws the shadows of the posts over the wood and into the air above it.
import { COMMON, LEVELS, STOREY } from './shade.js';
import { SOLID_V } from './stuff.js';
import { PART, STUFF, strings } from './parts.js';

const { hypot } = Math;
// seen from straight above: how high things stand. Rubbers and hats let light past, printed sheets are asked for on their own
const HIGH_V = SOLID_V.replace(
  'gl_Position=eyes*p;',
  'vec2 at=(P.xz-vec2(-10.3,-21.3))/vec2(20.6,42.6); gl_Position=vec4(at*2.-1.,1.-P.y*.2,1.);',
);
const HIGH_F = `
in vec3 P,N,O; in vec2 T; flat in uvec4 W; uniform float sheets; out vec4 colour;
void main(){ int m=int(W.x); bool sheet=m==${STUFF.print}||m==${STUFF.cap}; if(m==${STUFF.white}||m==${STUFF.bulb}||m==${STUFF.brass}||m==${STUFF.dome}||m==${STUFF.board}) discard; if(m==${STUFF.card}||m==${STUFF.spark}||W.y>=${PART.lantern}u&&W.y<=${PART.guest}u) discard; if(sheet&&sheets<.5) discard; if(P.y>3.) discard; colour=vec4(P.y); }`;

const MARCH = `
uniform sampler2D high,roof;
float reach(vec3 p,vec3 l,float soften){ float open=1.; float j=h21(p.xz*91.+l.xz); for(int i=0;i<48;i++){ float t=(float(i)+.3+.5*j)/48.; vec3 q=mix(p,l,t*.94); float h=textureLod(high,onField(q.xz),0.).r; float room=(q.y-h+.02)/max(t,.06); open=min(open,smoothstep(-soften,soften,room)); } return open; }`;

// one lamp at a time, only as far as it reaches; three corners are enough
const LAMP_V = `
uniform vec4 box; out vec2 at; void main(){ vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1); at=mix(box.xy,box.zw,k); gl_Position=vec4(at*2.-1.,0.,1.); }`;
const FLOOR_LAMP = `
in vec2 at; out vec4 colour; ${COMMON}${MARCH}
uniform vec4 from; uniform vec3 tint;
void main(){ vec3 p=vec3(FIELD.x+at.x*FIELD.z,0.,FIELD.y+at.y*FIELD.w), d=from.xyz-p; float q=dot(d,d); float e=from.w*(d.y/pow(q,1.5)+.22/(1.+q)); e*=reach(p,from.xyz,.22)*smoothstep(${'REACH'},${'REACH'}*.6,sqrt(q)); colour=vec4(tint*e,0.); }`;
const AIR_LAMP = `
in vec2 at; layout(location=0) out vec4 colour; layout(location=1) out vec4 way; ${COMMON}${MARCH}
uniform vec4 from; uniform vec3 tint; uniform float level;
void main(){ vec3 p=vec3(FIELD.x+at.x*FIELD.z,level,FIELD.y+at.y*FIELD.w), d=from.xyz-p; float q=dot(d,d); float e=from.w/(.35+q)*reach(p,from.xyz,.25);
  if(level>1.12&&from.y<1.){ vec3 s=mix(from.xyz,p,(1.1-from.y)/(level-from.y)); e*=mix(1.,.22,smoothstep(1.,1.06,textureLod(roof,onField(s.xz),0.).r)); }
  e*=smoothstep(${'REACH'},${'REACH'}*.6,sqrt(q)); vec3 c=tint*e; colour=vec4(c,0.); way=vec4(d/sqrt(q)*dot(c,vec3(.3,.6,.1)),0.); }`;
// how much of the room above reaches this place
const SKY = `
in vec2 at; layout(location=0) out vec4 colour; layout(location=1) out vec4 way; ${COMMON}${MARCH}
uniform float level;
void main(){ vec3 p=vec3(FIELD.x+at.x*FIELD.z,level+.02,FIELD.y+at.y*FIELD.w); float s=0.; for(int k=0;k<12;k++){ float a=(float(k)+h21(at*777.))*.5236; vec2 d=vec2(cos(a),sin(a)); float top=0.; for(int i=0;i<6;i++){ float r=.09*pow(2.,float(i)*.93); vec2 q=p.xz+d*r; vec2 u=onField(q); if(u.x<0.||u.x>1.) { top=max(top,(1.6-p.y)/r); continue; } top=max(top,(textureLod(roof,u,0.).r-p.y)/r); } s+=1.-top/sqrt(1.+top*top); }
  colour=vec4(0.,0.,0.,s/12.); way=vec4(0.); }`;

// lamps are not points: what they throw is never sharper than this
const MELT = `
in vec2 at; out vec4 colour; uniform sampler2D t; uniform vec2 dot1;
void main(){ vec4 s=vec4(0.); float w=0.; for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){ float k=exp(-float(x*x+y*y)*.22); s+=textureLod(t,at+vec2(x,y)*dot1,0.)*k; w+=k; } colour=s/w; }`;

const REACH = 7;
export async function bake(g, solid, k) {
  const { gl } = g;
  const fix = (s) => s.replaceAll('REACH', REACH + '.');
  const high = g.program('high', HIGH_F, HIGH_V);
  const onFloor = g.program('floor lamp', fix(FLOOR_LAMP), LAMP_V);
  const inAir = g.program('air lamp', fix(AIR_LAMP), LAMP_V);
  const above = g.program('sky', SKY, LAMP_V);
  const melt = g.program('melt', MELT);
  await prepared(gl);
  const [w, h] = [Math.round(20.6 * k), Math.round(42.6 * k)];
  const heights = [0, 1].map((sheets) => {
    const t = g.target(w, h, { format: gl.R16F, depth: true });
    g.into(t);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    g.use(high, { parts: solid.parts, sheets });
    solid.draw();
    gl.disable(gl.DEPTH_TEST);
    return t;
  });
  const maps = { high: heights[0].t, roof: heights[1].t };
  const WARM = [1, 0.6, 0.28];
  const square = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const shine = (program, level) => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    g.use(above, { ...maps, level, box: [0, 0, 1, 1] });
    square();
    for (const s of strings) {
      const u = (v, d) => (v + d * REACH - -10.3) / 20.6;
      const v = (z, d) => (z + d * REACH - -21.3) / 42.6;
      const clamp = (n) => Math.min(1, Math.max(0, n));
      g.use(program, {
        ...maps,
        level,
        from: [s.x, s.y, s.z, s.power * 1.15],
        tint: s.dome ? [1, 0.42, 0.12] : WARM,
        box: [clamp(u(s.x, -1)), clamp(v(s.z, -1)), clamp(u(s.x, 1)), clamp(v(s.z, 1))],
      });
      square();
    }
    gl.disable(gl.BLEND);
  };
  gl.bindVertexArray(g.empty);
  const floor = g.target(w, h);
  g.into(floor);
  gl.clear(gl.COLOR_BUFFER_BIT);
  shine(onFloor, 0);
  const melted = g.target(w, h);
  g.into(melted);
  g.use(melt, { t: floor.t, dot1: [1 / w, 1 / h] });
  g.cover();
  floor.drop();
  gl.bindVertexArray(g.empty);
  const [aw, ah] = [64, 128];
  const air = g.target(aw * LEVELS, ah, { second: gl.RGBA16F });
  g.into(air);
  gl.clear(gl.COLOR_BUFFER_BIT);
  for (let i = 0; i < LEVELS; i++) {
    gl.viewport(i * aw, 0, aw, ah);
    shine(inAir, (i + 0.15) * STOREY);
  }
  // Only the baked textures survive. Neither the heights nor the lamps'
  // standalone programs are sampled again.
  for (const t of heights) t.drop();
  for (const p of [high, onFloor, inAir, above, melt]) gl.deleteProgram(p);
  return { lightMap: melted.t, airA: air.t, airB: air.second };
}

// the six lamps closest to the ball, for its shadows
export const nearest = (x, z) =>
  [...strings]
    .sort((a, b) => hypot(a.x - x, a.z - z) - hypot(b.x - x, b.z - z))
    .slice(0, 6)
    .flatMap((s) => [s.x, s.y, s.z, s.power * 1.15]);
