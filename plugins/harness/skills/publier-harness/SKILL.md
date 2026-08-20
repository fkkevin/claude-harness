---
name: publier-harness
description: À utiliser après toute modification du dépôt claude-harness — ajout ou édition d'une skill, d'un hook, du CLAUDE.md global — ou quand l'utilisateur dit « publie le harness », « pousse les modifs du harness », « /publier-harness ». Enchaîne tests, validation, incrément de version, commit, push et rafraîchissement du cache.
---

# Publier une modification du harness

Le cycle de publication comporte une étape dont l'oubli est silencieux :
sans incrément de version, `claude plugin update` ne reconstruit pas le cache
et la modification reste invisible. Cette skill exécute le cycle complet.

Dépôt : `E:\Claude\Projets\claude-harness` (ou le dépôt courant s'il contient
un `.claude-plugin/marketplace.json`).

## Avant toute chose : la skill est-elle au bon endroit ?

`claude plugin init` crée les skills dans `~/.claude/skills/<nom>/`, **hors du
dépôt**. Une skill qui s'y trouve n'est ni versionnée ni portable.

Vérifie `~/.claude/skills/`. Si une skill y a été créée, propose de la déplacer
vers `plugins/harness/skills/<nom>/` avant de publier. Ne déplace rien sans
l'accord de Fabrice : il peut s'agir d'un prototype qu'il assume comme jetable.

## Cycle

Exécute dans l'ordre, en t'arrêtant au premier échec.

**1. Tests des hooks**

```bash
node tests/hooks.test.js
```

Un échec arrête la publication. Ne « corrige » pas un test pour le faire
passer : c'est le hook qu'il faut corriger, ou l'attente qui était fausse.

**2. Validation des manifestes**

```bash
claude plugin validate .
```

**3. Incrément de version**

Détermine le niveau à partir de la nature du changement :

| Changement | Incrément |
|---|---|
| Correction dans une skill ou un hook existant | patch (0.1.0 → 0.1.1) |
| Nouvelle skill, nouveau hook, nouveau garde-fou | mineur (0.1.0 → 0.2.0) |
| Suppression ou renommage d'une skill existante | majeur (0.1.0 → 1.0.0) |

Le numéro doit être identique dans **les deux** manifestes :

- `.claude-plugin/marketplace.json` → `plugins[0].version`
- `plugins/harness/.claude-plugin/plugin.json` → `version`

Une divergence entre les deux fait échouer `claude plugin tag`. Vérifie-la.

**4. Commit et push**

Message en anglais, à l'impératif, expliquant *pourquoi* le changement a été
fait — le *quoi* est déjà dans le diff.

```bash
git add -A
git commit
git push
```

**5. Rafraîchissement local**

```bash
claude plugin marketplace update fkkevin
claude plugin update harness@fkkevin
```

## Restitution

En français, quatre lignes maximum :

- résultat des tests (nombre de cas, échecs)
- ancienne version → nouvelle version
- SHA court du commit poussé
- rappel : **redémarrer Claude Code** pour charger la nouvelle version

Si des modifications non liées au harness traînent dans le working tree,
signale-le et demande avant de les inclure dans le commit. Ne commite jamais
`.env`, `*.bak-*` ni `node_modules/` — le `.gitignore` les couvre, mais un
`git add -A` sur un dépôt mal configuré peut les faire passer.

## Sur les autres appareils

Rappelle que la propagation n'est pas automatique. Sur chaque autre machine :

```bash
git -C <chemin>/claude-harness pull
claude plugin update harness@fkkevin
```

puis redémarrage de Claude Code.
