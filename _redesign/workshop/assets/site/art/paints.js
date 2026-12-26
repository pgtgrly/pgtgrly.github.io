/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paints. Every paint is eight steps from shadow to light, so a lamp never blends a colour: it moves a pixel along its own row.
const rows = {
  sky: '0d1223 10172b 141b30 181f38 1b2941 202d48 2c3a59 3d4c6e',
  cloud: '141b30 1b2941 24334c 30415c 445a74 607890 8fa4ac dcebd2',
  leaf: '10242e 143639 21504b 36705b 4c8b6b 69a37b 93bb86 b4cf97',
  grass: '143639 21504b 36705b 4c8b6b 69a37b 93bb86 b4cf97 d3dfaf',
  rock: '121a2e 1e2d42 2c4057 3b5068 4a6078 5b788a 839aa7 b3c0b4',
  wood: '241d29 422a34 60363d 7d4845 9b6050 b87d5b d49c6d edbb83',
  tile: '2b1a2a 633542 924b45 b96749 d98451 f39c60 ffbf7b ffdaa1',
  metal: '18253a 243c48 3d5a63 617b80 879d96 adbaaa ccd2b8 f1f3dc',
  cream: '2c2a3c 4a4250 796866 a8907c cdb596 e8d5b0 fff0c8 fffae0',
  teal: '122c40 1d5266 2b7e8b 46a7aa 78c7ba afe3cb d4f1da f1f8e1',
  dusk: '14172c 202540 323859 4c4a74 6e6a95 8f8ab0 b9acc2 e3d8e0',
  rose: '3a2038 633542 8f4a5e b5687a d88c98 f0b3b3 ffd9cf fff3ea',
  ink: '080b17 0d1223 141b30 1b2941 26364f 34485f 4d657a 7890a0',
  lamp: '633542 b96749 d98451 f39c60 ffbf7b ffd371 ffebaa fff6d2',
  glow: '1d5266 2b7e8b 46a7aa 78c7ba afe3cb d4f1da f1f8e1 ffffff',
  moon: '36486a 5f7d86 8fb5a6 b9d5c2 cfe3cb dcebd2 f1f8e1 fbfff0',
};

export const NAMES = Object.keys(rows);
// P.leaf is the number of the paint called leaf
export const P = Object.fromEntries(NAMES.map((name, i) => [name, i]));
export const STEPS = 8;
// these two shine by themselves, whatever the light
export const SHINES = [P.lamp, P.glow];

export const COLOURS = NAMES.map((name) =>
  rows[name].split(' ').map((c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16))),
);

// the same as a picture, one row a paint
export function chart() {
  const px = new Uint8Array(STEPS * NAMES.length * 4);
  COLOURS.forEach((row, y) => row.forEach((c, x) => px.set([...c, 255], (y * STEPS + x) * 4)));
  return px;
}
