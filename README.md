# claude-harness

Harness personnel pour Claude Code : conventions, garde-fous et savoir-faire
transversaux, portables entre tous mes appareils.

Ce dépôt est **à la fois** un marketplace Claude Code (le plugin `harness`) et
un jeu de réglages globaux installés par un script de bootstrap.

## Installation sur une nouvelle machine

Prérequis : `node`, `git`, `claude`.

```bash
git clone https://github.com/fkkevin/claude-harness.git
cd claude-harness
```

```powershell
.\bootstrap.ps1      # Windows
```

```bash
./bootstrap.sh       # macOS / Linux
```

Puis redémarrer Claude Code. Vérification : `claude plugin list`.

Le bootstrap est **non destructif** : il sauvegarde tout fichier existant avant
de le remplacer, et fusionne `settings.json` au lieu de l'écraser. Il peut être
relancé sans risque.

### Sans cloner le dépôt

Le plugin seul (sans le `CLAUDE.md` ni les réglages globaux) :

```bash
claude plugin marketplace add fkkevin/claude-harness
claude plugin install harness@fkkevin
```

## Contenu

```
.claude-plugin/marketplace.json   Déclaration du marketplace
plugins/harness/
  skills/                         Savoir-faire chargés à la demande
    decision-architecture/        Consigner un choix technique (ADR)
    reprise-de-projet/            Reconstituer l'état d'un projet dormant
    point-projets/                Tableau de bord git de tous les projets
    enrichir-harness/             Faire entrer une règle dans le harness
    publier-harness/              Cycle complet de publication du harness
  agents/                         Sous-agents à modèle et effort choisis
    reperage.md                   Haiku — localiser dans un gros projet
    controle.md                   Sonnet — lancer tests, lint et build
  hooks/                          Garde-fous exécutés par le harness
    garde-git.js                  Bloque les commandes git destructrices
    garde-secrets.js              Détecte les secrets écrits en dur
home/
  CLAUDE.md                       Préférences injectées dans chaque session
  settings.json                   Modèle, permissions, plugins activés
scripts/fusion-settings.js        Fusion non destructive des réglages
tests/hooks.test.js               Suite de tests des hooks
```

## Principes de conception

**Ne pas dupliquer ce qui existe.** Le plugin `superpowers` couvre déjà le
brainstorming, les plans, le TDD, le débogage systématique et la revue de code.
Ce harness ne contient que ce qui lui est propre : la langue, l'environnement
Windows, les conventions personnelles, la mémoire des décisions.

**Un hook vaut mieux qu'une consigne.** Une règle écrite dans `CLAUDE.md` est
une demande que le modèle peut mal appliquer. Un hook est un programme exécuté
par le harness : il s'applique systématiquement.

**Les hooks échouent en mode ouvert.** En cas d'entrée illisible ou d'erreur
inattendue, un hook sort en code 0 sans rien émettre. Un garde-fou cassé ne doit
jamais bloquer le travail.

**Node plutôt que shell.** Sur Windows, `bash` pointe souvent vers WSL, dont les
chemins ne correspondent pas à ceux vus par Claude Code. Node est présent sur
les trois systèmes et lit le JSON nativement.

**Le modèle se choisit par agent, pas par requête.** Claude Code ne route pas
automatiquement selon la complexité : le modèle d'une session est fixe. Le seul
levier réel est la délégation vers un sous-agent dont le frontmatter fixe
`model` et `effort`. Un sous-agent démarre à froid, donc déléguer une tâche
courte coûte plus cher que la faire directement — l'arbitrage est dans le
`CLAUDE.md`.

**Les faux positifs comptent autant que les vrais.** Un garde-fou trop zélé se
fait désactiver, et ne protège alors plus rien. La suite de tests couvre autant
les cas « doit laisser passer » que les cas « doit intercepter ».

## Comment le harness s'applique

Trois couches, avec des mécanismes de propagation différents :

| Couche | Emplacement installé | Se met à jour par |
|---|---|---|
| `CLAUDE.md` global | `~/.claude/CLAUDE.md` | `bootstrap` (copie) |
| Réglages | `~/.claude/settings.json` | `bootstrap` (fusion) |
| Plugin (skills + hooks) | `~/.claude/plugins/cache/fkkevin/harness/<version>/` | `claude plugin update` |

Les trois sont de portée **utilisateur** : elles s'appliquent à tous les projets
de la machine, y compris ceux créés plus tard.

### Le plugin est mis en cache, pas lu en direct

`claude plugin install` **copie** le plugin dans un cache indexé par numéro de
version. Modifier un fichier dans ce dépôt ne change donc rien tant que le cache
n'est pas rafraîchi — le contenu servi reste celui de la version installée.

C'est la raison pour laquelle l'incrément de version n'est pas une formalité :
c'est lui qui déclenche la reconstruction du cache.

### Coût en contexte

`claude plugin details harness` donne le coût réel. À la version 0.1.0 :

- **~379 tokens** ajoutés à chaque session (les seules descriptions des skills)
- le corps d'une skill n'est chargé qu'au moment où elle se déclenche
- les **hooks coûtent zéro token** : ils s'exécutent dans le harness, hors du
  contexte du modèle

D'où la règle : ce qui peut être un hook doit être un hook, pas une consigne
dans `CLAUDE.md`.

## Tests

```bash
node tests/hooks.test.js
```

Contrôle du manifeste avant publication :

```bash
claude plugin validate .
```

À lancer après toute modification d'un hook. Les cas « doit laisser passer » ne
sont pas optionnels.

## Faire évoluer le harness

1. Modifier ou ajouter une skill dans `plugins/harness/skills/<nom>/SKILL.md`.
   Le champ `description` du frontmatter est ce qui déclenche la skill :
   il doit décrire **quand** l'utiliser, pas ce qu'elle fait.
2. Lancer `node tests/hooks.test.js` si un hook a changé.
3. Incrémenter la `version` dans `.claude-plugin/marketplace.json` **et** dans
   `plugins/harness/.claude-plugin/plugin.json`.
4. Commiter, pousser.
5. Sur les autres machines : `claude plugin update harness@fkkevin`.
