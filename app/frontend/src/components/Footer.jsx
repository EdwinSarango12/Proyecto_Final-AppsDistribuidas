import { Car, Github, Server } from 'lucide-react';

// Pie de página profesional del sitio público.
export default function Footer() {
  return (
    <footer className="mt-20 border-t border-ink-100 bg-white">
      <div className="container-app grid gap-8 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Car size={20} /></span>
            <span className="font-display text-lg font-bold text-ink-900">AutoDistribuido</span>
          </div>
          <p className="max-w-md text-sm text-ink-500">
            Plataforma distribuida de gestión y venta de vehículos. Proyecto académico de
            <span className="font-medium text-ink-700"> Aplicaciones Distribuidas</span>: balanceo de carga con NGINX,
            replicación MySQL master-slave y despliegue con Docker Compose.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-ink-800">Plataforma</h4>
          <ul className="space-y-2 text-sm text-ink-500">
            <li>Catálogo de vehículos</li>
            <li>Reservas y compras</li>
            <li>Panel de administración</li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-ink-800">Arquitectura</h4>
          <ul className="space-y-2 text-sm text-ink-500">
            <li className="inline-flex items-center gap-2"><Server size={15} /> 3 nodos balanceados</li>
            <li className="inline-flex items-center gap-2"><Server size={15} /> BD replicada</li>
            <li className="inline-flex items-center gap-2"><Github size={15} /> Contenedores Docker</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-100 py-5 text-center text-sm text-ink-400">
        © {new Date().getFullYear()} AutoDistribuido · Universidad · Aplicaciones Distribuidas
      </div>
    </footer>
  );
}
