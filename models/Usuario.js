const { Schema, model } = require('mongoose');

const usuarioSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true } // se guarda hasheada
});

module.exports = model('Usuario', usuarioSchema);



