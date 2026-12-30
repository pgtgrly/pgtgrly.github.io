/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// While the house is being built the lamps round the sign come on, one after another. site.css draws them.
let parts = 1,
  done = 0;
const show = (part) => document.documentElement.style.setProperty('--ready', part.toFixed(3));

export const expect = (n) => (parts = n);
// one more part is there
export const lamp = () => show(Math.min(0.97, ++done / parts));
export const all = () => show(1);
