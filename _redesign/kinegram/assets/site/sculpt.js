/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sculptor: every pose of every figure is its own solid piece of plaster, a little further on than the one before.
// Runs in a worker (see sculptor.js), so the page never waits for it.
import { duck, penguin } from './figures/birds.js';
import { botch } from './figures/botch.js';
import { fetch } from './figures/fetch.js';
import { fish } from './figures/fish.js';
import { horse } from './figures/horse.js';
import { puff } from './figures/puff.js';
import { runner } from './figures/runner.js';

const FIGURES = { botch, duck, fetch, fish, horse, penguin, puff, runner };

export const sculpt = (name, args) => FIGURES[name](...args);

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  self.onmessage = ({ data: { id, name, args } }) => {
    // the frames that come with a figure carry a function, which cannot be posted: only their numbers go across
    const { pos, nor, idx, col, ...rest } = sculpt(name, args);
    const m = { pos, nor, idx, col, ...JSON.parse(JSON.stringify(rest)) };
    self.postMessage({ id, m }, [pos.buffer, nor.buffer, idx.buffer, col.buffer]);
  };
