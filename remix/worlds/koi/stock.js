/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{min,max,paper}from'/remix/parts/paintbox.js';

const across=min(innerWidth,innerHeight)*min(2,devicePixelRatio||1);
const press=min(1,max(0.49,across/1140));
export const titleScale=min(1,max(0.61,across/1010));
export function block(w,h,draw,density=1){
return paper(w,h,draw,press*density);
}
