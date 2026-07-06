const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects
// Public — liste des réalisations publiées, avec filtre optionnel par catégorie.
// Utilisé par la page "Réalisations" du site.
router.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    const where = {
      isPublished: true,
      ...(category ? { category } : {}),
    };
    const projects = await prisma.project.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/admin
// Admin — liste complète, y compris les brouillons non publiés.
router.get('/admin', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
      include: { client: { select: { id: true, fullName: true, organisation: true } } },
    });
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id
// Public — détail d'une réalisation publiée.
router.get('/:id', async (req, res, next) => {
  try {
    const project = await prisma.project.findUnique({ where: { id: req.params.id } });
    if (!project || !project.isPublished) {
      return res.status(404).json({ error: 'Projet introuvable.' });
    }
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// POST /api/projects
// Admin — créer une nouvelle réalisation.
router.post('/', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { title, description, category, sector, imageUrl, status, featured, isPublished, clientId } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ error: 'Titre, description et catégorie requis.' });
    }

    const project = await prisma.project.create({
      data: {
        title,
        description,
        category,
        sector,
        imageUrl,
        status: status || 'EN_COURS',
        featured: !!featured,
        isPublished: isPublished !== false,
        clientId: clientId || null,
        createdById: req.user.id,
      },
    });
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

// PUT /api/projects/:id
// Admin — modifier une réalisation existante.
router.put('/:id', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const allowedFields = ['title', 'description', 'category', 'sector', 'imageUrl', 'status', 'featured', 'isPublished', 'clientId'];
    const data = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) data[field] = req.body[field];
    }

    const project = await prisma.project.update({
      where: { id: req.params.id },
      data,
    });
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:id
// Admin — supprimer une réalisation.
router.delete('/:id', authenticate, requireRole('ADMIN'), async (req, res, next) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
