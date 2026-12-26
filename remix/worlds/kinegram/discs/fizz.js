/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{at}from'/remix/parts/kit/geo.js';
import{TAU}from'/remix/parts/kit/shape.js';
import{guest}from'/remix/parts/words.js';
import{PLASTER,dress,put}from'../parts.js';

const RING=2.72,
SIZE=0.62,
BETWEEN=TAU/20,
UP=[0,0,0,0,0,0.22,0.42,0.2,0,0.06],
COAT=[['#2f7fe6',0.5],PLASTER,['#ff9a1f',0.5],'#101a30','#ffffff'];
const made={};

export function*fizz(f,sculpt,fine,floor){
if(guest!=='fizz')return[];
const flap=f>4&&f<8?1:f===8?0.5:0.15,
lean=f<5?0.5:0,
key=`${flap} ${lean}`;
made[key]??=dress(yield sculpt('penguin',[flap,0.036*fine,lean]),COAT);
const him=at(made[key].clone(),0,0,0,0,0,0,SIZE);
return[put(him,RING*Math.sin(BETWEEN),floor+UP[f],RING*Math.cos(BETWEEN),BETWEEN)];
}
