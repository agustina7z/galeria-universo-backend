const router = require('express').Router();
const auth = require('../middleware/auth');
const c = require('../controllers/favoritos.controller');

router.get('/', auth, c.getFavoritos);
router.post('/', auth, c.addFavorito);
router.delete('/:id', auth, c.deleteFavorito);

module.exports = router;