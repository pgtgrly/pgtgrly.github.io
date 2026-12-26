/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every stop of the page as a view: where, when, which way one looks and what is to be seen. The numbers stand on the page, in data attributes.
import { skyAt } from './when.js';
import { stops } from './stage.js';

export const S = stops.map((e) => {
  const d = e.dataset;
  return skyAt(d.at, +d.lat, +d.lon, {
    az: +d.az,
    alt: +d.alt,
    fov: +(d.fov || 84),
    shape: d.shape,
    land: d.land || 'hill',
    place: d.place,
    year: +(d.years || 0),
    lines: +(d.lines || 0),
    trail: +(d.trail || 0),
    find: 'find' in d, // frame.js looks for the figure that hangs best then
    dawn: d.at === 'dawn',
    beam: 'beam' in d, // somebody stands there with a lamp
    desk: 'desk' in d, // and here somebody writes
    tall: [+(d.paz || d.az), +(d.palt || d.alt), +(d.pfov || d.fov || 84)], // the same on a phone
    wide: [+d.az, +d.alt, +(d.fov || 84)],
  });
});
// which way each place faces, and where the glow of its city is: direction and strength
export const fronts = {};
export const city = {
  hill: [0.85, 0.5, 0.05],
  bay: [-0.35, -0.94, 0.05],
  canal: [0, 1, 0.03],
  basin: [-0.6, -0.8, 0.15],
};
export const front = (land) => fronts[land] ?? 160;
