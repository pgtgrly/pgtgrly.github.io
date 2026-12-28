/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A photograph of one cloud: walked through once, straight on, and kept. Not its colours, but how much light of three directions it would send us, how much sky it sees, how thick and how deep it is. So it can be lit again at any hour.
import { EDGE } from './shape.js';

export const LIGHTS = 3;
export const BRIGHT = 1.3; // the most light a sheet can hold, for a sun of 1

const TAKE = `
uniform sampler3D field; uniform vec3 min_, size; uniform float scale, ground, wrap_, lean, dim, nooks; uniform vec4 frame; // left, bottom, width, height in units
uniform vec3 suns[${LIGHTS}]; uniform vec2 full, again;
${EDGE}
layout(location = 0) out vec4 lights; layout(location = 1) out vec4 form;
float smoothly(vec3 p){
  vec3 q = p / scale, at = (q - min_) / size, in_ = clamp(at, .006, .994); if (wrap_ > .5) in_.x = at.x; float d = texture(field, in_).r + distance(at * size, in_ * size);
  if (ground > .5) { float low = q.y + .22 + .16 * sin(p.x * .5236 + 1.) * sin(p.z * .53 + p.x * .2618); d = min(d, max(low, abs(q.z - 1.6) - 2.4)); }
  return d * scale;
}
float lobe(float mu, float g){ float k = 1. + g * g - 2. * g * mu; return (1. - g * g) / (k * sqrt(k)); }
float sunny(float tau, float mu){
  float sum = 0., a = 1., b = 1., c = 1.;
  for (int i = 0; i < 4; i++) { sum += a * mix(lobe(mu, .84 * c), lobe(mu, -.25 * c), .4) * exp(-tau * b); a *= again.x; b *= again.y; c *= .5; }
  return sum * .36;
}
void main(){
  vec2 uv = gl_FragCoord.xy / full, at = frame.xy + uv * frame.zw; float se = sin(lean), ce = cos(lean); vec3 rd = vec3(0., -se, -ce), up = vec3(0., ce, -se);
  vec3 lo = min_ * scale, hi = (min_ + size) * scale; vec3 o = vec3(at.x, 0., 0.) + up * at.y; float t = (hi.z - o.z) / rd.z, end = (lo.z - o.z) / rd.z;
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), T = 1., deep = 0., soft; vec4 L = vec4(0.);
  for (int i = 0; i < 240; i++) {
    if (t > end || T < .01) break;
    vec3 p = o + rd * t; float d = smoothly(p); if (d > .09 * grain) { t += max(d - .07 * grain, .01); continue; }
    float c = coarse(p, soft, 1.); d -= c; if (d > .03 * grain) { t += max(d - .02 * grain, .008); continue; }
    float f = fine(p, soft) + finer(p, soft); d -= f; float rho = dense(d, soft); if (rho < .003) { t += clamp(d * .75, .0045 * grain, .03 * grain); continue; }
    float step_ = mix(.0065, .03, smoothstep(0., .09 * grain, -d)) * grain * 1.2 * (.6 + .8 * jit), low = 1. - smoothstep(0., 1.6, p.y / scale); vec3 s;
    for (int j = 0; j < ${LIGHTS}; j++) {
      float tau = 0., h = .012 * grain, last = 0., s2;
      for (int k = 0; k < NEAR; k++) { vec3 q = p + suns[j] * h; float e = smoothly(q) - coarse(q, s2, 1.); tau += dense(e, s2) * (h - last); last = h; h *= 2.5; }
      s[j] = sunny((tau + low * (j == 0 ? dim : dim * .3)) * thick, dot(rd, suns[j]));
    }
    float open = clamp(.35 + .65 * smoothstep(-.1, .55, p.y / scale), 0., 1.), skin = smoothstep(-.034, .014, (c / BUMP + f * .8) / grain);
    if (nooks > 0.) open *= mix(1., .1 + .5 * smoothstep(-.05, .2, smoothly(p + vec3(0., .16, .12))) + .45 * smoothstep(-.08, .42, smoothly(p + vec3(0., .3, .3))), nooks);
    vec4 S = vec4(s * mix(.6, 1.06, skin), open * mix(.56, 1.06, skin)); float k = exp(-thick * rho * step_); L += T * S * (1. - k); deep += T * (1. - k) * p.z; T *= k; t += step_;
  }
  if (T < .03) { L /= 1. - T; deep /= 1. - T; T = 0.; }
  float seen = 1. - T; deep = seen > .001 ? deep / seen : (lo.z + hi.z) * .5;
  lights = sqrt(clamp(vec4(L.rgb / ${BRIGHT}, L.a), 0., 1.)); form = vec4(seen, (deep - lo.z) / (hi.z - lo.z), 0., 1.);
}`;

/** Takes the photographs, a few strips of one at a time, so that nobody notices. */
export class Studio {
  constructor(g, billow, suns) {
    this.g = g;
    this.common = { billow, suns: suns.flat(), again: [0.6, 0.6] };
    this.take = g.program(TAKE, { BUMP: '1.8', NEAR: 5 });
    this.jobs = [];
  }

  /**
   * One sheet. cloud: what bake.js made of a kind from heaps.js. fine: pixels for each unit.
   * lean: from how far above we look at it, in radians. nooks: how dark the places between two heads are, 0 to 1. when: the stop that needs it first. Answers at once; `done` turns true when the picture is there.
   */
  sheet(cloud, { fine, lean, frame, scale = 1.5, grain = 2.1, thick = 20, dim = 0.12, nooks = 0, when = 0 }) {
    const [w, h] = [Math.round(frame[2] * fine), Math.round(frame[3] * fine)];
    const wrap = [cloud.wrap, false];
    const { g } = this;
    const sheet = {
      frame,
      lean,
      deep: [cloud.min[2] * scale, cloud.size[2] * scale],
      hull: cloud.hull.map((s) => s.map((v) => v * scale)),
      grounded: cloud.ground > 0,
      wrap: cloud.wrap,
      lights: g.flat(w, h, { kind: 'RGBA8', wrap }),
      form: g.flat(w, h, { kind: 'RG8', wrap }),
      done: false,
    };
    const values = {
      min_: cloud.min,
      size: cloud.size,
      scale,
      ground: cloud.ground,
      wrap_: cloud.wrap ? 1 : 0,
      lean,
      dim,
      nooks,
      frame,
      grain,
      thick,
    };
    // A strip of the deck may be photographed from three angles. Give
    // its volume back after the last one, keeping just the flat images.
    cloud.uses = (cloud.uses || 0) + 1;
    this.jobs.push({ sheet, cloud, values, when, row: 0 });
    this.jobs.sort((a, b) => a.when - b.when || b.row - a.row);
    return sheet;
  }

  /** Is everything that has been asked for up to this stop there? */
  has(u) {
    return !this.jobs.length || this.jobs[0].when > u;
  }

  /** So many pixels more. */
  work(pixels) {
    const { g, jobs } = this;
    let uploaded = 0;
    while (pixels > 0 && jobs.length) {
      const job = jobs[0];
      const { lights, form } = job.sheet;
      if (job.cloud.d) uploaded++;
      job.field ??= job.cloud.field ??= g.block(...job.cloud.n, {
        data: job.cloud.d,
        wrap: [job.cloud.wrap, false, false],
      });
      job.cloud.d = null;
      const rows = Math.min(lights.h - job.row, Math.max(1, Math.ceil(pixels / lights.w)));
      this.take.set({ ...this.common, ...job.values, field: job.field, full: [lights.w, lights.h] });
      g.draw([lights, form], { part: [0, job.row, lights.w, rows] });
      job.row += rows;
      pixels -= rows * lights.w;
      if (job.row < lights.h) break;
      job.sheet.done = true;
      if (--job.cloud.uses === 0) {
        job.cloud.field.free();
        job.cloud.field = null;
      }
      jobs.shift();
    }
    return uploaded;
  }
}
