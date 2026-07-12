// ============================================================================
//  Bootstrap de datos: garantiza que existan los usuarios por defecto
//  (admin y cliente) con contraseñas hasheadas con bcrypt.
//  Se ejecuta al arrancar el backend. Es idempotente y a prueba de carreras
//  (los 3 nodos arrancan a la vez) gracias a INSERT ... ON DUPLICATE KEY UPDATE.
//  Las escrituras van al master, por lo que se replican al slave.
// ============================================================================
const bcrypt = require('bcryptjs');
const { writeQuery } = require('./db');

const USUARIOS_SEED = [
  { nombre: 'Administrador', email: 'admin@vehiculos.com',   username: 'admin',   password: 'admin123',   rol: 'admin' },
  { nombre: 'Cliente Demo',  email: 'cliente@vehiculos.com', username: 'cliente', password: 'cliente123', rol: 'cliente' },
];

async function seedUsuarios() {
  for (const u of USUARIOS_SEED) {
    const hash = await bcrypt.hash(u.password, 10);
    // ON DUPLICATE KEY: si el email/username ya existe (otro nodo lo creó),
    // no rompe; simplemente conserva el registro. Seguro ante concurrencia.
    await writeQuery(
      `INSERT INTO usuarios (nombre, email, username, password_hash, rol)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE nombre = VALUES(nombre)`,
      [u.nombre, u.email, u.username, hash, u.rol]
    );
  }
  console.log('[bootstrap] Usuarios por defecto verificados (admin / cliente).');
}

module.exports = { seedUsuarios };
