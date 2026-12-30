/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A slow machine gets a smaller picture before it gets a slower one.
const LEAST = 0.55;
export function keeper(sharp, resize) {
  let [slow, quick, now] = [0, 0, sharp];
  let wait = 40; // the first frames are busy with painting
  return (ms) => {
    if (window.loading?.walking || wait-- > 0 || ms > 400) return;
    slow = ms > 27 ? slow + 1 : Math.max(0, slow - 1);
    quick = ms < 18 ? quick + 1 : 0;
    if (slow > 14 && now > LEAST) now = Math.max(LEAST, now * 0.8);
    else if (quick > 900 && now < sharp) now = Math.min(sharp, now * 1.12);
    else return;
    [slow, quick, wait] = [0, 0, 20];
    resize(now);
  };
}
