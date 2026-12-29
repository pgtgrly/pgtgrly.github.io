/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{$,ASKED_STILL,PIN,root}from'./page.js';
import{leaveScene}from'/remix/parts/reader.js';
import{photograph}from'./photo.js';
import{open}from'./world.js';


const shut=(why)=>{
console.info(
'The road would not open, so the page shows its boards alone.',
String(why?.stack??why).slice(0,1500),
);
const restore=root.classList.contains('driving')?leaveScene('.load'):null;
root.classList.remove('driving','now');
$('.dash').hidden=$('.tools').hidden=true;
for(const t of document.querySelectorAll('.text'))t.removeAttribute('style');
restore?.();
};
async function begin(){
try{
const world=await open(shut);
if(PIN)photograph(world);
else world.go();
}catch(e){
shut(e);
}
if(PIN||ASKED_STILL)document.title+=' ready';
}

if(innerWidth&&innerHeight)begin();
else addEventListener('resize',begin,{once:true});
