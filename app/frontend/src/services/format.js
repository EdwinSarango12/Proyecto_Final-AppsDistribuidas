// Utilidades de formato compartidas por el frontend.

export const formatoUSD = new Intl.NumberFormat('es-EC', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function precio(n) {
  return formatoUSD.format(Number(n) || 0);
}

// Metadatos visuales por estado del vehículo.
export const ESTADO_META = {
  disponible: { texto: 'Disponible', clase: 'bg-estado-disponible/10 text-estado-disponible' },
  reservado:  { texto: 'Reservado',  clase: 'bg-estado-reservado/10 text-estado-reservado' },
  vendido:    { texto: 'Vendido',    clase: 'bg-estado-vendido/10 text-estado-vendido' },
};

export const CATEGORIAS = [
  { valor: 'sedan', texto: 'Sedán' },
  { valor: 'suv', texto: 'SUV' },
  { valor: 'camioneta', texto: 'Camioneta' },
  { valor: 'hatchback', texto: 'Hatchback' },
  { valor: 'deportivo', texto: 'Deportivo' },
  { valor: 'motocicleta', texto: 'Motocicleta' },
];

export function categoriaTexto(valor) {
  return CATEGORIAS.find((c) => c.valor === valor)?.texto || valor;
}

// Imagen de reemplazo (data-URI SVG) si la foto remota no carga.
export const IMG_FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="#e7ebf3"/>
      <path d="M250 300l25-70a30 30 0 0 1 28-20h194a30 30 0 0 1 28 20l25 70" fill="none" stroke="#9fb0cc" stroke-width="14" stroke-linecap="round"/>
      <rect x="235" y="300" width="330" height="70" rx="16" fill="#cbd4e3"/>
      <circle cx="305" cy="372" r="26" fill="#6d84ac"/>
      <circle cx="495" cy="372" r="26" fill="#6d84ac"/>
      <text x="400" y="440" font-family="sans-serif" font-size="24" fill="#6d84ac" text-anchor="middle">Sin imagen</text>
    </svg>`
  );
