import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, Loader2, Car } from 'lucide-react';
import { vehiculosApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/Modal';
import Badge from '../../components/Badge';
import VehiculoForm from '../../components/VehiculoForm';
import VehicleImage from '../../components/VehicleImage';
import { precio, categoriaTexto } from '../../services/format';

export default function VehiculosAdmin() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [filtros, setFiltros] = useState({ q: '', estado: '', page: 1, limit: 10 });
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState({ abierto: false, vehiculo: null });
  const [confirm, setConfirm] = useState({ abierto: false, vehiculo: null });
  const [guardando, setGuardando] = useState(false);
  const toast = useToast();

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const { data } = await vehiculosApi.list(filtros);
      setData(data);
    } catch { toast.error('Error al cargar vehículos'); }
    finally { setCargando(false); }
  }, [filtros, toast]);

  useEffect(() => { const t = setTimeout(cargar, 200); return () => clearTimeout(t); }, [cargar]);

  async function guardar(form) {
    setGuardando(true);
    try {
      if (modal.vehiculo) {
        await vehiculosApi.update(modal.vehiculo.id, form);
        toast.exito('Vehículo actualizado');
      } else {
        await vehiculosApi.create(form);
        toast.exito('Vehículo creado');
      }
      setModal({ abierto: false, vehiculo: null });
      cargar();
    } catch (e) {
      // 409 = placa duplicada (doble validación app + BD)
      toast.error(e.response?.data?.error || 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar() {
    try {
      await vehiculosApi.remove(confirm.vehiculo.id);
      toast.exito('Vehículo eliminado');
      setConfirm({ abierto: false, vehiculo: null });
      cargar();
    } catch (e) {
      toast.error(e.response?.data?.error || 'No se pudo eliminar');
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Gestión de vehículos</h1>
          <p className="text-ink-500">{data.total} vehículo(s) en el inventario.</p>
        </div>
        <button onClick={() => setModal({ abierto: true, vehiculo: null })} className="btn-primary">
          <Plus size={18} /> Nuevo vehículo
        </button>
      </div>

      {/* Filtros */}
      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input className="input pl-10" placeholder="Buscar por marca, modelo o placa..."
                 value={filtros.q} onChange={(e) => setFiltros((f) => ({ ...f, q: e.target.value, page: 1 }))} />
        </div>
        <select className="input sm:w-56" value={filtros.estado} onChange={(e) => setFiltros((f) => ({ ...f, estado: e.target.value, page: 1 }))}>
          <option value="">Todos los estados</option>
          <option value="disponible">Disponible</option>
          <option value="reservado">Reservado</option>
          <option value="vendido">Vendido</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ink-50 text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-5 py-3">Vehículo</th>
                <th className="px-5 py-3">Placa</th>
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3">Precio</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {cargando ? (
                <tr><td colSpan={6} className="py-12 text-center text-ink-400"><Loader2 className="mx-auto animate-spin" /></td></tr>
              ) : data.items.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-ink-400"><Car className="mx-auto mb-2" /> Sin vehículos</td></tr>
              ) : data.items.map((v) => (
                <tr key={v.id} className="hover:bg-ink-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-16 overflow-hidden rounded-lg bg-ink-100">
                        <VehicleImage src={v.image_url} alt={v.modelo} className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-ink-800">{v.marca} {v.modelo}</p>
                        <p className="text-xs text-ink-400">{v.anio} · {v.color}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono text-ink-500">{v.placa}</td>
                  <td className="px-5 py-3 text-ink-600">{categoriaTexto(v.categoria)}</td>
                  <td className="px-5 py-3 font-semibold text-brand-600">{precio(v.precio)}</td>
                  <td className="px-5 py-3"><Badge estado={v.estado} /></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setModal({ abierto: true, vehiculo: v })} className="rounded-lg p-2 text-ink-500 hover:bg-brand-50 hover:text-brand-600" title="Editar">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => setConfirm({ abierto: true, vehiculo: v })} className="rounded-lg p-2 text-ink-500 hover:bg-estado-vendido/10 hover:text-estado-vendido" title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginación simple */}
        {data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-ink-100 px-5 py-3 text-sm">
            <span className="text-ink-500">Página {data.page} de {data.totalPages}</span>
            <div className="flex gap-2">
              <button className="btn-ghost px-3 py-1.5" disabled={data.page <= 1} onClick={() => setFiltros((f) => ({ ...f, page: f.page - 1 }))}>Anterior</button>
              <button className="btn-ghost px-3 py-1.5" disabled={data.page >= data.totalPages} onClick={() => setFiltros((f) => ({ ...f, page: f.page + 1 }))}>Siguiente</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal crear/editar */}
      <Modal
        abierto={modal.abierto}
        onClose={() => setModal({ abierto: false, vehiculo: null })}
        titulo={modal.vehiculo ? 'Editar vehículo' : 'Registrar nuevo vehículo'}
      >
        <VehiculoForm inicial={modal.vehiculo} onSubmit={guardar} guardando={guardando} />
      </Modal>

      {/* Modal confirmar eliminación */}
      <Modal abierto={confirm.abierto} onClose={() => setConfirm({ abierto: false, vehiculo: null })} titulo="Confirmar eliminación" ancho="max-w-md">
        <p className="text-ink-600">
          ¿Eliminar <b>{confirm.vehiculo?.marca} {confirm.vehiculo?.modelo}</b> (placa {confirm.vehiculo?.placa})? Esta acción no se puede deshacer.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => setConfirm({ abierto: false, vehiculo: null })} className="btn-ghost">Cancelar</button>
          <button onClick={eliminar} className="btn-danger"><Trash2 size={16} /> Eliminar</button>
        </div>
      </Modal>
    </div>
  );
}
