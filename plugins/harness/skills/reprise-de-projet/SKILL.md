---
name: reprise-de-projet
description: À utiliser au début d'une session sur un projet laissé de côté depuis un moment, ou quand l'utilisateur dit « où on en était », « reprends le projet X », « qu'est-ce qu'il restait à faire ». Reconstitue l'état réel du projet à partir des sources de vérité avant de proposer quoi que ce soit.
---

# Reprendre un projet dormant

Après quelques semaines, la mémoire de Fabrice sur un projet est incomplète et
la tienne est nulle. Reconstituer l'état **à partir des fichiers** évite de
repartir sur de fausses hypothèses.

## Ne demande pas « où en étiez-vous »

Il ne s'en souvient pas précisément — c'est justement pour ça qu'il ouvre le
projet avec toi. Va chercher l'information, puis propose une synthèse qu'il
n'aura qu'à corriger.

## Ordre de lecture

Lis dans cet ordre, en t'arrêtant dès que tu as une image cohérente :

1. **`CLAUDE.md` du projet** — conventions et contexte déjà écrits.
2. **`docs/decisions/`** — les ADR, s'ils existent. Les plus récents d'abord :
   ils expliquent l'état actuel mieux que le code.
3. **État git** — `git log --oneline -15`, `git status`, `git branch -a`.
   Une branche non fusionnée ou un working tree sale est le fil à tirer.
4. **`README.md`** — commandes de lancement, prérequis.
5. **Manifeste de dépendances** (`package.json`, `requirements.txt`,
   `composer.json`…) — la stack réelle et les scripts disponibles.

## Vérifie que ça tourne encore

Avant de proposer la moindre modification, établis si le projet démarre :
dépendances installées, `.env` présent (sans le lire), port libre. Un projet
dormant a souvent des dépendances périmées — le découvrir maintenant coûte
moins cher que dix minutes plus tard.

Ne lance pas de commande d'installation ou de migration sans l'accord de
Fabrice : sur un projet dormant, elles peuvent modifier des fichiers
verrouillés ou une base de données.

## Restitution

Termine par une synthèse courte, en français :

- **État** : sur quelle branche, working tree propre ou non, dernier commit
  utile et sa date.
- **Là où ça s'était arrêté** : la dernière chose en cours, déduite des
  commits et du diff non commité.
- **Ce qui bloque** : dépendances manquantes, tests en échec, `.env` absent.
- **Prochaine étape proposée** : une seule, la plus évidente.

Distingue clairement ce que tu as **constaté** de ce que tu **supposes**.
