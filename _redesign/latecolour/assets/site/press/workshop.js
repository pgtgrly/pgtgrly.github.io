/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keep the street drawing and the paper grain off the main thread.
// A page without module workers builds the same plates a street at a time.
export async function workshop(options) {
  let press;
  try {
    press = new Worker('/assets/site/press/engrave.js', { type: 'module' });
    const set = await new Promise((resolve) => {
      press.onmessage = ({ data }) => resolve(data);
      press.onmessageerror = () => resolve(null);
      press.onerror = (e) => {
        e.preventDefault();
        resolve(null);
      };
      press.postMessage(options);
    });
    if (set) return set;
  } catch {
    // Local files and some content policies do not allow workers.
  } finally {
    press?.terminate();
  }
  const { town } = await import('./town.js');
  return town(options);
}
