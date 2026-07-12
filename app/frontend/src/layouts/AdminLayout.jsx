import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Car, LayoutDashboard, ListTree, ClipboardList, LogOut, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Layout del panel de administración: sidebar oscuro + área de trabajo clara.
// Visualmente MUY distinto del sitio público (tema oscuro, densidad de datos).
export default function AdminLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const item = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-brand-600 text-white shadow-card' : 'text-ink-300 hover:bg-white/5 hover:text-white'
    }`;

  return (
    <div className="flex min-h-screen bg-ink-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-ink-900 p-5 lg:flex">
        <Link to="/admin" className="mb-8 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><Car size={20} /></span>
          <span className="font-display text-lg font-bold text-white">Panel Admin</span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1.5">
          <NavLink to="/admin" end className={item}><LayoutDashboard size={18} /> Dashboard</NavLink>
          <NavLink to="/admin/vehiculos" className={item}><ListTree size={18} /> Vehículos</NavLink>
          <NavLink to="/admin/reservas" className={item}><ClipboardList size={18} /> Reservas</NavLink>
        </nav>

        <div className="mt-auto space-y-2">
          <Link to="/" className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-ink-400 hover:text-white">
            <ExternalLink size={16} /> Ver sitio público
          </Link>
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-sm font-semibold text-white">{usuario?.username}</p>
            <p className="text-xs text-ink-400">Administrador</p>
            <button onClick={() => { logout(); navigate('/'); }} className="mt-2 inline-flex items-center gap-1 text-xs text-ink-300 hover:text-white">
              <LogOut size={14} /> Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Barra superior móvil */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-ink-900 px-4 py-3 lg:hidden">
        <Link to="/admin" className="flex items-center gap-2 text-white">
          <Car size={20} className="text-brand-400" /> <span className="font-display font-bold">Panel Admin</span>
        </Link>
        <div className="flex items-center gap-3 text-xs text-ink-300">
          <Link to="/admin/vehiculos" className="hover:text-white">Vehículos</Link>
          <Link to="/admin/reservas" className="hover:text-white">Reservas</Link>
          <Link to="/" className="hover:text-white">Sitio</Link>
        </div>
      </div>

      {/* Contenido */}
      <div className="flex-1 pt-14 lg:ml-64 lg:pt-0">
        <div className="mx-auto max-w-6xl p-5 sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
