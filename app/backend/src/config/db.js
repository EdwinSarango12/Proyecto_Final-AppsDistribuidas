// ============================================================================
//  Conexión a la base de datos con SEPARACIÓN LECTURA/ESCRITURA.
//  - writePool -> MASTER : todas las escrituras (INSERT/UPDATE/DELETE).
//  - readPool  -> SLAVE  : lecturas (SELECT), para aprovechar la réplica.
//  Si no hay slave configurado, readPool cae de vuelta al master.
//  Toda la configuración proviene de variables de entorno (nada hardcodeado).
// ============================================================================
const mysql = require('mysql2/promise');

const {
  DB_MASTER_HOST = 'db-master',
  DB_SLAVE_HOST,
  DB_PORT = '3306',
  DB_APP_USER = 'app_user',
  DB_APP_PASSWORD = 'app_pass_2025',
  MYSQL_DATABASE = 'vehiculos_db',
} = process.env;

const baseConfig = {
  port: Number(DB_PORT),
  user: DB_APP_USER,
  password: DB_APP_PASSWORD,
  database: MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
};

// Pool de ESCRITURA -> siempre al master.
const writePool = mysql.createPool({ ...baseConfig, host: DB_MASTER_HOST });

// Pool de LECTURA -> al slave si está definido; si no, al master.
const readPool = DB_SLAVE_HOST
  ? mysql.createPool({ ...baseConfig, host: DB_SLAVE_HOST })
  : writePool;

/**
 * Ejecuta una lectura preferentemente contra el SLAVE.
 * Si el slave falla (aún replicando, caído, etc.) reintenta contra el master
 * para que la aplicación siga siendo resiliente durante la demostración.
 */
async function readQuery(sql, params = []) {
  try {
    const [rows] = await readPool.query(sql, params);
    return rows;
  } catch (err) {
    if (readPool !== writePool) {
      console.warn('[db] Lectura en slave falló, usando master. Motivo:', err.code || err.message);
      const [rows] = await writePool.query(sql, params);
      return rows;
    }
    throw err;
  }
}

/** Ejecuta una escritura contra el MASTER. */
async function writeQuery(sql, params = []) {
  const [result] = await writePool.query(sql, params);
  return result;
}

/**
 * Espera a que el master esté disponible antes de arrancar el servidor.
 * Los contenedores app pueden arrancar antes de que MySQL termine de iniciar.
 */
async function waitForDatabase(retries = 30, delayMs = 3000) {
  for (let intento = 1; intento <= retries; intento++) {
    try {
      const conn = await writePool.getConnection();
      await conn.ping();
      conn.release();
      console.log('[db] Conexión con el master establecida.');
      return;
    } catch (err) {
      console.log(`[db] Master no disponible (intento ${intento}/${retries}): ${err.code || err.message}`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error('[db] No se pudo conectar al master tras varios intentos.');
}

module.exports = { writePool, readPool, readQuery, writeQuery, waitForDatabase };
