/* ======== 07 Chimney and Counter Flashings (2026-11-30) ========
   Loaded after template.html + scenes-04/05/06 (uses template helpers: sheet, strip, beam, spike, callout, oline, flow,
   tri, T_, ticks, TEX (incl. TEX.field from 04), mat, mk, DE/DV/DN/DP, DECK, DTH, project, cam, scene).
   Own IIFE, own helpers (copies of the 06 ones) - nothing shared is changed.
   Materials match the 07 job footage: black painted step / apron / counter flashing on the training roof, bare
   galvanized counter flashing on the brick jobs, red-brown brick, grey mortar sealant, black ice & water shield,
   light-grey laminated field shingles, OSB deck.  Units: feet, 6:12 roof (eave at s = 0, s up the slope).
   Scenes (events in data.t, VO-timed; anything not given stays off):
     chimney   - brick chimney on the slope: front apron wrapped round both front corners (4" on the roof, 12" up
                 the face, ears nailed to the deck), step flashing up both sides, cricket at the back (frame, deck,
                 IWS, metal, shingles), cricket valleys, peak cuts, counter flashing in stepped reglets, sealant,
                 water, 30" rule.  data.view: front | side | back | peak | top | wide
     cfwall    - one wall running up the slope with step flashing; brick (stepped reglet counter flashing),
                 stucco (surface-mount counter flashing, washer screws, sealant bead) or siding (siding 2" over);
                 kick out at the bottom with the counter flashing / siding notched round the wing; end fold.
     cfprofile - cut-away section through a wall at the roof: base flashing, counter flashing with a lip in a
                 1" reglet, wedge, urethane fill, 4" lap, hemmed drip bent away (gap); data.mount 'surface' =
                 flat on stucco with a washer screw and a sealant bead on top.
     cfcorner  - counter flashing round a chimney corner: butt joint (bad), exterior corner V-notch + fold,
                 interior corner cut + 2" overlap, rivet + seal.                                                  */
(function () {
const PRE = -100, IN = 1 / 12;
const SHL = 39.375 / 12, SHH = 13.25 / 12, EXP = 5.625 / 12;
const on = f => f < 1e8;
// callouts tied to an event that is already there from the start (PRE) stay off - only new events get a label
const CO = callout;
const co = (at, text, dx, dy, f0, f1 = 1e9, bad = false) => (f0 < -60 ? null : CO(at, text, dx, dy, f0, f1, bad));
Object.assign(mk, {
  blk7: () => mat('blk7', { color: 0x1B1C1F, roughness: 0.32, metalness: 0.45 }),
  galv7: () => mat('gal7', { color: 0xC9D0D6, roughness: 0.42, metalness: 0.18 }),
  seal7: () => mat('sea7', { color: 0x8A8D92, roughness: 0.55 }),
  water7: () => mat('wat7', { color: 0x2F9BE0, roughness: 0.15, metalness: 0.2 }),
  red7: () => mat('red7', { color: 0xE7191F, roughness: 0.5 }),
  dark7: () => mat('dk7', { color: 0x2A2624, roughness: 0.9 }),
  stucco7: () => mat('stu7', { color: 0xD9D0BF, roughness: 1 }),
  wrb7: () => mat('wrb7', { map: TEX.wrap, roughness: 0.6 }),
  sid7: () => mat('sid7', { color: 0xECE8DF, roughness: 0.8 }),
  rub7: () => mat('rub7', { color: 0x151515, roughness: 0.9 }),
  head7: () => mat('hd7', { color: 0xC9CED3, metalness: 0.7, roughness: 0.3 }),
});
const P = (x, s, h = 0) => DP(x, s, h);
// ---- helpers (copies of the 06 ones, private to this file) ----
const tags7 = [];
function tag(at, text, f0, f1 = 1e9, col = '#FFD51E', dx = 0, dy = 0) {
  const el = document.createElement('div'); el.textContent = text;
  Object.assign(el.style, { position: 'absolute', font: '700 30px Poppins', color: col === '#E7191F' ? '#fff' : '#1C2530', background: col,
    padding: '4px 12px 3px', borderRadius: '5px', whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,.4)', opacity: 0 });
  document.getElementById('labs').appendChild(el); tags7.push({ at, el, f0, f1, dx, dy });
}
ticks.push(f => { cam.updateMatrixWorld(); for (const t of tags7) { const [x, y] = project(t.at); const k = A.ease.outCubic(A.p(f, t.f0, 10)) * (1 - A.p(f, t.f1, 10));
  t.el.style.left = Math.min(Math.max(x + t.dx - t.el.offsetWidth / 2, 60), 1860 - t.el.offsetWidth) + 'px'; t.el.style.top = Math.max(y + t.dy - 20, 70) + 'px'; t.el.style.opacity = k; } });
function dim(a, b, text, f0, f1 = 1e9, dx = 0, dy = 0) { oline([a, b], '#FFD51E', 6, f0, 12, false, f1); tag(a.clone().lerp(b, 0.5), text, f0 + 8, f1, '#FFD51E', dx, dy); }
function xMark(p, ax, ay, f0, f1 = 1e9, sz = 0.16) {
  const a = ax.clone().normalize().multiplyScalar(sz), b = ay.clone().normalize().multiplyScalar(sz);
  oline([p.clone().sub(a).sub(b), p.clone().add(a).add(b)], '#E7191F', 10, f0, 6, false, f1);
  oline([p.clone().sub(a).add(b), p.clone().add(a).sub(b)], '#E7191F', 10, f0 + 4, 6, false, f1);
}
function camKeys(keys) {
  ticks.unshift(f => {
    let i = 0; while (i < keys.length - 1 && f >= keys[i + 1][0]) i++;
    const [f0, a] = keys[i], [f1, b] = keys[Math.min(i + 1, keys.length - 1)];
    const k = f1 > f0 ? A.ease.inOutCubic(A.p(f, f0 + Math.max(0, (f1 - f0) - 40), Math.min(40, f1 - f0))) : 0;
    const tg = a.target.clone().lerp(b.target, k), r = A.lerp(a.r, b.r, k), el = T3.MathUtils.degToRad(A.lerp(a.el, b.el, k)),
      az = T3.MathUtils.degToRad(A.lerp(a.az, b.az, k) + 0.002 * f);
    cam.position.set(tg.x + r * Math.cos(el) * Math.sin(az), tg.y + r * Math.sin(el), tg.z + r * Math.cos(el) * Math.cos(az)); cam.lookAt(tg);
  });
  CAM = { target: keys[0][1].target, r: keys[0][1].r, el: keys[0][1].el, az0: keys[0][1].az, az1: keys[0][1].az, push: 1 };
}
function vis(ms, f0, off = V(0, 0, 0), f1 = 1e9) { if (!on(f0)) { ms.visible = false; ticks.push(() => { ms.visible = false; }); return ms; }
  if (f0 < -50 && f1 > 1e8) return ms;
  const p0 = ms.position.clone(), mts = []; ms.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mts.push(m)); });
  ticks.push(f => { const ki = f0 < -50 ? 1 : A.ease.outCubic(A.p(f, f0, 20)), ko = 1 - A.p(f, f1, 14);
    ms.position.copy(p0).add(off.clone().multiplyScalar(1 - ki)); mts.forEach(m => { m.transparent = true; m.opacity = Math.min(1, ki * 1.5) * ko; }); ms.visible = ki * ko > 0.01; });
  return ms; }
function course(x0, x1, s0, s1, h, f0, f1 = 1e9) {
  const u0 = ((x0 % SHL) + SHL) % SHL / SHL, u1 = u0 + (x1 - x0) / SHL, v1 = (s1 - s0) / SHH;
  const m = mat('sh7', { map: TEX.field, roughness: 0.95 });
  const o = sheet({ quad: [P(x0, s0), P(x0, s1), P(x1, s1), P(x1, s0)], mat: m, base: h, t: 0.014, up: DN,
    uvq: [[u0, 0], [u0, v1], [u1, v1], [u1, 0]], drop: on(f0) && f0 > -50 ? [f0, 14] : null, dropDist: 0.8 });
  if (!on(f0)) o.hide = [-200, 1]; else if (f1 < 1e8) o.hide = [f1, 12];
  return o;
}
function slab(q, m, h, th, f0, up = DN, extra = {}) {
  const o = sheet(Object.assign({ quad: q, mat: m, base: h, t: th, up, drop: on(f0) && f0 > -50 ? [f0, 16] : null, dropDist: 0.6 }, extra));
  if (!on(f0)) o.hide = [-200, 1];
  return o;
}
// convex polygon (any plane) as one mesh, fan-triangulated
function poly(pts, m, parent) {
  const pos = []; for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) pos.push(p.x, p.y, p.z);
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const ms = new T3.Mesh(g, m); (parent || scene).add(ms); return ms;
}
function bead(pts, f0, f1 = 1e9) { oline(pts, '#8A8D92', 12, f0, 22, false, f1); }
function listBox(title, items, at, f0, id) {   // right-hand list that ticks on item by item (at[i] = frame)
  const box = document.createElement('div');
  Object.assign(box.style, { position: 'absolute', right: '90px', top: '80px', font: '700 30px Poppins', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
    background: 'rgba(28,37,48,.78)', borderLeft: '7px solid #1BBC9B', padding: '18px 30px', opacity: 0, lineHeight: 1.6 });
  box.innerHTML = `<div style="font-size:24px;letter-spacing:3px;color:#1BBC9B">${title}</div>` + items.map((it, i) => `<div id="${id}_${i}" style="opacity:0">${it}</div>`).join('');
  document.getElementById('labs').appendChild(box);
  ticks.push(f => { box.style.opacity = A.ease.outCubic(A.p(f, f0, 10)); items.forEach((_, i) => { const k = A.ease.outCubic(A.p(f, at[i], 10));
    const e = document.getElementById(`${id}_${i}`); e.style.opacity = k; e.style.transform = `translateX(${(1 - k) * 30}px)`; }); });
}
function arrows2(a, b, f0, f1 = 1e9) {   // "moves separately": two opposing yellow arrows
  for (const [p, q] of [[a, a.clone().add(V(0, 0.35, 0))], [b, b.clone().add(V(0, -0.35, 0))]]) oline([p, q], '#FFD51E', 8, f0, 10, false, f1);
}

// =================================================================================================================
Object.assign(SCENES, {
  // ---------------- chimney: brick chimney on a 6:12 slope ----------------
  chimney() {
    const d = window.__data || {};
    const t = T_({ courses: PRE, chim: PRE, apron: 1e9, apdim: 1e9, ears: 1e9, apcut: 1e9, seam: 1e9, steps: 1e9, firststep: 1e9, stepnails: 1e9,
      noroof: 1e9, water: 1e9, frontwater: 1e9, pool: 1e9, rule: 1e9, arma: 1e9, frame: 1e9, cdeck: 1e9, ciws: 1e9, cmetal: 1e9, cshingle: 1e9,
      split: 1e9, height: 1e9, measure: 1e9, flange: 1e9, valleys: 1e9, viws: 1e9, vmetal: 1e9, vnails: 1e9, vlap: 1e9, vwater: 1e9, vleak: 1e9,
      peak: 1e9, peakbad: 1e9, peakcut: 1e9, relief: 1e9, peakseal: 1e9, counter: 1e9, reglet: 1e9, stepped: 1e9, lap4: 1e9, cfopen: 1e9,
      move: 1e9, seal: 1e9, sealreg: 1e9, sealcorner: 1e9, sealstep: 1e9, crack: 1e9, brickmove: 1e9, list: 1e9, backcorner: 1e9, tie: 1e9 });
    const W = d.width || 3.0, D = 2.2, C0 = 3.0, B = C0 + D, HT = 3.6, XR = 4.4;
    const view = d.view || 'front';
    const keys = {
      front: { target: P(0, C0 - 0.3, 0.9), r: 9.5, el: 20, az: 28 },
      apron: { target: P(0.4, C0 - 0.1, 0.9), r: 7.2, el: 20, az: 30 },
      side: { target: P(W / 2 + 0.5, (C0 + B) / 2, 0.7), r: 8.6, el: 26, az: 70 },
      back: { target: P(0, B + 0.6, 0.6), r: 10.5, el: 34, az: 156 },
      peak: { target: P(0, B + 0.25, 0.9), r: 6.0, el: 30, az: 158 },
      corner: { target: P(W / 2, B, 0.6), r: 6.4, el: 30, az: 128 },
      top: { target: P(0, B - 0.3, 0.6), r: 14.5, el: 46, az: 135 },
      wide: { target: P(0, B, 0.8), r: 16, el: 38, az: 150 },
    };
    camKeys(d.cam ? d.cam.map(([f, k]) => [f, keys[k]]) : [[0, keys[view]]]);
    const showCricket = on(t.frame) || on(t.cdeck) || on(t.ciws) || on(t.cmetal) || on(t.valleys) || on(t.peak) || on(t.split) || on(t.cshingle);
    const TOP = B + (showCricket ? 4.4 : 3.4);
    slab([P(-XR, 0.2), P(-XR, TOP), P(XR, TOP), P(XR, 0.2)], mk.deck(), 0, DECK, PRE);
    // chimney (brick box), front face at s = C0, back face at s = B
    const yF = P(0, C0).y, zF = P(0, C0).z + 0.01, yB = P(0, B).y, zB = P(0, B).z - 0.01;
    const bm = mk.brick(), chim = new T3.Mesh(new T3.BoxGeometry(W, HT, D * Math.cos(DTH) + 0.02), [bm, bm, mat('cap7', { color: 0x9A9A9A }), bm, bm, bm]);
    chim.position.copy(P(0, C0 + D / 2, 0)).add(V(0, HT / 2 - 0.4, 0)); scene.add(chim);
    const yTop = chim.position.y + HT / 2;
    const H0 = DECK + 0.02, DH = 0.02;
    // ---- shingles: below the front, both sides (with steps), above the back / cricket
    const NF = 6;
    for (let k = 0; k < NF; k++) { const s0 = C0 - (NF - k) * EXP - 0.15, s1 = Math.min(s0 + SHH, C0 - 0.005);
      course(-XR, XR, s0, s1, H0 + k * DH, on(t.courses) ? (t.courses < -50 ? PRE : t.courses + k * 4) : 1e9); }
    const hA = H0 + NF * DH + 0.012;   // top of the last front course = where the apron lies
    const NS = Math.ceil(D / EXP) + 1, stepOf = k => C0 - 0.15 + k * EXP;
    const fS = on(t.steps) ? t.steps : (on(t.courses) ? t.courses : 1e9);
    for (let k = 0; k < NS; k++) {
      const s0 = stepOf(k), s1 = Math.min(s0 + SHH, B + 0.6), hk = H0 + (NF + k) * DH;
      for (const sg of [-1, 1]) {
        const xa = sg < 0 ? -XR : W / 2 + 0.005, xb = sg < 0 ? -W / 2 - 0.005 : XR;
        course(xa, xb, s0, s1, hk, fS < -50 ? PRE : (on(fS) ? fS + k * 10 : 1e9));
        if (on(t.steps) && k > 0) { const ss = s0 + 0.4 * IN - EXP + EXP, hh = hk - DH + 0.016, xw = sg * (W / 2 + 0.02);
          if (ss < B + 0.02) { const st = strip([P(xw + sg * 4 * IN, ss, hh), P(xw, ss, hh), P(xw, ss, hh).add(V(0, 5 * IN, 0))], DV, Math.min(8 * IN, B + 3 * IN - ss), mk.blk7());
            vis(st, t.steps < -50 ? PRE : t.steps + k * 10 - 4, V(0, 0.3, 0)); } }
      }
    }
    const hBack = H0 + (NF + NS) * DH;
    if (!showCricket) for (let k = 0; k < 6; k++) { const s0 = B + 0.05 + k * EXP; course(-XR, XR, s0, s0 + SHH, hBack + k * DH, on(t.courses) ? (t.courses < -50 ? PRE : t.courses + 20 + k * 4) : 1e9); }
    if (on(t.steps)) co(P(W / 2 + 0.25, C0 + 1.0, hA + 0.1).add(V(0, 0.2, 0)), 'Steps alternate with shingles', 220, -200, t.steps + 20, on(t.stepnails) ? t.stepnails : t.steps + 170);
    if (on(t.stepnails)) { for (let k = 2; k < 5; k++) for (const xi of [1.6, 3.0]) spike(P(W / 2 + 0.02 + xi * IN, stepOf(k) + 8 * IN - 0.7 * IN, H0 + (NF + k - 1) * DH + 0.03), DN, t.stepnails + k * 6);
      co(P(W / 2 + 0.2, stepOf(3) + 7 * IN, H0 + (NF + 3) * DH + 0.04), '2 nails, roof leg only, within 1" of the top', 200, 170, t.stepnails + 10, on(t.noroof) ? t.noroof : 1e9); }
    if (on(t.noroof)) { const p = V(W / 2 + 0.03, P(0, stepOf(3)).y + 0.25, P(0, stepOf(3) + 0.3).z); xMark(p, DV, V(0, 1, 0), t.noroof, 1e9, 0.13);
      co(p, 'Never nail into the chimney', 200, -170, t.noroof + 6, 1e9, true); }
    // ---- apron (front headwall flashing): roof leg 4" on the last course, 12" up the face, ears round both corners
    const RL = 4 * IN, VL = 12 * IN, EAR = 4 * IN;
    if (on(t.apron)) {
      const ap = new T3.Group(); scene.add(ap);
      const x0 = -W / 2 - EAR, x1 = W / 2 + EAR;
      // roof leg (hemmed) + vertical leg across the face, the roof leg running past both corners (the ears' base)
      strip([P(-W / 2, C0 - RL + 0.5 * IN, hA - 0.02), P(-W / 2, C0 - RL, hA), V(-W / 2, P(0, C0, hA).y, zF + 0.012), V(-W / 2, P(0, C0, hA).y + VL, zF + 0.012)], DE, W, mk.blk7(), ap);
      // ears: the vertical leg turns each corner and runs up the side face; the roof part folds out flat onto the roof
      for (const sg of [-1, 1]) { const xc = sg * (W / 2 + 0.012);
        poly([V(xc, P(0, C0, hA).y, zF + 0.012), V(xc, P(0, C0, hA).y + VL, zF + 0.012), V(xc, P(0, C0 + EAR, hA).y + VL, P(0, C0 + EAR).z), V(xc, P(0, C0 + EAR, hA).y, P(0, C0 + EAR).z)], mk.blk7(), ap);
        poly([P(sg * W / 2, C0 - RL, hA), P(sg * (W / 2 + EAR), C0 - RL, hA), P(sg * (W / 2 + EAR), C0 + EAR, hA), P(sg * W / 2, C0 + EAR, hA)], mk.blk7(), ap); }
      vis(ap, t.apron, V(0, 0.6, 0.3));
      co(V(-0.7, P(0, C0, hA).y + VL * 0.55, zF + 0.03), 'Apron: one piece across the front', -220, -170, t.apron + 12, on(t.ears) ? t.ears : t.apron + 150);
    }
    if (on(t.apdim)) {
      dim(V(W / 2 - 0.35, P(0, C0, hA).y, zF + 0.05), V(W / 2 - 0.35, P(0, C0, hA).y + VL, zF + 0.05), '12" up the face', t.apdim, t.apdim + 200, 150, -10);
      dim(P(-0.6, C0 - RL, hA + 0.03), P(-0.6, C0, hA + 0.03), '4" on the roof', t.apdim + 14, t.apdim + 200, -150, 40);
    }
    if (on(t.ears)) { for (const sg of [-1, 1]) spike(P(sg * (W / 2 + EAR * 0.55), C0 + EAR * 0.2, hA + 0.006), DN, t.ears + 12 + (sg + 1) * 4);
      co(P(W / 2 + EAR * 0.55, C0, hA + 0.02), 'Ears wrap the corners, nailed to the deck', 200, 160, t.ears + 8, on(t.firststep) ? t.firststep : 1e9); }
    if (on(t.firststep)) { const ss = C0 + 0.4 * IN, hh = hA + 0.02, xw = W / 2 + 0.03;
      vis(strip([P(xw + 4 * IN, ss, hh), P(xw, ss, hh), P(xw, ss, hh).add(V(0, 5 * IN, 0))], DV, 8 * IN, mk.blk7()), t.firststep, V(0.3, 0.4, 0));
      co(P(xw + 0.15, ss + 0.3, hh + 0.05), 'First side step laps the wrapped corner', 200, -190, t.firststep + 12); }
    if (on(t.seam)) { oline([V(W / 2 - 0.01, P(0, C0).y, zF + 0.02), V(W / 2 - 0.01, P(0, C0).y + 0.9, zF + 0.02)], '#E7191F', 9, t.seam, 10, false, t.seam + 170);
      flow(V(W / 2 + 1.0, P(0, C0).y + 0.5, zF + 0.6), V(W / 2 + 0.02, P(0, C0).y + 0.12, zF + 0.04), V(1, 0, 0), t.seam + 10, t.seam + 170, 2, '#E7191F', 45);
      co(V(W / 2 - 0.01, P(0, C0).y + 0.45, zF + 0.02), 'Unwrapped corner = open seam', 200, -180, t.seam + 6, t.seam + 170, true); }
    if (on(t.frontwater)) { for (const x of [-0.8, 0.8]) flow(V(x, yTop + 0.3, zF + 0.05), V(x, P(0, C0).y + 0.2, zF + 0.05), V(0, 0, 1), t.frontwater, t.frontwater + 220, 2);
      for (const x of [-1.6, 1.6]) flow(P(x, C0 + 4.0, 0.25), P(x * 1.1, C0 - 1.4, 0.2), DN, t.frontwater + 10, t.frontwater + 220, 2);
      co(V(-0.4, yTop - 0.3, zF + 0.05), 'The front takes the most direct water', -230, -160, t.frontwater + 10, t.frontwater + 200); }
    // ---- back: water / pool / 30" rule
    if (on(t.water)) for (const x of [-1.0, 0, 1.0]) flow(P(x, TOP - 0.3, 0.2), P(x, B + 0.1, 0.2), DN, t.water, on(t.split) ? t.split : (on(t.frame) ? t.frame : 1e9), 2);
    if (on(t.pool)) { const pl = slab([P(-W / 2, B), P(-W / 2, B + 1.0), P(W / 2, B + 1.0), P(W / 2, B)], mk.water7(), DECK + 0.02, 0.012, t.pool, DN);
      if (on(t.frame)) pl.hide = [t.frame, 14];
      co(P(0.4, B + 0.5, 0.1), 'Water, snow, ice + debris dam up here', 230, -200, t.pool + 10, on(t.frame) ? t.frame : t.pool + 200, true); }
    if (on(t.rule)) { const yy = yTop + 0.12; oline([V(-W / 2, yy, zB), V(W / 2, yy, zB)], '#FFD51E', 7, t.rule, 14, false, on(t.frame) ? t.frame + 60 : 1e9);
      tag(V(0, yy + 0.2, zB), d.ruleText || 'Wider than 30" (parallel to the ridge): cricket', t.rule + 8, on(t.frame) ? t.frame + 60 : 1e9); }
    if (on(t.measure)) { const yy = yTop + 0.12; oline([V(-W / 2, yy, zB), V(W / 2, yy, zB)], '#FFD51E', 7, t.measure, 30, false, t.measure + 200);
      tag(V(0, yy + 0.2, zB), 'Measure the uphill face, parallel to the ridge', t.measure + 10, t.measure + 200); }
    if (on(t.arma)) tag(V(0, yTop + 0.65, zB), 'ARMA: recommended at 24" or more', t.arma, 1e9, '#1BBC9B');
    // ---- cricket: ridge from the back wall (height H) up the slope; two faces down to the roof
    const L = 2.4, H = W / 4 * 1.0;
    const top = P(0, B, H), end = P(0, B + L, 0.0), lft = P(-W / 2, B, 0.0), rgt = P(W / 2, B, 0.0);
    const lift = q => q.map(p => p.clone().add(DN.clone().multiplyScalar(0.16)));
    if (on(t.frame)) {
      const ridge = beam(top.clone().lerp(end, 0.5).add(DN.clone().multiplyScalar(-0.02)), end.clone().sub(top), DN, null, top.distanceTo(end), 0.26, 0.12, mk.lumber());
      vis(ridge, t.frame, V(0, 1.2, 0), on(t.cdeck) ? t.cdeck + 30 : 1e9);
      let j = 0; for (const s of [0.3, 0.62]) for (const side of [lft, rgt]) { const a = top.clone().lerp(end, s), b = side.clone().lerp(end, s);
        const r = beam(a.clone().lerp(b, 0.5), b.clone().sub(a), DN, null, a.distanceTo(b), 0.2, 0.1, mk.lumber()); vis(r, t.frame + 12 + j++ * 5, V(0, 1.2, 0), on(t.cdeck) ? t.cdeck + 30 : 1e9); }
      co(top.clone().lerp(end, 0.45), 'Frame: center ridge + sloped sides', 230, -200, t.frame + 14, on(t.cdeck) ? t.cdeck : t.frame + 170);
    }
    const face = (m, h, f0) => { const a = tri(lift([lft, top, end]).map(p => p.clone().add(DN.clone().multiplyScalar(h))), m, f0), b = tri(lift([rgt, top, end]).map(p => p.clone().add(DN.clone().multiplyScalar(h))), m, f0 + 6);
      a.material.side = T3.DoubleSide; return [a, b]; };
    if (on(t.cdeck) || (showCricket && !on(t.frame))) { face(mk.deck(), 0, on(t.cdeck) ? t.cdeck : PRE);
      if (on(t.cdeck)) co(top.clone().lerp(end, 0.5).add(DN.clone().multiplyScalar(0.2)), 'Sheathed', 220, -190, t.cdeck + 10, t.cdeck + 120); }
    if (on(t.ciws)) { face(mk.iws(), 0.012, t.ciws); slab([P(-W / 2 - 1.3, B), P(-W / 2 - 1.3, B + L + 1.0), P(W / 2 + 1.3, B + L + 1.0), P(W / 2 + 1.3, B)], mk.iws(), DECK, 0.01, t.ciws, DN);
      co(top.clone().lerp(lft, 0.5).add(DN.clone().multiplyScalar(0.25)), 'Ice & water shield', -220, -180, t.ciws + 12, t.ciws + 140); }
    if (on(t.cmetal)) { face(mk.blk7(), 0.024, t.cmetal);
      // vertical legs up the back face along both cricket slopes (the "flanges" against the chimney)
      const fl = new T3.Group(); scene.add(fl);
      for (const c of [lft, rgt]) { const a = c.clone().add(DN.clone().multiplyScalar(0.19)), b = top.clone().add(DN.clone().multiplyScalar(0.19));
        poly([V(a.x, a.y, zB - 0.012), V(b.x, b.y, zB - 0.012), V(b.x, b.y + 6 * IN, zB - 0.012), V(a.x, a.y + 6 * IN, zB - 0.012)], mk.blk7(), fl); }
      vis(fl, t.cmetal + 8, V(0, 0.4, 0));
      co(top.clone().lerp(rgt, 0.5).add(DN.clone().multiplyScalar(0.25)), 'Flashed with metal', 220, -190, t.cmetal + 14, on(t.cshingle) ? t.cshingle : t.cmetal + 160); }
    if (on(t.cshingle)) { const sh = mat('csh7', { map: TEX.field, roughness: 0.95 }); face(sh, 0.04, t.cshingle);
      for (let k = 0; k < 4; k++) { const s0 = B + L - 0.3 + k * EXP; course(-XR, XR, s0, s0 + SHH, hBack + 0.25 + k * DH, t.cshingle + 10 + k * 5); }
      co(end.clone().add(DN.clone().multiplyScalar(0.3)), 'Shingled in', 220, -150, t.cshingle + 16); }
    if (on(t.flange)) { const cc = rgt.clone().add(DN.clone().multiplyScalar(0.2));
      co(cc, 'Cricket flanges lap over the last step', 220, -190, t.flange + 6); oline([cc.clone().add(V(0, 0, 0.35)), cc], '#FFD51E', 6, t.flange, 14, false); }
    if (on(t.backcorner)) { for (const sg of [-1, 1]) { const c = P(sg * W / 2, B, 0.3); oline([c.clone().add(V(0, 0.6, 0)), c], '#E7191F', 9, t.backcorner, 10, false, t.backcorner + 160); }
      flow(P(0.4, B + 2.0, 0.6), P(W / 2 + 0.05, B + 0.05, 0.3), DN, t.backcorner + 10, t.backcorner + 160, 2);
      flow(V(W / 2 + 0.03, yB + 1.1, zB + 0.6), P(W / 2 + 0.05, B - 0.1, 0.3), V(1, 0, 0), t.backcorner + 20, t.backcorner + 160, 2);
      co(P(W / 2, B, 0.4), 'Water from the cricket + the sidewall at once', 210, -190, t.backcorner + 8, t.backcorner + 170, true); }
    if (on(t.tie)) co(P(W / 2 + 0.1, B - 0.1, 0.35), 'Wrap ties them together - sheds shingle-fashion', 210, -200, t.tie);
    if (on(t.split)) { for (const x of [-1.0, 1.0]) flow(P(x * 0.5, TOP - 0.3, 0.45), P(x * (W / 2 + 0.6), B - 0.4, 0.3), DN, t.split, 1e9, 3);
      co(end.clone().add(DN.clone().multiplyScalar(0.3)), 'Splits the water around the chimney', 220, -170, t.split + 10, on(t.height) ? t.height : t.split + 200); }
    if (on(t.height)) { oline([P(W / 2 + 0.25, B, 0.0), P(W / 2 + 0.25, B, H)], '#FFD51E', 6, t.height, 12, false);
      co(P(W / 2 + 0.25, B, H * 0.6), 'Height: a fraction of the width, set by pitch', 210, -160, t.height + 6); }
    // ---- cricket valleys: lft->end and rgt->end
    if (on(t.valleys)) { for (const c of [lft, rgt]) oline([c.clone().add(DN.clone().multiplyScalar(0.25)), end.clone().add(DN.clone().multiplyScalar(0.25))], '#FFD51E', 8, t.valleys, 18, true, t.valleys + 160);
      co(rgt.clone().lerp(end, 0.5).add(DN.clone().multiplyScalar(0.25)), 'A mini valley on each side', 220, -160, t.valleys + 12, t.valleys + 170); }
    const vq = (c, w, ext) => { const dir = end.clone().sub(c).normalize(), side = new T3.Vector3().crossVectors(DN, dir).normalize().multiplyScalar(w);
      const a = c.clone().sub(dir.clone().multiplyScalar(ext)); return [a.clone().sub(side), end.clone().sub(side), end.clone().add(side), a.clone().add(side)]; };
    if (on(t.viws)) { for (const c of [lft, rgt]) { const q = vq(c, 0.5, 0.9); poly(lift(q).map(p => p.clone().add(DN.clone().multiplyScalar(0.03))), mk.iws()); }
      co(lft.clone().lerp(end, 0.4).add(DN.clone().multiplyScalar(0.3)), 'IWS down each valley onto the main roof', -230, -170, t.viws + 12, on(t.vmetal) ? t.vmetal : t.viws + 160); }
    if (on(t.vmetal)) { const g = new T3.Group(); scene.add(g); for (const c of [lft, rgt]) { const q = vq(c, 0.32, 0.6); poly(lift(q).map(p => p.clone().add(DN.clone().multiplyScalar(0.05))), mk.blk7(), g); }
      vis(g, t.vmetal, V(0, 0.5, 0)); co(rgt.clone().lerp(end, 0.4).add(DN.clone().multiplyScalar(0.3)), 'Valley metal (or cut-in shingles)', 220, -170, t.vmetal + 12, on(t.vnails) ? t.vnails : 1e9); }
    if (on(t.vnails)) { const p = rgt.clone().lerp(end, 0.5).add(DN.clone().multiplyScalar(0.25)); xMark(p, end.clone().sub(rgt), DN.clone().cross(end.clone().sub(rgt)), t.vnails, 1e9, 0.14);
      co(p, 'No nails in the valley center', 220, -170, t.vnails + 6, on(t.vlap) ? t.vlap : 1e9, true); }
    if (on(t.vlap)) co(rgt.clone().add(DN.clone().multiplyScalar(0.3)), 'Valley flashing laps over the step flashing', 220, 150, t.vlap);
    if (on(t.vwater)) for (const c of [lft, rgt]) flow(end.clone().add(DN.clone().multiplyScalar(0.4)), c.clone().sub(end.clone().sub(c).normalize().multiplyScalar(0.6)).add(DN.clone().multiplyScalar(0.35)), DN, t.vwater, 1e9, 3);
    if (on(t.vleak)) { co(rgt.clone().add(DN.clone().multiplyScalar(0.2)), 'Any gap at the chimney flashing leaks', 220, 150, t.vleak, t.vleak + 200, true);
      oline([rgt.clone().add(DN.clone().multiplyScalar(0.22)), rgt.clone().add(V(0, 0.4, 0))], '#E7191F', 9, t.vleak, 10, false, t.vleak + 200); }
    // ---- peak: where the cricket ridge meets the back wall
    if (on(t.peak)) { const p = top.clone().add(DN.clone().multiplyScalar(0.2)); oline([p.clone().add(V(-0.35, -0.12, 0)), p.clone().add(V(0, 0.12, 0)), p.clone().add(V(0.35, -0.12, 0))], '#FFD51E', 7, t.peak, 14, false, t.peak + 160);
      co(p, 'The peak: ridge meets the chimney', 210, -180, t.peak + 8, on(t.peakcut) ? Math.min(t.peakcut, t.peak + 160) : t.peak + 160); }
    if (on(t.peakbad)) { const p = top.clone().add(DN.clone().multiplyScalar(0.21)), tr = poly([V(p.x - 0.22, p.y + 0.02, zB - 0.02), V(p.x + 0.22, p.y + 0.02, zB - 0.02), V(p.x, p.y + 0.32, zB - 0.02)], mk.red7());
      vis(tr, t.peakbad, V(0, 0, 0), on(t.peakcut) ? t.peakcut : 1e9); co(p.clone().add(V(0, 0.15, 0)), 'Open joint = leak', 210, -170, t.peakbad + 6, on(t.peakcut) ? t.peakcut : t.peakbad + 170, true); }
    if (on(t.peakcut)) { const p = top.clone().add(DN.clone().multiplyScalar(0.21)), tr = poly([V(p.x - 0.24, p.y + 0.0, zB - 0.025), V(p.x + 0.24, p.y + 0.0, zB - 0.025), V(p.x, p.y + 0.36, zB - 0.025)], mk.blk7());
      vis(tr, t.peakcut, V(0, 0.2, 0)); oline([V(p.x, p.y, zB - 0.03), V(p.x, p.y + 0.36, zB - 0.03)], '#FFD51E', 6, t.peakcut + 10, 12, true, t.peakcut + 150);
      co(p.clone().add(V(0, 0.2, 0)), d.peakText || 'Cut + folded tight: no open triangle', 210, -170, t.peakcut + 12, on(t.relief) ? t.relief : 1e9); }
    if (on(t.relief)) { const p = top.clone().lerp(end, 0.12).add(DN.clone().multiplyScalar(0.21)); oline([p.clone().add(V(-0.15, 0, 0.05)), p.clone().add(V(0.15, 0, -0.05))], '#FFD51E', 7, t.relief, 12, false);
      co(p, 'Relief cut: one side laps the other', 220, -150, t.relief + 8, on(t.peakseal) ? t.peakseal + 120 : 1e9); }
    if (on(t.peakseal)) { const p = top.clone().add(DN.clone().multiplyScalar(0.22)); bead([V(p.x - 0.3, p.y - 0.05, zB - 0.035), V(p.x, p.y + 0.38, zB - 0.035), V(p.x + 0.3, p.y - 0.05, zB - 0.035)], t.peakseal);
      co(p.clone().add(V(-0.25, 0.1, 0)), 'Seal the seams', -210, -160, t.peakseal + 12); }
    // ---- counter flashing in stepped reglets (front band, stepped sides, back band)
    const regY = [];
    if (on(t.counter) || on(t.reglet)) {
      const cf = new T3.Group(), m = d.metal === 'black' ? mk.blk7() : mk.galv7(); scene.add(cf);
      const lapBottom = 2 * IN, yAF = P(0, C0, hA).y;
      // front: band from 8" up (laps the 12" apron leg 4") to the reglet at 13.5"
      const fTop = yAF + VL + 1.5 * IN, fBot = yAF + VL - 4 * IN;
      poly([V(-W / 2 - 0.01, fBot, zF + 0.03), V(W / 2 + 0.01, fBot, zF + 0.03), V(W / 2 + 0.01, fTop, zF + 0.03), V(-W / 2 - 0.01, fTop, zF + 0.03)], m, cf);
      regY.push([V(-W / 2, fTop, zF + 0.035), V(W / 2, fTop, zF + 0.035)]);
      // sides: one piece per brick step, top edge level in a mortar joint, bottom edge parallel to the roof
      const NP = 4, segL = D / NP;
      for (const sg of [-1, 1]) { const xc = sg * (W / 2 + 0.03);
        for (let i = 0; i < NP; i++) { const sa = C0 + i * segL - (i ? 1.5 * IN : 0), sb = C0 + (i + 1) * segL, yr = P(0, sb, hA).y + 6 * IN;
          const ya = P(0, sa, hA).y + lapBottom, yb = P(0, sb, hA).y + lapBottom, za = P(0, sa).z, zb = P(0, sb).z;
          poly([V(xc + sg * 0.004 * i, ya, za), V(xc + sg * 0.004 * i, yb, zb), V(xc + sg * 0.004 * i, yr, zb), V(xc + sg * 0.004 * i, yr, za)], m, cf);
          regY.push([V(xc + sg * 0.01, yr, za), V(xc + sg * 0.01, yr, zb)]); } }
      // back: band over the cricket flanges (follows the cricket slopes), reglet above the peak
      const tp = top.clone().add(DN.clone().multiplyScalar(0.2)), bTop = tp.y + 7 * IN;
      poly([V(-W / 2 - 0.01, yB + lapBottom + 0.17, zB - 0.03), V(0, tp.y + lapBottom, zB - 0.03), V(W / 2 + 0.01, yB + lapBottom + 0.17, zB - 0.03), V(W / 2 + 0.01, bTop, zB - 0.03), V(-W / 2 - 0.01, bTop, zB - 0.03)].reverse(), m, cf);
      regY.push([V(-W / 2, bTop, zB - 0.035), V(W / 2, bTop, zB - 0.035)]);
      if (on(t.counter)) vis(cf, t.counter, V(0, 0.4, 0)); else vis(cf, 1e9);
      if (on(t.counter)) co(V(W / 2 + 0.03, P(0, C0 + 1.4, hA).y + 5 * IN, P(0, C0 + 1.4).z), d.counterText || 'Counter flashing caps the base flashing', 210, -180, t.counter + 14, on(t.reglet) ? t.reglet : t.counter + 170);
    }
    if (on(t.reglet)) { regY.forEach((seg, i) => oline(seg, '#1C1D20', 8, t.reglet + i * 3, 14, false));
      co(regY[1][0].clone().lerp(regY[1][1], 0.5), 'In reglets, at least 1" deep', 210, -170, t.reglet + 12, on(t.stepped) ? t.stepped : t.reglet + 170); }
    if (on(t.stepped)) { const pts = regY.slice(1, 5).flatMap(([a, b]) => [a, b]); oline(pts, '#FFD51E', 6, t.stepped, 30, false, t.stepped + 170);
      co(regY[3][0], 'Stepped down the sides with the roof', 210, -190, t.stepped + 12, t.stepped + 170); }
    if (on(t.lap4)) { const z = P(0, C0 + 0.4).z, x = W / 2 + 0.06, y0 = P(0, C0 + 0.4, hA).y; dim(V(x, y0 + 2 * IN, z), V(x, y0 + 5 * IN + 1 * IN, z), 'Laps the base flashing 4"', t.lap4, 1e9, 190, 10); }
    if (on(t.cfopen)) { const z = P(0, C0 + 1.0).z, y0 = P(0, C0 + 1.0, hA).y + 5 * IN; flow(V(W / 2 + 0.03, y0 + 1.0, z), V(W / 2 + 0.03, y0, z), V(1, 0, 0), t.cfopen, on(t.counter) ? t.counter : t.cfopen + 170, 2, '#E7191F', 45);
      co(V(W / 2 + 0.03, y0, z), 'Top of the base flashing open', 210, -170, t.cfopen + 6, on(t.counter) ? t.counter : t.cfopen + 170, true); }
    if (on(t.move)) { arrows2(V(W / 2 + 0.06, P(0, C0 + 0.9).y + 1.3, P(0, C0 + 0.9).z), V(W / 2 + 0.06, P(0, C0 + 0.9).y + 0.25, P(0, C0 + 0.9).z + 0.15), t.move, t.move + 170);
      co(V(W / 2 + 0.06, P(0, C0 + 0.9).y + 0.8, P(0, C0 + 0.9).z), 'Roof and chimney move separately', 210, -170, t.move + 8, t.move + 170); }
    // ---- sealant
    if (on(t.sealreg)) { regY.forEach((seg, i) => bead(seg, t.sealreg + i * 4)); co(regY[2][0].clone().lerp(regY[2][1], 0.5), 'Urethane in the reglets', 210, -170, t.sealreg + 10, t.sealreg + 160); }
    if (on(t.sealcorner)) { for (const sg of [-1, 1]) bead([V(sg * (W / 2 + 0.02), P(0, C0, hA).y, zF + 0.04), V(sg * (W / 2 + 0.02), P(0, C0, hA).y + VL, zF + 0.04)], t.sealcorner + (sg + 1) * 4);
      co(V(W / 2 + 0.02, P(0, C0, hA).y + VL * 0.5, zF + 0.04), 'Corner folds + overlaps', 210, -160, t.sealcorner + 10, t.sealcorner + 160); }
    if (on(t.sealstep)) { const pts = []; for (let s = C0 + 0.1; s <= B; s += 0.3) pts.push(V(W / 2 + 0.035, P(0, s, hA).y + 5 * IN, P(0, s).z)); bead(pts, t.sealstep);
      co(pts[3], 'Bead between step flashing + chimney', 210, -180, t.sealstep + 12, t.sealstep + 180); }
    if (on(t.crack)) { const p = V(-W / 2 + 0.6, P(0, C0, hA).y + VL + 1.5 * IN, zF + 0.04); oline([p, p.clone().add(V(0.12, 0.05, 0)), p.clone().add(V(0.2, -0.03, 0)), p.clone().add(V(0.33, 0.04, 0))], '#E7191F', 6, t.crack, 10, false, t.crack + 170);
      co(p, 'Rigid or tar-type sealant cracks', -230, -160, t.crack + 6, t.crack + 170, true); }
    if (on(t.brickmove)) { arrows2(V(-W / 2 - 0.05, yTop - 1.0, zF + 0.2), V(-W / 2 - 0.05, yTop - 1.1, zF + 0.2), t.brickmove, t.brickmove + 160);
      co(V(-W / 2, yTop - 1.0, zF + 0.05), 'Brick expands + contracts', -220, -150, t.brickmove + 6, t.brickmove + 170); }
    if (on(t.list) && d.list) listBox(d.list.title, d.list.items, d.list.at.map(v => (v == null ? 1e9 : (v === 'PRE' ? -100 : v))), t.list, 'cl7');
  },

  // ---------------- cfwall: a wall running up the slope (wall plane x = 0, roof on +x) ----------------
  cfwall() {
    const d = window.__data || {};
    const t = T_({ courses: PRE, steps: PRE, counter: 1e9, reglet: 1e9, lap: 1e9, nofasten: 1e9, open: 1e9, move: 1e9, siding: 1e9, sidlap: 1e9,
      screws: 1e9, spacing: 1e9, seal: 1e9, endopen: 1e9, endfold: 1e9, kick: 1e9, wrb: 1e9, tape: 1e9, notch: 1e9, gap1: 1e9, behind: 1e9, cflap: 1e9,
      water: 1e9, list: 1e9, fastened: 1e9 });
    const wall = d.wall || 'brick';
    const XW = 0, XR = 3.6, N = 7, S0 = 0.25, STOP = S0 + (N + 1) * EXP + 0.4;
    const view = d.view || 'side';
    const keys = {
      side: { target: P(0.9, 1.9, 0.8), r: 9.8, el: 22, az: 64 },
      close: { target: P(0.3, 2.0, 0.6), r: 5.6, el: 20, az: 62 },
      bottom: { target: P(0.4, 0.4, 0.4), r: 6.6, el: 18, az: 70 },
      kick: { target: P(0.25, 0.35, 0.45), r: 4.6, el: 24, az: 52 },
      top: { target: P(0.4, STOP - 0.6, 0.8), r: 6.4, el: 22, az: 70 },
    };
    camKeys(d.cam ? d.cam.map(([f, k]) => [f, keys[k]]) : [[0, keys[view]]]);
    slab([P(XW, 0), P(XW, STOP + 0.4), P(XR, STOP + 0.4), P(XR, 0)], mk.deck(), 0, DECK, PRE);
    beam(P(XR / 2, 0, -0.25).add(V(0, 0, 0.05)), V(1, 0, 0), V(0, 1, 0), null, XR + 0.4, 0.55, 0.1, mk.fasciaM());
    strip([P(-0.1, 0, -0.05).add(V(0, 0, 0.12)), P(-0.1, 0, -0.05).add(V(0, -0.35, 0.16)), P(-0.1, 0, -0.05).add(V(0, -0.35, 0.5)), P(-0.1, 0, -0.05).add(V(0, 0.02, 0.56))], V(1, 0, 0), XR + 0.4, mat('gut7', { color: 0xEDEDED, roughness: 0.5 }));
    const wm = wall === 'brick' ? mk.brick() : (wall === 'stucco' ? mk.stucco7() : mk.osb());
    const wq = [P(XW, -0.9).add(V(0, -1.6, 0)), P(XW, -0.9).add(V(0, 3.0, 0)), P(XW, STOP + 0.4).add(V(0, 3.0, 0)), P(XW, STOP + 0.4).add(V(0, -0.05, 0))];
    slab(wq, wm, 0, 0.1, PRE, V(-1, 0, 0));
    const H0 = DECK + 0.02, DH = 0.03, sk = k => S0 + k * EXP, hk = k => H0 + k * DH;
    const stepOf = k => { const s0 = sk(k + 1) + 0.4 * IN; return { s0, s1: s0 + 8 * IN, h: hk(k) + 0.016 }; };
    const VL = 5 * IN;
    for (let k = 0; k <= N; k++) {
      course(XW + 0.01, XR, sk(k), sk(k) + SHH, hk(k), t.courses < -50 ? PRE : t.courses + k * 10);
      if (k < N && on(t.steps)) { const st = stepOf(k);
        vis(strip([P(XW + 4 * IN, st.s0, st.h), P(XW + 0.02, st.s0, st.h), P(XW + 0.02, st.s0, st.h).add(V(0, VL, 0))], DV, 8 * IN, mk.blk7()), t.steps < -50 ? PRE : t.steps + k * 10, V(0.4, 0.5, 0)); }
    }
    const roofY = s => P(0, s, hk(Math.max(0, Math.min(N, (s - S0) / EXP)))).y;
    // counter flashing
    const cm = d.metal === 'black' ? mk.blk7() : mk.galv7();
    const cf = new T3.Group(); scene.add(cf); const reg = [];
    const xc = XW + 0.045, sA = d.kickStart ? 0.75 : sk(1), sB = STOP - 0.25;
    if (wall === 'brick') {
      const NP = 5, segL = (sB - sA) / NP;
      for (let i = 0; i < NP; i++) { const sa = sA + i * segL - (i ? 1.5 * IN : 0), sb = sA + (i + 1) * segL, yr = roofY(sb) + VL + 2.5 * IN;
        const xi = xc + 0.004 * i;
        poly([V(xi, roofY(sa) + 1.0 * IN, P(0, sa).z), V(xi, roofY(sb) + 1.0 * IN, P(0, sb).z), V(xi, yr, P(0, sb).z), V(xi, yr, P(0, sa).z)], cm, cf);
        reg.push([V(xc + 0.02, yr, P(0, sa).z), V(xc + 0.02, yr, P(0, sb).z)]); }
    } else {   // surface mount: one strip parallel to the roof
      const top = s => roofY(s) + VL + 2.5 * IN;
      poly([V(xc, roofY(sA) + 1.0 * IN, P(0, sA).z), V(xc, roofY(sB) + 1.0 * IN, P(0, sB).z), V(xc, top(sB), P(0, sB).z), V(xc, top(sA), P(0, sA).z)], cm, cf);
      reg.push([V(xc + 0.02, top(sA), P(0, sA).z), V(xc + 0.02, top(sB), P(0, sB).z)]);
    }
    if (wall !== 'siding' && on(t.counter)) { vis(cf, t.counter, V(0.25, 0.3, 0));
      co(V(xc, roofY(1.9) + VL + 1 * IN, P(0, 1.9).z), d.counterText || 'Counter flashing', 210, -190, t.counter + 14, on(t.lap) ? t.lap : t.counter + 160); }
    else vis(cf, 1e9);
    if (on(t.reglet) && wall === 'brick') { reg.forEach((s, i) => oline(s, '#1C1D20', 8, t.reglet + i * 3, 14, false));
      co(reg[2][0].clone().lerp(reg[2][1], 0.5), 'In a mortar-joint reglet', 210, -170, t.reglet + 12, t.reglet + 150); }
    const midS = 2.0, zM = P(0, midS).z, yM = roofY(midS);
    if (on(t.lap)) dim(V(xc + 0.03, yM + 1.0 * IN, zM), V(xc + 0.03, yM + VL, zM), d.lapText || 'Laps the base 4"', t.lap, 1e9, 160, 10);
    if (on(t.nofasten)) { const p = V(xc + 0.03, yM + 3 * IN, P(0, midS + 0.35).z); xMark(p, V(0, 0, 1), V(0, 1, 0), t.nofasten, 1e9, 0.12);
      co(p, d.nofastenText || 'Never nailed or joined to the base', 210, 150, t.nofasten + 6, 1e9, true); }
    if (on(t.fastened)) co(reg[0][1], 'Fastened to the wall only', 210, -170, t.fastened);
    if (on(t.open)) { flow(V(XW + 0.05, yM + 1.3, zM), V(XW + 0.05, yM + VL + 0.02, zM), V(1, 0, 0), t.open, on(t.counter) ? t.counter : t.open + 180, 2, '#E7191F', 45);
      co(V(XW + 0.03, yM + VL + 0.02, zM), 'Top of the base flashing is open', 210, -180, t.open + 6, on(t.counter) ? t.counter : t.open + 180, true); }
    if (on(t.move)) { arrows2(V(xc + 0.05, yM + 1.4, P(0, midS - 0.5).z), V(xc + 0.25, yM + 0.15, P(0, midS - 0.5).z), t.move, t.move + 170);
      co(V(xc + 0.05, yM + 0.9, P(0, midS - 0.5).z), 'Roof and wall move separately', 210, -160, t.move + 8, t.move + 170); }
    if (on(t.siding)) { const sg = new T3.Group(); scene.add(sg);
      for (let i = 0; i < 5; i++) { const yb = roofY(STOP) + VL - 2 * IN + i * 0.5;
        const q = [V(xc + 0.02 + i * 0.0, Math.max(yb, 0), P(0, 0.2).z), V(xc + 0.02, yb, P(0, STOP + 0.4).z), V(xc + 0.02, yb + 0.55, P(0, STOP + 0.4).z), V(xc + 0.02, yb + 0.55, P(0, 0.2).z)];
        // siding bottom edge follows the roof (cut parallel to the roof line, 2" over the step legs)
        const bot = s => roofY(s) + VL - 2 * IN;
        if (i === 0) poly([V(xc + 0.03, bot(0.3), P(0, 0.3).z), V(xc + 0.03, bot(STOP + 0.4), P(0, STOP + 0.4).z), V(xc + 0.03, bot(STOP + 0.4) + 1.6, P(0, STOP + 0.4).z), V(xc + 0.03, bot(0.3) + 1.6, P(0, 0.3).z)], mk.sid7(), sg);
        for (let j = 1; j < 4; j++) oline([V(xc + 0.04, bot(0.3) + j * 0.4 + 0.2, P(0, 0.3).z), V(xc + 0.04, bot(STOP + 0.4) + j * 0.4 + 0.2, P(0, STOP + 0.4).z)], 'rgba(120,110,100,.6)', 3, t.siding + 10, 10, false); break; }
      vis(sg, t.siding, V(0.2, 0.4, 0)); }
    if (on(t.sidlap)) dim(V(xc + 0.06, yM + VL - 2 * IN, zM), V(xc + 0.06, yM + VL, zM), 'Siding 2" over the flashing', t.sidlap, 1e9, 190, 10);
    if (on(t.screws)) { const sp = d.spacing || 1.17; let i = 0;
      for (let s = sA + 0.3; s < sB - 0.1; s += sp, i++) { const yy = roofY(s) + VL + 1.4 * IN, z = P(0, s).z;
        const w = new T3.Mesh(new T3.CylinderGeometry(0.045, 0.045, 0.014, 20), mk.rub7()); w.position.set(xc + 0.012, yy, z); w.rotation.z = Math.PI / 2;
        const h = new T3.Mesh(new T3.CylinderGeometry(0.032, 0.032, 0.022, 6), mk.head7()); h.position.set(xc + 0.03, yy, z); h.rotation.z = Math.PI / 2;
        const g = new T3.Group(); g.add(w, h); scene.add(g); vis(g, t.screws + i * 8, V(0.3, 0, 0)); }
      co(V(xc + 0.04, roofY(sA + 0.3) + VL + 1.4 * IN, P(0, sA + 0.3).z), d.screwText || 'Washer-head fasteners, high on the metal', 210, -180, t.screws + 12, on(t.spacing) ? t.spacing : 1e9); }
    if (on(t.spacing)) { const sp = d.spacing || 1.17, s = sA + 0.3; dim(V(xc + 0.05, roofY(s) + VL + 3.0 * IN, P(0, s).z), V(xc + 0.05, roofY(s + sp) + VL + 3.0 * IN, P(0, s + sp).z), d.spacingText || 'Every 12 to 16"', t.spacing, 1e9, 60, -40); }
    if (on(t.seal)) { reg.forEach((s, i) => bead(s.map(p => p.clone().add(V(0.01, 0.01, 0))), t.seal + i * 5));
      co(reg[reg.length - 1][0].clone().lerp(reg[reg.length - 1][1], 0.5), d.sealText || 'Continuous sealant bead on top', 210, -170, t.seal + 12, t.seal + 170); }
    // end of the run (top): open square end vs folded end
    if (on(t.endopen)) { const z = P(0, sB).z, y0 = roofY(sB) + 1 * IN; oline([V(xc, y0, z), V(xc, y0 + VL + 1.5 * IN, z)], '#E7191F', 9, t.endopen, 10, false, on(t.endfold) ? t.endfold : t.endopen + 170);
      flow(V(xc + 0.6, y0 + 0.4, z - 0.6), V(xc + 0.02, y0 + 0.25, z - 0.02), V(0, 0, 1), t.endopen + 8, on(t.endfold) ? t.endfold : t.endopen + 170, 2, '#E7191F', 45);
      co(V(xc, y0 + 0.3, z), 'Open, square end: wind-driven rain gets behind', 210, -170, t.endopen + 6, on(t.endfold) ? t.endfold : t.endopen + 170, true); }
    if (on(t.endfold)) { const z = P(0, sB).z, y0 = roofY(sB) + 1 * IN, yt = y0 + VL + 1.5 * IN;
      vis(poly([V(xc, y0, z), V(xc + 0.16, y0, z - 0.02), V(xc + 0.16, yt, z - 0.02), V(xc, yt, z)], cm), t.endfold, V(0, 0, 0.2));
      co(V(xc + 0.16, (y0 + yt) / 2, z), 'End folded back + sealed', 210, -150, t.endfold + 10); }
    // kick out at the bottom + counter flashing / siding notched round its wing
    if (on(t.kick)) { const h = hk(0) + 0.016, s1 = sk(1) + 0.4 * IN + 4 * IN + 2 * IN;
      const k = new T3.Group(); scene.add(k);
      strip([P(XW + 4 * IN, 0.05, h), P(XW + 0.025, 0.05, h), P(XW + 0.025, 0.05, h).add(V(0, 6 * IN, 0))], DV, s1 - 0.05, mk.blk7(), k);
      const a = P(XW + 0.025, 0.05, h); poly([a.clone(), a.clone().add(V(0, 6 * IN, 0)), P(XW + 5 * IN, -0.12, h).add(V(0, 0.14, 0.05))], mk.blk7(), k);
      vis(k, t.kick, V(0.3, 0.4, 0)); co(P(XW + 0.2, 0.05, h).add(V(0, 0.4, 0)), 'Kick out', 200, -170, t.kick + 12, t.kick + 150); }
    if (on(t.water)) flow(P(XW + 0.15, 2.4, hk(4) + 0.08), P(XW + 0.5, -0.1, 0.1).add(V(0, -0.2, 0.25)), DN, t.water, 1e9, 3);
    if (on(t.behind)) { flow(P(XW + 0.15, 1.6, 0.2), P(XW + 0.06, -0.4, 0.05).add(V(0, -1.1, 0)), V(1, 0, 0), t.behind, t.behind + 200, 3, '#E7191F', 50);
      co(P(XW + 0.05, -0.5, 0).add(V(0, -0.9, 0)), 'Tucked behind: water goes behind the wall', 200, 120, t.behind + 8, t.behind + 200, true); }
    if (on(t.wrb)) { slab([P(XW, 0.0).add(V(0.035, 1.8, 0)), P(XW, STOP).add(V(0.035, 1.8, 0)), P(XW, STOP).add(V(0.035, VL - 1.5 * IN + hk(3), 0)), P(XW, 0.0).add(V(0.035, VL - 1.5 * IN + hk(0), 0))], mk.wrb7(), 0, 0.01, t.wrb, V(1, 0, 0));
      co(P(XW + 0.05, 1.2, 0).add(V(0, 1.1, 0)), 'WRB laps down over the kick out + steps', 210, -170, t.wrb + 12, on(t.tape) ? t.tape : t.wrb + 160); }
    if (on(t.tape)) { oline([P(XW + 0.05, 0.1, 0).add(V(0, VL - 1.4 * IN + hk(0), 0)), P(XW + 0.05, 0.8, 0).add(V(0, VL - 1.4 * IN + hk(1), 0))], '#C9CDD2', 12, t.tape, 14, false);
      co(P(XW + 0.05, 0.4, 0).add(V(0, VL + hk(0), 0)), 'Tape the cut', 200, -160, t.tape + 8, t.tape + 140); }
    if (on(t.notch)) { const p = P(XW + 0.05, 0.25, hk(0)).add(V(0, 7 * IN, 0)); oline([p.clone().add(V(0, 0, 0.35)), p.clone(), p.clone().add(V(0, -0.3, -0.1))], '#FFD51E', 7, t.notch, 14, false);
      co(p, d.notchText || 'Notched around the wing', 210, -160, t.notch + 8, on(t.gap1) ? t.gap1 : 1e9); }
    if (on(t.gap1)) dim(P(XW + 0.06, 1.0, hk(1) + 0.02), P(XW + 0.06, 1.0, hk(1) + 0.02).add(V(0, 1 * IN + 0.02, 0)), 'About 1" above the roof', t.gap1, 1e9, 190, 0);
    if (on(t.cflap)) dim(P(XW + 0.08, 0.15, hk(0) + 0.03).add(V(0, 1.0, 0)), P(XW + 0.08, 0.15, hk(0) + 0.03).add(V(0, 1.0 - 4 * IN, 0)), 'Counter flashing laps the kick out 4"', t.cflap, 1e9, 200, 0);
    if (on(t.list) && d.list) listBox(d.list.title, d.list.items, d.list.at.map(v => (v == null ? 1e9 : (v === 'PRE' ? -100 : v))), t.list, 'cw7');
  },

  // ---------------- cfprofile: cut-away through the wall at the roof (section in the y-z plane, depth along x) ----------------
  cfprofile() {
    const d = window.__data || {};
    const t = T_({ wall: PRE, base: PRE, groove: 1e9, groovedim: 1e9, pref: 1e9, set: 1e9, wedge: 1e9, fill: 1e9, lap: 1e9, hem: 1e9, gap: 1e9, climb: 1e9,
      noclimb: 1e9, screw: 1e9, washer: 1e9, snug: 1e9, bead: 1e9, wrong: 1e9, backup: 1e9, clean: 1e9, list: 1e9, behind: 1e9, nogap: 1e9 });
    const surf = d.mount === 'surface';
    const LX = 1.6;   // depth of the cut-away
    camKeys(d.cam ? d.cam.map(([f, k]) => [f, k]) : [[0, { target: V(0, 0.42, 0.18), r: d.r || 2.5, el: 14, az: 62 }]]);
    const g0 = new T3.Group(); scene.add(g0);
    // wall (brick or stucco) occupying z < 0, face at z = 0; roof deck at y = 0 running out along +z
    const wallM = surf ? mk.stucco7() : mk.brick();
    beam(V(0, 0.75, -0.25), V(1, 0, 0), V(0, 1, 0), null, LX, 1.9, 0.5, wallM);
    beam(V(0, -0.04, 0.6), V(1, 0, 0), V(0, 1, 0), null, LX, 0.05, 1.2, mk.deck());
    const sh = beam(V(0, 0.01, 0.62), V(1, 0, 0), V(0, 1, 0), null, LX, 0.04, 1.16, mat('shp7', { map: TEX.field, roughness: 0.95 }));
    const yS = 0.035;
    // base (step) flashing: roof leg 4" on the shingle, 5" up the wall
    const BL = 5 * IN, RL = 4 * IN;
    const base = strip([V(0, yS, RL), V(0, yS, 0.006), V(0, yS + BL, 0.006)], V(1, 0, 0), LX - 0.1, mk.blk7()); base.position.x = -LX / 2 + 0.05;
    vis(base, t.base, V(0, 0.3, 0.2));
    if (t.base > -50 && on(t.base)) co(V(0.3, yS + BL * 0.5, 0.01), 'Base (step) flashing', 200, -150, t.base + 10, t.base + 140);
    // reglet: 1" (1.5" preferred) into a mortar joint above the base flashing
    const yR = yS + BL + 1.5 * IN, GD = (d.depth || 1.25) * IN, GH = 0.4 * IN;
    if (!surf) {
      // mortar joints (lines) on the face
      for (let k = -3; k < 9; k++) { const y = yS + k * 2.66 * IN; if (y > 0.02 && y < 1.6) oline([V(-LX / 2, y, 0.002), V(LX / 2, y, 0.002)], 'rgba(200,195,185,.0)', 1, 0, 1, false); }
      if (on(t.groove)) { const gr = beam(V(0, yR, -GD / 2 + 0.002), V(1, 0, 0), V(0, 1, 0), null, LX + 0.004, GH, GD, mk.dark7()); vis(gr, t.groove, V(0, 0, 0));
        oline([V(-LX / 2, yR, 0.01), V(LX / 2, yR, 0.01)], '#FFD51E', 6, t.groove, 30, false, t.groove + 60);
        co(V(LX / 2, yR, -0.02), d.grooveText || 'Grind into the mortar joint', 210, -170, t.groove + 10, on(t.groovedim) ? t.groovedim : t.groove + 150); }
      if (on(t.groovedim)) dim(V(LX / 2 + 0.02, yR + GH, 0.0), V(LX / 2 + 0.02, yR + GH, -GD), d.depthText || 'At least 1" deep', t.groovedim, 1e9, 140, -30);
      if (on(t.pref)) tag(V(LX / 2 + 0.02, yR + GH + 0.25, -GD / 2), '1.5" preferred', t.pref, 1e9, '#1BBC9B', 140, -20);
    }
    // counter flashing: (brick) lip in the reglet, face down over the base, hemmed drip bent slightly away
    const yB = yS + 1.0 * IN, zF = 0.03, m = d.metal === 'black' ? mk.blk7() : mk.galv7();
    const prof = surf
      ? [V(0, yR + 1.2 * IN, 0.006), V(0, yR + 0.6 * IN, 0.006), V(0, yB + 0.5 * IN, zF * 0.6), V(0, yB, zF + 0.035), V(0, yB + 0.4 * IN, zF + 0.05)]
      : [V(0, yR, -GD + 0.01), V(0, yR, zF * 0.5), V(0, yR - 0.3 * IN, zF), V(0, yB + 0.5 * IN, zF), V(0, yB, zF + 0.035), V(0, yB + 0.4 * IN, zF + 0.05)];
    const cfm = strip(prof, V(1, 0, 0), LX - 0.3, m); cfm.position.x = -LX / 2 + 0.15;
    vis(cfm, t.set, V(0, 0, 0.35));
    if (on(t.set)) co(V(0.2, (yR + yB) / 2 + 0.15, zF), d.setText || (surf ? 'Counter flashing fastened flat to the wall' : 'Bent lip set into the reglet'), 200, -160, t.set + 12, on(t.wedge) ? t.wedge : t.set + 150);
    if (on(t.wedge)) { const w = beam(V(0.35, yR + GH * 0.25, -GD * 0.45), V(1, 0, 0), V(0, 1, 0), null, 0.12, GH * 0.5, GD * 0.7, mat('wdg7', { color: 0x6E5A44 })); vis(w, t.wedge, V(0, 0, 0.3));
      co(V(0.35, yR + 0.02, 0.0), 'Wedge it', 210, -150, t.wedge + 8, on(t.fill) ? t.fill : t.wedge + 120); }
    if (on(t.clean)) { flow(V(0.5, yR + 0.25, 0.25), V(0.5, yR, 0.02), V(1, 0, 0), t.clean, t.clean + 120, 2, '#FFFFFF', 40);
      co(V(0.5, yR, 0.0), 'Clean out dust + loose mortar', 210, -170, t.clean + 6, t.clean + 140); }
    if (on(t.fill)) { const f = beam(V(0, yR + GH * 0.5 + 0.01, 0.012), V(1, 0, 0), V(0, 1, 0), null, LX - 0.3, GH * 1.9, 0.03, mk.seal7()); vis(f, t.fill, V(0, 0, 0.1));
      bead([V(-LX / 2 + 0.15, yR + 0.012, 0.03), V(LX / 2 - 0.15, yR + 0.012, 0.03)], t.fill + 4);
      co(V(-0.3, yR + 0.015, 0.03), d.fillText || 'Fill with urethane, tool it smooth', -220, -170, t.fill + 10); }
    if (on(t.lap)) dim(V(LX / 2 - 0.1, yB, zF + 0.06), V(LX / 2 - 0.1, yS + BL, zF + 0.06), d.lapText || 'Laps the base 4"', t.lap, 1e9, 150, 20);
    if (on(t.hem)) co(V(-0.3, yB, zF + 0.04), 'Hemmed drip edge', -220, 140, t.hem + 6, 1e9);
    if (on(t.gap)) { oline([V(-0.45, yB + 0.3 * IN, zF + 0.04), V(-0.45, yB + 0.3 * IN, 0.012)], '#FFD51E', 6, t.gap, 10, false);
      co(V(-0.45, yB + 0.35 * IN, 0.02), 'Bent slightly away: metals don\'t touch', -230, -150, t.gap + 8); }
    if (on(t.climb)) { flow(V(0.45, yB - 0.05, 0.03), V(0.45, yB + 0.32, 0.016), V(1, 0, 0), t.climb, on(t.noclimb) ? t.noclimb : t.climb + 200, 2, '#E7191F', 40);
      co(V(0.45, yB + 0.2, 0.02), 'No drip or gap: water climbs between the layers', 210, -160, t.climb + 6, on(t.noclimb) ? t.noclimb : t.climb + 200, true); }
    if (on(t.noclimb)) { flow(V(0.45, yB + 0.2, zF + 0.08), V(0.45, yS + 0.02, zF + 0.25), V(1, 0, 0), t.noclimb, 1e9, 2); co(V(0.45, yB - 0.02, zF + 0.1), 'The drip sheds it off', 210, 130, t.noclimb + 8); }
    if (on(t.behind)) { flow(V(0.5, yR + 0.5, 0.05), V(0.5, yR + 0.02, 0.02), V(1, 0, 0), t.behind, t.behind + 200, 2, d.behindBad ? '#E7191F' : '#2F9BE0', 45);
      co(V(0.5, yR + 0.25, 0.03), d.behindText || 'Water can\'t get behind the top edge', 210, -170, t.behind + 6, t.behind + 200, d.behindBad); }
    // screw with a neoprene washer (surface mount / exposed fasteners)
    if (on(t.screw)) { const yy = yR + 0.6 * IN, g = new T3.Group(); scene.add(g);
      const sh2 = new T3.Mesh(new T3.CylinderGeometry(0.012, 0.012, 0.22, 10), mk.head7()); sh2.rotation.x = Math.PI / 2; sh2.position.set(0, yy, -0.1); g.add(sh2);
      const wsh = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.05, 0.016, 24), mk.rub7()); wsh.rotation.x = Math.PI / 2; wsh.position.set(0, yy, 0.02); g.add(wsh);
      const hd = new T3.Mesh(new T3.CylinderGeometry(0.036, 0.036, 0.022, 6), mk.head7()); hd.rotation.x = Math.PI / 2; hd.position.set(0, yy, 0.04); g.add(hd);
      vis(g, t.screw, V(0, 0, 0.35));
      if (on(t.washer)) co(V(0, yy, 0.03), d.washerText || 'Rubber / neoprene washer under the head', 210, -170, t.washer, on(t.snug) ? t.snug : t.washer + 170);
      if (on(t.snug)) co(V(0, yy, 0.03), d.snugText || 'Snug: washer compresses, doesn\'t squish out', 210, -170, t.snug); }
    if (on(t.bead)) { bead([V(-LX / 2 + 0.15, yR + 1.2 * IN + 0.01, 0.014), V(LX / 2 - 0.15, yR + 1.2 * IN + 0.01, 0.014)], t.bead);
      co(V(-0.35, yR + 1.2 * IN, 0.02), d.beadText || 'Sealant bead along the top edge', -230, -160, t.bead + 10); }
    if (on(t.wrong)) { const p = V(-0.2, yR + 0.012, 0.035); oline([p, p.clone().add(V(0.08, 0.02, 0)), p.clone().add(V(0.15, -0.01, 0)), p.clone().add(V(0.24, 0.015, 0))], '#E7191F', 5, t.wrong, 10, false, t.wrong + 170);
      co(p, d.wrongText || 'Wrong sealant: won\'t stick, breaks down in sun', -230, -170, t.wrong + 6, t.wrong + 170, true); }
    if (on(t.backup)) tag(V(0, yR + 0.55, 0.0), d.backupText || 'Second line of defense - never instead of a lap', t.backup, 1e9, '#1BBC9B', 0, -40);
    if (on(t.list) && d.list) listBox(d.list.title, d.list.items, d.list.at.map(v => (v == null ? 1e9 : (v === 'PRE' ? -100 : v))), t.list, 'cp7');
  },

  // ---------------- cfcorner: counter flashing turning a chimney corner (exterior) and an inside corner ----------------
  cfcorner() {
    const d = window.__data || {};
    const t = T_({ wall: PRE, butt: 1e9, notch: 1e9, fold: 1e9, ext: 1e9, inner: 1e9, overlap: 1e9, rivet: 1e9, seal: 1e9, cont: 1e9, flowdir: 1e9 });
    const kind = d.kind || 'exterior', A1 = 1.6;
    camKeys([[0, kind === 'exterior' ? { target: V(0.0, 0.45, 0.0), r: 4.2, el: 16, az: 45 } : { target: V(-A1 + 0.45, 0.45, -A1 + 0.45), r: 3.6, el: 18, az: 45 }]]);
    const HB = 1.6;   // brick box (exterior corner at the origin, faces +x and +z), or an L for the interior corner
    const bm = mk.brick();
    if (kind === 'exterior') { beam(V(-A1 / 2, HB / 2 - 0.2, -A1 / 2), V(1, 0, 0), V(0, 1, 0), null, A1, HB, A1, bm); }
    else { beam(V(-A1 / 2, HB / 2 - 0.2, -A1 - 0.25), V(1, 0, 0), V(0, 1, 0), null, A1, HB, 0.5, bm); beam(V(-A1 - 0.25, HB / 2 - 0.2, -A1 / 2), V(1, 0, 0), V(0, 1, 0), null, 0.5, HB, A1, bm); }
    slab([V(-A1 - 0.6, -0.2, 0.9), V(-A1 - 0.6, -0.2, -A1 - 0.6), V(0.9, -0.2, -A1 - 0.6), V(0.9, -0.2, 0.9)], mk.deck(), 0, 0.03, PRE, V(0, 1, 0));
    const y0 = 0.2, y1 = 0.75, LIP = 0.08, m = d.metal === 'black' ? mk.blk7() : mk.galv7();
    // a counter flashing face panel along an axis, with its top lip turned into the wall
    const panel = (p0, dir, len, n, parent) => { const g = parent || new T3.Group(); if (!parent) scene.add(g);
      strip([p0.clone().add(n.clone().multiplyScalar(-LIP)).setY(y1), p0.clone().setY(y1), p0.clone().setY(y0)], dir, len, m, g); return g; };
    if (kind === 'exterior') {
      const o = 0.012, fx = V(0, 0, o), fz = V(o, 0, 0);   // faces: z = 0 (+z normal) running along -x; x = 0 (+x normal) running along -z
      if (on(t.butt)) { const a = panel(V(-A1, 0, o), V(1, 0, 0), A1 - 0.02, V(0, 0, 1)), b = panel(V(o, 0, -A1), V(0, 0, 1), A1 - 0.02, V(1, 0, 0));
        const bEnd = on(t.notch) ? t.notch : (on(t.fold) ? t.fold : 1e9); vis(a, t.butt, V(0, 0.2, 0), bEnd); vis(b, t.butt + 6, V(0, 0.2, 0), bEnd);
        oline([V(0.02, y0, 0.02), V(0.02, y1, 0.02)], '#E7191F', 10, t.butt + 18, 10, false, bEnd);
        co(V(0.02, (y0 + y1) / 2, 0.02), 'Butt joint opens and leaks', 210, -170, t.butt + 22, bEnd, true); }
      if (on(t.notch)) { const flat1 = new T3.Group(); scene.add(flat1);
        panel(V(-A1, 0, o), V(1, 0, 0), A1 + 0.5, V(0, 0, 1), flat1); vis(flat1, t.notch, V(0, 0.3, 0.3), on(t.fold) ? t.fold : 1e9);
        oline([V(-0.05, y1 + 0.005, o - LIP), V(0, y1 + 0.005, o + 0.01), V(0.05, y1 + 0.005, o - LIP)], '#FFD51E', 7, t.notch + 14, 14, false, on(t.fold) ? t.fold + 20 : 1e9);
        co(V(0, y1, o), d.notchText || 'V-notch the top lip at the corner', 210, -170, t.notch + 16, on(t.fold) ? t.fold : 1e9); }
      if (on(t.fold)) { const g = new T3.Group(); scene.add(g);
        panel(V(-A1, 0, o), V(1, 0, 0), A1 + o, V(0, 0, 1), g); panel(V(o, 0, o), V(0, 0, -1), A1, V(1, 0, 0), g);
        vis(g, t.fold, V(0, 0, 0));
        co(V(o, (y0 + y1) / 2, -0.3), d.foldText || 'Fold the face around: one piece, no seam', 210, -170, t.fold + 10); }
    } else {
      const o = 0.012;   // inner corner at (-A1, *, -A1): faces z = -A1 (+z normal) and x = -A1 (+x normal)
      if (on(t.inner)) { const a = panel(V(-A1, 0, -A1 + o), V(1, 0, 0), A1 - 0.05, V(0, 0, 1)); vis(a, t.inner, V(0, 0.2, 0));
        co(V(-A1 + 0.8, y0 + 0.2, -A1 + o), 'Cut through the lip', 210, -160, t.inner + 10, on(t.overlap) ? t.overlap : 1e9); }
      if (on(t.overlap)) { const b = panel(V(-A1 + o + 0.002, 0, -A1 + 2 * IN + o), V(0, 0, 1), A1 - 0.05 - 2 * IN, V(1, 0, 0));
        // the upper piece's leading 2" laps round onto the other face
        const lapg = new T3.Group(); scene.add(lapg); strip([V(-A1 + o + 0.004, y1, -A1 + 0.03), V(-A1 + o + 0.004, y0, -A1 + 0.03)], V(1, 0, 0), 2 * IN, m, lapg);
        vis(b, t.overlap, V(0.3, 0.2, 0)); vis(lapg, t.overlap + 6, V(0.1, 0, 0));
        dim(V(-A1 + 0.02, y1 + 0.06, -A1 + 0.04), V(-A1 + 2 * IN + 0.02, y1 + 0.06, -A1 + 0.04), d.overlapText || 'Upper over lower, 2"+', t.overlap + 12, 1e9, 0, -40); }
      if (on(t.flowdir)) flow(V(-A1 + 0.1, y1 + 0.5, -0.1), V(-A1 + 0.1, y0 - 0.1, -A1 + 0.3), V(1, 0, 0), t.flowdir, 1e9, 2);
      if (on(t.rivet)) { for (const y of [0.35, 0.6]) { const r = new T3.Mesh(new T3.CylinderGeometry(0.018, 0.018, 0.012, 12), mk.head7()); r.position.set(-A1 + 1 * IN, y, -A1 + o + 0.02); r.rotation.x = Math.PI / 2; vis(r, t.rivet, V(0, 0, 0.1)); }
        co(V(-A1 + 1 * IN, 0.47, -A1 + 0.03), d.rivetText || 'Rivet + seal the overlap', 200, -160, t.rivet + 8); }
    }
    if (on(t.seal)) { bead(kind === 'exterior' ? [V(0.02, y1 + 0.01, 0.02), V(0.02, y0, 0.02)] : [V(-A1 + 2 * IN + 0.01, y1 + 0.01, -A1 + 0.05), V(-A1 + 2 * IN + 0.01, y0, -A1 + 0.05)], t.seal);
      if (kind === 'exterior') co(V(0.02, y1, 0.02), 'Sealed', 200, -150, t.seal + 10); }
    if (on(t.cont)) tag(V(-0.6, y1 + 0.45, 0.0), d.contText || 'Continuous flashing = fewer leaks', t.cont, 1e9, '#1BBC9B', 0, -30);
  },
});
})();
