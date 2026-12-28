/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Quilted coats, snowy boots and a warm orange scarf for the observers.
// Botch's aerial sticks out of the fur hood. Fetch's ear can flap free.
import { paper, place, oval, line, brush, bloom, random, sin, cos, TAU } from './paintbox.js';
import { pillow, navy, aqua, mist, orange, teal, chalk } from './ice.js';

const screen = '#04132f',
  rust = '#9c412c';
function eyes(c, w, h, spacing, tint, lean) {
  for (const side of [-1, 1]) {
    const x = spacing * side + lean;
    oval(c, x, 0, w * 2.96, h * 1.58, bloom(c, x, 0, w * 3.1, '#91f6fff4', '#6bf4ff46', '#35d7ff00'));
    pillow(c, x - w, -h, w * 2, h * 2, tint, w, 0);
  }
}
function hood(c) {
  const r = random(71);
  oval(c, -6, 2, 130, 114, teal(c, -78, -78, 178, 150), 0, screen, 4);
  for (let j = 0; j < 36; j++) {
    const a = (j * TAU) / 36;
    const x = -10 + 106 * cos(a),
      y = 98 * sin(a);
    const rad = 16 + 11 * r();
    oval(
      c,
      x,
      y,
      rad,
      rad * 0.94,
      bloom(c, x - rad * 0.21, y - rad * 0.53, rad * 1.47, '#ffffff', mist, '#8fabc8', '#4a78a0'),
    );
  }
  line(c, 'M7 -70L27 -127L-12 -145', '#f2c588', 9);
  line(c, 'M9 -71L28 -125L-10 -144', navy, 3.7);
  oval(c, -11, -146, 18, 18, bloom(c, -15, -151, 22, mist, '#ff933d', '#ac3222'), 0, navy, 2.6);
  oval(c, -10, -148, 44, 44, bloom(c, -10, -148, 44, '#ffe99c6e', '#ff861d00'));
  oval(c, 9, 0, 112, 103, orange(c, -19, -91, 31, 173), 0, navy, 3.5);
  pillow(c, -76, -69, 186, 142, screen, 60, 6, rust);
  pillow(c, -72, -64, 177, 136, bloom(c, 26, 14, 116, '#173358', '#082140', '#060d29'), 52, 2.5, navy);
  line(c, 'M-57 -28Q-46 -61 -14 -57H51', '#90cee4ad', 4.2);
  line(c, 'M50 63Q85 65 95 33', '#d584465f', 3);
  c.save();
  c.translate(31, -1);
  eyes(c, 14, 29, 31, mist, 3);
  c.restore();
}
function boots(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 44, -34);
    pillow(c, -29, -22, 59, 48, teal(c, -25, -6, 48, 16), 14);
    pillow(c, -31, -2, 74, 38, orange(c, -20, -3, 14, 43), 16);
    pillow(c, -33, 22, 78, 16, navy, 7);
    for (let k = -2; k <= 2; k++) pillow(c, -1 + 13 * k, 23, 8, 11, '#285075', 3, 0);
    c.restore();
  }
}
function coat(c) {
  boots(c);
  for (let i = 0; i < 4; i++) {
    const w = 74 - i * 3;
    const x = -w,
      y = -70 - i * 23;
    pillow(c, x, y, 2 * w, 38, teal(c, x, y, w * 2, 24), 18, 2.4);
    line(c, 'M' + (x + 17) + ' ' + (y + 3) + 'H22', '#9bfaea95', 1.6);
  }
  pillow(c, 3, -144, 10, 109, '#f1a260', 4);
  for (let j = 0; j < 4; j++) oval(c, 8, -52 - j * 21, 5, 5, navy);
  pillow(c, 28, -103, 29, 32, orange(c, 33, -106, 21, 38), 6, 1.8);
  brush(c, 'M42 -99L46 -91L53 -87L46 -83L42 -75L38 -83L31 -87L38 -91Z', mist);
  pillow(c, -77, -154, 165, 32, orange(c, -49, -159, 34, 46), 15);
}
function sleeve(c) {
  for (let i = 0; i < 3; i++) pillow(c, -19 + i * 22, -23, 39, 46, teal(c, 0, -22, 0, 46), 15);
  pillow(c, 49, -26, 21, 52, chalk(c, 0, -26, 0, 52), 11);
  oval(c, 84, 0, 27, 22, orange(c, 0, -23, 0, 48), 0, rust, 2.37);
  oval(c, 76, -15, 14, 12, orange(c, 0, -26, 0, 23), -0.35, rust, 1.6);
}

function hound(c) {
  c.save();
  c.rotate(0.04);
  oval(c, 2, -3, 94, 89, chalk(c, -48, -80, 46, 178), 0, navy, 3);
  pillow(c, -89, -61, 156, 117, navy, 50, 4, '#718ba9');
  line(c, 'M-78 -24Q-65 -58 -42 -52H22', '#ebffff92', 3.3);
  c.save();
  c.translate(-22, -9);
  eyes(c, 10, 19, 23, mist, -3);
  c.restore();
  oval(c, -48, 41, 49, 32, chalk(c, -53, 20, 4, 49), 0, navy, 2.1);
  oval(c, -65, 27, 22, 14, navy);
  oval(c, -71, 21, 7, 3, '#b7e0fa', -0.16);
  line(c, 'M-63 40L-63 45Q-51 61 -37 44', navy, 3.8);
  c.restore();
}

function body(c) {
  for (const x of [-65, -23, 41, 84]) {
    pillow(c, x - 16, -51, 32, 55, teal(c, x - 16, -27, 33, 0), 16);
    pillow(c, x - 26, -19, 47, 26, orange(c, 0, -14, 0, 27), 12);
    line(c, 'M' + (x - 20) + ' -9h32', '#fbe9a9', 3);
  }
  oval(c, 11, -89, 105, 67, chalk(c, 0, -155, 0, 123), 0.024, navy, 3);
  for (let i = 0; i < 3; i++) {
    const x = i * 30;
    pillow(c, x, -147, 43, 113 - i * 3, teal(c, x, -146, 26, 94), 19, 2.3);
    line(c, 'M' + (x + 7) + ' -125l1 32', '#99d9e89e', 2.2);
  }
  c.save();
  c.translate(-47, -92);
  c.rotate(0.24);
  pillow(c, -38, -76, 47, 133, orange(c, -37, -114, 23, 167), 13, 2, rust);
  c.restore();
}
function bent(c) {
  line(c, 'M0 0L43 -12L27 -43L68 -76', navy, 11);
  line(c, 'M0 -2L41 -14L25 -45L67 -78', aqua, 4.2);
  oval(c, 68, -76, 14, 14, orange(c, 64, -89, 7, 27), 0, navy, 2.4);
}
function ear(c) {
  brush(c, 'M0 0Q20 -16 50 5Q90 57 52 116Q16 132 5 109Q2 45 -11 18Z', teal(c, 7, -2, 57, 119), navy, 2.83);
  line(c, 'M34 10Q55 21 56 61', '#80e9e394', 4);
}
export function kit(d) {
  const cut = (w, h, x, y, f) =>
    paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        f(c);
      },
      d,
    );
  return {
    hood: cut(295, 343, 149, 201, hood),
    coat: cut(202, 192, 99, 171, coat),
    arm: cut(151, 71, 28, 34, sleeve),
    tail: cut(103, 113, 7, 99, bent),
    body: cut(242, 190, 115, 170, body),
    head: cut(214, 210, 110, 111, hound),
    ear: cut(112, 163, 21, 25, ear),
  };
}
export function team(c, b, t, post) {
  const { dog, bot } = post;
  oval(c, -277, 21, 139, 19, '#27568087');
  c.save();
  c.translate(-277, 20 - 49 * bot);
  place(c, -67, -115, 2.3 + bot * 1.67 + 0.12 * sin(t * 2.37), 1, () =>
    c.drawImage(b.arm, -28, -34, 151, 71),
  );
  c.drawImage(b.coat, -99, -171, 202, 192);
  place(c, 0, -227 + 3 * sin(2.77 * t), 0.085 * sin(1.13 * t) - bot * 0.23, 1, () =>
    c.drawImage(b.hood, -149, -201, 295, 343),
  );
  place(c, 63, -114, 0.02 - bot * 0.77 + 0.23 * cos(t * 2.5), 1, () => c.drawImage(b.arm, -28, -34, 151, 71));
  c.restore();

  oval(c, 294, 23, 156, 29, '#26577b94');
  c.save();
  c.translate(268, 19 - dog * 77);
  c.rotate(dog * 0.22);
  place(c, 101, -91, 0.19 * sin(t * 5.2) + dog * 0.41 * sin(t * 17), 1, () =>
    c.drawImage(b.tail, -7, -99, 103, 113),
  );
  c.drawImage(b.body, -115, -170, 242, 190);
  place(c, -62, -161 + 5 * cos(t * 1.91), -0.064 * cos(2 * t) + dog * 0.31, 1, () => {
    c.drawImage(b.head, -110, -111, 214, 210);
    place(c, 47, -61, dog * 0.17 + 0.12 * sin(t * 3.54), 1, () => c.drawImage(b.ear, -21, -25, 112, 163));
    c.save();
    c.translate(-4, 84);
    c.rotate(0.16);
    pillow(c, -82, -9, 168, 33, orange(c, -81, -10, 103, 44), 15, 2.2);
    oval(c, -32, 18, 15, 15, '#ffce73', 0, rust, 2.7);
    c.restore();
  });
  c.restore();
}
