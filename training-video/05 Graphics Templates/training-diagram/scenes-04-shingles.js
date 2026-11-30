/* ======== 04 Shingles and Valleys (2026-11-18) ========
   Shingle-layout scenes, loaded after template.html's main script (uses its helpers: sheet, DP, dq, strip, beam,
   spike, show, callout, oline, flow, panel, T_, ON, CAM, ticks, TEX, mat, mk).
   Materials match the job footage: light-grey laminated field shingles (darker laminate shadow tabs, white nail strip),
   grey starter strip with a black factory sealant line along its leading edge, charcoal synthetic underlayment,
   black ice & water shield, black W-valley metal, dark-brown drip edge, silver coil-nail heads.  Units: feet.
   Shingle = 13 1/4 x 39 3/8 in, 5 5/8 in exposure (Duration); starter 7 3/4 x 39 3/8 in.            */
(function () {
const SHL = 39.375 / 12, SHH = 13.25 / 12, EXP = 5.625 / 12, NAILY = 6.25 / 12, STH = 7.75 / 12;

// sheets can carry a per-frame hook (o.pre) that bends their corners before the geometry is rebuilt (peeling edge)
const _us = updateSheet;
updateSheet = (o, f) => { if (o.pre) o.pre(f, o); _us(o, f); };   // eslint-disable-line no-global-assign

function bigTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h, A.rng(w + h));
  const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t;
}
function grain(g, r, x, y, w, h, n, lo, hi, a) {
  for (let i = 0; i < n; i++) { const v = lo + r() * (hi - lo); g.fillStyle = `rgba(${v | 0},${v | 0},${(v + 5) | 0},${a})`; g.fillRect(x + r() * w, y + r() * h, 2.2, 2.2); }
}
// full field shingle: canvas top = up-slope edge. Headlap (covered) above the exposure line, white nail strip on it.
TEX.field = bigTex(2048, 690, (g, w, h, r) => {
  const yE = h * (1 - EXP / SHH), yN = h * (1 - NAILY / SHH), nb = h * (0.9 / 13.25);
  g.fillStyle = '#767A80'; g.fillRect(0, 0, w, h); grain(g, r, 0, 0, w, yE, 16000, 85, 150, 0.5);
  g.fillStyle = '#DEDBD2'; g.fillRect(0, yN - nb / 2, w, nb);
  g.strokeStyle = 'rgba(120,118,108,.35)'; g.lineWidth = 2;
  for (let x = 0; x < w; x += 12) { g.beginPath(); g.moveTo(x, yN - nb / 2); g.lineTo(x + 9, yN + nb / 2); g.stroke(); }
  g.fillStyle = '#9B9FA5'; g.fillRect(0, yE, w, h - yE); grain(g, r, 0, yE, w, h - yE, 20000, 110, 200, 0.55);
  // laminate: dragon-tooth cut-outs show the darker lower layer
  let x = r() * 60;
  while (x < w) { const tw = (4 + r() * 7) / 39.375 * w, cw = (2.5 + r() * 4) / 39.375 * w, ch = (0.4 + r() * 0.5) * (h - yE), sh = 70 + r() * 25;
    g.fillStyle = `rgb(${sh | 0},${(sh + 3) | 0},${(sh + 8) | 0})`; g.fillRect(x + tw, h - ch, cw, ch); grain(g, r, x + tw, h - ch, cw, ch, 600, 50, 110, 0.6); x += tw + cw; }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h - 5, w, 5);
});
// starter strip: canvas bottom = leading (eave) edge; black factory sealant line 3/4-1 1/2 in up from it
TEX.starter = bigTex(2048, 404, (g, w, h, r) => {
  g.fillStyle = '#8C9096'; g.fillRect(0, 0, w, h); grain(g, r, 0, 0, w, h, 16000, 100, 185, 0.55);
  const y0 = h * (1 - 1.5 / 7.75), y1 = h * (1 - 0.75 / 7.75);
  g.fillStyle = '#16171A'; for (let x = 10; x < w; x += 3.9 / 39.375 * w) g.fillRect(x, y0, 3.0 / 39.375 * w, y1 - y0);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, h - 4, w, 4);
});

// a roof plane: P(x, s, h) = o + ex*x + eu*s + en*h  (ex along the eave, eu up the slope, en = up normal)
function plane(o, ex, eu, en) {
  return { o, ex, eu, en, P: (x, s, h = 0) => o.clone().add(ex.clone().multiplyScalar(x)).add(eu.clone().multiplyScalar(s)).add(en.clone().multiplyScalar(h)) };
}
const RP = plane(V(0, 0, DZ0), DE, DV, DN);     // the decking/drip-edge scenes' 6:12 plane, eave at s = 0
// a shingle-material slab from 4 plane-coordinate corners [x, s] (a, b = one end; uv per corner into the full texture)
function piece(pl, pts, uv, lift, tex, f0, extra = {}, th = 0.012) {
  const m = mat('shp', { map: tex, roughness: 0.95 });
  return sheet(Object.assign({ quad: pts.map(([x, s]) => pl.P(x, s)), mat: m, base: lift, t: th, up: pl.en, uvq: uv,
    drop: f0 < 0 ? null : [f0, 16], dropDist: 0.9 }, extra));
}
// rectangular piece x0..x1, bottom edge at s0; u0 = where the left end sits along a full shingle (cut pieces)
function shRect(pl, x0, x1, s0, lift, f0, o = {}) {
  const h = o.h || SHH, tex = o.tex || TEX.field, u0 = o.u0 || 0, u1 = u0 + (x1 - x0) / SHL;
  return piece(pl, [[x0, s0], [x0, s0 + h], [x1, s0 + h], [x1, s0]], [[u0, 0], [u0, 1], [u1, 1], [u1, 0]], lift, tex, f0, o.extra || {});
}
function hideAt(f1, d = 12) { return f1 < 1e8 ? { hide: [f1, d] } : {}; }
function redNail(p, n, f0, f1) {
  const m = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, 0.03, 16), mat('rn', { color: 0xE7191F, roughness: 0.4, metalness: 0.2 }));
  m.position.copy(p).add(n.clone().multiplyScalar(0.012)); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); scene.add(m); show(m, f0, V(0, 0, 0), f1); return m;
}
function xMark(p, n, ax, f0, f1, sz = 0.16) {   // red X drawn on the overlay at p (ax = a direction in the plane)
  const ay = new T3.Vector3().crossVectors(n, ax).normalize(), a = ax.clone().normalize().multiplyScalar(sz), b = ay.multiplyScalar(sz);
  oline([p.clone().sub(a).sub(b), p.clone().add(a).add(b)], '#E7191F', 9, f0, 6, false, f1);
  oline([p.clone().sub(a).add(b), p.clone().add(a).sub(b)], '#E7191F', 9, f0 + 4, 6, false, f1);
}
// small tag on the overlay attached to a 3D point (no leader) - cut lengths, dimensions
const tags = [];
function tag(at, text, f0, f1 = 1e9, col = '#FFD51E') {
  const el = document.createElement('div'); el.textContent = text;
  Object.assign(el.style, { position: 'absolute', font: '700 26px Poppins', color: '#1C2530', background: col, padding: '3px 10px 2px', borderRadius: '4px',
    whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,.4)', opacity: 0 });
  document.getElementById('labs').appendChild(el); tags.push({ at, el, f0, f1 });
}
ticks.push(f => { cam.updateMatrixWorld(); for (const t of tags) { const [x, y] = project(t.at); const k = A.ease.outCubic(A.p(f, t.f0, 10)) * (1 - A.p(f, t.f1, 10));
  t.el.style.left = (x - t.el.offsetWidth / 2) + 'px'; t.el.style.top = (y - 18) + 'px'; t.el.style.opacity = k; } });

// deck + synthetic underlayment + eave drip edge (+ rake board and rake drip edge at x = XL)
function shRoof(XL, XR, SL, rake = true) {
  sheet({ quad: dq(XL - 0.02, XR, 0, SL), mat: mk.deck(), t: DECK, texScale: 4 });
  sheet({ quad: dq(XL, XR, 0.0, SL), mat: mk.syn(), base: DECK + 0.012, t: 0.006, texScale: 4 });
  beam(V((XL + XR) / 2, -0.33, DZ0 - 0.07), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), XR - XL + 0.3, 0.62, 0.12, mk.fasciaM());
  const FL = 0.3, DHh = DECK + 0.006;
  strip([DP(XL - 0.05, FL, DHh), DP(XL - 0.05, 0, DHh), V(XL - 0.05, -0.30, DZ0 + 0.035), V(XL - 0.05, -0.38, DZ0 + 0.13)], DE, XR - XL + 0.05, mk.drip());
  if (rake) {
    beam(DP(XL + 0.06, SL / 2, -0.33), DV, DN, DE, SL, 0.62, 0.12, mk.fasciaM());
    const HR = DECK + 0.022;
    strip([DP(XL + FL, 0, HR), DP(XL, 0, HR), DP(XL - 0.035, 0, HR - 0.32), DP(XL - 0.13, 0, HR - 0.4)], DV, SL, mk.drip());
  }
}
const L0 = DECK + 0.034;                     // starter lift (above the rake drip edge flange)
const LC = k => L0 + 0.05 + k * 0.014;       // field course k lift (clears the starter nail heads)

Object.assign(SCENES, {
  // 01 Where to nail / 02 Tar-lines sealed / 03 Stagger - the starter strip along the eave at the rake corner
  starter() {
    const t = T_({ starter: 4, overhang: 1e9, seal: 1e9, high: 1e9, low: 1e9, nails: 1e9, flush: 1e9, course: 1e9, cover: 1e9, peel: 1e9,
      rake: 1e9, cut: 1e9, aligned: 1e9, joints: 1e9, butt: 1e9, cold: 1e9 });
    const XL = -3.0, XR = 9.5, SL = 5, OH = 0.5 / 12, CUT = 6.5 / 12;
    CAM = { target: DP(XL + 2.7, 0.7, 0), r: 8.4, el: 32, az0: -14, az1: -5, push: 0.9 };
    shRoof(XL, XR, SL);
    const x0 = XL - OH, sb = -OH;
    const row = (cut, f0, f1) => { const out = []; let x = x0, i = 0;
      while (x < XR - 0.01) { const L = (i === 0 && cut) ? SHL - CUT : SHL, xe = Math.min(x + L, XR), u0 = (i === 0 && cut) ? CUT / SHL : 0;
        out.push({ x0: x, x1: xe, sh: shRect(RP, x, xe, sb, L0, f0 < 0 ? -1 : f0 + i * 6, { h: STH, tex: TEX.starter, u0, extra: hideAt(f1) }) }); x += L; i++; }
      return out; };
    const final = ON(t.cut) ? row(true, t.cut + 26, 1e9) : row(true, t.starter, 1e9);
    if (ON(t.cut)) {
      const pre = row(false, t.aligned < t.starter ? t.aligned : t.starter, t.cut + 14);
      oline([DP(x0 + CUT, sb, L0 + 0.03), DP(x0 + CUT, sb + STH, L0 + 0.03)], '#FFD51E', 7, t.cut, 10, false, t.cut + 16);
      tag(DP(x0 + CUT / 2, sb + STH * 0.5, L0 + 0.05), 'Cut 6 1/2"', t.cut + 4, t.cut + 40);
      callout(DP(x0 + 0.2, sb + 0.2, L0), 'Trim 6 1/2" off the rake end', -60, -230, t.cut + 6, t.cut + 70);
    }
    callout(DP(XL + 4.2, sb + STH * 0.6, L0 + 0.02), 'Starter strip: first row along the eave', 120, -250, t.starter + 10, Math.min(t.overhang, t.seal, t.high, t.nails, t.cut, t.aligned, t.rake) + 4);
    // overhang past the drip edge
    if (ON(t.overhang)) {
      oline([DP(XL + 1.4, 0, L0 + 0.04), DP(XL + 1.4, sb, L0 + 0.04)], '#FFD51E', 8, t.overhang, 8, false, t.overhang + 120);
      callout(V(XL + 1.4, -0.05, DZ0 + 0.06), 'Hangs 1/4 - 3/4" past the drip edge', -90, 170, t.overhang + 6, t.overhang + 120);
    }
    // factory sealant line
    if (ON(t.seal)) {
      oline([DP(x0 + 0.05, sb + 1.12 / 12, L0 + 0.03), DP(XL + 6.4, sb + 1.12 / 12, L0 + 0.03)], '#FFD51E', 6, t.seal, 22, false, t.seal + 150);
      callout(DP(XL + 3.6, sb + 1.12 / 12, L0 + 0.02), 'Factory sealant: at the eave edge, facing up', 80, 190, t.seal + 12, t.seal + 150);
    }
    // wrong nail heights (Why)
    const nl = L0 + 0.016;
    if (ON(t.high)) { for (const x of [XL + 1.2, XL + 2.2]) redNail(DP(x, sb + 6.4 / 12, nl), DN, t.high, t.nails);
      callout(DP(XL + 2.2, sb + 6.4 / 12, nl), 'Too high: field nails hit them', 150, -210, t.high + 6, t.nails, true); }
    if (ON(t.low)) { for (const x of [XL + 3.3, XL + 4.3]) redNail(DP(x, sb + 0.55 / 12, nl), DN, t.low, t.nails);
      callout(DP(XL + 4.3, sb + 0.55 / 12, nl), 'Too low: heads show or crack the edge', 120, 170, t.low + 6, t.nails, true); }
    // correct nails: 5 per starter, 2-3 in up from the leading edge, spaced evenly
    if (ON(t.nails)) {
      let k = 0; for (const p of final) { const L = p.x1 - p.x0; if (p.x0 > XL + 7) break;
        for (const fr of [0.04, 0.27, 0.5, 0.73, 0.96]) { const x = p.x0 + fr * L; if (x > XR - 0.1) continue; spike(DP(x, sb + 2.5 / 12, nl), DN, t.nails + k++ * 3); } }
      callout(DP(XL + 2.3, sb + 2.5 / 12, nl), '5 nails per starter, 2-3" up from the edge', 110, -220, t.nails + 10, Math.min(t.course, t.flush) + 2);
      oline([DP(XL + 0.6, sb, nl + 0.03), DP(XL + 0.6, sb + 2.5 / 12, nl + 0.03)], '#FFD51E', 7, t.nails + 18, 8, false, Math.min(t.course, t.flush));
    }
    if (ON(t.flush)) callout(DP(XL + 3.4, sb + 2.5 / 12, nl), 'Every nail flush', 120, -200, t.flush + 6, t.course + 2);
    // aligned joints (03 Why): a first course straight over un-cut starter
    const course = (f0, f1) => { const out = []; let x = x0, i = 0;
      while (x < XR - 0.01) { const xe = Math.min(x + SHL, XR); out.push(shRect(RP, x, xe, sb, LC(0), f0 < 0 ? -1 : f0 + i * 8, { extra: hideAt(f1) })); x += SHL; i++; } return out; };
    if (ON(t.aligned)) {
      course(t.aligned, ON(t.cut) ? t.cut : 1e9);
      for (let i = 1; i < 3; i++) oline([DP(x0 + i * SHL, sb - 0.02, LC(1)), DP(x0 + i * SHL, sb + SHH, LC(1))], '#E7191F', 7, t.aligned + 30, 10, false, t.cut);
      flow(DP(x0 + SHL, sb + SHH + 0.6, 0.12), DP(x0 + SHL, sb + 0.05, 0.12), DN, t.aligned + 36, t.cut, 2);
      callout(DP(x0 + SHL, sb + 0.4, LC(1)), 'Joints line up: a straight path to the deck', 130, -230, t.aligned + 34, t.cut, true);
    }
    if (ON(t.butt)) callout(DP(final[1].x0, sb + STH * 0.5, L0 + 0.02), 'The rest butted tight', 120, -220, t.butt + 6, t.course);
    // cold weather: four 1 in dabs of roofing cement
    if (ON(t.cold)) {
      panel(['Below 40°F:', 'hand-seal with four', '1" dabs of roofing cement'], t.cold, t.cold + 200);
      for (let i = 0; i < 4; i++) { const d = new T3.Mesh(new T3.CircleGeometry(0.06, 20), mat('dab', { color: 0x111214, roughness: 0.6 }));
        d.position.copy(DP(final[1].x0 + 0.35 + i * 0.85, sb + 1.0 / 12, L0 + 0.02)); d.quaternion.setFromUnitVectors(V(0, 0, 1), DN); scene.add(d); show(d, t.cold + 10 + i * 6, DN.clone().multiplyScalar(0.3)); }
    }
    // rake starter: up the rake, sealant on the outside (rake) edge
    if (ON(t.rake)) {
      let s = sb + STH, i = 0;
      while (s < SL - 0.1) { const se = Math.min(s + SHL, SL);
        piece(RP, [[x0, s], [x0, se], [x0 + STH, se], [x0 + STH, s]], [[0, 0], [(se - s) / SHL, 0], [(se - s) / SHL, 1], [0, 1]], L0, TEX.starter, t.rake + i++ * 8); s = se; }
      callout(DP(x0 + 0.05, 2.4, L0), 'Starter up the rakes: sealant on the outside edge', 120, -200, t.rake + 14, t.rake + 160);
    }
    // the first course
    if (ON(t.course)) {
      const cr = course(t.course, 1e9);
      if (ON(t.peel)) {   // wind grabs the edge: the first shingle's bottom edge lifts (02 Why)
        const o = cr[0], q0 = o.quad.map(p => p.clone());
        o.pre = (f) => { const k = A.ease.inOutCubic(A.p(f, t.peel, 30)) * (1 - A.ease.inOutCubic(A.p(f, t.peel + 150, 20)));
          const w = Math.sin(f * 0.35) * 0.04 * k;
          o.quad[0] = q0[0].clone().add(DN.clone().multiplyScalar(0.55 * k + w)).add(DV.clone().multiplyScalar(0.25 * k));
          o.quad[3] = q0[3].clone().add(DN.clone().multiplyScalar(0.55 * k + w)).add(DV.clone().multiplyScalar(0.25 * k)); };
        flow(DP(XL + 1.2, -1.6, 0.25), DP(XL + 1.2, 0.1, 0.25), DV.clone().negate(), t.peel, t.peel + 160, 3, '#FFFFFF', 40);
        callout(DP(XL + 1.6, sb + 0.4, LC(0) + 0.4), 'Upside down, dirty or too cold: the edge peels', 150, -230, t.peel + 10, t.peel + 160, true);
      }
      callout(DP(XL + 2.8, sb + 0.5, LC(0)), ON(t.cut) ? 'Full shingle, even with the cut edge' : 'First course covers every nail', 130, -230, t.course + 24, ON(t.joints) ? t.joints : (ON(t.peel) ? t.peel : 1e9));
    }
    if (ON(t.cover)) callout(DP(XL + 2.8, sb + 0.5, LC(0)), 'Sealant lands under the first course\'s bottom edge', 130, -230, t.cover + 6);
    if (ON(t.joints)) {   // starter joint vs course joint: 6 1/2 in apart
      const js = final[0].x1, jc = x0 + SHL, yy = sb + 0.12;
      oline([DP(js, sb - 0.02, LC(1)), DP(js, sb + STH, LC(1))], '#FFD51E', 6, t.joints, 10, true);
      oline([DP(jc, sb - 0.02, LC(1)), DP(jc, sb + SHH, LC(1))], '#1BBC9B', 6, t.joints + 4, 10, true);
      oline([DP(js, yy, LC(1)), DP(jc, yy, LC(1))], '#FFD51E', 8, t.joints + 14, 8, false);
      tag(DP((js + jc) / 2, yy - 0.12, LC(1)), '6 1/2"', t.joints + 18);
      callout(DP(jc, sb + 0.6, LC(1)), 'Joints at least 4" apart', 140, -220, t.joints + 24);
    }
  },

  // 04 Step pattern / 07 Starting direction / 08 Determining reveal - field courses at the rake
  steps() {
    const t = T_({ zipper: 1e9, courses: 4, cutlabels: 1e9, offset: 1e9, accept: 1e9, exposure: 1e9, chalk: 1e9, norack: 1e9,
      start: 1e9, across: 1e9, visible: 1e9, tape: 1e9 });
    const XL = -3.0, XR = 8.5, SL = 5.4, OH = 0.5 / 12, CUT = 6.5 / 12, x0 = XL - OH, sb = -OH, NC = (window.__data && window.__data.n) || 7;
    CAM = { target: DP(XL + 3.2, 1.8, 0), r: 11.5, el: 30, az0: -10, az1: -2, push: 0.92 };
    shRoof(XL, XR, SL);
    // starter (cut 6 1/2 in at the rake) already down
    { let x = x0, i = 0; while (x < XR - 0.01) { const L = i === 0 ? SHL - CUT : SHL, xe = Math.min(x + L, XR); shRect(RP, x, xe, sb, L0, -1, { h: STH, tex: TEX.starter, u0: i === 0 ? CUT / SHL : 0 }); x += L; i++; } }
    const layCourse = (k, cut, f0, f1) => { let x = x0, i = 0; const s0 = sb + k * EXP, out = [];
      while (x < XR - 0.01) { const L = i === 0 ? SHL - cut : SHL, xe = Math.min(x + L, XR);
        out.push({ x0: x, x1: xe, sh: shRect(RP, x, xe, s0, LC(k), f0 < 0 ? -1 : f0 + i * 3, { u0: i === 0 ? cut / SHL : 0, extra: hideAt(f1) }) }); x += L; i++; }
      return out; };
    // the wrong way: every course starts with a full shingle - joints stack into a zipper
    if (ON(t.zipper)) {
      for (let k = 0; k < NC; k++) layCourse(k, 0, t.zipper + k * 5, t.courses - 6);
      for (const xj of [x0 + SHL, x0 + 2 * SHL]) oline([DP(xj, sb, LC(NC) + 0.02), DP(xj, sb + (NC - 1) * EXP + SHH, LC(NC) + 0.02)], '#E7191F', 7, t.zipper + 40, 16, false, t.courses - 6);
      flow(DP(x0 + SHL, sb + (NC - 1) * EXP + 0.9, 0.2), DP(x0 + SHL, sb + 0.1, 0.2), DN, t.zipper + 50, t.courses - 6, 3);
      callout(DP(x0 + SHL, sb + NC * EXP * 0.6, LC(NC)), 'Joints line up: water path + zipper line', 150, -230, t.zipper + 46, t.courses - 6, true);
    }
    const CUTS = [0, 6.5, 13, 19.5, 26, 32.5].map(v => v / 12), LBL = ['Full', '- 6 1/2"', '- 13"', '- 19 1/2"', '- 26"', '- 32 1/2"'];
    const C = [];
    for (let k = 0; k < NC; k++) C.push(layCourse(k, CUTS[k % 6], t.courses + k * 14, 1e9));
    if (ON(t.cutlabels)) for (let k = 0; k < Math.min(NC, 6); k++) { const p = C[k][0]; tag(DP(Math.max((p.x0 + p.x1) / 2, x0 + 0.35), sb + k * EXP + EXP * 0.5, LC(k) + 0.02), LBL[k], t.cutlabels + k * 14, t.cutlabels + 200); }
    if (ON(t.offset)) {   // offset between the joints of courses 1 and 2
      const j1 = C[1][0].x1, j2 = C[2][0].x1, s2 = sb + 2 * EXP + 0.12;
      oline([DP(j2, s2, LC(3)), DP(j1, s2, LC(3))], '#FFD51E', 8, t.offset, 8, false, t.offset + 160);
      tag(DP((j1 + j2) / 2, s2 + 0.16, LC(3)), '6 1/2"', t.offset + 4, t.offset + 160);
      callout(DP(j1, sb + 1.6 * EXP, LC(3)), 'Each course starts 6 1/2" shorter', 160, -230, t.offset + 8, t.offset + 160);
    }
    if (ON(t.accept)) panel(['Offsets of 4" to 8"', 'are acceptable'], t.accept);
    if (ON(t.exposure)) {   // reveal = butt edge to butt edge
      const xe = XL + 3.9, a = sb + 3 * EXP, b = sb + 4 * EXP;
      oline([DP(xe, a, LC(6)), DP(xe, b, LC(6))], '#FFD51E', 8, t.exposure, 8, false);
      for (const s of [a, b]) oline([DP(xe - 0.18, s, LC(6)), DP(xe + 0.18, s, LC(6))], '#FFD51E', 6, t.exposure + 4, 6, false);
      tag(DP(xe + 0.5, (a + b) / 2, LC(6)), '5 5/8"', t.exposure + 8);
      callout(DP(xe, b, LC(6)), 'Exposure: butt edge to butt edge', 170, -200, t.exposure + 10);
    }
    if (ON(t.tape)) callout(DP(XL + 3.9, sb + 3.5 * EXP, LC(6)), 'Check with a tape every few courses', -200, -210, t.tape + 6);
    if (ON(t.chalk)) {    // horizontal chalk lines at the butts, about every 6 courses
      for (const [k, d] of [[0, 0], [6, 14]]) if (k < NC + 1) oline([DP(XL + 0.1, sb + k * EXP, LC(NC) + 0.03), DP(XR - 0.1, sb + k * EXP, LC(NC) + 0.03)], '#7FD3FF', 5, t.chalk + d, 24, true);
      callout(DP(XL + 5.5, sb + 6 * EXP, LC(NC)), 'Snap a chalk line about every 6 courses', 120, -200, t.chalk + 20);
    }
    if (ON(t.norack)) callout(DP(x0 + SHL - 0.6, sb + 3 * EXP, LC(5)), 'Never rack laminates in a vertical column', 170, -230, t.norack + 6, 1e9, true);
    if (ON(t.start)) {    // first full shingle at the rake, flush with the cut starter edge
      const p = C[0][0];
      oline([DP(p.x0, sb, LC(1)), DP(p.x0, sb + EXP, LC(1)), DP(p.x1, sb + EXP, LC(1)), DP(p.x1, sb, LC(1)), DP(p.x0, sb, LC(1))], '#FFD51E', 6, t.start, 18, false, t.start + 140);
      callout(DP(p.x0 + 0.4, sb + 0.2, LC(1)), 'Full shingle at the rake, flush with the starter', -40, 210, t.start + 10, t.start + 140);
    }
    if (ON(t.across)) {   // work across, then up
      const s = sb + EXP * 0.5, ar = [DP(x0 + 0.5, s, LC(NC) + 0.05), DP(XL + 7.4, s, LC(NC) + 0.05), DP(XL + 7.4, s + 2.2 * EXP, LC(NC) + 0.05)];
      oline(ar, '#1BBC9B', 10, t.across, 30, false);
      callout(ar[1], 'Finish each course across before stepping up', -180, -230, t.across + 24);
    }
    if (ON(t.visible)) callout(DP(x0 + 0.2, sb + 4 * EXP, LC(5)), 'Cut pieces at the least visible rake', 100, -200, t.visible + 6);
  },

  // 05 Cutting requirements at the rake: ragged ends, the problems, chalk line 1/2-1 in past the drip edge, hook-blade cut
  rakecut() {
    const t = T_({ ragged: 4, short: 1e9, long: 1e9, tiny: 1e9, chalk: 1e9, cut: 1e9, hook: 1e9, overhang: 1e9, offset: 1e9, narrow: 1e9, nails: 1e9 });
    const XL = -1.6, XR = 9, SL = 4.6, OH = 0.75 / 12, LINE = XL - OH, sb = -0.5 / 12, NC = 7;
    CAM = { target: DP(XL + 1.5, 1.7, 0), r: 8.8, el: 30, az0: -26, az1: -16, push: 0.92 };
    shRoof(XL, XR, SL);
    shRect(RP, LINE, XR, sb, L0, -1, { h: STH, tex: TEX.starter, u0: 0.1 });
    const fix = ON(t.chalk) ? t.chalk : 1e9, cutF = ON(t.cut) ? t.cut : 1e9;
    // per course: [x where the full shingles start (laid from the far rake), ragged overhang past the line]
    const EXT = [0.35, -0.16, 0.22, 0.30, 0.12, 0.42, 0.18], STEP = [0, 6.5, 13, 19.5, 26, 32.5, 0].map(v => v / 12);
    for (let k = 0; k < NC; k++) {
      const s0 = sb + k * EXP; let xr = XR + STEP[k] - 2 * SHL;   // lay right-to-left; the leftover piece meets the rake
      while (xr - SHL > LINE + 0.05) xr -= SHL;
      // full pieces from xr to XR
      for (let x = xr; x < XR - 0.01; x += SHL) shRect(RP, x, Math.min(x + SHL, XR), s0, LC(k), -1);
      // the rake-end piece: kept part [LINE, xr] (+ ragged excess, or a short / tiny bad variant before the fix)
      const bad = (k === 1) ? 'short' : (k === 3 ? 'tiny' : null);
      if (bad === 'short') {   // stops short of the drip edge
        shRect(RP, XL + 0.12, xr, s0, LC(k), -1, { u0: 0.3, extra: hideAt(fix) });
      } else if (bad === 'tiny') {   // a sliver under 6 in at the rake
        shRect(RP, LINE - 0.1, LINE + 0.3, s0, LC(k), -1, { u0: 0.2, extra: hideAt(fix) });
        shRect(RP, LINE + 0.3, xr, s0, LC(k), -1, { u0: 0.4, extra: hideAt(fix) });
      } else {
        shRect(RP, LINE - EXT[k], LINE, s0, LC(k), -1, { u0: 0.1, extra: hideAt(cutF, 14) });
      }
      if (bad || ON(fix)) shRect(RP, LINE, xr, s0, LC(k), bad ? fix + 6 + k * 3 : -1, { u0: 0.1 + EXT[k] / SHL });
      else shRect(RP, LINE, xr, s0, LC(k), -1, { u0: 0.1 + EXT[k] / SHL });
      if (bad === 'short' && ON(t.short)) { flow(DP(XL + 0.06, s0 + 0.9, 0.15), DP(XL + 0.06, s0 - 0.05, 0.15), DN, t.short + 8, fix, 2);
        callout(DP(XL + 0.06, s0 + 0.2, LC(k)), 'Too short: water runs behind the drip edge', 140, -220, t.short + 6, Math.min(fix, t.long), true); }
      if (k === 5 && ON(t.long)) callout(DP(LINE - EXT[k], s0 + 0.2, LC(k)), 'Too long: the edge breaks in the wind', 170, -200, t.long + 6, Math.min(fix, t.tiny), true);
      if (bad === 'tiny' && ON(t.tiny)) { xMark(DP(LINE + 0.1, s0 + 0.25, LC(k) + 0.02), DN, DE, t.tiny + 4, fix);
        callout(DP(LINE + 0.1, s0 + 0.25, LC(k)), 'Tiny pieces can\'t hold nails', 170, -190, t.tiny + 6, fix, true); }
    }
    if (ON(t.chalk)) {
      oline([DP(LINE, sb - 0.05, LC(NC) + 0.03), DP(LINE, SL, LC(NC) + 0.03)], '#7FD3FF', 5, t.chalk + 10, 24, true);
      callout(DP(LINE, 2.6, LC(NC)), 'Snap a chalk line along the rake', 150, -190, t.chalk + 20, ON(t.overhang) ? t.overhang : cutF);
    }
    if (ON(t.cut)) callout(DP(LINE, 1.0, LC(NC)), 'Cut each course straight to the line', 150, -200, t.cut + 10, ON(t.hook) ? t.hook : (ON(t.overhang) ? t.overhang : 1e9));
    if (ON(t.hook)) callout(DP(LINE, 1.0, LC(NC)), 'Cut to the line with a hook blade', 150, -200, t.hook + 6, ON(t.overhang) ? t.overhang : 1e9);
    if (ON(t.overhang)) {
      oline([DP(XL, 1.75, LC(NC) + 0.05), DP(LINE, 1.75, LC(NC) + 0.05)], '#FFD51E', 8, t.overhang, 8, false);
      callout(DP(LINE, 1.75, LC(NC)), '1/2 - 1" past the drip edge', -60, -230, t.overhang + 8, ON(t.narrow) ? t.narrow : 1e9);
    }
    if (ON(t.offset)) panel(['Keep every offset', 'at least 4"'], t.offset, ON(t.narrow) ? t.narrow : 1e9);
    if (ON(t.narrow)) panel(['No end piece narrower', 'than about 6"'], t.narrow, ON(t.nails) ? t.nails : 1e9);
    if (ON(t.nails)) { let i = 0; for (const k of [5, 6]) for (const fr of [0.12, 0.45]) spike(DP(LINE + fr * 1.2, sb + k * EXP + NAILY, LC(k) + 0.012), DN, t.nails + i++ * 4);
      callout(DP(LINE + 0.3, sb + 6 * EXP + NAILY, LC(6)), 'Full nail count on rake pieces', 160, -190, t.nails + 10); }
  },

  // 06 How to avoid scarring - checklist over a finished field
  scarlist() {
    const t = T_({ i0: 10, i1: 1e9, i2: 1e9, i3: 1e9, i4: 1e9, scuff: 1e9 });
    const items = (window.__data && window.__data.items) || ['Soft-soled shoes', 'Walk flat-footed, no pivoting', 'Don\'t drag anything across', 'Foam pad on busy paths', 'Set nailer depth on scrap'];
    const XL = -3.0, XR = 9, SL = 5.4;
    CAM = { target: DP(XL + 3.6, 2.2, 0), r: 11, el: 34, az0: -12, az1: -2, push: 0.92 };
    shRoof(XL, XR, SL);
    const sb = -0.5 / 12;
    for (let k = 0; k < 10; k++) { const cut = ([0, 6.5, 13, 19.5, 26, 32.5][k % 6]) / 12; let x = XL - 0.04, i = 0;
      while (x < XR - 0.01) { const L = i === 0 ? SHL - cut : SHL; shRect(RP, x, Math.min(x + L, XR), sb + k * EXP, LC(k), -1, { u0: i === 0 ? cut / SHL : 0 }); x += L; i++; } }
    if (ON(t.scuff)) {   // heel / pivot scuffs exposing asphalt
      for (const [x, s, r] of [[XL + 2.2, 2.0, 0.3], [XL + 3.4, 2.5, -0.5], [XL + 4.6, 1.6, 0.8]]) {
        const d = new T3.Mesh(new T3.PlaneGeometry(0.55, 0.16), mat('scf', { color: 0x1E1F22, roughness: 1 }));
        d.position.copy(DP(x, s, LC(10) + 0.01)); d.quaternion.setFromUnitVectors(V(0, 0, 1), DN); d.rotateZ(r); scene.add(d); show(d, t.scuff, V(0, 0, 0)); }
      callout(DP(XL + 3.4, 2.5, LC(10)), 'Scuffs and heel marks expose asphalt', 170, -200, t.scuff + 8, 1e9, true);
    }
    const box = document.createElement('div');
    Object.assign(box.style, { position: 'absolute', right: '90px', top: '90px', font: '700 30px Poppins', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
      background: 'rgba(28,37,48,.78)', borderLeft: '7px solid #1BBC9B', padding: '20px 30px 8px' });
    document.getElementById('labs').appendChild(box);
    const rows = items.map((txt, i) => { const r = document.createElement('div'); r.style.margin = '0 0 14px'; r.style.opacity = 0;
      r.innerHTML = `<span style="color:#1BBC9B;margin-right:14px">✓</span>${txt}`; box.appendChild(r); return r; });
    box.style.opacity = 0;
    ticks.push(f => { box.style.opacity = A.ease.outCubic(A.p(f, t.i0 - 6, 12)) * (1 - A.p(f, window.TOTAL_FRAMES - 10, 10));
      rows.forEach((r, i) => { const f0 = t['i' + i] ?? 1e9; const k = A.ease.outCubic(A.p(f, f0, 12)); r.style.opacity = k; r.style.transform = `translateX(${(1 - k) * 30}px)`; }); });
  },
});

// ---------------- valleys ----------------
// Two 6:12 planes meet in a valley along (−h, s·h, −h). Plane coords (h = horizontal run up from the eave, w = across):
// A: (−h, s·h, w), valley at w = −h, eave along +z.  B: (w, s·h, −h), valley at w = −h, eave along +x.
const VS = 0.5, VSZ = 6.5, KRUN = 1 / Math.hypot(1, VS);   // slope, plane size (run), slope length -> run
const nVA = V(VS, 1, 0).normalize(), nVB = V(0, 1, VS).normalize();
const VA = (h, w, l = 0) => V(-h, VS * h, w).add(nVA.clone().multiplyScalar(l));
const VB = (h, w, l = 0) => V(w, VS * h, -h).add(nVB.clone().multiplyScalar(l));
const VL = (h, l = 0) => V(-h, VS * h + l, -h);           // on the valley line
function vPiece(side, pts, uv, lift, tex, f0, extra = {}) {
  const F = side === 'A' ? VA : VB, up = side === 'A' ? nVA : nVB;
  return sheet(Object.assign({ quad: pts.map(([h, w]) => F(h, w)), mat: mat('vp', { map: tex, roughness: 0.95 }), base: lift, t: 0.01, up, uvq: uv,
    drop: f0 < 0 ? null : [f0, 16], dropDist: 0.9 }, extra));
}
// rectangle on one side between w0 and w1 (both measured at the same h band) - clipped to the valley (w >= -h) and plane edge
function vRect(side, h0, h1, w0, w1, lift, f0, extra = {}, u0 = 0) {
  const a0 = Math.max(w0, -h0), a1 = Math.max(w0, -h1), b = Math.min(w1, VSZ);
  if (b <= Math.max(a0, a1) + 0.02) return null;
  const U = w => u0 + (w - w0) / SHL;
  return vPiece(side, [[h0, a0], [h1, a1], [h1, b], [h0, b]], [[U(a0), 0], [U(a1), 1], [U(b), 1], [U(b), 0]], lift, TEX.field, f0, extra);
}
// the part of a crossing shingle that lies on the OTHER side: from the valley out to w = −h0 + e (straight end)
function vCross(side, h0, h1, e, lift, f0, extra = {}, u1 = 0.35) {
  return vPiece(side, [[h0, -h0], [h1, -h1], [h1, -h0 + e], [h0, -h0 + e]], [[u1, 0], [u1, 1], [u1 + e / SHL, 1], [u1 + e / SHL, 0]], lift, TEX.field, f0, extra);
}
Object.assign(SCENES, {
  /* modes (data.mode): 'weave' 09, 'nailing' 10, 'running' 11, 'marking' 12, 'cali' 13 / 16, 'open' 14
     events: iws, lay (courses start), each course every 'gap' frames, cross (12 in dim), nozone, nails, extra, cutline, trim,
     bleed, marking, open, water, labelA, labelB, wrong */
  valley() {
    const D = window.__data || {}, mode = D.mode || 'weave';
    const t = T_({ iws: -100, lay: 6, cross: 1e9, nozone: 1e9, nails: 1e9, extra: 1e9, cutline: 1e9, trim: 1e9, bleed: 1e9, marking: 1e9,
      open: 1e9, widen: 1e9, water: 1e9, labelA: 1e9, labelB: 1e9, wrong: 1e9, steep: 1e9, metal: -100, through: 1e9, cutside: 1e9, closed: 1e9 });
    t.gap = D.gap ?? 16; t.nc = D.nc || 9;
    const NC = t.nc, dh = EXP * KRUN, hh = SHH * KRUN, up = V(0, 1, 0);
    CAM = { target: VL(2.4, 0.2).add(V(1.0, 0, 1.0)), r: 15.5, el: 34, az0: 39, az1: 51, push: 0.9 };
    if (D.cam) Object.assign(CAM, D.cam, { target: D.cam.target ? V(...D.cam.target) : CAM.target });
    const HT = VSZ;   // plane height (run)
    // deck + synthetic + 36 in ice & water shield centred in the valley (18 in each side)
    for (const [F, n] of [[VA, nVA], [VB, nVB]]) {
      sheet({ quad: [F(0, 0), F(HT, -HT), F(HT, VSZ), F(0, VSZ)], mat: mk.deck(), t: DECK, up: n });
      sheet({ quad: [F(0, 0), F(HT, -HT), F(HT, VSZ), F(0, VSZ)], mat: mk.syn(), base: DECK + 0.004, t: 0.006, up: n });
      sheet({ quad: [F(0, 0), F(HT, -HT), F(HT, -HT + 1.5), F(0, 1.5)], mat: mk.iws(), base: DECK + 0.012, t: 0.006, up: n, roll: t.iws < 0 ? null : [t.iws, 30] });
    }
    if (t.iws >= 0) callout(VA(3.2, -3.2 + 1.2, DECK + 0.02), '36" self-adhered underlayment, centered', -230, -170, t.iws + 18, t.iws + 130);
    const LB = DECK + 0.03, lift = k => LB + k * 0.016;
    // open valley: black W-metal liner, 12 in each side of centre
    if (mode === 'open') for (const [F, n] of [[VA, nVA], [VB, nVB]])
      sheet({ quad: [F(0, 0), F(HT, -HT), F(HT, -HT + 1.0), F(0, 1.0)], mat: mk.vmetal(), base: DECK + 0.02, t: 0.006, up: n, drop: t.metal < 0 ? null : [t.metal, 18] });
    // per course
    const nailsAt = [];
    for (let k = 0; k < NC; k++) {
      const h0 = k * dh, h1 = h0 + hh, f0 = t.lay + k * t.gap, L = lift(k), e = 1.0 + (k % 3) * 0.22;   // 12-18 in past centre
      const firstA = (k % 2 === 0);
      if (mode === 'weave') {
        const F1 = firstA ? 'A' : 'B', F2 = firstA ? 'B' : 'A';
        for (const [side, other, l, ff] of [[F1, F2, L, f0], [F2, F1, L + 0.008, f0 + 6]]) {
          vRect(side, h0, h1, -h0, -h0 + SHL - e, l, ff, {}, e / SHL);
          vCross(other, h0, h1, e, l, ff);
          for (let w = -h0 + SHL - e; w < VSZ; w += SHL) vRect(side, h0, h1, w, w + SHL, l, ff + 4);
          nailsAt.push([side, h0, -h0 + SHL - e - 0.15, k, ff], [other, h0, -h0 + e - 0.15, k, ff]);
        }
      } else if (mode === 'open') {
        for (const side of ['A', 'B']) {
          const dl = h => (3 + (HT - h) * KRUN / KRUN * 0) / 12;   // drawn at 3 in (the 1/8 in per ft widening is too small to draw - callout carries it)
          const ln = h => -h + 0.25 + (HT - h) * 0.0104;            // the cut line: 3 in + 1/8 in per ft of valley run below the top
          const w0 = ln(h0), wE = w0 + SHL;                           // first piece cut straight along the line (slanted end)
          vPiece(side, [[h0, w0], [h1, ln(h1)], [h1, wE], [h0, wE]], [[0.1, 0], [0.1 + (ln(h1) - w0) / SHL, 1], [0.1 + SHL / SHL, 1], [1.1, 0]].map(([u, v]) => [Math.min(u, 1), v]), L, TEX.field, f0);
          for (let w = wE; w < VSZ; w += SHL) vRect(side, h0, h1, w, w + SHL, L, f0 + 4);
        }
      } else {
        // through side A runs 12 in+ past centre; B (cut side) laid over it, trimmed 2 in off centre on B (cali / running)
        const through = (mode === 'cali' || mode === 'running') ? 'A' : null;
        if (through) {
          const fA = ON(t.through) ? t.through + k * t.gap : f0;
          vRect('A', h0, h1, -h0, -h0 + SHL - e, L, fA, {}, e / SHL); vCross('B', h0, h1, e, L, fA);
          for (let w = -h0 + SHL - e; w < VSZ; w += SHL) vRect('A', h0, h1, w, w + SHL, L, fA + 4);
          if (k >= NC - 3) nailsAt.push(['A', h0, -h0 + SHL - e - 0.15, k, fA]);
          // cut side
          const fB = ON(t.cutside) ? t.cutside + k * Math.round(t.gap * 0.7) : f0 + 8, LBk = L + 0.008, cutW = h => -h + 2 / 12;
          if (mode === 'running' && ON(t.bleed)) {   // bleeders: 2 in off centre, face toward the valley, then full shingles over them
            const fb = t.bleed + k * 6;
            vPiece('B', [[h0, cutW(h0)], [h1, cutW(h1)], [h1, cutW(h0) + 0.55], [h0, cutW(h0) + 0.55]], [[0.2, 0], [0.2, 1], [0.37, 1], [0.37, 0]], LBk, TEX.field, fb);
            for (let w = cutW(h0) + 0.4; w < VSZ; w += SHL) vRect('B', h0, h1, w, w + SHL, LBk + 0.01, fB + 4);
          } else {
            const trimF = ON(t.trim) ? t.trim : 1e9;
            // B shingle that runs past the valley onto A (0.6 ft), trimmed later on the 2 in line
            if (ON(t.trim) || mode === 'cali') {
              vCross('A', h0, h1, 0.6, LBk, fB, hideAt(trimF, 14));
              vPiece('B', [[h0, -h0], [h1, -h1], [h1, cutW(h1)], [h0, cutW(h0)]], [[0.1, 0], [0.1, 1], [0.12, 1], [0.12, 0]], LBk, TEX.field, fB, hideAt(trimF, 14));
            }
            vRect('B', h0, h1, cutW(h0), cutW(h0) + SHL, LBk, fB, {}, 0.12);
            for (let w = cutW(h0) + SHL; w < VSZ; w += SHL) vRect('B', h0, h1, w, w + SHL, LBk, fB + 4);
          }
        } else {   // 'marking' / 'nailing' without crossing detail: both sides courses meeting at the valley (woven look)
          const F1 = firstA ? 'A' : 'B', F2 = firstA ? 'B' : 'A';
          for (const [side, other, l, ff] of [[F1, F2, L, f0], [F2, F1, L + 0.008, f0 + 6]]) {
            vRect(side, h0, h1, -h0, -h0 + SHL - e, l, ff, {}, e / SHL); vCross(other, h0, h1, e, l, ff);
            for (let w = -h0 + SHL - e; w < VSZ; w += SHL) vRect(side, h0, h1, w, w + SHL, l, ff + 4);
            nailsAt.push([side, h0, -h0 + SHL - e - 0.15, k, ff], [other, h0, -h0 + e - 0.15, k, ff]);
          }
        }
      }
    }
    const top = lift(NC) + 0.03, Htop = (NC - 1) * dh + hh;
    // 12 in past the centreline (dimension on the top course of the first-laid side)
    if (ON(t.cross)) {
      const k = NC - 1, h = k * dh + hh * 0.3, e = 1.0 + (k % 3) * 0.22, side = (mode === 'weave' && k % 2 === 1) ? 'A' : 'B', F = side === 'A' ? VA : VB;
      oline([F(h, -h, top), F(h, -h + e, top)], '#FFD51E', 8, t.cross, 10, false, t.cross + 150);
      oline([VL(0.1, top), VL(Htop, top)], '#FFFFFF', 4, t.cross - 4, 16, true, t.cross + 150);
      callout(F(h, -h + e, top), '12" past the centerline', side === 'B' ? 170 : -170, -190, t.cross + 8, t.cross + 150);
    }
    // no-nail zone: 6 in each side of the centreline
    if (ON(t.nozone)) {
      for (const [F, n, sg] of [[VA, nVA, 1], [VB, nVB, 1]]) {
        oline([F(0, 0.5, top), F(Htop, -Htop + 0.5, top)], '#FFD51E', 6, t.nozone, 18, true);
        const z = sheet({ quad: [F(0, 0), F(Htop, -Htop), F(Htop, -Htop + 0.5), F(0, 0.5)], mat: mat('nz', { color: 0xE7191F, opacity: 0.0, depthWrite: false, depthTest: false }), base: top - 0.01, t: 0.002, up: n });
        ticks.push(f => { z.mat.opacity = 0.32 * A.ease.outCubic(A.p(f, t.nozone + 10, 14)); });
      }
      callout(VL(Htop * 0.55, top), 'No nails within 6" of the center', -220, -200, t.nozone + 14);
    }
    if (ON(t.nails)) {   // 4 nails per shingle on the nail line, outside the zone (shown on the last courses so they stay visible)
      let i = 0;
      for (const [side, h0, wEnd, k, ff] of nailsAt) { if (k < NC - 2) continue; const F = side === 'A' ? VA : VB, n = side === 'A' ? nVA : nVB, hn = h0 + NAILY * KRUN;
        for (const dw of [0.5, 1.3, 2.1]) { const w = -hn + 0.5 + dw; if (w < VSZ - 0.2) spike(F(hn, w, lift(k) + 0.012), n, Math.max(t.nails, ff + 12) + i++ * 2); } }
      callout(VB(Htop - 0.3, -Htop + 2.2, top), 'Nail outside the zone', 170, -170, t.nails + 12);
    }
    if (ON(t.extra)) {   // one extra nail at the end of shingles crossing the valley, just outside 6 in
      const k = NC - 1, h0 = k * dh, hn = h0 + NAILY * KRUN, e = 1.0 + (k % 3) * 0.22;
      const side = (k % 2 === 0) ? 'B' : 'A', F = side === 'A' ? VA : VB, n = side === 'A' ? nVA : nVB;
      spike(F(hn, -hn + Math.max(e - 0.12, 0.55), lift(k) + 0.02), n, t.extra);
      callout(F(hn, -hn + Math.max(e - 0.12, 0.55), top), '+1 nail at the end of crossing shingles', side === 'A' ? -200 : 180, -180, t.extra + 8);
    }
    if (ON(t.steep)) panel(['Steep slopes or high wind:', '6 nails per shingle'], t.steep);
    // California cut line 2 in off centre on the cut side (B)
    if (ON(t.cutline)) {
      oline([VB(0, 2 / 12, top), VB(Htop, -Htop + 2 / 12, top)], '#7FD3FF', 6, t.cutline, 22, true);
      callout(VB(Htop * 0.45, -Htop * 0.45 + 2 / 12, top), 'Cut line 2" off center', 180, -170, t.cutline + 16, ON(t.trim) ? t.trim + 60 : 1e9);
    }
    if (ON(t.trim)) callout(VB(Htop * 0.3, -Htop * 0.3 + 0.1, top), 'Trim with a hook blade', 180, 140, t.trim + 8);
    if (ON(t.bleed)) callout(VB(Htop * 0.5, -Htop * 0.5 + 0.4, top), 'Bleeders 2" off center, face to the valley', 180, -170, t.bleed + 10);
    // matching chalk lines on both slopes (marking down courses)
    if (ON(t.marking)) {
      for (let j = 0; j < 4; j++) { const h = j * 2 * dh;
        oline([VA(h, VSZ - 0.2, top), VA(h, -h, top)], '#7FD3FF', 5, t.marking + j * 8, 16, true);
        oline([VB(h, -h, top), VB(h, VSZ - 0.2, top)], '#7FD3FF', 5, t.marking + 40 + j * 8, 16, true); }
      callout(VA(4 * dh, 3.0, top), 'Snap lines on the first slope', -150, -200, t.marking + 12, t.marking + 140);
      callout(VB(4 * dh, 3.0, top), 'Same heights on the adjacent slope', 160, -200, t.marking + 52, 1e9);
    }
    // open valley lines: 3 in each side of centre at the top, widening 1/8 in per foot toward the eave
    if (ON(t.open)) {
      for (const F of [VA, VB]) oline([F(Htop, -Htop + 0.25, top), F(0, 0.25 + Htop * 0.0104, top)], '#7FD3FF', 6, t.open, 22, true);
      callout(VA(Htop * 0.85, -Htop * 0.85 + 0.25, top), '3" each side at the top', -220, -180, t.open + 16, ON(t.widen) ? t.widen : 1e9);
    }
    if (ON(t.widen)) panel(['+1/8" per foot of valley length', 'a 16 ft run = 5" at the eave'], t.widen, ON(t.closed) ? t.closed : 1e9);
    if (ON(t.closed)) panel(['Closed-cut valley:', 'snap 2" off center', 'on the cut side'], t.closed);
    if (ON(t.water)) { flow(VL(Htop, 0.25), VL(0.2, 0.25), up, t.water, 1e9, 3); flow(VA(Htop * 0.8, 1.6, 0.25), VL(Htop * 0.3, 0.25), up, t.water + 10, 1e9, 2);
      flow(VB(Htop * 0.8, 1.6, 0.25), VL(Htop * 0.3, 0.25), up, t.water + 20, 1e9, 2);
      callout(VL(Htop * 0.35, top), D.waterText || 'The valley center carries the most water', 180, 160, t.water + 14); }
    if (ON(t.labelA)) callout(VA(Htop * 0.6, 2.6, top), D.labelA || 'Through side', -160, -200, t.labelA + 6);
    if (ON(t.labelB)) callout(VB(Htop * 0.6, 2.6, top), D.labelB || 'Cut side', 160, -200, t.labelB + 6);
    if (ON(t.wrong)) callout(VL(Htop * 0.6, top), D.wrongText || 'Wrong side: short pieces, cut edge facing the flow', 180, -200, t.wrong + 6, t.wrong + 140, true);
  },

  // 15 Valley to valley: two metal valleys meeting at a ridge, seen from above (plan).
  //   IWS over the peak first, first liner with a tab folded over the ridge, sealant, second liner lapped over the tab,
  //   self-adhered patch over the junction, no nails within 6 in of either centreline.
  v2v() {
    const t = T_({ roof: -100, iws: 10, liner1: 1e9, tab: 1e9, seal: 1e9, liner2: 1e9, patch: 1e9, nonail: 1e9, wide: 1e9, water: 1e9, bad: 1e9 });
    CAM = { target: V(0, 0, 0.6), r: 13.5, el: 62, az0: 4, az1: 10, push: 0.92 };
    const Y = 0.0, P = [0, 0];   // the peak where the two valleys meet the ridge (plan: x across, z down-roof)
    // roof surfaces in plan: ridge along z = 0 behind; two valleys run from the peak down-left and down-right
    flat([[-6, -3], [6, -3], [6, 0], [-6, 0]], Y, mk.syn());                            // back slope beyond the ridge
    flat([[-6, 0], [0, 0], [-6, 6]], Y + 0.001, mk.syn()); flat([[6, 0], [0, 0], [6, 6]], Y + 0.001, mk.syn());   // main roof on each side
    flat([[0, 0], [-6, 6], [6, 6]], Y + 0.001, mk.deck());                              // the cross gable between the valleys
    oline([V(-6, 0.02, 0), V(6, 0.02, 0)], '#FFFFFF', 4, -100, 1, true);               // ridge line
    callout(V(4.5, 0.02, 0), 'Ridge', 120, -150, 4, Math.max(t.iws + 40, 60));
    const dir = s => V(s * 6, 0, 6).normalize(), perp = s => V(6, 0, -s * 6).normalize();
    const band = (s, w0, w1, l0, l1) => { const d = dir(s), p = perp(s); return [p.clone().multiplyScalar(w0).add(d.clone().multiplyScalar(l0)), p.clone().multiplyScalar(w1).add(d.clone().multiplyScalar(l0)),
      p.clone().multiplyScalar(w1).add(d.clone().multiplyScalar(l1)), p.clone().multiplyScalar(w0).add(d.clone().multiplyScalar(l1))].map(v => [v.x, v.z]); };
    // continuous 36 in IWS over the peak first (both valleys + across the ridge)
    for (const s of [-1, 1]) show(flat(band(s, -1.5, 1.5, -0.3, 8), Y + 0.004, mk.iws()), t.iws, V(0, 1.2, 0));
    show(flat([[-1.9, -1.7], [1.9, -1.7], [1.9, 0.4], [-1.9, 0.4]], Y + 0.005, mk.iws()), t.iws + 6, V(0, 1.2, 0));
    callout(V(-1.3, 0.02, -1.2), '36" self-adhered underlayment over the peak first', -160, -150, t.iws + 16, (ON(t.liner1) ? t.liner1 : 1e9) + 20);
    // liners: 24 in wide (12 in each side of centre)
    if (ON(t.liner1)) { show(flat(band(-1, -1, 1, 0.05, 8), Y + 0.01, mk.vmetal()), t.liner1, V(0, 1.2, 0));
      callout(V(-2.6, 0.02, 2.8), 'First valley liner', -170, 120, t.liner1 + 12, ON(t.liner2) ? t.liner2 + 30 : 1e9); }
    if (ON(t.tab)) { const tb = flat([[-1.0, 0.6], [1.0, 0.6], [0.8, -1.0], [-0.8, -1.0]], Y + 0.012, mk.vmetal()); show(tb, t.tab, V(0, 0.8, 0.6));
      callout(V(0.3, 0.02, -0.8), 'Extended tab folded over the ridge', 180, -150, t.tab + 12, ON(t.liner2) ? t.liner2 + 20 : 1e9); }
    if (ON(t.seal)) { oline([V(-0.7, 0.03, -0.6), V(0.7, 0.03, -0.6), V(0.85, 0.03, 0.5), V(0.9, 0.03, 1.4)], '#E8E6DE', 9, t.seal, 22, false);
      callout(V(0.85, 0.03, 0.5), 'Bed it in sealant', 170, 120, t.seal + 14, ON(t.liner2) ? t.liner2 + 20 : 1e9); }
    if (ON(t.liner2)) { show(flat(band(1, -1, 1, -0.55, 8), Y + 0.016, mk.vmetal()), t.liner2, V(0, 1.2, 0));
      callout(V(2.6, 0.02, 2.8), 'Second liner overlaps the tab tightly', 170, 120, t.liner2 + 12); }
    if (ON(t.patch)) { show(flat([[-1.4, -1.2], [1.4, -1.2], [1.4, 1.3], [-1.4, 1.3]], Y + 0.02, mk.iws()), t.patch, V(0, 1.2, 0));
      callout(V(-1.0, 0.03, 1.0), 'Self-adhered patch over the junction', -170, 140, t.patch + 12); }
    if (ON(t.wide)) { const p = perp(-1), d = dir(-1), a = p.clone().multiplyScalar(-1).add(d.clone().multiplyScalar(5)), b = p.clone().multiplyScalar(1).add(d.clone().multiplyScalar(5));
      oline([a.setY(0.05), b.setY(0.05)], '#FFD51E', 8, t.wide, 10, false); callout(b, 'Open lining 24" wide min.', 160, 150, t.wide + 10); }
    if (ON(t.nonail)) for (const s of [-1, 1]) for (const w of [-0.5, 0.5]) { const p = perp(s), d = dir(s);
      oline([p.clone().multiplyScalar(w).add(d.clone().multiplyScalar(1.4)).setY(0.05), p.clone().multiplyScalar(w).add(d.clone().multiplyScalar(8)).setY(0.05)], '#FFD51E', 5, t.nonail, 20, true); }
    if (ON(t.nonail)) callout(V(3.4, 0.05, 4.5), 'No nails within 6" of either centerline', 140, 100, t.nonail + 16);
    if (ON(t.water)) { for (const s of [-1, 1]) flow(dir(s).multiplyScalar(0.8).setY(0.2), dir(s).multiplyScalar(7).setY(0.2), V(0, 1, 0), t.water + (s > 0 ? 12 : 0), ON(t.liner1) ? t.liner1 : 1e9, 3);
      callout(V(0, 0.05, 0.3), 'Extreme water volume and wind at the apex', 170, -160, t.water + 14, ON(t.liner1) ? t.liner1 : 1e9); }
    if (ON(t.bad)) callout(V(0, 0.05, -0.2), 'Not tabbed and sealed: water into the ridge framing', -160, -170, t.bad + 6, ON(t.liner1) ? t.liner1 : 1e9, true);
  },
});
})();
