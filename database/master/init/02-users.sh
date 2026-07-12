#!/bin/bash
# ============================================================================
#  Creación de usuarios de aplicación y de replicación en el MASTER.
#  Es un .sh (no .sql) para poder leer las credenciales desde variables de
#  entorno y NO tenerlas hardcodeadas. Se ejecuta en la primera init del master
#  y, gracias al binlog+GTID, estas sentencias se replican también al slave.
#
#  Se usa el plugin mysql_native_password para ambos usuarios: evita la
#  negociación RSA/SSL que exige caching_sha2_password (plugin por defecto en
#  MySQL 8) tanto para el driver Node (mysql2) como para el hilo de replicación.
# ============================================================================
set -euo pipefail

DB_APP_USER="${DB_APP_USER:-app_user}"
DB_APP_PASSWORD="${DB_APP_PASSWORD:-app_pass_2025}"
REPL_USER="${REPL_USER:-repl_user}"
REPL_PASSWORD="${REPL_PASSWORD:-repl_pass_2025}"
MYSQL_DATABASE="${MYSQL_DATABASE:-vehiculos_db}"

echo "[init] Creando usuarios app='${DB_APP_USER}' y replicación='${REPL_USER}'..."

mysql --protocol=socket -uroot -p"${MYSQL_ROOT_PASSWORD}" <<-SQL
  -- Usuario de la aplicación: lee/escribe la base de negocio desde los nodos app.
  CREATE USER IF NOT EXISTS '${DB_APP_USER}'@'%'
    IDENTIFIED WITH mysql_native_password BY '${DB_APP_PASSWORD}';
  GRANT SELECT, INSERT, UPDATE, DELETE
    ON \`${MYSQL_DATABASE}\`.* TO '${DB_APP_USER}'@'%';

  -- Usuario de replicación: lo usa el SLAVE para leer el binlog del master.
  CREATE USER IF NOT EXISTS '${REPL_USER}'@'%'
    IDENTIFIED WITH mysql_native_password BY '${REPL_PASSWORD}';
  GRANT REPLICATION SLAVE ON *.* TO '${REPL_USER}'@'%';

  FLUSH PRIVILEGES;
SQL

echo "[init] Usuarios creados correctamente."
