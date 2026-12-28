/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The rock is lit on the page while paint for the studio is ground here.
import { mural } from './block.js';

self.onmessage = ({ data }) => {
  const picture = mural(data);
  self.postMessage(picture, [picture.pixels.buffer]);
};
