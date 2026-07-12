// ============================================================================
//  Modelo de Usuario — acceso a datos de la tabla `usuarios`.
//  Lecturas -> slave (readQuery), escrituras -> master (writeQuery).
//  SQL siempre parametrizado (evita inyección).
// ============================================================================
const { readQuery, writeQuery } = require('../config/db');

async function findByLogin(login) {
  // login puede ser username o email.
  const rows = await readQuery(
    `SELECT id, nombre, email, username, password_hash, rol
       FROM usuarios
      WHERE username = ? OR email = ?
      LIMIT 1`,
    [login, login]
  );
  return rows[0] || null;
}

async function findById(id) {
  const rows = await readQuery(
    `SELECT id, nombre, email, username, rol, created_at FROM usuarios WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function existsByEmailOrUsername(email, username) {
  const rows = await readQuery(
    `SELECT id FROM usuarios WHERE email = ? OR username = ? LIMIT 1`,
    [email, username]
  );
  return rows.length > 0;
}

async function create({ nombre, email, username, passwordHash, rol = 'cliente' }) {
  const result = await writeQuery(
    `INSERT INTO usuarios (nombre, email, username, password_hash, rol)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre, email, username, passwordHash, rol]
  );
  return { id: result.insertId, nombre, email, username, rol };
}

module.exports = { findByLogin, findById, existsByEmailOrUsername, create };
