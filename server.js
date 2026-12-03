require('dotenv').config({ quiet: true });
const { createApp } = require('./app');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const server = createApp().listen(port, host, () => {
  console.log(`Servidor escuchando en ${host}:${port}`);
  console.log('MongoDB se conecta cuando se solicita una operación de la API.');
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `El puerto ${port} está ocupado. Cerrá el otro servidor o cambiá PORT en .env.` : error.message);
  process.exitCode = 1;
});
