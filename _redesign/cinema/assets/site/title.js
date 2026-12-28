/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lettering is cut out of two stencils. Little metal bridges through
// the bowls of the capitals let the warm screen show behind the type.
import { TAU, sin, max, min, brush, line, wash, bloom, oval, random } from './paintbox.js';
import { night, ivory, cut, dust, rod, shine, star } from './prop.js';

function words(c, name, dusk) {
  c.save();
  c.font = '700 151px "Stardos Stencil",serif';
  c.letterSpacing = '3px';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const terms = name.toUpperCase().trim().split(/\s+/);
  let at = terms.length === 1 ? 0 : 1;
  const longest = (i) => max(terms.slice(0, i).join(' ').length, terms.slice(i).join(' ').length);
  for (let i = 1; i < terms.length; i++) if (longest(i) < longest(at)) at = i;
  const lines = [terms.slice(0, at).join(' '), terms.slice(at).join(' ')].filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i],
      y = 50 + (i - 0.5 * (lines.length - 1)) * 149;
    const text = c.measureText(s);
    const cap = text.actualBoundingBoxAscent || 115;
    const width = text.width;
    const up = min(1.2, 121 / cap);
    c.save();
    c.translate(0, y);
    c.scale(min(up * 1.09, 715 / max(1, width)), up);
    // A dark outline, an offset ochre impression and the final print.
    c.strokeStyle = '#101321';
    c.lineWidth = 17;
    c.strokeText(s, 0, 8);
    c.strokeText(s, 0, -3);
    c.strokeStyle = dusk ? '#237691' : '#b55323';
    c.lineWidth = 3.8;
    c.strokeText(s, 0, 8);
    c.fillStyle = dusk ? '#2d707d' : '#965221';
    c.fillText(s, 0, 9);
    c.strokeStyle = night;
    c.lineWidth = 6;
    c.strokeText(s, 0, 0);
    c.fillStyle = dusk
      ? wash(c, 0, -cap, 0, 0, '#ebfcff', '#fff5e0', '#8cd7e2', '#539fda')
      : wash(c, 0, -cap, 0, 0, '#fffbd4', '#ffdc76', '#fff6c5', '#efa436');
    c.fillText(s, 0, 0);
    c.restore();
  }
  c.restore();
}

function horizon(c, dusk, r) {
  const body = dusk ? '#091923' : '#31152b';
  for (let z = 0; z < 2; z++) {
    const side = z ? -1 : 1;
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 17; i++) {
      const x = i * 28,
        b = 190 + 57 * r() - i * i * 0.47;
      const w = 32 + 12 * r();
      c.fillStyle = body;
      c.fillRect(x, b, w, 274 - b);
      if (i % 3) {
        c.fillRect(x + 6, b - 8, w - 14, 9);
        c.fillRect(x + 14, b - 15, w - 26, 14);
        c.fillRect(x + 17, b - 47, 2, 36);
      } else {
        c.fillRect(x + 2, b - 6, 1, 7);
        c.fillRect(x + w - 3, b - 6, 1, 7);
      }
      c.fillStyle = dusk ? '#b2ecf1' : '#ffdf7e';
      for (let h = 5; h < 268 - b; h += 13)
        for (let j = 4; j < w - 4; j += 7) if (r() > 0.61) c.fillRect(x + j, b + h, 3.6, 7);
      c.fillStyle = '#be67534d';
      c.fillRect(x, b, 3, 274 - b);
    }
    c.restore();
  }
}

function corner(c, hue) {
  const fan = 'M-449 -230V-255H-239L-263 -237H-382L-404 -215H-422V-153L-449 -124Z';
  brush(c, fan, hue);
  brush(c, 'M-429 -238H-350L-377 -229H-412L-426 -205Z', night);
  line(c, 'M-439 -137V-198L-395 -242H-319', night, 2.8);
  line(c, 'M-407 -151V-202L-380 -228H-307', hue, 3.4);
  line(c, 'M-392 -138V-182L-362 -214H-286', hue, 1.8);
  for (let i = 0; i < 6; i++) {
    const x = -397 + i * 10;
    rod(c, x, -221, x + 22, -242, hue, 2.5);
  }
  brush(c, 'M-439 -237L-425 -250L-413 -238L-426 -225Z', night);
  brush(c, 'M-434 -237L-425 -246L-417 -238L-426 -230Z', hue);
  star(c, -402, -196, 13, 4, hue, night, 1.5);
}

function crown(c, hue) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    line(c, 'M0 -184L65 -237H211L224 -248H322', hue, 2.4);
    line(c, 'M12 -178L60 -218H151L170 -231H247', hue, 1.8);
    for (let i = 0; i < 9; i++) {
      const x = 39 + i * 12;
      const y = -208 - 15 * sin(i * 0.31);
      brush(c, 'M' + x + ' ' + y + 'l44 -27h13l-29 13z', hue);
    }
    c.restore();
  }
  brush(c, 'M-33 -232Q0 -276 33 -232L0 -190Z', night, hue, 2.4);
  star(c, 0, -228, 27, 8, hue, night, 1.8);
  star(c, 0, -228, 11, 4, night, hue, 1.7);
  for (const side of [-1, 1]) star(c, side * 192, -216, 12, 4, hue, night, 1.6);
}

function card(c, name, dusk) {
  const r = random(dusk ? 74 : 7);
  const hue = dusk ? '#dce6ff' : '#ffd773';
  c.fillStyle = dusk
    ? wash(c, 0, -272, 0, 277, '#142046', '#073659', '#196c89', '#f6c99b')
    : wash(c, 0, -277, 0, 265, '#121128', '#152943', '#974026', '#ffac43');
  c.fillRect(-480, -277, 960, 554);
  const x = 0,
    y = 188;
  for (let i = 0; i < 19; i++) {
    c.save();
    c.translate(x, y);
    c.rotate(-1.69 + i * 0.189);
    brush(c, 'M0 0L-51 -751H40Z', dusk ? '#edf4ff0f' : '#ffbf6319');
    c.restore();
  }
  for (let j = 0; j < 93; j++) {
    const a = r() * 880 - 440,
      b = r() * 400 - 239;
    if (j % 11 === 0) shine(c, a, b, 6 + r() * 7);
    else oval(c, a, b, 1 + r(), 1 + r(), ivory);
  }
  oval(
    c,
    x,
    y,
    235,
    235,
    bloom(c, x, y, 235, dusk ? '#7ce6ffad' : '#ffe276a4', dusk ? '#c4e4ff33' : '#ffd16e34', '#ffffff00'),
  );
  const colour = dusk ? '#91d6e5' : '#ffb84e';
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, 104, 0, TAU);
  c.clip();
  c.fillStyle = colour;
  c.fillRect(-104, -104, 208, 119);
  for (let i = 0; i < 6; i++) c.fillRect(-104, 18 + i * 15, 208, 12 - i);
  c.restore();
  horizon(c, dusk, r);
  for (let i = 0; i < 2; i++) {
    const side = i ? -1 : 1;
    c.save();
    c.scale(side, 1);
    corner(c, hue);
    line(c, 'M-457 -262H0M-457 262H0M-457 -263V264', hue, 2.7);
    line(c, 'M-447 -103V140M-440 -82V118', hue, 2);
    star(c, -443, 8, 14, 4, hue, night, 2);
    c.scale(1, -1);
    corner(c, hue);
    c.restore();
  }
  crown(c, hue);
  words(c, name, dusk);
  dust(c, 183, -470, -268, 950, 540, 5700, '#fff7dc15');
  dust(c, 78, -470, -268, 950, 540, 4560, '#04031029');
}

export const title = (name, k, dusk) => cut(-480, -277, 960, 554, k, (c) => card(c, name, dusk));
