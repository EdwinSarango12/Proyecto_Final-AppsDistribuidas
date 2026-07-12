const { Router } = require('express');
const reservaController = require('../controllers/reservaController');
const { authRequired } = require('../middlewares/auth');

const router = Router();

// Todas requieren sesión iniciada.
router.use(authRequired);

router.get('/carrito', reservaController.verCarrito);
router.post('/carrito', reservaController.agregarCarrito);
router.delete('/carrito/:vehiculoId', reservaController.quitarCarrito);

router.post('/reservar', reservaController.reservar);
router.post('/comprar', reservaController.comprar);
router.get('/', reservaController.misReservas);

module.exports = router;
