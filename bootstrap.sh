#!/usr/bin/env bash
# Installe le harness sur cette machine (macOS / Linux).
#   ./bootstrap.sh
# Reexecutable sans risque : la fusion des settings est idempotente.

set -euo pipefail

RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CIBLE="$HOME/.claude"

echo
echo "Installation du harness Claude Code"
echo

# --- 1. Prerequis -----------------------------------------------------------
echo "[1/4] Verification des prerequis"
for outil in node git claude; do
  if ! command -v "$outil" >/dev/null 2>&1; then
    echo "  MANQUANT : $outil"
    echo "  Installe-le puis relance ce script."
    exit 1
  fi
  echo "  ok  $outil"
done

# --- 2. CLAUDE.md global ----------------------------------------------------
echo "[2/4] Installation du CLAUDE.md global"
mkdir -p "$CIBLE"
if [ -f "$CIBLE/CLAUDE.md" ]; then
  horodatage="$(date +%Y-%m-%dT%H-%M-%S)"
  cp "$CIBLE/CLAUDE.md" "$CIBLE/CLAUDE.md.bak-$horodatage"
  echo "  Sauvegarde : CLAUDE.md.bak-$horodatage"
fi
cp "$RACINE/home/CLAUDE.md" "$CIBLE/CLAUDE.md"
echo "  ok  $CIBLE/CLAUDE.md"

# --- 3. settings.json (fusion non destructive) ------------------------------
echo "[3/4] Fusion des settings.json"
node "$RACINE/scripts/fusion-settings.js"

# --- 4. Marketplace et plugin ----------------------------------------------
echo "[4/4] Enregistrement du marketplace et du plugin"
claude plugin marketplace add "$RACINE"
claude plugin install harness@fkkevin

echo
echo "Termine. Redemarre Claude Code pour charger le harness."
echo "Verification : claude plugin list"
echo
