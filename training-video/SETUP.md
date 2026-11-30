# Setting up the training-video kit on your PC

The kit is what Claude Code uses to edit Bartlett training videos: the skill (the step order and all the editing
rules), the editing tools, the graphics templates, Bartlett colours and logos, and the B-roll index.

## Quick start
1. Unzip the kit to a folder you'll keep, e.g. `Documents\Training videos Claude`.
2. Install **Claude Code** (desktop app or CLI) and **Google Drive for Desktop** with the *Training & Development*
   shared drive, if you don't have them.
3. Open Claude Code **in the kit folder** and say e.g. *"make the training video for 08 Ridge Vents"*.

On the first run Claude checks your PC (`04 Tools\setup_check.ps1`). If anything is missing - ffmpeg, Node.js, uv,
the Python tools, the graphics packages, the rendering browser, the skill link - it shows you the list and **asks
before installing anything**. Say yes and it installs them (10-20 min; the Python tools are about a 2 GB download).
Windows may pop up its own install prompts - click those yourself. After that the skill loads from any folder, and
Claude shows you a short guide on how to work the system (`HOW TO USE.md`) - just the first time; ask
*"how do I use this?"* to see it again.

Then Claude asks where the course's two scripts, footage and VO are, grabs them, and delivers v1 of the Sales and
Production cuts. Every note you give becomes a permanent rule in `03 Skill\SKILL.md`.

A good NVIDIA GPU makes transcription fast; without one it runs on the CPU (slow, but works).

## If your shared drive isn't on G:
The B-roll tools look for `G:\Shared drives\Training & Development`. If Drive for Desktop uses another letter on your
PC, set it once (change `H:` to yours), then restart Claude Code:

```powershell
setx BARTLETT_DRIVE "H:\Shared drives\Training & Development"
```

## Check or install by hand
See what's missing (changes nothing):

```powershell
powershell -ExecutionPolicy Bypass -File "04 Tools\setup_check.ps1"
```

Install everything that's missing:

```powershell
powershell -ExecutionPolicy Bypass -File "04 Tools\setup_check.ps1" -Install
```

## Sharing rules between editors
Each copy of the kit keeps its own rules. To keep everyone on the same rules, share the newest `03 Skill\SKILL.md`
back to the team (or keep one copy of the kit on the shared drive).

## Not included
Music tracks (each editor builds their own loop from Motion Array - `06 Assets\Music\_music_log.md` lists the tracks
already used, so pick a new one), past projects, finished videos and raw footage (that stays on the Drive).
