/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import words from'/remix/parts/words.js';
const parts=words.name.toUpperCase().split(/\s+/);
export const LETTERS=parts.join('');
export const P=parts[0][0];
export const G=parts.at(-1)[0];
