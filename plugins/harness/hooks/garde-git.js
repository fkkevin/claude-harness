#!/usr/bin/env node
/**
 * Garde-fou git : intercepte les commandes Bash susceptibles de détruire du
 * travail non sauvegardé, avant leur exécution.
 *
 * Événement : PreToolUse, matcher "Bash".
 * Entrée    : JSON sur stdin — { tool_name, tool_input: { command }, ... }
 * Sortie    : JSON sur stdout — hookSpecificOutput.permissionDecision
 *
 * Politique de sécurité du hook lui-même : en cas d'erreur inattendue, on sort
 * en code 0 sans rien émettre. Un hook cassé ne doit jamais bloquer le travail.
 */

const REGLES = [
  {
    // --force-with-lease est sûr : il refuse d'écraser du travail distant inconnu.
    test: (c) =>
      /\bgit\s+push\b/.test(c) &&
      /(--force\b|(?:^|\s)-f(?:\s|$))/.test(c) &&
      !/--force-with-lease\b/.test(c),
    decision: "deny",
    raison:
      "Push forcé bloqué : il peut écraser des commits distants de façon irréversible. " +
      "Utilise `--force-with-lease`, qui refuse d'écraser du travail que tu n'as pas vu.",
  },
  {
    test: (c) => /\bgit\s+reset\b[^&;|]*--hard\b/.test(c),
    decision: "ask",
    raison:
      "`git reset --hard` détruit définitivement les modifications non commitées. " +
      "Confirme que le working tree ne contient rien à conserver.",
  },
  {
    test: (c) => /\bgit\s+clean\b[^&;|]*-[a-zA-Z]*f/.test(c),
    decision: "ask",
    raison:
      "`git clean -f` supprime les fichiers non suivis, y compris un éventuel " +
      "`.env` non versionné. Vérifie la liste avec `git clean -n` d'abord.",
  },
  {
    test: (c) => /\bgit\s+(checkout|restore)\s+(\.|--\s+\.)(\s|$)/.test(c),
    decision: "ask",
    raison:
      "Cette commande écrase toutes les modifications locales non commitées, " +
      "sans possibilité de récupération.",
  },
  {
    test: (c) => /\bgit\s+branch\s+-D\b/.test(c),
    decision: "ask",
    raison:
      "`git branch -D` supprime une branche même si elle n'est pas fusionnée. " +
      "Les commits deviennent inatteignables.",
  },
];

function decider(commande) {
  for (const regle of REGLES) {
    if (regle.test(commande)) return regle;
  }
  return null;
}

let brut = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (bloc) => (brut += bloc));
process.stdin.on("end", () => {
  try {
    // Certains shells (PowerShell 5.1) préfixent le flux d'un BOM UTF-8,
    // qui fait échouer JSON.parse. On le retire avant de parser.
    const evenement = JSON.parse(brut.replace(/^﻿/, "").trim());
    const commande = evenement?.tool_input?.command;
    if (typeof commande !== "string" || commande.length === 0) return;

    const regle = decider(commande);
    if (!regle) return;

    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: regle.decision,
          permissionDecisionReason: regle.raison,
        },
      })
    );
  } catch {
    // Fail open : entrée illisible ou format inattendu — on laisse passer.
  }
});
