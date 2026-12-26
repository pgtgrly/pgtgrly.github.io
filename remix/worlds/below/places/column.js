/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



const CORNER=[-5,-4.05];
const CREW=[1.5,0.92];
const UNDER=0.62;
const OVER=1.78;


export const column=(sizes,v,{ground,top,edge,gap})=>{
let y=v.under-top;
let left=false;
let room=0;
const spots=sizes.map(([w,h],i)=>{
left=!left;
if(i&&y>ground-UNDER&&y-h<ground+CREW[left?0:1])y=ground-UNDER;
left||=y>CORNER[0]&&y-h<CORNER[1];
const it={
x:(left?-1:1)*Math.max(0,v.w/2-w/2-edge),
y:y-h/2,
z:0.3+(i%3)*0.15,
};
room=gap(i);
y-=h+room;
return it;
});
const fall=Math.max(0,ground+OVER-y-room);
for(const it of spots){
it.sunk=Math.min(fall,Math.max(0,-it.y));
it.y+=it.sunk;
}
return{spots,fall};
};
