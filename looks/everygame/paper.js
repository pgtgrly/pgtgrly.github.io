/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



export function grid(view,per,cell=1){
const dot=view.name.bw/per;
const w=Math.ceil(view.W/dot/2/cell)*2*cell+2*cell;
const h=(Math.ceil(view.H/dot/cell)+1)*cell;
const x=view.cx-(w/2)*dot;

const up=Math.ceil(view.name.y/dot/cell)*cell;
const y=view.name.y-up*dot;
return{
dot,
w,
h,
x,
y,
col:(px)=>(px-x)/dot,
row:(py)=>(py-y)/dot,

cover:{x,y,w:w*dot,h:h*dot,cols:w,rows:h},
};
}

export const per=(view,usual,narrow)=>(view.strips&&view.tall>0.5?narrow:usual);
export const sharp=Math.round;


export const drawing=(text,signs)=>{
const rows=text.trim().split(/\s*\n\s*/);
const w=Math.max(...rows.map((r)=>r.length));
const px=new Uint8Array(w*rows.length);
rows.forEach((r,y)=>[...r].forEach((c,x)=>(px[y*w+x]=Math.max(0,signs.indexOf(c)))));
return{w,h:rows.length,px};
};
