require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/auth.routes');
const projectsRoutes = require('./routes/projects.routes');
const messagesRoutes = require('./routes/messages.routes');
const clientRoutes = require('./routes/client.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
// CORS_ORIGIN accepte une ou plusieurs URLs séparées par des virgules
// (ex: "http://localhost:5173,http://localhost:5174" pour le site public + l'admin).
const allowedOrigins = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origine non autorisée par la politique CORS."));
    },
  })
);
app.use(express.json());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Vérification rapide que l'API tourne (utile pour Railway/Render health checks)
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api', messagesRoutes); // expose /api/contact, /api/messages, /api/messages/:id
app.use('/api/client', clientRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route introuvable.' }));
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`API SOFT & WARE TECHNOLOGY démarrée sur http://localhost:${PORT}`);
});

module.exports = app;
