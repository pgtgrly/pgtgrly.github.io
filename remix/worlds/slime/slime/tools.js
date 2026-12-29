/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{pinned,above,$,$$}from'./page.js';
import{plate}from'./plate/plate.js';

const bar=$('.tools'),
labels=$$('.stage .say, .stage .spot'),
treat=$('.treat');
if(bar&&pinned)bar.style.transition='none';

const overlaps=(r,b)=>
b.width&&b.left<r.right+4&&b.right>r.left-4&&b.top<r.bottom+4&&b.bottom>r.top-4;

const rest=(k,forest)=>{



if(k>0.1&&(k<0.9||forest))return true;
const r=bar.getBoundingClientRect();
if(k>0.1)return labels.some((el)=>overlaps(r,el.getBoundingClientRect()));
const s=above();
return(
(treat&&overlaps(r,treat.getBoundingClientRect()))||
plate.boxes.some((b)=>b[2]>r.left&&b[0]<r.right&&b[3]-s>r.top&&b[1]-s<r.bottom)
);
};

let y,tilt,boxes,hidden;
export const tuck=(k,forest)=>{
if(!bar)return;


if(scrollY===y&&tilt===k&&boxes===plate.boxes&&hidden===forest)return;
y=scrollY;
tilt=k;
boxes=plate.boxes;
hidden=forest;
const away=rest(k,forest);
if(bar.inert!==away)bar.inert=away;
bar.classList.toggle('tuck',away);
};
