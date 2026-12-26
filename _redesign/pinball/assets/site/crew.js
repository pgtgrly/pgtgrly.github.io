/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch as they are printed on this table: flat inks and a heavy black line.
const { PI } = Math;

// x, z: the middle of the head. size: 1 is a head two and a half inches wide. bust: only head and shoulders
function pen({ ink, x, z, size }) {
  const on = (name, draw) =>
    ink(name, (c) => {
      c.translate(x, z);
      c.scale(size, size);
      draw(c);
    });
  const shape = (name, build, line = 0.09) => {
    if (name)
      on(name, (c) => {
        c.beginPath();
        build(c);
        c.fill();
      });
    if (line)
      on('black', (c) => {
        c.lineWidth = line;
        c.beginPath();
        build(c);
        c.stroke();
      });
  };
  return { on, shape };
}

export function botch(o) {
  const { on, shape } = pen(o);
  if (!o.bust) {
    // body, tummy, arms and feet
    shape('orange', (c) => c.roundRect(-0.78, 0.95, 1.56, 1.5, 0.55));
    shape('cream', (c) => c.ellipse(0, 1.72, 0.44, 0.48, 0, 0, PI * 2), 0.06);
    for (const s of [-1, 1]) {
      shape('orange', (c) => c.roundRect(s * 0.42 - 0.27, 2.36, 0.54, 0.62, 0.14));
      shape('navy', (c) => c.roundRect(s * 0.5 - 0.4, 2.86, 0.8, 0.32, 0.15));
    }
    on('black', (c) => {
      c.lineWidth = 0.4;
      c.beginPath();
      c.moveTo(-0.75, 1.4);
      c.quadraticCurveTo(-1.5, 1.5, -1.55, 0.7);
      c.moveTo(0.75, 1.4);
      c.quadraticCurveTo(1.25, 1.75, 1.55, 1.55);
      c.stroke();
    });
    on('mustard', (c) => {
      c.lineWidth = 0.23;
      c.beginPath();
      c.moveTo(-0.75, 1.4);
      c.quadraticCurveTo(-1.5, 1.5, -1.55, 0.7);
      c.moveTo(0.75, 1.4);
      c.quadraticCurveTo(1.25, 1.75, 1.55, 1.55);
      c.stroke();
    });
    shape('orange', (c) => c.arc(-1.55, 0.6, 0.26, 0, PI * 2), 0.08);
    shape('orange', (c) => c.arc(1.6, 1.5, 0.26, 0, PI * 2), 0.08);
  }
  // antenna
  on('black', (c) => {
    c.lineWidth = 0.1;
    c.beginPath();
    c.moveTo(0.1, -0.95);
    c.lineTo(0.16, -1.42);
    c.lineTo(0.42, -1.6);
    c.stroke();
  });
  shape('red', (c) => c.roundRect(0.36, -1.86, 0.34, 0.34, 0.05), 0.07);
  // ears, head, screen, eyes
  for (const s of [-1, 1]) shape('mustard', (c) => c.roundRect(s * 1.3 - 0.2, -0.34, 0.4, 0.74, 0.17));
  shape('orange', (c) => c.roundRect(-1.25, -1, 2.5, 2.05, 0.82));
  shape('cream', (c) => c.roundRect(-0.98, -0.7, 1.96, 1.42, 0.58), 0.05);
  on('navy', (c) => {
    c.beginPath();
    c.roundRect(-0.9, -0.62, 1.8, 1.26, 0.52);
    c.fill();
  });
  on('black', (c) => {
    c.beginPath();
    c.roundRect(-0.9, -0.62, 1.8, 1.26, 0.52);
    c.fill();
  });
  on('light', (c) => {
    c.beginPath();
    for (const x of [-0.36, 0.36]) c.roundRect(x - 0.13, -0.33, 0.26, 0.62, 0.12);
    c.fill();
  });
}

export function fetch(o) {
  const { on, shape } = pen(o);
  if (!o.bust) {
    // tail, body, legs, the pad on the hip
    on('black', (c) => {
      c.lineWidth = 0.1;
      c.beginPath();
      c.moveTo(1.55, 1.75);
      c.lineTo(1.95, 1.2);
      c.lineTo(1.75, 0.85);
      c.stroke();
    });
    shape('cream', (c) => c.arc(1.73, 0.75, 0.15, 0, PI * 2), 0.07);
    shape('cream', (c) => c.roundRect(-0.55, 0.85, 2.15, 1.35, 0.6));
    for (const x of [-0.3, 0.2, 1.0]) shape('cream', (c) => c.roundRect(x - 0.2, 1.9, 0.44, 0.95, 0.16));
    for (const x of [-0.3, 0.2, 1.0]) shape('teal', (c) => c.roundRect(x - 0.27, 2.62, 0.56, 0.3, 0.13));
    shape(
      'orange',
      (c) => {
        c.roundRect(0.9, 1.15, 0.2, 0.62, 0.05);
        c.roundRect(0.69, 1.36, 0.62, 0.2, 0.05);
      },
      0,
    );
    shape('orange', (c) => c.roundRect(-0.55, 0.72, 1.05, 0.3, 0.12), 0.07);
  }
  on('black', (c) => {
    c.lineWidth = 0.09;
    c.beginPath();
    c.moveTo(-0.1, -0.8);
    c.lineTo(-0.14, -1.25);
    c.stroke();
  });
  shape('orange', (c) => c.arc(-0.14, -1.36, 0.15, 0, PI * 2), 0.07);
  shape('cream', (c) => c.roundRect(-1.1, -0.85, 2.1, 1.65, 0.62));
  // one ear up, one ear down
  shape('teal', (c) => {
    c.moveTo(0.55, -0.78);
    c.quadraticCurveTo(1.5, -1.0, 1.42, 0.35);
    c.quadraticCurveTo(1.05, 0.5, 0.86, -0.1);
    c.closePath();
  });
  shape('teal', (c) => {
    c.moveTo(-0.95, -0.5);
    c.lineTo(-1.15, -1.35);
    c.lineTo(-0.45, -0.83);
    c.closePath();
  });
  on('black', (c) => {
    c.beginPath();
    c.roundRect(-0.86, -0.42, 1.38, 0.86, 0.36);
    c.fill();
  });
  on('light', (c) => {
    c.beginPath();
    for (const x of [-0.45, 0.1]) c.roundRect(x - 0.1, -0.24, 0.2, 0.48, 0.1);
    c.fill();
  });
}
