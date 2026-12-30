/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light and the colours of each room.
export const SUN = [-0.52, 0.55, 0.66]; // where it stands
const day = '#fff0d2';
// `holes`: how much of the window, the leaves and the slats is between the sun and the wall, and how large their pattern is.
// `around` is what brass shows there
export const ROOMS = [
  {
    wall: '#6cc9ba',
    up: '#cfeeff',
    down: '#d9c9a4',
    air: 0.72,
    sun: day,
    strong: 1.25,
    holes: [0, 0.46, 0, 1 / 1100],
    around: { wall: '#b9d4c0', high: '#e6f1f0', low: '#bf935c', lamp: '#fffaf0', open: true },
  },
  {
    wall: '#f7a184',
    up: '#ffe3d2',
    down: '#f7a98c',
    air: 0.74,
    sun: day,
    strong: 1.2,
    holes: [0.55, 0, 0, 1 / 1300],
    around: { wall: '#f3b492', high: '#ffead8', low: '#c78f66', lamp: '#fff8e6' },
  },
  {
    wall: '#fbd160',
    up: '#fff2cf',
    down: '#f5c56a',
    air: 0.74,
    sun: day,
    strong: 1.15,
    holes: [0, 0, 0.5, 1 / 1100],
    around: { wall: '#eecb80', high: '#fff4dc', low: '#a0702c', lamp: '#fffbe9' },
  },
  {
    wall: '#b9e3ca',
    up: '#f1f7ea',
    down: '#d8c9a8',
    air: 0.76,
    sun: '#ffe2b0',
    strong: 1.2,
    holes: [0.5, 0.1, 0, 1 / 1500],
    around: { wall: '#c3d6b8', high: '#f4f9ee', low: '#957548', lamp: '#fff3d6' },
  },
  {
    wall: '#4a357c',
    up: '#7d63b8',
    down: '#c2566a',
    air: 0.6,
    sun: '#ff9a5c',
    strong: 1.3,
    holes: [0, 0, 0, 1 / 1500],
    around: { wall: '#b45a78', high: '#443078', low: '#241a44', lamp: '#ffb878', open: true },
  },
  // the cellar has one small window
  {
    wall: '#a8452f',
    up: '#c98a6a',
    down: '#7c2f2a',
    air: 0.62,
    sun: '#ffc98a',
    strong: 1.15,
    holes: [0.8, 0, 0, 1 / 1500],
    around: { wall: '#b05a3c', high: '#c47a58', low: '#3a1a16', lamp: '#ffe2ac' },
  },
];
