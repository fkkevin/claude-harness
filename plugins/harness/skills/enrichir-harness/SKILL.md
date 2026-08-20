---
name: enrichir-harness
description: À utiliser quand l'utilisateur veut qu'une règle vaille au-delà du projet courant — « retiens ça pour tous mes projets », « désormais fais toujours X », « ajoute ça au harness », « ne refais plus jamais Y ». Détermine la bonne destination, rédige la règle et la publie.
---

# Faire entrer une règle dans le harness

Dépôt : `E:\Claude\Projets\claude-harness`.

Le harness se dégrade de deux façons : en accumulant dans le `CLAUDE.md` des
règles qui auraient dû être des hooks, et en y logeant des faits qui ne
valent que pour un projet. Ton travail est d'abord un tri, ensuite une
rédaction.

## 1. Vérifier l'accès au dépôt

Le harness est rarement le projet courant. Tente une lecture de
`E:\Claude\Projets\claude-harness\home\CLAUDE.md`. Si elle échoue, demande
à Fabrice de lancer `/add-dir E:\Claude\Projets\claude-harness` et
reprends — n'essaie pas de contourner.

## 2. Trier — la seule question qui compte

**Est-ce vrai dans tous les projets ?** Si non, écris-le dans le `CLAUDE.md`
du projet courant et arrête-toi là. Ne fais pas entrer dans le harness un
fait qui ne vaut que pour un dépôt.

Si oui, choisis la destination :

| La règle… | Destination |
|---|---|
| est vérifiable par un programme : motif de commande, contenu de fichier, extension | **hook** dans `plugins/harness/hooks/` |
| tient en une à trois lignes et s'applique en permanence | **`home/CLAUDE.md`** |
| est une procédure de plus de quelques lignes, utile par intermittence | **skill** dans `plugins/harness/skills/` |

**Préfère le hook chaque fois que c'est possible.** Il ne coûte aucun token
et s'applique même si le modèle n'y pense pas — une consigne écrite reste
une demande, un hook est une garantie.

**Le `CLAUDE.md` est le budget le plus rare** : chaque ligne est relue à
chaque session, sur tous les projets. N'y mets rien qui puisse être ailleurs.

## 3. Rédiger

Écris **la règle et sa raison**, jamais l'anecdote qui l'a produite. « Ne fais
plus jamais X » sans le pourquoi sera contourné dès que le contexte changera.

Formule à l'affirmative ce qui doit être fait, plutôt qu'en interdiction de
ce qui ne doit pas l'être. Reste au niveau de la règle générale : si
l'incident était particulier, demande-toi ce qu'il révèle avant d'écrire.

Avant d'ajouter, relis la section concernée : si une règle proche existe,
complète-la au lieu d'en juxtaposer une seconde. Deux règles voisines qui
divergent sont pires qu'une seule imparfaite.

## 4. Publier

Un nouveau hook : écris ses cas dans `tests/hooks.test.js` — au moins un cas
qui doit intercepter et un cas qui doit laisser passer.

Puis applique [[publier-harness]] : tests, validation, incrément de version,
commit, push, rafraîchissement du cache.

Une modification du seul `home/CLAUDE.md` ne demande **pas** d'incrément de
version — ce fichier est copié par le bootstrap, il ne transite pas par le
cache du plugin. Il faut en revanche le recopier vers `~/.claude/CLAUDE.md`
pour qu'il prenne effet, et commiter.

## Restitution

Trois lignes : la destination retenue et pourquoi, ce qui a été écrit, et ce
qui reste à faire pour que ce soit actif (redémarrage, `git pull` sur les
autres appareils).
