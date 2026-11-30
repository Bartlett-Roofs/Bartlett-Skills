// Lets frame-driven templates use three.js from file:// without ES modules (Chromium blocks module imports on file://).
// Load this, then <script src="../node_modules/three/build/three.cjs">, then three-global-end.js.
window.exports = {};
window.module = { exports: window.exports };
