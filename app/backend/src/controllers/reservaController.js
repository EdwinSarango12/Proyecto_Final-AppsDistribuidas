// ============================================================================
//  Controlador de Carrito y Reservas/Compras.
//  reservar/comprar delega en el modelo transaccional (consistencia global).
// ============================================================================
const reservaModel = require('../models/reservaModel');
const vehiculoModel = require('../models/vehiculoModel');

async function verCarrito(req, res, next) {
  try {
    const items = await reservaModel.getCart(req.user.id);
    const total = items.reduce((s, i) => s + Number(i.precio), 0);
    res.json({ items, total });
  } catch (err) { next(err); }
}

async function agregarCarrito(req, res, next) {
  try {
    const vehiculoId = Number(req.body.vehiculoId);
    if (!vehiculoId) return res.status(400).json({ error: 'vehiculoId requerido' });

    const vehiculo = await vehiculoModel.getById(vehiculoId);
    if (!vehiculo) return res.status(404).json({ error: 'Vehículo no encontrado' });

    await reservaModel.addToCart(req.user.id, vehiculoId);
    res.status(201).json({ mensaje: 'Agregado al carrito' });
  } catch (err) { next(err); }
}

async function quitarCarrito(req, res, next) {
  try {
    await reservaModel.removeFromCart(req.user.id, Number(req.params.vehiculoId));
    res.json({ mensaje: 'Eliminado del carrito' });
  } catch (err) { next(err); }
}

// tipo: 'reserva' | 'compra'
function operacion(tipo) {
  return async (req, res, next) => {
    try {
      const vehiculoId = Number(req.body.vehiculoId || req.params.vehiculoId);
      if (!vehiculoId) return res.status(400).json({ error: 'vehiculoId requerido' });

      const r = await reservaModel.operar(req.user.id, vehiculoId, tipo);
      if (!r.ok) return res.status(r.code).json({ error: r.msg });

      res.status(201).json({
        mensaje: tipo === 'compra' ? 'Compra realizada' : 'Vehículo reservado',
        estado: r.estado,
        monto: r.monto,
      });
    } catch (err) { next(err); }
  };
}

async function misReservas(req, res, next) {
  try {
    // El admin ve todas; el cliente sólo las suyas.
    const usuarioId = req.user.rol === 'admin' ? null : req.user.id;
    res.json(await reservaModel.listReservas(usuarioId));
  } catch (err) { next(err); }
}

module.exports = {
  verCarrito,
  agregarCarrito,
  quitarCarrito,
  reservar: operacion('reserva'),
  comprar: operacion('compra'),
  misReservas,
};
