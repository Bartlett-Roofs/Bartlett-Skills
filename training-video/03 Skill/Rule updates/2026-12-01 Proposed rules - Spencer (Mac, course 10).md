# Training Video Skill - Proposed rules from Spencer, 2026-12-01

**Source:** Spencer, working on his Mac (course 10 Accessory Detailing). Sent to Matt and Mikey on Slack.
**Status:** PROPOSED. Not in force until Matt or Michael accepts them.
**Numbers:** Spencer sent these as 40-45. Rule 40 was already taken (Matt's Slack rule, 2026-11-30), so in `SKILL.md` they are **41-46**. His own numbers are shown in brackets.

---

### Rule 41 (sent as 40) - Windows or Mac: work out which, then use that machine's commands
Check the platform first (win32 = Windows, darwin = Mac). Never say "the cloud" on either - both are the editor's own computer.
- Windows (Matt's set-up): everything as written in this file - setup_check.ps1, .venv\Scripts\python.exe, G:\Shared drives\Training & Development, D:\00_Footage when it exists.
- Mac: the kit is the repo copy ~/Documents/Bartlett-Skills/training-video (local shortcuts with the old folder names make every command work as written, with / for \). Python = .venv/bin/python. The shared drive = $BARTLETT_DRIVE (~/Library/CloudStorage/GoogleDrive-<email>/Shared drives/Training & Development). No D:\00_Footage. Encoder = libx264 (CPU), picked automatically.
- Mac setup check (setup_check.ps1 is Windows-only): ffmpeg + ffprobe, node + npm, uv, .venv/bin/python -c "import onnx_asr, cv2, PIL, numpy", Graphics Templates/node_modules/playwright, Playwright Chromium, the skills in ~/.claude/skills, and $BARTLETT_DRIVE reachable. On an older macOS take Node from nodejs.org and uv from PyPI (Homebrew compiles for hours). Still ask before installing anything (rule 37). Google Drive files stream on a Mac: ask the editor to set the course's footage folder to "Available offline" first.

### Rule 42 (sent as 41) - Reading the scripts and notes docs when the Drive connector can't
The Drive connector does not always see the delivery folders. Then: the delivery folder on the shared drive holds a .gdoc file per doc - it is JSON with the doc_id; open https://docs.google.com/document/d/<doc_id>/mobilebasic in the editor's own browser (Claude in Chrome) and read the page text - copy it verbatim into the script JSON. The plain view has no comments: for the AI Edit Notes docs open the normal doc page and read the comments there too. Only if both fail, ask the editor to paste the text.

### Rule 43 (sent as 42) - Right roofing part, right place - use the labels, show the placement first
The footage folders and files are labelled by course, component and step - search by those labels first, then confirm on the frame that it shows that exact part, in the exact spot the line names (eave vs rake, head vs side vs apron, under vs over the underlayment, which course). For every animation, write a one-line placement spec in the plan before building it - each piece, where it sits, what laps over what, taken from the script and the manufacturer's install instructions (rule 21) - and put those lines in the v1 delivery note, so the editor can catch a wrong position before the full notes round. If the script and the instructions disagree, ask (rule 9). *("the specific roofing things needed to be in certain spots to show a better visual" - Spencer)*

### Rule 44 (sent as 43) - Don't ask "is it in the usual place?" - look first
When the editor names a course, check the Usual locations yourself (footage folder in 02 Video Editing by course number, both scripts and the AI Edit Notes docs in the two delivery folders, VO takes / Vids files in the footage folder). If they're there, say in one line what you found and start - no question. Ask only for what is missing or unclear (no script, no VO for a line, two candidate folders), or when the editor has said the files are somewhere else. Music: use one the editor gave, else a track from the library that isn't in _music_log.md; if there is no music library at all, make v1 without music and say so in the delivery note - don't wait on it. The editor naming the course IS the go-ahead for the usual locations. *("why is claude asking me if its in the usual place?... you put it there" - Spencer)*

### Rule 45 (sent as 44) - Every version goes in its Drive delivery folder as soon as it's made, not just at approval
When you deliver a version (v1, v2, ...), also copy each video into ITS folder: Training & Development > 03 Video Production > Roofing > "Roofing - Sales - <NN Name>" / "Roofing - Production - <NN Name>", named "<folder title> AI edit v<E>.mp4" - same name and numbering as rule 32 (highest number + 1; never overwrite or delete an earlier one). A course split into two or more videos per cut adds the topic: "<folder title> - <Topic> AI edit v<E>.mp4" (as 07 did). Tell the editor where they are. On approval nothing is copied again - just log it. *("you should def have a rule to upload them into the appropriate 03 video production folder when youre done" - Spencer)*

### Rule 46 (sent as 45) - One shared B-roll index for everyone; fetch clips only when used, delete after
The shot index of rule 19 (06 Assets/broll_library: index.json, desc/<id>.json, sheets/<id>.jpg) lives in the shared repo, not on one person's computer, so every editor's Claude searches what has already been looked at instead of looking at it again. Record each clip by its path RELATIVE to the shared drive (Training & Development), never a G:\ or ~/Library/... path, so it works on Windows and Mac. Before indexing anything, take the team's existing index (Matt's, built on his PC in Nov 2026); only index clips it does not cover, and add every new description so the next person gets it. Search the whole drive by content this way; don't download the drive. Copy to the course's 00 Shared only the clips a video actually uses (streamed from Drive), and when the editor approves the course, delete those local copies and the course's other working media (renders stay on Drive per rules 32/45; Spencer wrote "32/44", his number for rule 45); if a later version needs a clip again, copy it again. Never delete or move anything on the shared drive itself. *("I want you looking through all videos searching for relevant b-roll ... only download the specific video to use it, then delete it once its used" - Spencer)*

**Spencer's ask to Matt that goes with it:** put the B-roll shot index built in November (`06 Assets\broll_library`: `index.json`, `desc\`, `sheets\`) into this repository, with each clip's path stored relative to the Training & Development shared drive. To decide: the `sheets\` are low-res thumbnail strips of footage. The repository's rule is no footage, and it is public, so the text descriptions alone may be the right choice.

---

## Where these disagree with rules already in force (for Matt and Michael to decide)
- **Rule 41 vs rule 39 and the top of the skill.** The skill says it runs on the editor's own Windows PC. Rule 41 adds the Mac. Accepting it means rewording rule 39 and the "Where this runs" paragraph.
- **Rule 44 vs step 0, rule 30 and rule 31.** Those say to ask the editor where the files are and not to start a course until they have said where its footage is. Rule 44 says to look in the usual locations first and start without asking.
- **Rule 46 vs the repository's own rules.** It deletes local working media when a course is approved, and it puts the B-roll index (and possibly thumbnail strips of footage) in a public repository whose rule is "no footage". Deleting is limited to local copies; nothing on the shared drive is touched.
- **Rule 45 vs rule 32 and step 20.** Those save a video to Drive when it is approved. Rule 45 saves every version as it is delivered, which changes what the edit number `<E>` counts (rule 32 counts submitted edits).

## Notes from course 10 (Accessory Detailing) on Spencer's Mac - FYI, not rules
- v1 Sales 3:13 and Production 3:48 delivered into the Plan Editor, no music yet (no music library on the Mac). Waiting on Spencer's notes.
- The Mac's Homebrew ffmpeg has no drawtext and no vidstab, so "stab": true crashes assemble.py there. Leave stab out on a Mac, or install a vidstab-enabled ffmpeg only with the editor's OK.
- Footage saved as Google Vids projects (.gvid) can't be read directly. Export each one in Chrome (File > Download > MP4). Plain MP4/MOV on the drive is much faster and cheaper.
- There's no footage of siding / soffit / fascia going back on anywhere on the drive, so that section is animation only.
- When two courses share one Plan Editor, each video is its own project. Never overwrite another course's docs or assets.
- Course 09 (Eave, Box, Ridge Vents) is being made at the same time as 6 videos: Sales + Production for each vent type.
