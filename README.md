# SOFT & WARE TECHNOLOGY — API Backend

API REST Node.js/Express + PostgreSQL (Prisma) pour :
- le formulaire de contact du site public,
- le back-office admin (gestion des réalisations et des messages),
- l'espace client (suivi de projet).

## 1. Installation

```bash
cd backend
npm install
```

## 2. Configuration

Copiez `.env.example` en `.env` et remplissez les valeurs :

```bash
cp .env.example .env
```

- `DATABASE_URL` : fournie par Railway/Render une fois le service PostgreSQL créé
  (ou une base locale si vous testez en local avec PostgreSQL installé)
- `JWT_SECRET` : générez une chaîne aléatoire longue, par exemple avec
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `SMTP_*` : vos identifiants d'envoi d'email (ex. un compte Resend, Brevo, ou Gmail avec
  un mot de passe d'application). Tant que ce n'est pas configuré, les messages sont
  quand même enregistrés en base, seul l'email de notification ne partira pas.

## 3. Base de données

```bash
npm run prisma:generate   # génère le client Prisma
npm run prisma:migrate    # crée les tables en base (première migration)
npm run seed               # crée le premier compte admin
```

Le compte admin créé par `npm run seed` utilise les identifiants définis dans
`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` de votre `.env`. **Changez ce mot de passe
après la première connexion.**

## 4. Lancer le serveur

```bash
npm run dev     # avec rechargement automatique (nodemon)
# ou
npm start       # en production
```

L'API démarre sur `http://localhost:4000` (configurable via `PORT`).
Vérification rapide : `GET http://localhost:4000/api/health` doit répondre `{"status":"ok"}`.

## 5. Endpoints disponibles

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Connexion (admin ou client) |
| GET | `/api/auth/me` | Authentifié | Utilisateur connecté |
| POST | `/api/auth/register` | Admin | Créer un compte client/admin |
| GET | `/api/projects` | Public | Réalisations publiées (filtrable par `?category=`) |
| GET | `/api/projects/:id` | Public | Détail d'une réalisation |
| GET | `/api/projects/admin` | Admin | Toutes les réalisations (y compris brouillons) |
| POST | `/api/projects` | Admin | Créer une réalisation |
| PUT | `/api/projects/:id` | Admin | Modifier une réalisation |
| DELETE | `/api/projects/:id` | Admin | Supprimer une réalisation |
| POST | `/api/contact` | Public | Soumission du formulaire de contact |
| GET | `/api/messages` | Admin | Liste des messages reçus |
| PATCH | `/api/messages/:id` | Admin | Marquer lu / archiver un message |
| GET | `/api/client/mes-projets` | Client | Projets liés au client connecté |

## 6. Déploiement (Railway/Render)

1. Créez un nouveau projet, ajoutez un service **PostgreSQL** — copiez l'URL de connexion
   générée dans `DATABASE_URL`.
2. Ajoutez un service **Web** pointant sur ce dossier `backend/`, avec la commande de
   démarrage `npm start` (et `npm run prisma:migrate deploy` en étape de build/release).
3. Renseignez toutes les variables de `.env.example` dans les paramètres du service.
4. Une fois déployé, exécutez `npm run seed` une fois (via le shell Railway/Render) pour
   créer le compte admin initial.

## Prochaine étape

Ce backend est prêt à être consommé par :
- le site public (conversion en React en cours),
- le back-office admin,
- l'espace client,

qui seront développés dans les étapes suivantes.
