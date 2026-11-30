# Bartlett Skills

The shared know-how for making Bartlett Roofing training videos with Claude.

## What this is
A skill is a set of instructions Claude follows for one kind of job. This repository holds ours:

| Skill | What it does |
|---|---|
| **bartlett-training-video** | Makes a training video for a course, as a Sales cut and a Production cut, following Matt's process and every rule he has set |
| **bartlett-training-editor** | Opens the dashboard's general video editor. Only for when you ask for it by name |

## Why you are pulling it
So your Claude edits the same way Matt's does. Without it, your Claude knows nothing about our process, our rules, our graphics or our brand. With it, you get the same result he gets, and every rule the team has learned so far.

It is one shared copy. When a rule is added here, you get it the next time you pull.

## How to get it into your Claude Code
This runs on **your own Windows PC**, in the Claude desktop app's Code tab or Claude Code. It does not work in a cloud session or a claude.ai chat, because the videos are built from files on your PC.

Paste the setup prompt you were sent into Claude Code on your PC. It downloads this repository, reads it, creates the skill on your machine, and checks what your computer still needs. It asks before installing anything.

Source: https://github.com/Bartlett-Roofs/Bartlett-Skills

If you would rather do it by hand: `git clone https://github.com/Bartlett-Roofs/Bartlett-Skills.git`, then open Claude Code in its `training-video` folder. That folder is the kit. Double-click `Start Here.bat` in it the first time, and read `READ ME FIRST.md`.

## How to use the skills
Just say what you want in plain words. Claude picks the skill up by itself:

- "Make the training video for 02 Drip Edge."
- "Make the Sales cut for 03 Underlayment."
- "Here are my notes on version 1: …"
- "Approved."

**Do you have to type a slash command? No.** Asking in plain words is enough. If you want to force it, or Claude does not pick the skill up, type `/bartlett-training-video` and then your request. Both do the same thing.

**At the start of each session, say "pull the latest skills"** so you have the newest rules.

## What happens when you ask for a video
1. Claude asks where the course's footage is, then builds both cuts and applies every rule.
2. It delivers version 1 and waits for your notes.
3. Every note you give is fixed, and saved as a rule if it should always be done that way.
4. You get version 2, 3, and so on, until you say it is approved.

## Small fixes by hand: the Bartlett Plan Editor
Every version Claude delivers is also loaded into the **Bartlett Plan Editor**, Matt's editor for training videos. You do not upload anything; Claude loads it.

- Every piece is on its own track: A-roll, B-roll, titles and banners, captions, voice-over, music.
- Move, trim, cut or delete a clip, hide or mute a track, change a clip's volume.
- B-roll shots carry extra footage before and after, so you can drag an edge to make a shot longer.
- When you are done, press **Export**, then tell Claude "exported". Claude renders the next version at full quality.

The editor is for the small fixes left after Claude has applied the rules, not instead of them. If the editor link will not open for you, tell Claude: it publishes you your own copy.

## Adding a rule
Say it in your own words and tell Claude "make that a rule". It is written at the end of the rule log in your copy, marked PROPOSED with your name and the date. Send it to Matt; he adds it to the shared copy. You cannot change the shared copy yourself, and neither can your Claude.

## What you need that is not in here
- **Footage and voice-over:** on the shared drive, "Training & Development". Ask Michael for access.
- **Music:** the licensed tracks. Ask Matt.
- **The Plan Editor:** shared with you by its owner, or your own copy as above.

## Rules that never change
- Never delete, move, rename or overwrite footage, voice-over files or finished videos.
- On-screen text says "Bartlett Roofing". Never "GAF Master Elite", never a CertainTeed certification, no invented phone numbers, names or claims.
