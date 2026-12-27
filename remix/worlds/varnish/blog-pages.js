---
layout: null
stops:
  hint: Tap to lift the varnish.
  touch: Tap the painting to lift the varnish.
  lamp: Lamp
  lamps: [Daylight, Side light, Ultraviolet, Infrared]
  stops:
    - { id: about, kind: about, note: "This was painted by code when you opened the page. Then it got four hundred years older." }
    - { id: studio, kind: studio, side: right, bang: Light the bomb., note: "Something beside the tiles was painted out." }
    - { id: job, kind: job, title: The day job, note: "The pillars are server racks." }
    - { id: writing, kind: writing, side: right, title: Writing, note: "The letters are the newest posts." }
  end: { title: The back, text: "This is the other side of the first picture.", brown: Let it all go brown again, again: Back to the top }
---
/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */{%- include remix/content.html -%}window.LOOK = {"name": "varnish", "theme": "#1a120c", "early": "", "hold": false, "gl": false, "type": ["cardo-400.woff2", "cardo-700.woff2"], parts: {blog: [{% capture x %}{% include remix/worlds/varnish/inner-top.html url='/blog/' layout='' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/varnish/inner-end.html url='/blog/' layout='' %}{% endcapture %}{{ x | jsonify }}], post: [{% capture x %}{% include remix/worlds/varnish/inner-top.html url='/a-post/' layout='post' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/varnish/inner-end.html url='/a-post/' layout='post' %}{% endcapture %}{{ x | jsonify }}], lost: [{% capture x %}{% include remix/worlds/varnish/inner-top.html url='/404.html' layout='' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/varnish/inner-end.html url='/404.html' layout='' %}{% endcapture %}{{ x | jsonify }}]} };
