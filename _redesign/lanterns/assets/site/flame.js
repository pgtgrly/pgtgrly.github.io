/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The one flame. It has a wick, a will and little weight: it leans from every draught, sinks when it is short of air, leaps
// when it gets some, and all light in the picture comes from the place where it is right now.
import { clip, ease, sin } from './paintbox.js';
import { WICK } from './size.js';

const TALL = 0.25, // at rest
  STIFF = 95,
  LOOSE = 7.5; // little: it swings a few times
const LOOK = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D cloud;
uniform vec4 how; // the time, how far it leans over, how high, how strong
uniform vec2 mood; // how rough, how blue: a flame that has just been lit is
void main() {
  vec2 p = vec2(v.x * 2.0 - 1.0, (v.y - 0.1) / 0.8);
  float y = max(0.0, p.y), t = how.x;
  float n = textureLod(cloud, vec2(p.x * 0.12 + 0.3, y * 0.26 - t * 0.62), 0.0).r - 0.5,
    m = textureLod(cloud, vec2(p.x * 0.2 + 0.7, y * 0.4 - t * 1.15), 0.0).g - 0.5;
  float x = p.x - how.y * y * y - (n * 1.0 + m * 0.7 * y) * y * mood.x;
  float h = y / how.z;
  // a drop: narrow at the wick, widest at a third, and a long tip
  float w = 0.36 * pow(max(0.0, h + 0.03), 0.42) * pow(max(0.0, 1.0 - h), 0.8) * (0.9 + 0.25 * how.w);
  float e = abs(x) / max(w, 1e-3), body = h < 1.0 && p.y > -0.03 ? 1.0 - smoothstep(0.72, 1.0, e) : 0.0;
  float core = body * (1.0 - smoothstep(0.1, 0.82, e + h * 0.35)) * smoothstep(0.02, 0.22, h);
  float veil = 1.0 - smoothstep(0.0, 0.3, h);
  vec3 c = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.77, 0.3), smoothstep(1.0, 0.45, e));
  c = mix(c, vec3(1.0, 0.97, 0.82), core);
  c = mix(c, vec3(0.24, 0.4, 1.0), clamp(veil * 0.8 + mood.y, 0.0, 1.0) * (0.35 + 0.65 * smoothstep(0.2, 0.9, e)));
  float a = body * mix(0.96, 0.4, veil * (1.0 - e * 0.6)) * smoothstep(0.0, 0.1, how.w);
  float halo = exp(-(x * x * 5.0 + (p.y - 0.4 * how.z) * (p.y - 0.4 * how.z) * 7.0)) * 0.36 * how.w * (1.0 - body);
  halo *= smoothstep(1.0, 0.6, abs(p.x)) * smoothstep(0.0, 0.2, v.y) * smoothstep(how.z + 0.26, how.z, p.y);
  o = vec4(c * a + vec3(1.0, 0.56, 0.2) * halo, a * 0.94);
}`;

export function flame(kit) {
  const program = kit.program(LOOK);
  const lean = [0, 0],
    push = [0, 0];
  let time = 0,
    power = 0, // how much it burns: 1 at rest
    speed = 0,
    jump = 0,
    draught = 0;
  const f = {
    lit: 1, // 0 before the match
    hot: 0, // how much air it is given
    drawn: [0, 0], // a steady draught from the holes that are there already
    get power() {
      return Math.max(0, power + jump * 0.5);
    },
    get tall() {
      return TALL * (0.45 + 0.62 * f.power) * (1 - Math.min(0.45, Math.hypot(...lean) * 0.7));
    },
    lean,
    flicker: 0,
    // a draught: from where, and how strong
    gust(x, z, strong) {
      push[0] += x * strong;
      push[1] += z * strong;
      draught = Math.min(1.6, draught + Math.abs(strong) * 0.12);
      power *= 0.82;
    },
    // a match has been put to it
    light() {
      power = 0.02;
      speed = 9;
      jump = 0.5;
    },
    leap(much) {
      jump = Math.min(1.6, jump + much);
    },
    step(dt) {
      for (let left = Math.min(dt, 0.1); left > 1e-4; left -= 1 / 60) {
        const s = Math.min(left, 1 / 60);
        time += s * (1 + f.hot * 0.9);
        const rough = 0.018 + 0.05 * f.hot + 0.06 * draught;
        f.flicker =
          rough * (sin(time * 9.1) * sin(time * 5.3 + 1) + 0.7 * sin(time * 17.3 + 2 * sin(time * 3.1)));
        for (const k of [0, 1]) {
          const wind =
            rough * (k ? sin(time * 3.7 + 1) * sin(time * 1.9) : sin(time * 4.3) * sin(time * 1.3 + 2)) * 2.4;
          push[k] += s * (STIFF * (f.drawn[k] + wind - lean[k]) - LOOSE * push[k]);
          lean[k] += s * push[k];
          lean[k] = Math.max(-0.9, Math.min(0.9, lean[k]));
        }
        const goal = f.lit * (1 + 0.55 * f.hot + 0.3 * f.flicker * 6);
        speed += s * (120 * (goal - power) - 9 * speed);
        power = Math.max(0, power + s * speed);
        jump *= Math.exp(-s * 3.2);
        draught *= Math.exp(-s * 1.1);
      }
    },
    settle() {
      power = f.lit * (1 + 0.55 * f.hot);
      speed = jump = draught = 0;
      push.fill(0);
      lean[0] = f.drawn[0];
      lean[1] = f.drawn[1];
    },
    // the middle of its light
    get middle() {
      const high = f.tall * 0.5;
      return [WICK[0] + lean[0] * high * 0.9, WICK[1] + high + 0.02, WICK[2] + lean[1] * high * 0.9];
    },
    get shine() {
      return f.power * (1 + f.flicker);
    },
    // `px`: how large 1 is at the wick, in dots of the canvas; x, y the wick on the canvas, y up
    draw(x, y, px, cloud, side, calm, power = f.power) {
      if (power < 0.02) return;
      const { gl } = kit,
        high = 0.56 * px,
        wide = 0.4 * px;
      const tall = clip((power === f.power ? f.tall : TALL * power) / 0.448),
        [W, H] = [gl.canvas.width, gl.canvas.height],
        [l, r] = [Math.max(0, x - wide / 2), Math.min(W, x + wide / 2)],
        [b, t] = [Math.max(0, y - high * 0.1), Math.min(H, y + high * 0.8 * (tall + 0.26))];
      if (r <= l || t <= b) return;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(l, b, r - l, t - b); // above the tip there is nothing
      gl.viewport(x - wide / 2, y - high * 0.1, wide, high);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(program, {
        cloud,
        how: [calm ? 3 : time, side * 1.6, tall, Math.min(1.5, power)],
        mood: [0.3 + 0.5 * f.hot + 0.5 * draught, 1 - ease(power / 0.5)],
      });
      kit.fill();
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
    },
  };
  return f;
}
