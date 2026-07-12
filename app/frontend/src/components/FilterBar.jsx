import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIAS } from '../services/format';

// Barra de búsqueda y filtros del catálogo (marca, categoría, precio, año, estado).
export default function FilterBar({ filtros, setFiltros, marcas, onLimpiar }) {
  const set = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value, page: 1 }));

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2 text-ink-700">
        <SlidersHorizontal size={18} className="text-brand-600" />
        <h2 className="font-display font-semibold">Buscar y filtrar</h2>
      </div>

      {/* Búsqueda de texto */}
      <div className="relative mb-4">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          className="input pl-10"
          placeholder="Buscar por marca, modelo o placa..."
          value={filtros.q || ''}
          onChange={set('q')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <div>
          <label className="label">Marca</label>
          <select className="input" value={filtros.marca || ''} onChange={set('marca')}>
            <option value="">Todas</option>
            {marcas.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Categoría</label>
          <select className="input" value={filtros.categoria || ''} onChange={set('categoria')}>
            <option value="">Todas</option>
            {CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.texto}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Estado</label>
          <select className="input" value={filtros.estado || ''} onChange={set('estado')}>
            <option value="">Todos</option>
            <option value="disponible">Disponible</option>
            <option value="reservado">Reservado</option>
            <option value="vendido">Vendido</option>
          </select>
        </div>
        <div>
          <label className="label">Precio mín.</label>
          <input type="number" min="0" className="input" placeholder="0" value={filtros.precioMin || ''} onChange={set('precioMin')} />
        </div>
        <div>
          <label className="label">Precio máx.</label>
          <input type="number" min="0" className="input" placeholder="200000" value={filtros.precioMax || ''} onChange={set('precioMax')} />
        </div>
        <div>
          <label className="label">Año</label>
          <input type="number" className="input" placeholder="2022" value={filtros.anio || ''} onChange={set('anio')} />
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button onClick={onLimpiar} className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-brand-600">
          <X size={15} /> Limpiar filtros
        </button>
      </div>
    </div>
  );
}
