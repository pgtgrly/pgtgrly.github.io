/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A single job. Transfer the finished plates straight to the page.
import { town } from './town.js';
self.onmessage = async ({ data }) => {
  try {
    const set = await town(data);
    self.postMessage(set, [
      set.noise.buffer,
      set.things.data.buffer,
      ...Object.values(set.pen).map((p) => p.words.buffer),
    ]);
  } catch {
    self.postMessage(null);
  }
};
