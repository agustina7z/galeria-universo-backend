const mongoose = require('mongoose');
const Favorito = require('../models/Favorito');

async function getFavoritos(req, res, next) {
  try {
    res.status(200).json(await Favorito.find().sort({ fecha: -1 }));
  } catch (err) { next(err); }
}

async function addFavorito(req, res, next) {
  try {
    const { termino, datos } = req.body || {};
    if (typeof termino !== 'string' || !termino.trim()) {
      return res.status(400).json({ error: 'El término es obligatorio' });
    }
    const existe = await Favorito.findOne({ termino: termino.trim() });
    if (existe) {
      return res.status(409).json({ error: 'Ya está en favoritos' });
    }
    const nuevo = await Favorito.create({ termino, datos });
    res.status(201).json(nuevo);
  } catch (err) { next(err); }
}

async function deleteFavorito(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const borrado = await Favorito.findByIdAndDelete(id);
    if (!borrado) {
      return res.status(404).json({ error: 'Favorito no encontrado' });
    }
    res.status(200).json({ mensaje: 'Favorito eliminado' });
  } catch (err) { next(err); }
}

module.exports = { getFavoritos, addFavorito, deleteFavorito };
