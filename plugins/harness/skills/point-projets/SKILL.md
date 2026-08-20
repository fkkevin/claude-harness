---
name: point-projets
description: À utiliser quand l'utilisateur demande un état des lieux de l'ensemble de ses projets — « fais le point », « où en sont mes projets », « qu'est-ce qui traîne », « /point-projets ». Balaie tous les dépôts du dossier de projets et restitue un tableau de leur état git.
---

# Point sur l'ensemble des projets

Fabrice travaille seul sur plusieurs projets en parallèle. Du travail non
commité ou non poussé s'accumule sans qu'il s'en rende compte. Cette skill
donne une vue d'ensemble en une passe.

## Localiser le dossier de projets

Dans l'ordre :

1. L'argument fourni à la commande, s'il y en a un.
2. `E:\Claude\Projets` s'il existe.
3. Le dossier parent du répertoire de travail courant.

## Collecte

Pour chaque sous-dossier contenant un `.git`, relève :

- la branche courante
- le nombre de fichiers modifiés ou non suivis (working tree sale ?)
- le nombre de commits d'avance ou de retard sur `origin`
- la date du dernier commit

Utilise `git -C <chemin>` plutôt que de changer de répertoire. Un dossier sans
`.git` est signalé à part, pas ignoré silencieusement : c'est souvent un projet
qu'on a oublié de versionner.

Commande utile, en une passe et sans accès réseau :

```powershell
foreach ($d in Get-ChildItem <RACINE> -Directory) {
  if (-not (Test-Path (Join-Path $d.FullName ".git"))) {
    "$($d.Name) | PAS DE DEPOT GIT"; continue
  }
  $b = git -C $d.FullName rev-parse --abbrev-ref HEAD 2>$null
  $s = (git -C $d.FullName status --porcelain 2>$null | Measure-Object -Line).Lines
  $l = git -C $d.FullName log -1 --format="%cr" 2>$null
  $u = git -C $d.FullName rev-list --count "@{u}..HEAD" 2>$null
  "$($d.Name) | $b | $s modif. | $u a pousser | $l"
}
```

`@{u}` échoue si la branche n'a pas d'amont configuré — c'est une information
en soi, à rapporter comme « pas de remote suivi », pas à masquer.

## Restitution

Un tableau markdown trié par urgence décroissante : working tree sale d'abord,
puis commits non poussés, puis le reste. Colonnes : projet, branche, modifs
locales, à pousser, dernier commit.

Termine par une seule ligne de synthèse désignant le projet qui demande une
action, sans en dresser la liste complète. Ne propose pas de commiter ou de
pousser à la place de Fabrice — c'est son arbitrage.
