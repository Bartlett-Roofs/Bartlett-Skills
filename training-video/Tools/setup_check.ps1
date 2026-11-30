# Setup check for the Bartlett training-video kit.
#   powershell -ExecutionPolicy Bypass -File "04 Tools\setup_check.ps1"            -> CHECK ONLY (changes nothing)
#   powershell -ExecutionPolicy Bypass -File "04 Tools\setup_check.ps1" -Install   -> installs what's missing
# Claude runs the check first, shows the editor the list, and runs -Install ONLY after the editor says yes.
#   ... -Welcomed  -> records that this person has been shown "HOW TO USE.md" (run after showing it)
param([switch]$Install, [switch]$Welcomed)

$welcomeMark = Join-Path $env:USERPROFILE '.claude\bartlett-training-video.welcomed'
if ($Welcomed) {
    New-Item -ItemType Directory -Force (Split-Path $welcomeMark) | Out-Null
    Set-Content -Path $welcomeMark -Value (Get-Date -Format 'yyyy-MM-dd HH:mm') -Encoding utf8
    Write-Output "Recorded: guide shown ($welcomeMark)"; exit 0
}

$ErrorActionPreference = 'Continue'
$kit = Split-Path -Parent $PSScriptRoot
$py = Join-Path $kit '.venv\Scripts\python.exe'
$tpl = Join-Path $kit '05 Graphics Templates'
$skillLink = Join-Path $env:USERPROFILE '.claude\skills\bartlett-training-video'
$drive = $env:BARTLETT_DRIVE; if (-not $drive) { $drive = 'G:\Shared drives\Training & Development' }

$hasNvidia = [bool](Get-Command nvidia-smi -ErrorAction SilentlyContinue)
$req = if ($hasNvidia) { '04 Tools\requirements.txt' } else { '04 Tools\requirements-cpu.txt' }

function Update-PathFromRegistry {
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}
function Test-Cmd($name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }
function Test-Chromium {
    $d = Join-Path $env:LOCALAPPDATA 'ms-playwright'
    [bool](Get-ChildItem $d -Directory -Filter 'chromium*' -ErrorAction SilentlyContinue)
}
function Test-PyPackages {
    if (-not (Test-Path $py)) { return $false }
    & $py -c "import onnx_asr, cv2, PIL, numpy" 2>$null; return ($LASTEXITCODE -eq 0)
}

# name, test, what it is, how it gets installed (shown to the editor), install action
$items = @(
    @{ n = 'ffmpeg';            t = { Test-Cmd ffmpeg };   what = 'video/audio processing';
       how = 'winget install Gyan.FFmpeg';              go = { winget install --id Gyan.FFmpeg -e --accept-package-agreements --accept-source-agreements } },
    @{ n = 'Node.js';           t = { Test-Cmd node };     what = 'runs the graphics renderer';
       how = 'winget install OpenJS.NodeJS.LTS';        go = { winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements } },
    @{ n = 'uv';                t = { Test-Cmd uv };       what = 'installs Python for the tools';
       how = 'winget install astral-sh.uv';             go = { winget install --id astral-sh.uv -e --accept-package-agreements --accept-source-agreements } },
    @{ n = 'Python tools (.venv)'; t = { Test-PyPackages };
       what = $(if ($hasNvidia) { 'transcription + checks (~2 GB download, NVIDIA version)' } else { 'transcription + checks (~300 MB download, no-NVIDIA version)' });
       how = "uv venv .venv --python 3.12; uv pip install -r `"$req`"";
       go = { Push-Location $kit; if (-not (Test-Path $py)) { uv venv .venv --python 3.12 }; uv pip install --python $py -r $req; Pop-Location } },
    @{ n = 'Graphics packages'; t = { Test-Path (Join-Path $tpl 'node_modules\playwright') }; what = 'three.js + Playwright for the templates';
       how = 'npm install (in 05 Graphics Templates)';   go = { Push-Location $tpl; npm install; Pop-Location } },
    @{ n = 'Chromium for rendering'; t = { Test-Chromium }; what = 'headless browser the templates render in';
       how = 'npx playwright install chromium';          go = { Push-Location $tpl; npx playwright install chromium; Pop-Location } },
    @{ n = 'Skill link';        t = { Test-Path (Join-Path $skillLink 'SKILL.md') }; what = 'lets the skill load from any folder in Claude Code';
       how = "junction $skillLink -> 03 Skill";
       go = { New-Item -ItemType Directory -Force (Split-Path $skillLink) | Out-Null; New-Item -ItemType Junction -Path $skillLink -Target (Join-Path $kit '03 Skill') | Out-Null } }
)

if ($Install) {
    if (-not (Test-Cmd winget)) { Write-Output 'STOP: winget is not available - install "App Installer" from the Microsoft Store first.'; exit 2 }
    foreach ($i in $items) {
        if (& $i.t) { continue }
        Write-Output "=== Installing $($i.n): $($i.how)"
        & $i.go
        Update-PathFromRegistry
    }
    Write-Output ''
}

Update-PathFromRegistry
$missing = 0
Write-Output "Kit: $kit"
foreach ($i in $items) {
    if (& $i.t) { Write-Output ("OK       {0}" -f $i.n) }
    else { $missing++; Write-Output ("MISSING  {0} - {1}`n         install: {2}" -f $i.n, $i.what, $i.how) }
}
# Information only - never installed automatically
if (Test-Path $drive) { Write-Output "OK       Shared drive: $drive" }
else { Write-Output "NOTE     Shared drive not found at '$drive'. Install Google Drive for Desktop and add the Training & Development shared drive; if it uses another letter run:  setx BARTLETT_DRIVE `"<letter>:\Shared drives\Training & Development`"" }
if ($hasNvidia) { Write-Output 'OK       NVIDIA graphics card - fast transcription and rendering' }
else { Write-Output 'OK       No NVIDIA graphics card - that is fine: transcription and rendering use the CPU instead (slower, same result). Nothing to fix.' }
Write-Output ''
if ($missing -eq 0) { Write-Output 'READY - everything is installed.' } else { Write-Output "NOT READY - $missing item(s) missing." }
if (-not (Test-Path $welcomeMark)) { Write-Output 'FIRST TIME - this person has not seen the guide yet: show them "HOW TO USE.md" (once setup is READY), then run this script with -Welcomed.' }
exit $missing
