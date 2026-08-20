#!/usr/bin/env node
/**
 * Fusionne home/settings.json dans ~/.claude/settings.json sans rien détruire.
 *
 * Règles de fusion :
 *   - objets   : fusion récursive
 *   - tableaux : union, doublons retirés (cas des permissions.allow / deny)
 *   - scalaires: la valeur du harness l'emporte
 *
 * Le fichier existant est sauvegardé avant toute écriture. Les clés présentes
 * en local mais absentes du harness sont toujours conservées.
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const SOURCE = path.join(__dirname, "..", "home", "settings.json");
const CIBLE = path.join(os.homedir(), ".claude", "settings.json");

const estObjet = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function fusionner(existant, apport) {
  if (Array.isArray(existant) && Array.isArray(apport)) {
    return [...new Set([...existant, ...apport])];
  }
  if (estObjet(existant) && estObjet(apport)) {
    const sortie = { ...existant };
    for (const [cle, valeur] of Object.entries(apport)) {
      sortie[cle] = cle in existant ? fusionner(existant[cle], valeur) : valeur;
    }
    return sortie;
  }
  return apport;
}

function lireJson(chemin) {
  if (!fs.existsSync(chemin)) return {};
  const brut = fs.readFileSync(chemin, "utf8").replace(/^﻿/, "").trim();
  if (!brut) return {};
  return JSON.parse(brut);
}

try {
  const apport = lireJson(SOURCE);
  const existant = lireJson(CIBLE);

  if (fs.existsSync(CIBLE)) {
    const horodatage = new Date().toISOString().replace(/[:.]/g, "-");
    const sauvegarde = `${CIBLE}.bak-${horodatage}`;
    fs.copyFileSync(CIBLE, sauvegarde);
    console.log(`  Sauvegarde : ${path.basename(sauvegarde)}`);
  }

  const resultat = fusionner(existant, apport);
  fs.mkdirSync(path.dirname(CIBLE), { recursive: true });
  fs.writeFileSync(CIBLE, JSON.stringify(resultat, null, 2) + "\n", "utf8");
  console.log(`  settings.json fusionne : ${CIBLE}`);
} catch (erreur) {
  console.error(`  ECHEC de la fusion des settings : ${erreur.message}`);
  console.error("  Le fichier existant n'a pas ete modifie.");
  process.exit(1);
}
