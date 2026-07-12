// ============================================================================
//  Modelo de Carrito / Reservas — tabla `carritos` y `reservas`.
//  La operación reservar/comprar cambia el estado del vehículo de forma
//  TRANSACCIONAL en el master (SELECT ... FOR UPDATE) para evitar que dos
//  usuarios reserven el mismo vehículo simultáneamente (consistencia global).
// ============================================================================
const { readQuery, writeQuery, writePool } = require('../config/db');

// ---- Carrito ----------------------------------------------------------------
async function addToCart(usuarioId, vehiculoId) {
  await writeQuery(
    `INSERT INTO carritos (usuario_id, vehiculo_id) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE created_at = created_at`,
    [usuarioId, vehiculoId]
  );
}

async function removeFromCart(usuarioId, vehiculoId) {
  await writeQuery('DELETE FROM carritos WHERE usuario_id = ? AND vehiculo_id = ?', [usuarioId, vehiculoId]);
}

async function getCart(usuarioId) {
  return readQuery(
    `SELECT v.id, v.placa, v.marca, v.modelo, v.anio, v.color, v.categoria,
            v.precio, v.estado, v.image_url
       FROM carritos c
       JOIN vehiculos v ON v.id = c.vehiculo_id
      WHERE c.usuario_id = ?
      ORDER BY c.created_at DESC`,
    [usuarioId]
  );
}

async function clearCart(usuarioId, conn) {
  const runner = conn || writePool;
  await runner.query('DELETE FROM carritos WHERE usuario_id = ?', [usuarioId]);
}

// ---- Reserva / Compra (transaccional) --------------------------------------
/**
 * Cambia el estado de un vehículo a 'reservado' (tipo=reserva) o 'vendido'
 * (tipo=compra) sólo si está 'disponible'. Devuelve un objeto resultado.
 */
async function operar(usuarioId, vehiculoId, tipo) {
  const nuevoEstado = tipo === 'compra' ? 'vendido' : 'reservado';
  const conn = await writePool.getConnection();
  try {
    await conn.beginTransaction();

    // Bloquea la fila del vehículo hasta terminar la transacción.
    const [rows] = await conn.query(
      'SELECT id, precio, estado FROM vehiculos WHERE id = ? FOR UPDATE',
      [vehiculoId]
    );
    const vehiculo = rows[0];

    if (!vehiculo) {
      await conn.rollback();
      return { ok: false, code: 404, msg: 'Vehículo no encontrado' };
    }
    if (vehiculo.estado !== 'disponible') {
      await conn.rollback();
      return { ok: false, code: 409, msg: `El vehículo ya está ${vehiculo.estado}` };
    }

    await conn.query('UPDATE vehiculos SET estado = ? WHERE id = ?', [nuevoEstado, vehiculoId]);
    await conn.query(
      'INSERT INTO reservas (usuario_id, vehiculo_id, tipo, estado, monto) VALUES (?, ?, ?, ?, ?)',
      [usuarioId, vehiculoId, tipo, tipo === 'compra' ? 'completada' : 'activa', vehiculo.precio]
    );
    // Quita el vehículo del carrito del usuario si estaba ahí.
    await conn.query('DELETE FROM carritos WHERE usuario_id = ? AND vehiculo_id = ?', [usuarioId, vehiculoId]);

    await conn.commit();
    return { ok: true, estado: nuevoEstado, monto: Number(vehiculo.precio) };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function listReservas(usuarioId = null) {
  if (usuarioId) {
    return readQuery(
      `SELECT r.id, r.tipo, r.estado, r.monto, r.created_at,
              v.placa, v.marca, v.modelo
         FROM reservas r JOIN vehiculos v ON v.id = r.vehiculo_id
        WHERE r.usuario_id = ? ORDER BY r.created_at DESC`,
      [usuarioId]
    );
  }
  return readQuery(
    `SELECT r.id, r.tipo, r.estado, r.monto, r.created_at,
            u.username, v.placa, v.marca, v.modelo
       FROM reservas r
       JOIN vehiculos v ON v.id = r.vehiculo_id
       JOIN usuarios  u ON u.id = r.usuario_id
      ORDER BY r.created_at DESC LIMIT 100`
  );
}

module.exports = { addToCart, removeFromCart, getCart, clearCart, operar, listReservas };
