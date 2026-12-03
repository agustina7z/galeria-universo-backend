const mongoose = require('mongoose');

// Reutilizar la conexión de MongoDB entre las solicitudes del servidor.
let pendingConnection;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose;
  if (pendingConnection) return pendingConnection;
  if (!process.env.MONGO_URI) {
    const error = new Error('Falta configurar MONGO_URI en el servidor.');
    error.status = 503;
    throw error;
  }

  pendingConnection = mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    maxPoolSize: 5,
    bufferCommands: false,
  });
  try {
    return await pendingConnection;
  } catch (err) {
    // No devolver la cadena de conexión ni credenciales al navegador.
    console.error('Error al conectar con MongoDB:', err.name);
    const error = new Error('No se pudo conectar con la base de datos.');
    error.status = 503;
    throw error;
  } finally {
    pendingConnection = undefined;
  }
}

module.exports = connectDB;
