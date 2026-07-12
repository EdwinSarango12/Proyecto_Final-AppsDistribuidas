import { useState } from 'react';
import { IMG_FALLBACK } from '../services/format';

// <img> con reemplazo automático si la foto remota (Unsplash) no carga.
export default function VehicleImage({ src, alt, className }) {
  const [error, setError] = useState(false);
  return (
    <img
      src={error || !src ? IMG_FALLBACK : src}
      alt={alt}
      loading="lazy"
      onError={() => setError(true)}
      className={className}
    />
  );
}
