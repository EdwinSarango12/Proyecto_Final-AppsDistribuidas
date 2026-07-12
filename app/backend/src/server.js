// ============================================================================
//  Punto de entrada del nodo app.
//  - Expone la API REST en /api/...
//  - Sirve el build estático del frontend (SPA) con fallback de rutas.
//  - /health devuelve el NODE_ID para verificar el balanceo de NGINX.
// ============================================================================
const path = require('path');
const express = require('express');
const cors = require('cors');

const { waitForDatabase } = require('./config/db');
const { seedUsuarios } = require('./config/bootstrap');
const authRoutes = require('./routes/authRoutes');
const vehiculoRoutes = require('./routes/vehiculoRoutes');
const reservaRoutes = require('./routes/reservaRoutes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();
const PORT = Number(process.env.APP_PORT || 3000);
const NODE_ID = process.env.NODE_ID || 'nodo-desconocido';

app.use(cors());
app.use(express.json());

// Log simple de cada petición (útil para ver el reparto entre nodos).
app.use((req, _res, next) => {
  console.log(`[${NODE_ID}] ${req.method} ${req.url}`);
  next();
});

// ---- Endpoint de salud (identifica el nodo que respondió) ----
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', node: NODE_ID, timestamp: new Date().toISOString() });
});
// También accesible bajo /api para conveniencia del frontend.
app.get('/api/health', (_req, res) => res.json({ status: 'ok', node: NODE_ID }));

// ---- API REST ----
app.use('/api/auth', authRoutes);
app.use('/api/vehiculos', vehiculoRoutes);
app.use('/api/reservas', reservaRoutes);

// 404 para rutas de API inexistentes.
app.use('/api', notFound);

// ---- Servir el frontend compilado (SPA) ----
const FRONTEND_DIR = path.join(__dirname, '..', 'public');
app.use(express.static(FRONTEND_DIR));
// Fallback: cualquier ruta no-API devuelve index.html (React Router).
app.get('*', (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// ---- Manejo de errores central ----
app.use(errorHandler);

// ---- Arranque ----
async function start() {
  try {
    await waitForDatabase();
    await seedUsuarios();
  } catch (err) {
    console.error('[server] Error inicializando la base de datos:', err.message);
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`[${NODE_ID}] API + frontend escuchando en el puerto ${PORT}`);
  });
}

start();
