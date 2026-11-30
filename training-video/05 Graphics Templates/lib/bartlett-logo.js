// Official Bartlett FULL LOGO (Drive > marketing, "Bartlett Logo Teal - FULL LOGO.svg"; copy in 06 Assets\Logo).
// Teal house mark + "BARTLETT ROOFING" in Bebas Neue, white text. The original sits on black; the window panes are
// "holes", so pass the background colour as `bg`. Returns an <svg> cropped to the logo (viewBox 26 226 456 56).
window.bartlettLogo = function ({ bg = '#000', mark = '#4cbca3', text = '#fff' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="26 226 456 56" style="overflow:visible">
  <g id="lgMark">
    <path fill="${mark}" d="M30.2,256.8s-3.7-13.8,10.6-24c0,0,15-9.8,28.9,2.3,0,0,6.7,5.2,7.8,15.8l-5.1-3.4v-6.5h-5v2.6l-8.8-6.5-28.5,19.6Z"/>
    <path fill="${mark}" d="M31.6,262s3.1,7.8,10.7,11.9c0,0,12.5,6.9,24.7-1.2,0,0,10.4-6.1,10.5-19.3l-18.7-10.9-27.1,19.6h0Z"/>
    <polygon fill="${bg}" points="53.4 250.5 64.3 250.5 64.2 261.3 53.4 261.3 53.4 250.5"/>
    <polygon fill="${mark}" points="53.9 251.1 63.7 251 63.7 260.8 53.9 260.8 53.9 251.1"/>
    <polygon fill="${bg}" points="55.3 252.4 58.1 252.4 58.1 255.3 55.3 255.3 55.3 252.4"/>
    <polygon fill="${bg}" points="59.6 252.4 62.4 252.4 62.4 255.3 59.6 255.3 59.6 252.4"/>
    <polygon fill="${bg}" points="59.6 256.6 62.4 256.6 62.4 259.5 59.6 259.5 59.6 256.6"/>
    <polygon fill="${bg}" points="55.3 256.6 58.1 256.6 58.1 259.5 55.3 259.5 55.3 256.6"/>
  </g>
  <text id="lgText" x="98" y="276.9" fill="${text}" font-family="Bebas Neue" font-size="70.3">BARTLETT ROOFING</text>
</svg>`;
};
