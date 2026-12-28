/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Moonlight, billows and the slopes of ripples each need a shader for one pass.
export function bake(look, material, target) {
  look.blit(material, target);
  material.dispose();
  look.quad.material = null;
}
