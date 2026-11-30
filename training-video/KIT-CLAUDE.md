# Bartlett training-video kit

This folder is the kit for editing Bartlett Roofing training videos. Several editors use it.

- For any training-video request (make/edit a course video, notes on a version, an approval), follow
  `03 Skill\SKILL.md` - the bartlett-training-video skill. If that skill isn't loaded as a skill yet (first run on a
  new PC), read `03 Skill\SKILL.md` and follow it anyway.
- **Before anything else in a session, run the setup check** (step 00 / rule 37 in the skill):
  `powershell -ExecutionPolicy Bypass -File "04 Tools\setup_check.ps1"`. If something is missing, show the editor the
  list and ask before installing anything; only after a clear yes run it with `-Install`.
- If the check prints `FIRST TIME`, show the editor `HOW TO USE.md` once setup is ready, then run the check with
  `-Welcomed`. Show the guide again only when someone asks how to use the system.
- "The editor" = whoever is asking. Ask them where the course's scripts, footage and VO are before starting.
