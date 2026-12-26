/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every kind of lump that the worker can make.
import { Candle } from './candle.js';
import { Figure } from './figure.js';
import { Fall, Lake } from './spill.js';

export const KINDS = { candle: Candle, lake: Lake, fall: Fall, figure: Figure };
