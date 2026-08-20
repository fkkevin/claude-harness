# Installe le harness sur cette machine (Windows / PowerShell).
#   .\bootstrap.ps1
# Reexecutable sans risque : la fusion des settings est idempotente.

$ErrorActionPreference = "Stop"
$Racine = $PSScriptRoot
$Cible  = Join-Path $env:USERPROFILE ".claude"

Write-Host ""
Write-Host "Installation du harness Claude Code" -ForegroundColor Cyan
Write-Host ""

# --- 1. Prerequis -----------------------------------------------------------
Write-Host "[1/4] Verification des prerequis"
foreach ($outil in @("node", "git", "claude")) {
  $trouve = Get-Command $outil -ErrorAction SilentlyContinue
  if (-not $trouve) {
    Write-Host "  MANQUANT : $outil" -ForegroundColor Red
    Write-Host "  Installe-le puis relance ce script." -ForegroundColor Red
    exit 1
  }
  Write-Host "  ok  $outil"
}

# --- 2. CLAUDE.md global ----------------------------------------------------
Write-Host "[2/4] Installation du CLAUDE.md global"
$SourceMd = Join-Path $Racine "home\CLAUDE.md"
$CibleMd  = Join-Path $Cible "CLAUDE.md"
New-Item -ItemType Directory -Force -Path $Cible | Out-Null
if (Test-Path $CibleMd) {
  $horodatage = Get-Date -Format "yyyy-MM-ddTHH-mm-ss"
  Copy-Item $CibleMd "$CibleMd.bak-$horodatage"
  Write-Host "  Sauvegarde : CLAUDE.md.bak-$horodatage"
}
Copy-Item $SourceMd $CibleMd -Force
Write-Host "  ok  $CibleMd"

# --- 3. settings.json (fusion non destructive) ------------------------------
Write-Host "[3/4] Fusion des settings.json"
node (Join-Path $Racine "scripts\fusion-settings.js")
if ($LASTEXITCODE -ne 0) { exit 1 }

# --- 4. Marketplace et plugin ----------------------------------------------
Write-Host "[4/4] Enregistrement du marketplace et du plugin"
claude plugin marketplace add $Racine
claude plugin install harness@fkkevin

Write-Host ""
Write-Host "Termine. Redemarre Claude Code pour charger le harness." -ForegroundColor Green
Write-Host "Verification : claude plugin list" -ForegroundColor DarkGray
Write-Host ""
