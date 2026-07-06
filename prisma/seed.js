// Crée le premier compte administrateur.
// Usage : npm run seed
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@softwaretechnology.cf';
  const password = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('Un compte admin existe déjà pour cet email :', email);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName: 'Administrateur',
      role: 'ADMIN',
    },
  });

  console.log('Compte administrateur créé avec succès.');
  console.log('  Email          :', email);
  console.log('  Mot de passe   :', password);
  console.log('Pensez à le changer après la première connexion.');
}

main()
  .catch((err) => {
    console.error('Erreur lors du seed :', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
