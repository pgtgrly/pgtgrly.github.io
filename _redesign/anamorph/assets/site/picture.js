/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall in numbers: how big it is, where you stand for each picture, where the sun is, and how the studio's picture is laid out. (What the things are to add up to is drawn in _src/pictures.js.)
// metres. The sun comes through the west wall (x0): one great window and a tall one on either side of it
export const HALL = {
  x0: -13,
  x1: 11,
  y: 15,
  z0: -15,
  z1: 15,
  eye: 1.65,
  top: 14.3,
  great: { z: 0, a: 6.9, sill: 0.5, spring: 11.6, rise: 2.6 },
  side: { z: 10.7, a: 2, sill: 0.5, spring: 8.6, rise: 2 },
};
// on a phone the things are cut down a little, so that the letters stay crisp
export const SMALLER = 0.7;
export const FRAME = { wide: [1600, 900], tall: [390, 844] };
const D = Math.PI / 180;
// where you stand: phi, how far round the cloud (0 is south of it, 90 east); R, how far from its middle; F, how long the lens is; cx, cy, where in the frame the middle and the horizon lie
const E = (phi, R, F, cx, cy) => ({ phi: phi * D, R, F, cx, cy });
export const put3 = (e, o = {}) => {
  o.x = Math.sin(e.phi) * e.R;
  o.z = Math.cos(e.phi) * e.R;
  o.y = HALL.eye;
  o.yaw = -e.phi;
  return o;
};
// the studio's stop, in the units of its picture. The boards for the letter tiles, before the bang and after, and the one for another app's own picture: x, y, w, h
export const TILES = {
  wide: [
    [700, 466, 692, 176],
    [690, 482, 862, 140],
    [827, 479, 346, 352],
  ],
  tall: [
    [16, 270, 358, 96],
    [12, 284, 366, 72],
    [16, 270, 358, 96],
  ],
};
export const PENGUIN = { wide: [1330, 262, 320], tall: [306, 164, 160] }; // the guest, as he was worked out: his middle, and how big he is
export const GUEST = {
  wide: { 2: [1490, 556, 0.5], 6: [1476, 738, 0.56] },
  tall: { 2: [354, 112, 0.42], 6: [354, 112, 0.42] },
}; // where he hangs, before the bang and after, and how much smaller
export const BOMB = {
  wide: { at: [900, 250, 384], fuse: [990, 151] },
  tall: { at: [116, 156, 196], fuse: [162, 105], to: [98, 160, 0.8] },
};
export const CREW = {
  wide: { robot: [1212, 452], dog: [1474, 452], unit: 145 },
  tall: { robot: [232, 262], dog: [334, 262], unit: 62 },
}; // where the studio's robot and dog have their feet, and how long one of their units is
export const EYES = {
  wide: [
    E(0, 11.6, 1150, 800, 650), // the name
    E(33, 11.4, 1080, 590, 640), // the magnifying glass
    E(146, 11.2, 1080, 1100, 660), // the studio
    E(206, 11.4, 1080, 540, 640), // the mouth
    E(230, 11.4, 1080, 640, 630), // the pencil
    E(270, 9.2, 1400, 560, 742), // the shadow
    E(146, 11.2, 1080, 1100, 660), // the studio, after the bang
  ],
  tall: [
    E(0, 11.6, 760, 195, 730),
    E(18, 11.4, 780, 195, 790),
    E(162, 11.2, 780, 195, 800),
    E(180, 11.4, 780, 195, 800),
    E(198, 11.4, 780, 195, 800),
    E(270, 9.2, 840, 141, 430),
    E(162, 11.2, 780, 195, 800),
  ],
};
export const SUN = [
  [33, 9],
  [26, 8.5],
  [14, 11],
  [6, 13],
  [0, 14],
  [-4, 14.6],
].map((a) => a.map((v) => v * D)); // which way it shines and how high it stands, stop by stop: an evening going by
export const sunAt = (i, o = [0, 0, 0]) => {
  const a = Math.floor(Math.min(i, 4.999)),
    t = Math.min(i, 5) - a,
    y = SUN[a][0] + (SUN[a + 1][0] - SUN[a][0]) * t,
    e = SUN[a][1] + (SUN[a + 1][1] - SUN[a][1]) * t;
  o[0] = -Math.cos(y) * Math.cos(e);
  o[1] = Math.sin(e);
  o[2] = Math.sin(y) * Math.cos(e);
  return o;
}; // towards the sun
