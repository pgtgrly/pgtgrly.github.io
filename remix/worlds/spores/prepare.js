/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export function bake(look,material,target){
look.blit(material,target);
material.dispose();
look.quad.material=null;
}
