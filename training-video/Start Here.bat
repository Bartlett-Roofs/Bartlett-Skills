@echo off
setlocal
title Bartlett training-video kit - Start Here
cd /d "%~dp0"

echo.
echo  ===============================================
echo   Bartlett training-video kit - Start Here
echo  ===============================================
echo.

rem --- Opened from inside the zip? Then the kit files are not next to this file.
if not exist "%~dp004 Tools\setup_check.ps1" (
  echo  The kit is still inside the zip file, so it can't run yet.
  echo.
  echo   1. Close this window.
  echo   2. Find "Training videos Claude kit.zip", RIGHT-CLICK it, choose "Extract All..."
  echo      ^(pick a place you'll keep, e.g. Documents^), then click Extract.
  echo   3. Open the extracted "Training videos Claude" folder and double-click
  echo      "Start Here" again.
  echo.
  pause
  exit /b 1
)

echo  Kit folder:
echo    %~dp0
echo.
echo  Checking this PC (nothing is changed yet)...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp004 Tools\setup_check.ps1"
if errorlevel 1 (
  echo.
  set /p ANS= Some programs are missing. Install them now? This can take 10-20 minutes. [Y/N]:
  call :maybe_install
)

rem --- Copy the kit path to the clipboard for the Claude app's folder picker
echo|set /p="%~dp0"| clip

echo.
echo  ===============================================
echo   NEXT: open the kit in Claude
echo  ===============================================
echo   1. Open the Claude desktop app and click the "Code" tab
echo      ^(NOT the normal Chat - Chat can't reach files on your PC^).
echo   2. Choose this folder as the project folder. Its path is already
echo      copied - paste it into the folder picker:
echo        %~dp0
echo   3. Type something like:  make the training video for 08 Ridge Vents
echo.
echo   Claude will check the setup, show you a short how-to guide the first
echo   time, then ask where the course's scripts, footage and VO are.
echo.
pause
exit /b 0

:maybe_install
if /i "%ANS%"=="Y" (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp004 Tools\setup_check.ps1" -Install
) else (
  echo  OK - nothing installed. Claude will offer again when you start.
)
exit /b 0
