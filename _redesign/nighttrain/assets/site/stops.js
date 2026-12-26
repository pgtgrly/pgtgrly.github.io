/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The stops, in the order the train comes to them.
import { Window } from './window.js';
import { Corridor } from './corridor.js';
import { Platform } from './platform.js';
import { Bunk } from './bunk.js';
import { Dining } from './dining.js';
import { Tail } from './tail.js';

export const STOPS = [Window, Corridor, Platform, Bunk, Dining, Tail];
