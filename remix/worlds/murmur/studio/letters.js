/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const OUT=620;
const LATE=260;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let stop=()=>{};


function loosen(card){
const copy=card.cloneNode(true);
copy.setAttribute('aria-hidden','true');
copy.setAttribute('data-on','');
copy.inert=true;
copy.style.opacity='';
const walk=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT);
const texts=[];
while(walk.nextNode())texts.push(walk.currentNode);
const letters=[];
for(const text of texts){
const parts=text.data.split(/(\s+)/).map((word)=>{
if(!word.trim())return word;
const box=Object.assign(document.createElement('span'),{
style:'display:inline-block;white-space:nowrap',
});
for(const c of word){
const letter=Object.assign(document.createElement('span'),{
textContent:c,
style:'display:inline-block',
});
box.append(letter);
letters.push(letter);
}
return box;
});
text.replaceWith(...parts);
}
card.after(copy);
return{copy,letters};
}

const flight=(i,d)=>{
const a=Math.sin(i*12.9898)*43758.5453;
const r=a-Math.floor(a);
const x=d*(90+190*r);
const y=-50-130*((r*7.3)%1);
return[
{transform:'none',opacity:1},
{
transform:`translate(${x*0.12}px, ${y*0.3}px) scaleY(.3) rotate(${d*8}deg)`,
opacity:1,
offset:0.25,
},
{
transform:`translate(${x*0.38}px, ${y*0.62}px) scaleY(1.15) rotate(${-d*14}deg)`,
opacity:0.9,
offset:0.5,
},
{
transform:`translate(${x*0.7}px, ${y*0.86}px) scaleY(.25) rotate(${d*10}deg)`,
opacity:0.6,
offset:0.75,
},
{transform:`translate(${x}px, ${y}px) scaleY(.9)`,opacity:0},
];
};


export async function change(old,now,d){
stop();
if(calm.matches)return;
const gone=loosen(old);
const come=loosen(now);
old.style.opacity=now.style.opacity='0';
const fly=({letters},way,back)=>
letters.map((el,i)=>
el.animate(flight(i,way),{
duration:OUT,
delay:(i/letters.length)*LATE+(back?160:0),
easing:'ease-in',
fill:'both',
direction:back?'reverse':'normal',
}),
);
const all=[...fly(gone,d,false),...fly(come,-d,true)];
const done=()=>{
all.forEach((a)=>a.cancel());
gone.copy.remove();
come.copy.remove();
old.style.opacity=now.style.opacity='';
};
stop=done;
await Promise.all(all.map((a)=>a.finished)).catch(()=>{});
if(stop===done){
done();
stop=()=>{};
}
}
