// ============================================================================
//  Prueba de carga con k6 — Sistema de Gestión de Vehículos
//  Simula usuarios concurrentes que:
//    1) navegan el catálogo (GET /api/vehiculos)   -> lectura (slave)
//    2) consultan /health                          -> mide reparto por nodo
//    3) (admin) registran vehículos                -> escritura (master)
//    4) reservan un vehículo                        -> escritura transaccional
//
//  Ejecutar SIN instalar k6 en el host (usando Docker):
//    docker run --rm -i --network host -v "%cd%/tests:/t" grafana/k6 run /t/load-test.js
//  o en Linux/Git-Bash:
//    docker run --rm -i --network host -v "$PWD/tests:/t" grafana/k6 run /t/load-test.js
//
//  Salida JSON de resumen -> tests/resultados/summary.json
// ============================================================================
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';

const BASE = __ENV.BASE_URL || 'http://localhost:80';

// Métricas personalizadas: cuántas respuestas atendió cada nodo.
const nodo1 = new Counter('respuestas_nodo1');
const nodo2 = new Counter('respuestas_nodo2');
const nodo3 = new Counter('respuestas_nodo3');
const catalogoTrend = new Trend('catalogo_duracion_ms');

export const options = {
  scenarios: {
    // Carga principal: navegación del catálogo + health (lecturas).
    navegacion: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '20s', target: 20 },
        { duration: '40s', target: 50 },
        { duration: '20s', target: 0 },
      ],
      exec: 'navegar',
    },
    // Carga de escrituras: crear + reservar vehículos (menos usuarios).
    operaciones: {
      executor: 'constant-vus',
      vus: 5,
      duration: '80s',
      exec: 'operar',
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<800'],   // p95 < 800 ms
    // Umbral de errores del 10%: el escenario mezcla muchas ESCRITURAS
    // concurrentes (crear+reservar) que, bajo alta concurrencia, pueden
    // producir conflictos transitorios esperables (p.ej. 409). En la corrida
    // de referencia se obtuvo ~5.5% (ver docs/informe-tecnico.md).
    http_req_failed: ['rate<0.10'],
  },
};

function contarNodo(res) {
  try {
    const node = res.json('node');
    if (node === 'nodo1') nodo1.add(1);
    else if (node === 'nodo2') nodo2.add(1);
    else if (node === 'nodo3') nodo3.add(1);
  } catch (_e) { /* respuesta no-JSON */ }
}

// ---- Escenario de navegación (lecturas) ----
export function navegar() {
  const cat = http.get(`${BASE}/api/vehiculos?limit=12`);
  check(cat, { 'catalogo 200': (r) => r.status === 200 });
  catalogoTrend.add(cat.timings.duration);

  const h = http.get(`${BASE}/health`);
  check(h, { 'health 200': (r) => r.status === 200 });
  contarNodo(h);

  sleep(Math.random() * 1.5);
}

// ---- Escenario de operaciones (escrituras) ----
export function operar() {
  // Login como admin para poder crear vehículos.
  const login = http.post(`${BASE}/api/auth/login`, JSON.stringify({ login: 'admin', password: 'admin123' }), {
    headers: { 'Content-Type': 'application/json' },
  });
  if (login.status !== 200) { sleep(1); return; }
  const token = login.json('token');
  const auth = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } };

  // Crear un vehículo con placa única.
  const placa = `LOAD-${__VU}-${__ITER}-${Date.now() % 100000}`;
  const nuevo = http.post(`${BASE}/api/vehiculos`, JSON.stringify({
    placa, marca: 'TestMarca', modelo: 'ModeloCarga', anio: 2023, color: 'Negro',
    categoria: 'sedan', precio: 15000, descripcion: 'Vehículo de prueba de carga', estado: 'disponible',
  }), auth);
  check(nuevo, { 'crear 201': (r) => r.status === 201 });

  // Reservarlo (escritura transaccional en el master).
  if (nuevo.status === 201) {
    const id = nuevo.json('id');
    const reserva = http.post(`${BASE}/api/reservas/reservar`, JSON.stringify({ vehiculoId: id }), auth);
    check(reserva, { 'reservar 201': (r) => r.status === 201 });
  }

  sleep(Math.random() * 2);
}

// Guarda un resumen legible + JSON en tests/resultados/.
export function handleSummary(data) {
  return {
    stdout: textoResumen(data),
    '/t/resultados/summary.json': JSON.stringify(data, null, 2),
  };
}

function textoResumen(data) {
  const n1 = data.metrics.respuestas_nodo1?.values.count || 0;
  const n2 = data.metrics.respuestas_nodo2?.values.count || 0;
  const n3 = data.metrics.respuestas_nodo3?.values.count || 0;
  const tot = n1 + n2 + n3 || 1;
  const p = (n) => ((n / tot) * 100).toFixed(1);
  return `
================ RESUMEN PRUEBA DE CARGA ================
Reparto de /health por nodo (peso esperado 3:2:1 => 50/33/17%):
  nodo1: ${n1}  (${p(n1)}%)
  nodo2: ${n2}  (${p(n2)}%)
  nodo3: ${n3}  (${p(n3)}%)
Peticiones totales: ${data.metrics.http_reqs?.values.count || 0}
p95 duración:      ${(data.metrics.http_req_duration?.values['p(95)'] || 0).toFixed(1)} ms
Tasa de error:     ${((data.metrics.http_req_failed?.values.rate || 0) * 100).toFixed(2)} %
========================================================
`;
}
