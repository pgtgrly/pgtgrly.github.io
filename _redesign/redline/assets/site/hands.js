/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap goes to the figure in the picture. Scrolling belongs to the page.
export class Hands {
  constructor({ press }) {
    addEventListener('click', (e) => {
      if (!e.target.closest('.words,.tools,.exits,.skip,a,button')) press(e.clientX, e.clientY);
    });
  }
}
