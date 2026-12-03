const express = require('express');
const path = require('node:path');
const fs = require('node:fs');
const connectDB = require('./config/db');
const busqueda = require('./controllers/busqueda.Controller');

function createApp({ connectDatabase = connectDB } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  const database = async (_req, _res, next) => {
    try { await connectDatabase(); next(); }
    catch (error) { next(error); }
  };

  app.get('/api/estado', database, (_req, res) => res.json({ estado: 'ok', baseDeDatos: 'conectada' }));
  app.use('/api/auth', database, require('./routes/auth.routes'));
  app.get('/api/buscar', database, busqueda.realizarBusqueda);
  app.get('/api/historial', database, busqueda.obtenerHistorial);
  app.get('/api/imagen', busqueda.obtenerImagen);
  app.use('/api/favoritos', database, require('./routes/favoritos.routes'));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

  // npm run build genera dist; npm start sirve frontend y API desde el mismo puerto.
  const dist = path.join(__dirname, 'dist');
  app.use(express.static(dist));
  app.get('/{*page}', (_req, res) => {
    const index = path.join(dist, 'index.html');
    if (fs.existsSync(index)) return res.sendFile(index);
    res.status(404).send('En desarrollo, abrí http://127.0.0.1:5173. Para usar npm start, ejecutá npm run build primero.');
  });
  app.use((error, _req, res, _next) => {
    const status = error.status || 500;
    if (status >= 500) console.error('Error de API:', error.name);
    const message = error.type === 'entity.parse.failed' ? 'El cuerpo debe contener JSON válido'
      : error.status ? error.message : 'Error interno del servidor';
    res.status(status).json({ error: message });
  });
  return app;
}
module.exports = { createApp };
