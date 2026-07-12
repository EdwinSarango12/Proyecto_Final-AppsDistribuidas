import { useEffect, useState, useCallback } from 'react';
import { Search, ChevronLeft, ChevronRight, Server, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { vehiculosApi, healthApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import VehicleCard from '../components/VehicleCard';
import FilterBar from '../components/FilterBar';
import { GridSkeleton } from '../components/Skeleton';
import { useNavigate } from 'react-router-dom';

const FILTROS_INICIALES = { q: '', marca: '', categoria: '', estado: '', precioMin: '', precioMax: '', anio: '', page: 1, limit: 12 };

export default function Catalogo() {
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [data, setData] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [marcas, setMarcas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [nodo, setNodo] = useState(null);

  const { autenticado } = useAuth();
  const { agregar } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const { data } = await vehiculosApi.list(filtros);
      setData(data);
    } catch {
      toast.error('No se pudo cargar el catálogo');
    } finally {
      setCargando(false);
    }
  }, [filtros, toast]);

  useEffect(() => {
    // Debounce ligero para búsquedas por texto.
    const t = setTimeout(cargar, 250);
    return () => clearTimeout(t);
  }, [cargar]);

  useEffect(() => {
    vehiculosApi.marcas().then((r) => setMarcas(r.data)).catch(() => {});
    healthApi.get().then((r) => setNodo(r.data.node)).catch(() => {});
  }, []);

  async function onAgregar(v) {
    if (!autenticado) { toast.info('Inicia sesión para agregar al carrito'); navigate('/login'); return; }
    try {
      await agregar(v.id);
      toast.exito(`${v.marca} ${v.modelo} agregado al carrito`);
    } catch (e) {
      toast.error(e.response?.data?.error || 'No se pudo agregar');
    }
  }

  const irPagina = (p) => setFiltros((f) => ({ ...f, page: p }));

  return (
    <div>
      {/* ---- HERO ---- */}
      <section className="relative overflow-hidden bg-ink-900 text-white">
        <div className="absolute inset-0 opacity-30"
             style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #2f6bff55, transparent 40%), radial-gradient(circle at 80% 30%, #1a338f66, transparent 45%)' }} />
        <div className="container-app relative py-20 md:py-28">
          <div className="max-w-2xl animate-fade-in">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-200 ring-1 ring-white/15">
              <Sparkles size={14} /> Catálogo distribuido en tiempo real
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-tight md:text-6xl">
              Encuentra el <span className="text-brand-400">vehículo</span> perfecto para ti
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-200">
              Explora nuestro inventario premium. Reserva o compra en línea con disponibilidad
              sincronizada entre todos los nodos del sistema.
            </p>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-ink-200">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={18} className="text-brand-400" /> Compra segura</span>
              <span className="inline-flex items-center gap-2"><Truck size={18} className="text-brand-400" /> Inventario verificado</span>
              {nodo && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">
                  <Server size={16} className="text-estado-disponible" /> Servido por <b className="text-white">{nodo}</b>
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---- CATÁLOGO ---- */}
      <section className="container-app -mt-10 pb-16">
        <FilterBar
          filtros={filtros}
          setFiltros={setFiltros}
          marcas={marcas}
          onLimpiar={() => setFiltros(FILTROS_INICIALES)}
        />

        <div className="mb-6 mt-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink-900">Vehículos disponibles</h2>
            <p className="text-sm text-ink-500">{data.total} resultado(s) encontrados</p>
          </div>
        </div>

        {cargando ? (
          <GridSkeleton n={8} />
        ) : data.items.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 py-20 text-center">
            <Search size={40} className="text-ink-300" />
            <p className="font-display text-lg font-semibold text-ink-800">Sin resultados</p>
            <p className="text-sm text-ink-500">Prueba a cambiar los filtros de búsqueda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.items.map((v) => (
              <VehicleCard key={v.id} vehiculo={v} onAgregar={onAgregar} />
            ))}
          </div>
        )}

        {/* Paginación */}
        {data.totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button className="btn-ghost px-3" disabled={data.page <= 1} onClick={() => irPagina(data.page - 1)}>
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: data.totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => irPagina(i + 1)}
                className={`h-10 w-10 rounded-xl text-sm font-semibold transition ${
                  data.page === i + 1 ? 'bg-brand-600 text-white shadow-card' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-ink-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button className="btn-ghost px-3" disabled={data.page >= data.totalPages} onClick={() => irPagina(data.page + 1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
