/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The colours are shared by the five posters. The little strips for
// spokes and limbs are printed once at the scale they will be used at.
import { TAU, oval, brush, line, wash, bloom, paper } from './paintbox.js';
export const night = '#101435',
  navy = '#13204b',
  ink = '#162958',
  blue = '#224594',
  white = '#fffefa',
  chalk = '#fff4d6',
  straw = '#fee39b',
  butter = '#ffda1f',
  gold = '#f89318',
  flag = '#ed3528',
  wine = '#9a1327',
  rose = '#ff7754',
  scarlet = '#eb1e29',
  sky = '#75e8ee',
  tour = '#1eb7de',
  steel = '#446a97',
  dust = '#8dace5',
  forest = '#193d54',
  mint = '#d7f99d',
  grass = '#8bd33a',
  green = '#148368';
export const racing = 'Racing Sans One',
  small = 'Encode Sans Semi Condensed';
export const kits = [
  {
    coat: butter,
    shade: gold,
    seam: chalk,
    mark: flag,
    helmet: butter,
    visor: tour,
    bike: flag,
    dark: wine,
    rim: butter,
    skin: '#f19a61',
    tint: '#b5503e',
    light: '#ffce95',
    hair: '#432139',
    bib: 17,
  },
  {
    coat: '#47dce7',
    shade: '#277ab3',
    seam: chalk,
    mark: blue,
    helmet: sky,
    visor: flag,
    bike: tour,
    dark: blue,
    rim: chalk,
    skin: '#905047',
    tint: '#60283a',
    light: '#d97b58',
    hair: '#201934',
    bib: 34,
  },
  {
    coat: flag,
    shade: wine,
    seam: straw,
    mark: night,
    helmet: flag,
    visor: butter,
    bike: chalk,
    dark: '#738ac1',
    rim: flag,
    skin: '#ffbd91',
    tint: '#d36848',
    light: '#ffe7bc',
    hair: '#ae4623',
    bib: 61,
  },
  {
    coat: grass,
    shade: green,
    seam: chalk,
    mark: blue,
    helmet: grass,
    visor: sky,
    bike: green,
    dark: navy,
    rim: chalk,
    skin: '#b16645',
    tint: '#7e3832',
    light: '#ffb677',
    hair: '#3b2233',
    bib: 8,
  },
];
export function rect(c, x, y, w, h, colour) {
  c.fillStyle = colour;
  c.fillRect(x, y, w, h);
}
export function dot(c, x, y, r, colour) {
  oval(c, x, y, r, r, colour);
}
export function ring(c, x, y, r, w, colour) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.lineWidth = w;
  c.strokeStyle = colour;
  c.stroke();
}
export function dash(c, shape, colour, w, lengths) {
  c.setLineDash(lengths);
  line(c, shape, colour, w);
  c.setLineDash([]);
}
export function label(c, s, x, y, size, fill = navy, width = Infinity) {
  c.font = `400 ${size}px "${racing}", sans-serif`;
  c.fillStyle = fill;
  c.textAlign = 'center';
  if (Number.isFinite(width)) c.fillText(s, x, y, width);
  else c.fillText(s, x, y);
}
export function shine(c, x, y, r, opacity = '#fffada84') {
  rect(c, x - r, y - r, r * 2, r * 2, bloom(c, x, y, r, opacity, opacity.slice(0, 7) + '00'));
}
export function foil(c, x, y, w, h) {
  return wash(c, x, y, x + w, y + h, navy, steel, white, dust, steel, navy, sky);
}
export function medal(c, x, y, w, h) {
  return wash(
    c,
    x,
    y,
    x + w,
    y + h,
    '#a64319',
    '#ffae20',
    '#ffe565',
    '#fff4aa',
    '#fc9b1d',
    '#d46d21',
    '#ffcb43',
  );
}
export function graphic(c, shape, kit, d = 5) {
  brush(c, shape, kit, night, d);
}
export function chevron(c, x, y, d, dy, colour) {
  c.beginPath();
  c.moveTo(x - d * 0.22, y);
  c.lineTo(x, y - dy);
  c.lineTo(x + d * 0.78, y - dy);
  c.lineTo(x + d, y);
  c.lineTo(x + d * 0.78, y + dy);
  c.lineTo(x, y + dy);
  c.closePath();
  c.fillStyle = colour;
  c.fill();
}
export function banner(c, x, y, w, h, n = 11, light = white, dark = night) {
  const a = w / n;
  rect(c, x, y, w, h, light);
  for (let j = 0; j < n; j++) rect(c, x + j * a, y + (j % 2) * h * 0.5, a, h * 0.5, dark);
}
// Moving pieces in one illustration are cut from one sheet. Ten-unit
// gutters keep neighbouring colours away from the edges of the cut-outs,
// even at a fifth of a pixel per unit on the riders in the distance.
export function cutouts(stock, width, height, d) {
  const sheet = stock.spare(Math.ceil(width * d), Math.ceil(height * d), 1);
  const ink = sheet.getContext('2d');
  return (left, top, w, h, pinX, pinY, paint) => {
    const x = Math.ceil(left * d);
    const y = Math.ceil(top * d);
    const sw = Math.ceil(w * d);
    const sh = Math.ceil(h * d);
    ink.save();
    ink.beginPath();
    ink.rect(x, y, sw, sh);
    ink.clip();
    ink.translate(x, y);
    ink.scale(d, d);
    ink.translate(pinX, pinY);
    paint(ink);
    ink.restore();
    return (c, cx, cy, angle) => {
      c.save();
      c.translate(cx, cy);
      if (angle) c.rotate(angle);
      c.drawImage(sheet, x, y, sw, sh, -pinX, -pinY, w, h);
      c.restore();
    };
  };
}
// One release discards every engraving belonging to a stage, including
// any live screen for the selected team's emblem.
export function press(build, d, low) {
  const sheets = [];
  function pad(w, h, draw, x = w / 2, y = h / 2, k = d) {
    const plate = paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        draw(c);
      },
      k,
    );
    sheets.push(plate);
    return (c, x0 = 0, y0 = 0, angle = 0, scale = 1) => {
      c.save();
      c.translate(x0, y0);
      if (angle) c.rotate(angle);
      if (scale !== 1) c.scale(scale, scale);
      c.drawImage(plate, -x, -y, w, h);
      c.restore();
    };
  }
  pad.spare = (w, h, k = d) => {
    const a = paper(w, h, () => {}, k);
    sheets.push(a);
    return a;
  };
  const play = build(pad, d, low);
  return {
    d,
    play,
    release() {
      for (const s of sheets) s.width = s.height = 0;
      sheets.length = 0;
    },
  };
}
