// ============================================================================
//  Middleware de autorización por rol. Debe usarse DESPUÉS de authRequired.
//  Ej: router.post('/', authRequired, requireRole('admin'), controller.crear)
// ============================================================================
function requireRole(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado' });
    }
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No autorizado para esta operación' });
    }
    next();
  };
}

module.exports = { requireRole };
