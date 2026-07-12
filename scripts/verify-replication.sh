#!/bin/bash
# ============================================================================
#  Verifica el estado de la replicación en el SLAVE.
#  Uso (desde el host, con el stack levantado):
#     docker compose exec db-slave bash /scripts/verify-replication.sh
#  o simplemente:
#     bash scripts/verify-replication.sh   (si mysql-client está instalado)
# ============================================================================
set -euo pipefail

SLAVE_HOST="${DB_SLAVE_HOST:-db-slave}"
DB_PORT="${DB_PORT:-3306}"
ROOT_PW="${MYSQL_ROOT_PASSWORD:-rootpass_2025}"

echo "=== SHOW REPLICA STATUS (campos clave) ==="
STATUS=$(mysql -h "${SLAVE_HOST}" -P "${DB_PORT}" -uroot -p"${ROOT_PW}" -e "SHOW REPLICA STATUS\G")

echo "${STATUS}" | grep -E \
  "Replica_IO_Running|Replica_SQL_Running|Seconds_Behind_Source|Retrieved_Gtid_Set|Executed_Gtid_Set|Last_IO_Error|Last_SQL_Error"

IO=$(echo "${STATUS}"  | grep "Replica_IO_Running:"  | awk '{print $2}')
SQLR=$(echo "${STATUS}" | grep "Replica_SQL_Running:" | awk '{print $2}')

echo ""
if [ "${IO}" = "Yes" ] && [ "${SQLR}" = "Yes" ]; then
  echo "✅ REPLICACIÓN OK  (IO=${IO}, SQL=${SQLR})"
  exit 0
else
  echo "❌ REPLICACIÓN CON PROBLEMAS  (IO=${IO}, SQL=${SQLR})"
  exit 1
fi
