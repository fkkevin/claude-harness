#!/usr/bin/env node
/**
 * Garde-fou secrets : détecte l'écriture d'une clé d'API, d'un token ou d'un
 * mot de passe en dur dans un fichier de code, avant l'écriture.
 *
 * Événement : PreToolUse, matcher "Write|Edit|MultiEdit".
 * Entrée    : JSON sur stdin — tool_input contient file_path et
 *             content / new_string / edits[] selon l'outil.
 *
 * Ce hook demande confirmation ("ask") plutôt que de bloquer : il existe des
 * faux positifs légitimes (fixtures de test, exemples de documentation), et
 * c'est à Fabrice d'arbitrer, pas au script.
 */

// Extensions où un secret en dur est un vrai problème. Les .env, .md et
// fichiers d'exemple sont volontairement hors périmètre.
const EXT_SURVEILLEES =
  /\.(js|mjs|cjs|ts|tsx|jsx|py|php|rb|go|rs|java|cs|json|ya?ml|sh|ps1)$/i;

const EXT_EXEMPTEES = /(\.example|\.sample|\.template|\.test|\.spec)\./i;

const MOTIFS = [
  { nom: "clé OpenAI", re: /\bsk-[A-Za-z0-9]{20,}/ },
  { nom: "clé Anthropic", re: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { nom: "token GitHub", re: /\bgh[pousr]_[A-Za-z0-9]{30,}/ },
  { nom: "clé AWS", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { nom: "clé Google", re: /\bAIza[0-9A-Za-z_-]{30,}/ },
  { nom: "token Slack", re: /\bxox[baprs]-[0-9A-Za-z-]{10,}/ },
  { nom: "clé privée PEM", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  {
    nom: "identifiant assigné en dur",
    // Attrape api_key = "…" mais ignore les renvois vers l'environnement
    // (process.env.X, os.environ[…]) et les valeurs manifestement factices.
    re: /\b(?:api[_-]?key|secret|password|passwd|token|auth[_-]?token)\s*[:=]\s*["'`](?!.*(?:process\.env|os\.environ|getenv|ENV\[))(?!(?:x{3,}|\.{3,}|<|\$\{|votre|your|changeme|placeholder|example|test|dummy|fake))[^"'`\s]{12,}["'`]/i,
  },
];

function texteEcrit(entree) {
  const morceaux = [];
  if (typeof entree?.content === "string") morceaux.push(entree.content);
  if (typeof entree?.new_string === "string") morceaux.push(entree.new_string);
  if (Array.isArray(entree?.edits)) {
    for (const e of entree.edits) {
      if (typeof e?.new_string === "string") morceaux.push(e.new_string);
    }
  }
  return morceaux.join("\n");
}

let brut = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (bloc) => (brut += bloc));
process.stdin.on("end", () => {
  try {
    // Certains shells (PowerShell 5.1) préfixent le flux d'un BOM UTF-8,
    // qui fait échouer JSON.parse. On le retire avant de parser.
    const evenement = JSON.parse(brut.replace(/^﻿/, "").trim());
    const entree = evenement?.tool_input;
    const chemin = entree?.file_path;
    if (typeof chemin !== "string") return;
    if (!EXT_SURVEILLEES.test(chemin)) return;
    if (EXT_EXEMPTEES.test(chemin)) return;

    const texte = texteEcrit(entree);
    if (!texte) return;

    const trouves = MOTIFS.filter((m) => m.re.test(texte)).map((m) => m.nom);
    if (trouves.length === 0) return;

    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "ask",
          permissionDecisionReason:
            `Secret potentiel détecté dans ${chemin} : ${trouves.join(", ")}. ` +
            "Si c'en est un, place-le dans `.env` et lis-le depuis les variables " +
            "d'environnement. Si c'est un faux positif (fixture, exemple), confirme.",
        },
      })
    );
  } catch {
    // Fail open.
  }
});
