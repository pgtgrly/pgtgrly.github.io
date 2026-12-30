/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Magnet Mob's cast, drawn in code: blue soldiers, red skeletons, coins, the magnet and the gates.
// Everything is painted once into a sheet and only stamped afterwards.
//
//   const cast = troop(26, 2);                 figures 26 dots high, on a screen with 2 dots for each point
//   cast.put(c, 'blue', frame, x, y, angle, scale)   standing on x, y. Frames 0 to 5 run, STAND, CHEER, and BACK + frame from behind
const INK = '#070d24';
export const STAND = 6;
export const CHEER = 7;
export const BACK = 8;
const FRAMES = 14;
const TALL = 100; // a figure is drawn on a box this high, with room around it
const BOX = 150;

const COATS = {
  blue: {
    coat: '#4a7dff',
    dark: '#2a51c4',
    trim: '#ffc93c',
    skin: '#ffd7ad',
    steel: '#c9d8ff',
    steelDark: '#8ea6e6',
    plume: '#ffc93c',
  },
  red: {
    coat: '#f0504f',
    dark: '#a92b33',
    trim: '#3a1016',
    skin: '#fff3df',
    steel: '#8b2430',
    steelDark: '#5e141f',
    plume: '#1c0a10',
  },
};

const blob = (c, fill, path, line = 5) => {
  c.beginPath();
  path(c);
  c.lineWidth = line * 2;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = fill;
  c.fill();
};

// One figure with its feet on 0, 0.
export function figure(c, kind, frame) {
  const k = COATS[kind];
  const back = frame >= BACK;
  const f = back ? frame - BACK : frame;
  const runs = f < 6;
  const swing = runs ? Math.sin((f / 6) * 2 * Math.PI) : 0;
  const up = runs ? Math.abs(Math.cos((f / 6) * 2 * Math.PI)) * 5 : 0;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.fillStyle = 'rgba(4, 8, 26, .38)';
  c.beginPath();
  c.ellipse(0, 0, 27 - up * 0.6, 8, 0, 0, 7);
  c.fill();
  // legs
  for (const side of [-1, 1]) {
    const lift = runs ? Math.max(0, swing * side) * 13 : 0;
    blob(c, k.dark, (p) => p.roundRect(side * 10 - 7, -24 - up * 0.4, 14, 23 - lift + up * 0.4, 6));
  }
  c.save();
  c.translate(0, -up);
  // arms
  for (const side of [-1, 1]) {
    const lift = f === CHEER ? -34 : runs ? -swing * side * 8 : 0;
    blob(c, k.coat, (p) =>
      p.ellipse(side * 25, -40 + lift, 7.5, 10, side * (f === CHEER ? 0.3 : -0.25), 0, 7),
    );
  }
  // coat
  blob(c, k.coat, (p) => {
    p.moveTo(-17, -58);
    p.quadraticCurveTo(-25, -30, -23, -17);
    p.quadraticCurveTo(0, -9, 23, -17);
    p.quadraticCurveTo(25, -30, 17, -58);
    p.closePath();
  });
  c.fillStyle = k.dark;
  c.beginPath();
  c.moveTo(-23, -22);
  c.quadraticCurveTo(0, -14, 23, -22);
  c.lineTo(23, -17);
  c.quadraticCurveTo(0, -9, -23, -17);
  c.fill();
  c.fillStyle = k.trim;
  c.fillRect(-21.5, -31, 43, 5);
  if (kind === 'red') {
    c.fillStyle = k.skin;
    for (const y of [-49, -42]) c.fillRect(-10, y, 20, 3.4);
  } else if (!back) {
    c.beginPath();
    c.arc(0, -42, 5.5, 0, 7);
    c.fill();
  }
  // head
  blob(c, k.skin, (p) => p.ellipse(0, -73, 19, 18, 0, 0, 7));
  if (!back) {
    c.fillStyle = INK;
    const size = kind === 'red' ? 5.2 : 3;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(side * 7, -70, size, size * 1.25, 0, 0, 7);
      c.fill();
    }
    if (kind === 'red') c.fillRect(-6, -61, 12, 2.6);
    else {
      c.fillStyle = 'rgba(240, 100, 80, .55)';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.arc(side * 12.5, -64.5, 3, 0, 7);
        c.fill();
      }
    }
  }
  // helmet, with its plume
  blob(c, k.plume, (p) => {
    p.moveTo(-3, -92);
    p.quadraticCurveTo(-10 - swing * 4, -108, 8 - swing * 5, -106);
    p.quadraticCurveTo(4, -100, 4, -92);
    p.closePath();
  });
  blob(c, k.steel, (p) => {
    if (back) p.ellipse(0, -76, 20.5, 18, 0, 0, 7);
    else {
      p.moveTo(-20.5, -75);
      p.quadraticCurveTo(-20, -96, 0, -96);
      p.quadraticCurveTo(20, -96, 20.5, -75);
      p.quadraticCurveTo(0, -83, -20.5, -75);
      p.closePath();
    }
  });
  c.fillStyle = k.steelDark;
  c.beginPath();
  if (back) c.ellipse(4, -72, 15, 13, 0.3, 0, 7);
  else {
    c.moveTo(6, -95);
    c.quadraticCurveTo(20, -93, 20.5, -75);
    c.quadraticCurveTo(14, -78, 9, -79);
    c.quadraticCurveTo(12, -88, 6, -95);
  }
  c.fill();
  c.restore();
}

export function coin(c, r, turn) {
  const wide = Math.max(0.16, Math.abs(Math.cos(turn)));
  c.save();
  c.scale(wide, 1);
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fillStyle = '#d98f12';
  c.fill();
  c.lineWidth = r * 0.28;
  c.strokeStyle = INK;
  c.stroke();
  c.beginPath();
  c.arc(0, 0, r * 0.72, 0, 7);
  c.fillStyle = '#ffd35a';
  c.fill();
  c.fillStyle = '#fff1bd';
  c.fillRect(-r * 0.14, -r * 0.4, r * 0.28, r * 0.8);
  c.restore();
}

// The Lodestone: a horseshoe with its two ends down, one blue and one red.
export function magnet(c, size) {
  c.save();
  c.scale(size / 100, size / 100);
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  const bow = () => {
    c.beginPath();
    c.moveTo(-32, 44);
    c.lineTo(-32, -6);
    c.arc(0, -6, 32, Math.PI, 0);
    c.lineTo(32, 44);
  };
  const half = (side, colour) => {
    c.beginPath();
    c.moveTo(side * 32, 44);
    c.lineTo(side * 32, -6);
    c.arc(0, -6, 32, side < 0 ? Math.PI : 0, -Math.PI / 2, side > 0);
    c.lineWidth = 24;
    c.strokeStyle = colour;
    c.stroke();
  };
  bow();
  c.lineWidth = 36;
  c.strokeStyle = INK;
  c.stroke();
  half(-1, '#4a7dff');
  half(1, '#f0504f');
  c.fillStyle = '#f4f7ff';
  c.fillRect(-44, 28, 24, 16);
  c.fillRect(20, 28, 24, 16);
  c.beginPath();
  c.arc(0, -6, 38, Math.PI * 1.1, Math.PI * 1.45);
  c.lineWidth = 5;
  c.strokeStyle = 'rgba(255, 255, 255, .7)';
  c.stroke();
  c.restore();
}

// A field of light between two posts, with the number that it makes. `lit` from 0 to 1 while somebody runs through.
export function gate(c, x, y, wide, high, text, good, lit = 0, t = 0) {
  const main = good ? '74, 125, 255' : '240, 80, 79';
  const glow = c.createLinearGradient(0, y - high, 0, y);
  glow.addColorStop(0, `rgba(${main}, ${0.5 + lit * 0.35})`);
  glow.addColorStop(1, `rgba(${main}, ${0.16 + lit * 0.4})`);
  c.fillStyle = glow;
  c.fillRect(x - wide / 2, y - high, wide, high);
  c.fillStyle = `rgba(255, 255, 255, ${0.1 + lit * 0.25})`;
  const run = ((t * 0.35) % 1) * (wide + high);
  c.save();
  c.beginPath();
  c.rect(x - wide / 2, y - high, wide, high);
  c.clip();
  c.beginPath();
  c.moveTo(x - wide / 2 + run - high, y);
  c.lineTo(x - wide / 2 + run, y - high);
  c.lineTo(x - wide / 2 + run + high * 0.3, y - high);
  c.lineTo(x - wide / 2 + run - high * 0.7, y);
  c.fill();
  c.restore();
  c.fillStyle = good ? '#9db7ff' : '#ff9d9b';
  c.fillRect(x - wide / 2, y - high, wide, Math.max(2, high * 0.035));
  const size = Math.min(high * 0.62, wide * 0.42) * (1 + lit * 0.22);
  c.font = `400 ${size}px "Alfa Slab One", Rockwell, Georgia, serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.lineWidth = size * 0.16;
  c.strokeStyle = INK;
  c.strokeText(text, x, y - high * 0.5);
  c.fillStyle = '#fff6e2';
  c.fillText(text, x, y - high * 0.5);
}

export function post(c, x, y, high, wide = high * 0.09) {
  c.fillStyle = 'rgba(4, 8, 26, .4)';
  c.beginPath();
  c.ellipse(x, y, wide * 1.3, wide * 0.5, 0, 0, 7);
  c.fill();
  blob(c, '#ffc93c', (p) => p.roundRect(x - wide / 2, y - high * 1.12, wide, high * 1.12, wide * 0.4), 2.5);
  c.fillStyle = '#d98f12';
  c.fillRect(x + wide * 0.1, y - high * 1.06, wide * 0.3, high * 1.02);
}

// All poses of both sides on one sheet.
export function troop(
  size,
  ratio = 1,
  kinds = ['blue', 'red'],
  make = () => document.createElement('canvas'),
) {
  const cell = Math.ceil((size * ratio * BOX) / TALL);
  const sheet = make();
  sheet.width = cell * FRAMES;
  sheet.height = cell * kinds.length;
  const c = sheet.getContext('2d');
  kinds.forEach((kind, row) => {
    for (let f = 0; f < FRAMES; f++) {
      c.save();
      c.translate((f + 0.5) * cell, (row + 0.86) * cell);
      c.scale(cell / BOX, cell / BOX);
      figure(c, kind, f);
      c.restore();
    }
  });
  const wide = (size * BOX) / TALL;
  return {
    sheet,
    size,
    put(to, kind, frame, x, y, angle = 0, scale = 1) {
      const row = kinds.indexOf(kind);
      const w = wide * scale;
      if (!angle)
        return to.drawImage(sheet, frame * cell, row * cell, cell, cell, x - w / 2, y - w * 0.86, w, w);
      // Turning happens around the middle of the body and not around the feet.
      to.save();
      to.translate(x, y - size * scale * 0.5);
      to.rotate(angle);
      to.drawImage(sheet, frame * cell, row * cell, cell, cell, -w / 2, -w * 0.86 + size * scale * 0.5, w, w);
      to.restore();
    },
  };
}
