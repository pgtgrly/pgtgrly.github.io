/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The animals, as distance functions: how far any point is from the skin. The same functions carve the mesh,
// shade the folds, comb the hair, and tell the page where you are touching.
import { leopard, HEAD, LEYE } from './leopard.js';
import { zebra, ZEYE } from './zebra.js';
import { puffer } from './puffer.js';
import { box } from './box.js';
import { cham, CHAM } from './chameleon.js';
import { python, PY } from './python.js';
import { botch, dog, BOTCH, FETCH } from './crew.js';
import { flounder, FLAT } from './flounder.js';

export { HEAD, LEYE, ZEYE, CHAM, PY, BOTCH, FETCH, FLAT };
export const FORMS = { leopard, zebra, puffer, box, cham, python, botch, dog, flounder };
