---
name: decision-architecture
description: À utiliser quand un choix technique structurant est fait ou remis en question — choix de bibliothèque, de base de données, de pattern, d'hébergement, d'architecture — ou quand l'utilisateur demande « pourquoi on a fait comme ça ? ». Consigne la décision dans un ADR pour qu'elle reste compréhensible des mois plus tard.
---

# Consigner une décision d'architecture

Un choix technique structurant qui n'est écrit nulle part est un choix perdu.
Dans trois mois, ni Fabrice ni toi ne saurez pourquoi cette bibliothèque a été
retenue — et le débat recommencera à zéro.

## Quand déclencher

Consigne une décision quand elle est **coûteuse à inverser** :

- choix d'une bibliothèque ou d'un framework structurant
- schéma de base de données, choix du moteur
- découpage en modules, frontière entre services
- hébergement, pipeline de déploiement
- décision de **ne pas** faire quelque chose, et sa raison

Ne consigne pas : le nommage d'une variable, un choix de style, une décision
triviale ou facilement réversible. Un ADR par semaine est un bon rythme ; un
par jour signifie que le filtre est trop large.

## Où

Dans le projet courant : `docs/decisions/NNNN-titre-en-kebab-case.md`
Numérotation à quatre chiffres, incrémentale, jamais réutilisée.
Crée le dossier s'il n'existe pas.

## Procédure

1. **Vérifie d'abord** si une décision existante traite déjà du sujet
   (`docs/decisions/`). Si oui, ne crée pas de doublon : ajoute un nouvel ADR
   qui *remplace* l'ancien, et marque l'ancien `Remplacé par NNNN`.
2. Détermine le prochain numéro libre.
3. Écris le fichier avec le gabarit ci-dessous.
4. Annonce à Fabrice le chemin du fichier créé, en une ligne.

## Gabarit

```markdown
# NNNN — <Titre : la décision, pas le problème>

- **Date** : AAAA-MM-JJ
- **Statut** : Accepté | Remplacé par NNNN | Abandonné

## Contexte

Ce qui rendait un choix nécessaire. Les contraintes réelles : budget, temps,
compétences disponibles, existant technique. Factuel, pas de justification.

## Décision

Ce qui a été décidé, à l'indicatif présent. Une à trois phrases.

## Alternatives écartées

| Alternative | Pourquoi écartée |
|---|---|
| … | … |

## Conséquences

Ce que ce choix rend plus facile, et ce qu'il rend plus difficile. Inclure
honnêtement le coût accepté — c'est la partie la plus utile dans six mois.
```

## Règles de rédaction

- **Le statut ne se réécrit pas.** Une décision qui change ne s'édite pas :
  on en crée une nouvelle qui remplace l'ancienne. L'historique des erreurs
  a plus de valeur que la propreté du dossier.
- Écris les conséquences négatives. Un ADR sans coût accepté est une
  plaquette commerciale, pas une décision.
- Reste sous une page. Si le contexte demande plus, il manque un document
  de conception séparé — l'ADR y renverra par un lien.
