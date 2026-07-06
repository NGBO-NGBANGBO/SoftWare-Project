const { PrismaClient } = require('@prisma/client');

// Instance unique du client Prisma, réutilisée dans toute l'application
// (évite d'ouvrir une nouvelle connexion à la base à chaque import).
const prisma = new PrismaClient();

module.exports = prisma;
