---
layout: null
skies:
  # The sky over each talk, by the id the talk has in things.yml: when and where, which place is built under it, and which way to look.
  # A talk that is not here gets an evening on the hill, so a new one needs nothing.
  plugins:
    at: "2025-09-09 21:00 -07:00"
    lat: 37.33
    lon: -121.89
    land: bay
    look: 'data-az="174" data-alt="26" data-fov="82" data-paz="190" data-palt="19" data-pfov="86"'
    note: "This is the sky over the town on the middle evening of the conference."
  apidef:
    at: "2025-05-01 11:45 +02:00"
    lat: 52.37
    lon: 4.9
    land: canal
    look: 'data-find="sun"'
    note: "It was a quarter to twelve in the morning. This is that sky with the daylight turned off."
  rubyplot:
    at: "2018-11-13 21:00 -08:00"
    lat: 34.05
    lon: -118.24
    land: basin
    look: 'data-find data-figure="Cyg"'
    note: "This is that evening."
---
/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */{%- include remix/content.html -%}window.LOOK = {"name": "planisphere", "theme": "#070b16", "early": "", "hold": false, "gl": false, "type": ["cormorant-garamond.woff2"], parts: {blog: [{% capture x %}{% include remix/worlds/planisphere/inner-top.html url='/blog/' layout='' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/planisphere/inner-end.html url='/blog/' layout='' %}{% endcapture %}{{ x | jsonify }}], post: [{% capture x %}{% include remix/worlds/planisphere/inner-top.html url='/a-post/' layout='post' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/planisphere/inner-end.html url='/a-post/' layout='post' %}{% endcapture %}{{ x | jsonify }}], lost: [{% capture x %}{% include remix/worlds/planisphere/inner-top.html url='/404.html' layout='' %}{% endcapture %}{{ x | jsonify }}, {% capture x %}{% include remix/worlds/planisphere/inner-end.html url='/404.html' layout='' %}{% endcapture %}{{ x | jsonify }}]} };
