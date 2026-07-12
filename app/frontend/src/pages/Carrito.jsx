import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { reservasApi } from '../services/api';
import VehicleImage from '../components/VehicleImage';
import Badge from '../components/Badge';
import { precio, categoriaTexto } from '../services/format';

export default function Carrito() {
  const { items, total, quitar, refrescar, cargando } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [procesando, setProcesando] = useState(null);

  async function operar(vehiculoId, tipo) {
    setProcesando(vehiculoId + tipo);
    try {
      const fn = tipo === 'compra' ? reservasApi.comprar : reservasApi.reservar;
      const { data } = await fn(vehiculoId);
      toast.exito(data.mensaje);
      await refrescar();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Operación fallida');
    } finally {
      setProcesando(null);
    }
  }

  async function eliminar(id) {
    try { await quitar(id); toast.info('Eliminado del carrito'); }
    catch { toast.error('No se pudo eliminar'); }
  }

  return (
    <div className="container-app py-8">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink-500 hover:text-brand-600">
        <ArrowLeft size={18} /> Seguir explorando
      </Link>

      <h1 className="mb-6 flex items-center gap-3 font-display text-3xl font-bold text-ink-900">
        <ShoppingCart size={28} className="text-brand-600" /> Mi carrito
      </h1>

      {cargando ? (
        <div className="card p-10 text-center text-ink-400"><Loader2 className="mx-auto animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 py-20 text-center">
          <ShoppingCart size={44} className="text-ink-300" />
          <p className="font-display text-lg font-semibold text-ink-800">Tu carrito está vacío</p>
          <p className="text-sm text-ink-500">Agrega vehículos desde el catálogo.</p>
          <Link to="/" className="btn-primary mt-2">Ver catálogo</Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Lista */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((v) => {
              const disponible = v.estado === 'disponible';
              return (
                <div key={v.id} className="card flex flex-col gap-4 p-4 sm:flex-row">
                  <Link to={`/vehiculo/${v.id}`} className="h-32 w-full overflow-hidden rounded-xl bg-ink-100 sm:w-48">
                    <VehicleImage src={v.image_url} alt={v.modelo} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display font-semibold text-ink-900">{v.marca} {v.modelo}</h3>
                        <p className="text-sm text-ink-500">{categoriaTexto(v.categoria)} · {v.anio} · {v.color}</p>
                      </div>
                      <Badge estado={v.estado} />
                    </div>
                    <p className="mt-1 text-xl font-bold text-brand-600">{precio(v.precio)}</p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-3">
                      <button onClick={() => operar(v.id, 'compra')} disabled={!disponible || procesando} className="btn-primary px-4 py-2 text-sm">
                        <CheckCircle2 size={16} /> Comprar
                      </button>
                      <button onClick={() => operar(v.id, 'reserva')} disabled={!disponible || procesando} className="btn-ghost px-4 py-2 text-sm">
                        Reservar
                      </button>
                      <button onClick={() => eliminar(v.id)} className="btn-ghost px-3 py-2 text-sm text-estado-vendido">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Resumen */}
          <div>
            <div className="card sticky top-24 p-6">
              <h2 className="font-display text-lg font-semibold text-ink-900">Resumen</h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-ink-500">
                  <span>Vehículos</span><span>{items.length}</span>
                </div>
                <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-bold text-ink-900">
                  <span>Total estimado</span><span className="text-brand-600">{precio(total)}</span>
                </div>
              </div>
              <p className="mt-4 text-xs text-ink-400">
                La compra/reserva cambia el estado del vehículo de forma consistente en toda la infraestructura.
              </p>
              <button onClick={() => navigate('/')} className="btn-ghost mt-5 w-full">Agregar más vehículos</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
