/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheet: washi with its fibres, the hairs of the brush, and the last step, where washes and ink are laid on the paper.
import { HEAD } from './gpu.js';
import { dice } from './chance.js';

const TILE = 1024;
const HAIRS = [512, 256];

// Long mulberry fibres, drawn so that the tile meets itself at its edges.
function fibres() {
  const c = Object.assign(document.createElement('canvas'), { width: TILE, height: TILE });
  const x = c.getContext('2d');
  const roll = dice(7);
  x.fillStyle = '#808080';
  x.fillRect(0, 0, TILE, TILE);
  x.lineCap = 'round';
  for (let i = 0; i < 1500; i++) {
    const long = i < 260;
    const a = roll.in(0, 6.283);
    const l = long ? roll.in(90, 340) : roll.in(14, 60);
    const bend = roll.in(-0.9, 0.9);
    const [px, py] = [roll() * TILE, roll() * TILE];
    x.lineWidth = long ? roll.in(0.7, 2.1) : roll.in(0.5, 1.2);
    const light = roll() < 0.62;
    x.strokeStyle = light
      ? `rgba(255,255,255,${roll.in(0.1, long ? 0.5 : 0.3)})`
      : `rgba(0,0,0,${roll.in(0.06, 0.26)})`;
    for (const ox of [-TILE, 0, TILE])
      for (const oy of [-TILE, 0, TILE]) {
        const [sx, sy] = [px + ox, py + oy];
        if (sx < -400 || sy < -400 || sx > TILE + 400 || sy > TILE + 400) continue;
        x.beginPath();
        x.moveTo(sx, sy);
        x.bezierCurveTo(
          sx + Math.cos(a) * l * 0.33,
          sy + Math.sin(a) * l * 0.33,
          sx + Math.cos(a + bend) * l * 0.66,
          sy + Math.sin(a + bend) * l * 0.66,
          sx + Math.cos(a + bend * 1.4) * l,
          sy + Math.sin(a + bend * 1.4) * l,
        );
        x.stroke();
      }
  }
  return c;
}

const PAPER = `${HEAD}
in vec2 at; out vec4 o; uniform sampler2D lines;
float h(vec2 p, float n){ p=mod(p,n); vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p, float n){ vec2 i=floor(p*n), f=fract(p*n); f=f*f*(3.-2.*f);
  return mix(mix(h(i,n),h(i+vec2(1,0),n),f.x),mix(h(i+vec2(0,1),n),h(i+vec2(1,1),n),f.x),f.y); }
void main(){
  float fib=texture(lines,at).r;
  float fine=n2(at,512.)*.5+n2(at+.37,256.)*.3+n2(at+.71,128.)*.2;
  // the tooth a dry brush catches on: grain, crossed by the fibres that stand proud
  float tooth=clamp((fine-.5)*1.35+(fib-.5)*1.1+.5,0.,1.);
  float cloud=n2(at,8.)*.5+n2(at+.3,16.)*.3+n2(at+.6,32.)*.2;
  float mid=n2(at+.13,48.)*.6+n2(at+.53,96.)*.4;
  o=vec4(tooth,fib,cloud,mid);
}`;

// How much ink each hair of the brush carries along its way: rows are hairs, columns are distance. Evened out, so that a dryness of 0.3 loses 0.3 of the stroke.
function hairs() {
  const [w, h] = HAIRS;
  const roll = dice(23);
  const v = new Float32Array(w * h);
  const own = Array.from({ length: h }, () => roll());
  const around = (a, n) => ((a % n) + n) % n;
  for (let y = 0; y < h; y++) {
    const clump =
      0.5 * own[around(Math.floor(y / 9) * 9, h)] +
      0.3 * own[around(Math.floor(y / 4) * 4, h)] +
      0.35 * own[y];
    const cells = Array.from({ length: 16 }, () => roll());
    const quick = Array.from({ length: 64 }, () => roll());
    for (let x = 0; x < w; x++) {
      const a = (x / w) * 16;
      const b = (x / w) * 64;
      const run = cells[a | 0] * (1 - (a % 1)) + cells[((a | 0) + 1) % 16] * (a % 1);
      const fast = quick[b | 0] * (1 - (b % 1)) + quick[((b | 0) + 1) % 64] * (b % 1);
      v[y * w + x] = clump + run * 0.62 + fast * 0.06;
    }
  }
  const order = Array.from(v.keys()).sort((a, b) => v[a] - v[b]);
  const out = new Uint8Array(w * h);
  order.forEach((k, i) => (out[k] = (i / order.length) * 255.9));
  return out;
}

const LAY = `${HEAD}
in vec2 at; out vec4 o;
uniform sampler2D wash, ink, paper; uniform vec2 size; uniform float unit, hand; uniform vec4 blank[4]; uniform float bare[4];
// which thing a pixel belongs to
float who(ivec2 p){ return texelFetch(wash,clamp(p,ivec2(0),ivec2(size)-1),0).a; }
void main(){
  vec2 px=at*size, s=px/unit;                       // s: the sheet, in its own points, whatever the screen
  vec4 grain=texture(paper,s/1024.), broad=texture(paper,s/3100.+.31), slow=texture(paper,s/640.+.17);
  // the hand that fills in is not the hand that drew the line: the colour sits a little off it
  vec2 off=(vec2(slow.b,texture(paper,s/640.+.63).b)-.5)*11.*unit*hand+(vec2(grain.a,texture(paper,s/1024.+.4).a)-.5)*3.5*unit*hand;
  vec2 q=px+off; ivec2 c=ivec2(q);
  float me=who(c), near=0., far=0.;
  for(int i=0;i<8;i++){ float a=float(i)*.7854+.3; vec2 d=vec2(cos(a),sin(a))*unit*hand;
    near+=step(.002,abs(who(ivec2(q+d*2.6))-me)); far+=step(.002,abs(who(ivec2(q+d*7.))-me)); }
  near/=8.; far/=8.;
  vec3 D=-log(max(texture(wash,q/size).rgb,vec3(.012)));
  float wet=dot(D,vec3(.33));
  float stop=smoothstep(.02,.4,near)*smoothstep(.36,.6,slow.a*.5+broad.a*.5+.06);   // where the colour stopped short of the line
  float pool=smoothstep(.05,.5,far)*(1.-smoothstep(.0,.3,near));                 // and where it gathered before it dried
  float laid=smoothstep(.07,.3,wet);                                               // a breath of grey does neither
  D*=1.+pool*(.5+.5*slow.b)*laid;
  D*=1.-stop*.94*laid;
  D*=mix(1.,.62+.76*grain.r,.5)*(.8+.4*broad.b)*(.9+.2*grain.a);                      // mineral grains settle in the hollows of the sheet
  D*=1.-.38*smoothstep(.66,.8,broad.b*.6+slow.b*.4);                                // a bloom, where a second drop pushed the colour away
  vec3 line=texture(ink,at).rgb;
  vec2 e=1.6*unit/size; vec3 soft=(texture(ink,at+vec2(e.x,e.y*.4)).rgb+texture(ink,at-vec2(e.x,-e.y*.6)).rgb+texture(ink,at+vec2(e.x*.3,-e.y)).rgb+texture(ink,at+vec2(-e.x*.5,e.y)).rgb)*.25;
  line*=mix(vec3(1.),soft,.16+.14*grain.r);                                           // ink creeps a little into the fibres
  // where words stand, a painter leaves the paper empty: the colour ends in a ragged edge, the lines run dry
  float empty=0.; for(int i=0;i<4;i++){ if(bare[i]<.01) continue; vec4 b=blank[i]*unit; vec2 d=max(b.xy-px,px-b.zw); float out_=length(max(d,0.))+min(max(d.x,d.y),0.);
    empty=max(empty,bare[i]*(1.-smoothstep(-14.*unit,46.*unit,out_+(slow.b-.5)*70.*unit+(grain.a-.5)*22.*unit))); }
  D*=1.-empty; line=mix(line,vec3(1.),smoothstep(.15,.8,empty+(grain.r-.5)*.3));
  vec3 sheet=vec3(.949,.914,.838);
  sheet*=1.+(grain.g-.5)*.085+(grain.r-.5)*.045+(texture(paper,s/2400.).b-.5)*.05;
  sheet*=mix(vec3(1.),vec3(.985,.962,.92),smoothstep(.55,.8,texture(paper,s/1700.+.2).b));
  o=vec4(sheet*exp(-D)*line,1.);
}`;

export function makeSheet(g) {
  const { gl, program, texture, target, into, use, cover } = g;
  const lines = texture(TILE, TILE, gl.RGBA8, { wrap: gl.REPEAT });
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, fibres());
  const tile = target(TILE, TILE, { format: gl.RGBA8, levels: 11 });
  const paper = program('paper', PAPER);
  const brush = texture(HAIRS[0], HAIRS[1], gl.R8, { wrap: gl.REPEAT, levels: 6 });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, HAIRS[0], HAIRS[1], gl.RED, gl.UNSIGNED_BYTE, hairs());
  gl.generateMipmap(gl.TEXTURE_2D);
  const lay = program('lay', LAY);
  return {
    // Draw the paper only after the other programs have linked.
    prime() {
      into(tile);
      use(paper, { lines });
      cover();
      gl.bindTexture(gl.TEXTURE_2D, tile.t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      tile.settle();
    },
    paper: tile.t,
    brush,
    // washes and lines onto the paper, and the paper onto the screen
    // hand: how big a movement the hand makes; smaller on a small sheet
    // blank: boxes [left, top, right, bottom] that stay empty; bare: how empty, 0 to 1
    lay(wash, ink, unit, hand, blank, bare) {
      into(null);
      use(lay, { wash: wash.t, ink: ink.t, paper: tile.t, size: [wash.w, wash.h], unit, hand, blank, bare });
      cover();
    },
  };
}
