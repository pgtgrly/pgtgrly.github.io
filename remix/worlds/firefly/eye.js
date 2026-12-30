/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clip}from'/remix/parts/paintbox.js';

export function eye([x,y,z],F,W,H){
const cx=W/2,
cy=H/2;
return{
x,
y,
z,
F,
W,
H,

scale:(at)=>(z-at>0.05?F/(z-at):0),
px:(a,at)=>cx+((a-x)*F)/(z-at),
py:(b,at)=>cy+((b-y)*F)/(z-at),

under:(px,py,at)=>[x+((px-cx)*(z-at))/F,y+((py-cy)*(z-at))/F],
};
}

export const far=(metres)=>clip(Math.log(Math.max(1.2,metres)/1.2)/Math.log(75));
