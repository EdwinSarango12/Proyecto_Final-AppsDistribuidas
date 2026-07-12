import { Link } from 'react-router-dom';
import { Calendar, Gauge, Palette, ShoppingCart } from 'lucide-react';
import Badge from './Badge';
import VehicleImage from './VehicleImage';
import { precio, categoriaTexto } from '../services/format';

// Tarjeta de vehículo para el catálogo (grid). Diseño tipo e-commerce premium.
export default function VehicleCard({ vehiculo, onAgregar }) {
  const disponible = vehiculo.estado === 'disponible';

  return (
    <article className="card-hover group flex flex-col overflow-hidden">
      <Link to={`/vehiculo/${vehiculo.id}`} className="relative block">
        <div className="aspect-[16/10] overflow-hidden bg-ink-100">
          <VehicleImage
            src={vehiculo.image_url}
            alt={`${vehiculo.marca} ${vehiculo.modelo}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="absolute left-3 top-3">
          <Badge estado={vehiculo.estado} />
        </div>
        <div className="absolute right-3 top-3 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink-700 backdrop-blur">
          {categoriaTexto(vehiculo.categoria)}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink-900">
            {vehiculo.marca} {vehiculo.modelo}
          </h3>
        </div>
        <p className="mb-4 text-2xl font-bold text-brand-600">{precio(vehiculo.precio)}</p>

        <div className="mb-5 grid grid-cols-3 gap-2 text-xs text-ink-500">
          <span className="inline-flex items-center gap-1"><Calendar size={14} /> {vehiculo.anio}</span>
          <span className="inline-flex items-center gap-1"><Palette size={14} /> {vehiculo.color}</span>
          <span className="inline-flex items-center gap-1 truncate"><Gauge size={14} /> {vehiculo.placa}</span>
        </div>

        <div className="mt-auto flex gap-2">
          <Link to={`/vehiculo/${vehiculo.id}`} className="btn-ghost flex-1">Ver detalle</Link>
          {onAgregar && (
            <button
              onClick={() => onAgregar(vehiculo)}
              disabled={!disponible}
              className="btn-primary px-3"
              title={disponible ? 'Agregar al carrito' : 'No disponible'}
            >
              <ShoppingCart size={18} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
