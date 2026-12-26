/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'/remix/parts/kit/shape.js';
import{$,now}from'./page.js';

const lists=new Map();


const line=(wipe)=>{
const li=document.createElement('li'),
button=document.createElement('button');
button.type='button';
button.addEventListener('click',wipe);
li.append(button);
return li;
};
const hide=(li,off)=>li.classList.toggle('later',off);


export function fold(glass,wipe){
const list=$('.list',glass);
if(!list)return;
if(!lists.has(list))lists.set(list,{items:[...list.children],at:0});
const own=lists.get(list),
talks=!$('a[href="/remix/blog/"]',list),
{paddingTop,paddingBottom}=getComputedStyle(glass),
high=glass.clientHeight-parseFloat(paddingTop)-parseFloat(paddingBottom),
note=list.parentElement;
for(const li of own.items)hide(li,false);
if(own.more)hide(own.more,true);
const room=high-clamp(now.H*0.12,56,110)-(note.offsetHeight-list.offsetHeight);
if(list.offsetHeight<=room)return;
if(!talks){

for(const li of own.items.slice(1,-1).reverse())if(list.offsetHeight>room)hide(li,true);
return;
}
if(!own.more){
own.more=line(()=>{
own.at=(own.at+1)%own.pages;
wipe();
});
list.append(own.more);
}
const button=own.more.firstElementChild,
top=(i)=>own.items[i].offsetTop,
cuts=[0];
hide(own.more,false);
button.textContent='More talks';
const last=
list.offsetTop+list.offsetHeight-own.items.at(-1).offsetTop-own.items.at(-1).offsetHeight;
own.items.forEach((li,i)=>{
if(i>cuts.at(-1)&&top(i)+li.offsetHeight-top(cuts.at(-1))>room-last)cuts.push(i);
});
own.pages=cuts.length;
own.at=Math.min(own.at,own.pages-1);
const[from,to]=[cuts[own.at],cuts[own.at+1]??own.items.length];
own.items.forEach((li,i)=>hide(li,i<from||i>=to));
if(own.at===own.pages-1)button.textContent='Back to the first talks';
}
