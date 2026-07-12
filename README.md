# 🚗 AutoDistribuido — Sistema de Gestión de Vehículos (Distribuido + Dockerizado)

Proyecto final de la asignatura **Aplicaciones Distribuidas**. Es una plataforma web
completa de catálogo/venta de vehículos, desplegada como un sistema distribuido con:

- **3 nodos** de aplicación idénticos (Node.js + Express API + SPA React/Tailwind).
- **Balanceador de carga NGINX** con **balanceo por pesos** (3:2:1).
- **Base de datos MySQL con replicación Master–Slave** (GTID).
- **phpMyAdmin** como interfaz web de administración de la BD.
- **Orquestación con Docker Compose** (redes, volúmenes, healthchecks, dependencias).

> Todo se levanta con un solo comando: `docker compose up --build`.

---

## 🧱 Arquitectura

```
                          ┌───────────────────────────────┐
   Navegador  ──────────► │   NGINX  (puerto 80)           │   Balanceo por pesos
                          │   upstream 3:2:1               │   (weighted round-robin)
                          └───────────────┬───────────────┘
              ┌───────────────────────────┼───────────────────────────┐
              ▼                           ▼                           ▼
        ┌───────────┐               ┌───────────┐               ┌───────────┐
        │   app1    │               │   app2    │               │   app3    │   Express + React
        │ (nodo1)   │               │ (nodo2)   │               │ (nodo3)   │   (misma imagen)
        └─────┬─────┘               └─────┬─────┘               └─────┬─────┘
              │  escrituras (INSERT/UPDATE/DELETE)                    │
              └───────────────┬───────────────────────────────────────┘
                              ▼                          lecturas (SELECT)
                        ┌───────────┐   replicación   ┌───────────┐
                        │ db-master │ ───(GTID)─────► │ db-slave  │
                        │ server-id1│                 │ server-id2│
                        └─────┬─────┘                 └───────────┘
                              ▲
                        ┌───────────┐
                        │ phpMyAdmin│  (puerto 8081)  → inspección de tablas y replicación
                        └───────────┘
```

- **Escrituras** → siempre al **master**.
- **Lecturas** → al **slave** (con *fallback* al master si el slave aún no replicó).

---

## 🚀 Puesta en marcha

### Requisitos
- Docker Desktop / Docker Engine + Docker Compose v2.
- Puertos libres en el host: **80** (web), **8081** (phpMyAdmin).

### Pasos
```bash
# 1. Copiar variables de entorno (ya viene un .env.example)
cp .env.example .env         # en Windows PowerShell: copy .env.example .env

# 2. Construir y levantar todo
docker compose up --build

# (opcional) en segundo plano:
docker compose up --build -d
```

Espera a que todos los servicios estén *healthy* (~1–2 min la primera vez).

### Accesos
| Servicio                       | URL                          | Credenciales                    |
|--------------------------------|------------------------------|---------------------------------|
| Aplicación web (vía NGINX)     | http://localhost             | admin/admin123 · cliente/cliente123 |
| phpMyAdmin (administración BD)  | http://localhost:8081        | root / `rootpass_2025`          |
| Endpoint de salud (nodo)        | http://localhost/health      | —                               |

---

## 🗂️ Estructura del proyecto

```
.
├── docker-compose.yml        # Orquestación de los 7 servicios
├── .env / .env.example       # Variables de entorno centralizadas
├── app/                      # Nodo app (imagen única, 3 réplicas)
│   ├── Dockerfile            # Multi-stage: build React + runtime Express
│   ├── backend/              # API REST (rutas → controladores → modelos)
│   └── frontend/             # SPA React + Vite + TailwindCSS
├── nginx/                    # Balanceador de carga (upstream con pesos)
├── database/
│   ├── master/               # my.cnf + esquema/seed + usuarios (init)
│   └── slave/                # my.cnf (read_only, GTID)
├── scripts/                  # setup/verify replicación, conteo de nodos
├── tests/                    # Prueba de carga k6 + resultados
└── docs/                     # Informe técnico + diagramas
```

---

## ✅ Verificación manual

### (a) Balanceo por pesos funciona
```bash
bash scripts/count-nodes.sh 120
# Debe mostrar una proporción ~50% nodo1, ~33% nodo2, ~17% nodo3 (3:2:1)
```
O manualmente:
```bash
for i in $(seq 1 12); do curl -s http://localhost/health; echo; done
```

### (b) Replicación Master–Slave funciona
```bash
bash scripts/verify-replication.sh
# Espera: Replica_IO_Running: Yes  y  Replica_SQL_Running: Yes
```
Prueba de propagación:
```bash
# Insertar en el master
docker compose exec db-master mysql -uroot -prootpass_2025 -e \
  "INSERT INTO vehiculos_db.vehiculos (placa,marca,modelo,anio,color,categoria,precio,estado) \
   VALUES ('REPL-001','Tesla','Model 3',2024,'Blanco','sedan',45000,'disponible');"

# Leerlo desde el slave (llegó por replicación)
docker compose exec db-slave mysql -uroot -prootpass_2025 -e \
  "SELECT placa,marca,modelo FROM vehiculos_db.vehiculos WHERE placa='REPL-001';"
```

### (c) CRUD de vehículos y compra/reserva funcionan
1. Entra a http://localhost, inicia sesión como **admin/admin123**.
2. Panel Admin → **Vehículos** → crea/edita/elimina. (Placa duplicada → error 409.)
3. Cierra sesión, entra como **cliente/cliente123**.
4. Agrega un vehículo al carrito → **Reservar** o **Comprar** → el estado cambia
   a `reservado`/`vendido` y se refleja en todos los nodos (BD compartida/replicada).

---

## 🔬 Pruebas de carga (k6, sin instalar nada en el host)
```bash
# Windows (PowerShell):
docker run --rm -i --network host -v "${PWD}\tests:/t" grafana/k6 run /t/load-test.js
# Linux / Git Bash:
docker run --rm -i --network host -v "$PWD/tests:/t" grafana/k6 run /t/load-test.js
```
El resumen (reparto por nodo, p95, throughput, errores) se guarda en `tests/resultados/summary.json`.

---

## 🛠️ Comandos útiles
```bash
docker compose ps                 # estado de los servicios
docker compose logs -f app1       # logs de un nodo
docker compose logs -f nginx      # ver reparto del balanceador
docker compose down               # detener
docker compose down -v            # detener y borrar volúmenes (reinicio limpio de BD)
```

Ver el **informe técnico** completo en [`docs/informe-tecnico.md`](docs/informe-tecnico.md).

---

## 👥 Equipo / Repositorio
- Repositorio GitHub: _`<añadir enlace del repositorio del equipo>`_
- Integrantes: _`<Edwin Sarango, Kevin Muñoz, José Vargas>`_
