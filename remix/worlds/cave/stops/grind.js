/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{mural}from'./block.js';

self.onmessage=({data})=>{
const picture=mural(data);
self.postMessage(picture,[picture.pixels.buffer]);
};
