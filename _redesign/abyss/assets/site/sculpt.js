/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sculptor for a dive. Give the finished vertices and indices to the
// renderer, then let the browser release the working memory of the sculptor.
import * as body from './flesh.js';
import * as crew from './crew.js';

const shapes = {
  mine: body.mine,
  chain: body.chain,
  fetch: crew.fetch,
  botch: crew.botch,
  angler: body.angler,
  giant: body.giant,
  ground: (...args) => body.ground(...args).mesh(),
  bones: body.whalefall,
  crab: body.crab,
  pig: body.seapig,
};
self.onmessage = ({ data: { keys, bed } }) => {
  const ready = [];
  const buffers = [];
  for (const key of keys) {
    const mesh = key === 'ground' ? shapes.ground(...bed) : shapes[key]();
    ready.push([key, mesh]);
    buffers.push(mesh.v.buffer, mesh.i.buffer);
  }
  self.postMessage(ready, buffers);
};
