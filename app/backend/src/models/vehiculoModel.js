// ============================================================================
//  Modelo de Vehículo — acceso a datos de la tabla `vehiculos`.
//  Incluye filtros dinámicos (marca, categoría, estado, rango de precio, año,
//  búsqueda de texto) con SQL parametrizado.
// ============================================================================
const { readQuery, writeQuery } = require('../config/db');

const CAMPOS = 'id, placa, marca, modelo, anio, color, categoria, precio, descripcion, estado, image_url, created_at, updated_at';

/**
 * Lista vehículos aplicando filtros opcionales. Devuelve { items, total }.
 * Lecturas dirigidas al SLAVE.
 */
async function list(filtros = {}) {
  const { q, marca, categoria, estado, precioMin, precioMax, anio, page = 1, limit = 12 } = filtros;

  const where = [];
  const params = [];

  if (q)         { where.push('(marca LIKE ? OR modelo LIKE ? OR placa LIKE ?)'); params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  if (marca)     { where.push('marca = ?');     params.push(marca); }
  if (categoria) { where.push('categoria = ?'); params.push(categoria); }
  if (estado)    { where.push('estado = ?');    params.push(estado); }
  if (anio)      { where.push('anio = ?');       params.push(Number(anio)); }
  if (precioMin != null && precioMin !== '') { where.push('precio >= ?'); params.push(Number(precioMin)); }
  if (precioMax != null && precioMax !== '') { where.push('precio <= ?'); params.push(Number(precioMax)); }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const pageNum  = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(60, Math.max(1, Number(limit) || 12));
  const offset   = (pageNum - 1) * limitNum;

  const totalRows = await readQuery(`SELECT COUNT(*) AS total FROM vehiculos ${whereSql}`, params);
  const total = totalRows[0].total;

  const items = await readQuery(
    `SELECT ${CAMPOS} FROM vehiculos ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limitNum, offset]
  );

  return { items, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) || 1 };
}

async function getById(id) {
  const rows = await readQuery(`SELECT ${CAMPOS} FROM vehiculos WHERE id = ?`, [id]);
  return rows[0] || null;
}

/** Validación a nivel de aplicación del código/placa duplicado. */
async function existsByPlaca(placa, excludeId = null) {
  const rows = excludeId
    ? await readQuery('SELECT id FROM vehiculos WHERE placa = ? AND id <> ? LIMIT 1', [placa, excludeId])
    : await readQuery('SELECT id FROM vehiculos WHERE placa = ? LIMIT 1', [placa]);
  return rows.length > 0;
}

async function create(v) {
  const result = await writeQuery(
    `INSERT INTO vehiculos (placa, marca, modelo, anio, color, categoria, precio, descripcion, estado, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [v.placa, v.marca, v.modelo, v.anio, v.color, v.categoria, v.precio, v.descripcion || null,
     v.estado || 'disponible', v.image_url || null]
  );
  return getById(result.insertId);
}

async function update(id, v) {
  await writeQuery(
    `UPDATE vehiculos
        SET placa = ?, marca = ?, modelo = ?, anio = ?, color = ?, categoria = ?,
            precio = ?, descripcion = ?, estado = ?, image_url = ?
      WHERE id = ?`,
    [v.placa, v.marca, v.modelo, v.anio, v.color, v.categoria, v.precio,
     v.descripcion || null, v.estado, v.image_url || null, id]
  );
  return getById(id);
}

async function remove(id) {
  const result = await writeQuery('DELETE FROM vehiculos WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

/** KPIs para el dashboard admin. */
async function stats() {
  const rows = await readQuery(
    `SELECT
        COUNT(*)                                   AS total,
        SUM(estado = 'disponible')                 AS disponibles,
        SUM(estado = 'reservado')                  AS reservados,
        SUM(estado = 'vendido')                    AS vendidos,
        COALESCE(SUM(CASE WHEN estado='vendido' THEN precio END),0) AS ingresos
       FROM vehiculos`
  );
  const r = rows[0];
  return {
    total: Number(r.total),
    disponibles: Number(r.disponibles),
    reservados: Number(r.reservados),
    vendidos: Number(r.vendidos),
    ingresos: Number(r.ingresos),
  };
}

/** Lista de marcas distintas (para poblar filtros en el frontend). */
async function marcas() {
  const rows = await readQuery('SELECT DISTINCT marca FROM vehiculos ORDER BY marca');
  return rows.map((r) => r.marca);
}

module.exports = { list, getById, existsByPlaca, create, update, remove, stats, marcas };
