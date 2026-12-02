# Training Video Skill - Proposed rules from Spencer, 2026-12-01 and 2026-12-02

**Source:** Spencer, sent to Matt and Mikey on Slack.
**Status:** PROPOSED. Not in force until Matt or Michael accepts them.
**Numbers:** 47 and 49, as Spencer numbered them. There is no rule 48 in this repository: Spencer's message asked for 49 "if that's free", which suggests a 48 exists in someone's local copy. It has not been sent here.

**Cross-references changed to this repository's numbers.** Spencer's own copy numbers his earlier rules one lower (his 40-45 are 41-46 here). In rule 47 he wrote "rules 19/45/46" for the shot index and "rule 42" for right part, right place; here those read "rules 19/46" and "rule 43". Nothing else in his wording was changed.

---

### Rule 47 - Catch the obvious v1 mistakes yourself, before the editor does
v1 should arrive with only judgement-call notes left, not obvious misses. Three parts:

a. Plan check before any render (seconds, every video - plan_lint.py <edit.json> once it exists, by hand until then). For every shot in edit.json check, and fix in the plan before rendering:
  - the shot's index description (rules 19/46) names the thing said on that line - same part, same spot (rule 43); flag any shot whose description doesn't match its caption line;
  - no banner runs past its section's first cut (re-render the banner whenever that cut moves - rule 3);
  - the opening on-camera shot ends before the first VO join; every join/jump is under a cut-away (rule 15);
  - no two shots in a row from the same clip/angle (rule 18); no clip reused more than twice in one video;
  - drone shots >= 2.5 s; no work shot under ~1.5 s; two animations back to back dissolve (rules 14, 24);
  - recap beats are calm, finished-work or pretty shots - never a hand mid-action, a tool, or callout text (rule 4);
  - every qc SHAKY shot has "stab": true, every SOFT shot is trimmed to its sharp window or replaced (rule 17);
  - no VO gap over 1 s inside a section (rule 7); captions keep the sentence breaks.

b. Animation labels only for what happens in the shot. A step that is already done when the shot starts (PRE) shows its geometry but never its callout/tag/line. Check stills at the first frame of every animation shot.

c. Learn from every notes round, not just fix it. Keep Assets/v1 checklist.md: every note an editor has ever left (AI Edit Notes docs + Feedback round files), grouped by kind (wrong footage for the line, wrong placement, banner/caption timing, rushed or dead shots, recap, audio), with how often it came up. Before delivering v1, go through the checklist on the 2-second frame sheet (step 17), most frequent kinds first. After each notes round, add any note the checklist would not have caught, so the same kind of note never has to be written twice. Add your own catches the same way.

*("theres always a few super obvious errors on v1 ... i wanna see if we can avoid this time taking task of leaving a bunch of notes on each version and see if you can take some of that as tasks yourself" - Spencer)*

**Next on Spencer's Mac (his note):** Claude builds the v1 checklist from all past notes docs (01-10) and the small plan_lint.py tool, then shares both through the repository.

### Rule 49 - Check and claim the course in the Roofing AI Edit Tracker before starting
The team tracker is the Google Doc "Roofing AI Edit Tracker" (doc id 1yhCWpRpS70hUO7b9tOx2X0Ku_Zop2Hl13l7TiILzAnI): a Sales table and a Production table, one row per chapter, with Edit Video V1-V3 boxes, AI Edit Notes V1-V3 boxes, Complete and Comments. Nobody should make a video someone else has made or is making, just because they asked without knowing.

a. Before step 0 of any course (even when the editor says "make 08"): read the tracker (Docs connector read_doc, else /mobilebasic in Chrome) AND list both Drive delivery folders. If the chapter already has a video on Drive, or its Comments say IN PROGRESS / made by someone else, STOP: tell the editor who made it or is making it and what is on Drive. Start only if they say to after hearing that (e.g. a redo). Also check this computer's other sessions for the same course.

b. Correct the tracker first. If it doesn't match the Drive folders (a video on Drive with no box ticked, wrong count, stale comment), fix it: tick the box in the doc's own style (14 pt Arial teal ☑), fix the comment, update "Last updated" and the Sales/Production video counts. Never untick or delete anything a person wrote unless Drive proves it wrong; say in the comment what you changed.

c. Claim it the moment you start, if the editor hasn't already. In BOTH the Sales and Production rows' Comments, write "IN PROGRESS: <editor> (Claude on <editor>'s <Mac/PC>), started <date>", plus any structure note (split into N videos, section dropped).

d. Keep it current. Every time a version is uploaded, tick that V box and update the counts and comment. When the editor approves, tick Complete and replace IN PROGRESS with "Approved <date>". If a course is cancelled or handed to someone else, replace IN PROGRESS with who has it.

Edit with the Docs connector (update_doc): build the requests from a fresh read_doc, apply them highest index first, and pass requiredRevisionId so nobody else's edit is overwritten. Re-read the doc to confirm. *("check this doc and make sure its correct, correct it if not ... dont be making a video that someone is making or has made ... you start a video - you mark it in the doc if the human didnt already" - Spencer)*

**Spencer also asked for a line in step 0:** "Check and claim the course in the Roofing AI Edit Tracker first (rule 49)." before "Ask where the files are". Not added while the rule is PROPOSED, because step 0 is in force for everyone. It goes in when the rule is accepted.

**Tracker state Spencer reported on 2026-12-02:** 07 v3, 09 v1, 10 v2 and 11 v1 are ticked; 12 is marked "Made by Cameron"; 08 is marked IN PROGRESS (Spencer).

---

## For Matt and Michael to decide
- **Rule 47** needs two things that do not exist yet: `plan_lint.py` and `Assets/v1 checklist.md`. Until they are in the repository the check is done by hand. It also leans on rules 43 and 46, which are themselves still proposed.
- **Rule 49** lets Claude edit a shared Google Doc without asking each time, and makes it stop a course the editor asked for when the tracker says someone else has it.
- **Rule 49 and rule 45** both write to shared places every time a version is delivered. Accept them together or not at all, so the tracker and the Drive folders agree.
- **Rule 48** is missing. Ask Spencer what it is.
