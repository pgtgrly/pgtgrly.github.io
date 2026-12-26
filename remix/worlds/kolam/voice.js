/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sound}from'/remix/parts/sound/sound.js';
import{plan}from'./tune.js';

export const sound=new Sound(plan);
export const noises={

pour:(metres)=>sound.play('pour',{gain:Math.min(1,0.3+metres*14),gap:0.09}),
};
