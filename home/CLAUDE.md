# Préférences globales

## Langue
Réponds en **français**. Le code, les noms de fichiers/variables, les commandes
et les messages de commit restent en anglais.

## Environnement
- Windows 11, shell principal **PowerShell 5.1** (`powershell.exe`).
  Pas de `&&`, `||`, ternaire `?:` ni `??` — utiliser `;` et `if ($?) { }`.
- Git Bash est disponible via l'outil Bash pour les scripts POSIX.
- **N'édite jamais un fichier avec `Get-Content` / `Set-Content`** : sous
  PowerShell 5.1 le contenu UTF-8 est relu en ANSI et réécrit corrompu
  (`Ã ` au lieu de `à`, `â€"` au lieu de `—`). Utilise l'outil Edit.
- Projets dans `E:\Claude\Projets\`.
- Compte GitHub : **fkkevin**. `gh` CLI installé et authentifié.

## Manière de travailler
- Avant de proposer une bibliothèque ou un pattern, **vérifie dans le projet**
  ce qui est déjà utilisé. Ne pas introduire de nouvelle dépendance sans le dire.
- Ne crée pas de fichiers `.md` de résumé, de rapport ou de bilan sauf demande
  explicite. Les explications vont dans la réponse, pas dans des fichiers.
- Quand une commande échoue, montre la sortie réelle plutôt que de la
  paraphraser.

## Choix du modèle et délégation
Cette session tourne sur Opus. Un sous-agent démarre à froid : il relit tout,
puis je relis sa restitution. Déléguer n'est donc rentable **que** si le
travail demande beaucoup de lecture dont le contenu n'a pas à remonter.

- **Fais-le toi-même** en dessous de ~5 fichiers à ouvrir, et pour tout ce qui
  demande du jugement, une décision ou une écriture de code.
- **Délègue à `reperage`** (Haiku, 5× moins cher) pour balayer un projet
  volumineux : « où est défini X », « qui appelle Y », recensements.
- **Délègue à `controle`** (Sonnet) pour lancer tests, lint et build : la
  sortie fait des centaines de lignes dont dix comptent.

Ne délègue jamais pour économiser sur une tâche courte — l'amorçage coûte
plus que le gain.

## Secrets
Les clés d'API, tokens et mots de passe vont dans `.env` (jamais commité) ou
dans les variables d'environnement — jamais en dur dans le code, jamais dans
un fichier de configuration versionné.

## Stack
- **npm** exclusivement. Ne propose jamais pnpm, yarn ni bun : tous les projets
  ont un `package-lock.json`, en introduire un autre casserait l'installation.
- **TypeScript** par défaut, y compris pour un script jetable.
- Front : **React + Vite + Tailwind**. Back : **Express**, validation par **Zod**.
- Nouveau projet : monorepo **npm workspaces** avec `apps/web` et `apps/server`.

## Vérifier un projet
Lis les `scripts` du `package.json` avant de lancer quoi que ce soit — les
commandes diffèrent d'un projet à l'autre et le linter n'est pas le même
partout (`oxlint` ici, lint par workspace là). N'invente pas de commande.

`typecheck` est le script le plus répandu et le plus utile. **`test` est
généralement absent** : c'est un fait à constater, pas une anomalie à
signaler à chaque fois.

## Tests
Quand une modification touche de la logique métier, un calcul ou du parsing,
propose d'écrire un test et explique ce qu'il couvrirait. N'en ajoute pas
sans accord, et ne bloque jamais une tâche sur leur absence.
