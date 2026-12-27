/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
export class Hands {
  constructor(record, on) {
    record.addEventListener('click', (e) => on.tap(e.clientX, e.clientY));
  }
}
