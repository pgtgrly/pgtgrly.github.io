/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every shader here has to agree on: where the cloud is, how its edge grows domes, and how thick it is.

/** From where we look. */
export const VIEW = `
uniform vec3 eye; uniform vec4 lens; // half the width and height of the picture at distance 1, and how far it is moved up
vec3 ray(vec2 uv){ return normalize(vec3((uv.x * 2. - 1.) * lens.x, (uv.y * 2. - 1.) * lens.y + lens.z, -1.)); }`;

export const LIT = `
uniform vec3 beam, above, below; uniform vec2 again; // sun, sky and what comes up from the deck; how strong light still is after one more turn, and how much deeper it gets
float lobe(float mu, float g){ float k = 1. + g * g - 2. * g * mu; return (1. - g * g) / (k * sqrt(k)); }
/** Sunlight after it has come through so much cloud, turned once, twice, many times on the way. */
vec3 sunny(float tau, float mu){
  vec3 sum = vec3(0.); float a = 1., b = 1., c = 1.;
  for (int i = 0; i < 4; i++) {
    float ph = mix(lobe(mu, .84 * c), lobe(mu, -.25 * c), .4);
    sum += a * ph * exp(-tau * b * vec3(.86, 1., 1.18)); a *= again.x; b *= again.y; c *= .5;
  }
  return beam * sum * .36;
}`;

export const EDGE = `
uniform sampler3D billow; uniform float grain, thick, time;
const vec3 MEAN = vec3(.85);
/** Big domes, and how soft the cloud is just here (0 crisp, 1 torn). */
float coarse(vec3 p, out float soft, float bold){
  vec4 a = texture(billow, p * .83 / grain); soft = smoothstep(.56, .86, a.a);
  return dot(a.rgb - MEAN, mix(vec3(.1, .08, .046), vec3(.04, .03, .02), soft * .5)) * grain * BUMP * bold;
}
float fine(vec3 p, float soft){
  vec3 b = texture(billow, p.yzx * 3.17 / grain + .37).rgb - MEAN;
  return dot(b, vec3(.056, .042, .026)) * mix(1., -.6, soft) * grain;
}
float finer(vec3 p, float soft){
  vec3 b = texture(billow, p.zxy * 11.3 / grain + .11).rgb - MEAN;
  return dot(b, vec3(.02, .015, .01)) * mix(1., -1., soft) * grain;
}
/** How dense: a crisp skin, thin just under it, full further in. */
float dense(float d, float soft){ float w = mix(.005, .05, soft) * grain; return smoothstep(0., w, -d) * mix(.34, 1., smoothstep(0., .11 * grain, -d)); }
`;
