const { Router } = require('express');
const vehiculoController = require('../controllers/vehiculoController');
const { authRequired } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/role');

const router = Router();

// --- Público (catálogo, disponibilidad en tiempo real) ---
router.get('/', vehiculoController.listar);
router.get('/marcas', vehiculoController.marcas);
router.get('/stats', authRequired, requireRole('admin'), vehiculoController.estadisticas);
router.get('/:id', vehiculoController.obtener);

// --- Sólo administrador (CRUD) ---
router.post('/',        authRequired, requireRole('admin'), vehiculoController.crear);
router.put('/:id',      authRequired, requireRole('admin'), vehiculoController.actualizar);
router.delete('/:id',   authRequired, requireRole('admin'), vehiculoController.eliminar);

module.exports = router;
