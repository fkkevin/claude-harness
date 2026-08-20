#!/usr/bin/env node
/**
 * Tests des hooks du harness. Aucune dépendance : `node tests/hooks.test.js`.
 *
 * Chaque cas envoie un événement JSON sur stdin du hook et vérifie la décision
 * rendue. Le cas « laisse passer » compte autant que le cas « intercepte » :
 * un hook trop zélé se fait désactiver, et ne protège alors plus rien.
 */

const { spawnSync } = require("node:child_process");
const path = require("node:path");

const HOOKS = path.join(__dirname, "..", "plugins", "harness", "hooks");

function decision(script, evenement) {
  const r = spawnSync(process.execPath, [path.join(HOOKS, script)], {
    input: JSON.stringify(evenement),
    encoding: "utf8",
  });
  if (r.status !== 0) return `ERREUR(code ${r.status})`;
  const sortie = (r.stdout || "").trim();
  if (!sortie) return "passe";
  try {
    return JSON.parse(sortie).hookSpecificOutput.permissionDecision;
  } catch {
    return "SORTIE_INVALIDE";
  }
}

const bash = (command) => ({ tool_name: "Bash", tool_input: { command } });
const ecrit = (file_path, content) => ({
  tool_name: "Write",
  tool_input: { file_path, content },
});

const CAS = [
  // --- garde-git : doit intercepter ---
  ["garde-git.js", "push forcé", bash("git push --force origin main"), "deny"],
  ["garde-git.js", "push forcé (-f)", bash("git push -f"), "deny"],
  ["garde-git.js", "reset --hard", bash("git reset --hard HEAD~1"), "ask"],
  ["garde-git.js", "clean -fd", bash("git clean -fd"), "ask"],
  ["garde-git.js", "checkout .", bash("git checkout ."), "ask"],
  ["garde-git.js", "branch -D", bash("git branch -D feature"), "ask"],

  // --- garde-git : doit laisser passer ---
  ["garde-git.js", "force-with-lease", bash("git push --force-with-lease"), "passe"],
  ["garde-git.js", "push normal", bash("git push origin main"), "passe"],
  ["garde-git.js", "git status", bash("git status"), "passe"],
  ["garde-git.js", "npm run build", bash("npm run build"), "passe"],

  // --- garde-secrets : doit intercepter ---
  ["garde-secrets.js", "clé OpenAI", ecrit("a.js", 'const k="sk-abcdefghij1234567890ABCDEF";'), "ask"],
  ["garde-secrets.js", "token GitHub", ecrit("a.ts", 'const t="ghp_aBcDeFgHiJkLmNoPqRsTuVwXyZ0123456789";'), "ask"],
  ["garde-secrets.js", "clé AWS", ecrit("c.json", '{"k":"AKIAIOSFODNN7EXAMPLE"}'), "ask"],
  ["garde-secrets.js", "mot de passe en dur", ecrit("db.js", 'password: "Sup3rS3cretDbPass99"'), "ask"],
  ["garde-secrets.js", "clé privée PEM", ecrit("k.js", "-----BEGIN RSA PRIVATE KEY-----"), "ask"],

  // --- garde-secrets : doit laisser passer (faux positifs) ---
  ["garde-secrets.js", "process.env", ecrit("a.js", "const k = process.env.API_KEY;"), "passe"],
  ["garde-secrets.js", "os.environ", ecrit("a.py", 'k = os.environ["API_KEY"]'), "passe"],
  ["garde-secrets.js", "placeholder", ecrit("a.js", 'const api_key = "votre-cle-ici-xxxx";'), "passe"],
  ["garde-secrets.js", "fichier .env", ecrit(".env", "API_KEY=sk-abcdefghij1234567890ABC"), "passe"],
  ["garde-secrets.js", "fichier .example", ecrit("c.example.js", 'api_key: "sk-abcdefghij1234567890"'), "passe"],
  ["garde-secrets.js", "markdown", ecrit("README.md", "API_KEY=sk-abcdefghij1234567890"), "passe"],
  ["garde-secrets.js", "code ordinaire", ecrit("a.js", "export const add = (a, b) => a + b;"), "passe"],
];

let echecs = 0;
for (const [script, nom, evenement, attendu] of CAS) {
  const reel = decision(script, evenement);
  const ok = reel === attendu;
  if (!ok) echecs++;
  console.log(`${ok ? "  ok  " : "ECHEC "} ${script.padEnd(18)} ${nom.padEnd(24)} attendu=${attendu} reel=${reel}`);
}

// Robustesse : une entrée illisible ne doit jamais bloquer le travail.
for (const script of ["garde-git.js", "garde-secrets.js"]) {
  const r = spawnSync(process.execPath, [path.join(HOOKS, script)], {
    input: "ceci n'est pas du json",
    encoding: "utf8",
  });
  const ok = r.status === 0 && !(r.stdout || "").trim();
  if (!ok) echecs++;
  console.log(`${ok ? "  ok  " : "ECHEC "} ${script.padEnd(18)} ${"entrée illisible".padEnd(24)} fail-open`);
}

console.log(`\n${CAS.length + 2} cas, ${echecs} échec(s).`);
process.exit(echecs === 0 ? 0 : 1);
