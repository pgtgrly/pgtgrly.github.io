/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the two of them do at each place, once they have got there. spots: where to stand. poses: how, at this moment.
const blink = (t, seed) => ((t * 0.31 + seed) % 1 < 0.035 ? 'blink' : 'open');
const beat = (t, every, long) => t % every < long;

export const spots = (w, stop, s) => {
  const { village, home, tower, stage, tree, jetty } = w;
  // in the village they do the rounds, or go where a window has gone dark
  if (stop === 0) {
    const low = village.houses.filter((h) => h.y === village.ground.at(-1));
    const high = village.houses.filter((h) => h.y !== village.ground.at(-1));
    const turn = Math.floor(s.t / 9);
    const at = (list, n) => (list.length ? list[(n * 2 + 1) % list.length].x + 38 : village.left + 30);
    const [botch, fetch] = [s.errand?.botch, s.errand?.fetch];
    return {
      botch: { x: botch?.x ?? at(low, turn), way: turn % 2 ? -1 : 1 },
      fetch: high.length
        ? { x: fetch?.x ?? at(high, turn + 2), on: 'up', way: turn % 2 ? 1 : -1 }
        : { x: village.left + 24, way: 1 },
    };
  }
  if (stop === 1) return { botch: { x: home.x + 36, way: -1 }, fetch: { x: home.x + 66, way: -1 } };
  if (stop === 2) return { botch: { x: tower.x + 30, way: 1 }, fetch: { x: tower.x + 58, way: 1 } };
  if (stop === 3)
    return {
      botch: { x: stage.x + 17, y: stage.y - 8, on: 'stage', way: 1 },
      fetch: { x: stage.x + 112, way: -1 },
    };
  if (stop === 4)
    return {
      botch: { x: tree.desk - 6, way: 1 },
      fetch: {
        x: tree.x + 34,
        way: s.post === null ? -1 : Math.sign((w.tree.posts[s.post]?.x ?? 0) - tree.x - 34) || 1,
      },
    };
  return {
    botch: { x: jetty.end - 34, y: jetty.y, on: 'jetty', way: 1 },
    fetch: { x: jetty.end - 16, y: jetty.y, on: 'jetty', way: 1 },
  };
};

// asleep, wherever they are
const night = (t) => ({
  botch: { eyes: 'sleep', nod: -1.5 - Math.sin(t * 1.4) * 0.8, left: [-4, 7], right: [5, 7] },
  fetch: { sit: true, eyes: 'sleep', nod: -3 - Math.sin(t * 1.4 + 1) * 0.8 },
});

const ACTS = [
  // the village
  (t, s) => ({
    botch: s.errand?.botch
      ? { right: [7, -13], eyes: 'happy', sway: 1 }
      : beat(t, 9, 2.4)
        ? { right: [9, -9 + Math.round(Math.sin(t * 9) * 2)], eyes: 'happy' }
        : { look: [0, beat(t + 3, 8, 3) ? -1 : 0], eyes: blink(t, 0.2) },
    fetch: s.errand?.fetch
      ? { bow: 0, nod: 4, wagging: true, wag: t * 2.4, eyes: 'happy' }
      : {
          sit: beat(t, 9, 6),
          wagging: beat(t, 5, 2.6),
          wag: t * 2,
          eyes: blink(t, 0.6),
          tilt: beat(t, 7, 1.6) ? 2 : 0,
        },
  }),
  // the studio: first, a little coffee
  (t) => {
    const sip = t % 7;
    const up = sip > 4.4 && sip < 5.8;
    return {
      botch: {
        mug: 'right',
        right: up ? [7, -4] : [9, 1],
        left: [-5, 6],
        nod: up ? -1 : 0,
        eyes: up ? 'happy' : blink(t, 0.4),
        sway: Math.sin(t * 0.8) * 0.6,
      },
      fetch: { sit: true, eyes: blink(t, 0.8), tilt: up ? 2 : 0, wagging: up, wag: t * 1.8, tongue: up },
    };
  },
  // the lighthouse: Fetch thinks of something, Botch points at the ones that turn up
  (t, s) => ({
    botch:
      s.found > 0
        ? { right: [10, -12], eyes: 'wide', bob: Math.abs(Math.sin(t * 7)) * 2 }
        : { right: [5, 5], look: [1, -1], eyes: blink(t, 0.3), nod: 1 },
    fetch: {
      sit: s.found <= 0,
      nod: 2,
      eyes: s.found > 0 ? 'happy' : 'open',
      wagging: s.found > 0,
      wag: t * 2.6,
      bob: s.found > 0 ? Math.abs(Math.sin(t * 9)) * 3 : 0,
    },
  }),
  // the talk: he explains with both hands, and Fetch is the projector
  (t) => ({
    botch: {
      left: [-7, 2 + Math.round(Math.sin(t * 2.3) * 5)],
      right: [9, -4 + Math.round(Math.sin(t * 1.7 + 1) * 6)],
      eyes: beat(t, 6, 1) ? 'happy' : blink(t, 0.5),
      sway: Math.sin(t * 0.9),
    },
    fetch: { sit: true, eyes: 'wide', nod: 1, wagging: beat(t, 8, 2), wag: t * 1.6 },
  }),
  // the writing: two hands on the keys, and now and then a think
  (t, s) => {
    const think = t % 8 > 6;
    return {
      botch: {
        left: [11, 2 + (think ? 0 : Math.round(Math.sin(t * 17)))],
        right: [6, think ? -2 : 3 + Math.round(Math.sin(t * 17 + 2))],
        eyes: think ? 'wide' : blink(t, 0.1),
        look: think ? [1, -1] : [1, 1],
        nod: think ? 1 : -1,
      },
      fetch: {
        sit: true,
        nod: s.post === null ? 0 : 4,
        eyes: s.post === null ? blink(t, 0.7) : 'happy',
        wagging: s.post !== null,
        wag: t * 2.2,
      },
    };
  },
  // the end of the boards, feet over the edge
  (t) => {
    const up = t % 9 > 6.6;
    return {
      botch: {
        sit: 1,
        sway: Math.sin(t * 1.5) * 0.9,
        mug: 'right',
        right: up ? [6, -4] : [9, 1],
        left: [-6, 5],
        eyes: up ? 'happy' : blink(t, 0.35),
        look: [0, beat(t, 11, 4) ? -1 : 0],
      },
      fetch: {
        sit: true,
        eyes: blink(t, 0.9),
        nod: beat(t, 11, 4) ? 2 : 0,
        wagging: beat(t, 6, 3),
        wag: t * 1.1,
        tilt: up ? -2 : 0,
      },
    };
  },
];

export const poses = (stop, t, s) => (s.awake < 0.5 ? night(t) : ACTS[stop](t, s));
