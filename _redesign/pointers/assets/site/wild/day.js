// The light of the day, stop by stop, and the last step from light to screen.
import { Program, WHOLE } from './gl.js';
const lin = (h, k = 1) => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 * k);
export const DAY = [
  { top: lin('#1a222c'), mid: lin('#3b4a58'), hor: lin('#93a3aa'), sun: [2.5, 2.2, 1.75], sand: lin('#66594c'), fog: lin('#566672'), sky: [.95, .8, 0, .16], orb: [0, 0, 0, 6], gnd: [.92, .035, .8, .0007], calm: [1, .3, .8, 1], dir: [-.55, .66, -.50] },
  { top: lin('#22689c'), mid: lin('#76b2d2'), hor: lin('#dcecef'), sun: [2.1, 1.95, 1.65], sand: lin('#ad9273'), fog: lin('#c6dde6'), sky: [.42, 0, 0, 0], orb: [0, 0, 0, 5], gnd: [.25, -.12, 1, .0008], calm: [.8, .3, .4, 0], dir: [.52, .74, -.42] },
  { top: lin('#3f7096'), mid: lin('#9fb4c4'), hor: lin('#f2cfae'), sun: [2.3, 1.42, .80], sand: lin('#a07a5c'), fog: lin('#dcbfa8'), sky: [.55, 0, 0, 0], orb: [0, 0, 0, 5], gnd: [.35, -.10, 1, .0045], calm: [.8, .6, .5, 0], dir: [.86, .36, -.36] },
  { top: lin('#0b1330'), mid: lin('#3a3a66'), hor: lin('#ec8a5e'), sun: [.34, .22, .20], sand: lin('#57484e'), fog: lin('#8a5a62'), sky: [.42, 0, .5, 0], orb: [0, 0, 0, 5.5], gnd: [.3, -.02, 1, .0050], calm: [.7, .2, .3, 0], dir: [-.7, .5, .3] },
  { top: lin('#b9c5cb'), mid: lin('#d3dbdd'), hor: lin('#e6eae8'), sun: [.32, .32, .31], sand: lin('#8d8c86'), fog: lin('#dfe5e4'), sky: [.15, 0, 0, 0], orb: [0, 0, 0, 4], gnd: [0, .75, .5, .0135], calm: [.34, 0, 0, 0], dir: [-.2, .9, -.3] },
  { top: lin('#27458a'), mid: lin('#8d9bd0'), hor: lin('#ffc2a4'), sun: [1.7, 1.25, 1.02], sand: lin('#74605e'), fog: lin('#e3b1a6'), sky: [.55, 0, 0, 0], orb: [.16, .030, 1, 4.2], gnd: [.2, .02, 1, .0010], calm: [1, .8, .8, 0], dir: [.3, .4, .8] },
];
export const grade = () => new Program(WHOLE, `in vec2 vU; out vec4 oC; uniform sampler2D uSee; uniform vec2 uRes; uniform float uT, uWarm; void main(){ vec3 c = texture(uSee, vU).rgb; vec2 p = vU - .5; c *= 1. - dot(p, p) * .42; c = max(c, 0.); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); float g = fract(sin(dot(gl_FragCoord.xy + fract(uT) * 60., vec2(12.9898, 78.233))) * 43758.5453) - .5; oC = vec4(c + g * .020, 1.); }`);
