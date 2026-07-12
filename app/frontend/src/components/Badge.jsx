import { ESTADO_META } from '../services/format';

// Insignia de estado del vehículo (disponible / reservado / vendido).
export default function Badge({ estado }) {
  const meta = ESTADO_META[estado] || { texto: estado, clase: 'bg-ink-100 text-ink-600' };
  return <span className={`badge ${meta.clase}`}>{meta.texto}</span>;
}
