import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, CheckCircle2, Calendar, Palette, Gauge, Tag, Car, ShieldCheck } from 'lucide-react';
import { vehiculosApi, reservasApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/Badge';
import VehicleImage from '../components/VehicleImage';
import { precio, categoriaTexto } from '../services/format';

export default function Detalle() {
  const { id } = useParams();
  const [vehiculo, setVehiculo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [accion, setAccion] = useState(false);

  const { autenticado } = useAuth();
  const { agregar } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  async function cargar() {
    setCargando(true);
    try {
      const { data } = await vehiculosApi.get(id);
      setVehiculo(data);
    } catch {
      toast.error('Vehículo no encontrado');
      navigate('/');
    } finally {
      setCargando(false);
    }
  }
  useEffect(() => { cargar(); /* eslint-disable-next-line */ }, [id]);

  function exigirLogin() {
    if (!autenticado) { toast.info('Inicia sesión para continuar'); navigate('/login'); return false; }
    return true;
  }

  async function onAgregar() {
    if (!exigirLogin()) return;
    try { await agregar(vehiculo.id); toast.exito('Agregado al carrito'); }
    catch (e) { toast.error(e.response?.data?.error || 'No se pudo agregar'); }
  }

  async function operar(tipo) {
    if (!exigirLogin()) return;
    setAccion(true);
    try {
      const fn = tipo === 'compra' ? reservasApi.comprar : reservasApi.reservar;
      const { data } = await fn(vehiculo.id);
      toast.exito(data.mensaje);
      await cargar(); // refleja el nuevo estado (disponibilidad en tiempo real)
    } catch (e) {
      toast.error(e.response?.data?.error || 'Operación fallida');
    } finally {
      setAccion(false);
    }
  }

  if (cargando || !vehiculo) {
    return (
      <div className="container-app py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="skeleton aspect-[16/11] rounded-2xl" />
          <div className="space-y-4">
            <div className="skeleton h-8 w-2/3 rounded" />
            <div className="skeleton h-10 w-1/3 rounded" />
            <div className="skeleton h-24 w-full rounded" />
          </div>
        </div>
      </div>
    );
  }

  const disponible = vehiculo.estado === 'disponible';
  const specs = [
    { icon: Calendar, label: 'Año', valor: vehiculo.anio },
    { icon: Tag, label: 'Categoría', valor: categoriaTexto(vehiculo.categoria) },
    { icon: Palette, label: 'Color', valor: vehiculo.color },
    { icon: Gauge, label: 'Placa / Código', valor: vehiculo.placa },
  ];

  return (
    <div className="container-app py-8">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink-500 hover:text-brand-600">
        <ArrowLeft size={18} /> Volver al catálogo
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Galería */}
        <div className="animate-fade-in">
          <div className="card overflow-hidden">
            <div className="aspect-[16/11] bg-ink-100">
              <VehicleImage src={vehiculo.image_url} alt={`${vehiculo.marca} ${vehiculo.modelo}`} className="h-full w-full object-cover" />
            </div>
          </div>
        </div>

        {/* Información */}
        <div>
          <div className="mb-3 flex items-center gap-3">
            <Badge estado={vehiculo.estado} />
            <span className="text-sm font-medium text-ink-400">{categoriaTexto(vehiculo.categoria)}</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-ink-900 md:text-4xl">
            {vehiculo.marca} {vehiculo.modelo}
          </h1>
          <p className="mt-3 text-4xl font-bold text-brand-600">{precio(vehiculo.precio)}</p>

          <p className="mt-5 leading-relaxed text-ink-600">
            {vehiculo.descripcion || 'Vehículo en excelentes condiciones, listo para entrega.'}
          </p>

          <div className="mt-7 grid grid-cols-2 gap-4">
            {specs.map((s) => (
              <div key={s.label} className="card flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><s.icon size={18} /></span>
                <div>
                  <p className="text-xs text-ink-400">{s.label}</p>
                  <p className="font-semibold text-ink-800">{s.valor}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Acciones */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => operar('compra')} disabled={!disponible || accion} className="btn-primary flex-1 py-3 text-base">
              <CheckCircle2 size={20} /> {disponible ? 'Comprar ahora' : 'No disponible'}
            </button>
            <button onClick={() => operar('reserva')} disabled={!disponible || accion} className="btn-ghost flex-1 py-3 text-base">
              Reservar
            </button>
            <button onClick={onAgregar} disabled={!disponible} className="btn-ghost px-4 py-3" title="Agregar al carrito">
              <ShoppingCart size={20} />
            </button>
          </div>

          {!disponible && (
            <p className="mt-4 rounded-xl bg-estado-reservado/10 px-4 py-3 text-sm font-medium text-estado-reservado">
              Este vehículo se encuentra <b>{vehiculo.estado}</b> y no está disponible para nuevas operaciones.
            </p>
          )}

          <div className="mt-6 flex items-center gap-2 text-sm text-ink-400">
            <ShieldCheck size={16} className="text-estado-disponible" /> Transacción registrada de forma consistente en el master.
          </div>
        </div>
      </div>
    </div>
  );
}
