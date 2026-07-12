#!/bin/bash
# ============================================================================
#  Configura la replicación MASTER -> SLAVE de forma automática e idempotente.
#  Lo ejecuta el servicio de un solo uso "db-replica-setup" del docker-compose,
#  una vez que master y slave están saludables. No requiere pasos manuales.
#
#  Usa GTID (SOURCE_AUTO_POSITION=1): el slave, con gtid_executed vacío,
#  solicita al master TODAS las transacciones desde el inicio (esquema, datos
#  semilla y DML posterior), sin necesidad de indicar archivo/posición binlog.
# ============================================================================
set -euo pipefail

MASTER_HOST="${DB_MASTER_HOST:-db-master}"
SLAVE_HOST="${DB_SLAVE_HOST:-db-slave}"
DB_PORT="${DB_PORT:-3306}"
ROOT_PW="${MYSQL_ROOT_PASSWORD:?falta MYSQL_ROOT_PASSWORD}"
REPL_USER="${REPL_USER:-repl_user}"
REPL_PASSWORD="${REPL_PASSWORD:-repl_pass_2025}"

echo "==> Esperando a que el MASTER (${MASTER_HOST}) acepte conexiones..."
until mysqladmin ping -h "${MASTER_HOST}" -P "${DB_PORT}" -uroot -p"${ROOT_PW}" --silent 2>/dev/null; do
  sleep 3; echo "   ...master aún no disponible, reintentando";
done
echo "==> Master listo."

echo "==> Esperando a que el SLAVE (${SLAVE_HOST}) acepte conexiones..."
until mysqladmin ping -h "${SLAVE_HOST}" -P "${DB_PORT}" -uroot -p"${ROOT_PW}" --silent 2>/dev/null; do
  sleep 3; echo "   ...slave aún no disponible, reintentando";
done
echo "==> Slave listo."

# Comprobar si la replicación ya está corriendo (idempotencia: no reconfigurar).
IO_RUNNING=$(mysql -h "${SLAVE_HOST}" -P "${DB_PORT}" -uroot -p"${ROOT_PW}" -N -s \
  -e "SHOW REPLICA STATUS\G" 2>/dev/null | grep -c "Replica_IO_Running: Yes" || true)

if [ "${IO_RUNNING}" -ge 1 ]; then
  echo "==> La replicación ya estaba activa. Nada que hacer."
  exit 0
fi

echo "==> Configurando el SLAVE para replicar desde el MASTER..."
mysql -h "${SLAVE_HOST}" -P "${DB_PORT}" -uroot -p"${ROOT_PW}" <<-SQL
  STOP REPLICA;
  RESET REPLICA ALL;
  CHANGE REPLICATION SOURCE TO
    SOURCE_HOST='${MASTER_HOST}',
    SOURCE_PORT=${DB_PORT},
    SOURCE_USER='${REPL_USER}',
    SOURCE_PASSWORD='${REPL_PASSWORD}',
    SOURCE_AUTO_POSITION=1,
    SOURCE_CONNECT_RETRY=10;
  START REPLICA;
SQL

echo "==> Esperando a que la replicación se estabilice..."
sleep 5

echo "==> Estado de la replicación (SHOW REPLICA STATUS):"
mysql -h "${SLAVE_HOST}" -P "${DB_PORT}" -uroot -p"${ROOT_PW}" -e "SHOW REPLICA STATUS\G" \
  | grep -E "Replica_IO_Running|Replica_SQL_Running|Last_IO_Error|Last_SQL_Error|Seconds_Behind_Source" || true

echo "==> Replicación configurada."
