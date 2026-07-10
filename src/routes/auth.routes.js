const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { signToken } = require('../utils/jwt');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login
// Connexion — utilisé à la fois par le back-office admin et l'espace client.
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Identifiants invalides.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Identifiants invalides.' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
// Retourne l'utilisateur actuellement connecté (utile pour restaurer la session côté front).
router.get('/me', authenticate, (req, res) => {
  const { id, email, role, fullName, organisation } = req.user;
  res.json({ id, email, role, fullName, organisation });
});

// POST /api/auth/register
// Réservé aux admins : création de comptes clients (ou d'autres admins) depuis le back-office.
router.post('/register', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { email, password, fullName, organisation, phone, role } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, mot de passe et nom complet requis.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Un compte existe déjà avec cet email.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        organisation,
        phone,
        role: role === 'ADMIN' ? 'ADMIN' : 'CLIENT',
      },
    });

    res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/clients
// Admin — liste des comptes clients, utilisée pour rattacher une réalisation à un client.
router.get('/clients', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const clients = await prisma.user.findMany({
      where: { role: 'CLIENT' },
      select: { id: true, fullName: true, email: true, organisation: true, isActive: true, createdAt: true },
      orderBy: { fullName: 'asc' },
    });
    res.json(clients);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
