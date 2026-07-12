import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, CheckCircle2, Clock, DollarSign, TrendingUp, Plus, Server } from 'lucide-react';
import { vehiculosApi, reservasApi, healthApi } from '../../services/api';
import { precio } from '../../services/format';

const KPIS = [
  { k: 'total', label: 'Total vehículos', icon: Car, color: 'bg-brand-50 text-brand-600' },
  { k: 'disponibles', label: 'Disponibles', icon: CheckCircle2, color: 'bg-estado-disponible/10 text-estado-disponible' },
  { k: 'reservados', label: 'Reservados', icon: Clock, color: 'bg-estado-reservado/10 text-estado-reservado' },
  { k: 'vendidos', label: 'Vendidos', icon: TrendingUp, color: 'bg-estado-vendido/10 text-estado-vendido' },
];

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, disponibles: 0, reservados: 0, vendidos: 0, ingresos: 0 });
  const [reservas, setReservas] = useState([]);
  const [nodo, setNodo] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      vehiculosApi.stats().then((r) => setStats(r.data)),
      reservasApi.mias().then((r) => setReservas(r.data.slice(0, 6))),
      healthApi.get().then((r) => setNodo(r.data.node)).catch(() => {}),
    ]).finally(() => setCargando(false));
  }, []);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Dashboard</h1>
          <p className="text-ink-500">Resumen del inventario de vehículos.</p>
        </div>
        <div className="flex items-center gap-3">
          {nodo && (
            <span className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm text-ink-600 shadow-card ring-1 ring-ink-100">
              <Server size={16} className="text-estado-disponible" /> {nodo}
            </span>
          )}
          <Link to="/admin/vehiculos" className="btn-primary"><Plus size={18} /> Nuevo vehículo</Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {KPIS.map((kpi) => (
          <div key={kpi.k} className="card p-5">
            <div className={`mb-3 grid h-11 w-11 place-items-center rounded-xl ${kpi.color}`}><kpi.icon size={20} /></div>
            <p className="text-3xl font-bold text-ink-900">{cargando ? '—' : stats[kpi.k]}</p>
            <p className="text-sm text-ink-500">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Ingresos */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card flex items-center gap-4 p-6 lg:col-span-1">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600 text-white"><DollarSign size={26} /></span>
          <div>
            <p className="text-sm text-ink-500">Ingresos por ventas</p>
            <p className="text-3xl font-bold text-ink-900">{cargando ? '—' : precio(stats.ingresos)}</p>
          </div>
        </div>

        {/* Últimas operaciones */}
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink-900">Últimas operaciones</h2>
            <Link to="/admin/reservas" className="text-sm font-medium text-brand-600 hover:underline">Ver todas</Link>
          </div>
          {reservas.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400">Sin operaciones registradas.</p>
          ) : (
            <div className="divide-y divide-ink-100">
              {reservas.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-ink-800">{r.marca} {r.modelo}</p>
                    <p className="text-xs text-ink-400">{r.username ? `${r.username} · ` : ''}{r.tipo}</p>
                  </div>
                  <span className="font-semibold text-brand-600">{precio(r.monto)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
