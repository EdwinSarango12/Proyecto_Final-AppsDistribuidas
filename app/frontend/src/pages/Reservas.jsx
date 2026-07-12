import { useEffect, useState } from 'react';
import { ClipboardList, Loader2 } from 'lucide-react';
import { reservasApi } from '../services/api';
import { precio } from '../services/format';

// "Mis reservas" del usuario final (histórico de reservas/compras).
export default function Reservas() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    reservasApi.mias()
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  const tipoBadge = (t) => t === 'compra'
    ? 'bg-estado-vendido/10 text-estado-vendido'
    : 'bg-estado-reservado/10 text-estado-reservado';

  return (
    <div className="container-app py-8">
      <h1 className="mb-6 flex items-center gap-3 font-display text-3xl font-bold text-ink-900">
        <ClipboardList size={28} className="text-brand-600" /> Mis reservas y compras
      </h1>

      {cargando ? (
        <div className="card p-10 text-center text-ink-400"><Loader2 className="mx-auto animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="card py-16 text-center text-ink-500">Aún no has realizado reservas ni compras.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-5 py-3">Vehículo</th>
                  <th className="px-5 py-3">Placa</th>
                  <th className="px-5 py-3">Tipo</th>
                  <th className="px-5 py-3">Monto</th>
                  <th className="px-5 py-3">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {items.map((r) => (
                  <tr key={r.id} className="hover:bg-ink-50/60">
                    <td className="px-5 py-3 font-medium text-ink-800">{r.marca} {r.modelo}</td>
                    <td className="px-5 py-3 font-mono text-ink-500">{r.placa}</td>
                    <td className="px-5 py-3">
                      <span className={`badge ${tipoBadge(r.tipo)}`}>{r.tipo}</span>
                    </td>
                    <td className="px-5 py-3 font-semibold text-brand-600">{precio(r.monto)}</td>
                    <td className="px-5 py-3 text-ink-500">{new Date(r.created_at).toLocaleDateString('es-EC')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
