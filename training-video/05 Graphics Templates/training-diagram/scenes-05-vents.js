/* ======== 05 Cutting Vents and Pipe Obstructions (2026-11-18) ========
   Loaded after template.html's main script and scenes-04-shingles.js (uses the template helpers: sheet, strip, beam,
   spike, show, callout, oline, flow, T_, CAM, ticks, TEX, mat, mk, DE/DV/DN/DP, DECK).
   Materials match the job footage (brand.json > materials): OSB deck, charcoal synthetic underlayment, light-grey
   laminated field shingles (TEX.field from 04), black pipe boots / vent pipes / box vents, galvanized metal, silver
   nail heads, black asphalt roof cement.  Units: feet.  6:12 roof.
   Scenes: ridgecut, boxvent, eaveslot, airflow, ventmath, boot (_mode: types | size | nail | tie | wrong | third |
   shiner | channel | usealant).                                                                                    */
(function () {
const PRE = -100;                                         // event already done when the scene starts
const IN = 1 / 12, TH = Math.atan(6 / 12), UPV = V(0, 1, 0);
const SHL = 39.375 / 12, SHH = 13.25 / 12, EXP = 5.625 / 12;
Object.assign(mk, {
  boot: () => mat('boot', { color: 0x1E2023, roughness: 0.55, metalness: 0.15 }),
  rubber: () => mat('rub', { color: 0x1A1B1D, roughness: 0.7 }),
  silicone: () => mat('sil', { color: 0x6E7277, roughness: 0.6 }),
  galv: () => mat('galv', { color: 0xB9C2CA, metalness: 0.55, roughness: 0.35 }),
  pipe: () => mat('pipe', { color: 0x1E2023, roughness: 0.45, metalness: 0.1 }),
  cement: () => mat('cem', { color: 0x141414, roughness: 0.35 }),
  bad: () => mat('badm', { color: 0xE7191F, roughness: 0.5 }),
  insul: () => mat('ins', { color: 0xF2C14E, roughness: 1 }),
  wall: () => mat('wal', { color: 0xE9E5DC, roughness: 0.9 }),
  dark: () => mat('drk', { color: 0x0F1215, roughness: 1 }),
});
// ---------- helpers ----------
function plane(o, ex, eu, en) {
  return { o, ex, eu, en, P: (x, s, h = 0) => o.clone().add(ex.clone().multiplyScalar(x)).add(eu.clone().multiplyScalar(s)).add(en.clone().multiplyScalar(h)),
    M: () => new T3.Matrix4().makeBasis(ex, eu, en).setPosition(o) };
}
const RP = plane(V(0, 0, DZ0), DE, DV, DN);             // the 6:12 plane of the decking / drip-edge scenes (eave at s = 0)
// extruded slab from a 2D T3.Shape in plane coords (x, s), bottom at lift h, thickness th. uv = [su, sv, ou, ov]
function slab(pl, shape, h, th, m, uv) {
  const g = new T3.ExtrudeGeometry(shape, { depth: th, bevelEnabled: false, curveSegments: 40 });
  if (uv) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * uv[0] + (uv[2] || 0), a.getY(i) * uv[1] + (uv[3] || 0)); }
  g.translate(0, 0, h); g.applyMatrix4(pl.M()); g.computeVertexNormals();
  const ms = new T3.Mesh(g, m); scene.add(ms); return ms;
}
function rectShape(x0, s0, x1, s1) { const s = new T3.Shape(); s.moveTo(x0, s0); s.lineTo(x1, s0); s.lineTo(x1, s1); s.lineTo(x0, s1); s.closePath(); return s; }
function rslab(pl, x0, s0, x1, s1, h, th, m, tex) { return slab(pl, rectShape(x0, s0, x1, s1), h, th, m, tex ? [1 / tex, 1 / tex] : null); }
function tiled(t, rx, ry) { const c = t.clone(); c.wrapS = c.wrapT = T3.RepeatWrapping; c.needsUpdate = true; return c; }
const TX = { deck: tiled(TEX.osbdeck), syn: tiled(TEX.syn), field: tiled(TEX.field) };
const M = {
  deck: () => mat('d5', { map: TX.deck }), syn: () => mat('s5', { map: TX.syn, roughness: 0.55 }),
  field: () => mat('f5', { map: TX.field, roughness: 0.95 }),
};
// fade an object in at f0 (sliding from off), out at f1
function fade(ms, f0, off = V(0, 0, 0), f1 = 1e9, d = 16) { if (f0 < -50 && f1 > 1e8) return ms; return show(ms, f0, off, f1); }
function hideFrom(ms, f1, d = 10) {
  const mts = Array.isArray(ms.material) ? ms.material : [ms.material];
  ticks.push(f => { const k = 1 - A.p(f, f1, d); mts.forEach(m => m.opacity = k); ms.visible = k > 0.01; }); return ms;
}
// overlay tag (no leader) at a 3D point - dimensions
const tags5 = [];
function tag(at, text, f0, f1 = 1e9, col = '#FFD51E', dx = 0, dy = 0) {
  const el = document.createElement('div'); el.textContent = text;
  Object.assign(el.style, { position: 'absolute', font: '700 30px Poppins', color: col === '#E7191F' ? '#fff' : '#1C2530', background: col,
    padding: '4px 12px 3px', borderRadius: '5px', whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,.4)', opacity: 0 });
  document.getElementById('labs').appendChild(el); tags5.push({ at, el, f0, f1, dx, dy });
}
ticks.push(f => { cam.updateMatrixWorld(); for (const t of tags5) { const [x, y] = project(t.at); const k = A.ease.outCubic(A.p(f, t.f0, 10)) * (1 - A.p(f, t.f1, 10));
  t.el.style.left = (x + t.dx - t.el.offsetWidth / 2) + 'px'; t.el.style.top = (y + t.dy - 20) + 'px'; t.el.style.opacity = k; } });
function xMark(p, n, ax, f0, f1, sz = 0.16) {
  const ay = new T3.Vector3().crossVectors(n, ax).normalize(), a = ax.clone().normalize().multiplyScalar(sz), b = ay.multiplyScalar(sz);
  oline([p.clone().sub(a).sub(b), p.clone().add(a).add(b)], '#E7191F', 10, f0, 6, false, f1);
  oline([p.clone().sub(a).add(b), p.clone().add(a).sub(b)], '#E7191F', 10, f0 + 4, 6, false, f1);
}
// camera keyframes: [[frame, {target, r, el, az}], ...] - eased between keys (replaces the default slow orbit)
function camKeys(keys) {
  ticks.unshift(f => {
    let i = 0; while (i < keys.length - 1 && f >= keys[i + 1][0]) i++;
    const [f0, a] = keys[i], [f1, b] = keys[Math.min(i + 1, keys.length - 1)];
    const k = f1 > f0 ? A.ease.inOutCubic(A.p(f, f0 + Math.max(0, (f1 - f0) - 40), Math.min(40, f1 - f0))) : 0;
    const tg = a.target.clone().lerp(b.target, k), r = A.lerp(a.r, b.r, k), el = T3.MathUtils.degToRad(A.lerp(a.el, b.el, k)),
      az = T3.MathUtils.degToRad(A.lerp(a.az, b.az, k) + 0.04 * (f % 100000) * 0.05);
    cam.position.set(tg.x + r * Math.cos(el) * Math.sin(az), tg.y + r * Math.sin(el), tg.z + r * Math.cos(el) * Math.cos(az)); cam.lookAt(tg);
  });
  CAM = { target: keys[0][1].target, r: keys[0][1].r, el: keys[0][1].el, az0: keys[0][1].az, az1: keys[0][1].az, push: 1 };
}
// sequential checklist panel (top right): items reveal at their frames
function listPanel(title, items, f1 = 1e9, bad = false) {
  const box = document.createElement('div');
  Object.assign(box.style, { position: 'absolute', right: '90px', top: '80px', font: '700 30px Poppins', color: '#fff', letterSpacing: '1px',
    textTransform: 'uppercase', background: 'rgba(28,37,48,.78)', borderLeft: `7px solid ${bad ? '#E7191F' : '#1BBC9B'}`, padding: '18px 30px', opacity: 0, lineHeight: 1.6 });
  box.innerHTML = `<div style="font-size:24px;letter-spacing:3px;color:${bad ? '#FF8A80' : '#1BBC9B'}">${title}</div>` +
    items.map((it, i) => `<div id="li5_${i}" style="opacity:0">${it[0]}</div>`).join('');
  document.getElementById('labs').appendChild(box);
  ticks.push(f => { box.style.opacity = A.ease.outCubic(A.p(f, items[0][1] - 4, 10)) * (1 - A.p(f, f1, 10));
    items.forEach((it, i) => { const k = A.ease.outCubic(A.p(f, it[1], 10)); const e = document.getElementById('li5_' + i);
      e.style.opacity = k; e.style.transform = `translateX(${(1 - k) * 30}px)`; }); });
}
const ev = f => f < 1e8;
// dark attic below the deck, so cut slots / holes read as openings
function darkUnder(pl, x0, s0, x1, s1, d = 0.55) { return rslab(pl, x0, s0, x1, s1, -d, 0.02, mk.dark()); }

// =================================================================================================================
Object.assign(SCENES, {
  // ---------------- 01 Ridge vent cut ----------------
  ridgecut() { // slot 1 in down each side of the ridge, 6 in from the rake, 12 in short of a chimney, saw at deck depth
    const t = T_({ air: PRE, narrow: 1e9, wide: 1e9, reset: 1e9, chalk: 1e9, rake: 1e9, chim: 1e9, depth: 1e9, cut: 1e9, sweep: 1e9, rain: 1e9, slotdone: PRE });
    const YR = 3.0, Lx = 7.6, D = 3.4, XS = 0.5, XC = 6.0, XE = XC - 1.0;          // rake at x = 0, chimney face at x = 6
    const s = Math.sin(TH), c = Math.cos(TH);
    const F = plane(V(0, YR, 0), V(1, 0, 0), V(0, -s, c), V(0, c, s)), B = plane(V(0, YR, 0), V(1, 0, 0), V(0, -s, -c), V(0, c, -s));
    const sides = [F, B];
    // framing: ridge board + a few rafters (seen through the slot), rake board
    beam(V(Lx / 2, YR - 0.36, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), Lx, 0.7, 0.125, mk.lumber());
    for (const pl of sides) for (let x = 0.07; x < Lx; x += 16 / 12) beam(pl.P(x, D / 2, -0.3), pl.ex, pl.en, pl.eu, 0.125, 0.48, D, mk.lumber());
    for (const pl of sides) { beam(pl.P(-0.06, D / 2, -0.25), pl.eu, pl.en, pl.ex, D, 0.6, 0.12, mk.fasciaM()); }
    for (const pl of sides) darkUnder(pl, 0, 0, Lx, D, 0.62);
    // deck: lower part (d > 1 in) full length; the 1-in strip next to the ridge in pieces
    const W = 1 * IN, wNarrow = 0.35 * IN, wWide = 3 * IN;
    const cutPieces = [], N = 24;
    for (const pl of sides) {
      rslab(pl, 0, W, Lx, D, 0, DECK, M.deck(), 4);
      rslab(pl, 0, 0.02 * IN, XS, W, 0, DECK, M.deck(), 4); rslab(pl, XE, 0.02 * IN, Lx, W, 0, DECK, M.deck(), 4);
      for (let i = 0; i < N; i++) { const xa = XS + (XE - XS) * i / N, xb = XS + (XE - XS) * (i + 1) / N;
        cutPieces.push({ m: rslab(pl, xa, 0.02 * IN, xb, W, 0, DECK, M.deck(), 4), i }); }
    }
    // chimney
    const ch = new T3.Mesh(new T3.BoxGeometry(1.6, 3.2, 2.4), [mk.brick(), mk.brick(), mat('ct', { color: 0x30343A }), mk.brick(), mk.brick(), mk.brick()]);
    ch.position.set(XC + 0.8, YR - 0.1, 0); scene.add(ch);
    // slot state: cut pieces visible until their cut frame (slotdone = PRE means the slot is already open)
    const open0 = t.slotdone < 0;
    ticks.push(f => { for (const p of cutPieces) { const fc = ev(t.cut) ? t.cut + p.i * 2.2 : (open0 ? -1e9 : 1e9); p.m.visible = f < fc; } });
    // too narrow / too wide: red outlines of a wrong slot on the front side (overlay), then back to the right one
    const outl = (w, f0, f1) => oline([F.P(XS, w, DECK + 0.01), F.P(XE, w, DECK + 0.01), F.P(XE, 0, DECK + 0.01)], '#E7191F', 7, f0, 12, false, f1);
    if (ev(t.narrow)) { outl(wNarrow, t.narrow, t.wide); callout(F.P(3, wNarrow, DECK), 'Too narrow: attic can\'t breathe', -200, 230, t.narrow + 4, t.wide, true); }
    if (ev(t.wide)) { outl(wWide, t.wide, t.reset); oline([F.P(0.05, wWide, DECK + 0.01), F.P(XS, wWide, DECK + 0.01)], '#E7191F', 7, t.wide + 6, 10, false, t.reset);
      callout(F.P(1.2, wWide, DECK), 'Too wide / too close to the ends', -150, 230, t.wide + 4, t.reset, true); }
    if (ev(t.rain)) flow(F.P(0.6, 2.2, 0.9), F.P(0.6, 0.05, 0.1), F.en, t.rain, t.reset, 3, '#2F9BE0', 40);
    // hot moist air rising out of the slot
    if (ev(t.air) || t.air < 0) { const fa = Math.max(t.air, 0);
      for (const x of [1.5, 3.0, 4.5]) flow(V(x, YR - 0.6, 0), V(x, YR + 1.4, 0), V(0, 0, 1), fa, ev(t.narrow) ? t.narrow : 1e9, 2, '#FF8A3D', 50);
      callout(V(3.0, YR + 0.9, 0), 'Hot, moist attic air out', 140, -150, fa + 6, ev(t.narrow) ? t.narrow : (ev(t.chalk) ? t.chalk : 1e9)); }
    // chalk lines 1 in down each side
    if (ev(t.chalk)) { for (const pl of sides) oline([pl.P(0.0, W, DECK + 0.012), pl.P(Lx, W, DECK + 0.012)], '#FFFFFF', 4, t.chalk, 30, true);
      tag(F.P(2.2, W / 2, DECK + 0.02), '1"', t.chalk + 20, 1e9, '#FFD51E', 0, 46); tag(B.P(2.2, W / 2, DECK + 0.02), '1"', t.chalk + 26, 1e9, '#FFD51E', 0, -40);
      callout(F.P(4.0, W, DECK), 'Chalk 1" off the ridge, each side', 80, 220, t.chalk + 10, ev(t.rake) ? t.rake : 1e9); }
    if (ev(t.rake)) { oline([F.P(0, W * 1.8, DECK + 0.03), F.P(XS, W * 1.8, DECK + 0.03)], '#FFD51E', 7, t.rake, 12, false);
      tag(F.P(XS / 2, W * 1.8, DECK + 0.03), '6"', t.rake + 8, 1e9, '#FFD51E', 0, 40); callout(F.P(XS, 0, DECK), 'Start 6" from the rake', 120, 200, t.rake + 6, ev(t.chim) ? t.chim : 1e9); }
    if (ev(t.chim)) { oline([F.P(XE, W * 1.8, DECK + 0.03), F.P(XC, W * 1.8, DECK + 0.03)], '#FFD51E', 7, t.chim, 12, false);
      tag(F.P((XE + XC) / 2, W * 1.8, DECK + 0.03), '12"', t.chim + 8, 1e9, '#FFD51E', 0, 40); callout(F.P(XE, 0, DECK), 'Stop 12" short of chimneys', -120, 200, t.chim + 6, ev(t.depth) ? t.depth : 1e9); }
    // saw at deck depth, travelling along the cut
    if (ev(t.depth) || ev(t.cut)) {
      const saw = new T3.Group(), body = new T3.Mesh(new T3.BoxGeometry(0.75, 0.32, 0.5), mat('saw', { color: 0xF2B705, roughness: 0.5 })),
        blade = new T3.Mesh(new T3.CylinderGeometry(0.29, 0.29, 0.02, 40), mat('bl', { color: 0xC7CCD1, metalness: 0.1, roughness: 0.4 }));
      body.position.y = 0.3; blade.rotation.x = Math.PI / 2; blade.position.set(0, 0.05, 0.27); saw.add(body, blade);
      saw.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(F.ex, F.en, F.eu)); scene.add(saw);
      const f0 = ev(t.depth) ? t.depth : t.cut - 20, fc = ev(t.cut) ? t.cut : 1e9;
      ticks.push(f => { const k = ev(fc) ? A.p(f, fc, N * 2.2) : 0; const x = XS + (XE - XS) * k;
        saw.position.copy(F.P(x, W / 2, DECK + 0.02 + 0.3 * (1 - A.ease.outCubic(A.p(f, f0, 14)))));
        saw.visible = f >= f0 - 2 && (!ev(t.sweep) || f < t.sweep); });
      if (ev(t.depth)) callout(F.P(XS + 0.4, W, DECK + 0.4), 'Saw depth = deck only', 150, -170, t.depth + 6, ev(t.sweep) ? t.sweep : 1e9);
    }
    if (ev(t.sweep)) callout(F.P(3.0, W, DECK), 'Sweep the debris off', -120, 220, t.sweep + 4);
    camKeys([[0, { target: V(3.2, YR - 0.4, 0.5), r: 12.5, el: 34, az: 18 }],
      [ev(t.rake) ? t.rake - 4 : 1e9, { target: V(0.6, YR - 0.1, 0.4), r: 5.2, el: 40, az: 14 }],
      [ev(t.chim) ? t.chim - 4 : 1e9, { target: V(XE + 0.5, YR - 0.1, 0.4), r: 5.6, el: 40, az: 4 }],
      [ev(t.depth) ? t.depth - 8 : 1e9, { target: V(3.0, YR - 0.3, 0.6), r: 9.5, el: 36, az: 14 }]].filter(k => k[0] < 1e8));
  },

  // ---------------- 02 Box vent cut ----------------
  boxvent() { // hole between rafters ~2 ft below the ridge, sized to the vent opening; flange over the underlayment
    const t = T_({ vent: PRE, big: 1e9, rafter: 1e9, reset: 1e9, find: 1e9, mark: 1e9, trace: 1e9, cut: 1e9, trim: 1e9, set: 1e9, nfa: 1e9 });
    const SL = 7.2, X0 = -3.4, X1 = 3.4, OC = 16 / 12, HC = SL - 2.0, HS = 10 * IN, R = [-2, -1, 0, 1, 2].map(i => (i + 0.5) * OC);
    const pl = RP;
    for (const x of R) beam(pl.P(x, SL / 2, -0.24), pl.ex, pl.en, pl.eu, 0.125, 0.46, SL, mk.lumber());
    beam(V(0, SL * Math.sin(TH) - 0.2, DZ0 - SL * Math.cos(TH) - 0.05), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), X1 - X0, 0.6, 0.125, mk.lumber());   // ridge board
    darkUnder(pl, X0, 0.2, X1, SL - 0.2);
    const hx0 = -HS / 2, hx1 = HS / 2, hs0 = HC - HS / 2, hs1 = HC + HS / 2;
    // deck + underlayment around the hole (hole piece drops out at `cut`)
    const ring = (h, th, mf, tx) => [rslab(pl, X0, 0, X1, hs0, h, th, mf(), tx), rslab(pl, X0, hs1, X1, SL, h, th, mf(), tx),
      rslab(pl, X0, hs0, hx0, hs1, h, th, mf(), tx), rslab(pl, hx1, hs0, X1, hs1, h, th, mf(), tx)];
    ring(0, DECK, M.deck, 4); ring(DECK + 0.004, 0.008, M.syn, 4);
    const plug = [rslab(pl, hx0, hs0, hx1, hs1, 0, DECK, M.deck(), 4), rslab(pl, hx0, hs0, hx1, hs1, DECK + 0.004, 0.008, M.syn(), 4)];
    const vented = t.vent < 0 && !ev(t.cut);
    for (const p of plug) { if (vented) p.visible = false; else if (ev(t.cut)) show(p, -100, V(0, 0, 0), t.cut); }
    // box vent: flange 21 in square, hood 13 in, black
    const vg = new T3.Group(); const FS = 21 * IN, HB = 13 * IN, HH = 6 * IN;
    const fl = new T3.Mesh(new T3.BoxGeometry(FS, FS, 0.012), mk.boot()); fl.position.z = 0.006; vg.add(fl);
    const hood = new T3.Mesh(new T3.BoxGeometry(HB, HB, HH), mk.boot()); hood.position.z = HH / 2; vg.add(hood);
    const louver = new T3.Mesh(new T3.BoxGeometry(HB * 0.8, 0.02, HH * 0.55), mk.dark()); louver.position.set(0, -HB / 2 - 0.005, HH * 0.4); vg.add(louver);
    vg.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(pl.ex, pl.eu, pl.en)); vg.position.copy(pl.P(0, HC, DECK + 0.014)); scene.add(vg);
    const vf0 = ev(t.set) ? t.set : (t.vent < 0 ? -100 : 1e9);
    ticks.push(f => { const k = A.ease.outCubic(A.p(f, vf0, 20)); vg.visible = k > 0.01 && (vf0 < 0 || !ev(t.big) || f < t.big || f >= t.reset);
      vg.position.copy(pl.P(0, HC, DECK + 0.014 + (1 - k) * 1.5)); });
    if (t.vent < 0) callout(pl.P(0, HC, DECK + HH), 'Static box (turtle) vent', 170, -180, 6, ev(t.big) ? t.big : 1e9);
    // why: hole too big for the flange; a cut rafter
    if (ev(t.big)) { const B = 12 * IN, F2 = FS / 2;
      oline([pl.P(-B, HC - B, DECK + 0.02), pl.P(B, HC - B, DECK + 0.02), pl.P(B, HC + B, DECK + 0.02), pl.P(-B, HC + B, DECK + 0.02), pl.P(-B, HC - B, DECK + 0.02)], '#E7191F', 7, t.big, 16, false, t.reset);
      oline([pl.P(-F2, HC - F2, DECK + 0.03), pl.P(F2, HC - F2, DECK + 0.03), pl.P(F2, HC + F2, DECK + 0.03), pl.P(-F2, HC + F2, DECK + 0.03), pl.P(-F2, HC - F2, DECK + 0.03)], '#FFFFFF', 5, t.big + 10, 16, true, t.reset);
      callout(pl.P(B, HC, DECK), 'Hole too big: flange can\'t cover it', 160, -120, t.big + 8, ev(t.rafter) ? t.rafter : t.reset, true); }
    if (ev(t.rafter)) { const xr = R[3];
      oline([pl.P(xr - 0.5, HC - 0.5, DECK + 0.02), pl.P(xr + 0.5, HC - 0.5, DECK + 0.02), pl.P(xr + 0.5, HC + 0.5, DECK + 0.02), pl.P(xr - 0.5, HC + 0.5, DECK + 0.02), pl.P(xr - 0.5, HC - 0.5, DECK + 0.02)], '#E7191F', 7, t.rafter, 14, false, t.reset);
      oline([pl.P(xr, HC - 1.4, DECK + 0.02), pl.P(xr, HC + 1.4, DECK + 0.02)], '#E7191F', 6, t.rafter + 8, 12, true, t.reset);
      callout(pl.P(xr, HC + 0.5, DECK), 'Cut rafter = weaker framing', 150, -150, t.rafter + 10, t.reset, true); }
    // install: find rafters, mark centre 2 ft from the ridge, trace, cut, trim, set
    if (ev(t.find)) { R.forEach((x, i) => oline([pl.P(x, 0.2, DECK + 0.02), pl.P(x, SL - 0.1, DECK + 0.02)], '#1BBC9B', 5, t.find + i * 4, 22, true));
      callout(pl.P(R[0], 2.0, DECK), 'Find the rafters', -150, 160, t.find + 8, ev(t.mark) ? t.mark : 1e9); }
    if (ev(t.mark)) { oline([pl.P(0, SL, DECK + 0.03), pl.P(0, HC, DECK + 0.03)], '#FFD51E', 7, t.mark, 16, false);
      tag(pl.P(0, HC + 1.0, DECK + 0.03), '2 ft', t.mark + 10, 1e9, '#FFD51E', 60, 0);
      oline([pl.P(-0.12, HC, DECK + 0.03), pl.P(0.12, HC, DECK + 0.03)], '#FFD51E', 7, t.mark + 14, 6, false);
      callout(pl.P(0, HC, DECK), 'Vent centre ~2 ft down from the ridge', 170, 170, t.mark + 12, ev(t.trace) ? t.trace : 1e9); }
    if (ev(t.trace)) { const q = [[hx0, hs0], [hx1, hs0], [hx1, hs1], [hx0, hs1], [hx0, hs0]].map(([x, s]) => pl.P(x, s, DECK + 0.03));
      oline(q, '#FFFFFF', 5, t.trace, 24, false, ev(t.cut) ? t.cut + 30 : 1e9);
      callout(pl.P(hx1, HC, DECK), 'Trace the vent opening, between rafters', 170, -150, t.trace + 8, ev(t.cut) ? t.cut : 1e9); }
    if (ev(t.cut)) callout(pl.P(hx1, HC, DECK), 'Cut at deck depth only', 170, -150, t.cut + 4, ev(t.trim) ? t.trim : (ev(t.set) ? t.set : 1e9));
    if (ev(t.trim)) callout(pl.P(hx0, hs0, DECK), 'Underlayment trimmed back to the hole', -160, 180, t.trim + 4, ev(t.set) ? t.set + 40 : 1e9);
    if (ev(t.set)) callout(pl.P(FS / 2, HC + FS / 2, DECK + 0.02), 'Flange over the underlayment', 170, -160, t.set + 18);
    if (ev(t.nfa)) listPanel('Sizing', [['Hole = vent opening', t.nfa], ['Between rafters', t.nfa + 12], ['Total vent area meets', t.nfa + 24], ['the required net free area', t.nfa + 30]]);
    camKeys([[0, { target: pl.P(0, HC - 0.4, 0), r: 11, el: 42, az: 16 }],
      [ev(t.mark) ? t.mark - 4 : 1e9, { target: pl.P(0, HC + 0.4, 0), r: 8.5, el: 46, az: 10 }],
      [ev(t.cut) ? t.cut - 6 : 1e9, { target: pl.P(0, HC, 0), r: 6.0, el: 48, az: 14 }]].filter(k => k[0] < 1e8));
  },

  // ---------------- 03 Eave vent cut ----------------
  eaveslot() { // drip edge first; chalk 6.5 and 8 in up from the eave edge; cut between rafters at deck depth; 18 in+ underlayment, knife out the slot
    const t = T_({ drip: PRE, chalk: 1e9, saw: 1e9, cut: 1e9, under: 1e9, knife: 1e9, slotdone: 1e9, air: 1e9 });
    const S0 = 6.5 * IN, S1 = 8 * IN, SL = 3.2, X0 = -3.2, X1 = 3.2, OC = 16 / 12, R = [-2, -1, 0, 1, 2].map(i => i * OC);
    const pl = RP;
    for (const x of R) beam(pl.P(x, SL / 2 + 0.1, -0.24), pl.ex, pl.en, pl.eu, 0.125, 0.46, SL - 0.2, mk.lumber());
    darkUnder(pl, X0, 0.05, X1, SL);
    beam(V(0, -0.33, DZ0 - 0.07), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), X1 - X0 + 0.3, 0.62, 0.12, mk.fasciaM());
    // deck: below / above the slot, rafter bridges, bay pieces that drop out when cut
    rslab(pl, X0, 0, X1, S0, 0, DECK, M.deck(), 4); rslab(pl, X0, S1, X1, SL, 0, DECK, M.deck(), 4);
    const edges = [X0, ...R.flatMap(x => [x - 0.09, x + 0.09]), X1], bays = [];
    for (let i = 0; i < edges.length - 1; i++) { const m = rslab(pl, edges[i], S0, edges[i + 1], S1, 0, DECK, M.deck(), 4); if (i % 2 === 0) bays.push(m); }
    const fCut = ev(t.cut) ? t.cut : (t.slotdone < 0 ? -1e9 : 1e9);
    bays.forEach((m, i) => ticks.push(f => { m.visible = f < fCut + i * 8; }));
    // drip edge on the eave (first)
    const FL = 0.3, DH5 = DECK + 0.006;
    const de = strip([DP(X0, FL, DH5), DP(X0, 0, DH5), V(X0, -0.30, DZ0 + 0.035), V(X0, -0.38, DZ0 + 0.13)], DE, X1 - X0, mk.drip());
    if (t.drip >= 0) { show(de, t.drip, V(0, 1.0, 0.6)); callout(V(-1.5, -0.25, DZ0 + 0.06), 'Drip edge first', -150, 170, t.drip + 6, ev(t.chalk) ? t.chalk : 1e9); }
    // chalk lines
    if (ev(t.chalk)) { oline([pl.P(X0, S0, DECK + 0.012), pl.P(X1, S0, DECK + 0.012)], '#FFFFFF', 4, t.chalk, 24, true);
      oline([pl.P(X0, S1, DECK + 0.012), pl.P(X1, S1, DECK + 0.012)], '#FFFFFF', 4, t.chalk + 14, 24, true);
      tag(pl.P(X1 - 0.7, S0 / 2, DECK + 0.02), '6.5"', t.chalk + 16, ev(t.under) ? t.under : 1e9, '#FFD51E', 0, 0);
      oline([pl.P(X1 - 0.35, 0.01, DECK + 0.02), pl.P(X1 - 0.35, S0, DECK + 0.02)], '#FFD51E', 6, t.chalk + 10, 10, false, ev(t.under) ? t.under : 1e9);
      oline([pl.P(X1 - 0.12, 0.01, DECK + 0.02), pl.P(X1 - 0.12, S1, DECK + 0.02)], '#FFD51E', 6, t.chalk + 22, 10, false, ev(t.under) ? t.under : 1e9);
      tag(pl.P(X1 - 0.05, S1 + 0.35, DECK + 0.02), '8"', t.chalk + 28, ev(t.under) ? t.under : 1e9, '#FFD51E', 0, 0); }
    // saw + rafters
    if (ev(t.saw)) { R.forEach((x, i) => oline([pl.P(x, S1 + 0.05, DECK + 0.02), pl.P(x, SL - 0.1, DECK + 0.02)], '#1BBC9B', 5, t.saw + i * 3, 16, true, ev(t.under) ? t.under : 1e9));
      callout(pl.P(R[2] + 0.6, S1, DECK), 'Deck depth, between rafters', 160, -190, t.saw + 6, ev(t.under) ? t.under : 1e9); }
    // underlayment at least 18 in wide over the slot, then knifed open
    if (ev(t.under)) { const UW = 20 * IN;
      const u = [rslab(pl, X0, 0.02, X1, S0, DECK + 0.004, 0.008, M.syn(), 4), rslab(pl, X0, S1, X1, UW, DECK + 0.004, 0.008, M.syn(), 4)];
      const ub = []; for (let i = 0; i < edges.length - 1; i++) { const m = rslab(pl, edges[i], S0, edges[i + 1], S1, DECK + 0.004, 0.008, M.syn(), 4); if (i % 2 === 0) ub.push(m); else u.push(m); }
      [...u, ...ub].forEach(m => show(m, t.under, V(0, 1.2, 0)));
      ub.forEach((m, i) => ticks.push(f => { if (ev(t.knife) && f >= t.knife + i * 6) m.visible = false; }));
      oline([pl.P(X0 + 0.35, 0.02, DECK + 0.03), pl.P(X0 + 0.35, UW, DECK + 0.03)], '#FFD51E', 6, t.under + 16, 12, false);
      tag(pl.P(X0 + 0.35, UW / 2, DECK + 0.03), '18"+', t.under + 22, 1e9, '#FFD51E', 50, 0);
      callout(pl.P(0.5, UW, DECK), 'Underlayment at least 18" wide', 150, -170, t.under + 10, ev(t.knife) ? t.knife : 1e9);
      if (ev(t.knife)) callout(pl.P(R[2] + 0.6, (S0 + S1) / 2, DECK), 'Knife out the slot', 150, -170, t.knife + 4); }
    if (ev(t.air)) for (const x of [R[0] + 0.66, R[2] + 0.66]) flow(pl.P(x, (S0 + S1) / 2, -1.0), pl.P(x, (S0 + S1) / 2, 0.6), pl.en, t.air, 1e9, 2, '#2F9BE0', 45);
    camKeys([[0, { target: pl.P(0.4, 0.5, 0), r: 7.8, el: 38, az: 22 }],
      [ev(t.chalk) ? t.chalk - 4 : 1e9, { target: pl.P(1.6, 0.4, 0), r: 5.2, el: 42, az: 26 }],
      [ev(t.saw) ? t.saw - 6 : 1e9, { target: pl.P(0.4, 0.6, 0), r: 7.4, el: 40, az: 18 }]].filter(k => k[0] < 1e8));
  },

  // ---------------- attic airflow cross-section (01 What, 03 Why, 04 Why) ----------------
  airflow() {
    const t = T_({ intake: PRE, exhaust: PRE, stall: 1e9, p1: 1e9, p2: 1e9, p3: 1e9, p4: 1e9, p5: 1e9, insul: 1e9, ridgelabel: 1e9, eavelabel: 1e9 });
    const W = 7, H = 3.5, OV = 1.2, Z = 1.6, WH = 2.6;     // half width, rise, overhang, slice depth, wall height shown
    const s = Math.atan2(H, W), up = (x) => H * (1 - Math.abs(x) / W);
    // walls, ceiling, insulation, roof deck both sides with a ridge gap and soffit vents
    for (const sx of [-1, 1]) { beam(V(sx * (W - 0.15), -WH / 2, 0), V(0, 1, 0), V(1, 0, 0), V(0, 0, 1), WH, 0.3, Z, mk.wall());
      const L = Math.hypot(W + OV, H + OV * H / W) - 0.12, c = V(sx * (W + OV) / 2, (H - OV * H / W) / 2 + 0.06, 0);
      const dir = V(-sx * W, H, 0).normalize();
      beam(c.clone().add(V(sx * (-0.0), 0.0, 0)), dir, null, V(0, 0, 1), L, 0.1, Z, mk.deck());
      beam(c.clone().add(V(0, 0.09, 0)), dir, null, V(0, 0, 1), L, 0.06, Z, mk.shingle());
      beam(V(sx * (W + OV / 2), -0.5, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), OV, 0.05, Z, mk.fasciaM()); }   // soffit
    beam(V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), 2 * W - 0.3, 0.12, Z, mk.lumber());                // ceiling joists
    const ins = beam(V(0, 0.26, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), 2 * W - 1.2, 0.4, Z * 0.98, mk.insul());
    // attic air: intake at the soffits (blue), exhaust at the ridge (orange)
    const stall = ev(t.stall) ? t.stall : 1e9;
    for (const sx of [-1, 1]) {
      flow(V(sx * (W + 0.6), -0.9, 0.2), V(sx * (W - 0.6), 0.55, 0.2), V(0, 0, 1), Math.max(t.intake, 0), stall, 2, '#2F9BE0', 50);
      flow(V(sx * (W - 1.6), 0.9, 0.2), V(sx * 0.6, H - 0.7, 0.2), V(0, 0, 1), Math.max(t.intake, 0) + 12, stall, 3, '#2F9BE0', 70);
    }
    flow(V(0, H - 0.6, 0.2), V(0, H + 1.4, 0.2), V(0, 0, 1), Math.max(t.exhaust, 0), stall, 2, '#FF8A3D', 50);
    if (ev(t.eavelabel)) callout(V(-(W + 0.4), -0.6, 0), 'Intake low (eaves)', -60, 170, t.eavelabel, stall);
    if (ev(t.ridgelabel)) callout(V(0, H + 0.6, 0), 'Exhaust high (ridge)', 170, -120, t.ridgelabel, stall);
    if (t.intake < 0 && !ev(t.eavelabel)) callout(V(-(W + 0.4), -0.6, 0), 'Air in low', -60, 170, 8, stall);
    if (t.exhaust < 0 && !ev(t.ridgelabel)) callout(V(0, H + 0.6, 0), 'Hot air out the peak', 170, -120, 14, stall);
    // stalled: warm moist air hangs in the attic, condenses on the deck
    if (ev(t.stall)) {
      const hs = new T3.Shape(); hs.moveTo(-W + 1.0, 0.5); hs.lineTo(W - 1.0, 0.5); hs.lineTo(0, H - 0.35); hs.closePath();
      const haze = new T3.Mesh(new T3.ShapeGeometry(hs), mat('hz', { color: 0xE7191F, transparent: true, opacity: 0, depthWrite: false }));
      haze.position.set(0, 0, Z / 2 + 0.02); scene.add(haze);
      ticks.push(f => { haze.material.opacity = 0.22 * A.ease.outCubic(A.p(f, t.stall, 30)); });
      const drops = []; const r = A.rng(7);
      for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * (2 * W - 3); const d = new T3.Mesh(new T3.SphereGeometry(0.07, 12, 8), mat('dr', { color: 0x9FD3F5, roughness: 0.1, metalness: 0.2 }));
        d.position.set(x, up(x) - 0.1, (r() - 0.5) * Z * 0.8 + 0.1); d.scale.set(1, 1.4, 1); scene.add(d); drops.push(d); show(d, t.stall + 18 + i * 2, V(0, 0, 0)); }
      callout(V(-2.2, up(-2.2) - 0.1, Z / 2), 'Warm, moist air condenses', -120, -150, t.stall + 10, ev(t.p1) ? t.p1 : 1e9, true);
    }
    const items = [['Cooks the shingles', t.p1], ['Rots the deck', t.p2], ['Grows mold', t.p3], ['Ice dams', t.p4], ['Can void the warranty', t.p5]].filter(i => ev(i[1]));
    if (items.length) listPanel('Too little ventilation', items, 1e9, true);
    if (ev(t.insul)) { oline([V(-(W - 0.9), 0.5, Z / 2), V(-(W - 1.6), 1.05, Z / 2)], '#1BBC9B', 7, t.insul, 10, false);
      callout(V(-(W - 0.8), 0.45, Z / 2), 'Keep insulation clear of the airflow', -80, 200, t.insul + 4); }
    CAM = { target: V(0, 1.1, 0), r: 21, el: 12, az0: 6, az1: 12, push: 0.94 };
  },

  // ---------------- 04 ventilation math (graph, no 3D) ----------------
  ventmath() {
    const t = T_({ rule: 6, floor: 60, div: 120, mult: 180, split: 250, never: 1e9 });
    const prod = (window.__data && window.__data.video) === 'Production';
    document.getElementById('grid').style.opacity = 0.6;
    const root = document.createElement('div'); root.id = 'vm';
    root.innerHTML = `<style>
      #vm{position:absolute;inset:0;font-family:Poppins;font-weight:700;color:#fff;text-transform:uppercase}
      #vm .k{position:absolute;left:150px;top:96px;font-size:26px;letter-spacing:5px;color:#1BBC9B}
      #vm .rule{position:absolute;left:150px;top:140px;font-size:52px;letter-spacing:1.5px;text-shadow:0 3px 14px rgba(0,0,0,.5)}
      #vm .rule b{color:#FFD51E}
      #vm .floor{position:absolute;left:150px;top:300px;width:470px;height:300px;border:5px solid #fff;background:rgba(213,188,142,.22)}
      #vm .floor .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:repeating-linear-gradient(45deg,rgba(213,188,142,.55) 0 18px,rgba(213,188,142,.35) 18px 36px)}
      #vm .floor .lbl{position:absolute;left:0;right:0;top:96px;text-align:center;font-size:30px;letter-spacing:2px}
      #vm .floor .num{position:absolute;left:0;right:0;top:136px;text-align:center;font-size:58px;color:#FFD51E}
      #vm .eq{position:absolute;left:690px;font-size:46px;letter-spacing:1px;white-space:nowrap;text-shadow:0 3px 14px rgba(0,0,0,.5)}
      #vm .eq .y{color:#FFD51E}
      #vm .eq .s{font-size:26px;letter-spacing:3px;color:#1BBC9B;display:block;margin-bottom:4px}
      #vm .bars{position:absolute;left:1260px;top:300px;width:600px;height:400px}
      #vm .bar{position:absolute;bottom:0;width:230px;height:0;border-radius:8px 8px 0 0}
      #vm .bar .v{position:absolute;left:0;right:0;top:-62px;text-align:center;font-size:40px}
      #vm .bar .n{position:absolute;left:-30px;right:-30px;bottom:-80px;text-align:center;font-size:27px;letter-spacing:2px;line-height:1.25}
      #vm .axis{position:absolute;left:1230px;top:700px;width:660px;height:5px;background:#fff}
      #vm .never{position:absolute;left:150px;top:690px;font-size:34px;letter-spacing:1.5px;background:rgba(231,25,31,.92);padding:12px 26px;border-radius:6px}
    </style>
    <div class="k">Ventilation math</div>
    <div class="rule">1 sq ft of net free vent <b>per 150 sq ft</b> of attic floor</div>
    <div class="floor"><div class="fill"></div><div class="lbl">Attic floor</div><div class="num">1,500 sq ft</div></div>
    <div class="eq" style="top:330px"><span class="s">Step 1 - divide by 150</span>1,500 ÷ 150 = <span class="y">10 sq ft</span></div>
    <div class="eq" style="top:470px"><span class="s">${prod ? 'Step 2 - times 144' : 'Total ventilation'}</span>${prod ? '10 × 144 = <span class="y">1,440 sq in</span>' : '<span class="y">10 sq ft</span> net free area'}</div>
    <div class="bars"><div class="bar" style="left:40px;background:#2F9BE0"><div class="v">${prod ? '720 sq in' : '5 sq ft'}</div><div class="n">Intake<br>low (eaves)</div></div>
      <div class="bar" style="left:330px;background:#FF8A3D"><div class="v">${prod ? '720 sq in' : '5 sq ft'}</div><div class="n">Exhaust<br>high (ridge)</div></div></div>
    <div class="axis"></div>
    <div class="never">Never mix exhaust types in one attic</div>`;
    document.getElementById('labs').appendChild(root);
    const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
    const io = (el, f, f0) => { const k = A.ease.outCubic(A.p(f, f0, 14)); el.style.opacity = k; el.style.transform = `translateY(${(1 - k) * 24}px)`; };
    ticks.push(f => {
      io(q('.k'), f, t.rule - 4); io(q('.rule'), f, t.rule);
      io(q('.floor'), f, t.floor); q('.floor .fill').style.width = (100 * A.ease.inOutCubic(A.p(f, t.floor + 8, 30))) + '%';
      const eqs = qa('.eq'); io(eqs[0], f, t.div); io(eqs[1], f, t.mult);
      const b = qa('.bar'); b.forEach((e, i) => { e.style.height = (330 * A.ease.outCubic(A.p(f, t.split + i * 8, 30))) + 'px';
        e.querySelector('.v').style.opacity = A.p(f, t.split + 26 + i * 8, 10); e.querySelector('.n').style.opacity = A.p(f, t.split + i * 8, 12); });
      q('.axis').style.opacity = A.p(f, t.split - 6, 10);
      const nv = q('.never'); nv.style.opacity = ev(t.never) ? A.ease.outCubic(A.p(f, t.never, 12)) : 0;
    });
    CAM = { target: V(0, 0, 0), r: 20, el: 20, az0: 0, az1: 0, push: 1 };
  },

  // ---------------- pipe boots (05-12) ----------------
  boot() { buildBoot(T_({}), (window.__data && window.__data.mode) || 'tie'); },
});

// ===== pipe-boot roof: deck + underlayment + field shingle courses around a 3 in vent pipe =====
function buildBoot(T, mode) {
  const pl = RP, PX = 0, R0 = 1.75 / 12, FW = 12 * IN, FH = 14 * IN, RC = 2.6 * IN, CH = 6 * IN;   // pipe OD 3.5 in, flange 12 x 14, collar
  const NC = 9, X0 = -2.6, X1 = 2.6;
  // course k bottom edge at s = k * EXP. Course M covers the top 2/3 of the flange (2/3 rule).
  const M_ = 5, SB = M_ * EXP, FB = SB - FH / 3, FT = FB + FH, CS = FB + FH / 2;      // flange bottom/top, pipe centre
  const t = Object.assign({ deck: PRE, courses: PRE, below: PRE, boot: PRE, above: PRE, nails: PRE, water: 1e9 }, T);
  const L = k => DECK + 0.02 + k * 0.014 + (k >= M_ ? 0.05 : 0);   // lift of course k (later courses above earlier; room for the boot under course M_)
  const gap = mode === 'channel' ? 0.5 * IN : 0.5 * IN;
  sheetDeck();
  function sheetDeck() { rslab(pl, X0, 0, X1, 5.6, 0, DECK, M.deck(), 4); rslab(pl, X0, 0, X1, 5.6, DECK + 0.004, 0.008, M.syn(), 4); }
  // ellipse footprint of a vertical cylinder of radius r on the 6:12 plane
  const ell = r => ({ a: r, b: r / Math.cos(TH) });
  function courseShape(k, cut, x0 = X0, x1 = X1) {
    const s0 = k * EXP, s1 = s0 + SHH, sh = new T3.Shape();
    if (!cut) { return rectShape(x0, s0, x1, s1); }
    const { a, b } = ell(cut);
    if (CS - b > s0 && CS + b < s1) { const s = rectShape(x0, s0, x1, s1); const h = new T3.Path(); h.absellipse(PX, CS, a, b, 0, Math.PI * 2, false); s.holes.push(h); return s; }
    if (CS - b <= s0 && CS + b > s0) {   // notch from the bottom edge
      const th0 = Math.asin(Math.max(-1, Math.min(1, (s0 - CS) / b)));
      sh.moveTo(x0, s0); sh.lineTo(PX - a * Math.cos(th0), s0);
      const n = 40; for (let i = 0; i <= n; i++) { const th = Math.PI - th0 - (Math.PI - 2 * th0) * i / n; sh.lineTo(PX + a * Math.cos(th), CS + b * Math.sin(th)); }
      sh.lineTo(x1, s0); sh.lineTo(x1, s1); sh.lineTo(x0, s1); sh.closePath(); return sh;
    }
    return rectShape(x0, s0, x1, s1);
  }
  const fieldUV = (k) => [1 / SHL, 1 / SHH, (k % 2) * 0.5 + 0.13 * k, -k * EXP / SHH];
  const courses = [];
  function course(k, cut, f0, f1 = 1e9, extra = 0) {
    const m = slab(pl, courseShape(k, cut), L(k) + extra, 0.012, M.field(), fieldUV(k));
    courses.push(m); if (f0 >= 0 || f1 < 1e8) show(m, f0 < 0 ? -100 : f0, pl.en.clone().multiplyScalar(0.9), f1); return m;
  }
  // ---- the boot (group in plane-local coords: x, s, h) ----
  function makeBoot(kind = 'rubber') {
    const g = new T3.Group(), inner = new T3.Group(); g.add(inner);
    const fm = kind === 'galv' ? mk.galv() : mk.boot();
    const fl = new T3.Mesh(new T3.BoxGeometry(FW, FH, 0.012), fm); fl.position.z = 0.006; inner.add(fl);
    // collar: vertical (world) cone, base buried slightly under the flange on the uphill side
    const upL = V(0, Math.sin(TH), Math.cos(TH));
    const cm = kind === 'galv' ? mk.galv() : kind === 'silicone' ? mk.silicone() : mk.rubber();
    const cg = new T3.CylinderGeometry(R0 + 0.012, RC, CH, 40, 1, true); const col = new T3.Mesh(cg, cm);
    col.quaternion.setFromUnitVectors(V(0, 1, 0), upL); col.position.copy(upL.clone().multiplyScalar(CH / 2 - RC * Math.tan(TH) - 0.004)); inner.add(col);
    const ringTop = new T3.Mesh(new T3.TorusGeometry(R0 + 0.014, 0.012, 8, 40), cm); ringTop.quaternion.setFromUnitVectors(V(0, 0, 1), upL);
    ringTop.position.copy(upL.clone().multiplyScalar(CH - RC * Math.tan(TH) - 0.004)); inner.add(ringTop);
    g.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(pl.ex, pl.eu, pl.en)); scene.add(g);
    g.userData = { inner, fl, col, upL }; return g;
  }
  const pipe = new T3.Mesh(new T3.CylinderGeometry(R0, R0, 1.7, 40), mk.pipe()); pipe.position.copy(pl.P(PX, CS, 0)).add(V(0, 0.3, 0)); scene.add(pipe);
  const bootLift = k => L(k) + 0.013;
  const bootAt = (g, lift) => g.position.copy(pl.P(PX, CS, lift));
  const nailAt = (x, s, k, f0) => { const m = new T3.Mesh(new T3.CylinderGeometry(0.032, 0.032, 0.008, 20), mat('nh5', { color: 0xC7CCD1, metalness: 0.6, roughness: 0.35 }));
    m.position.copy(pl.P(x, s, bootLift(k) + 0.016)); m.quaternion.setFromUnitVectors(V(0, 1, 0), pl.en); scene.add(m); pops.push({ mesh: m, f0 }); return m; };
  const ne = (x, s) => pl.P(x, s, 0);

  if (mode === 'types') { typesScene(); return; }
  if (mode === 'size') { sizeScene(); return; }
  if (mode === 'usealant') { usealantScene(); return; }

  // ---- layered roof around the pipe ----
  const kb = M_ - 1;                                      // the course the flange bottom lies on
  for (let k = 0; k < M_; k++) course(k, k >= M_ - 2 ? R0 + 0.006 : 0, k >= M_ - 2 ? t.below : t.courses);
  const boot = makeBoot();
  const onTop = mode === 'wrong';
  const bl = onTop ? L(M_ + 1) + 0.013 : bootLift(kb);
  bootAt(boot, bl);
  if (t.boot >= 0) { const p0 = pl.P(PX, CS, bl).clone(); boot.visible = false;
    ticks.push(f => { const k = A.ease.outCubic(A.p(f, t.boot, 28)); boot.visible = k > 0.01; boot.position.copy(p0).add(pl.eu.clone().multiplyScalar((1 - k) * 0.0)).add(UPV.clone().multiplyScalar((1 - k) * 2.2)); }); }
  // nails: two top corners + top edge, within 1 in of the upper edge (under the next course)
  const nailS = FT - 0.75 * IN, nailsX = [-FW / 2 + 0.7 * IN, -FW / 6, FW / 6, FW / 2 - 0.7 * IN];
  if (mode !== 'wrong') nailsX.forEach((x, i) => nailAt(x, nailS, kb, t.nails < 0 ? -100 : t.nails + i * 6));
  // courses above: M_ (covers the top 2/3) and up
  const cutR = mode === 'channel' && ev(t.tight) && !ev(t.gap) ? RC + 0.06 * IN : RC + gap;
  for (let k = M_; k < NC; k++) {
    if (onTop) course(k, k === M_ ? 0 : 0, t.above, 1e9, k === M_ ? 0 : 0);
    else if (mode === 'channel') { // tight version first (red-outlined), then the proper 1/2 in channel
      if (ev(t.tight)) { const c1 = slab(pl, courseShape(k, RC + 0.05 * IN), L(k), 0.012, M.field(), fieldUV(k)); show(c1, -100, V(0, 0, 0), t.gap); }
      const c2 = slab(pl, courseShape(k, RC + gap), L(k), 0.012, M.field(), fieldUV(k)); if (ev(t.tight)) show(c2, t.gap, V(0, 0, 0)); else show(c2, t.above < 0 ? -100 : t.above, pl.en.clone().multiplyScalar(0.9));
    } else course(k, RC + gap, t.above);
  }
  const callEnd = 1e9;
  // ---- per-mode annotations ----
  const P = (x, s, h = 0.1) => pl.P(x, s, h);
  if (mode === 'tie' || mode === 'wrong') {
    if (ev(t.water)) { const c = onTop ? '#E7191F' : '#2F9BE0';
      flow(P(-0.75, 4.1, 0.25), P(-0.75, FT + 0.05, 0.2), pl.en, t.water, 1e9, 2, '#2F9BE0', 45);
      if (onTop) { flow(P(-0.25, FT + 0.12, 0.18), P(-0.25, FB + 0.2, 0.02), pl.en, t.water + 18, 1e9, 2, '#E7191F', 45);
        callout(P(-0.25, FT, 0.05), 'Water runs under the flange', -170, -170, t.water + 14, 1e9, true); }
      else { flow(P(0.38, 3.6, 0.25), P(0.38, FB - 0.05, 0.2), pl.en, t.water + 10, 1e9, 2, c, 45); flow(P(0.38, FB - 0.1, 0.22), P(0.38, 0.6, 0.2), pl.en, t.water + 20, 1e9, 2, c, 45);
        if (ev(t.wlabel)) callout(P(0.38, FB, 0.05), 'Shingle > flange > shingle', 190, 120, t.wlabel); }
    }
    if (onTop) callout(P(FW / 2, FT - 0.1, 0.05), 'Flange on top of the course above', 200, -150, t.boot >= 0 ? t.boot + 20 : 8, 1e9, true);
    if (ev(t.lbl1)) callout(P(-FW / 2 + 0.05, FB + 0.08, 0.03), 'Lower edge on the course below', -170, 150, t.lbl1, ev(t.lbl2) ? 1e9 : 1e9);
    if (ev(t.lbl2)) callout(P(FW / 2 - 0.05, FT - 0.25, 0.05), 'Upper flange under the course above', 190, -160, t.lbl2);
    if (ev(t.cement)) { const { a, b } = ell(RC + gap); const pts = [];
      const th0 = Math.asin((SB - CS) / b); for (let i = 0; i <= 30; i++) { const th = Math.PI - th0 - (Math.PI - 2 * th0) * i / 30; pts.push(pl.P(PX + a * Math.cos(th), CS + b * Math.sin(th), L(M_) + 0.016)); }
      oline(pts, '#141414', 9, t.cement, 24, false); callout(P(a, SB + 0.05, 0.05), 'Bed cut edges in roof cement', 190, -150, t.cement + 10); }
  }
  if (mode === 'nail' || mode === 'tie') {
    if (ev(t.nlabel)) callout(P(FW / 2 - 0.06, nailS, 0.03), 'Top corners + top edge', 190, -150, t.nlabel, ev(t.inch) ? t.inch : 1e9);
    if (ev(t.inch)) { oline([P(FW / 2 + 0.08, FT, 0.05), P(FW / 2 + 0.08, nailS, 0.05)], '#FFD51E', 6, t.inch, 8, false);
      tag(P(FW / 2 + 0.25, FT - 0.04, 0.05), 'within 1"', t.inch + 6, 1e9, '#FFD51E', 70, 0); }
  }
  if (mode === 'nail') {
    if (ev(t.bad)) { const p = P(0.18, FB + 0.16, 0.0); const n = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, 0.03, 16), mk.bad());
      n.position.copy(pl.P(0.18, FB + 0.16, bootLift(kb) + 0.02)); n.quaternion.setFromUnitVectors(V(0, 1, 0), pl.en); scene.add(n); show(n, t.bad, V(0, 0, 0), ev(t.badEnd) ? t.badEnd : 1e9);
      flow(P(0.18, FT - 0.1, 0.3), P(0.18, FB + 0.2, 0.12), pl.en, t.bad + 10, ev(t.badEnd) ? t.badEnd : 1e9, 2, '#2F9BE0', 40);
      xMark(pl.P(0.18, FB + 0.16, bootLift(kb) + 0.03), pl.en, pl.ex, t.bad + 24, ev(t.badEnd) ? t.badEnd : 1e9, 0.13);
      callout(p, 'Nail in the water path = leak', 180, 150, t.bad + 16, ev(t.badEnd) ? t.badEnd : 1e9, true); }
    if (ev(t.flat)) callout(P(-FW / 2, CS - 0.1, 0.03), 'Press the flange flat', -180, 150, t.flat, ev(t.nlabel) ? t.nlabel : 1e9);
    if (ev(t.flush)) callout(P(-FW / 2 + 0.06, nailS, 0.03), 'Nails flush', -180, -150, t.flush);
  }
  if (mode === 'third') {
    const xb = -FW / 2 - 0.12, y2 = SB, z = L(NC) + 0.05;
    if (ev(t.br)) { oline([pl.P(xb, FT, z), pl.P(xb - 0.1, FT, z), pl.P(xb - 0.1, y2 + 0.01, z), pl.P(xb, y2 + 0.01, z)], '#1BBC9B', 7, t.br, 16, false);
      tag(pl.P(xb - 0.12, (FT + y2) / 2, z), '2/3 under', t.br + 10, 1e9, '#1BBC9B', -95, 0);
      oline([pl.P(xb, y2 - 0.01, z), pl.P(xb - 0.1, y2 - 0.01, z), pl.P(xb - 0.1, FB, z), pl.P(xb, FB, z)], '#FFD51E', 7, t.br + 22, 12, false);
      tag(pl.P(xb - 0.12, (FB + y2) / 2, z), '1/3 exposed', t.br + 30, 1e9, '#FFD51E', -110, 0); }
    if (ev(t.ghost)) { oline([pl.P(-FW / 2, FB, z), pl.P(FW / 2, FB, z), pl.P(FW / 2, FT, z), pl.P(-FW / 2, FT, z), pl.P(-FW / 2, FB, z)], '#FFFFFF', 4, t.ghost, 20, true, ev(t.ghostEnd) ? t.ghostEnd : 1e9);
      callout(pl.P(FW / 2, FT - 0.1, z), 'Flange under the shingles', 200, -150, t.ghost + 10, ev(t.ghostEnd) ? t.ghostEnd : 1e9); }
    if (ev(t.water)) { flow(P(0.42, 3.9, 0.25), P(0.42, FB - 0.05, 0.2), pl.en, t.water, 1e9, 2, '#2F9BE0', 45); flow(P(0.42, FB - 0.1, 0.22), P(0.42, 0.6, 0.2), pl.en, t.water + 20, 1e9, 2, '#2F9BE0', 45); }
    if (ev(t.adjust)) callout(pl.P(0, SB, z), 'Adjust the cut above or shift the course', 200, 140, t.adjust);
  }
  if (mode === 'shiner') {
    const sx = [-0.3, 0.3], f1 = ev(t.pull) ? t.pull : 1e9;
    if (ev(t.shiner)) { sx.forEach((x, i) => { const n = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, 0.03, 16), mat('sh5', { color: 0xC7CCD1, metalness: 0.75, roughness: 0.3 }));
        n.position.copy(pl.P(x, FB + 0.15, bootLift(kb) + 0.02)); n.quaternion.setFromUnitVectors(V(0, 1, 0), pl.en); scene.add(n); show(n, t.shiner + i * 6, V(0, 0, 0), f1);
        if (!ev(t.pull) || true) { const ring = new T3.Mesh(new T3.TorusGeometry(0.11, 0.014, 8, 30), mk.bad()); ring.position.copy(n.position).add(pl.en.clone().multiplyScalar(0.01));
          ring.quaternion.setFromUnitVectors(V(0, 0, 1), pl.en); scene.add(ring); show(ring, t.shiner + 8 + i * 6, V(0, 0, 0), f1); } });
      callout(P(0.3, FB + 0.15, 0.03), 'Shiners: exposed nail heads', 200, 150, t.shiner + 10, ev(t.hole) ? t.hole : f1, true); }
    if (ev(t.hole)) { flow(P(-0.3, FT + 0.3, 0.35), P(-0.3, FB + 0.18, 0.05), pl.en, t.hole, f1, 2, '#2F9BE0', 40);
      callout(P(-0.3, FB + 0.15, 0.03), 'Every exposed nail is a hole', -200, 150, t.hole + 8, f1, true); }
    if (ev(t.pull)) callout(P(0, FB + 0.15, 0.03), 'Pull them, patch the holes', 200, 150, t.pull + 6, ev(t.cement) ? t.cement : 1e9);
    if (ev(t.cement)) { const blob = new T3.Mesh(new T3.SphereGeometry(0.11, 20, 12), mk.cement()); blob.scale.set(1, 1, 0.35);
      blob.position.copy(pl.P(0.3, FB + 0.15, bootLift(kb) + 0.02)); blob.quaternion.setFromUnitVectors(V(0, 0, 1), pl.en); scene.add(blob); show(blob, t.cement, V(0, 0, 0));
      callout(P(0.3, FB + 0.15, 0.03), 'Can\'t avoid it? Cover the head fully', 200, 150, t.cement + 8); }
    if (ev(t.zero)) callout(P(FW / 2 - 0.06, nailS, 0.03), 'Zero exposed nails: nail under the next course', 190, -160, t.zero);
  }
  if (mode === 'channel') {
    const { a, b } = ell(RC + gap);
    if (ev(t.tight)) { callout(P(a, SB + 0.03, 0.05), 'Tight to the collar: traps debris', 190, -150, t.tight + 8, t.gap, true);
      const r = A.rng(3); for (let i = 0; i < 9; i++) { const ang = Math.PI * (0.15 + 0.7 * r()); const d = new T3.Mesh(new T3.BoxGeometry(0.05, 0.03, 0.02), mat('deb', { color: 0x6B4E2E }));
        d.position.copy(pl.P(PX + (RC + 0.02) * Math.cos(ang), CS + (RC + 0.02) / Math.cos(TH) * Math.sin(ang), L(M_) + 0.02)); d.rotation.z = r() * 3; scene.add(d); show(d, t.tight + 10 + i * 3, V(0, 0, 0), t.gap); } }
    if (ev(t.gap)) { tag(pl.P(PX + a + 0.02, CS + 0.04, L(M_) + 0.03), '1/2"', t.gap + 10, 1e9, '#FFD51E', 70, 0);
      callout(P(-a, SB + 0.03, 0.05), 'About 1/2" around the collar', -190, -150, t.gap + 14, ev(t.free) ? t.free : 1e9); }
    if (ev(t.mark)) { const pts = []; for (let i = 0; i <= 36; i++) { const th = Math.PI * 2 * i / 36; pts.push(pl.P(PX + a * Math.cos(th), CS + b * Math.sin(th), L(M_) + 0.03)); }
      oline(pts, '#FFFFFF', 4, t.mark, 24, true, ev(t.gap) ? t.gap + 20 : 1e9); callout(P(a, CS, 0.05), 'Mark around the collar', 190, -150, t.mark + 6, ev(t.gap) ? t.gap : 1e9); }
    if (ev(t.water)) { flow(P(-0.05, 3.9, 0.3), P(-a - 0.02, CS + 0.05, 0.15), pl.en, t.water, 1e9, 2, '#2F9BE0', 40); flow(P(-a - 0.02, CS, 0.15), P(-a - 0.02, FB - 0.1, 0.12), pl.en, t.water + 14, 1e9, 2, '#2F9BE0', 40); }
    if (ev(t.rest)) callout(P(a * 0.6, SB - 0.03, 0.03), 'Cut edge rests on the flange', 190, 150, t.rest);
    if (ev(t.free)) callout(P(-a, SB + 0.03, 0.05), 'Keep the gap free of sealant and nails', -190, -150, t.free);
  }
  const camR = { channel: 2.9, nail: 3.6, third: 4.4, shiner: 3.6 }[mode] || 4.2;
  camKeys([[0, { target: pl.P(0, CS + 0.05, 0.1), r: camR, el: 38, az: 16 }]]);

  // ---------------- 05 types of boots ----------------
  function typesScene() {
    pipe.visible = false; courses.forEach(c => c.visible = false);
    const kinds = [['rubber', 'Rubber collar', t.l1], ['silicone', 'Silicone collar', t.l2], ['galv', 'Galvanized', t.l3], ['split', 'Split boot', t.l4]];
    const xs = [-1.95, -0.65, 0.65, 1.95], sC = 2.6;
    for (let k = 0; k < 8; k++) slab(pl, rectShape(X0, k * EXP, X1, k * EXP + SHH), L(k), 0.012, M.field(), fieldUV(k));
    const boots = kinds.map(([kind, label, f0], i) => {
      const g = makeBoot(kind === 'split' ? 'rubber' : kind); g.position.copy(pl.P(xs[i], sC, L(8) + 0.013));
      const p = new T3.Mesh(new T3.CylinderGeometry(R0, R0, 1.6, 32), mk.pipe()); p.position.copy(pl.P(xs[i], sC, 0)).add(V(0, 0.45, 0)); scene.add(p);
      const fa = ev(f0) || f0 < 0 ? Math.max(f0, -100) : -100;
      show(g.userData.fl, fa, V(0, 0, 0.6)); show(g.userData.col, fa, V(0, 0, 0.6));
      callout(pl.P(xs[i], sC + 0.35, L(8) + 0.5), label, i < 2 ? -40 : 40, -190 - (i % 2) * 70, ev(f0) ? f0 + 4 : 10, ev(t.crack) ? t.crack : 1e9);
      return g;
    });
    // split boot: a seam down the flange and collar
    oline([pl.P(xs[3], sC - FH / 2, L(8) + 0.03), pl.P(xs[3], sC + FH / 2, L(8) + 0.03)], '#B9C2CA', 4, ev(t.l4) ? t.l4 + 6 : 12, 10, false);
    if (ev(t.crack)) { const g = boots[0], c = pl.P(xs[0], sC, L(8) + 0.013);
      for (const [dx, a0] of [[-1, 0.5], [1, 2.1], [0, 1.2]]) { const pts = []; for (let i = 0; i < 5; i++) pts.push(c.clone().add(UPV.clone().multiplyScalar(0.06 + i * 0.07)).add(V(Math.cos(a0 + i * 0.5) * (RC - i * 0.022) + dx * 0.004, 0, Math.sin(a0 + i * 0.5) * (RC - i * 0.022))));
        oline(pts, '#E7191F', 5, t.crack + 4, 14, false); }
      callout(c.clone().add(UPV.clone().multiplyScalar(0.25)), 'Cracked collar: #1 cause of pipe leaks', 160, -200, t.crack + 8, 1e9, true); }
    if (ev(t.sun)) callout(pl.P(xs[0], sC, L(8) + 0.3), 'Sun and heat: rubber fails first', -60, -230, t.sun, ev(t.crack) ? t.crack : 1e9, true);
    if (ev(t.splitcam)) { callout(pl.P(xs[3], sC, L(8) + 0.3), 'Split boot opens and clasps around the mast', -60, -220, t.splitcam + 10);
      callout(pl.P(xs[3], sC - FH / 2, L(8) + 0.02), 'Power stays connected', 120, 170, t.splitcam + 60); }
    camKeys([[0, { target: pl.P(0, sC + 0.3, 0), r: 7.4, el: 40, az: 6 }],
      [ev(t.crack) ? t.crack - 6 : 1e9, { target: pl.P(xs[0], sC + 0.2, 0.3), r: 3.6, el: 32, az: 10 }],
      [ev(t.splitcam) ? t.splitcam : 1e9, { target: pl.P(xs[3], sC + 0.2, 0.3), r: 3.8, el: 34, az: -8 }]].filter(k => k[0] < 1e8));
  }
  // ---------------- 06 sizing ----------------
  function sizeScene() {
    for (let k = 0; k < NC; k++) course(k, k >= M_ - 2 ? R0 + 0.006 : 0, -100);
    const boot = makeBoot(); bootAt(boot, L(NC) + 0.013);
    const c0 = pl.P(PX, CS, L(NC) + 0.013); const col = boot.userData.col;
    // collar radius morph: match -> oversize -> undersize -> match
    const top0 = R0 + 0.012;
    ticks.push(f => { let r = top0, torn = 0;
      if (ev(t.over) && f >= t.over && (!ev(t.under) || f < t.under)) r = top0 + 0.12 * A.ease.outCubic(A.p(f, t.over, 16));
      if (ev(t.under) && f >= t.under && (!ev(t.match) || f < t.match)) { r = top0; torn = A.p(f, t.under, 16); }
      col.geometry.dispose(); col.geometry = new T3.CylinderGeometry(r, RC + (r - top0), CH, 40, 1, true);
      boot.userData.inner.children[2].visible = r === top0; });
    if (ev(t.grip)) callout(c0.clone().add(UPV.clone().multiplyScalar(0.48)), 'Rubber grips the pipe', 170, -170, t.grip, ev(t.over) ? t.over : 1e9);
    if (ev(t.over)) { const ring = new T3.Mesh(new T3.TorusGeometry(R0 + 0.07, 0.05, 10, 40), mat('gp', { color: 0xE7191F, transparent: true, opacity: 0.7 }));
      ring.position.copy(c0).add(UPV.clone().multiplyScalar(CH - RC * Math.tan(TH))); ring.rotation.x = Math.PI / 2; scene.add(ring); show(ring, t.over + 12, V(0, 0, 0), ev(t.under) ? t.under : 1e9);
      callout(ring.position, 'Oversize collar: gap', 170, -160, t.over + 14, ev(t.under) ? t.under : 1e9, true); }
    if (ev(t.under)) { const ct = c0.clone().add(UPV.clone().multiplyScalar(CH - RC * Math.tan(TH)));
      for (const a0 of [0.3, 1.9, 3.6]) oline([ct.clone().add(V(Math.cos(a0) * (R0 + 0.01), 0, Math.sin(a0) * (R0 + 0.01))), ct.clone().add(V(Math.cos(a0) * (R0 + 0.03), -0.18, Math.sin(a0) * (R0 + 0.03)))], '#E7191F', 6, t.under + 6, 10, false, ev(t.match) ? t.match : 1e9);
      callout(ct, ev(t.force) ? 'Never force a small collar on' : 'Undersize collar: tears', 170, -160, t.under + 10, ev(t.match) ? t.match : 1e9, true); }
    if (ev(t.nosealant)) callout(c0, 'No sealant to fill gaps', -190, 150, t.nosealant, 1e9, true);
    const sizes = [['1 1/2"', t.s1], ['2"', t.s2], ['3"', t.s3], ['4"', t.s4]].filter(s => ev(s[1]));
    sizes.forEach(([lab, f0], i) => tag(pl.P(PX, CS, 0).add(V(0, 1.75, 0)), lab, f0, i < sizes.length - 1 ? sizes[i + 1][1] : (ev(t.print) ? t.print + 60 : 1e9), '#FFD51E', 140, 0));
    if (ev(t.print)) callout(c0.clone().add(V(0, 0.05, 0)), 'Match the size printed on the boot', -190, 150, t.print);
    if (ev(t.stamp)) callout(pl.P(PX, CS, 0).add(V(0, 1.4, 0)), 'Read the nominal size off the pipe stamp', 170, -150, t.stamp, ev(t.grip) ? t.grip : 1e9);
    if (ev(t.note)) listPanel('Before ordering', [['Note every pipe size', t.note]]);
    camKeys([[0, { target: pl.P(0, CS, 0).add(V(0, 0.45, 0)), r: 4.4, el: 30, az: 14 }]]);
  }
  // ---------------- 12 U sealant: bead on the flange underside, then set ----------------
  function usealantScene() {
    for (let k = 0; k < M_; k++) course(k, k >= M_ - 2 ? R0 + 0.006 : 0, -100);
    const boot = makeBoot(); const inner = boot.userData.inner; const final = pl.P(PX, CS, bootLift(M_ - 1));
    // bead (asphalt roof cement) ~1 in in from the top and sides, bottom open; drawn on the underside (z = 0)
    const ins = 1 * IN, path = new T3.CurvePath();
    const pA = V(-FW / 2 + ins, -FH / 2 + 1.2 * IN, -0.012), pB = V(-FW / 2 + ins, FH / 2 - ins, -0.012), pC = V(FW / 2 - ins, FH / 2 - ins, -0.012), pD = V(FW / 2 - ins, -FH / 2 + 1.2 * IN, -0.012);
    path.add(new T3.LineCurve3(pA, pB)); path.add(new T3.LineCurve3(pB, pC)); path.add(new T3.LineCurve3(pC, pD));
    const tube = new T3.Mesh(new T3.TubeGeometry(path, 200, 0.022, 10, false), mk.cement()); inner.add(tube);
    const nIdx = tube.geometry.index.count;
    const fBead = ev(t.bead) ? t.bead : -100, fSet = ev(t.set) ? t.set : 1e9;
    // pose: hovering flipped (underside up) beside the pipe, then flips over and drops onto the pipe
    const hover = pl.P(PX + 1.05, CS - 0.15, 0.9);
    ticks.push(f => { const kd = A.ease.inOutCubic(A.p(f, fSet, 34)), kf = A.ease.inOutCubic(A.p(f, fSet, 22));
      inner.rotation.y = Math.PI * (1 - kf); boot.position.copy(hover.clone().lerp(final, kd));
      const kb = A.p(f, fBead, 40); tube.geometry.setDrawRange(0, Math.floor(nIdx * kb / 6) * 6); tube.visible = kb > 0; });
    if (ev(t.u)) { callout(hover.clone().add(pl.eu.clone().multiplyScalar(FH / 2 - ins)), 'U-shaped bead: top + both sides', 170, -170, t.u, fSet); }
    if (ev(t.open)) { tag(hover.clone().add(pl.eu.clone().multiplyScalar(-FH / 2 - 0.12)), 'Bottom open', t.open, fSet, '#FFD51E'); }
    if (ev(t.inch)) tag(hover.clone().add(pl.eu.clone().multiplyScalar(FH / 2)).add(pl.ex.clone().multiplyScalar(-0.35)), '~1" in', t.inch, fSet, '#FFD51E');
    if (ev(t.wind)) { flow(pl.P(PX - 0.9, CS + 0.9, 0.95), pl.P(PX - 0.05, CS + 0.2, 0.92), pl.en, t.wind, ev(t.drain) ? t.drain : fSet, 2, '#2F9BE0', 40);
      callout(hover.clone().add(pl.eu.clone().multiplyScalar(FH / 2)), 'Seals where wind-driven rain pushes in', -60, -200, t.wind + 6, ev(t.drain) ? t.drain : fSet); }
    if (ev(t.drain)) { flow(hover.clone().add(pl.eu.clone().multiplyScalar(0.1)), hover.clone().add(pl.eu.clone().multiplyScalar(-FH / 2 - 0.35)), pl.en, t.drain, fSet, 2, '#2F9BE0', 40);
      callout(hover.clone().add(pl.eu.clone().multiplyScalar(-FH / 2)), 'Open bottom lets water drain out', 170, 160, t.drain + 6, fSet); }
    if (ev(t.press)) callout(final, 'Press down, nail the upper flange', 190, -160, t.press);
    const nailS = FT - 0.75 * IN; if (ev(t.nails)) [-FW / 2 + 0.7 * IN, -FW / 6, FW / 6, FW / 2 - 0.7 * IN].forEach((x, i) => nailAt(x, nailS, M_ - 1, t.nails + i * 5));
    camKeys([[0, { target: pl.P(PX + 0.6, CS, 0.5), r: 4.6, el: 52, az: 10 }],
      [ev(t.set) ? t.set - 4 : 1e9, { target: pl.P(PX + 0.2, CS, 0.2), r: 4.8, el: 50, az: 12 }]].filter(k => k[0] < 1e8));
  }
}
})();
