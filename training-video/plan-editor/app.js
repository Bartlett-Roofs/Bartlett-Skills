/* Bartlett Plan Editor - small hand fixes to a training video Claude made.
   Claude puts each video here (db "projects/<id>" + light preview clips in the artifact's storage).
   The person moves / trims / cuts / deletes clips, mutes tracks, changes volume; edits autosave to "edits/<id>".
   Export marks the edit as ready; Claude renders the full-quality MP4 from it and files it as the next version. */
"use strict";
const $ = (id) => document.getElementById(id);
const W = 1920, H = 1080;
const VIDEO_ORDER = ["V1", "V2", "V3", "V4"];          // drawn bottom -> top

const S = {
  db: null, pid: null, project: null, videos: new Map(), audio: new Map(),
  t: 0, playing: false, sel: new Set(), zoom: 28, undo: [], redo: [],
  actx: null, playNodes: [], playT0: 0, playC0: 0, saveTimer: null, status: "draft",
};

/* ---------- helpers ---------- */
const fps = () => (S.project ? S.project.fps : 30);
const dur = () => (S.project ? Math.max(S.project.duration, ...allClips().map((c) => c.start + c.dur)) : 0);
const snapF = (t) => Math.round(t * fps()) / fps();
function tc(t) {
  const f = Math.round(t * fps()), F = fps();
  const m = Math.floor(f / (60 * F)), s = Math.floor(f / F) % 60, fr = f % F;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}:${String(fr).padStart(2, "0")}`;
}
const secs = (t) => (Math.round(t * 1000) / 1000).toFixed(3);
function allClips() { return S.project ? S.project.tracks.flatMap((tr) => tr.clips.map((c) => Object.assign(c, { _tr: tr.id }))) : []; }
function track(id) { return S.project.tracks.find((t) => t.id === id); }
function findClip(id) { for (const tr of S.project.tracks) { const c = tr.clips.find((x) => x.id === id); if (c) return [tr, c]; } return [null, null]; }
function clipAt(tr, t) { let hit = null; for (const c of tr.clips) if (t >= c.start - 1e-6 && t < c.start + c.dur - 1e-6) hit = c; return hit; }
function linkedIds(ids) {
  const out = new Set(ids), links = new Set();
  for (const id of ids) { const [, c] = findClip(id); if (c && c.link) links.add(c.link); }
  if (links.size) for (const c of allClips()) if (c.link && links.has(c.link)) out.add(c.id);
  return out;
}
function setStatus(s, cls) { const el = $("status"); el.textContent = s || ""; el.className = "status " + (cls || ""); }
function cleanTracks() { return JSON.parse(JSON.stringify(S.project.tracks, (k, v) => (k.startsWith("_") ? undefined : v))); }
let idSeq = 0;
const newClipId = () => "e" + Date.now().toString(36) + ++idSeq;
function emptyCard(title, text) {
  $("emptyTitle").textContent = title; $("emptyText").textContent = text; $("empty").hidden = false;
}

/* ---------- undo / autosave ---------- */
function snapshot() { S.undo.push(JSON.stringify(cleanTracks())); if (S.undo.length > 200) S.undo.shift(); S.redo = []; syncButtons(); }
function restore(json) { S.project.tracks = JSON.parse(json); S.sel.clear(); changed(); }
function undo() { if (!S.undo.length) return; S.redo.push(JSON.stringify(cleanTracks())); restore(S.undo.pop()); }
function redo() { if (!S.redo.length) return; S.undo.push(JSON.stringify(cleanTracks())); restore(S.redo.pop()); }
function changed() {
  for (const tr of S.project.tracks) tr.clips.sort((a, b) => a.start - b.start);
  renderAll(); draw();
  S.status = "draft";
  clearTimeout(S.saveTimer); setStatus("Saving…");
  S.saveTimer = setTimeout(() => saveEdits("draft"), 1200);
}
async function saveEdits(status) {
  if (!S.db || !S.pid) return false;
  try {
    await S.db.doc("edits/" + S.pid).set({ status, saved: new Date().toISOString(), tracks: JSON.stringify(cleanTracks()) });
    S.status = status; setStatus(status === "exported" ? "Sent to Claude" : "Saved"); return true;
  } catch (e) { console.error(e); setStatus("Couldn't save your edit - check you're signed in", "err"); return false; }
}

/* ---------- load Claude's projects ---------- */
async function boot() {
  let db = null;
  try { db = window.claude && window.claude.use ? await window.claude.use("db") : null; } catch (e) { db = null; }
  if (!db) { emptyCard("Sign in to open Claude's videos", "This editor reads the videos Claude puts here. Open it signed in to claude.ai."); return; }
  S.db = db;
  const timer = setTimeout(() => emptyCard("Still loading…", "Claude's videos are taking a while to load. Reload the page if this stays."), 10000);
  try {
    const snap = await db.collection("projects").orderBy("made", "desc").limit(40).get();
    clearTimeout(timer);
    const docs = snap.docs.filter((d) => d.exists);
    const sel = $("projSel"); sel.textContent = "";
    for (const d of docs) { const o = document.createElement("option"); o.value = d.id; o.textContent = d.data().title; sel.append(o); }
    sel.hidden = docs.length < 2;
    if (!docs.length) { emptyCard("No video from Claude yet", "Ask Claude to make the training video. When it's done, Claude puts it here with every clip on its own track."); return; }
    await openProject(docs[0].id, docs[0].data());
  } catch (e) { clearTimeout(timer); console.error(e); emptyCard("Couldn't load Claude's videos", String(e.message || e)); }
}
$("projSel").onchange = async (e) => {
  const d = await S.db.doc("projects/" + e.target.value).get();
  if (d.exists) openProject(d.id, d.data());
};

async function openProject(pid, doc) {
  stop();
  const proj = JSON.parse(doc.project);
  S.pid = pid; S.project = proj; S.undo = []; S.redo = []; S.sel.clear(); S.t = 0; S.status = "draft";
  let note = "";
  try {
    const ed = await S.db.doc("edits/" + pid).get();
    if (ed.exists) { proj.tracks = JSON.parse(ed.data().tracks); S.status = ed.data().status; note = ed.data().status === "exported" ? "Sent to Claude" : "Your edits are loaded"; }
  } catch (e) { /* no saved edits */ }
  $("ptitle").textContent = ""; const b = document.createElement("b"); b.textContent = proj.title; $("ptitle").append(b);
  $("projSel").value = pid;
  $("empty").hidden = true;
  for (const v of S.videos.values()) { v.pause(); v.removeAttribute("src"); v.load(); }
  S.videos.clear(); S.audio.clear();
  renderAll();
  setStatus("Loading clips…");
  ensureAudioCtx();
  let missing = 0, k = 0;
  // preview files: per-track packs (proj.packs) - or one file per media on older projects
  const srcs = proj.packs ? proj.packs : proj.media;
  const ids = Object.keys(srcs);
  await Promise.all(ids.map(async (id) => {
    const m = srcs[id];
    if (!m.asset) { missing++; return; }
    const url = "/_blob/" + m.asset;
    try {
      if (m.kind === "audio") {
        const buf = await (await fetch(url)).arrayBuffer();
        S.audio.set(id, await S.actx.decodeAudioData(buf));
      } else {
        const v = document.createElement("video");
        v.muted = true; v.preload = "auto"; v.playsInline = true; v.crossOrigin = "anonymous"; v.src = url;
        v.addEventListener("seeked", () => { if (!S.playing) draw(); });
        v.addEventListener("loadeddata", () => { if (!S.playing) draw(); });
        S.videos.set(id, v);
      }
    } catch (e) { missing++; }
    k++; if (k % 10 === 0) setStatus(`Loading clips ${k} of ${ids.length}…`);
  }));
  setStatus(missing ? `${missing} clip(s) couldn't load` : note || "Ready", missing ? "msg" : "");
  syncButtons(); draw();
}
function ensureAudioCtx() { if (!S.actx) S.actx = new AudioContext(); return S.actx; }
/* where a clip's media lives: its pack (or its own file) and the offset inside it */
function src(c) { const m = S.project.media[c.media] || {}; return { key: m.pack || c.media, base: m.packIn || 0 }; }

/* ---------- program monitor ---------- */
const cv = $("screen"), cx = cv.getContext("2d");
function draw() {
  cx.globalAlpha = 1; cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H);
  if (!S.project) return;
  const active = new Set();
  for (const id of VIDEO_ORDER) {
    const tr = track(id);
    if (!tr || tr.muted) continue;
    const c = clipAt(tr, S.t);
    if (!c) continue;
    const s = src(c), v = S.videos.get(s.key);
    if (!v) continue;
    active.add(v);
    const target = s.base + c.in + (S.t - c.start);
    if (S.playing) {
      if (v.paused) { v.currentTime = target; v.play().catch(() => {}); }
      else if (Math.abs(v.currentTime - target) > 0.25) v.currentTime = target;
    } else {
      if (!v.paused) v.pause();
      if (Math.abs(v.currentTime - target) > 0.5 / fps() && !v.seeking) v.currentTime = target;
    }
    if (v.readyState >= 2) {
      cx.globalAlpha = c.fadeIn > 0 ? Math.min(1, Math.max(0, (S.t - c.start) / c.fadeIn)) : 1;
      cx.drawImage(v, 0, 0, W, H);
    }
  }
  cx.globalAlpha = 1;
  for (const v of S.videos.values()) if (!active.has(v) && !v.paused) v.pause();
}

/* ---------- playback ---------- */
function play() {
  if (!S.project || S.playing) return;
  const ac = ensureAudioCtx(); ac.resume();
  if (S.t >= dur() - 0.05) S.t = 0;
  S.playing = true; S.playT0 = S.t; S.playC0 = ac.currentTime + 0.08;
  for (const tr of S.project.tracks) {
    if (tr.kind !== "audio" || tr.muted) continue;
    for (const c of tr.clips) {
      const s = src(c), buf = S.audio.get(s.key);
      if (!buf || c.start + c.dur <= S.t) continue;
      const skip = Math.max(0, S.t - c.start);
      const node = ac.createBufferSource(); node.buffer = buf;
      const g = ac.createGain(); g.gain.value = (c.gain ?? 1) * (tr.gain ?? 1);
      node.connect(g).connect(ac.destination);
      node.start(S.playC0 + Math.max(0, c.start - S.t), s.base + c.in + skip, c.dur - skip);
      S.playNodes.push(node);
    }
  }
  $("playBtn").textContent = "Pause";
}
function stop() {
  S.playing = false;
  for (const n of S.playNodes) { try { n.stop(); } catch (e) { /* done */ } }
  S.playNodes = [];
  for (const v of S.videos.values()) v.pause();
  $("playBtn").textContent = "Play";
  S.t = snapF(S.t); draw();
}
function seek(t) { const was = S.playing; if (was) stop(); S.t = Math.max(0, Math.min(snapF(t), dur())); draw(); updatePlayhead(); if (was) play(); }
function loop() {
  if (S.playing && S.actx) {
    S.t = Math.max(S.playT0, S.playT0 + (S.actx.currentTime - S.playC0));
    if (S.t >= dur()) { S.t = dur(); stop(); }
    draw();
  }
  updatePlayhead();
  requestAnimationFrame(loop);
}
$("playBtn").onclick = () => (S.playing ? stop() : play());
$("startBtn").onclick = () => seek(0);
$("backBtn").onclick = () => seek(S.t - 1 / fps());
$("fwdBtn").onclick = () => seek(S.t + 1 / fps());

/* ---------- timeline ---------- */
function laneWidth() { return Math.max($("lanes").clientWidth, (dur() + 10) * S.zoom); }
function renderAll() { renderHeads(); renderLanes(); renderRuler(); renderInspector(); syncButtons(); }
function renderHeads() {
  const box = $("heads"); box.textContent = "";
  if (!S.project) return;
  for (const tr of S.project.tracks) {
    const h = document.createElement("div"); h.className = "head";
    const id = document.createElement("span"); id.className = "id"; id.textContent = tr.id;
    const nm = document.createElement("span"); nm.className = "nm"; nm.textContent = tr.name;
    const mb = document.createElement("button"); mb.textContent = tr.kind === "audio" ? "Mute" : "Hide";
    mb.title = (tr.kind === "audio" ? "Mute" : "Hide") + " this whole track";
    mb.setAttribute("aria-pressed", String(!!tr.muted));
    mb.onclick = () => { snapshot(); tr.muted = !tr.muted; changed(); if (S.playing) { stop(); play(); } };
    h.append(id, nm, mb); box.append(h);
  }
}
function renderLanes() {
  const box = $("laneBox"); box.textContent = "";
  if (!S.project) return;
  $("lanesInner").style.width = laneWidth() + "px";
  for (const tr of S.project.tracks) {
    const lane = document.createElement("div"); lane.className = "lane" + (tr.muted ? " muted" : "");
    lane.onpointerdown = (e) => { if (e.target === lane) { S.sel.clear(); renderLanes(); renderInspector(); syncButtons(); seek(e.offsetX / S.zoom); } };
    for (const c of tr.clips) {
      const m = S.project.media[c.media] || {};
      const el = document.createElement("div");
      el.className = "clip r-" + String(c.role || "").replace(/\s+/g, "-") + (S.sel.has(c.id) ? " sel" : "");
      el.style.left = c.start * S.zoom + "px"; el.style.width = Math.max(2, c.dur * S.zoom) + "px";
      el.textContent = m.label || c.media;
      el.title = (m.label || "") + "\n" + tc(c.start) + " - " + tc(c.start + c.dur);
      if (c.fadeIn > 0) { const f = document.createElement("div"); f.className = "fade"; f.style.width = c.fadeIn * S.zoom + "px"; el.append(f); }
      const l = document.createElement("div"); l.className = "edge l"; const r = document.createElement("div"); r.className = "edge r";
      el.append(l, r);
      el.onpointerdown = (e) => startDrag(e, c, e.target === l ? "l" : e.target === r ? "r" : "m");
      lane.append(el);
    }
    box.append(lane);
  }
}
function renderRuler() {
  const c = $("rulerCv"), w = laneWidth(); c.width = w; c.style.width = w + "px";
  const g = c.getContext("2d"); g.clearRect(0, 0, w, 26);
  g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted"); g.font = "10px JetBrains Mono, monospace";
  const step = [1, 2, 5, 10, 15, 30, 60].find((s) => s * S.zoom >= 70) || 120;
  for (let t = 0; t * S.zoom < w; t += step) {
    const x = Math.round(t * S.zoom) + 0.5;
    g.fillRect(x, 14, 1, 12);
    g.fillText(`${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`, x + 3, 11);
    for (let k = 1; k < 5; k++) g.fillRect(Math.round((t + (step * k) / 5) * S.zoom), 21, 1, 5);
  }
}
function updatePlayhead() {
  $("playhead").style.left = S.t * S.zoom + "px";
  $("tc").textContent = tc(S.t) + " / " + tc(dur());
  if (S.playing) { const L = $("lanes"), x = S.t * S.zoom; if (x > L.scrollLeft + L.clientWidth - 40) L.scrollLeft = x - 80; }
}
$("ruler").onpointerdown = (e) => {
  const r = $("ruler").getBoundingClientRect();
  const move = (ev) => seek((ev.clientX - r.left) / S.zoom);
  move(e); $("ruler").setPointerCapture(e.pointerId);
  $("ruler").onpointermove = move;
  $("ruler").onpointerup = () => { $("ruler").onpointermove = null; };
};
$("zoom").oninput = (e) => { S.zoom = +e.target.value; renderLanes(); renderRuler(); updatePlayhead(); };

/* drag: move or trim; linked picture + sound follow; edges snap to other clips and the playhead */
function startDrag(e, clip, mode) {
  if (e.button !== 0) return;
  e.stopPropagation();
  if (e.shiftKey || e.ctrlKey) { S.sel.has(clip.id) ? S.sel.delete(clip.id) : S.sel.add(clip.id); }
  else if (!S.sel.has(clip.id)) { S.sel.clear(); S.sel.add(clip.id); }
  const ids = linkedIds(S.sel);
  const group = [...ids].map((id) => findClip(id)[1]).filter(Boolean);
  const orig = new Map(group.map((c) => [c.id, { start: c.start, in: c.in, dur: c.dur }]));
  const pts = [0, S.t]; for (const c of allClips()) if (!ids.has(c.id)) pts.push(c.start, c.start + c.dur);
  const tol = 8 / S.zoom, x0 = e.clientX;
  let moved = false;
  renderLanes(); renderInspector(); syncButtons();
  const onMove = (ev) => {
    let d = (ev.clientX - x0) / S.zoom;
    if (!moved && Math.abs(ev.clientX - x0) < 3) return;
    if (!moved) { snapshot(); moved = true; }
    const o = orig.get(clip.id);
    const edges = mode === "m" ? [o.start + d, o.start + o.dur + d] : mode === "l" ? [o.start + d] : [o.start + o.dur + d];
    let best = null;
    for (const ed of edges) for (const p of pts) { const k = p - ed; if (Math.abs(k) < tol && (best === null || Math.abs(k) < Math.abs(best))) best = k; }
    if (best !== null) d += best;
    for (const c of group) {
      const g = orig.get(c.id), md = (S.project.media[c.media] || {}).dur || 1e9;
      if (mode === "m") c.start = Math.max(0, g.start + d);
      else if (mode === "l") { const dd = Math.min(Math.max(d, -g.in, -g.start), g.dur - 1 / fps()); c.start = g.start + dd; c.in = g.in + dd; c.dur = g.dur - dd; }
      else c.dur = Math.max(1 / fps(), Math.min(g.dur + d, md - g.in));
      c.start = snapF(c.start); c.in = Math.round(c.in * fps()) / fps(); c.dur = snapF(c.dur);
    }
    renderLanes(); renderInspector();
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp);
    if (moved) changed();
  };
  window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
}

/* ---------- edit commands ---------- */
function splitAtPlayhead() {
  const t = snapF(S.t);
  const under = (c) => t > c.start + 1e-6 && t < c.start + c.dur - 1e-6;
  let targets = [...linkedIds(S.sel)].map((id) => findClip(id)[1]).filter((c) => c && under(c));
  if (!S.sel.size) targets = allClips().filter((c) => under(c) && !track(c._tr).muted && c.role !== "music");
  if (!targets.length) { setStatus("Nothing to cut under the playhead", "msg"); return; }
  snapshot();
  const relink = new Map();
  for (const c of targets) {
    const [tr] = findClip(c.id), cut = t - c.start;
    const b = Object.assign({}, c, { id: newClipId(), start: t, in: c.in + cut, dur: c.dur - cut, fadeIn: 0 });
    if (c.link) { if (!relink.has(c.link)) relink.set(c.link, c.link + "_" + newClipId()); b.link = relink.get(c.link); }
    delete b._tr; c.dur = cut; tr.clips.push(b);
  }
  changed(); setStatus("Cut " + targets.length + " clip(s) at " + tc(t));
}
function deleteSel() {
  if (!S.sel.size) return;
  snapshot();
  const ids = linkedIds(S.sel);
  for (const tr of S.project.tracks) tr.clips = tr.clips.filter((c) => !ids.has(c.id));
  S.sel.clear(); changed();
}
$("splitBtn").onclick = splitAtPlayhead;
$("delBtn").onclick = deleteSel;
$("undoBtn").onclick = undo;
$("redoBtn").onclick = redo;

/* ---------- inspector ---------- */
function field(lbl, val, onSet, step) {
  const l = document.createElement("label"); l.textContent = lbl;
  const i = document.createElement("input"); i.type = "number"; i.step = step || String(1 / fps()); i.value = val;
  i.id = "f_" + lbl.replace(/\W/g, ""); l.htmlFor = i.id;
  i.onchange = () => { const v = parseFloat(i.value); if (Number.isFinite(v)) { snapshot(); onSet(v); changed(); } };
  return [l, i];
}
function renderInspector() {
  const box = $("inspector"); box.textContent = "";
  const h = document.createElement("h2");
  if (!S.project) { h.textContent = "Clip"; box.append(h); return; }
  const ids = [...S.sel];
  if (!ids.length) {
    h.textContent = "How to edit";
    const k = document.createElement("div"); k.className = "hint";
    k.innerHTML = "Click a clip to select it (Shift-click for more). Drag it to move it. Drag an edge in to trim it, or out to show more of the shot. The on-camera picture and its voice move together.<br><br>" +
      "<kbd>Space</kbd> play · <kbd>S</kbd> cut at playhead · <kbd>Del</kbd> delete · <kbd>←</kbd><kbd>→</kbd> one frame · <kbd>Ctrl Z</kbd> undo<br><br>" +
      "Your edits save as you go. Press <b>Export</b> when you're done.";
    box.append(h, k); return;
  }
  const [tr, c] = findClip(ids[0]);
  if (!c) return;
  const m = S.project.media[c.media] || {};
  h.textContent = ids.length > 1 ? `${ids.length} clips selected` : `${tr.id} ${tr.name}`;
  const nm = document.createElement("div"); nm.className = "clipname"; nm.textContent = m.label || c.media;
  const src = document.createElement("div"); src.className = "src";
  if (m.source) { const at = (m.sourceIn || 0) + c.in; src.textContent = `From ${String(m.source).split(/[\\/]/).pop()}${at > 0.01 ? " @ " + at.toFixed(2) + " s" : ""}`; }
  const g = document.createElement("div"); g.className = "grid2";
  g.append(...field("Starts at (s)", secs(c.start), (v) => { c.start = Math.max(0, snapF(v)); }));
  g.append(...field("Length (s)", secs(c.dur), (v) => { c.dur = Math.max(1 / fps(), Math.min(snapF(v), (m.dur || 1e9) - c.in)); }));
  if (tr.kind === "video") g.append(...field("Fade in (s)", secs(c.fadeIn || 0), (v) => { c.fadeIn = Math.max(0, Math.min(v, c.dur)); }, "0.1"));
  else g.append(...field("Volume (x)", (c.gain ?? 1).toFixed(2), (v) => { c.gain = Math.max(0, Math.min(v, 4)); }, "0.05"));
  const ends = document.createElement("div"); ends.className = "hint"; ends.textContent = `${tc(c.start)} → ${tc(c.start + c.dur)}${c.link ? " · picture and voice linked" : ""}`;
  const more = document.createElement("div"); more.className = "hint";
  const before = c.in, after = Math.max(0, (m.dur || 0) - c.in - c.dur);
  more.textContent = before > 0.04 || after > 0.04
    ? `Can lengthen: ${before.toFixed(1)} s more at the start, ${after.toFixed(1)} s more at the end - drag an edge outward.`
    : "This clip is already at its full length; it can only be trimmed shorter.";
  ends.after(more);
  const go = document.createElement("button"); go.textContent = "Go to start"; go.onclick = () => seek(c.start);
  box.append(h, nm, src, g, ends, more, go);
}
function syncButtons() {
  const on = !!S.project;
  $("exportBtn").disabled = !on; $("splitBtn").disabled = !on;
  $("delBtn").disabled = !on || !S.sel.size;
  $("undoBtn").disabled = !on || !S.undo.length; $("redoBtn").disabled = !on || !S.redo.length;
}

/* ---------- export: hand the edit to Claude ---------- */
$("exportBtn").onclick = async () => {
  stop(); clearTimeout(S.saveTimer);
  $("exportBtn").disabled = true;
  const ok = await saveEdits("exported");
  $("exportBtn").disabled = false;
  const o = $("overlay"); o.textContent = "";
  const card = document.createElement("div"); card.className = "card";
  const h = document.createElement("h1"); h.textContent = ok ? "Sent to Claude" : "Not sent";
  const p = document.createElement("p");
  p.textContent = ok ? `Tell Claude "exported". It makes the full-quality MP4 of ${S.project.title} with your changes and files it as the next version.`
    : "Your edit couldn't be saved. Check you're signed in to claude.ai and press Export again.";
  const b = document.createElement("button"); b.textContent = "Back to editing"; b.onclick = () => { o.hidden = true; };
  card.append(h, p, b); o.append(card); o.hidden = false;
};

/* ---------- keyboard ---------- */
window.addEventListener("keydown", (e) => {
  if (!S.project || e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
  const k = e.key;
  if (k === " ") { e.preventDefault(); S.playing ? stop() : play(); }
  else if (k === "ArrowLeft") { e.preventDefault(); seek(S.t - (e.shiftKey ? 1 : 1 / fps())); }
  else if (k === "ArrowRight") { e.preventDefault(); seek(S.t + (e.shiftKey ? 1 : 1 / fps())); }
  else if (k === "Home") seek(0);
  else if (k === "End") seek(dur());
  else if ((k === "s" || k === "S") && !e.ctrlKey && !e.metaKey) splitAtPlayhead();
  else if (k === "Delete" || k === "Backspace") { e.preventDefault(); deleteSel(); }
  else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "y") { e.preventDefault(); redo(); }
  else if (k === "Escape") { S.sel.clear(); renderLanes(); renderInspector(); syncButtons(); }
});

window.addEventListener("resize", () => { if (S.project) { renderLanes(); renderRuler(); } });
renderAll(); draw(); requestAnimationFrame(loop);
boot();
