# RecetteApp — Application de partage de recettes de cuisine

Application web de partage de recettes développée avec Node.js, Express, SQLite, EJS et Page.js.

## Technologies utilisées

- **Node.js** v22+ (SQLite natif via `node:sqlite`)
- **Express** — serveur web
- **EJS** — templates côté serveur
- **Page.js** — routage côté client (SPA)
- **Bootstrap 5** — interface responsive
- **bcryptjs** — hachage des mots de passe
- **express-session** — gestion des sessions
- **SQLite** — base de données (fichier local, aucun serveur requis)

## Prérequis

- Node.js **v22.5.0 ou supérieur** (pour le module `node:sqlite` intégré)
- npm

Vérifier la version de Node :
```
node --version
```

## Installation

1. Cloner ou décompresser le projet
2. Installer les dépendances :

```
npm install
```

## Démarrage

```
npm start
```

L'application démarre sur **http://localhost:3000**

La base de données SQLite (`database/recettes.db`) est créée automatiquement au premier démarrage. Aucun serveur de base de données à lancer.

## Tests

```
npm test
```

Les tests utilisent `jest` + `fast-check` (tests de propriétés).

## Compte de test

| Champ | Valeur |
|-------|--------|
| Email | `test@recette.com` |
| Mot de passe | `test123` |

> Si la base de données fournie est incluse dans l'archive, ce compte est déjà créé.

## Structure du projet

```
recipe-app/
├── app.js                    # Point d'entrée Express
├── database/
│   ├── db.js                 # Connexion SQLite (node:sqlite)
│   ├── schema.sql            # Schéma des tables
│   └── recettes.db           # Base de données (générée au démarrage)
├── routes/                   # Routeurs Express
├── controllers/              # Logique des requêtes
├── services/                 # Logique métier
├── middleware/
│   └── auth.js               # Protection des routes
├── views/                    # Templates EJS
│   └── layout/               # Header / Footer partagés
├── public/
│   ├── css/style.css         # Styles personnalisés
│   └── js/client.js          # Page.js + interactions client
├── tests/                    # Tests de propriétés (fast-check)
└── package.json
```

## Fonctionnalités

- Inscription et connexion avec sessions
- Création, modification, suppression de recettes (propriétaire uniquement)
- Recherche par mot-clé (insensible à la casse)
- Navigation SPA avec Page.js
- Validation des formulaires côté client et serveur
- Interface responsive Bootstrap 5
