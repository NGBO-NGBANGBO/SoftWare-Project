// Gestionnaire d'erreurs centralisé — toute erreur passée à next(err)
// dans les routes atterrit ici avec une réponse JSON cohérente.
function errorHandler(err, req, res, next) {
  console.error(err);

  // Erreur Prisma : enregistrement introuvable
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Ressource introuvable.' });
  }
  // Erreur Prisma : contrainte unique violée (ex: email déjà utilisé)
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Cette valeur existe déjà.' });
  }

  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Erreur serveur.' });
}

module.exports = errorHandler;
