#!/bin/bash
# ============================================================================
#  Comprueba el BALANCEO POR PESOS de NGINX.
#  Golpea el endpoint /health a través del balanceador N veces y cuenta
#  cuántas respuestas atendió cada nodo (NODE_ID). Con pesos 3:2:1 se espera
#  aproximadamente esa proporción de respuestas por nodo.
#
#  Uso:  bash scripts/count-nodes.sh [N] [URL]
#        N   = número de peticiones (default 120)
#        URL = base del balanceador (default http://localhost:80)
# ============================================================================
set -euo pipefail

N="${1:-120}"
BASE="${2:-http://localhost:80}"

echo "==> Enviando ${N} peticiones a ${BASE}/health ..."
declare -A counts

for _ in $(seq 1 "${N}"); do
  # /health devuelve JSON: {"status":"ok","node":"nodo1", ...}
  node=$(curl -s "${BASE}/health" | sed -n 's/.*"node":"\([^"]*\)".*/\1/p')
  [ -z "${node}" ] && node="desconocido"
  counts["${node}"]=$(( ${counts["${node}"]:-0} + 1 ))
done

echo ""
echo "==> Distribución de respuestas por nodo (peso esperado 3:2:1):"
for node in $(echo "${!counts[@]}" | tr ' ' '\n' | sort); do
  c=${counts[$node]}
  pct=$(awk "BEGIN{printf \"%.1f\", ($c/${N})*100}")
  printf "   %-12s %4d  (%s%%)\n" "${node}" "${c}" "${pct}"
done
