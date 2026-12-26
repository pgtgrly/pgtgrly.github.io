/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The beds of fine sand, one for each of the newest posts. Every drop that lands leaves a round crater with a sharp rim, and the craters draw one picture in each bed.
import { rng } from './kit/shape.js';
import { PICTURES } from './pictures.js';

const GAP = 0.05; // from one crater of a line to the next, in metres
const FINE = 440; // texels to a metre of sand

// points at even steps along a line
function steps(line, gap) {
  const out = [line[0]];
  let left = gap;
  for (let i = 1; i < line.length; i++) {
    let [x, y] = line[i - 1],
      [u, v] = line[i],
      l = Math.hypot(u - x, v - y);
    while (l >= left) {
      x += ((u - x) * left) / l;
      y += ((v - y) * left) / l;
      out.push([x, y]);
      l -= left;
      left = gap;
    }
    left -= l;
  }
  return out;
}

export class Sand {
  constructor(beds) {
    const dice = rng(5),
      pad = 0.12;
    this.beds = beds;
    const x0 = Math.min(...beds.map((b) => b.x - b.w)) - pad,
      y0 = Math.min(...beds.map((b) => b.y - b.h)) - pad,
      x1 = Math.max(...beds.map((b) => b.x + b.w)) + pad,
      y1 = Math.max(...beds.map((b) => b.y + b.h)) + pad;
    this.box = [x0, y0, x1 - x0, y1 - y0];
    this.res = [Math.round((x1 - x0) * FINE), Math.round((y1 - y0) * FINE)];
    // each bed's drops in the order they fall: the picture's in any order, a few strays among them
    this.due = beds.map((b, i) => {
      const size = Math.min(b.w, b.h) * 0.7,
        list = PICTURES[b.picture]
          .flatMap((line) =>
            steps(
              line.map(([x, y]) => [x * size, y * size]),
              GAP,
            ),
          )
          .map(([x, y]) => [
            b.x + x + (dice() - 0.5) * 0.007,
            b.y + y + (dice() - 0.5) * 0.007,
            0.0205 + dice() * 0.005,
          ]);
      for (let k = 0; k < 34; k++) {
        const a = dice() * 7,
          r = Math.sqrt(dice());
        list.push([
          b.x + Math.cos(a) * r * b.w * 0.92,
          b.y + Math.sin(a) * r * b.h * 0.92,
          0.0045 + dice() * 0.0055,
        ]);
      }
      return list
        .map((q) => [dice(), q])
        .sort((a, c) => a[0] - c[0])
        .map((q) => q[1]);
    });
    this.done = beds.map(() => 0);
    this.hurry = -1;
  }
  // the drops that land now. pace: how much of a picture falls in a second
  fall(dt, pace) {
    const out = [];
    this.due.forEach((list, i) => {
      const was = Math.floor(this.done[i] * list.length);
      this.done[i] = Math.min(1, this.done[i] + dt * (this.hurry === i ? 0.8 : pace * (1 - i * 0.07)));
      for (let k = Math.max(0, was); k < Math.floor(this.done[i] * list.length); k++) out.push(list[k]);
    });
    return out;
  }
  // the wind smooths one bed and the rain starts it again
  again(i) {
    this.done[i] = 0;
    const b = this.beds[i];
    return [b.x, b.y, -Math.max(b.w, b.h) * 1.1];
  }
}

// one crater. A negative size smooths the sand instead. r: height, g: when it fell
export const DENT_V = `#version 300 es
precision highp float; layout(location=0) in vec4 aDrop; uniform vec4 uBeds; uniform vec2 uRes; out float vR; out float vT;
void main(){ gl_Position=vec4((aDrop.xy-uBeds.xy)/uBeds.zw*2.-1.,0.,1.); vR=aDrop.z; vT=aDrop.w; gl_PointSize=abs(aDrop.z)*3.4/uBeds.z*uRes.x; }`;
export const DENT_F = `#version 300 es
precision highp float; in float vR; in float vT; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q)*1.7; if(r>1.7) discard; if(vR<0.){ o=vec4(0.,vT-99.,0.,smoothstep(1.7,1.4,r)); return; }
  float bowl=-.52*(1.-smoothstep(0.,.92,r)), rim=.30*exp(-pow((r-1.04)/.17,2.)), thrown=.05*exp(-pow((r-1.35)/.2,2.)); o=vec4(vR*(bowl+rim+thrown),vT,0.,smoothstep(1.62,1.12,r)); }`;
export const DENTS = `
uniform sampler2D uDents; uniform vec4 uBeds;
vec4 dent(vec2 p){ return textureLod(uDents,(p-uBeds.xy)/uBeds.zw,0.); }
// fine sand: long low ripples, and what the drops have done to it
float sandHeight(vec2 p){ float w=textureLod(uSheets,p*.31,2.5).a; return (w-.5)*.004+sin((p.y+p.x*.22+w*.35)*70.)*.0007+dent(p).r; }
`;
