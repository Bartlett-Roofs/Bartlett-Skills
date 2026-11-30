# Training videos Claude

Everything Claude uses to edit Bartlett training videos, in one place.

Several editors use this kit. **To make a video:** open Claude Code and say something like *"make the training video for 04 Drip Edge"*.
Claude follows the **bartlett-training-video** skill (`03 Skill\SKILL.md`). It delivers **v1** and waits for your notes.
Every note you give is saved as a permanent rule in the skill before the fix. Then it delivers v2, v3, and so on until you
say it's approved. Each version also opens in the **Bartlett Plan Editor** (link in `03 Skill\plan-editor\EDITOR LINK.txt`)
for small fixes by hand - see `SETUP.md`. Every course is TWO videos - Sales (What/Why/How) and Production (What/Why/Install), each from its own Drive script. Approved videos are saved to `01 Finished Videos` and to the course's Sales / Production folder on Drive.

| Folder | What's in it |
|---|---|
| **01 Finished Videos** | Approved final videos, named like the Drive delivery folder (e.g. `Roofing - Sales - 02 Drip Edge and Specialty Cuts.mp4`), plus `_index.md` |
| **02 Projects** | One folder per course: shared sources + a `Sales` and a `Production` sub-project |
| &nbsp;&nbsp;`01 Plan` | Script copy, VO cut plan, shot plan (edit.json), caption fixes, shot log |
| &nbsp;&nbsp;`02 Source VO` | VO files exported from Google Vids |
| &nbsp;&nbsp;`03 Transcripts` | Word-by-word transcripts of every take (Parakeet) |
| &nbsp;&nbsp;`04 Cut VO` | The cleaned-up VO track for each section |
| &nbsp;&nbsp;`05 Graphics` | Rendered title cards, banners, 3D animations, captions, outro, and the render jobs |
| &nbsp;&nbsp;`06 Captions` | Caption timing per section |
| &nbsp;&nbsp;`07 Review` | Contact sheets and checks Claude looked at |
| &nbsp;&nbsp;`08 Versions` | v1, v2, … for each round of notes |
| **03 Skill** | The skill: the step order, all your rules, and the rule log |
| **04 Tools** | The editing tools (Python) |
| **05 Graphics Templates** | The animation, title, banner, caption and outro templates |
| **06 Assets** | Music, Bartlett colors (`brand.json`), and the GAF style reference |
| `_cache` | Temporary files, safe to delete |

Raw footage is not copied here. Claude asks the editor where each course's scripts, footage and VO are and grabs them
from there (usually the Drive: `G:\Shared drives\Training & Development\02 Video Editing`).

**Setup on a new PC:** extract the zip, double-click `Start Here`, then see `SETUP.md`.
