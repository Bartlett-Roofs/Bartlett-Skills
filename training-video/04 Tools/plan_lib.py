"""Shared builder for a video's make_edit.py (Sales or Production cut of a course).

A video's make_edit.py defines its shot plan and calls build(...). Writes:
  <video>/01 Plan/edit.json
  <video>/05 Graphics/render jobs/{diagrams,banners,cards,recap}.json
and prints the per-section footage-vs-animation balance (rule 19) and the recap beats (rule 4).

PLAN = {"01": [(vo_time, source, arg), ...], ...}  - a shot runs until the next one starts; the last one runs to
  VO end + tail. source:
    "CAM"                           stay on the on-camera VO
    "ANIM"  arg=(scene, {event: vo_time|PRE|None}, tag?)   render a training-diagram scene; event frame =
                                      (vo_time - start) * 30 + 11 (the assembler skips the first 0.36 s)
    "REUSE" arg=(tag, in_s)          re-use an animation of this section from in_s
    "GFX"   arg=(file, in_s[, {"xfade": s}])   an already-rendered graphic (e.g. from the course's _single v1/05 Graphics)
    any other string = footage path (relative names are looked up in `footage_dirs` in order); arg = in_s or
      {"in": s, "stab": True, "pan": "lr", "xfade": s}
    "xfade": s = dissolve into this shot from the one before over s seconds - use it between two animations (rule 24)
RECAP = [(section_id, takeaway, beat_src, beat_in, beat_dur)] - beat_src may be "ANIM:<tag>" (this video's
  animation of that section, at beat_in) or a footage name like in PLAN.
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRE, OFF = "PRE", None


def ev_frame(v, at):
    if v == PRE:
        return -100
    if v is None:
        return 1e9
    return max(0, round((v - at) * 30 + 11))


def build(*, course, video, version, vo, tail, banners, plan, recap, footage_dirs, open_clip, close_clip,
          music, cards, card_after=None, title, extra_jobs=None, recap_focus=True, recap_xfade=0.5, notes=None):
    # notes = {sid: [(vo_time, dur_s, kicker, title), ...]}: an extra on-screen text note in the section (banner look),
    # e.g. "Rivet only when needed / Not every metal connection" (Drip Edge Sales V2, 3:17)
    notes = notes or {}
    P = f"02 Projects/{course}/{video}"
    G = P + "/05 Graphics/"

    def find(name):
        if ":" in name[:3] or name.startswith("02 Projects/"):
            return name
        for d in footage_dirs:
            cand = d.rstrip("/") + "/" + name
            full = cand if ":" in cand[:3] else str(ROOT / cand)
            if os.path.exists(full):
                return cand
        raise FileNotFoundError(f"footage not found in footage_dirs: {name}")

    parts = [dict(open_clip, name="00_open", type="clip", src=find(open_clip["src"])),
             {"name": "00_card", "type": "clip", "src": G + cards[0]["output"], "in": 0, "dur": 5.0}]
    jobs, anim_files, balance, banner_frames = [], {}, {}, {}
    for sid, shots in plan.items():
        name, vdur = vo[sid]
        end = vdur + tail.get(sid, 1.8)
        ov, a_t, f_t = [], 0.0, 0.0
        for i, (at, src, arg) in enumerate(shots):
            nxt = shots[i + 1][0] if i + 1 < len(shots) else end
            dur = round(nxt - at, 3)
            if src == "CAM":
                continue
            if src == "ANIM":
                scene, ev = arg[0], dict(arg[1])
                tag = arg[2] if len(arg) > 2 else scene
                out = f"{sid}_{tag}_Diagram.mov"
                run_len = max(dur, ev.pop("_len", 0))   # "_len": render longer when a later REUSE picks it up again
                # other "_key" entries are plain scene settings (not VO times): passed into data as "key"
                extra = {k[1:]: ev.pop(k) for k in [k for k in ev if k.startswith("_")]}
                t = {k: ev_frame(v, at) for k, v in ev.items()}
                frames = int(round((run_len + 0.36) * 30)) + 6
                jobs.append({"template": "training-diagram", "output": out,
                             "data": dict({"scene": scene, "durationFrames": frames, "t": t}, **extra)})
                anim_files[(sid, tag)] = out
                ov.append({"src": G + out, "in": 0, "at": at, "dur": dur}); a_t += dur
            elif src == "REUSE":
                ov.append({"src": G + anim_files[(sid, arg[0])], "in": arg[1], "at": at, "dur": dur}); a_t += dur
            elif src == "GFX":   # arg = (file, in_s[, {"xfade": s}])
                ov.append(dict({"src": arg[0], "in": arg[1], "at": at, "dur": dur}, **(arg[2] if len(arg) > 2 else {}))); a_t += dur
            else:
                o = arg if isinstance(arg, dict) else {"in": arg}
                ov.append(dict({"src": find(src), "at": at, "dur": dur}, **o)); f_t += dur
        balance[sid] = (a_t, f_t, end)
        # rule 3 (Decking Sales V2, 0:16): the banner clears at the first cut after it has been up ~1.5 s -
        # it never rides over the next shot. 12 s max, 2 s min.
        cuts = sorted({round(o['at'], 3) for o in ov} | {round(o['at'] + o['dur'], 3) for o in ov})
        first = next((c for c in cuts if c >= 1.8), None)
        banner_frames[sid] = max(60, min(360, round((first - 0.3) * 30))) if first else 360
        parts.append({"name": sid, "type": "section", "vo": f"{P}/04 Cut VO/{sid}_{name}.mp4", "tail": tail.get(sid, 1.8),
                      "overlays": ov, "labels": [{"src": G + f"{sid}_{name}_Banner.mov", "at": 0.3},
                                                 {"src": G + f"{sid}_Captions.mov", "at": 0.0}]
                      + [{"src": G + f"{sid}_Note{i + 1}_Banner.mov", "at": n[0]} for i, n in enumerate(notes.get(sid, []))]})
        # card_after: a section id (the 2nd card goes after it) or {section_id: card_index} for 3+ main topics
        ca = card_after if isinstance(card_after, dict) else ({card_after: 1} if card_after else {})
        if sid in ca:
            parts.append({"name": f"{sid}b_card", "type": "clip", "src": G + cards[ca[sid]]["output"], "in": 0, "dur": 5.0})
    parts.append(dict(close_clip, name="98_close", type="clip", src=find(close_clip["src"])))
    beats, items = [], []
    for sid, takeaway, bsrc, bin_, bdur, *bx in recap:   # optional 6th item: extra beat keys, e.g. {"stab": True}
        if bsrc.startswith("ANIM:"):
            beats.append({"src": G + anim_files[(sid, bsrc[5:])], "in": bin_, "dur": bdur})
        elif bsrc.startswith("GFX:"):
            beats.append({"src": bsrc[4:], "in": bin_, "dur": bdur})
        else:
            beats.append({"src": find(bsrc), "in": bin_, "dur": bdur})
        if bx:
            beats[-1].update(bx[0])
        if recap_xfade and len(beats) > 1:   # rule 4: calm - each beat dissolves into the next
            beats[-1]["xfade"] = recap_xfade
        items.append({"name": banners[sid][1], "takeaway": takeaway})
    END = 5.0
    parts.append({"name": "99_recap", "type": "recap", "beats": beats, "end": END, "overlay": G + "99_Recap.mov"})
    edit = {"output": f"{P}/08 Versions/{version}.mp4", "music": music, "ignore_jumps": {}, "parts": parts}
    rj = ROOT / P / "05 Graphics/render jobs"
    rj.mkdir(parents=True, exist_ok=True)
    (ROOT / P / "01 Plan/edit.json").write_text(json.dumps(edit, indent=1), encoding="utf-8")
    (rj / "diagrams.json").write_text(json.dumps(jobs + (extra_jobs or []), indent=1), encoding="utf-8")
    (rj / "banners.json").write_text(json.dumps([{"output": f"{sid}_{vo[sid][0]}_Banner.mov", "template": "training-banner",
                                                  "data": {"kicker": k, "title": ttl, "durationFrames": banner_frames.get(sid, 360)}}
                                                 for sid, (k, ttl) in banners.items()]
                                                + [{"output": f"{sid}_Note{i + 1}_Banner.mov", "template": "training-banner",
                                                    "data": {"kicker": n[2], "title": n[3], "durationFrames": round(n[1] * 30)}}
                                                   for sid, ns in notes.items() for i, n in enumerate(ns)], indent=1), encoding="utf-8")
    (rj / "cards.json").write_text(json.dumps([{"template": "training-card", "output": c["output"], "data": {"title": c["title"]}}
                                               for c in cards], indent=1), encoding="utf-8")
    (rj / "recap.json").write_text(json.dumps([{"template": "training-recap", "output": "99_Recap.mov", "data": {
        "title": title, "video": video, "items": items, "focus": recap_focus, "beatFrames": [round(b["dur"] * 30) for b in beats],
        "endFrames": round(END * 30)}}], indent=1), encoding="utf-8")
    print(f"{course} / {video}: {len(parts)} parts, {len(jobs)} diagrams, recap {len(beats)} beats "
          f"({sum(b['dur'] for b in beats) + END:.1f}s)")
    print("  balance (rule 19)  sec  anim  footage  cam   len")
    for sid, (a, f, e) in balance.items():
        flag = "  <- no footage" if f < 0.5 else ("  <- no graphic" if a < 0.5 else "")
        print(f"                     {sid}  {a:5.1f}  {f:6.1f}  {e - a - f:5.1f}  {e:5.1f}{flag}")


def vo_remap(old_json, new_json):
    """Rule 7: after a VO track is re-cut (dead air removed), map times on the OLD track to the new one.
    old_json / new_json = the <id>_<name>.json written by vo_cut.py (keep a copy of the old one before re-cutting).
    A time inside a removed stretch lands on the join; times past the end keep their distance from the end."""
    o = json.loads(Path(old_json).read_text(encoding="utf-8"))
    n = json.loads(Path(new_json).read_text(encoding="utf-8"))
    os_, ns = o["segments"], n["segments"]

    def f(t):
        if not isinstance(t, (int, float)) or t < 0:
            return t
        if t >= o["duration"]:
            return round(n["duration"] + t - o["duration"], 3)
        s = next((s for s in os_ if s["at"] <= t < s["at"] + s["out"] - s["in"] + s.get("pause", 0)), os_[-1])
        src, key = s["in"] + min(t - s["at"], s["out"] - s["in"]), s["src"]
        cands = [c for c in ns if c["src"] == key]
        for c in cands:
            if c["in"] - 1e-6 <= src <= c["out"] + 1e-6:
                return round(c["at"] + src - c["in"], 3)
        nxt = [c for c in cands if c["in"] > src]
        if nxt:
            return round(min(nxt, key=lambda c: c["in"])["at"], 3)
        c = max(cands, key=lambda c: c["out"])
        return round(c["at"] + c["out"] - c["in"], 3)
    return f


def remap_plan(plan, maps):
    """Apply vo_remap functions {section: f} to a PLAN: shot times, ANIM event times and REUSE in-points."""
    out = {}
    for sid, shots in plan.items():
        f = maps.get(sid)
        if not f:
            out[sid] = shots
            continue
        starts, new = {}, []
        for at, src, arg in shots:
            if src == "ANIM":
                tag = arg[2] if len(arg) > 2 else arg[0]
                starts[tag] = at
                ev = {k: (f(v) if not k.startswith("_") and isinstance(v, (int, float)) else v) for k, v in arg[1].items()}
                if "_len" in arg[1]:
                    ev["_len"] = round(f(at + arg[1]["_len"]) - f(at), 3)
                arg = (arg[0], ev) + tuple(arg[2:])
            elif src == "REUSE":
                a0 = starts[arg[0]]
                arg = (arg[0], round(f(a0 + arg[1] - 0.36) - f(a0) + 0.36, 3)) + tuple(arg[2:])
            new.append((f(at), src, arg))
        out[sid] = new
    return out
