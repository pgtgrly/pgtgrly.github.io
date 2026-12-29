/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



import{drawn}from'./geo.js';

const sheets=new Map();
let releasing;
export function printed(w,h,paint,options){
const texture=drawn(w,h,paint,options);
const sheet=texture.image;
const restore=()=>{
sheet.width=w;
sheet.height=h;
texture.repaint();
};
texture.onUpdate=()=>{
sheets.set(texture,restore);
sheet.width=sheet.height=1;
};
texture.addEventListener('dispose',()=>{
if(releasing===texture)return;
sheets.delete(texture);
texture.onUpdate=null;
if(sheet.width>1||sheet.height>1)sheet.width=sheet.height=1;
});
return texture;
}



export function unprint(){
try{
for(const texture of sheets.keys()){
releasing=texture;
texture.dispose();
}
}finally{
releasing=null;
}
}




export function reprint(renderer){
for(const[texture,restore]of[...sheets]){
if(!sheets.delete(texture))continue;
restore();
renderer.initTexture(texture);
}
}
