// ============================================================================
//  Controlador de Vehículos — CRUD + filtros + estadísticas.
//  Validación de placa duplicada a nivel de aplicación (409) además de la
//  restricción UNIQUE en la BD (doble validación).
// ============================================================================
const vehiculoModel = require('../models/vehiculoModel');

const CATEGORIAS = ['sedan', 'suv', 'camioneta', 'hatchback', 'deportivo', 'motocicleta'];
const ESTADOS = ['disponible', 'reservado', 'vendido'];

function validarVehiculo(body, { parcial = false } = {}) {
  const errores = [];
  const v = {};
  const req = (campo) => body[campo] !== undefined && body[campo] !== null && body[campo] !== '';

  if (!parcial || req('placa'))     { if (!req('placa')) errores.push('placa requerida'); else v.placa = String(body.placa).trim().toUpperCase(); }
  if (!parcial || req('marca'))     { if (!req('marca')) errores.push('marca requerida'); else v.marca = String(body.marca).trim(); }
  if (!parcial || req('modelo'))    { if (!req('modelo')) errores.push('modelo requerido'); else v.modelo = String(body.modelo).trim(); }
  if (!parcial || req('anio')) {
    const anio = Number(body.anio);
    if (!anio || anio < 1950 || anio > 2100) errores.push('año inválido');
    else v.anio = anio;
  }
  if (!parcial || req('color'))     { if (!req('color')) errores.push('color requerido'); else v.color = String(body.color).trim(); }
  if (!parcial || req('categoria')) {
    if (!CATEGORIAS.includes(body.categoria)) errores.push(`categoría inválida (${CATEGORIAS.join(', ')})`);
    else v.categoria = body.categoria;
  }
  if (!parcial || req('precio')) {
    const precio = Number(body.precio);
    if (isNaN(precio) || precio < 0) errores.push('precio inválido');
    else v.precio = precio;
  }
  if (req('estado')) {
    if (!ESTADOS.includes(body.estado)) errores.push(`estado inválido (${ESTADOS.join(', ')})`);
    else v.estado = body.estado;
  }
  if (req('descripcion')) v.descripcion = String(body.descripcion).trim();
  if (req('image_url'))   v.image_url = String(body.image_url).trim();

  return { errores, v };
}

async function listar(req, res, next) {
  try {
    const data = await vehiculoModel.list(req.query);
    res.json(data);
  } catch (err) { next(err); }
}

async function obtener(req, res, next) {
  try {
    const vehiculo = await vehiculoModel.getById(req.params.id);
    if (!vehiculo) return res.status(404).json({ error: 'Vehículo no encontrado' });
    res.json(vehiculo);
  } catch (err) { next(err); }
}

async function crear(req, res, next) {
  try {
    const { errores, v } = validarVehiculo(req.body);
    if (errores.length) return res.status(400).json({ error: 'Datos inválidos', detalles: errores });

    // Doble validación: comprobación previa a nivel de aplicación.
    if (await vehiculoModel.existsByPlaca(v.placa)) {
      return res.status(409).json({ error: `La placa/código '${v.placa}' ya está registrado` });
    }

    const creado = await vehiculoModel.create(v); // La BD también protege con UNIQUE.
    res.status(201).json(creado);
  } catch (err) { next(err); }
}

async function actualizar(req, res, next) {
  try {
    const actual = await vehiculoModel.getById(req.params.id);
    if (!actual) return res.status(404).json({ error: 'Vehículo no encontrado' });

    const { errores, v } = validarVehiculo(req.body, { parcial: true });
    if (errores.length) return res.status(400).json({ error: 'Datos inválidos', detalles: errores });

    if (v.placa && await vehiculoModel.existsByPlaca(v.placa, actual.id)) {
      return res.status(409).json({ error: `La placa/código '${v.placa}' pertenece a otro vehículo` });
    }

    const fusion = { ...actual, ...v }; // merge para permitir edición parcial
    const actualizado = await vehiculoModel.update(actual.id, fusion);
    res.json(actualizado);
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    const ok = await vehiculoModel.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Vehículo no encontrado' });
    res.json({ mensaje: 'Vehículo eliminado' });
  } catch (err) { next(err); }
}

async function estadisticas(req, res, next) {
  try {
    res.json(await vehiculoModel.stats());
  } catch (err) { next(err); }
}

async function marcas(req, res, next) {
  try {
    res.json(await vehiculoModel.marcas());
  } catch (err) { next(err); }
}

module.exports = { listar, obtener, crear, actualizar, eliminar, estadisticas, marcas };
