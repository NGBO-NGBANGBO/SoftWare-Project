const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/client/mes-projets
// Client connecté — liste des projets qui lui sont rattachés,
// pour suivre leur avancement (statut EN_ATTENTE / EN_COURS / TERMINE...).
router.get('/mes-projets', authenticate, requireRole('CLIENT'), async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { clientId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
