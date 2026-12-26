/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every thing there is, by the first word of its recipe. The rest of the recipe is what its maker wants to know.
import * as iron from './iron.js';
import * as town from './town.js';
import * as growth from './growth.js';
import * as rock from './rock.js';
import * as street from './street.js';
import * as exchange from './exchange.js';
import * as garden from './garden.js';
import * as house from './house.js';
import * as shops from './shops.js';
import * as shore from './shore.js';
import * as crew from '../crew.js';

const MAKERS = {
  ...iron,
  ...town,
  ...growth,
  ...rock,
  ...street,
  ...exchange,
  ...garden,
  ...house,
  ...shops,
  ...shore,
  botch: crew.botch,
  fetch: crew.fetch,
};

export const make = ([name, ...args]) => {
  const it = MAKERS[name];
  if (!it) throw new Error(`nobody knows how to make a ${name}`);
  return typeof it === 'function' ? it(...args) : it;
};
