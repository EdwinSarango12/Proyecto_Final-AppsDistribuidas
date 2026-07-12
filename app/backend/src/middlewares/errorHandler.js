// ============================================================================
//  Manejo centralizado de errores. Traduce errores conocidos de MySQL a
//  códigos HTTP correctos (ej: placa duplicada -> 409).
// ============================================================================
function notFound(req, res) {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[error]', err.code || '', err.message);

  // Violación de restricción UNIQUE (ej: placa duplicada) -> conflicto 409.
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Registro duplicado (código/placa ya existe)' });
  }
  // Violación de clave foránea.
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({ error: 'Referencia inválida entre registros' });
  }

  const status = err.status || 500;
  res.status(status).json({ error: err.publicMessage || 'Error interno del servidor' });
}

module.exports = { notFound, errorHandler };
