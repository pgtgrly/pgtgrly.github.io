/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{card}from'/remix/parts/stage/card.js';
import{ahead}from'/remix/parts/stage/ahead.js';
import{level}from'/remix/parts/stage/levels.js';
import{surface}from'/remix/parts/surface.js';
import{loaded}from'/remix/parts/faces.js';
import{drive}from'./drive.js';
import{world}from'./world.js';

const root=document.documentElement;
const canvas=document.querySelector('canvas.world');
const held=new URLSearchParams(location.search).has('u');
if(
await surface(canvas,{
depth:true,
colour:false,
antialias:level.now==='full',
preserveDrawingBuffer:held,
})
)
start().catch((error)=>{
root.classList.remove('lit','developing','js');
console.error(error);
});
else root.classList.remove('js');

async function start(){
const gl=canvas.getContext('webgl2');
await loaded;
await drive(gl,canvas,world(card(gl),ahead(),held));
}
