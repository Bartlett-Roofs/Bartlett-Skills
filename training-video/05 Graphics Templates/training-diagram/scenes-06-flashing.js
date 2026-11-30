/* ======== 06 Headwall, Step, and Pan Flashings (2026-11-18) ========
   Loaded after template.html + scenes-04/05 (uses template helpers: sheet, strip, beam, spike, show, callout, oline, flow,
   tri, T_, CAM, ticks, TEX (incl. TEX.field from 04), mat, mk, DE/DV/DN/DP, DECK, DZ0, DTH).
   Materials match the 06 job footage: black painted step / headwall / pan metal, OSB walls, white house wrap,
   light-grey laminated field shingles, black ice & water shield, charcoal synthetic underlayment, red-brown brick.
   Units: feet, 6:12 roof (eave at s = 0, s runs up the slope).
   Scenes (events in data.t, VO-timed; anything not given stays off):
     headwall  - dormer front wall: courses + last 8" course, IWS up the wall, L metal (4" roof / 5" wall, hem),
                 WRB over it 2", siding / brick + counter flashing / stucco, 7" corner wrap onto the sidewall,
                 rake end fold.  data: wall ('osb'|'siding'|'brick'), wrapIn (inches around the corner, 7)
     lprofile  - flat sheet bent on the brake into the L with a hem; dims + gauge
     sidewall  - wall running up the slope: courses + one step piece per course (8" pieces, 2" lap), nails, kick out at
                 the bottom, undershot overhang at the top
     corner    - inside corner (sidewall meets headwall): cut down the middle of one leg, fold, overlap
     pan       - chimney back: IWS turned up, pan with diverter rib, tabs down the sidewalls, strip-in over the nailed
                 upper flange, underlayment lapping over, water flow, 30" dimension                                   */
(function () {
const PRE = -100, IN = 1 / 12;
const SHL = 39.375 / 12, SHH = 13.25 / 12, EXP = 5.625 / 12;
const on = f => f < 1e8;
Object.assign(mk, {
  blk: () => mat('blk6', { color: 0x1B1C1F, roughness: 0.32, metalness: 0.45 }),
  wrb: () => mat('wrb6', { map: TEX.wrap, roughness: 0.6 }),
  sid: () => mat('sid6', { color: 0xECE8DF, roughness: 0.8 }),
  stucco: () => mat('stu6', { color: 0xD9D0BF, roughness: 1 }),
  seal: () => mat('sea6', { color: 0x8D9096, roughness: 0.5 }),
  water: () => mat('wat6', { color: 0x2F9BE0, roughness: 0.15, metalness: 0.2 }),
});
// roof plane point (x along the eave, s up the slope, h off the deck)
const P = (x, s, h = 0) => DP(x, s, h);
const UP = V(0, 1, 0);
// tag with no leader (dimensions)
const tags6 = [];
function tag(at, text, f0, f1 = 1e9, col = '#FFD51E', dx = 0, dy = 0) {
  const el = document.createElement('div'); el.textContent = text;
  Object.assign(el.style, { position: 'absolute', font: '700 30px Poppins', color: col === '#E7191F' ? '#fff' : '#1C2530', background: col,
    padding: '4px 12px 3px', borderRadius: '5px', whiteSpace: 'nowrap', boxShadow: '0 2px 10px rgba(0,0,0,.4)', opacity: 0 });
  document.getElementById('labs').appendChild(el); tags6.push({ at, el, f0, f1, dx, dy });
}
ticks.push(f => { cam.updateMatrixWorld(); for (const t of tags6) { const [x, y] = project(t.at); const k = A.ease.outCubic(A.p(f, t.f0, 10)) * (1 - A.p(f, t.f1, 10));
  t.el.style.left = (x + t.dx - t.el.offsetWidth / 2) + 'px'; t.el.style.top = (y + t.dy - 20) + 'px'; t.el.style.opacity = k; } });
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
// object fade in at f0 (slide from off), out at f1; PRE = there from the start
function vis(ms, f0, off = V(0, 0, 0), f1 = 1e9) { if (!on(f0)) { ms.visible = false; ticks.push(() => { ms.visible = false; }); return ms; }
  if (f0 < -50 && f1 > 1e8) return ms;
  const p0 = ms.position.clone(), mts = []; ms.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mts.push(m)); });
  ticks.push(f => { const ki = A.ease.outCubic(A.p(f, f0, 20)), ko = 1 - A.p(f, f1, 14);
    ms.position.copy(p0).add(off.clone().multiplyScalar(1 - ki)); mts.forEach(m => { m.transparent = true; m.opacity = Math.min(1, ki * 1.5) * ko; }); ms.visible = ki * ko > 0.01; });
  return ms; }
// shingle course piece on the roof (x0..x1, bottom edge s0, top s1), lift h
function course(x0, x1, s0, s1, h, f0, f1 = 1e9) {
  const u0 = ((x0 % SHL) + SHL) % SHL / SHL, u1 = u0 + (x1 - x0) / SHL, v1 = (s1 - s0) / SHH;
  const m = mat('sh6', { map: TEX.field, roughness: 0.95 });
  const o = sheet({ quad: [P(x0, s0), P(x0, s1), P(x1, s1), P(x1, s0)], mat: m, base: h, t: 0.014, up: DN,
    uvq: [[u0, 0], [u0, v1], [u1, v1], [u1, 0]], drop: on(f0) && f0 > -50 ? [f0, 14] : null, dropDist: 0.8 });
  if (!on(f0)) o.hide = [-200, 1]; else if (f1 < 1e8) o.hide = [f1, 12];
  return o;
}
function flat(q, m, h, th, f0, up = DN, extra = {}) {   // a slab from 4 world points
  const o = sheet(Object.assign({ quad: q, mat: m, base: h, t: th, up, drop: on(f0) && f0 > -50 ? [f0, 16] : null, dropDist: 0.6 }, extra));
  if (!on(f0)) o.hide = [-200, 1];
  return o;
}
function grow(ms, f0, f1 = 1e9) { return vis(ms, f0, V(0, 0.6, 0), f1); }

// =================================================================================================================
Object.assign(SCENES, {
  // ------------- headwall: dormer front wall at s = SW, body x in [-XD, XD]; sidewall face at x = XD ------------
  headwall() {
    const d = window.__data || {};
    const t = T_({ courses: PRE, last: 1e9, iws: 1e9, metal: 1e9, legs: 1e9, hem: 1e9, len: 1e9, wrbup: 1e9, wrbpull: 1e9, wrb: 1e9,
      tape: 1e9, siding: 1e9, nails: 1e9, nowall: 1e9, brick: 1e9, reglet: 1e9, counter: 1e9, stucco: 1e9, wrap: 1e9, steps: 1e9,
      rake: 1e9, rakeopen: 1e9, fold: 1e9, water: 1e9, flow: 1e9, why: 1e9, layers: 1e9 });
    const SW = 3.2, XD = 2.6, XR = 4.6, HT = 3.0, wrapIn = (d.wrapIn || 7) * IN;
    const yW = P(0, SW).y, zW = P(0, SW).z;
    const view = d.view || 'front';
    const keys = {
      front: [[0, { target: P(0.4, SW - 0.6, 0.6), r: 13.5, el: 22, az: 24 }]],
      close: [[0, { target: P(0.6, SW - 0.2, 0.4), r: 8.5, el: 18, az: 26 }]],
      corner: [[0, { target: P(XD, SW + 0.1, 0.5), r: 9.5, el: 24, az: 48 }]],
      rake: [[0, { target: P(-XD, SW - 0.2, 0.4), r: 8.5, el: 20, az: -30 }]],
    };
    camKeys(d.cam ? d.cam.map(([f, k]) => [f, Object.assign({}, keys[k][0][1])]) : keys[view]);
    // deck: below the headwall (rake at x = -XR when data.rake) and beside the dormer
    const xl = d.rakeEnd ? -XD - 4 * IN : -XR;
    flat([P(xl, 0.2), P(xl, SW), P(XR, SW), P(XR, 0.2)], mk.deck(), 0, DECK, PRE);
    flat([P(XD, SW), P(XD, SW + 3.2), P(XR, SW + 3.2), P(XR, SW)], mk.deck(), 0, DECK, PRE);
    // walls: front (headwall) and right side (sidewall), OSB sheathing
    const wallMat = d.wall === 'siding' ? mk.osb() : mk.osb();
    const front = flat([V(-XD, yW - 0.05, zW), V(-XD, yW + HT, zW), V(XD, yW + HT, zW), V(XD, yW - 0.05, zW)], wallMat, 0, 0.12, PRE, V(0, 0, -1));
    const sideQ = [P(XD, SW).add(V(0, -0.05, 0)), P(XD, SW).add(V(0, HT, 0)), P(XD, SW + 3.2).add(V(0, HT - 3.2 * Math.sin(DTH) + 0.01, 0)), P(XD, SW + 3.2).add(V(0, -0.05, 0))];
    flat(sideQ, mk.osb(), 0, 0.12, PRE, V(-1, 0, 0));
    // shingle courses below the headwall; the last one is cut to the wall (>= 8")
    const LAST = 9 * IN, N = 6, H0 = DECK + 0.02, DH = 0.018;
    const sLast = SW - LAST;
    for (let k = 0; k < N; k++) {
      const s0 = sLast - (N - 1 - k) * EXP, s1 = Math.min(s0 + SHH, SW - 0.01);
      course(xl, XR, s0, s1, H0 + k * DH, on(t.courses) ? (t.courses < -50 ? PRE : t.courses + k * 5) : 1e9);
    }
    const hS = H0 + (N - 1) * DH + 0.016;   // top of the last course
    // beside the dormer: a few courses with step flashing (only when the corner is shown)
    if (on(t.steps) || on(t.wrap)) {
      for (let k = 0; k < 6; k++) {
        const s0 = sLast + (k + 1) * EXP, s1 = s0 + SHH;
        course(XD + 0.01, XR, s0, s1, H0 + (N + k) * DH, on(t.steps) ? t.steps + 40 + k * 8 : PRE);
      }
    }
    if (on(t.last)) dim(P(-1.6, sLast, hS + 0.02), P(-1.6, SW, hS + 0.02), 'Last course 8" min.', t.last, t.last + 150, -120, 0);
    // IWS on the deck, turned up the wall
    if (on(t.iws)) {
      flat([P(xl, SW - 1.6), P(xl, SW), P(XR, SW), P(XR, SW - 1.6)], mk.iws(), DECK, 0.012, t.iws, DN);
      flat([V(Math.max(xl, -XD), yW + DECK, zW + 0.03), V(XD, yW + DECK, zW + 0.03), V(XD, yW + 0.45, zW + 0.03), V(Math.max(xl, -XD), yW + 0.45, zW + 0.03)], mk.iws(), 0, 0.01, t.iws + 14, V(0, 0, 1));
      callout(V(-1.2, yW + 0.3, zW + 0.06), 'Ice & water shield up the wall', -200, -160, t.iws + 18, on(t.layers) ? t.layers - 2 : t.iws + 150);
    }
    // the headwall metal: hemmed roof leg 4" on the last course, 5" vertical leg; runs from x0 to x1
    const RL = 4 * IN, VL = 5 * IN, hM = hS + 0.012;
    const xm0 = d.rakeEnd ? -XD - 4 * IN : -XD, xm1 = on(t.wrap) ? XD : XD;
    const prof = x => [P(x, SW - RL + 0.6 * IN, hM - 0.022), P(x, SW - RL, hM), P(x, SW, hM).setZ(zW + 0.025), V(x, P(x, SW, hM).y + VL, zW + 0.025)];
    let metal = null;
    if (on(t.metal)) {
      metal = strip(prof(xm0), DE, xm1 - xm0, mk.blk());
      vis(metal, t.metal, V(0, 0.8, 0.3));
      callout(P(0.8, SW - 0.15, hM + 0.05), 'Headwall flashing', 190, 190, t.metal + 12, on(t.legs) ? t.legs : t.metal + 120);
    }
    if (on(t.legs)) {
      dim(V(1.9, P(1.9, SW, hM).y, zW + 0.08), V(1.9, P(1.9, SW, hM).y + VL, zW + 0.08), '5" up the wall', t.legs, t.legs + 160, 120, -10);
      dim(P(1.2, SW - RL, hM + 0.03), P(1.2, SW, hM + 0.03), '4" on the roof', t.legs + 12, t.legs + 160, 110, 40);
    }
    if (on(t.hem)) callout(P(-0.6, SW - RL, hM - 0.01), 'Hemmed bottom edge', -200, 170, t.hem, t.hem + 140);
    if (on(t.len)) { dim(V(-XD, yW + 0.85, zW + 0.1), V(XD, yW + 0.85, zW + 0.1), 'Full wall length', t.len, t.len + 150, 0, -30);
      tag(V(XD + 0.15, yW + 0.85, zW + 0.1), '+ corner turns', t.len + 24, t.len + 150, '#FFD51E', 140, 0); }
    // corner wrap: metal runs wrapIn past the corner, roof leg cut at the corner line, vertical leg bent onto the sidewall
    if (on(t.wrap)) {
      const tail = strip([P(XD + 0.025, SW, hM), P(XD + 0.025, SW, hM).add(V(0, VL, 0))], DV, wrapIn, mk.blk());
      vis(tail, t.wrap, V(0.5, 0.3, 0));
      dim(P(XD + 0.06, SW, hM + 0.02).add(V(0, VL + 0.06, 0)), P(XD + 0.06, SW + wrapIn, hM + 0.02).add(V(0, VL + 0.06, 0)), `${Math.round(wrapIn / IN)}" around the corner`, t.wrap + 14, 1e9, 150, -30);
    }
    if (on(t.steps)) {   // step flashing up the sidewall, the first one lapping the wrapped tab
      for (let k = 0; k < 6; k++) {
        const s0 = SW + 2 * IN + k * EXP, hk = H0 + (N + k) * DH + 0.016;
        const st = strip([P(XD + 4 * IN, s0, hk), P(XD + 0.03, s0, hk), P(XD + 0.03, s0, hk).add(V(0, 4 * IN, 0))], DV, 8 * IN, mk.blk());
        vis(st, t.steps + k * 8, V(0.4, 0.4, 0));
      }
      callout(P(XD + 0.2, SW + 0.35, hM + 0.1), 'First step laps the tab', 200, -180, t.steps + 12);
    }
    // WRB / house wrap: (a) down to the roof line before (pull back), (b) lapped over the vertical leg by 2"
    const wrbQ = yb => [V(-XD, yW + HT, zW + 0.05), V(XD, yW + HT, zW + 0.05), V(XD, yb, zW + 0.05), V(-XD, yb, zW + 0.05)];
    if (on(t.wrbup)) { const a = flat(wrbQ(yW + 0.06), mk.wrb(), 0, 0.01, t.wrbup, V(0, 0, 1)); if (on(t.wrbpull)) a.hide = [t.wrbpull, 16];
      if (on(t.wrbpull)) callout(V(-1.0, yW + 0.6, zW + 0.08), 'Pull back the WRB', -220, -150, t.wrbpull, t.wrbpull + 90); }
    if (on(t.wrb)) {
      const yb = P(0, SW, hM).y + VL - 2 * IN;
      flat(wrbQ(yb), mk.wrb(), 0, 0.01, PRE, V(0, 0, 1), { roll: [t.wrb, 30], dropDist: 0 });
      callout(V(-1.3, yW + 1.4, zW + 0.08), 'WRB laps over the metal 2"', -230, -170, t.wrb + 20, on(t.siding) ? t.siding : 1e9);
      if (on(t.tape)) { oline([V(-XD + 0.05, yb, zW + 0.07), V(-XD + 0.05, yW + HT, zW + 0.07)], '#C9CDD2', 12, t.tape, 14, false);
        callout(V(-XD + 0.05, yW + 1.0, zW + 0.07), 'Tape the cut edges', -200, -120, t.tape + 8); }
    }
    // siding laps the metal by 2"
    if (on(t.siding)) {
      const yb = P(0, SW, hM).y + VL - 2 * IN;
      for (let i = 0; i < 5; i++) {
        const b = beam(V(0, yb + 0.3 + i * 0.55, zW + 0.11 + 0.02), V(1, 0, 0), V(0, 1, 0), null, 2 * XD + 0.02, 0.62, 0.05, mk.sid());
        b.rotation.x = -0.06; vis(b, t.siding + i * 5, V(0, 0.5, 0));
      }
      callout(V(1.2, yb + 0.05, zW + 0.15), 'Siding covers it 2"', 200, -150, t.siding + 22);
    }
    if (on(t.nails)) {
      for (const x of [-1.8, -0.6, 0.6, 1.8]) spike(P(x, SW - 2.2 * IN, hM + 0.004), DN, t.nails);
      callout(P(-0.6, SW - 2.2 * IN, hM + 0.02), 'Nail to the roof only', -230, 160, t.nails + 8, on(t.nowall) ? t.nowall + 70 : 1e9);
    }
    if (on(t.nowall)) { xMark(V(0.9, P(0.9, SW, hM).y + VL * 0.55, zW + 0.06), V(1, 0, 0), V(0, 1, 0), t.nowall);
      callout(V(0.9, P(0.9, SW, hM).y + VL * 0.55, zW + 0.06), 'Never the wall', 190, -160, t.nowall + 6, t.nowall + 120, true); }
    // brick wall + reglet + counter flashing (masonry)
    if (on(t.brick)) {
      const br = flat([V(-XD, yW + 0.0, zW + 0.06), V(-XD, yW + HT, zW + 0.06), V(XD, yW + HT, zW + 0.06), V(XD, yW + 0.0, zW + 0.06)], mk.brick(), 0, 0.02, t.brick, V(0, 0, 1));
      if (on(t.stucco)) br.hide = [t.stucco + 24, 8];
      const yr = P(0, SW, hM).y + VL + 2.5 * IN;
      if (on(t.reglet)) { oline([V(-XD, yr, zW + 0.09), V(XD, yr, zW + 0.09)], '#1C1D20', 9, t.reglet, 16, false, on(t.stucco) ? t.stucco + 24 : 1e9);
        callout(V(-1.4, yr, zW + 0.1), 'Reglet 1" deep', -200, -150, t.reglet + 8, on(t.stucco) ? t.stucco : t.reglet + 130); }
      if (on(t.counter)) {
        const cf = strip([V(-XD, yr, zW + 0.04), V(-XD, yr, zW + 0.11), V(-XD, yr - 6.5 * IN, zW + 0.11)], DE, 2 * XD, mk.metal());
        vis(cf, t.counter, V(0, 0.4, 0.2), on(t.stucco) ? t.stucco + 20 : 1e9);
        callout(V(1.1, yr - 3 * IN, zW + 0.12), 'Counter flashing laps 4"', 190, -170, t.counter + 12, on(t.stucco) ? t.stucco : 1e9);
      }
    }
    if (on(t.stucco)) {
      const yb = P(0, SW, hM).y + VL - 2 * IN;
      flat([V(-XD, yW + HT, zW + 0.1), V(XD, yW + HT, zW + 0.1), V(XD, yb, zW + 0.1), V(-XD, yb, zW + 0.1)], mk.wrb(), 0, 0.01, PRE, V(0, 0, 1), { roll: [t.stucco, 22], dropDist: 0 });
      const su = flat([V(-XD, yb + 0.25, zW + 0.115), V(-XD, yW + HT, zW + 0.115), V(XD, yW + HT, zW + 0.115), V(XD, yb + 0.25, zW + 0.115)], mk.stucco(), 0, 0.05, t.stucco + 30, V(0, 0, 1));
      const cf = strip([V(-XD, yb + 0.35, zW + 0.175), V(-XD, yb + 0.35 - 5 * IN, zW + 0.175)], DE, 2 * XD, mk.metal()); vis(cf, t.stucco + 44, V(0, 0.3, 0.2));
      oline([V(-XD, yb + 0.35, zW + 0.18), V(XD, yb + 0.35, zW + 0.18)], '#8D9096', 10, t.stucco + 54, 16, false);
      callout(V(1.0, yb + 0.2, zW + 0.15), 'Stucco: WRB over the metal + sealed counter flashing', 120, -190, t.stucco + 36);
    }
    // rake end: metal runs 4" past the wall end; open end lets rain in; fold down closes it
    if (on(t.rake)) {
      const xe = -XD - 4 * IN;
      dim(V(-XD, P(0, SW, hM).y + VL + 0.08, zW + 0.06), V(xe, P(0, SW, hM).y + VL + 0.08, zW + 0.06), '4" past the wall end', t.rake, t.rake + 150, -90, -30);
      if (on(t.rakeopen)) { flow(V(xe - 1.4, yW + 0.3, zW + 0.6), V(xe + 0.05, P(0, SW, hM).y + 0.1, zW + 0.05), V(1, 0, 0), t.rakeopen, on(t.fold) ? t.fold : 1e9, 2, '#E7191F', 45);
        callout(V(xe, P(0, SW, hM).y + 0.15, zW + 0.05), 'Open end lets wind-driven rain in', -220, -170, t.rakeopen + 6, on(t.fold) ? t.fold : 1e9, true); }
      if (on(t.fold)) {
        const p = prof(xe);
        const cap = tri([p[1], p[2], p[3]].map(q => q.clone().add(V(-0.005, 0, 0)).add(V(0, -0.02, 0))), mk.blk(), t.fold);
        oline([p[1], p[3]], '#FFD51E', 5, t.fold + 6, 14, true, t.fold + 120);
        callout(p[2].clone().lerp(p[3], 0.5), 'Folded down to close the end', -230, -150, t.fold + 12);
      }
    }
    if (on(t.why)) { oline([V(XD - 0.02, yW, zW + 0.05), V(XD - 0.02, yW + 0.6, zW + 0.05)], '#E7191F', 9, t.why, 10, false, t.why + 140);
      callout(V(XD - 0.02, yW + 0.3, zW + 0.05), 'Corners leak most', 180, -170, t.why + 6, t.why + 140, true); }
    if (on(t.water)) flow(V(-0.5, yW + 2.4, zW + 0.12), V(-0.5, yW + 0.15, zW + 0.12), V(0, 0, 1), t.water, t.water + 200, 2);
    if (on(t.flow)) { flow(P(-1, SW - 0.2, hM + 0.1), P(-1, SW - 2.6, hS + 0.1), DN, t.flow, 1e9, 3); }
    if (on(t.layers)) {
      const items = [['Ice & water shield', 0], ['Shingles', 1], ['Headwall metal', 2], ['WRB over it 2"', 3], ['Siding or counter flashing', 4]];
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'absolute', right: '90px', top: '80px', font: '700 30px Poppins', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
        background: 'rgba(28,37,48,.78)', borderLeft: '7px solid #1BBC9B', padding: '18px 30px', opacity: 0, lineHeight: 1.6 });
      box.innerHTML = '<div style="font-size:24px;letter-spacing:3px;color:#1BBC9B">FROM THE BOTTOM UP</div>' + items.map((it, i) => `<div id="ly6_${i}" style="opacity:0">${i + 1}. ${it[0]}</div>`).join('');
      document.getElementById('labs').appendChild(box);
      const at = [t.iws, t.courses, t.metal, t.wrb, t.siding];
      ticks.push(f => { box.style.opacity = A.ease.outCubic(A.p(f, t.layers, 10)); items.forEach((it, i) => { const k = A.ease.outCubic(A.p(f, on(at[i]) ? Math.max(at[i], t.layers) : 1e9, 10));
        const e = document.getElementById('ly6_' + i); e.style.opacity = k; e.style.transform = `translateX(${(1 - k) * 30}px)`; }); });
    }
  },

  // ------------- lprofile: a flat sheet bent on the brake into the L with a hem -------------
  lprofile() {
    const t = T_({ sheet: PRE, bend: 30, hem: 90, dims: 140, gauge: 200, wavy: 1e9, crisp: 1e9 });
    camKeys([[0, { target: V(0, 0.35, 0), r: 6.2, el: 20, az: 30 }]]);
    const Lx = 3.4, RL = 4 * IN, VL = 5 * IN, HM = 0.6 * IN;
    const m = mk.blk();
    // the profile animates from flat to bent: polyline in (z, y)
    const pts = k1 => { const k2 = 0; const a = k1 * Math.PI / 2;
      // roof leg along +z from the corner, vertical leg rises at angle a from flat (-z) to straight up
      const c = V(0, 0, 0), roofEnd = V(0, 0, RL), up = V(0, Math.sin(a) * VL, -Math.cos(a) * VL);
      return [roofEnd.clone().add(V(0, 0, -HM)), roofEnd, c, up]; };
    const g = new T3.Group(); scene.add(g);
    let ms = null;
    ticks.push(f => {
      const kb = A.ease.inOutCubic(A.p(f, t.bend, 30)), kh = A.ease.inOutCubic(A.p(f, t.hem, 24));
      const p = pts(kb); const hemA = kh * Math.PI;   // hem folds the last 0.6" under the roof leg
      p[0] = p[1].clone().add(V(0, -Math.sin(hemA) * 0.02, -Math.cos(hemA) * HM * -1 * -1)).add(V(0, 0, 0));
      p[0] = V(0, -Math.sin(hemA) * 0.025, RL + Math.cos(hemA) * HM);
      const sec = p.map(q => q.clone().add(V(-Lx / 2, 0, 0)));
      if (ms) { g.remove(ms); ms.geometry.dispose(); }
      ms = strip(sec, V(1, 0, 0), Lx, m, g);
      g.visible = on(t.sheet) && f >= (t.sheet < -50 ? -1e9 : t.sheet);
    });
    // brake (simple): a bar the sheet bends over
    const br = beam(V(0, -0.08, -0.04), V(1, 0, 0), V(0, 1, 0), null, Lx + 0.6, 0.14, 0.3, mat('brk6', { color: 0x2B2E33, metalness: 0.5, roughness: 0.4 }));
    vis(br, PRE);
    if (on(t.dims)) {
      dim(V(Lx / 2 + 0.1, 0, 0.02), V(Lx / 2 + 0.1, VL, 0.02), '5" vertical leg', t.dims, 1e9, 130, 0);
      dim(V(Lx / 2 + 0.1, 0.02, 0), V(Lx / 2 + 0.1, 0.02, RL), '4" roof leg', t.dims + 14, 1e9, 120, 30);
    }
    if (on(t.hem)) callout(V(0.6, -0.01, RL), 'Hem on the bottom edge', 180, 160, t.hem + 10);
    if (on(t.gauge)) tag(V(-0.9, VL + 0.35, 0), '26-gauge galvanized', t.gauge, 1e9, '#1BBC9B');
    if (on(t.crisp)) callout(V(-0.8, 0.02, -0.01), 'Crisp, full-length bend', -200, -160, t.crisp, t.crisp + 150);
  },

  // ------------- sidewall: wall at x = XW running up the slope, roof on the +x side -------------
  sidewall() {
    const d = window.__data || {};
    const t = T_({ courses: PRE, steps: 1e9, lap: 1e9, exp: 1e9, size: 1e9, nails: 1e9, nowall: 1e9, kick: 1e9, kickdim: 1e9, water: 1e9,
      bad: 1e9, over: 1e9, trim: 1e9, wrbleg: 1e9, seal: 1e9, mold: 1e9, buckle: 1e9, drip: 1e9 });
    const OPEN = d.open || 99;
    const XW = 0, XR = 4.2, N = d.n || 8, S0 = 0.25;
    const view = d.view || 'side';
    const keys = {
      side: { target: P(1.3, 2.0, 0.4), r: 12.5, el: 26, az: 62 },
      close: { target: P(0.5, 2.2, 0.3), r: 6.2, el: 30, az: 60 },
      bottom: { target: P(0.6, 0.5, 0.2), r: 8.0, el: 20, az: 70 },
      top: { target: P(0.8, 3.6, 0.6), r: 9.0, el: 18, az: 64 },
    };
    camKeys(d.cam ? d.cam.map(([f, k]) => [f, keys[k]]) : [[0, keys[view]]]);
    const STOP = S0 + (N + 1) * EXP + 0.5;
    flat([P(XW, 0), P(XW, STOP + 0.6), P(XR, STOP + 0.6), P(XR, 0)], mk.deck(), 0, DECK, PRE);
    // fascia + gutter at the eave
    beam(P(XR / 2, 0, -0.25).add(V(0, 0, 0.05)), V(1, 0, 0), V(0, 1, 0), null, XR + 0.4, 0.55, 0.1, mk.fasciaM());
    const gut = strip([P(-0.1, 0, -0.05).add(V(0, 0, 0.12)), P(-0.1, 0, -0.05).add(V(0, -0.35, 0.16)), P(-0.1, 0, -0.05).add(V(0, -0.35, 0.5)), P(-0.1, 0, -0.05).add(V(0, 0.02, 0.56))], V(1, 0, 0), XR + 0.4, mat('gut6', { color: 0xEDEDED, roughness: 0.5 }));
    // wall (OSB) - continues below the eave (that's why the kick out matters)
    const wq = [P(XW, -0.9).add(V(0, -1.6, 0)), P(XW, -0.9).add(V(0, 3.4, 0)), P(XW, STOP + 0.6).add(V(0, 3.4, 0)), P(XW, STOP + 0.6).add(V(0, -0.05, 0))];
    flat(wq, mk.osb(), 0, 0.1, PRE, V(-1, 0, 0));
    const H0 = DECK + 0.02, DH = 0.03;
    const sk = k => S0 + k * EXP, hk = k => H0 + k * DH;
    // courses + steps, one step per course, sitting on course k, covered by course k+1
    const stepOf = k => { const s0 = sk(k + 1) + 0.4 * IN; return { s0, s1: s0 + 8 * IN, h: hk(k) + 0.016 }; };
    for (let k = 0; k <= N; k++) {
      const s0 = sk(k), s1 = s0 + SHH;
      if (k > OPEN && k > 0) { if (on(t.steps) && k < N && k <= OPEN + 2) { const st = stepOf(k);
          vis(strip([P(XW + 4 * IN, st.s0, st.h), P(XW + 0.02, st.s0, st.h), P(XW + 0.02, st.s0, st.h).add(V(0, 4 * IN, 0))], DV, 8 * IN, mk.blk()), t.steps < -50 ? PRE : t.steps + k * 18, V(0.4, 0.5, 0)); } continue; }
      let f = on(t.courses) ? (t.courses < -50 ? PRE : t.courses + k * 18) : 1e9;
      if (on(t.steps) && k > 0) f = t.steps + (k - 1) * 18 + 9;
      course(XW + 0.01, XR, s0, s1, hk(k), f);
      if (on(t.steps) && k < N) {
        const st = stepOf(k), fk = t.steps + k * 18;
        const piece = strip([P(XW + 4 * IN, st.s0, st.h), P(XW + 0.02, st.s0, st.h), P(XW + 0.02, st.s0, st.h).add(V(0, 4 * IN, 0))], DV, 8 * IN, mk.blk());
        vis(piece, fk, V(0.4, 0.5, 0));
      }
    }
    if (on(t.steps)) callout(P(XW + 0.15, stepOf(2).s0 + 0.3, hk(3) + 0.05).add(V(0, 0.2, 0)), 'One step per course', 190, -200, t.steps + 30, on(t.lap) ? t.lap : 1e9);
    if (on(t.lap)) { const a = stepOf(3), b = stepOf(2);
      dim(P(XW + 0.03, a.s0, a.h).add(V(0, 0.4, 0)), P(XW + 0.03, b.s1, a.h).add(V(0, 0.4, 0)), 'Laps 2"', t.lap, t.lap + 200, 110, -30); }
    if (on(t.exp)) { const s0 = sk(4), s1 = sk(5); dim(P(XR - 0.5, s0, hk(5) + 0.03), P(XR - 0.5, s1, hk(5) + 0.03), 'Exposure', t.exp, t.exp + 160, 110, 0); }
    if (on(t.size)) tag(P(XW + 0.2, stepOf(4).s0 + 0.3, hk(5) + 0.1).add(V(0, 0.4, 0)), 'Min. 4" x 4" x 8"', t.size, t.size + 180, '#1BBC9B', 0, -40);
    const NK = d.open ? [OPEN, OPEN + 1, OPEN + 2] : [2, 3, 4, 5];
    if (on(t.nails)) { for (const k of NK) { const st = stepOf(k);
        for (const x of [1.6, 3.0]) spike(P(XW + x * IN, st.s1 - 0.7 * IN, st.h + 0.006), DN, t.nails + (k - NK[0]) * 8); }
      callout(P(XW + 2.2 * IN, stepOf(NK[1]).s1 - 0.7 * IN, stepOf(NK[1]).h + 0.02), '2 nails, within 1" of the top', 200, 170, t.nails + 10, on(t.nowall) ? t.nowall : 1e9); }
    if (on(t.nowall)) { const st = stepOf(4); const p = P(XW + 0.03, (st.s0 + st.s1) / 2, st.h).add(V(0, 2 * IN, 0));
      xMark(p, DV, V(0, 1, 0), t.nowall); callout(p, 'Nothing in the wall leg', 190, -180, t.nowall + 6, 1e9, true); }
    if (on(t.buckle)) callout(P(XW + 0.2, sk(5), hk(5) + 0.05).add(V(0, 0.3, 0)), 'Roof and wall move separately', 200, -170, t.buckle, t.buckle + 160, true);
    // kick out: first piece at the bottom, deck-fastened, fin turns water into the gutter; first step laps it 4"
    if (on(t.kick)) {
      const h = hk(0) + 0.016, s1 = sk(1) + 0.4 * IN + 4 * IN + 2 * IN;
      const leg = strip([P(XW + 4 * IN, 0.05, h), P(XW + 0.02, 0.05, h), P(XW + 0.02, 0.05, h).add(V(0, 6 * IN, 0))], DV, s1 - 0.05, mk.blk());
      vis(leg, t.kick, V(0.4, 0.5, 0));
      const a = P(XW + 0.02, 0.05, h), fin = tri([a.clone(), a.clone().add(V(0, 6 * IN, 0)), P(XW + 5 * IN, -0.08, h).add(V(0, 0.12, 0.05))], mk.blk(), t.kick + 6);
      callout(P(XW + 0.2, 0.05, h).add(V(0, 0.4, 0)), 'Kick out', 200, -160, t.kick + 12, on(t.kickdim) ? t.kickdim + 160 : 1e9);
      if (on(t.water)) flow(P(XW + 0.15, 2.2, h + 0.08), P(XW + 0.5, -0.1, h + 0.06).add(V(0, -0.2, 0.25)), DN, t.water, 1e9, 3);
      if (on(t.kickdim)) dim(P(XW + 0.05, sk(1) + 0.4 * IN, h + 0.05).add(V(0, 0.65, 0)), P(XW + 0.05, s1, h + 0.05).add(V(0, 0.65, 0)), 'First step laps it 4"', t.kickdim, t.kickdim + 180, 140, -30);
    }
    if (on(t.bad)) { flow(P(XW + 0.15, 2.2, 0.2), P(XW + 0.1, -0.6, 0.1).add(V(0, -1.2, 0)), V(1, 0, 0), t.bad, on(t.kick) ? t.kick : 1e9, 3, '#E7191F', 50);
      callout(P(XW + 0.05, -0.5, 0).add(V(0, -0.8, 0)), 'No kick out: water runs behind the siding', 200, 120, t.bad + 8, on(t.kick) ? t.kick : t.bad + 200, true); }
    if (on(t.mold)) callout(P(XW + 0.05, -0.5, 0).add(V(0, -1.2, 0)), 'Rotted walls + hidden mold', 200, 120, t.mold, t.mold + 150, true);
    // undershot: an overhang (fascia + soffit) of the upper roof over the top of the run
    if (on(t.over)) {
      const so = STOP - 0.3, y = P(XR / 2, so).y + 1.0;
      const box = beam(V(XR / 2, y, P(0, so).z), V(1, 0, 0), V(0, 1, 0), null, XR, 0.5, 1.4, mat('ov6', { color: 0xE9E5DC, roughness: 0.8 }));
      vis(box, t.over, V(0, 0.8, 0));
      callout(V(XR - 0.6, y - 0.25, P(0, so).z + 0.7), 'Overhang above', 200, -150, t.over + 10, on(t.trim) ? t.trim + 120 : 1e9);
    }
    if (on(t.drip)) { const so = STOP - 0.3; flow(V(XW + 0.5, P(0, so).y + 0.75, P(0, so).z + 0.75), P(XW + 0.4, so - 0.4, hk(N) + 0.1), V(1, 0, 0), t.drip, 1e9, 3, '#E7191F', 45);
      callout(P(XW + 0.4, so - 0.4, hk(N)), 'Water from above lands here', 200, 150, t.drip + 8, t.drip + 160, true); }
    if (on(t.trim)) callout(P(XW + 0.2, stepOf(N - 1).s1, hk(N) + 0.05).add(V(0, 0.2, 0)), 'Last piece trimmed to fit', 200, -160, t.trim);
    if (on(t.wrbleg)) { flat([P(XW, 0.3).add(V(0.035, 1.6, 0)), P(XW, STOP).add(V(0.035, 1.6, 0)), P(XW, STOP).add(V(0.035, 0.22, 0)), P(XW, 0.3).add(V(0.035, 0.22, 0))], mk.wrb(), 0, 0.01, t.wrbleg, V(1, 0, 0));
      callout(P(XW + 0.05, 2.0, 0).add(V(0, 0.9, 0)), 'WRB over the vertical legs', 190, -170, t.wrbleg + 12); }
    if (on(t.seal)) callout(P(XW + 0.2, STOP - 0.3, hk(N) + 0.05).add(V(0, 0.4, 0)), 'Seal only at the overhang underside', 200, -150, t.seal);
  },

  // ------------- corner: inside corner where a sidewall meets a headwall -------------
  corner() {
    const t = T_({ show: PRE, cut: 40, fold: 110, set: 170, lap: 240, water: 1e9 });
    camKeys([[0, { target: P(0.35, 2.0, 0.35), r: 5.0, el: 30, az: 40 }]]);
    const XW = 0, SC = 2.4;   // sidewall at x = 0 (roof to +x), headwall at s = SC (roof below)
    flat([P(XW, 0.6), P(XW, SC), P(2.6, SC), P(2.6, 0.6)], mk.deck(), 0, DECK, PRE);
    const yC = P(0, SC).y, zC = P(0, SC).z;
    flat([P(XW, 0.4).add(V(0, -0.05, 0)), P(XW, 0.4).add(V(0, 2.2, 0)), P(XW, SC).add(V(0, 2.2, 0)), P(XW, SC).add(V(0, -0.05, 0))], mk.osb(), 0, 0.1, PRE, V(-1, 0, 0));
    flat([V(XW, yC - 0.05, zC), V(XW, yC + 2.2, zC), V(2.6, yC + 2.2, zC), V(2.6, yC - 0.05, zC)], mk.osb(), 0, 0.1, PRE, V(0, 0, -1));
    for (let k = 0; k < 3; k++) course(XW + 0.01, 2.6, 0.6 + k * EXP, Math.min(0.6 + k * EXP + SHH, SC - 0.01), DECK + 0.02 + k * 0.03, PRE);
    // floating flat step piece (8" x 8", bent at the middle), cut line down the middle of one leg
    const L = 8 * IN, hh = DECK + 0.02 + 3 * 0.03;
    const cpos = P(1.2, 1.2, 1.4);
    const g = new T3.Group(); g.position.copy(cpos); scene.add(g);
    const fl = strip([V(0, 0, 4 * IN), V(0, 0, 0), V(0, 4 * IN, 0)], V(1, 0, 0), L, mk.blk(), g); fl.position.x = -L / 2;
    vis(g, t.show, V(0, 0.3, 0), t.set);
    if (on(t.cut)) { oline([cpos.clone().add(V(0, 4 * IN, 0)), cpos.clone()], '#FFD51E', 7, t.cut, 18, true, t.set);
      callout(cpos.clone().add(V(0, 2 * IN, 0)), 'Cut down the middle of one leg', -230, -160, t.cut + 8, t.fold + 50); }
    if (on(t.fold)) callout(cpos.clone().add(V(0.25, 2 * IN, 0)), 'Fold one half behind the other', 200, -150, t.fold, t.set + 10);
    // installed corner piece: wall legs on both walls, roof leg in the corner
    const pcs = new T3.Group(); scene.add(pcs);
    const a = strip([P(XW + 4 * IN, SC - L, hh), P(XW + 0.02, SC - L, hh), P(XW + 0.02, SC - L, hh).add(V(0, 4 * IN, 0))], DV, L - 0.02, mk.blk(), pcs);
    const b = strip([V(XW + 0.02, yC + hh * 0.9, zC + 0.02).add(V(0, 4 * IN, 0)), V(XW + 0.02, yC + hh * 0.9, zC + 0.02)], V(1, 0, 0), 4 * IN, mk.blk(), pcs);
    vis(pcs, t.set, V(0, 0.4, 0.2));
    if (on(t.set)) callout(P(XW + 0.1, SC - 0.1, hh + 0.05).add(V(0, 0.25, 0)), 'A second 90° turns the corner', 200, -170, t.set + 10, t.lap);
    if (on(t.lap)) { callout(P(XW + 0.25, SC - 0.5, hh + 0.05), 'Overlap in the direction water flows', 200, 170, t.lap);
      flow(P(1.0, SC - 0.05, hh + 0.08), P(1.0, 0.7, hh + 0.08), DN, t.lap + 10, 1e9, 2); }
    if (on(t.water)) { flow(P(0.5, SC + 0.6, 0.2).add(V(0, 1.2, 0)), P(0.15, SC - 0.05, hh + 0.08), V(0, 0, 1), t.water, 1e9, 2);
      flow(V(XW + 0.05, yC + 1.6, P(0, SC - 1.2).z), P(0.12, SC - 0.1, hh + 0.08), V(1, 0, 0), t.water + 20, 1e9, 2);
      callout(P(0.1, SC - 0.05, hh), 'Water from two directions', 200, -170, t.water + 10, t.cut > t.water ? t.cut : 1e9); }
  },

  // ------------- pan: chimney back (camera looks down from up-slope) -------------
  pan() {
    const d = window.__data || {};
    const t = T_({ iws: PRE, steps: PRE, pan: 1e9, rib: 1e9, tabs: 1e9, nails: 1e9, strip: 1e9, under: 1e9, shingles: 1e9, water: 1e9, pool: 1e9,
      dim: 1e9, dimbad: 1e9, wrb: 1e9, tabdim: 1e9, order: 1e9 });
    const W = d.width || 2.5, D = 2.0, C0 = 2.0, HT = 3.0, B = C0 + D;   // back face at s = B
    const view = d.view || 'back';
    const keys = {
      back: { target: P(0, B + 0.4, 0.5), r: 11.5, el: 34, az: 156 },
      close: { target: P(0.4, B + 0.25, 0.3), r: 7.0, el: 32, az: 150 },
      side: { target: P(W / 2, B - 0.2, 0.4), r: 7.5, el: 28, az: 118 },
      wide: { target: P(0, B, 0.8), r: 15, el: 36, az: 158 },
    };
    camKeys(d.cam ? d.cam.map(([f, k]) => [f, keys[k]]) : [[0, keys[view]]]);
    flat([P(-4.5, 0.3), P(-4.5, B + 3.2), P(4.5, B + 3.2), P(4.5, 0.3)], mk.deck(), 0, DECK, PRE);
    const yB = P(0, B).y, zB = P(0, B).z;
    const chim = new T3.Mesh(new T3.BoxGeometry(W, HT, D * Math.cos(DTH) + 0.02), [mk.brick(), mk.brick(), mat('cap6', { color: 0x9A9A9A }), mk.brick(), mk.brick(), mk.brick()]);
    chim.position.copy(P(0, C0 + D / 2, 0)).add(V(0, HT / 2 - 0.5, 0)); scene.add(chim);
    const H0 = DECK + 0.02, DH = 0.02;
    // ice & water shield around the chimney, turned up the back wall
    if (on(t.iws)) {
      flat([P(-W / 2 - 1.5, B), P(-W / 2 - 1.5, B + 1.8), P(W / 2 + 1.5, B + 1.8), P(W / 2 + 1.5, B)], mk.iws(), DECK, 0.012, t.iws, DN);
      flat([P(-W / 2 - 1.5, C0 - 0.4), P(-W / 2 - 1.5, B), P(-W / 2, B), P(-W / 2, C0 - 0.4)], mk.iws(), DECK, 0.012, t.iws, DN);
      flat([P(W / 2, C0 - 0.4), P(W / 2, B), P(W / 2 + 1.5, B), P(W / 2 + 1.5, C0 - 0.4)], mk.iws(), DECK, 0.012, t.iws, DN);
      flat([V(-W / 2, yB + DECK, zB - 0.03), V(W / 2, yB + DECK, zB - 0.03), V(W / 2, yB + 0.55, zB - 0.03), V(-W / 2, yB + 0.55, zB - 0.03)], mk.iws(), 0, 0.01, t.iws < -50 ? PRE : t.iws + 12, V(0, 0, -1));
      if (t.iws > -50) callout(V(-0.6, yB + 0.4, zB - 0.06), 'Ice & water shield first, up the wall', -230, -170, t.iws + 16, t.iws + 150);
    }
    // shingles + step flashing along both sides (already done below the pan)
    if (on(t.steps)) {
      for (let k = 0; k < 4; k++) { const s0 = C0 - 0.4 + k * EXP, s1 = Math.min(s0 + SHH, B);
        for (const sgn of [-1, 1]) {
          const xa = sgn < 0 ? -W / 2 - 1.5 : W / 2 + 0.01, xb = sgn < 0 ? -W / 2 - 0.01 : W / 2 + 1.5;
          course(xa, xb, s0, s1, H0 + 0.012 + k * 0.03, t.steps < -50 ? PRE : t.steps + k * 6);
          const ss = s0 + EXP + 0.4 * IN, hh = H0 + 0.012 + k * 0.03 + 0.016, xw = sgn * (W / 2 + 0.02);
          if (ss + 8 * IN <= B + 0.02) { const st = strip([P(xw + sgn * 4 * IN, ss, hh), P(xw, ss, hh), P(xw, ss, hh).add(V(0, 4 * IN, 0))], DV, Math.min(8 * IN, B - ss), mk.blk());
            vis(st, t.steps < -50 ? PRE : t.steps + k * 6 + 3, V(0, 0.3, 0)); }
        }
      }
    }
    const hP = H0 + 0.012 + 4 * 0.03 + 0.03, FL = 10 * IN, TAB = (d.tabIn || 7) * IN, VLp = 6 * IN;
    // pan: roof flange (upper flange) up-slope of the back wall, vertical leg up the wall
    if (on(t.pan)) {
      const pan = new T3.Group(); scene.add(pan);
      strip([P(-W / 2 - TAB, B + FL, hP), P(-W / 2 - TAB, B, hP).setZ(zB - 0.05), V(-W / 2 - TAB, yB + hP + VLp, zB - 0.05)], DE, W + 2 * TAB, mk.blk(), pan);
      vis(pan, t.pan, V(0, 0.8, 0));
      callout(P(-0.5, B + FL * 0.6, hP + 0.03), 'Pan flashing', -220, -190, t.pan + 10, t.pan + 120);
    }
    // diverter: raised rib along the upper edge, angled to each side (high in the middle)
    if (on(t.rib)) {
      const rib = new T3.Group(); scene.add(rib);
      const rh = 1.0 * IN, mid = B + FL - 1.2 * IN, end = B + 2.5 * IN, xe = W / 2 + TAB - 0.05;
      for (const sgn of [-1, 1]) {
        const a = P(0, mid, hP + 0.006), b = P(sgn * xe, end, hP + 0.006), dir = b.clone().sub(a), Lr = dir.length(), perp = new T3.Vector3().crossVectors(DN, dir).normalize().multiplyScalar(0.9 * IN);
        strip([a.clone().add(perp), a.clone().add(DN.clone().multiplyScalar(rh)), a.clone().sub(perp)], dir, Lr, mk.blk(), rib);
      }
      vis(rib, t.rib, V(0, 0.4, 0));
      callout(P(0.9, B + FL * 0.55, hP + 0.06), 'Diverter', 200, -190, t.rib + 10);
    }
    // tabs: pan ends run past the corners and fold down the side walls, lapping the top step piece
    if (on(t.tabs)) {
      const tabs = new T3.Group(); scene.add(tabs);
      for (const sgn of [-1, 1]) { const x = sgn * (W / 2 + 0.025);
        strip([P(x, B, hP), P(x, B, hP).add(V(0, VLp, 0))], DV.clone().negate(), TAB, mk.blk(), tabs); }
      vis(tabs, t.tabs, V(0, 0.3, 0));
      callout(P(W / 2 + 0.03, B - TAB / 2, hP).add(V(0, VLp * 0.6, 0)), 'Tabs fold down the sidewalls', 200, -170, t.tabs + 10, on(t.tabdim) ? t.tabdim : 1e9);
    }
    if (on(t.tabdim)) dim(P(W / 2 + 0.05, B, hP + 0.03).add(V(0, VLp + 0.05, 0)), P(W / 2 + 0.05, B - TAB, hP + 0.03).add(V(0, VLp + 0.05, 0)), `${Math.round(TAB / IN)}" past the corner`, t.tabdim, 1e9, 140, -30);
    if (on(t.nails)) { for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) spike(P(x * (W / 2 + TAB) / 1.9, B + FL - 0.8 * IN, hP + 0.006), DN, t.nails + Math.round((x + 1.6) * 5));
      callout(P(0.8 * (W / 2 + TAB) / 1.9, B + FL - 0.8 * IN, hP + 0.02), 'Nailed upper flange = holes', 200, -170, t.nails + 10, on(t.strip) ? t.strip : 1e9); }
    if (on(t.strip)) {
      flat([P(-W / 2 - TAB - 0.25, B + 4 * IN), P(-W / 2 - TAB - 0.25, B + FL + 6 * IN), P(W / 2 + TAB + 0.25, B + FL + 6 * IN), P(W / 2 + TAB + 0.25, B + 4 * IN)], mk.iws(), hP + 0.02, 0.012, PRE, DN, { roll: [t.strip, 30], dropDist: 0 });
      callout(P(-0.9, B + FL, hP + 0.04), 'Strip-in seals the nails + top edge', -230, -190, t.strip + 20);
    }
    if (on(t.under)) {
      flat([P(-4.5, B + FL - 3 * IN), P(-4.5, B + 3.2), P(4.5, B + 3.2), P(4.5, B + FL - 3 * IN)], mk.syn(), hP + 0.04, 0.012, PRE, DN, { roll: [t.under, 30], dropDist: 0 });
      callout(P(1.6, B + 1.6, hP + 0.06), 'Underlayment from above laps over the flange', 210, -170, t.under + 20);
    }
    if (on(t.shingles)) for (let k = 0; k < 4; k++) course(-4.5, 4.5, B + FL - 2 * IN + k * EXP, B + FL - 2 * IN + k * EXP + SHH, hP + 0.06 + k * 0.02, t.shingles + k * 6);
    if (on(t.wrb)) { flat([V(-W / 2, yB + hP + VLp - 2 * IN, zB - 0.05), V(W / 2, yB + hP + VLp - 2 * IN, zB - 0.05), V(W / 2, yB + 2.0, zB - 0.05), V(-W / 2, yB + 2.0, zB - 0.05)], mk.wrb(), 0, 0.01, t.wrb, V(0, 0, -1));
      callout(V(0.5, yB + 1.0, zB - 0.08), 'WRB laps the vertical leg 2"', 200, -160, t.wrb + 10); }
    if (on(t.water)) { for (const sgn of [-1, 1]) for (const x of [0.35, 0.9]) {
        flow(P(sgn * x, B + 2.6, hP + 0.1), P(sgn * (W / 2 + TAB + 0.2), B + 0.15, hP + 0.08), DN, t.water + (x > 0.5 ? 10 : 0), 1e9, 2); } }
    if (on(t.pool)) {
      for (const sgn of [-1, 1]) { const pl = flat([P(sgn * W / 2 - 0.45, B), P(sgn * W / 2 - 0.45, B + 0.5), P(sgn * W / 2 + 0.05, B + 0.5), P(sgn * W / 2 + 0.05, B)], mk.water(), DECK + 0.02, 0.01, t.pool, DN);
        if (on(t.pan)) pl.hide = [t.pan, 12]; }
      flow(P(0, B + 2.6, 0.2), P(0, B + 0.1, 0.12), DN, t.pool, on(t.pan) ? t.pan : 1e9, 3);
      callout(P(W / 2 - 0.2, B + 0.25, 0.1), 'Water sits at the corners', 200, -170, t.pool + 10, on(t.pan) ? t.pan : t.pool + 160, true);
    }
    if (on(t.dim)) { const yy = yB + HT - 0.5 + 0.1; oline([V(-W / 2, yy, zB - 0.05), V(W / 2, yy, zB - 0.05)], '#FFD51E', 7, t.dim, 14, false, on(t.dimbad) ? t.dimbad : 1e9);
      tag(V(0, yy + 0.15, zB - 0.05), (d.width || 2.5) <= 2.5 ? '30" or less: pan + diverter' : 'Wider than 30": cricket', t.dim + 8, on(t.dimbad) ? t.dimbad : 1e9); }
    if (on(t.order)) {
      const items = ['Ice & water shield', 'Pan metal', 'Underlayment above', 'Shingles above'];
      const box = document.createElement('div');
      Object.assign(box.style, { position: 'absolute', right: '90px', top: '80px', font: '700 30px Poppins', color: '#fff', letterSpacing: '1px', textTransform: 'uppercase',
        background: 'rgba(28,37,48,.78)', borderLeft: '7px solid #1BBC9B', padding: '18px 30px', opacity: 0, lineHeight: 1.6 });
      box.innerHTML = '<div style="font-size:24px;letter-spacing:3px;color:#1BBC9B">LAYER ORDER</div>' + items.map((it, i) => `<div id="po6_${i}" style="opacity:0">${i + 1}. ${it}</div>`).join('');
      document.getElementById('labs').appendChild(box);
      const at = [t.iws, t.pan, t.under, t.shingles].map(v => (on(v) ? Math.max(v, t.order) : 1e9));
      ticks.push(f => { box.style.opacity = A.ease.outCubic(A.p(f, t.order, 10)); items.forEach((_, i) => { const k = A.ease.outCubic(A.p(f, at[i], 10));
        const e = document.getElementById('po6_' + i); e.style.opacity = k; e.style.transform = `translateX(${(1 - k) * 30}px)`; }); });
    }
  },
});
})();
