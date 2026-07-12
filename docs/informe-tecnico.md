# Informe Técnico — Sistema de Gestión de Vehículos (Distribuido)

**Asignatura:** Aplicaciones Distribuidas
**Proyecto:** AutoDistribuido — catálogo/venta de vehículos, distribuido y contenerizado
**Despliegue:** `docker compose up --build`

---

## 1. Arquitectura implementada

El sistema sigue una arquitectura de **N capas distribuida y balanceada**:

```
Usuario → NGINX (LB por pesos) → { app1, app2, app3 } → db-master → db-slave
                                                              ↑
                                                         phpMyAdmin
```

| Componente        | Tecnología            | Rol |
|-------------------|-----------------------|-----|
| Balanceador       | NGINX 1.27-alpine     | Punto de entrada único (:80). Reparte el tráfico entre los 3 nodos con pesos 3:2:1. |
| Nodo app (x3)     | Node.js 20 + Express + React/Vite/Tailwind | Aplicación web completa (API REST + SPA). Misma imagen, 3 réplicas con `NODE_ID` distinto. |
| BD master         | MySQL 8.0             | Recibe todas las **escrituras**. `server-id=1`, `log-bin`, `GTID`. |
| BD slave          | MySQL 8.0             | Réplica de solo lectura. Recibe las **lecturas**. `server-id=2`, `read_only`. |
| Replica-setup     | mysql:8.0 (one-shot)  | Configura la replicación automáticamente al arrancar. |
| Admin de BD       | phpMyAdmin 5.2        | Interfaz web (:8081) para inspeccionar tablas y verificar la replicación. |

**Separación lectura/escritura:** el backend mantiene **dos pools** de conexión
(`writePool`→master, `readPool`→slave). Las operaciones `SELECT` se dirigen al slave
(aprovechando la réplica) y las `INSERT/UPDATE/DELETE` al master. Si el slave aún no
ha replicado (arranque), la lectura hace *fallback* al master → resiliencia.

Diagrama detallado: [`diagramas/arquitectura.md`](diagramas/arquitectura.md).

---

## 2. Configuración de los archivos clave

### 2.1. `docker-compose.yml`
Orquesta 7 servicios en 2 redes (`backend-net` para app↔BD, `frontend-net` para
NGINX↔app) con 2 volúmenes (`master-data`, `slave-data`). Puntos destacados:

- **Ancla YAML `x-app-common`**: define una sola vez la configuración de los 3 nodos
  (build, entorno, dependencias, healthcheck) y se reutiliza con `<<: *app-common`.
  Los 3 nodos comparten imagen y sólo difieren en `NODE_ID` (nodo1/2/3).
- **`depends_on` con `condition: service_healthy`**: los nodos app no arrancan hasta
  que master y slave respondan a `mysqladmin ping`; NGINX no arranca hasta que los 3
  nodos estén *healthy*.
- **Healthchecks** en todos los servicios relevantes (mysql, app, nginx).

```yaml
x-app-common: &app-common
  build: { context: ./app }
  depends_on:
    db-master: { condition: service_healthy }
    db-slave:  { condition: service_healthy }
  healthcheck:
    test: ["CMD", "wget", "-qO-", "http://localhost:3000/health"]
```

### 2.2. `nginx/nginx.conf` — balanceo por pesos
```nginx
upstream vehiculos_app {
    server app1:3000 weight=3 max_fails=3 fail_timeout=15s;
    server app2:3000 weight=2 max_fails=3 fail_timeout=15s;
    server app3:3000 weight=1 max_fails=3 fail_timeout=15s;
    keepalive 32;
}
```
El tráfico se reparte con **round-robin ponderado** y se propagan los headers
`Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`.

### 2.3. Replicación — `my.cnf` + `setup-replication.sh`
Master (`database/master/my.cnf`): `server-id=1`, `log-bin=mysql-bin`,
`binlog_format=ROW`, `gtid_mode=ON`, `enforce_gtid_consistency=ON`.
Slave (`database/slave/my.cnf`): `server-id=2`, `read_only=1`, `super_read_only=1`.

El one-shot `db-replica-setup` ejecuta:
```sql
CHANGE REPLICATION SOURCE TO
  SOURCE_HOST='db-master', SOURCE_USER='repl_user',
  SOURCE_PASSWORD='***', SOURCE_AUTO_POSITION=1;
START REPLICA;
```
Con **GTID + `SOURCE_AUTO_POSITION=1`**, el slave (con `gtid_executed` vacío) solicita
al master **todas** las transacciones desde el inicio: esquema, datos semilla y DML
posterior. No hay que indicar archivo/posición de binlog manualmente.

> **Nota de seguridad/compatibilidad:** los usuarios `app_user` y `repl_user` se crean
> con el plugin `mysql_native_password` para evitar la negociación RSA/SSL que exige
> `caching_sha2_password` (plugin por defecto de MySQL 8) tanto en el driver `mysql2`
> como en el hilo de replicación.

---

## 3. Justificación técnica de los pesos (3:2:1)

Los pesos simulan un **cluster heterogéneo** donde los nodos tienen distinta capacidad
de cómputo (CPU/RAM), un escenario realista en despliegues on-premise o con instancias
de distinto tamaño:

| Nodo  | Peso | Tráfico aprox. | Rol simulado |
|-------|------|----------------|--------------|
| app1  | 3    | ~50 %          | Nodo "grande" (más recursos) |
| app2  | 2    | ~33 %          | Nodo "mediano" |
| app3  | 1    | ~17 %          | Nodo "pequeño" |

Con round-robin ponderado, de cada **6 peticiones** NGINX envía **3 → app1, 2 → app2,
1 → app3**. Asignar más carga al nodo con más recursos **maximiza el throughput global**
y evita saturar el nodo pequeño. La verificación empírica está en la Sección 5.

---

## 4. Evidencia de replicación funcionando

Salida real de `SHOW REPLICA STATUS` en el slave tras `docker compose up`
(archivo completo: [`../tests/resultados/replicacion-status.txt`](../tests/resultados/replicacion-status.txt)):

```
        Replica_IO_Running: Yes
       Replica_SQL_Running: Yes
     Seconds_Behind_Source: 0
    Replica_SQL_Running_State: Replica has read all relay log; waiting for more updates
```

Prueba de propagación master→slave verificada:

| Acción | Resultado |
|--------|-----------|
| Vehículo creado vía API (va al **master**) | `TEST-999 · Tesla Model S · disponible` |
| Consulta en el **slave** tras replicación | `TEST-999 · Tesla · disponible` ✅ |
| Reserva del vehículo (UPDATE en master) | estado → `reservado` |
| Consulta del estado en el **slave** | `TEST-999 · reservado` ✅ |

Además, los 12 vehículos semilla y los 2 usuarios (creados por el bootstrap de la app
en el master) aparecen íntegros en el slave, confirmando la replicación del esquema y
los datos. Puede inspeccionarse visualmente en **phpMyAdmin** (`http://localhost:8081`)
cambiando entre `db-master` y `db-slave`.

*(Ver `scripts/verify-replication.sh` y la sección "Verificación manual" del README.)*

---

## 5. Resultados de las pruebas de carga (k6)

Escenario: usuarios concurrentes navegando el catálogo (lecturas) + admin creando y
reservando vehículos (escrituras). Herramienta: **k6** (ejecutado en contenedor).

Resultados de la corrida de referencia (55 VUs máx., ~81 s):

| Métrica                        | Valor |
|--------------------------------|-------|
| Peticiones totales              | **6 679** |
| Throughput                      | **≈ 82 req/s** |
| Tiempo de respuesta p95         | **65.1 ms** |
| Tasa de error                   | **5.49 %** (mezcla de escrituras concurrentes) |
| Reparto nodo1 / nodo2 / nodo3   | **51.0 % / 32.8 % / 16.2 %** (esperado 50/33/17) |

Datos completos en [`../tests/resultados/summary.json`](../tests/resultados/summary.json)
y el reparto agregado en [`../tests/resultados/balanceo-nodos.txt`](../tests/resultados/balanceo-nodos.txt).

**Interpretación:**
- El reparto de respuestas de `/health` (**51/33/16 %**) confirma empíricamente que
  NGINX aplica los pesos configurados: proporción prácticamente idéntica al 3:2:1 teórico.
- El **p95 de 65 ms** demuestra que, incluso con 50+ usuarios concurrentes, el sistema
  balanceado responde con baja latencia.
- La **tasa de error (~5.5 %)** proviene de conflictos transitorios esperables al reservar
  vehículos bajo alta concurrencia de escrituras (respuestas `409`), no de fallos de
  infraestructura; las lecturas del catálogo tuvieron 0 % de error.

---

## 6. Conclusiones y recomendaciones

- **Se cumplió la arquitectura distribuida completa**: balanceo por pesos, replicación
  master-slave automática con GTID, separación lectura/escritura y orquestación con
  Docker Compose reproducible (`docker compose up --build`).
- **Alta disponibilidad parcial**: NGINX detecta nodos caídos (`max_fails`) y reparte
  entre los sanos; la réplica permite servir lecturas aunque aumente la carga.
- **Recomendaciones para producción**:
  - Promoción automática de slave a master ante fallo (failover) con herramientas como
    Orchestrator/ProxySQL, no incluido por alcance académico.
  - Gestión de secretos con Docker Secrets / Vault en lugar de `.env`.
  - TLS en NGINX y entre app↔BD.
  - Observabilidad: métricas Prometheus + dashboards Grafana.

---

## 7. Instrucciones de despliegue y acceso

```bash
cp .env.example .env
docker compose up --build
```
| Recurso                    | URL                     | Credenciales |
|----------------------------|-------------------------|--------------|
| Aplicación (vía NGINX)     | http://localhost        | admin/admin123 · cliente/cliente123 |
| phpMyAdmin                 | http://localhost:8081   | root / rootpass_2025 |
| Salud del nodo             | http://localhost/health | — |

Detalle completo en el [`README.md`](../README.md).

---

## 8. Repositorio y equipo

- **GitHub:** _`<añadir enlace del repositorio con los commits del equipo>`_
- **Integrantes:** _`<añadir nombres y roles>`_
