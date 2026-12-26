/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What gets painted, stop by stop: what is rolled on first, what is sprayed over it, and in which order.
import { past } from './past.js';
import { name } from './name.js';
import { studio } from './studio.js';
import { work } from './work.js';
import { talks } from './talks.js';
import { written } from './written.js';
import { last } from './last.js';

export const PIECES = [name, studio, work, talks, written, last],
  PAST = past;
