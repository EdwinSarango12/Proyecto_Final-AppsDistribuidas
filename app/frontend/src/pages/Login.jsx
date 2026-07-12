import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Car, LogIn, Loader2, User, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [form, setForm] = useState({ login: '', password: '' });
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from || '/';

  async function submit(e) {
    e.preventDefault();
    setEnviando(true);
    try {
      const usuario = await login(form.login, form.password);
      toast.exito(`Bienvenido, ${usuario.nombre}`);
      navigate(usuario.rol === 'admin' ? '/admin' : destino, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.error || 'No se pudo iniciar sesión');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel visual */}
      <div className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <div className="absolute inset-0 opacity-40"
             style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, #2f6bff66, transparent 45%), radial-gradient(circle at 70% 70%, #1a338f88, transparent 50%)' }} />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600"><Car size={22} /></span>
            <span className="font-display text-xl font-bold">AutoDistribuido</span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-tight">Bienvenido de vuelta a tu concesionario digital.</h2>
            <p className="mt-4 max-w-md text-ink-200">Gestiona tu inventario o encuentra tu próximo vehículo con disponibilidad en tiempo real.</p>
          </div>
          <p className="text-sm text-ink-400">Aplicaciones Distribuidas · Balanceo + Replicación</p>
        </div>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center bg-ink-50 p-6">
        <div className="w-full max-w-md animate-fade-in">
          <div className="mb-8 text-center lg:hidden">
            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white"><Car size={24} /></span>
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-900">Iniciar sesión</h1>
          <p className="mt-2 text-ink-500">Ingresa tus credenciales para continuar.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label className="label">Usuario o email</label>
              <div className="relative">
                <User size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input className="input pl-10" placeholder="admin" value={form.login}
                       onChange={(e) => setForm({ ...form, login: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="label">Contraseña</label>
              <div className="relative">
                <Lock size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input type="password" className="input pl-10" placeholder="••••••••" value={form.password}
                       onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <button type="submit" disabled={enviando} className="btn-primary w-full py-3">
              {enviando ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
              Ingresar
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            ¿No tienes cuenta? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Regístrate</Link>
          </p>

          <div className="mt-6 rounded-xl bg-brand-50 p-4 text-sm text-ink-600">
            <p className="font-semibold text-brand-700">Credenciales de prueba</p>
            <p>Admin: <code className="font-mono">admin / admin123</code></p>
            <p>Cliente: <code className="font-mono">cliente / cliente123</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
