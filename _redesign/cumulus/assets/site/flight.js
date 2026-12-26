/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The flight: where we are at every stop, which hour it is there, and everything in between.
export const APART = 46; // units from one stop to the next
const FIRST = 9; // where the first one is
export const FLOOR = -3.35; // the height of the deck
const BROAD = 1.6; // width for height
const REST = 0.16; // of the way: so far round a stop we hardly move

/**
 * Where we look from: how high, how much of the world fits across half the picture at distance 1, and how high up in it the horizon is.
 * wide: a window that is wider than high; slim: a phone held upright.
 */
const PLACES = {
  name: { wide: { y: -0.75, half: 0.4, line: 0.315 }, slim: { y: -0.75, half: 0.3386, line: 0.5 } },
  job: { wide: { y: 0.3, half: 0.6, line: 0.24 }, slim: { y: 0.3, half: 0.36, line: 0.34 } },
  talks: { wide: { y: -0.2, half: 0.5, line: 0.3 }, slim: { y: -0.2, half: 0.34, line: 0.42 } },
  writing: { wide: { y: 0.5, half: 0.46, line: 0.2 }, slim: { y: 0.5, half: 0.34, line: 0.2 } },
  studio: { wide: { y: -0.6, half: 0.42, line: 0.42 }, slim: { y: -0.6, half: 0.34, line: 0.5 } },
  apps: { wide: { y: -0.6, half: 0.42, line: 0.34 }, slim: { y: -0.6, half: 0.34, line: 0.42 } },
  end: { wide: { y: 2.6, half: 0.6, line: 0.68 }, slim: { y: 2.6, half: 0.36, line: 0.57 } },
};

/**
 * The hours. sky: how it is painted (sky.js), none for the first, which is worked out from the air itself.
 * beams: light from the sun, from the moon, and from straight ahead. above and below: what the sky and the deck send. All of it for the same film.
 */
export const HOURS = {
  name: { sky: null, stars: 0, haze: 0.012 },
  job: {
    sky: {
      up: [0.016, 0.028, 0.064],
      mid: [0.055, 0.05, 0.085],
      low: [0.17, 0.085, 0.085],
      glow: [0.42, 0.13, 0.035],
    },
    beams: [
      [1.05, 0.3, 0.15],
      [0, 0, 0],
      [0, 0, 0],
    ],
    above: [0.05, 0.06, 0.115],
    below: [0.1, 0.034, 0.032],
    stars: 0,
    haze: 0.011,
  },
  talks: {
    sky: {
      up: [0.007, 0.013, 0.036],
      mid: [0.022, 0.026, 0.058],
      low: [0.075, 0.042, 0.058],
      glow: [0.23, 0.066, 0.026],
    },
    beams: [
      [0.26, 0.075, 0.06],
      [0, 0, 0],
      [0, 0, 0],
    ],
    above: [0.022, 0.029, 0.062],
    below: [0.022, 0.011, 0.016],
    stars: 0.06,
    haze: 0.01,
  },
  writing: {
    sky: {
      up: [0.0035, 0.007, 0.022],
      mid: [0.011, 0.016, 0.037],
      low: [0.05, 0.025, 0.036],
      glow: [0.17, 0.045, 0.022],
    },
    beams: [
      [0.11, 0.032, 0.036],
      [0.004, 0.005, 0.008],
      [0, 0, 0],
    ],
    above: [0.013, 0.019, 0.043],
    below: [0.012, 0.007, 0.011],
    stars: 0.14,
    haze: 0.01,
  },
  studio: {
    sky: {
      up: [0.0022, 0.0046, 0.0145],
      mid: [0.0062, 0.0098, 0.024],
      low: [0.017, 0.016, 0.028],
      glow: [0.036, 0.013, 0.012],
    },
    beams: [
      [0.022, 0.009, 0.012],
      [0.03, 0.038, 0.056],
      [0, 0, 0],
    ],
    above: [0.0085, 0.0125, 0.028],
    below: [0.005, 0.005, 0.009],
    stars: 0.3,
    haze: 0.009,
  },
  apps: {
    sky: {
      up: [0.002, 0.0043, 0.0135],
      mid: [0.0056, 0.0092, 0.0225],
      low: [0.014, 0.0165, 0.03],
      glow: [0.016, 0.0095, 0.012],
    },
    beams: [
      [0.01, 0.006, 0.009],
      [0.042, 0.053, 0.077],
      [0, 0, 0],
    ],
    above: [0.0075, 0.0115, 0.026],
    below: [0.0045, 0.005, 0.009],
    stars: 0.36,
    haze: 0.009,
  },
  end: {
    sky: {
      up: [0.0016, 0.0034, 0.0112],
      mid: [0.0044, 0.0078, 0.0198],
      low: [0.0125, 0.0185, 0.034],
      glow: [0.0125, 0.0185, 0.034],
    },
    beams: [
      [0, 0, 0],
      [0.19, 0.225, 0.285],
      [0, 0, 0],
    ],
    above: [0.0028, 0.0052, 0.0135],
    below: [0.0025, 0.0033, 0.0062],
    stars: 0.5,
    haze: 0.008,
  },
};

export const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);
export const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class Flight {
  /** stops: their names in the order of the page. hours: HOURS with the first one filled in. */
  constructor(stops, hours) {
    this.stops = stops;
    this.hours = hours;
  }

  /** Where stop i is. */
  z(i) {
    return FIRST - APART * i;
  }

  at(name) {
    return this.stops.indexOf(name);
  }

  /** The two stops we are between, and how far on. */
  between(u) {
    const last = this.stops.length - 1;
    const i = Math.min(last, Math.max(0, Math.floor(u)));
    return [this.stops[i], this.stops[Math.min(last, i + 1)], u - i];
  }

  /** shape: how wide the window is for its height. sway: [x, y] of the pointer, -1 to 1. */
  camera(u, shape, sway = [0, 0]) {
    const slim = shape < 0.8 ? 'slim' : 'wide';
    const [a, b, k] = this.between(u);
    const s = smooth(REST, 1 - REST, k);
    const [p, q] = [PLACES[a][slim], PLACES[b][slim]];
    // in a broad window we see more to both sides, and never less of the height
    const tall = mix(p.half, q.half, s) / Math.min(shape, BROAD);
    // over the top of whatever stands at the first stop
    const rise = this.stops[0] === a ? 1.1 * Math.sin(Math.PI * smooth(0.1, 0.95, k)) : 0;
    return {
      eye: [
        sway[0] * 0.28,
        mix(p.y, q.y, s) + rise + sway[1] * 0.12,
        this.z(Math.floor(u) + 0.22 * k + 0.78 * s),
      ],
      lens: [tall * shape, tall, (1 - 2 * mix(p.line, q.line, s)) * tall, 0],
    };
  }

  /** The light at a moment. */
  hour(u) {
    const [a, b, k] = this.between(u);
    const s = smooth(0.08, 0.92, k);
    const [p, q] = [this.hours[a], this.hours[b]];
    const out = { skyA: p.table, skyB: q.table, between: s };
    for (const n of ['beams', 'above', 'below', 'mist', 'stars', 'haze']) out[n] = mix(p[n], q[n], s);
    return out;
  }
}
