/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The paper is folded once ahead of time, away from the page, so that scrolling never has to wait for it.
import { make } from './models.js';

onmessage = ({ data }) => {
  for (const name of data) postMessage(make(name));
  self.close();
};
