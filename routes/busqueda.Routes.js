const express = require('express'); 
const router = express.Router(); 
const { realizarBusqueda, obtenerHistorial, obtenerImagen } = require('../controllers/busqueda.Controller');

router.get('/buscar', realizarBusqueda); 
router.get('/historial', obtenerHistorial); 
router.get('/imagen', obtenerImagen);

module.exports = router;
