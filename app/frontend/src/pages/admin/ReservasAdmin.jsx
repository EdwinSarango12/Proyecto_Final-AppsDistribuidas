import { useEffect, useState } from 'react';
import { Loader2, ClipboardList } from 'lucide-react';
import { reservasApi } from '../../services/api';
import { precio } from '../../services/format';

// Vista admin: todas las reservas/compras de todos los usuarios.
export default function ReservasAdmin() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    reservasApi.mias().then((r) => setItems(r.data)).catch(() => {}).finally(() => setCargando(false));
  }, []);

  const tipoBadge = (t) => t === 'compra' ? 'bg-estado-vendido/10 text-estado-vendido' : 'bg-estado-reservado/10 text-estado-reservado';

  return (
    <div>
      <h1 className="mb-6 flex items-center gap-3 font-display text-3xl font-bold text-ink-900">
        <ClipboardList size={26} className="text-brand-600" /> Reservas y ventas
      </h1>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-5 py-3">Cliente</th>
                <th className="px-5 py-3">Vehículo</th>
                <th className="px-5 py-3">Placa</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Monto</th>
                <th className="px-5 py-3">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {cargando ? (
                <tr><td colSpan={7} className="py-12 text-center text-ink-400"><Loader2 className="mx-auto animate-spin" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-ink-400">Sin operaciones registradas.</td></tr>
              ) : items.map((r) => (
                <tr key={r.id} className="hover:bg-ink-50/60">
                  <td className="px-5 py-3 font-medium text-ink-800">{r.username || '—'}</td>
                  <td className="px-5 py-3 text-ink-700">{r.marca} {r.modelo}</td>
                  <td className="px-5 py-3 font-mono text-ink-500">{r.placa}</td>
                  <td className="px-5 py-3"><span className={`badge ${tipoBadge(r.tipo)}`}>{r.tipo}</span></td>
                  <td className="px-5 py-3 text-ink-500">{r.estado}</td>
                  <td className="px-5 py-3 font-semibold text-brand-600">{precio(r.monto)}</td>
                  <td className="px-5 py-3 text-ink-500">{new Date(r.created_at).toLocaleString('es-EC')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
