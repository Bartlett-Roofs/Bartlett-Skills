// Bartlett house badge (mint circle, white ring, roofline, chimney, 4-pane window).
// Drawn around (0,0) with radius 90; scale with a transform.
window.houseBadge = function (id = 'hb') {
  return `
  <defs>
    <clipPath id="${id}-clip"><circle r="81"/></clipPath>
    <radialGradient id="${id}-shade" r="1">
      <stop offset="0.82" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.08"/>
    </radialGradient>
  </defs>
  <circle r="90" fill="#4CBCA3"/>
  <circle r="90" fill="url(#${id}-shade)"/>
  <circle r="83.5" fill="none" stroke="#fff" stroke-width="3.6"/>
  <g clip-path="url(#${id}-clip)" fill="#fff">
    <rect x="47" y="-41" width="16" height="26"/>
    <polygon points="16,-53 -95,20 -95,42 16,-35 96,16 96,5"/>
    <rect x="-1" y="-7" width="36" height="36" fill="none" stroke="#fff" stroke-width="2.4"/>
    <rect x="4.5" y="-1.5" width="11.5" height="11.5"/>
    <rect x="19" y="-1.5" width="11.5" height="11.5"/>
    <rect x="4.5" y="13" width="11.5" height="11.5"/>
    <rect x="19" y="13" width="11.5" height="11.5"/>
  </g>`;
};
