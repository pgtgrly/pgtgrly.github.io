/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The forge: hammers one mask after another, away from the page, so scrolling never waits for iron.
import { raise } from './hammer.js';
import * as tempers from './tempers.js';

addEventListener('message', ({ data: { name, light } }) => {
  const made = raise(tempers[name].plan, light);
  postMessage(
    { name, made },
    Object.values(made).map((a) => a.buffer),
  );
});
