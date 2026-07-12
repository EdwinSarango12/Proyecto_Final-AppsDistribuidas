import { useState, useEffect } from 'react';
import { Loader2, Save } from 'lucide-react';
import { CATEGORIAS } from '../services/format';

const VACIO = { placa: '', marca: '', modelo: '', anio: new Date().getFullYear(), color: '', categoria: 'sedan', precio: '', descripcion: '', estado: 'disponible', image_url: '' };

// Formulario de creación/edición de vehículo con validación visual en tiempo real.
export default function VehiculoForm({ inicial, onSubmit, guardando }) {
  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});

  useEffect(() => {
    setForm(inicial ? { ...VACIO, ...inicial } : VACIO);
    setErrores({});
  }, [inicial]);

  function validar(f) {
    const e = {};
    if (!f.placa?.trim()) e.placa = 'Requerida';
    if (!f.marca?.trim()) e.marca = 'Requerida';
    if (!f.modelo?.trim()) e.modelo = 'Requerido';
    if (!f.anio || f.anio < 1950 || f.anio > 2100) e.anio = 'Año inválido';
    if (!f.color?.trim()) e.color = 'Requerido';
    if (f.precio === '' || Number(f.precio) < 0) e.precio = 'Precio inválido';
    return e;
  }

  function set(campo) {
    return (ev) => {
      const nuevo = { ...form, [campo]: ev.target.value };
      setForm(nuevo);
      setErrores(validar(nuevo));
    };
  }

  function submit(e) {
    e.preventDefault();
    const errs = validar(form);
    setErrores(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ ...form, placa: form.placa.trim().toUpperCase(), anio: Number(form.anio), precio: Number(form.precio) });
  }

  const campo = (k, label, props = {}) => (
    <div>
      <label className="label">{label}</label>
      <input className={`input ${errores[k] ? 'border-estado-vendido' : ''}`} value={form[k] ?? ''} onChange={set(k)} {...props} />
      {errores[k] && <p className="mt-1 text-xs font-medium text-estado-vendido">{errores[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {campo('placa', 'Placa / Código', { placeholder: 'PYE-1234' })}
        {campo('marca', 'Marca', { placeholder: 'Toyota' })}
        {campo('modelo', 'Modelo', { placeholder: 'Corolla' })}
        {campo('anio', 'Año', { type: 'number', min: 1950, max: 2100 })}
        {campo('color', 'Color', { placeholder: 'Blanco' })}
        {campo('precio', 'Precio (USD)', { type: 'number', min: 0, step: '0.01' })}

        <div>
          <label className="label">Categoría</label>
          <select className="input" value={form.categoria} onChange={set('categoria')}>
            {CATEGORIAS.map((c) => <option key={c.valor} value={c.valor}>{c.texto}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Estado</label>
          <select className="input" value={form.estado} onChange={set('estado')}>
            <option value="disponible">Disponible</option>
            <option value="reservado">Reservado</option>
            <option value="vendido">Vendido</option>
          </select>
        </div>
      </div>

      <div>
        <label className="label">URL de imagen</label>
        <input className="input" value={form.image_url ?? ''} onChange={set('image_url')} placeholder="https://images.unsplash.com/..." />
      </div>

      <div>
        <label className="label">Descripción</label>
        <textarea className="input min-h-[90px]" value={form.descripcion ?? ''} onChange={set('descripcion')} placeholder="Detalles del vehículo..." />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="submit" disabled={guardando} className="btn-primary">
          {guardando ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          Guardar vehículo
        </button>
      </div>
    </form>
  );
}
