/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and his dog, painted by the same hand as everybody else down here. It takes a moment to notice.
import { box, limb, oval } from './figures.js';

const mirror = (parts, about) => parts.map((p) => ({ ...p, turn: about }));
/* turning a head round: the painter draws it the other way about, he does not draw a neck twisting */
const turned = (parts, about) =>
  mirror(parts, about).map(({ turn, ...p }) => ({ ...p, d: flipPath(p.d, turn) }));
function flipPath(d, about) {
  return d.replace(/([MLCahv])([^MLCahvZ]*)/g, (_, c, rest) => {
    const v = rest
      .trim()
      .split(/[ ,]+|(?<=\d)(?=-)/)
      .filter(Boolean)
      .map(Number);
    if (c === 'a') return `a${v[0]},${v[1]} 0 ${v[3]} ${1 - v[4]} ${-v[5]},${v[6]}`;
    if (c === 'h') return `h${-v[0]}`;
    if (c === 'v') return `v${v[0]}`;
    return c + v.map((a, i) => (i % 2 ? a : 2 * about - a)).join(' ');
  });
}

/* The robot, 100 units to the top of his antenna, facing right. offer: how high he holds the mug. eyes: 'open', 'happy'. back: he looks over his shoulder. */
export function robot({ offer = 0, eyes = 'open', back = false, step = 1, cup = true } = {}) {
  const lit = {
    open: [box(0.5, 26, 5.4, 13, 1.4), box(11.5, 26, 5.4, 13, 1.4)],
    happy: ['M-0.6,35L3.2,28.5L7,35', 'M10.4,35L14.2,28.5L18,35'],
  }[eyes];
  const head = [
    { d: 'M-7,16L-9.500,8.500L-4.500,3.500', line: 2.2, tone: 'blue' },
    { d: 'M-6.500,-0.500L0.500,-1.500L1.500,5.500L-5.500,6.500Z', tone: 'orange' },
    {
      d: 'M-23,30C-23,18 -15,13.500 -6,13.500L10,13.500C19,13.500 23.500,19 23.500,28L23.500,38C23.500,47 18,52 9,52L-8,52C-17,52 -23,46 -23,37Z',
      tone: 'orange',
    },
    { d: 'M-17,21C-13,17 -8,16.500 -3,16.500L10,16.500', fine: 1.7, tone: 'yellow' },
    { d: box(-7.5, 19.5, 28, 26.5, 5.5), tone: 'black' },
    ...lit.map((d) => (eyes === 'open' ? { d, tone: 'white' } : { d, line: 2, tone: 'white' })),
    { d: 'M0.800,38.400C-1.500,39.200 -3.500,40.400 -5.800,40.600', fine: 1.1, tone: 'white' }, // a line of paint from the corner of the eye, like everybody's
    { d: oval(-16, 34, 6.2, 7), tone: 'yellow' },
    { d: oval(-16, 34, 2.8, 3.2), tone: 'red' },
  ];
  const y = 60 - offer;
  return [
    {
      d: limb([
        [11, 58, 6],
        [20, y + 7, 5],
        [29, y + 1, 4],
      ]),
      tone: 'orange',
    },
    {
      d: limb([
        [5, 77, 9],
        [7 + 3 * step, 86, 8],
        [6 + 5 * step, 95, 7],
      ]),
      tone: 'orange',
    },
    {
      d: `M${1 + 5 * step},93L${10 + 5 * step},92.500C${18 + 5 * step},93 ${20 + 5 * step},97 ${19 + 5 * step},100L${1 + 5 * step},100Z`,
      tone: 'orange',
    },
    {
      d: limb([
        [-5, 77, 9],
        [-5 - 3 * step, 86, 8],
        [-6 - 5 * step, 95, 7],
      ]),
      tone: 'orange',
    },
    {
      d: `M${-11 - 5 * step},93L${-2 - 5 * step},92.500C${6 - 5 * step},93 ${8 - 5 * step},97 ${7 - 5 * step},100L${-11 - 5 * step},100Z`,
      tone: 'orange',
    },
    {
      d: 'M-13.500,58C-14,54.500 -9,54 -5,53.500L5,53.500C9,54 14,54.500 13.500,58C12.500,62 11.500,66 11,72L12,80L-12,80L-11,72C-11.500,66 -12.500,62 -13.500,58Z',
      tone: 'orange',
    },
    { d: oval(0, 66.5, 7.2, 7.4), tone: 'white' },
    { d: 'M0,62.500L0,70.500', fine: 1.8, tone: 'teal' },
    {
      d: 'M-11.5,73.500L11.5,73C13,77 15,82 17,87L-13.500,86.500C-13,82 -12.500,77 -11.500,73.500Z',
      tone: 'white',
    },
    { d: 'M8,74L6,87M4,74L0,87M-1,74L-5,87M-6,74L-10,86.500', fine: 0.5, tone: 'red' },
    { d: 'M-11.500,74.500L11.700,74', fine: 2, tone: 'blue' },
    { d: 'M-10,53.500C-9,62 9,62 10,53.500Z', tone: 'blue' },
    { d: 'M-7.500,53.500C-6,59.500 6,59.500 7.500,53.500', fine: 1.2, tone: 'yellow' },
    { d: 'M-9.400,55C-8,61.500 8,61.500 9.400,55', fine: 0.9, tone: 'red' },
    ...(back ? turned(head, 0) : head),
    ...(cup
      ? [
          { d: `M39.500,${y - 11}C46,${y - 12} 46,${y - 3} 39.500,${y - 4}`, line: 2, tone: 'white' },
          { d: `M27.500,${y - 14}L40.500,${y - 14}L39.800,${y - 1}L28.200,${y - 1}Z`, tone: 'white' },
          { d: `M27.500,${y - 12.6}L40.400,${y - 12.6}`, fine: 2.4, tone: 'red' },
          ...[31, 34.5, 38].map((x) => ({
            d: `M${x},${y - 17}C${x - 3},${y - 20} ${x + 3},${y - 23} ${x},${y - 26}C${x - 3},${y - 29} ${x + 2},${y - 31} ${x + 0.5},${y - 33}`,
            line: 1,
            tone: 'blue',
          })),
        ]
      : []),
    {
      d: limb([
        [-12, 58.5, 6.4],
        [-9, 71, 5.6],
        [8, y + 9, 5],
        [30, y + 1.5, 4],
      ]),
      tone: 'orange',
    },
    { d: oval(31.5, y, 3.2, 2.6), tone: 'orange' },
    { d: `M${-13},63L-7.500,65`, fine: 1.8, tone: 'yellow' },
  ];
}

/* The dog, 100 units to the top of his antenna. pose: 'trot' (phase 0 to 1), 'stand', 'sit'. back: he looks behind him. */
export function dog({ pose = 'stand', phase = 0, back = false, eyes = 'open', holds = null } = {}) {
  const swing = (k) => (pose === 'trot' ? Math.sin((phase + k) * Math.PI * 2) : 0);
  const leg = (x, y, k, far) => {
    const s = swing(k);
    const lift = pose === 'trot' ? Math.max(0, Math.cos((phase + k) * Math.PI * 2)) * 6 : 0;
    const [fx, fy] = [x + s * 13, 97 - lift];
    const rear = x < 0;
    return [
      {
        d: limb([
          [x, y, rear ? 15 : 11],
          [x + s * 4 + (rear ? -4 : 2), 82 - lift * 0.4, 6],
          [fx, fy, 4.6],
        ]),
        tone: far ? 'teal' : 'white',
      },
      {
        d: `M${fx - 3},${fy - 3}L${fx + 3},${fy - 3}C${fx + 9},${fy - 2} ${fx + 10},${fy + 3} ${fx + 8},${fy + 3}L${fx - 3},${fy + 3}Z`,
        tone: far ? 'teal' : 'white',
      },
    ];
  };
  const head = [
    { d: 'M43,13L43,6', line: 2, tone: 'blue' },
    { d: 'M39,-1.500L46.500,-1.500L46.500,6L39,6Z', tone: 'orange' },
    {
      d: 'M27,22C27,15 32,12 38,12L53,12C58,12 60,16 60,20L73,27.500C78,30.500 76,37.500 70,37.500L38,38C30,38 27,33 27,28Z',
      tone: 'white',
    },
    { d: box(39, 15.5, 20, 14.5, 3.5), tone: 'black' },
    ...(eyes === 'open'
      ? [box(43.4, 18.4, 3.4, 8.6, 0.9), box(51.6, 18.4, 3.4, 8.6, 0.9)].map((d) => ({ d, tone: 'white' }))
      : ['M42.400,25L45,20L47.600,25', 'M50.600,25L53.200,20L55.800,25'].map((d) => ({
          d,
          line: 1.5,
          tone: 'white',
        }))),
    { d: oval(74, 30, 2.8, 2.4), tone: 'black' },
    { d: 'M58,34L70,34', fine: 0.8 },
    { d: 'M35,13C28,13 22,20 21,30C20,38 23,42 27,41C32,39 32,30 36,24C39,19 39,14 35,13Z', tone: 'teal' },
    ...(holds === 'ball' ? [{ d: oval(79, 35, 4.6), tone: 'red' }] : []),
  ];
  if (pose === 'sit')
    return [
      { d: 'M-30,92C-44,90 -50,80 -46,66', line: 3, tone: 'teal' },
      { d: oval(-46, 63, 4), tone: 'white' },
      {
        d: limb([
          [20, 62, 11],
          [23, 80, 7],
          [22, 97, 4.6],
        ]),
        tone: 'teal',
      },
      {
        d: 'M12,46C24,44 32,52 31,64C30,76 18,90 4,98L-28,98C-36,92 -34,78 -24,70C-12,62 0,52 12,46Z',
        tone: 'white',
      },
      { d: 'M28,70C22,82 12,92 2,98L-14,98C0,92 14,80 20,68Z', tone: 'teal' },
      {
        d: limb([
          [27, 64, 11],
          [31, 82, 6.4],
          [30, 97, 4.8],
        ]),
        tone: 'white',
      },
      { d: 'M26,94L34,94C40,95 41,100 39,100L26,100Z', tone: 'white' },
      { d: 'M-26,94L-6,94C0,95 1,100 -1,100L-28,100Z', tone: 'white' },
      { d: 'M-15,76L-15,90M-22,83L-8,83', line: 3, tone: 'ochre' },
      {
        d: limb([
          [18, 56, 15],
          [33, 36, 13],
        ]),
        tone: 'teal',
      },
      {
        d: limb([
          [14, 47, 5],
          [33, 58, 5],
        ]),
        tone: 'orange',
      },
      ...(back ? turned(head, 36) : head),
    ];
  return [
    { d: 'M-40,54L-55,46L-51,27', line: 3, tone: 'teal' },
    { d: oval(-51, 24, 4.2), tone: 'white' },
    ...leg(27, 64, 0.5, true),
    ...leg(-25, 62, 0.0, true),
    {
      d: 'M-43,58C-42,49 -32,47 -20,47L14,47C26,44 36,50 35,60C34,70 26,74 14,73C0,72 -8,66 -18,68C-26,74 -40,74 -43,58Z',
      tone: 'white',
    },
    { d: 'M34,60C33,70 26,74 14,73C0,72 -8,66 -18,68L-14,62C-2,60 12,66 22,62Z', tone: 'teal' },
    ...leg(20, 64, 0.0, false),
    ...leg(-33, 62, 0.5, false),
    { d: 'M-32,52L-32,66M-39,59L-25,59', line: 3, tone: 'ochre' },
    {
      d: limb([
        [24, 58, 16],
        [36, 36, 13],
      ]),
      tone: 'teal',
    },
    {
      d: limb([
        [18, 47, 5],
        [37, 56, 5],
      ]),
      tone: 'orange',
    },
    ...(back ? turned(head, 36) : head),
  ];
}
