# Setting up the training-video kit

## 3 steps
1. **Extract the zip.** Right-click `Training videos Claude kit.zip` > **Extract All...** > pick a place you'll keep
   (e.g. Documents) > Extract. *(Double-clicking the zip only lets you peek inside - the kit won't work from there.)*
2. **Double-click `Start Here`** in the extracted `Training videos Claude` folder. It checks your PC, offers to
   install anything missing (it asks first), and copies the kit's folder path for you.
3. **Open the kit in Claude:** Claude desktop app > **Code** tab (not the normal Chat) > choose the kit folder (paste
   the path) > type e.g. *"make the training video for 08 Ridge Vents"*.

The first time, Claude shows you a short guide on how to work the system (`HOW TO USE.md`); ask
*"how do I use this?"* any time to see it again. Then it asks where the course's scripts, footage and VO are.

## Common snags
| What you see | Fix |
|---|---|
| Claude "can't see" the files / can't find the kit | The zip wasn't extracted (step 1), or Claude isn't open in the kit folder. Use the **Code** tab and choose the extracted `Training videos Claude` folder. |
| Something about the graphics card / NVIDIA | Nothing to fix. Without an NVIDIA card the kit uses the CPU instead - slower, same result. Run `Start Here` again so it installs the right version. |
| Can't read the scripts or notes docs | In Claude, turn on the **Google Drive** connector (Settings > Connectors), or paste the script text into the chat. |
| Shared drive not found | Install **Google Drive for Desktop** and add the *Training & Development* shared drive. If it isn't on G:, see below. |
| No music | Music files aren't in the kit. Download a chill corporate track from Motion Array, or give Claude a music file. |

## You also need
- **Claude** desktop app (Code tab) or Claude Code, signed in with your account.
- **Google Drive for Desktop** with the *Training & Development* shared drive (footage, delivery folders).
- **Google Drive connector** turned on in Claude (reads the scripts and the "AI Edit Notes" docs).
- An NVIDIA graphics card is **optional** - it just makes transcription and rendering faster.

## If your shared drive isn't on G:
Set it once (change `H:` to yours), then restart Claude:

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
back to the team (or keep one copy of the kit on the shared drive). To rebuild the share zips after changes:
`.venv\Scripts\python.exe "04 Tools\make_share.py"` (writes `Share\`; older zips go to `Share\old\`).

## The Bartlett Plan Editor (small hand fixes)
Every video Claude makes also opens in the **Bartlett Plan Editor**, a page on claude.ai where each piece (on-camera,
B-roll, titles, captions, voice-over, music) sits on its own track. Move, trim, cut or delete clips, then press
**Export** and tell Claude "exported" - Claude makes the full-quality MP4. You never upload anything; Claude loads it.
- The link is in `03 Skill\plan-editor\EDITOR LINK.txt`. If the owner of that editor shared it with you as
  **Can edit**, everyone works in the same editor. If not, Claude makes you your own copy the first time and saves
  its link there - nothing to set up.
- Use it on a computer in Chrome or Edge, in a wide window.

## Not included
Music tracks (`06 Assets\Music\_music_log.md` lists the ones already used, so pick a new one), past projects,
finished videos and raw footage (that stays on the Drive).
