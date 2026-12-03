const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(503).json({ error: 'Falta configurar JWT_SECRET en el servidor.' });
    }

    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() });
    const ok = usuario && await bcrypt.compare(password, usuario.password);
    if (!ok) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = jwt.sign({ id: usuario._id }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.status(200).json({ token, email: usuario.email });
  } catch (err) {
    next(err);
  }
}

module.exports = { login };
