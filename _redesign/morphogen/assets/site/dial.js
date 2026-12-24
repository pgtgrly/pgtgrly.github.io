// One dial, 0 to 1: spots, then stripes, then a maze. C is the only number in the reaction that has to change; lines is how strongly the coat starts out banded.
const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t));
export const dial = v => ({ C: v < .33 ? mix(.45, .22, v / .33) : v < .66 ? mix(.22, .04, (v - .33) / .33) : mix(.04, 0, (v - .66) / .34), lines: Math.max(0, 1 - Math.abs(v - .5) / .2) * .6 });
export const called = v => v < .3 ? 'spots' : v < .7 ? 'stripes' : 'maze';
