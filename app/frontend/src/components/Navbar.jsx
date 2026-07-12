import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Car, ShoppingCart, LayoutDashboard, LogOut, LogIn, Menu, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

// Barra de navegación del sitio público.
export default function Navbar() {
  const { usuario, autenticado, esAdmin, logout } = useAuth();
  const { cantidad } = useCart();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);

  const salir = () => { logout(); navigate('/'); };

  const linkClase = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-brand-600' : 'text-ink-600 hover:text-ink-900'}`;

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/80 backdrop-blur-lg">
      <nav className="container-app flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-card">
            <Car size={20} />
          </span>
          <span className="font-display text-lg font-bold text-ink-900">
            Auto<span className="text-brand-600">Distribuido</span>
          </span>
        </Link>

        {/* Enlaces escritorio */}
        <div className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={linkClase} end>Catálogo</NavLink>
          {autenticado && <NavLink to="/reservas" className={linkClase}>Mis reservas</NavLink>}
          {esAdmin && (
            <NavLink to="/admin" className={linkClase}>
              <span className="inline-flex items-center gap-1"><LayoutDashboard size={16} /> Admin</span>
            </NavLink>
          )}
        </div>

        <div className="flex items-center gap-3">
          {autenticado && (
            <Link to="/carrito" className="relative rounded-xl p-2 text-ink-600 hover:bg-ink-50 hover:text-brand-600">
              <ShoppingCart size={22} />
              {cantidad > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                  {cantidad}
                </span>
              )}
            </Link>
          )}

          {autenticado ? (
            <div className="hidden items-center gap-3 md:flex">
              <span className="flex items-center gap-1.5 text-sm text-ink-600">
                <User size={16} /> {usuario.username}
                <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-ink-500">{usuario.rol}</span>
              </span>
              <button onClick={salir} className="btn-ghost px-3 py-2"><LogOut size={16} /></button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary hidden md:inline-flex"><LogIn size={16} /> Ingresar</Link>
          )}

          <button className="rounded-lg p-2 text-ink-700 md:hidden" onClick={() => setAbierto((v) => !v)}>
            {abierto ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Menú móvil */}
      {abierto && (
        <div className="border-t border-ink-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" className={linkClase} end onClick={() => setAbierto(false)}>Catálogo</NavLink>
            {autenticado && <NavLink to="/reservas" className={linkClase} onClick={() => setAbierto(false)}>Mis reservas</NavLink>}
            {esAdmin && <NavLink to="/admin" className={linkClase} onClick={() => setAbierto(false)}>Panel Admin</NavLink>}
            {autenticado
              ? <button onClick={salir} className="btn-ghost mt-2"><LogOut size={16} /> Salir ({usuario.username})</button>
              : <Link to="/login" className="btn-primary mt-2" onClick={() => setAbierto(false)}><LogIn size={16} /> Ingresar</Link>}
          </div>
        </div>
      )}
    </header>
  );
}
