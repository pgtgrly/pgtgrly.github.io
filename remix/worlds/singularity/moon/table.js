/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{COLS,ROWS,SIDES}from'../glsl/moon.js';

export class Table{
rows=new Float32Array(ROWS*COLS*4);
count=0;
clear(){
this.count=0;
}



put({
at,
far,
turned,
sides,
seed=0,
pivot=[0,0,0],
glass=0,
plate=0,
face=[0,0,0],
red=1,
}){
if(this.count>=ROWS)return;
const o=this.count++ *COLS*4;
const[x,y,z]=turned;
this.rows.set(
[...at,far,...x,seed,...y,sides.length,...z,plate,...pivot,glass,...face,red],
o,
);
sides.slice(0,SIDES).forEach((side,i)=>this.rows.set(side,o+24+i*4));
}
get used(){
return this.rows.subarray(0,this.count*COLS*4);
}
}
