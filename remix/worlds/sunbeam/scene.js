/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{stage}from'./stage.js';
import{loaded}from'/remix/parts/faces.js';
import{tiles}from'/remix/parts/speller.js';
import{apps}from'/remix/parts/apps.js';
import{Sun}from'./sun.js';
import{Space}from'./space.js';
import{Leaf}from'./leaf.js';
import{Mind}from'./mind.js';
import{Edge}from'./edge.js';
import{WAYS,WIDE}from'./ways.js';

const noise=(what)=>document.dispatchEvent(new CustomEvent('noise',{detail:what}));

await loaded;
const places={
sun:new Sun(),
space:new Space(),
leaf:new Leaf(apps.app,tiles),
mind:new Mind(),
edge:new Edge(),
};
let world;


const lever=document.querySelector('[data-bang]');
const label=()=>{
if(!lever)return;
lever.toggleAttribute('data-pattern',places.leaf.other);
lever.textContent=places.leaf.other?'Pull the lever':'Light the fuse';
};
label();

function select({app}){
if(places.leaf.app===app)return;
places.leaf.show(app);
label();
if(world?.still)world.run(1);
}
apps.onFrame(select);
world=await stage({places,ways:WAYS,wide:WIDE});
select(apps);
lever?.addEventListener('click',()=>world.act(()=>places.leaf.bang()));


const heed=(list,what)=>
document.querySelectorAll(list).forEach((li,i)=>{
li.addEventListener('click',()=>world.act(()=>what(i)));
});
heed('.posts-here li',(i)=>places.mind.call(i));
heed('.talks li',(i)=>{
places.space.cheer(i);
noise('clap');
});


const still=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('[data-throw]').addEventListener('click',()=>{
world.act(()=>places.edge.throw());
if(still.matches)return scrollTo({top:0,behavior:'instant'});

const from=scrollY;
setTimeout(()=>{
if(Math.abs(scrollY-from)>1)return;
places.sun.again();
scrollTo({top:0,behavior:'smooth'});
},1000);
});
