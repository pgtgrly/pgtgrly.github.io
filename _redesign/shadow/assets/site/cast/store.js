/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every piece of leather is cut once, however many puppets wear it.
const store = new Map();
export const once = (key, cut) => {
  if (!store.has(key)) store.set(key, cut());
  return store.get(key);
};
