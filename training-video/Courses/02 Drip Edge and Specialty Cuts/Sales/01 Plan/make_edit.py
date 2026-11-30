"""02 Drip Edge and Specialty Cuts - SALES cut (What / Why / How). Round 4 (Sales V2 notes, 2026-11-18).
Run from the kit:  .venv\\Scripts\\python.exe "02 Projects\\02 Drip Edge and Specialty Cuts\\Sales\\01 Plan\\make_edit.py"

Round 4: the VO was re-cut without the 1.5-4 s pauses between the What / Why / How lines (rule 41 - Matt's "weird
audio delay" at 0:52, 1:01, 2:52 and the big breath at 2:26), so every time below is on the NEW tracks
(04 Cut VO\\*.json; the v2 tracks are in 04 Cut VO\\_before round4). Previous plan: make_edit_v2.py.bak.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "04 Tools"))
from plan_lib import build, PRE, OFF  # noqa: E402

COURSE, VIDEO = "02 Drip Edge and Specialty Cuts", "Sales"
DIRS = ["C:/Users/Matt T/Desktop/Download from drive/Drip Edge extracted",
        f"02 Projects/{COURSE}/00 Shared/extra B-roll",
        "G:/Shared drives/Training & Development/01 Training Content/Roofing/00 Video Hub/11.6 Training",
        "G:/Shared drives/Training & Development/02 Video Editing/00 Good B-Roll"]
ETR_CUT, SPC = "B-Roll DripEdgeEaveToRakeCut.MP4", "B-Roll.DripEdge.SpecialtyCuts.MP4"
OUT_C, CONN = "B-Roll DripEdgeOutsideCorner.MP4", "B-Roll DripEdgeConnectionExplained.MP4"
RIVET, SEAL = "B-Roll Drip Edge- When to Rivet.MP4", "B-Roll Drip Edge- Where to Rivet (sealant).MP4"
PKR, SF = "B-Roll Drip Edge Specialty Cuts- Peaks_When to Rivet.MP4.mp4", "B-Roll Drip Edge- Where to Rivet (Sealant Finished).MP4"
INSTALL = "DripEdge.InteriorExteriorCorners(ONROOFV.O.)MP4.MP4"   # 24-28.5: worker nails brown drip edge (22-23.5 looks at lens)

VO = {"01": ("EavevsRake", 26.2), "02": ("ValleyMetal", 21.567), "03": ("2ftRule", 18.833),
      "04": ("InteriorandExteriorCorners", 23.933), "05": ("EavetoRakeTransition", 21.467), "06": ("Peaks", 17.667),
      "07": ("WhentoRivet", 22.167)}
TAIL = {"01": 2.8}   # note 0:39: the tape-on-the-lap shot rides longer at the end of the section
BANNERS = {"01": ("Drip Edge  |  Step 1", "Eave vs Rake"), "02": ("Drip Edge  |  Step 2", "Valley Metal"),
           "03": ("Specialty Cuts  |  Step 1", "The 2 ft Rule"), "04": ("Specialty Cuts  |  Step 2", "Interior & Exterior Corners"),
           "05": ("Specialty Cuts  |  Step 3", "Eave to Rake Transition"), "06": ("Specialty Cuts  |  Step 4", "Peaks"),
           "07": ("Specialty Cuts  |  Step 5", "When to Rivet")}

PLAN = {
 # What on camera > animation (eave + 2nd eave piece to the far end + rake, water, wind) > real drip edge being nailed >
 # IWS rolled over the eave drip edge > animation: rake set back on top + nails (held longer) > tape on the 2 in lap
 "01": [(6.0, "ANIM", ("dripedge", {"eave": 6.1, "second": 6.7, "rake": 7.4, "water": 9.4, "wind": 13.4,
                                     "under": OFF, "over": OFF, "lap": OFF, "nails": OFF}, "de_a")),   # note 0:18: full eave
        (16.9, INSTALL, 24.2),                                    # note 0:32: real drip edge install (was starter strip)
        (19.0, "B-Roll UnrollingIWSOnEave.MP4.mp4", 2.5),         # "eave drip edge goes under the underlayment"
        (20.7, "ANIM", ("dripedge", {"eave": PRE, "second": PRE, "rake": PRE, "water": OFF, "wind": OFF, "under": PRE,
                                     "over": 20.9, "lap": OFF, "nails": 24.5}, "de_b")),          # note 0:36: held 4.9 s (was 3.1)
        (25.6, "OC Drip Edge Install.mp4", 37.2)],               # note 0:39: tape on the lap rides to the end (SpecialtyCuts shot deleted)
 "02": [(5.2, "ANIM", ("valleymetal", {"iws": PRE, "metal": 5.3, "width": 5.6, "water": 8.7, "thin": 11.0, "_len": 9.4}, "valley_a")),
        (9.4, "B-Roll.Valleys.MetalValleyBendsatEave.MP4", 0.0),  # "valleys carry the most water"
        (11.2, "REUSE", ("valley_a", 6.36)),                      # "narrow or thin metal leaks or corrodes"
        (14.4, "B-Roll.Valleys.MetalStripInIWS.MP4", 0.0),        # "center it over the ice and water shield"
        (17.6, "ANIM", ("valleymetal", {"iws": PRE, "metal": PRE, "width": OFF, "center": 17.7, "gauge": 18.2}, "valley_b")),
        (21.4, "B-Roll Valley- Metal Valley (Cut Shingle on chalk line).MP4", 0.0)],
 "03": [(5.7, "ANIM", ("tworule", {"run": 5.8, "short": 6.4, "loose": 9.4, "measure": 12.8, "split": 15.9, "_len": 13.2})),
        (13.2, "B-Roll.DripEdge.2FtRule.MP4.mp4", 0.0),           # "near the end of a run, plan the last two pieces"
        (15.6, "REUSE", ("tworule", 10.26)),                      # split the remaining space
        (18.6, "B-Roll Gutters- Completed Left to Right.MP4", 0.0)],
 "04": [(6.6, "ANIM", ("corners", {"butt": 7.3, "straight": 12.6, "notch": 15.4, "fold": 16.8, "nails": OFF})),   # note 2:00: continuous fold
        (19.6, "B-Roll DripEdgeOutsideCorner.MP4.mp4", 1.5),
        (21.0, "B-Roll.DripEdge.ExtendingByConnecting.MP4", 5.5),  # "lap joints at least 2 inches"
        (23.6, "B-Roll Gutters- Completed Left to Right.MP4", 4.0)],
 "05": [(5.4, "B-Roll DripEdgeEaveToRake.MP4", 0.0),              # "rake water must land on top of the eave metal"
        (9.2, "ANIM", ("dripedge", {"eave": PRE, "second": PRE, "rake": PRE, "water": 9.3, "wind": OFF, "under": PRE, "over": PRE,
                                     "lap": OFF, "nails": OFF}, "etr")),   # "if reversed, water can run behind it"
        (13.8, ETR_CUT, {"in": 24.0, "stab": True}),             # "the rake pieces lap over the eave pieces"
        (17.0, SPC, 72.0),
        (20.6, "SpecialtyCuts.DripEavetoRakeCorner(ONROOFV.O.).MP4", 28.9)],   # tab folded over (note 2:25 starter shot deleted)
 "06": [(4.4, "ANIM", ("peak", {"gap": 5.2, "cut": 14.9, "lap": 15.5, "_len": 13.3})),   # note 2:47: mitred rake boards
        (11.9, "B-Roll.CuttingRakeDripEdgeAtPeak.MP4", {"in": 3.0, "stab": True}),          # "cut both rake pieces to the pitch"
        (14.8, "REUSE", ("peak", 10.76)),                          # one lapping over the other
        (17.6, SF, 5.9)],
 "07": [(6.1, SF, 0.0), (9.7, "B-Roll.DripEdge.RakeToEaveAtValley.MP4", 15.5),
        (13.6, PKR, 12.0),
        (16.2, "ANIM", ("peak", {"gap": PRE, "cut": PRE, "lap": PRE, "drill": 16.25, "rivet": 17.0}, "rivet")),
        (18.5, "bad. Drip Edge- Where to Rivet.MP4", 3.0),
        (19.9, SEAL, 5.5)],
}
# note 3:17: say it explicitly - rivets are only for laps with nothing behind them, not every metal connection
NOTES = {"07": [(7.0, 9.0, "Rivet only when needed", "Not every metal connection")]}
RECAP = [  # (section, takeaway <= 8 words, calm beat source, in, dur) - rules 34 + 40: one item at a time, ~6 s
 ("01", "Eave under, rake over - lap 2 in", "OC Drip Edge Install.mp4", 37.2, 5.5),
 ("02", "24 in wide, 26 gauge, centered over IWS", "B-Roll.Valleys.MetalStripInIWS.MP4", 0.0, 5.5),
 ("03", "No piece shorter than 2 ft", "B-Roll.DripEdge.2FtRule.MP4.mp4", 0.0, 5.5, {"stab": True}),
 ("04", "One continuous piece folded around the corner", "B-Roll DripEdgeOutsideCorner.MP4.mp4", 0.2, 5.5),
 ("05", "Rake laps over the eave metal 2 in", "B-Roll DripEdgeEaveToRake.MP4", 0.0, 5.5, {"stab": True}),
 ("06", "Cut to the pitch, one laps the other", SF, 0.0, 5.5, {"stab": True}),
 ("07", "Rivet only where there's no wood behind", RIVET, 25.0, 5.5, {"stab": True}),
]

build(course=COURSE, video=VIDEO, version="v3", vo=VO, tail=TAIL, banners=BANNERS, plan=PLAN, recap=RECAP, footage_dirs=DIRS,
      notes=NOTES,
      open_clip={"src": "ShinglingDayPrettyDroneShot.MP4.mp4", "in": 0.5, "dur": 5.0, "fade_in": 0.6},
      close_clip={"src": "ShinglingDayPrettyDroneShot.MP4.mp4", "in": 9.0, "dur": 5.5, "fade_out": 0.8},
      music={"src": "06 Assets/Music/OnlyLightDays/MA_DaniilDavydov_OnlyLightDays_Loop.wav", "volume": 0.23},
      cards=[{"output": "00_DripEdge_TitleCard.mov", "title": "Drip Edge"},
             {"output": "02b_SpecialtyCuts_TitleCard.mov", "title": "Specialty Cuts"}],
      card_after="02", title="Drip Edge &amp; Specialty Cuts")
