const { verifyToken } = require('../utils/jwt');
const prisma = require('../lib/prisma');

// Vérifie le token JWT envoyé dans l'en-tête Authorization: Bearer <token>
// et attache l'utilisateur correspondant à req.user.
async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentification requise.' });
  }

  const token = header.slice(7);
  try {
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Session invalide.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide ou expiré.' });
  }
}

// Restreint l'accès à une route à certains rôles.
// Usage : router.post('/x', authenticate, requireRole('ADMIN'), handler)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès refusé.' });
    }
    next();
  };
}

module.exports = { authenticate, requireRole };
