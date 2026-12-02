---
name: bartlett-training-video
description: Edit Bartlett Roofing training videos end to end - every course is TWO videos, a Sales cut (What/Why/How, from the Sales script) and a Production cut (What/Why/Install, from the Production script). Used by several editors - first ask where this course's scripts, VO and footage are, grab those files, then pre-check both scripts against the VO takes, cut clean VO for each, plan shots sentence by sentence, build 3D roof animations, title cards, section banners, spoken-word captions, ducked music and the outro, run the quality checks, then deliver v1 of both and revise (every instruction the editor gives becomes a permanent rule in this skill) until they confirm; finals go to "01 Finished Videos" and to the course's Sales and Production folders on Drive. Use whenever someone names a training course/section to edit ("make the training video for Drip Edge", "edit 04 Valleys"), sends notes on a training-video version, or says a version is approved.
argument-hint: "[course, e.g. 03 Underlayment] [Sales | Production | both] [notes or 'approved']"
---

# Bartlett training video

Several people use this skill. **"The editor"** = whoever asked for this video; they give the file locations, the
notes and the approval. Their instructions become rules for everyone (step 19).

**Where this runs: on the editor's own Windows PC, never in the cloud** (rule 39). The kit is used from the Claude
desktop app's Code tab (Local) or Claude Code, with the kit folder open. If the platform is win32 / Windows and drives
like `C:\` are there, you are running locally on their PC: never tell the editor you are "in the cloud", "in a
sandbox" or "can't reach their files". Paths that look like Linux (`/c/Users/...` in the Bash tool) are just Git Bash
on Windows. Only if the platform is really Linux with no Windows drives (e.g. a claude.ai Chat with this skill
uploaded) say so plainly: "This skill has to run in the Claude desktop app's Code tab on your PC, with the kit folder
open - Chat can't reach your files", and stop.

Everything lives in the *kit*: the folder that holds `03 Skill\SKILL.md`, `04 Tools` and `Start Here.bat`. Find it in
this order: (1) the folder this session is open in, or a parent of it; (2) one level up from this SKILL.md (it sits in
`<kit>\03 Skill`, linked into `~\.claude\skills`); (3) `%USERPROFILE%\Documents\**\Training videos Claude` (on Matt's
PC: `C:\Users\Matt T\Documents\Matt Projects\2026\Training videos Claude`). If none has it, the skill was loaded
without the kit (e.g. uploaded on its own): ask the editor where they extracted the kit zip and to open the Code tab
in that folder - don't conclude you're in the cloud. Run every command from the kit folder. `READ ME FIRST.md` there
describes the layout and `SETUP.md` the install. Paths below are relative to the kit. If the shared drive isn't at
`G:\Shared drives\Training & Development` on this PC, the B-roll tools read the `BARTLETT_DRIVE` environment variable.

| Folder | What's in it |
|---|---|
| `01 Finished Videos` | Approved finals only, named like the Drive delivery folders: `Roofing - Sales - <NN Name>.mp4`, `Roofing - Production - <NN Name>.mp4` |
| `02 Projects\<NN Name>` | One folder per COURSE. Shared by both videos: `00 Shared\` (`sources.md`, `script_sales.json`, `script_production.json`, `precheck.md`, `shot log`), `02 Source VO`, `03 Transcripts`. Then one sub-project per video, `Sales\` and `Production\`, each with `01 Plan`, `04 Cut VO`, `05 Graphics`, `06 Captions`, `07 Review`, `08 Versions`. Tools take the sub-project as the project path (`"02 Projects\<NN Name>\Sales"`). |
| `03 Skill` | This file (also linked into `~\.claude\skills\bartlett-training-video`) |
| `04 Tools` | Python tools (run with `.venv\Scripts\python.exe`) |
| `05 Graphics Templates` | Frame-driven HTML templates rendered by `node render.mjs` (Playwright + three.js + ffmpeg) |
| `06 Assets` | Music (Motion Array), `brand.json` (Bartlett colours + real-material colours), GAF style reference |
| `_cache` | Scratch (assemble parts, stabilised clips, QC reports) - safe to delete |

`02 Projects\02 Drip Edge and Specialty Cuts\Sales\01 Plan\make_edit.py` (and its `Production\01 Plan`) is the best worked example of a plan generator (shot
plan + render jobs in one script). NOTE: the first three courses (01, 02, 03) were built as ONE mixed video each, before
the Sales/Production split (rule 2) - they still have to be redone as two videos each (see `Feedback round 1.md`).

**Usual locations** (only a fallback - the locations the editor gives always win, rule 30):
- Footage: `G:\Shared drives\Training & Development\02 Video Editing\<NN ...>` (Drive for Desktop; find it by NUMBER -
  its name can differ, e.g. footage "03 Underlayment and IWS" vs course "03 Underlayment"). Byte-identical local
  copies of many clips are in `D:\00_Footage` (see its move-log CSV) - faster, when that drive exists.
- Scripts: Google Docs `"01 Script - Roofing - Sales - <NN Name>"` and `"01 Script - Roofing - Production - <NN Name>"`
  (search_files, read_file_content; always search fresh - the docs were replaced on 2026-11-17, so old file ids are dead).
- Scripted VO takes for some topics: `01 Training Content\Roofing\00 Video Hub\<week>\Voice Over`.
- Delivery: `G:\Shared drives\Training & Development\03 Video Production\Roofing\Roofing - Sales|Production - <NN Name>`.

---

## The order (do it in this order, every time)

### A0. Setup check (first thing, every session on a PC - rule 37)
00. Run `powershell -ExecutionPolicy Bypass -File "04 Tools\setup_check.ps1"` (check only - changes nothing). If it
    says READY, carry on. If anything is MISSING: show the editor the list (each item, what it's for, the install
    command, and that the Python tools are a ~2 GB download) and ask **"Install these now?"** - and wait. Only on a
    clear yes run it again with `-Install` (in the background - it can take 10-20 min), then re-run the check and say
    what was installed. If they say no, stop and tell them the kit can't run until those are installed (`SETUP.md`
    has the manual steps). No NVIDIA graphics card is fine - the tools switch to the CPU on their own (`encoder.py`,
    `requirements-cpu.txt`); never tell the editor their card "doesn't work". If the editor can't see the kit's files,
    check they extracted the zip (not browsing inside it) and opened Claude's Code tab in the kit folder - the kit's
    `Start Here.bat` walks them through it. NOTE lines (shared drive) are never installed by Claude - tell the editor what to do
    (Google Drive for Desktop is theirs to install and sign in to). Windows may show its own install/admin prompts -
    the editor clicks those, never Claude.
000. **First-time guide** (rule 38). If the check also prints `FIRST TIME`, once it's READY show the editor the kit's
    `HOW TO USE.md` (in full, as written - it's short), then run the check again with `-Welcomed` so it isn't shown
    again, and carry on with their request. Show it again ONLY when someone asks how to use the system ("how does
    this work?", "show me the guide", "what do I say?").

### A. Gather
0. **Ask where the files are** (rules 30, 31). Before anything else, ask the editor for (skip what they already said):
   the two scripts (doc names or links), the footage folder(s) or download folder, the VO takes (files, folder or
   Google Vids links), anything else they want used (extra B-roll, music), and where the finals go if not the usual
   delivery folders. "The usual place" = the *Usual locations* above. Write the answers to `00 Shared\sources.md`.
   Don't start the course until they've said where its footage is.
1. **Grab the files.** Read BOTH scripts every time (rule 2) - `<NN Name>` = the name in the script titles and in the
   delivery folders; the project folder uses it. In every footage location given: unzip every zip and inventory ALL
   its videos; when the editor gives a local download folder AND a Drive folder, inventory both and diff the two lists
   (rule 30).
2. **VO sources.** Local `VO.*` files are often the *raw* on-camera takes. `.gvid` files are Google Vids projects
   (already-cut VO) - export via the built-in browser: open the Vids link, File > Download > MP4 (no need to ask -
   rule 19). If a line has no VO in the locations given, search G: for the topic name before saying a VO doesn't
   exist (`broll_find.py --rebuild <topic>`).
3. **Set up the course folder** `02 Projects\<NN Name>` (layout in the table above: `00 Shared`, `02 Source VO`,
   `03 Transcripts`, plus `Sales\` and `Production\` sub-projects). Put exported Vids files in `02 Source VO`.

### A2. Pre-check - BEFORE any cutting (rule 2)
3b. **Two videos, two scripts.** Sales = What / Why / **How** (Sales script). Production = What / Why / **Install**
    (Production script; "Install" replaces "How"). What and Why are usually the same lines in both. Gray "Note for the
    team" lines in the Production script are reminders, NOT narration - leave them out.
    - Copy both scripts verbatim into `00 Shared\script_sales.json` (`what`, `why`, `how`, `exclude` = that section's
      Install line) and `00 Shared\script_production.json` (`what`, `why`, `install`, `exclude` = that section's How line).
    - After transcribing (step 4), write `00 Shared\precheck.md`: per section, which take and which seconds hold the
      What, Why, How and Install lines (the scripted takes usually say How first, then the Install steps), and any
      section where either video is missing a line. Search for missing lines (step 2) before calling them missing.
    - Tell the editor the pre-check result in a few lines (sections, which takes, any gaps) and carry on unless
      something is missing - a gap in either script must be solved before that video is edited.

### B. Voice-over (steps 4-9; 5-9 run once per video: Sales, then Production)
4. **Transcribe every VO/on-camera take** with Parakeet (once, shared):
   `.venv\Scripts\python.exe "04 Tools\transcribe.py" --out "02 Projects\<NN Name>\03 Transcripts" <files...>`
5. **Script per video**: `Sales\01 Plan\script.json` = copy of `script_sales.json`, `Production\01 Plan\script.json` =
   copy of `script_production.json`.
6. **Cut clean VO** - write `<Video>\01 Plan\vo_plan.json` (ranges per take, picked from `words_at.py` / transcripts;
   prefer the cleaner take; drop retakes, "okay", "um", chatter; one continuous take beats stitched fragments; `"mute"`
   an off-camera "mm-hmm" instead of cutting around it) then `vo_cut.py "<...>\<Video>\01 Plan\vo_plan.json"`
   (it also cleans the noise around the VO - rule 8). No dead air (rule 7): split any range where a pause between
   words runs over ~1 s (the scripted takes pause 3-4 s between What / Why / How) so ~0.5 s is left, and drop big
   breaths. If a VO is re-cut after the plan exists, `plan_lib.vo_remap()` moves the plan's times onto the new track.
   Sales keeps What > Why > How and STOPS before the Install steps; Production keeps What > Why > Install and skips the
   How line. Don't let one video's lines leak into the other.
7. **Script check (mandatory, both videos):** `script_check.py <script.json> <vo_plan.json>` must end with
   "every section has What / Why / How" (Sales) or "... / Install" (Production), with NO `EXTRA?` warnings (an EXTRA?
   = the other video's line is in this cut - remove it). MISSING = find the scripted take (step 2) and add it to that
   section in script order. WEAK = reworded - listen and confirm.
8. **Hidden-jump scan of every cut VO track:** `flashcheck.py "<04 Cut VO\NN_x.mp4>" 0 0.2` (raw takes contain jump
   cuts that aren't ours). Look at the frames of each hit; real jumps must be covered by cut-aways.
9. **On-camera windows:** make 1-fps contact sheets of each VO track (`ffmpeg ... fps=1,tile` + `sheet.py`) and write
   down where the presenter is clean (looking at the lens, not between takes / reading notes / walking off / camera bump).

### C. Plan the picture
10. **Find the B-roll - the editor's footage first, then the drive-wide shot index** (rule 19).
    a. Index the footage the editor gave (`broll_library.py build` on those folders, `broll_library.py batches`, one
       Sonnet subagent per batch file with `06 Assets\broll_library\DESCRIBE BRIEF.md`) - only clips not already in
       the index get looked at.
    b. Per section / line: `broll_library.py search <words>` (e.g. `drip edge rake nailing`), picking from the
       editor's footage first. Only when a line has nothing that fits there, take the best drive-wide hit (run
       `broll_find.py --rebuild` + `broll_library.py build` first if the drive has new footage) and note it in
       `sources.md` as "from elsewhere". Open the sheets of the top hits, grab full-res frames only around the in/out of
       the best 3-5, `qc.py`-score them for focus and shake, then pick. Copy the chosen clips to `00 Shared\extra B-roll`.
    c. Log the picks into `00 Shared\shot log` (2-6 s shots, section, work/pretty/hero, 1-5 rating, plus `"source"` =
       the path), then `broll_library.py seed` so the index learns the precise in/outs.
    Sales leans on finished/"pretty" shots and animations of what it is and why; Production leans on the step-by-step
    work footage that matches each Install line.
11. **Sentence-by-sentence shot plan** per video in `<Video>\01 Plan\edit.json` (a `make_edit.py` in each video's
    `01 Plan`; `sentences.py "02 Projects\<NN Name>\<Video>"`). Animations can be shared: render once and point the
    other video's edit.json at the same file. Per section (GAF structure, rule 1):
    banner at 0.3 s, out at the first cut (rule 3) > **What** on camera (clean window) > **animation** of the thing > **work** footage matching each
    sentence > **pretty** shot + a beat of tail. Two full-screen title cards only for MAIN topics; open on a hero drone
    shot + course card; close on a drone pull-back (`fade_out 0.8`) + the tailored recap outro (rule 4). Balance
    (rule 19): every section gets real footage AND a graphic; add up animation vs footage seconds per section in the
    plan and fix any section that is all one or the other when the footage has the missing kind.
11b. **Recap outro** (rule 4): written last, from the finished plan - per section pick its best ~6 s CALM
    moment (B-roll, or an animation stretch with no callout words on screen) and a takeaway of 8 words or fewer from its
    How (Sales) / Install (Production) line. Build it as its own part(s) in edit.json: the section moments as clips
    (dissolving into each other), with the recap overlay in focus mode (one item on screen at a time - section name +
    takeaway - no running list) on top, then the title/badge end card. The old `outro` diagram scene
    (generic underlayment roof) is retired - use the `training-recap` overlay template.
12. **Animations** (`05 Graphics Templates\training-diagram`, scenes in its `SCENES`; rules 20-27): reuse a scene or
    build a new one for anything said with no footage - research the real spec first (manufacturer/code docs), colour
    materials like the job footage (`06 Assets\brand.json > materials`), time each event to the word it illustrates
    (the assembler skips the first 0.36 s of a diagram, so add 11 frames to word-derived frame numbers), callouts clear
    of the bottom-left banner zone and the caption line.
13. **Title cards / banners** (rule 3): `training-card` (main topics only, matches the existing `*-5s` cards),
    `training-banner` per section (kicker "Category | Step N" small + section name big). Render jobs live in
    `05 Graphics\render jobs`:
    `node "05 Graphics Templates\render.mjs" <jobs.json> --outdir "02 Projects\<NN Name>\05 Graphics"`
    (use `--stills 30,120,240 --outdir ...\07 Review` + `sheet.py` to check before full renders).
14. **Captions** = what the presenter SAYS (rule 28): `captions.py --spoken "01 Plan\caption_fixes.json" "01 Plan\vo_plan.json"`,
    read every printed line, add mishear fixes to `caption_fixes.json` ("412" > "4:12"), re-run, then
    `make_caption_jobs.py` and render (`training-captions`). Captions are the LAST label of each section.
15. **Music** (rule 29): a DIFFERENT Motion Array track every course (the Sales and Production cuts of one course share
    it), chill happy-corporate vibe - check `06 Assets\Music\_music_log.md`, pick one not used yet (library:
    `D:\08_Editing Resources - Music, SFX, Motion Array, LUTs`, or wherever the editor says;
    light, steady, no big builds or drops), build a seamless crossfaded loop into `06 Assets\Music\<Track>`,
    log it. Loop under everything (`"music": {"src", "volume": 0.24}` in edit.json) - gentle sidechain
    ducking is built into `assemble.py`.

### D. Build and check
16. **Assemble** each video: `assemble.py "02 Projects\<NN Name>\<Video>\01 Plan\edit.json"` with `"output"` =
    `...\<Video>\08 Versions\vN.mp4`. Title card + outro say which video it is (e.g. outro kicker "Sales" / "Production").
    (`--only <part>` re-renders one part into `_cache\assemble`, then `--join` re-joins all cached parts + music into
    the output without re-rendering; flash-frame guards are automatic.)
17. **Checks - all must pass, for BOTH videos, before the editor sees a version:**
    - `check_joins.py "02 Projects\<NN Name>\<Video>"` > 0 uncovered joins/jumps
    - `script_check.py` > every section has What / Why / How (Sales) or Install (Production), no `EXTRA?`
    - `qc.py <edit.json>` > look at frames of every SOFT/SHAKY flag: replace, trim to the sharp window, or `"stab": true`
    - `flashcheck.py <vN.mp4> 8 0.2` > no real FLASH (inspect each hit; caption fades / fast motion are false alarms)
    - frame sheet: on v1, every 2 s of the whole video (`check_all.sh` with `FULL=1`) and look at it; on later rounds
      only the shots that changed since the last version plus every flagged hit (`spot_check.py`, rule 35); decode
      test, loudness about -16 LUFS
    - shot-vs-line pass, reading the captions on that sheet: every shot shows the specific thing being said (rule 11),
      nothing on screen contradicts the spoken tool/fastener/spec (12), every never/always/must line has one visual
      held through the whole line (13), animation layers land on top of each other (21). List anything still missing
      footage - and anything taken from outside the editor's locations - in the delivery note.
18. **Deliver vN of both** together (SendUserFile, clearly labelled Sales / Production, short what-changed list) and
    **wait for the editor**. Notes can be for one video or both - apply a note to both unless they say otherwise.
18a. **Put both into the Bartlett Plan Editor** (every version, every round - Matt 2026-11-30: "when i use the
    training video skill this is how i want it to come out"). The editor is the artifact whose link is the first
    line of `03 Skill\plan-editor\EDITOR LINK.txt` (team editor: https://claude.ai/artifact/P26xRuijtuNKihYpZpzESL):
    it opens the newest video by itself with every piece on its own track (V1 A-roll, V2 B-roll, V3 titles/banners,
    V4 captions, A1 VO, A2 music) for small hand fixes. The person never uploads anything - Claude loads it.
    **No access to that link** (the upload in step 2 is refused, or the link won't open - the owner hasn't shared it
    with this editor as "Can edit"): publish this person's own copy - Artifact publish, file_path =
    `03 Skill\plan-editor\index.html`, files {"app.js": `03 Skill\plan-editor\app.js`}, capabilities
    {"db": {}, "assets": {}}, icon "video" - write the new link on the first line of `EDITOR LINK.txt`, and use it.
    Never hand-edit those two files; a change to the editor is made there and republished to the link. Per video:
    1. `editor_project.py "<...>\<Video>\01 Plan\edit.json"` > `<Video>\10 Editor Project\vN\` (full-quality clip
       files in `media\`, light preview packs in `web\`, `project.json`; a few minutes).
    2. `editor_publish.py stage "<...>\10 Editor Project\vN" "<this session's folder>\editor-upload"` > prints the
       pack files (about 10). Upload them in ONE Artifact call: action publish, url = the editor, asset: true,
       file_paths = that list.
    3. Write each uploaded file's name and asset id ("V2_1.mp4 <id>", one per line) from the upload result into a
       text file, then `editor_publish.py doc "<...>\10 Editor Project\vN" "<...>\editor-upload" <that file>` >
       prints doc_id + file_path. ArtifactData: action set, url = the editor, collection "projects", doc_id, file_path.
    4. In the delivery message give the editor link and say: "make any small fixes there, press Export, then tell me
       'exported'". Open it with the Artifact tool (action open).

### E. Revision loop (every round, no exceptions)
18b. **Where the notes are.** Besides chat, every video has a notes doc on Drive, in its delivery folder
    (`03 Video Production\Roofing\Roofing - <Sales|Production> - <NN Name>`), titled
    `"<Sales|Production> - <NN Name> AI Edit Notes"` (search_files `title contains 'AI Edit Notes'`; read with
    `includeComments: true`) - or wherever the editor says the notes are. At the start of every revision round - and
    whenever the editor says notes are in - read BOTH docs for the course (Sales and Production). Timestamps in them
    refer to the last version delivered/submitted: map each one to its shot with
    `find_shot.py "<...>\<Video>\01 Plan\edit.json" 1:01 1:58 ...`. Put every note in the kit's
    `Feedback round N.md` (rule 34), then handle each one as below.
19. For each instruction the editor gives (in chat or in a notes doc):
    1. **Save it as a rule FIRST** - add it to *The rules* below, in the group it belongs to, with the next free
       number (plain words + why + date + who + version it came from), and one line to the *Rule log* at the bottom.
       If it replaces or changes an existing rule, edit that rule instead of adding a second one. Rules apply to every
       future video, for every editor. If it changes the process, also edit the step in *The order*. Exception:
       a note the editor calls a "one-off" (only for this video) is fixed but not made a rule - log it in the Rule
       log with "-" as the rule number.
    2. Fix the video (and anything else in it that breaks the new rule).
    3. Re-run step 17, deliver **v(N+1)** to `08 Versions`, wait again.
20. **On confirmation** ("looks good", "approved", "that's it") - per video (they may approve one before the other):
    copy the final to `01 Finished Videos\Roofing - <Sales|Production> - <NN Name> v<E>.mp4`, keep all versions in
    `08 Versions`, add a line to `01 Finished Videos\_index.md` (name, video, edit number, date, length, internal
    version, editor), AND save it on Drive in ITS folder (rule 32) - `<E>` = this video's submitted-edit number:
    `G:\Shared drives\Training & Development\03 Video Production\Roofing\Roofing - Sales - <NN Name>\Roofing - Sales - <NN Name> AI edit v<E>.mp4`
    `G:\Shared drives\Training & Development\03 Video Production\Roofing\Roofing - Production - <NN Name>\Roofing - Production - <NN Name> AI edit v<E>.mp4`
    (or the delivery location the editor gave). NEVER overwrite or delete an earlier edit - each one stays next to the
    new one. Find `<E>` by listing the folder: highest existing number + 1 (any un-numbered video already there -
    "AI edit.mp4", or e.g. "03 Underlayment and IWS.mp4" - counts as v1).
    Verify each shows up on Drive online (search_files with that folder's parentId; a ~300 MB upload can take 10-15
    min) - if Drive for Desktop hasn't uploaded it, upload it through drive.google.com in the browser. Tell the editor
    the locations and the edit number.

**Manual fixes in the Bartlett Plan Editor** (step 18a puts every version there):
- **Rules first.** Claude always does the round itself first: every note becomes a rule or a fix (step 19) and every
  rule is applied in the render. The editor is for small fixes that are left (move, trim, cut, delete a clip, hide or
  mute a track, change a clip's volume), never instead of the rules.
- **Lengthening a shot** (Matt 2026-11-30: "make it so i can lengthen the clip ... remember the source"): every
  B-roll shot, recap beat and open/close clip carries up to 5 s of its source before and after (`HANDLE` in
  `editor_project.py`), so the person can drag an edge outward to show more of it. Untouched, the shots are exactly
  what was rendered (stabilised shots use the same stabilised file; only their extra footage comes from a longer
  stabilised run). On-camera VO, banners, titles and captions have no extra - they can only be trimmed shorter.
- **"Exported"** (the person pressed Export in the editor):
  1. ArtifactData get, url = the editor, collection "edits", doc_id = that video's id (the same id as in
     "projects"), out_dir = `<...>\10 Editor Project\vN\` > the edit as JSON (`status` "exported").
  2. `render_project.py "<...>\10 Editor Project\vN" "<...>\<Video>\08 Versions\v(N+1).mp4" --edits <that json>` -
     full quality, from the clips in `media\` (never the preview packs); about 30 s for a 4-minute video. The
     full-quality clips exist only on the PC that made the video, so that PC's Claude renders the export; anyone the
     editor is shared with can make the fixes and press Export.
  3. Run step 17's checks on the changed spots (`spot_check.py`, flashcheck, loudness), deliver v(N+1) and put it
     back into the editor (step 18a) as the new base. Approval and filing as normal (step 20).
- **The next render must not undo a hand fix.** Before the next `assemble.py` round, list what the person changed
  (compare the edit with that version's `project.json`: clips moved, trimmed, deleted, volume, hidden tracks) and put
  each change into `01 Plan\edit.json` (overlay `at`/`in`/`dur`, removed overlays or labels, music `volume`). If a
  change can't be written into the plan, say so and don't render over it until the editor decides. If a fix should
  always be done that way, save it as a rule (step 19.1); otherwise log it as a one-off ("-").

---

## The rules (permanent - every instruction an editor gives is added here, step 19)

**Structure & titles**
1. Follow the GAF "Lifetime Roofing System" reference: each section = title > animation of what it is > work getting
   done > pretty shot. (v0 brief)
2. **Every course = TWO videos, Sales and Production, and every section has all three parts of its script.** Before
   starting, read BOTH current Drive scripts ("01 Script - Roofing - Sales - <NN Name>" and "... - Production -
   <NN Name>") and pre-check them against the VO takes. Sales: What / Why / **How**. Production: What / Why /
   **Install** (the step-by-step lines - "the difference in production is instead of how it is install"). Verify
   against the scripts every time; a missing part means the video isn't done ("We can't miss sections"). Don't mix
   one video's lines into the other. The scripts were wrong before 2026-11-17 and have been fixed - always read the
   current docs. (v6-v7; split + Install 2026-11-17, after 01-03 were submitted)
3. **Title cards and banners.** Full-screen title cards only for MAIN topics (e.g. "Underlayment", "Ice & Water
   Shield"). Every section gets one lower-third banner instead: small kicker ("Underlayment | Step 1") + big section
   name in one animation. The banner rides the opening on-camera shot (or the first shot it lands on) and animates out
   at the first cut to the next shot - it never sits over the next B-roll (`plan_lib` sets each banner's length to the
   first cut-away). (v3; Decking Sales V2 notes, 0:16)
   **A course with two main topics is TWO videos per cut, not one long one** - e.g. 07 = "Chimney" + "Counter
   Flashing": Sales and Production each split at the topic change into their own video (own open, title card,
   banners numbered from Step 1, recap of only that video's sections, close). Split where the editor says; otherwise
   at the first section of the second main topic. (07 Production notes 2026-11-30: "This video will need to be
   separated into 2 videos"; 3:02 "Start of Video 2 Counter Flashing")
4. **The outro is a calm, true recap, tailored to each video** - never the same outro twice, never the high-energy
   monthly-recap style. One beat per section of THAT video, in its order, ONE item on screen at a time: that
   section's name + its key takeaway (8 words or fewer, with the real numbers - Sales from the How line, Production from
   the Install line, e.g. "Eave under, rake over - lap 2 in, nail every 12 in"), held 5-8 s (default 6 s) so it can be
   read, over a CALM moment from that section (real B-roll, or an animation frame with no callout text), each beat
   dissolving into the next (training-recap `"focus": true`, set by `plan_lib`). No running list, no busy animation
   full of callout words. Then course title + "Sales"/"Production" + house badge, fade to black. Nothing from another
   course. Check: every section is in it, in order, and each takeaway matches what the video actually said.
   (v5; 2026-11-17 "Look into the outros and pay attention more to that. It's the same in every clip but I want it to
   look like a true recap"; Decking Production notes 2026-11-18 - items were 2.4 s;
   Decking Sales V2 notes - "be more precise with what we are showing ... if we are trying to get them to absorb this
   recap legitimately")

**Voice-over**
5. The VO drives the timeline; footage is cut to fit the VO. The "VO" files are often raw takes - cut them cleanly
   (drop retakes, filler, chatter). (v1)
6. Don't stitch speech into choppy fragments - "it feels like AI slop". Prefer one long continuous take, audio AND
   video; mute stray off-camera noises instead of cutting. (v4)
7. **No dead air, no audio delay.** The scripted takes have 1-4 s pauses between the What / Why / How lines; left
   in, they play as a "weird audio delay". Every pause over ~1 s inside a take is cut down to a natural ~0.5 s,
   every big breath is cut out, and the join goes under a cut-away (rule 15). Check the VO word gaps
   (`words.json`) of every section before the plan, and listen at each join. A `pause_after` (rule 24) is the only
   deliberate silence, and only under an animation that's still playing. (Drip Edge Sales V2 notes: 0:52, 1:01,
   2:26 "big breath", 2:52)
8. **Clean the VO - no background noise around it.** Every cut VO track gets a rumble high-pass + FFT noise
   reduction, and the wind / job-site / room noise between words and in pauses is pulled down ~16 dB with smooth
   40 ms ramps that never touch a syllable. `vo_cut.py` does this by default (`--raw` to compare). Check it with
   numbers, not just ears: the gaps between words should sit ~10 dB lower than the raw cut with the speech level
   unchanged. ("there seems to be some background noise around the VO, can we get some of those extra sounds
   out" - 2026-11-18)
9. Where the script and what the presenter says conflict on a fact (e.g. 2:12 vs 4:12), ask the editor which to use.
   Captions always show what is said (rule 28). (v6) When the editor picks the script's number, the animation label
   shows it AND the spoken wrong number is cut out of the VO (join under a cut-away), so the picture, VO and captions
   never disagree. (07 Production notes 0:26 - "remove the 12 in up the face, replace it with 5 in", 2026-11-30)

**Picture**
10. Plan visuals sentence by sentence - what's on screen must match what's being said at that moment. (v3)
11. Footage shows the SPECIFIC thing in the line, not just the topic. "Loose or unsupported decking" needs loose
    decking; "keep your gaps, protect the deck, inspect before covering" needs gaps / H-clips / a clean deck;
    "completed replacement" needs the finished patch. When the presenter says something we have footage of, cut to it
    then - even if they're clean on camera. If nothing fits: search further (rule 19), then build an animation
    (rule 20), and if still nothing, list it for the editor as "needs footage / outside source" in the delivery note -
    never quietly use a random shot. (Decking Sales notes: 1:01, 1:58, 2:26, 2:36, 3:04, 3:46, 5:22)
12. Footage must never contradict what's being said - tool, fastener, method or spec (a nail-gun shot while he says to
    use 16d nails). Remove the shot and let the neighbouring shots extend to fill the time. (Decking Sales notes, 6:03)
    Footage of a WRONG practice or OLD/failed work (rusted flashing, a bad mark-up) only goes under a "what not to do"
    / "old" line, with a red "Incorrect" overlay; under a "how to do it" line it is removed and replaced with properly
    installed work. (07 Production notes 1:20 "good example of what not to do - remove it or overlay showing it is
    incorrect"; 3:05 "use B-roll ... to show properly installed counter flashing")
13. **Key concepts get time and the right picture.** Any "never / always / must" line or a spec the crew has to
    remember gets one clear visual that rides through the whole line (about 3-4 s or more), not a 2-second flash
    ("Never butt sheets tight" was too quick - Decking Sales notes, 2:06). When a line LISTS things ("eaves, valleys,
    crickets, and even low slopes"), show each one as it's said - one short shot per item cut on its word
    (Underlayment Production notes, 3:12). Defect lines ("loose decking causes popped nails") show the defect itself -
    nails popping, gaps - never a pretty drone of a finished deck. Material lines show THAT material ("cut a new piece
    of OSB" = OSB, not a 2x8). (Decking Production notes, 0:55, 2:17)
14. **Let good shots ride; drop the filler.** Let shots and animations ride while the presenter is still talking about
    that subject - don't cut away early or cut just to cut. When a shot or animation is good, let it ride ~1-1.5 s
    longer before cutting away; a drone shot is never under ~2.5 s (cut away from the animation before it sooner
    instead). Shots that are irrelevant or weak get deleted and the neighbouring good shot extended - fewer, longer,
    better shots. (v4; Sales V2 notes: Decking 1:10, 1:28; Drip Edge 0:36, 0:39, 2:25; Underlayment 2:56)
15. On camera only when the presenter is clean: looking at the lens, not between takes, not reading notes, not walking
    off, no camera bump/whip. Every VO join and every hidden jump in the raw takes sits under a cut-away. (v3-v5)
16. No flash frames - nothing on screen for 1-2 frames between cuts. Check the finished render frame by frame. (v5)
17. No soft-focus or shaky shots: replace, trim to the sharp window, or stabilise. Also nobody staring into the lens /
    walking into frame during a hold. (v4) A shot starts AFTER any camera slide, pan or whip at its head - set `in`
    past the move; if what's left is too short, fill with another clip of the same thing. (07 Production notes 1:11)
18. Never back-to-back shots from the same angle (reads as a jump cut). (v2)
19. **B-roll: the editor's footage first, the drive as backup, and balance it with graphics.** Pick shots from the
    locations the editor gave (rule 30) first, line by line. Only for a line with nothing that fits there, search the
    drive-wide shot index (`06 Assets\broll_library`: `broll_library.py search <words>`; `broll_find.py <words>` still
    matches file names) - every `02 Video Editing` course folder, `00 Good B-Roll`, `01 Training Content\Roofing\00
    Video Hub` (week folders, "Spokane training shoot week" by topic, "Bad.*" clips = filmed mistakes for red "don't"
    moments), `99 Archive\Training Videos` - and list every shot taken from outside the editor's locations in the
    delivery note. Names are often generic (DJI_0471) - the index describes what's IN each clip, so search it by
    content. **Line by line:** write every spoken line of both videos with an ID (`<course>-<section>-<W|Y|H|I><n>`) to
    `02 Projects\_linehunt\LINES.md`, then search for every line (one Sonnet subagent can do all the lines of a course:
    search, open the top sheets, frame-check the best few, log shots tagged with the line IDs, copy them to the
    course's `00 Shared\extra B-roll`); re-pick the best shot for every line before the shot plans are final ("b roll
    fits what is being said as good as possible"). Every clip is looked at ONCE, ever: the index holds one low-res
    sheet + a text description per distinct clip (copies folded together); only new footage gets looked at, and
    searches open frames only for the few top candidates. If a line finds nothing in the index, THEN contact-sheet the
    likely folders by hand before building an animation (rule 20) - and describe anything new you look at so the index
    keeps up. Copy / download / export anything you need WITHOUT asking - no permission
    needed for files on the shared drive or Google Vids exports. Balance: reviewers want real footage and the
    graphics are liked, so each section has BOTH - an animation for the concept/spec and real footage for the work,
    roughly an even split of the cut-away time. (2026-11-17/18; told-locations-first 2026-11-30)
20. If there's no footage of what's being described - in the editor's locations or the drive (rule 19) - build a
    researched animation in the house style rather than loosely-related B-roll. (v3)

**Animations**
21. Animations must be technically correct, not just close - they teach the method. Anything drawn as "remove this"
    / "cut here" / "cover this" must fully contain what it refers to (e.g. the square-out box encloses ALL the rot, with
    margin, edges on rafter centers). Check stills at each event frame for geometry like this before rendering. (Decking v3)
    Layers are physical: each one lands ON TOP of the one below - nothing passes through anything (the cricket decking
    went through the framing). Show the base state on its own for about a second before the next layer arrives
    (framing visible, THEN the deck). (Decking Sales notes, 3:23)
    Show the whole system, placed where it really goes: a piece shown at a chimney/wall corner has its neighbours on
    (apron/headwall flashing, step flashing, cricket); a reglet/counter-flashing line sits where it is cut on THAT face
    (above the stepped mortar on the step-flashing side); a kick-out is a closed diverter with a bottom - no fascia or
    framing visible through it. Where the crew has filmed the method (e.g. the interior-corner tabbing in Production 06),
    build the animation from that footage - same tab, fold and lap order. (07 Production notes 1:58, 3:21, 6:33, 6:44;
    6:19 "change the B-roll into an animation and show what the VO is saying" = rule 11)
22. Metal or material that runs along an edge must cover the WHOLE edge in the animation, to the far corner -
    add the next piece (with its lap) rather than stopping short; check the far end in the stills. (Drip Edge
    Production notes, 0:19 / 0:36: the eave drip edge stopped before the opposite rake)
23. **Wrapped or bent material is ONE continuous piece.** Underlayment wrapped over a hip or ridge, drip edge
    folded around a corner, anything "wrapped over" or "bent around" - draw it as one unbroken mesh with no gap, seam or
    split at the bend (`foldSheet()` in the training-diagram template; a fold hinge sits ON the face line). The point
    of the shot is that it's continuous. Joints that really are separate pieces (rake boards at a peak) are mitred
    and never poke through another layer. Check a still AT the bend. (Sales V2 notes: Underlayment 1:26 - "it cannot
    separate ... one piece, wrapped over"; Drip Edge 2:00 - "you cannot have a gap there"; Drip Edge 2:47 - "fascia
    needs to be mitred, not sticking through the deck") Tabs wrapped round a corner close tight - no seam where the
    brick/wall shows through. (07 Production notes 0:36)
24. **Animations get room and smooth joins.** A concept animation plays slowly enough to follow - when one feels
    rushed, slow it (`"speed": 0.5` in its training-diagram job) and give it the time: a `{"pause_after": s}` in the
    vo_plan range so the narration waits, then shift the later shots. Two DIFFERENT animations back to back never
    hard-cut or freeze into each other - dissolve (`"xfade": 0.7` on the second shot). (Underlayment Production
    notes, 0:23 backlap +3 s; 1:20 seam > wrap-overs jump)
25. **Labels name the exact material spec.** A callout about material says the spec the script says
    ("7/16 in OSB"), not a different number on the same line that reads like a thickness ("1/8 in gap" read as
    "1/8 in plywood"). One spec per label. (Decking Sales V2 notes, 1:59)

**Look**
26. Bartlett brand colours (`06 Assets\brand.json`) for graphics: teal #1BBC9B, deep teal #038C74, navy #283442,
    yellow #FFD51E, red #E7191F (mistakes only). (v1)
27. Materials in animations look like the real job footage, not brand colours: black gritty ice & water shield,
    charcoal synthetic underlayment with white print, orange cap nails with silver heads, OSB deck, black pipes. (v2)
28. Captions show **what the presenter actually says** (transcript with mishears fixed), not the script: Arial bold
    white, one line at the bottom, the word being spoken in a Bartlett-teal box. Banners sit above the caption line. (v6-v7)

**Sound**
29. **Music: a little chill, happy-corporate music under the whole video, with subtle ducking.** Light, upbeat, easy
    background for training - never motivational/epic/inspirational builds (Epiphany was "way too motivational"). Same
    vibe every course but a different track each time - don't reuse the last course's track. Find tracks on
    motionarray.com by their descriptions/tags ("corporate", "happy", "chill", "light", "background"); skip anything
    tagged motivational/inspiring/epic/cinematic. Log each in `06 Assets/Music/_music_log.md`. The ducking must be
    subtle, not abrupt. (v2-v3; Decking v1-v2)

**Sources & delivery**
30. **Work from the files the editor points to.** Several people use this skill, so at the start of every course ask
    the editor where its scripts, footage and VO are (step 0) and grab them from there; the *Usual locations* are
    only a fallback when they say "the usual place". In every location given, check EVERY video - unzip the
    drive-download zips and open each clip - and when they give both a local download folder and a Drive folder,
    compare the two lists and use the full set. Don't skip a clip because its name looks like a duplicate or another
    topic. (Drip Edge v0; multi-editor 2026-11-30)
31. **Only start a course once the editor has said where its footage is.** Never start a course on your own from the
    Drive folder alone - not when told to "keep going", not on a schedule. If the next course has no footage location,
    stop and say which courses are waiting on one. ("No don't do ones that are not saved onto my computer" -
    2026-11-18, after 09 was started from Drive only)
32. **Every approved video is saved in TWO places, numbered, never overwritten.** On the PC (`01 Finished Videos`,
    `Roofing - <Sales|Production> - <NN Name> v<E>.mp4`) and on Drive in its own delivery folder (Training &
    Development > 03 Video Production > Roofing > `Roofing - Sales - <NN Name>` for the Sales cut,
    `Roofing - Production - <NN Name>` for the Production cut, or the location the editor gave), named
    `<folder title> AI edit v<E>.mp4`. `<E>` counts SUBMITTED edits of that video, per video (the first submission =
    v1, even where the file has no number; a Production cut's first submission is v1), not the internal
    `08 Versions` count - so the last number shows how many rounds it took. Earlier edits stay where they are. Log each
    in `_index.md` and check it actually appears on Drive. (Decking final; 2026-11-17 "put a version number at the end
    ... so we can keep track of how many edits we got till the last one")

**Process**
33. Deliver v1, wait. Every instruction becomes a rule in this file before the fix; deliver v2, v3... until the
    editor confirms. Then save the final as in rule 32. (skill v1)
34. Feedback on several videos at once (a review round): collect ALL the notes first in the kit's
    `Feedback round N.md` (note, video, timecode, rule or one-off, status), save the general ones as rules and fix
    shared tools/templates once, THEN fix each video and deliver all the new versions together. (2026-11-17)
35. **Keep token use down** ("go cheaper" - 2026-11-18). Subagents that describe clips, re-pick B-roll or run checks
    use `model: sonnet`. In step 17, rely on the automated checks and look at frames only around shots that changed
    since the last version (plus every flagged hit) - not a frame sheet of the whole video every round. Use a fresh
    session per course instead of one long session for several.
37. **First run on a PC: check the setup, ask before installing.** Every session starts with the setup check
    (step 00). Nothing is installed without the editor's clear yes to the list of what's missing; Windows prompts and
    sign-ins (Drive for Desktop) are theirs to click. ("When they run it the first time Claude will install what
    they need but ask permission first" - 2026-11-30)
38. **New editors get the how-to guide once.** The first time each person uses the kit (after setup is done), show
    them `HOW TO USE.md` so they aren't lost - how to start a course, what Claude will ask for, how to give notes
    (chat or the AI Edit Notes docs, timestamps, which video, "one-off" for a note that shouldn't become a rule), how
    to approve, and handy things to say. Only once per person (`setup_check.ps1 -Welcomed` records it), or again
    whenever they ask. Keep the guide up to date when the process changes. ("Give them a list of how to work the
    system so they are not clueless but only the first time or unless they ask" - 2026-11-30)
39. **It runs on the editor's PC - never claim "the cloud".** On Windows (win32, `C:\` exists) Claude is local and
    can reach the kit and the editor's files; never say it's in the cloud or a sandbox. Find the kit from the open folder
    or this SKILL.md's location, not a hard-coded path. Only a real Linux sandbox (claude.ai Chat) gets "open the Code
    tab in the kit folder". Share the kit zip only, not the skill on its own. ("why is the skill saying that it is
    working in the cloud when it is not when i share the kit" - Matt 2026-11-30)

40. **Slack every rule update to Mikey Sondermann.** Whenever rules are added or changed in the skill, once that
    round's rules are saved, DM Mikey Sondermann on Slack the new or changed rules: which course/notes they came from,
    then each rule's number, short title and plain-words text. Also write them as a markdown file
    (`03 Skill\Rule updates\<date> Rule update - <source>.md`, each changed rule's full text with the new part marked
    NEW) and attach it to the DM. No message for one-off notes or for rounds with no rule changes. This standing
    instruction is the go-ahead - no need to ask before sending. If Slack isn't connected on the PC, tell the editor
    and give them the text to send. ("add a new rule to slack micheal sondermann the new rules from each update to the
    training skill" - Matt 2026-11-30)

**Proposed rules - NOT in force yet.** Rules 41-47 and 49 below are proposals from Spencer (there is no rule 48 here yet). Do not apply a PROPOSED rule
until Matt or Michael accepts it (the word PROPOSED is removed and its Rule log line updated). Where a proposal
disagrees with an existing rule, the existing rule wins until then.

41. PROPOSED (Spencer 2026-11-30) - **Windows or Mac: work out which, then use that machine's commands.** Check the
    platform first (win32 = Windows, darwin = Mac). Never say "the cloud" on either - both are the editor's own
    computer.
    - Windows (Matt's set-up): everything as written in this file - setup_check.ps1, .venv\Scripts\python.exe,
      G:\Shared drives\Training & Development, D:\00_Footage when it exists.
    - Mac: the kit is the repo copy ~/Documents/Bartlett-Skills/training-video (local shortcuts with the old folder
      names make every command work as written, with / for \). Python = .venv/bin/python. The shared drive =
      $BARTLETT_DRIVE (~/Library/CloudStorage/GoogleDrive-<email>/Shared drives/Training & Development). No
      D:\00_Footage. Encoder = libx264 (CPU), picked automatically.
    - Mac setup check (setup_check.ps1 is Windows-only): ffmpeg + ffprobe, node + npm, uv, .venv/bin/python -c "import
      onnx_asr, cv2, PIL, numpy", Graphics Templates/node_modules/playwright, Playwright Chromium, the skills in
      ~/.claude/skills, and $BARTLETT_DRIVE reachable. On an older macOS take Node from nodejs.org and uv from PyPI
      (Homebrew compiles for hours). Still ask before installing anything (rule 37). Google Drive files stream on a
      Mac: ask the editor to set the course's footage folder to "Available offline" first.
42. PROPOSED (Spencer 2026-11-30) - **Reading the scripts and notes docs when the Drive connector can't.** The Drive
    connector does not always see the delivery folders. Then: the delivery folder on the shared drive holds a .gdoc
    file per doc - it is JSON with the doc_id; open https://docs.google.com/document/d/<doc_id>/mobilebasic in the
    editor's own browser (Claude in Chrome) and read the page text - copy it verbatim into the script JSON. The plain
    view has no comments: for the AI Edit Notes docs open the normal doc page and read the comments there too. Only if
    both fail, ask the editor to paste the text.
43. PROPOSED (Spencer 2026-11-30) - **Right roofing part, right place - use the labels, show the placement first.**
    The footage folders and files are labelled by course, component and step - search by those labels first, then
    confirm on the frame that it shows that exact part, in the exact spot the line names (eave vs rake, head vs side
    vs apron, under vs over the underlayment, which course). For every animation, write a one-line placement spec in
    the plan before building it - each piece, where it sits, what laps over what, taken from the script and the
    manufacturer's install instructions (rule 21) - and put those lines in the v1 delivery note, so the editor can
    catch a wrong position before the full notes round. If the script and the instructions disagree, ask (rule 9).
    ("the specific roofing things needed to be in certain spots to show a better visual" - Spencer)
44. PROPOSED (Spencer 2026-11-30) - **Don't ask "is it in the usual place?" - look first.** When the editor names a
    course, check the Usual locations yourself (footage folder in 02 Video Editing by course number, both scripts and
    the AI Edit Notes docs in the two delivery folders, VO takes / Vids files in the footage folder). If they're
    there, say in one line what you found and start - no question. Ask only for what is missing or unclear (no script,
    no VO for a line, two candidate folders), or when the editor has said the files are somewhere else. Music: use one
    the editor gave, else a track from the library that isn't in _music_log.md; if there is no music library at all,
    make v1 without music and say so in the delivery note - don't wait on it. The editor naming the course IS the
    go-ahead for the usual locations. ("why is claude asking me if its in the usual place?... you put it there" -
    Spencer)
45. PROPOSED (Spencer 2026-12-01) - **Every version goes in its Drive delivery folder as soon as it's made, not just
    at approval.** When you deliver a version (v1, v2, ...), also copy each video into ITS folder: Training &
    Development > 03 Video Production > Roofing > "Roofing - Sales - <NN Name>" / "Roofing - Production - <NN Name>",
    named "<folder title> AI edit v<E>.mp4" - same name and numbering as rule 32 (highest number + 1; never overwrite
    or delete an earlier one). A course split into two or more videos per cut adds the topic: "<folder title> -
    <Topic> AI edit v<E>.mp4" (as 07 did). Tell the editor where they are. On approval nothing is copied again - just
    log it. ("you should def have a rule to upload them into the appropriate 03 video production folder when youre
    done" - Spencer)

46. PROPOSED (Spencer 2026-12-01) - **One shared B-roll index for everyone; fetch clips only when used, delete
    after.** The shot index of rule 19 (06 Assets/broll_library: index.json, desc/<id>.json, sheets/<id>.jpg) lives in
    the shared repo, not on one person's computer, so every editor's Claude searches what has already been looked at
    instead of looking at it again. Record each clip by its path RELATIVE to the shared drive (Training &
    Development), never a G:\ or ~/Library/... path, so it works on Windows and Mac. Before indexing anything, take
    the team's existing index (Matt's, built on his PC in Nov 2026); only index clips it does not cover, and add every
    new description so the next person gets it. Search the whole drive by content this way; don't download the drive.
    Copy to the course's 00 Shared only the clips a video actually uses (streamed from Drive), and when the editor
    approves the course, delete those local copies and the course's other working media (renders stay on Drive per
    rules 32/45); if a later version needs a clip again, copy it again. Never delete or move anything on the shared
    drive itself. ("I want you looking through all videos searching for relevant b-roll ... only download the specific
    video to use it, then delete it once its used" - Spencer)

47. PROPOSED (Spencer 2026-12-01) - **Catch the obvious v1 mistakes yourself, before the editor does.** v1 should
    arrive with only judgement-call notes left, not obvious misses. Three parts:
    a. Plan check before any render (seconds, every video - plan_lint.py <edit.json> once it exists, by hand until
       then). For every shot in edit.json check, and fix in the plan before rendering:
      - the shot's index description (rules 19/46) names the thing said on that line - same part, same spot (rule 43);
        flag any shot whose description doesn't match its caption line;
      - no banner runs past its section's first cut (re-render the banner whenever that cut moves - rule 3);
      - the opening on-camera shot ends before the first VO join; every join/jump is under a cut-away (rule 15);
      - no two shots in a row from the same clip/angle (rule 18); no clip reused more than twice in one video;
      - drone shots >= 2.5 s; no work shot under ~1.5 s; two animations back to back dissolve (rules 14, 24);
      - recap beats are calm, finished-work or pretty shots - never a hand mid-action, a tool, or callout text (rule
        4);
      - every qc SHAKY shot has "stab": true, every SOFT shot is trimmed to its sharp window or replaced (rule 17);
      - no VO gap over 1 s inside a section (rule 7); captions keep the sentence breaks.
    b. Animation labels only for what happens in the shot. A step that is already done when the shot starts (PRE)
       shows its geometry but never its callout/tag/line. Check stills at the first frame of every animation shot.
    c. Learn from every notes round, not just fix it. Keep Assets/v1 checklist.md: every note an editor has ever left
       (AI Edit Notes docs + Feedback round files), grouped by kind (wrong footage for the line, wrong placement,
       banner/caption timing, rushed or dead shots, recap, audio), with how often it came up. Before delivering v1, go
       through the checklist on the 2-second frame sheet (step 17), most frequent kinds first. After each notes round,
       add any note the checklist would not have caught, so the same kind of note never has to be written twice. Add
       your own catches the same way.
    ("theres always a few super obvious errors on v1 ... i wanna see if we can avoid this time taking task of leaving a
    bunch of notes on each version and see if you can take some of that as tasks yourself" - Spencer)
49. PROPOSED (Spencer 2026-12-02) - **Check and claim the course in the Roofing AI Edit Tracker before starting.** The
    team tracker is the Google Doc "Roofing AI Edit Tracker" (doc id 1yhCWpRpS70hUO7b9tOx2X0Ku_Zop2Hl13l7TiILzAnI): a
    Sales table and a Production table, one row per chapter, with Edit Video V1-V3 boxes, AI Edit Notes V1-V3 boxes,
    Complete and Comments. Nobody should make a video someone else has made or is making, just because they asked
    without knowing.
    a. Before step 0 of any course (even when the editor says "make 08"): read the tracker (Docs connector read_doc,
       else /mobilebasic in Chrome) AND list both Drive delivery folders. If the chapter already has a video on Drive,
       or its Comments say IN PROGRESS / made by someone else, STOP: tell the editor who made it or is making it and
       what is on Drive. Start only if they say to after hearing that (e.g. a redo). Also check this computer's other
       sessions for the same course.
    b. Correct the tracker first. If it doesn't match the Drive folders (a video on Drive with no box ticked, wrong
       count, stale comment), fix it: tick the box in the doc's own style (14 pt Arial teal ☑), fix the comment,
       update "Last updated" and the Sales/Production video counts. Never untick or delete anything a person wrote
       unless Drive proves it wrong; say in the comment what you changed.
    c. Claim it the moment you start, if the editor hasn't already. In BOTH the Sales and Production rows' Comments,
       write "IN PROGRESS: <editor> (Claude on <editor>'s <Mac/PC>), started <date>", plus any structure note (split
       into N videos, section dropped).
    d. Keep it current. Every time a version is uploaded, tick that V box and update the counts and comment. When the
       editor approves, tick Complete and replace IN PROGRESS with "Approved <date>". If a course is cancelled or
       handed to someone else, replace IN PROGRESS with who has it.
    Edit with the Docs connector (update_doc): build the requests from a fresh read_doc, apply them highest index first,
    and pass requiredRevisionId so nobody else's edit is overwritten. Re-read the doc to confirm. ("check this doc and
    make sure its correct, correct it if not ... dont be making a video that someone is making or has made ... you
    start a video - you mark it in the doc if the human didnt already" - Spencer)
    When this rule is accepted, step 0 also gains the line "Check and claim the course in the Roofing AI Edit Tracker
    first (rule 49)." before "Ask where the files are" (Spencer's request; not added to step 0 while the rule is
    PROPOSED).

**Social cuts (vertical, non-training)**
36. Social videos already edited (1080x1920) get the `social-vertical` overlay: a name lower third for the
    presenter (training-banner look), the same karaoke captions as training videos, and Bartlett-teal state shapes at
    the top when states/cities are named (1 = centred, 2 = top-left + top-right, 3 = thirds; each pops on its word).
    Keep graphics inside the social safe zone - clear of the top 240 px, the bottom 480 px (description) and the right
    180 px (like/share buttons). Render with `"size": [1080, 1920]`. Worked example:
    `Care kit\Claude edit\make_job.py`. (Care Kit, Katie Sandall - 2026-11-18)
    Audio + bookends (Care Kit v2): B-roll audio is never in the mix - rebuild the dialogue from the raw interview
    takes (`align.py` cross-correlates the edit against the raw clips, `dialogue.py` finds the exact cut points and
    re-cuts them), then a chill music bed and loudness at about -14 LUFS (speech) for socials. The music MUST
    audibly duck: measure the music-only stem - under speech it sits ~12-14 dB below the voice (sidechain
    threshold 0.005, ratio 10, attack 40, release 600; the training preset 0.03/3 barely moved it), back up in the
    intro/outro. Intro (~3 s, over the best B-roll shot, darkened) and outro (~4 s, dark card) = JUST the official
    FULL LOGO (house mark + "BARTLETT ROOFING" words - not the badge alone) big in the centre, no other text
    (`social-card` with `"logoOnly": true`, drawn by `lib/bartlett-logo.js`; source files from Drive marketing in
    `06 Assets\Logo`). Whole social cut under 60 s.
    Polish (Care Kit v4 notes): label each state with the real office city (Washington = Spokane, Utah = Salt Lake
    City, Idaho = Boise); never end on a blink or eyes-closed frame - check the last frames of the talking-head
    shot and the frame held under the outro; give straight-on wide talking-head shots a slight punch-in (~112%,
    face kept high) so they don't feel flat (`build_v5.py` in the Care Kit folder is the worked example).
    (Care Kit v2 > v4: "make sure we use audio ducking"; "for the intro and the outro just use the logo in the
    center"; "I meant have the words in the logo - official logo is in the drive in the marketing folder")

## Rule log
Rule numbers here are the CURRENT numbers (renumbered 2026-11-30 - see *Old rule numbers* below).

| Date | Video / version | Instruction (from) | Rule # |
|---|---|---|---|
| 2026-11-16 | Underlayment v0 | 4-part sections like the GAF video (Matt) | 1 |
| 2026-11-16 | Underlayment v1 | Bartlett colours for everything; VO already recorded | 5, 26 |
| 2026-11-16 | Underlayment v1 | Animation materials must match the work footage; smooth cuts; add music + ducking | 18, 27, 29 |
| 2026-11-16 | Underlayment v2 | Subtler ducking; no between-takes moments; cards only for main topics + banners; sync visuals to words; animate what has no footage | 3, 10, 15, 20, 29 |
| 2026-11-16 | Underlayment v3 | Let the High Water animation ride; pipe part felt like AI slop; remove soft/shaky shots | 6, 14, 17 |
| 2026-11-16 | Underlayment v4 | No 1-frame flashes; add a smooth outro | 4, 16 |
| 2026-11-16 | Underlayment v5 | Every section needs the script's What/Why/How; captions in Arial white with teal word box | 2, 9, 28 |
| 2026-11-16 | Underlayment v6 | Captions = what he says, keep checking the script | 2, 28 |
| 2026-11-16 | Skill v1 | Build this skill + kit; v1 > rules > v2 loop; finals to 01 Finished Videos named like Drive | 33 |
| 2026-11-16 | 03 Underlayment and IWS v1 | "Approved" - no new rules; saved to 01 Finished Videos | - |
| 2026-11-17 | 01 Decking and Fascia v1 | Same music vibe but change it up a little each video | 29 |
| 2026-11-17 | 01 Decking and Fascia v2 | Epiphany too motivational - chill, happy corporate from Motion Array descriptions | 29 |
| 2026-11-17 | 01 Decking and Fascia v3 | Square-out box didn't fully cover the damaged area - animations must be correct | 21 |
| 2026-11-17 | 01 Decking and Fascia v4 | "Approved" - no new rules; saved to 01 Finished Videos | - |
| 2026-11-17 | 01 Decking and Fascia final | Also save finals to Drive: 03 Video Production > Roofing > Sales folder, "<folder title> AI edit" | 32 |
| 2026-11-17 | 02 Drip Edge and Specialty Cuts v0 | Files are under Desktop > Download from drive; check all videos in the folder he names plus the Drive folder | 30 |
| 2026-11-17 | 02 Drip Edge and Specialty Cuts v1 | "Approve this and put it in the drive too" - no new rules; saved to 01 Finished Videos + Drive Sales folder (valley metal kept in, per the script) | - |
| 2026-11-17 | Review round 1 (01, 02, 03) | Scripts on Drive were wrong and are fixed; 2 videos per course - Sales (What/Why/How) and Production (What/Why/Install); read both scripts as a pre-check; Production final to the Production folder | 2, 32 |
| 2026-11-17 | Review round 1 | Collect all notes for all videos first, rules + shared fixes, then fix each video | 34 |
| 2026-11-17 | Review round 1 | Notes live in "<Sales/Production> - <NN Name> AI Edit Notes" docs in each delivery folder - read them every round | step 18b |
| 2026-11-17 | Review round 1 | Save new edits in the same spots as the first, with the edit number at the end - never overwrite | 32 |
| 2026-11-17 | Review round 1 | Outro must be a true recap tailored to each video, not the same every time | 4 |
| 2026-11-17 | Review round 1 | Look through the drive for more B-roll, balance B-roll and graphics; download/use without asking | 19, 20 |
| 2026-11-17 | 01 Decking Sales notes (v4) | Shots must show the specific thing said; nail gun vs 16d contradiction; "never butt tight" too quick; cricket deck through framing | 11, 12, 13, 21 |
| 2026-11-17 | Round 1 redo: 01 + 02, Sales + Production | "Screw looking for the stuff on the drives, just make the videos" (stopped the whole-drive line hunt); "Cool, upload them only my computer and drive" - approved, no new rules; Sales saved as edit v2, Production as edit v1 | - |
| 2026-11-18 | (process) | Search the whole drive for the best clip, but save time and tokens: drive-wide shot index (`broll_library.py`), every clip looked at once ever | step 10, 19 |
| 2026-11-18 | Round 2 redo (01-03) | "Make all 3 videos again ... b roll fits what is being said as good as possible" (index re-pick per sentence); "go cheaper" - Sonnet agents, spot-check changed shots only | 19, 35 |
| 2026-11-18 | Round 2 redo (01-03) | "Good for now" - save as normal, but for 01 + 02 save OVER last night's edits (same numbers: Sales v2, Production v1) - a one-off exception to rule 32, which still stands; 03 saved new (Sales v2, Production v1) | - |
| 2026-11-18 | Production notes (01, 02, 03) - round 3 | Show the defect / the right material; list lines show every item; edge metal runs the full edge; recap items 5-8 s; slow rushed animations + dissolve between animations; Valley Metal cut from Drip Edge Production (script change) | 4, 11, 13, 22, 24 |
| 2026-11-18 | Production notes round 3 | "Background noise around the VO - get those extra sounds out, add this to the skill" | 8 |
| 2026-11-18 | Production round 3 (01, 02, 03) | "Approved, save them" - no new rules; Production edit v2 of all three saved to the PC + Drive | - |
| 2026-11-18 | Sales V2 notes (01, 02, 03) - round 4 | Banner clears on the cut; continuous wraps/bends + mitred joints; recap one item at a time; hold good shots, drop filler; exact material spec on labels; no dead air / breaths ("weird audio delay"). Saved as Sales edit v3 without an approval round (Matt's request) | 3, 4, 7, 14, 23, 25 |
| 2026-11-18 | "Keep going" after 04 + 05 | Don't do courses that aren't downloaded to the PC (Desktop > Download from drive) - 09 stopped | 31 |
| 2026-11-18 | Care Kit social (Katie Sandall) | Name title, training captions, room for social description/like/share, teal state shapes up top | 36 |
| 2026-11-18 | Care Kit social v1 | Mute the B-roll audio, balance the audio, add an intro and outro, keep it under 60 s | 36 |
| 2026-11-18 | Care Kit social v2 | "Music is fire" - but make sure it ducks; intro + outro = just the logo in the centre | 36 |
| 2026-11-18 | Care Kit social v3 | Logo = the official FULL LOGO with the words (Drive marketing folder), not the badge alone | 36 |
| 2026-11-18 | Care Kit social v4 | Washington city = Spokane; cut her blink at the end; slight zoom (~112% punch-in) on the straight-on shots | 36 |
| 2026-11-30 | (skill tidy, Matt) | Rules put in order; rules that later ones replaced merged (outro 4+30+34+40, banners 2+37, two videos 3+24, shot length 9+38, music 17+20, delivery 22+29, B-roll 8/31); step 17 frame sheet matched to rule 35. No change to what the videos look like | all |
| 2026-11-30 | (skill tidy, Matt) | Several people will use this skill: ask the editor where the scripts / footage / VO are and grab them from there; drive search only as a backup for lines with nothing; "Matt" > "the editor" | step 0, 19, 30, 31 |
| 2026-11-30 | (kit sharing, Matt) | On the first run Claude installs what the PC needs, but asks permission first (`setup_check.ps1`) | step 00, 37 |
| 2026-11-30 | (kit sharing, Matt) | Show new editors how to work the system the first time only, or when they ask (`HOW TO USE.md`) | step 000, 19, 38 |
| 2026-11-30 | (kit test on another PC, Matt) | Buddy's PC: "can't see it in downloads" + "graphics card doesn't work" - make it simpler. Tools now fall back to the CPU without NVIDIA (`encoder.py`, `requirements-cpu.txt`; NVIDIA output unchanged); `Start Here.bat` catches an un-extracted zip and points to the Code tab | step 00 |
| 2026-11-30 | (Training Editor, Matt) | Manual fixes: Claude applies all the rules first, then offers the editor; hand fixes go into the plan before the next render so it doesn't undo them | step E (Manual fixes) |
| 2026-11-30 | (Plan Editor, Matt) | Shots in the editor can be lengthened: up to 5 s of extra source footage each side | step E (Lengthening a shot) |
| 2026-11-30 | (Plan Editor, Matt) | Every version comes out in the Bartlett Plan Editor artifact, each piece on its own track, loaded by Claude (no uploads by the person, no desktop app); "exported" > Claude renders full quality from the edit and files it | step 18a, step E |
| 2026-11-30 | (kit shared to another PC, Matt) | Skill told a teammate it was "in the cloud" when it was local: Windows = local, find the kit from the open folder / skill location (no hard-coded Matt path), share the kit zip only | top of skill, 39 |
| 2026-11-30 | 07 Chimney Production notes (edit v1) | Split into 2 videos, Chimney + Counter Flashing (Sales too, Matt); 12 in > 5 in = label + cut the spoken words; close tab seam; wrong/old B-roll removed or flagged; start after the camera slide; animations show the whole system and true positions, kick-out closed, interior corner per the 06 footage; B-roll > animation where it doesn't show the line | 3, 9, 12, 17, 21, 23 |
| 2026-11-30 | (process, Matt) | Slack Mikey Sondermann the new or changed rules after every rule update, with a markdown file of them in `03 Skill\Rule updates` | 40 |
| 2026-11-30 | (Mac set-up, Spencer) | PROPOSED - Windows or Mac: work out which and use that machine's commands; Mac paths, setup check and encoder | 41 (proposed) |
| 2026-11-30 | (Mac set-up, Spencer) | PROPOSED - Read the scripts and notes docs through the .gdoc file and the browser when the Drive connector can't see them | 42 (proposed) |
| 2026-11-30 | 10 Accessory Detailing (Spencer) | PROPOSED - Right roofing part in the right place: search by the footage labels, write a placement spec for every animation and put it in the v1 note | 43 (proposed) |
| 2026-11-30 | 10 Accessory Detailing (Spencer) | PROPOSED - Don't ask if the files are in the usual place: look first, ask only for what is missing; no music library = v1 without music | 44 (proposed) |
| 2026-12-01 | 10 Accessory Detailing (Spencer) | PROPOSED - Every version is copied to its Drive delivery folder when it is made, not only at approval | 45 (proposed) |
| 2026-12-01 | 10 Accessory Detailing (Spencer) | PROPOSED - One shared B-roll index in the repo with drive-relative paths; copy only the clips a video uses and delete the local copies when the course is approved | 46 (proposed) |
| 2026-12-01 | (v1 quality, Spencer) | PROPOSED - Catch the obvious v1 mistakes before the editor: plan check before any render, animation labels only for what happens in the shot, a v1 checklist built from every past note | 47 (proposed) |
| 2026-12-02 | (team tracker, Spencer) | PROPOSED - Check and claim the course in the Roofing AI Edit Tracker before starting; correct the tracker against Drive and keep it current | 49 (proposed) |

## Old rule numbers
Files written before 2026-11-30 (Feedback rounds, delivery notes, older plan scripts) cite the old numbers. Old > new:

| Old | New | Old | New | Old | New | Old | New |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 12 | 17 | 21b | 22 | 32 | 35 |
| 2 | 3 | 13 | 18 | 21c | 23 | 33 | 36 |
| 3 | 2 | 14 | 26 | 22 | 32 | 34 | 4 |
| 4 | 4 | 15 | 27 | 23 | 30 | 35 | 24 |
| 5 | 5 | 16 | 28 | 24 | 2 | 36 | 8 |
| 6 | 6 | 17 | 29 | 25 | 34 | 37 | 3 |
| 7 | 10 | 18 | 33 | 26 | 11 | 38 | 14 |
| 8 | 20 | 19 | 9 | 27 | 12 | 39 | 25 |
| 9 | 14 | 20 | 29 | 28 | 13 | 40 | 4 |
| 10 | 15 | 21 | 21 | 29 | 32 | 41 | 7 |
| 11 | 16 | 30 | 4 | 31 | 19 | 42 | 31 |
