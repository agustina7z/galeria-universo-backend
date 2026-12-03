const { Schema, model } = require('mongoose');

const favoritoSchema = new Schema({
  termino: { type: String, required: true, trim: true },
  datos: { type: Object },
  fecha: { type: Date, default: Date.now }
});

module.exports = model('Favorito', favoritoSchema);