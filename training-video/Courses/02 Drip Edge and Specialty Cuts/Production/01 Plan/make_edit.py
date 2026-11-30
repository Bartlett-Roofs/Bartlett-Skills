"""02 Drip Edge and Specialty Cuts - PRODUCTION cut (What / Why / Install). Round 1 redo (rules 24-31).
Run from the kit:  .venv\\Scripts\\python.exe "02 Projects\\02 Drip Edge and Specialty Cuts\\Production\\01 Plan\\make_edit.py"
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / "04 Tools"))
from plan_lib import build, PRE, OFF  # noqa: E402

COURSE, VIDEO = "02 Drip Edge and Specialty Cuts", "Production"
DIRS = ["C:/Users/Matt T/Desktop/Download from drive/Drip Edge extracted",
        f"02 Projects/{COURSE}/00 Shared/extra B-roll",
        "G:/Shared drives/Training & Development/01 Training Content/Roofing/00 Video Hub/11.6 Training",
        "G:/Shared drives/Training & Development/02 Video Editing/00 Good B-Roll"]
ETR_CUT, SPC = "B-Roll DripEdgeEaveToRakeCut.MP4", "B-Roll.DripEdge.SpecialtyCuts.MP4"
OUT_C, CONN = "B-Roll DripEdgeOutsideCorner.MP4", "B-Roll DripEdgeConnectionExplained.MP4"
RIVET, SEAL = "B-Roll Drip Edge- When to Rivet.MP4", "B-Roll Drip Edge- Where to Rivet (sealant).MP4"
PKR, SF = "B-Roll Drip Edge Specialty Cuts- Peaks_When to Rivet.MP4.mp4", "B-Roll Drip Edge- Where to Rivet (Sealant Finished).MP4"
CUTV = "B-Roll.Valleys.CutValleyMetal.MP4"

VO = {"01": ("EavevsRake", 32.6), "03": ("2ftRule", 27.333),
      "04": ("InteriorandExteriorCorners", 34.367), "05": ("EavetoRakeTransition", 30.767), "06": ("Peaks", 27.967),
      "07": ("WhentoRivet", 27.433)}
BANNERS = {"01": ("Drip Edge  |  Step 1", "Eave vs Rake"), "03": ("Specialty Cuts  |  Step 1", "The 2 ft Rule"), "04": ("Specialty Cuts  |  Step 2", "Interior & Exterior Corners"),
           "05": ("Specialty Cuts  |  Step 3", "Eave to Rake Transition"), "06": ("Specialty Cuts  |  Step 4", "Peaks"),
           "07": ("Specialty Cuts  |  Step 5", "When to Rivet")}

PLAN = {
 # What/Why = same shots as the Sales cut; Install = the real steps, line by line
 "01": [(6.0, "ANIM", ("dripedge", {"eave": 6.1, "second": 6.7, "rake": 7.4, "water": 9.4, "wind": 13.4, "under": OFF, "over": OFF, "lap": OFF, "nails": OFF}, "de_a")),
        (17.4, "Bad (2).SameReason.MP4", 12.5),                       # "At the eave, start low" - roofer sets/nails eave drip edge (drone)
        (20.0, "OC Drip Edge Install.mp4", 37.2),                     # v2: "lap pieces 2 inches" - tape measures the 2 in lap
        (22.0, "B-Roll.DripEdge.Installation(Nailing).MP4", 0.5),     # "nails every twelve"
        (23.9, "B-Roll UnrollingIWSOnEave.MP4.mp4", 2.5),             # "Roll underlayment over it"
        (26.0, "ANIM", ("dripedge", {"eave": PRE, "second": PRE, "rake": PRE, "water": OFF, "wind": OFF, "under": PRE, "over": 26.2, "lap": OFF, "nails": OFF}, "de_b")),
        (28.0, "B-Roll.LiningRakeDripEdgeUp.MP4", 0.0),               # v2: "install rake drip edge from the bottom up" - real house, bottom of the rake
        (29.9, CONN, 15.0)],                                          # v2: "upper pieces lapping over the lower" - piece slid over the next
 # v3: section 02 Valley Metal removed - deleted from the Production script (Prod notes 0:44-1:18)
 "03": [(6.0, "ANIM", ("tworule", {"run": 6.1, "short": 6.6, "loose": 9.5, "measure": 19.95, "split": 22.0, "_len": 21.4})),
        (15.6, "B-Roll.DripEdge.2FtRule.MP4.mp4", 0.0),               # "measure what's left"
        (19.9, "REUSE", ("tworule", 14.26)),                          # "trim the second-to-last so both ends are 2 ft+"
        (27.3, "B-Roll Gutters- Completed Left to Right.MP4", 0.0)],
 "04": [(6.9, "ANIM", ("corners", {"butt": 8.6, "straight": 13.9, "notch": 18.3, "fold": 19.9, "nails": OFF})),
        (22.3, CONN, 32.5),                                           # interior: cut straight down the flange
        (24.6, "DripEdge.InteriorCorner(ONROOFV.O.).MP4", 2.3),        # bend inward
        (27.4, "B-Roll.DripEdge.ExtendingByConnecting.MP4", 5.5),     # lap at least 2 inches
        (29.9, CONN, 49.5),                                           # upslope piece on top
        (31.4, "B-Roll.DripEdge.AtThePeakSealant.MP4", {"in": 12.5, "stab": True}),   # seal
        (32.9, OUT_C, 3.2),                                           # nail near the bend
        (35.0, "B-Roll Gutters- Completed Left to Right.MP4", 4.0)],
 "05": [(5.6, "B-Roll DripEdgeEaveToRake.MP4", 0.0), (8.5, ETR_CUT, {"in": 49.5, "stab": True}),
        (12.0, "ANIM", ("dripedge", {"eave": PRE, "second": PRE, "rake": PRE, "water": 12.1, "wind": OFF, "under": PRE, "over": PRE, "lap": OFF, "nails": OFF}, "etr")),
        (15.0, ETR_CUT, {"in": 24.0, "stab": True}),                  # eave runs past, rake laid over it
        (19.7, "B-Roll DripEdgeEaveToRakeExplained.MP4", 20.0),       # v2: "Mark where the rake crosses the eave" - Sharpie close-up
        (22.3, ETR_CUT, 1.0),                                         # v2: "snip the face there" - snips cutting the tab
        (24.6, SPC, 72.0),                                            # fold the flap down
        (27.0, ETR_CUT, 96.0),
        (29.0, SPC, 85.0),                                            # nail every 12
        (31.0, "SpecialtyCuts.DripEavetoRakeCorner(ONROOFV.O.).MP4", 29.0)],
 "06": [(4.7, SEAL, 0.0),
        (6.4, "ANIM", ("peak", {"gap": 6.5, "cut": 17.0, "lap": 20.2, "_len": 15.2})),
        (12.6, "B-Roll.CuttingRakeDripEdgeAtPeak.MP4", {"in": 3.0, "stab": True}),   # run past the peak, trim flush
        (16.6, "REUSE", ("peak", 10.56)),                              # second piece cut to the angle, lapped
        (21.5, PKR, 0.0),                                              # folds over the first
        (25.5, "B-Roll.DripEdge.AtThePeakSealant.MP4", {"in": 12.5, "stab": True}),  # seal and nail
        (27.9, SEAL, 25.0)],
 "07": [(6.1, SF, 0.0), (9.7, "B-Roll.DripEdge.RakeToEaveAtValley.MP4", 15.5),
        (13.4, PKR, 24.0),                                             # rivet where pieces overlap, e.g. peaks
        (16.4, "B-Roll.DripEdge.RakeToEaveAtValley.MP4", 0.0),         # and folds
        (19.2, PKR, 12.0),                                             # drill 1/8 in
        (21.5, SEAL, 5.5),                                             # sealant between the laps
        (23.3, "ANIM", ("peak", {"gap": PRE, "cut": PRE, "lap": PRE, "drill": PRE, "rivet": 23.4}, "rivet")),
        (25.9, RIVET, 26.5),                                           # set the rivet
        (28.0, "bad. Drip Edge- Where to Rivet.MP4", 16.0)],
}
RECAP = [  # (section, takeaway from the Install line, beat source, in, dur) - rule 34: 6 s per item
 ("01", "Eave first, lap 2 in, nail 12 in - underlayment, then rake bottom up", "Bad (2).SameReason.MP4", 14.0, 6.0),
 ("03", "Measure first - trim the second-to-last so both ends are 2 ft+", "ANIM:tworule", 15.0, 6.0),
 ("04", "Exterior: V-notch and bend. Interior: cut straight, bend in. Seal, nail", "ANIM:corners", 9.0, 6.0),
 ("05", "Eave runs 1 in past - mark, snip, fold the flap, 2 in overlap", SPC, 74.0, 6.0),
 ("06", "First piece trimmed flush, second cut to the angle and lapped 2 in", "ANIM:peak", 9.0, 6.0),
 ("07", "Drill 1/8 in, sealant between laps, rivet every 2-3 in", RIVET, 27.0, 6.0),
]

build(course=COURSE, video=VIDEO, version="v3", vo=VO, tail={}, banners=BANNERS, plan=PLAN, recap=RECAP, footage_dirs=DIRS,
      open_clip={"src": "ShinglingDayPrettyDroneShot.MP4.mp4", "in": 0.5, "dur": 5.0, "fade_in": 0.6},
      close_clip={"src": "ShinglingDayPrettyDroneShot.MP4.mp4", "in": 9.0, "dur": 5.5, "fade_out": 0.8},
      music={"src": "06 Assets/Music/OnlyLightDays/MA_DaniilDavydov_OnlyLightDays_Loop.wav", "volume": 0.23},
      cards=[{"output": "00_DripEdge_TitleCard.mov", "title": "Drip Edge"},
             {"output": "02b_SpecialtyCuts_TitleCard.mov", "title": "Specialty Cuts"}],
      card_after="01", title="Drip Edge &amp; Specialty Cuts")
