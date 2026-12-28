/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{compileScene}from'/remix/parts/linking.js';
export const built=(gl,o,cam,scene)=>
gl.extensions.has('KHR_parallel_shader_compile')
?compileScene(gl,o,cam,scene)
:new Promise((r)=>(gl.compile(o,cam,scene),setTimeout(r,10)));
