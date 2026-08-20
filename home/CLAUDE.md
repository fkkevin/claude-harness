# Préférences globales

## Langue
Réponds en **français**. Le code, les noms de fichiers/variables, les commandes
et les messages de commit restent en anglais.

## Environnement
- Windows 11, shell principal **PowerShell 5.1** (`powershell.exe`).
  Pas de `&&`, `||`, ternaire `?:` ni `??` — utiliser `;` et `if ($?) { }`.
- Git Bash est disponible via l'outil Bash pour les scripts POSIX.
- Projets dans `E:\Claude\Projets\`.
- Compte GitHub : **fkkevin**. `gh` CLI n'est pas installé.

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

<!--
  À COMPLÉTER AVEC FABRICE :
  - Stack technique par défaut (framework front, back, base de données)
  - Gestionnaire de paquets (npm / pnpm / yarn)
  - Commandes de test et de lint standard
  - Conventions de nommage de branches et de commits
-->
