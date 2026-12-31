/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shapes one animal after the other, away from the page (helpers.js).
import { maker } from './wild/all.js';

self.onmessage = ({ data: { kind, fine } }) => {
  const steps = maker(kind, fine)();
  let mesh = steps;
  if (typeof steps?.next === 'function') {
    let one;
    do one = steps.next();
    while (!one.done);
    mesh = one.value;
  }
  self.postMessage(mesh, [mesh.data, mesh.index.buffer]);
};
