/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{smooth}from'/remix/parts/kit/shape.js';
const LEG=[0.24,0.76];
const LEGS={0:[0.01,0.6],5:[0.24,0.94]};


export function pace(u){
const i=Math.max(0,Math.min(5,Math.floor(u)));
return i+smooth(...(LEGS[i]??LEG),u-i);
}
