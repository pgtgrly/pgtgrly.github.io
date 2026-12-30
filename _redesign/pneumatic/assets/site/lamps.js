/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Until the page opens the lamps round the sign come on, one after another. site.css draws them. The gauge under it is in
// _includes/loader.html.
let parts = 1,
  done = 0;
document.addEventListener('loading', (e) =>
  document.documentElement.style.setProperty('--ready', e.detail.toFixed(3)),
);

export const expect = (n) => (parts = n);
// one more part of the house is there
export const lamp = () => window.loading?.to(++done / parts);
// is the page still held?
export const held = () => !!window.loading?.on;
