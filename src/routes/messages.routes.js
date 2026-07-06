const express = require('express');
const rateLimit = require('express-rate-limit');
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');
const { sendContactNotification } = require('../utils/mailer');

const router = express.Router();

// Anti-spam basique : 5 soumissions max par 15 minutes et par IP.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Trop de messages envoyés depuis cette adresse. Réessayez plus tard.' },
});

// POST /api/contact
// Public — soumission du formulaire de contact du site.
// Le message est stocké en base ET une notification email est envoyée à l'équipe.
router.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const { name, email, organisation, service, content } = req.body;
    if (!name || !email || !content) {
      return res.status(400).json({ error: 'Nom, email et message requis.' });
    }

    const message = await prisma.message.create({
      data: { name, email, organisation, service, content },
    });

    // L'envoi d'email ne doit jamais faire échouer la requête :
    // le message est déjà en sécurité en base même si le mail échoue.
    sendContactNotification(message).catch((err) =>
      console.error('[mailer] Échec de l\'envoi de notification :', err.message)
    );

    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// GET /api/messages
// Admin — boîte de réception des messages, avec filtres optionnels.
router.get('/messages', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { isRead, isArchived } = req.query;
    const where = {};
    if (isRead !== undefined) where.isRead = isRead === 'true';
    if (isArchived !== undefined) where.isArchived = isArchived === 'true';

    const messages = await prisma.message.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    res.json(messages);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/messages/:id
// Admin — marquer un message comme lu et/ou l'archiver.
router.patch('/messages/:id', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { isRead, isArchived } = req.body;
    const data = {};
    if (isRead !== undefined) data.isRead = isRead;
    if (isArchived !== undefined) data.isArchived = isArchived;

    const message = await prisma.message.update({
      where: { id: req.params.id },
      data,
    });
    res.json(message);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
