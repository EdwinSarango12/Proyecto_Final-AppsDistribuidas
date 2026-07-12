import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, UserPlus, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const [form, setForm] = useState({ nombre: '', email: '', username: '', password: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Validación visual en tiempo real.
  function validar(f) {
    const e = {};
    if (f.nombre.trim().length < 3) e.nombre = 'Mínimo 3 caracteres';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Email inválido';
    if (f.username.trim().length < 3) e.username = 'Mínimo 3 caracteres';
    if (f.password.length < 6) e.password = 'Mínimo 6 caracteres';
    return e;
  }

  function cambiar(campo) {
    return (ev) => {
      const nuevo = { ...form, [campo]: ev.target.value };
      setForm(nuevo);
      setErrores(validar(nuevo));
    };
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validar(form);
    setErrores(errs);
    if (Object.keys(errs).length) return;

    setEnviando(true);
    try {
      const u = await register(form);
      toast.exito(`Cuenta creada. ¡Bienvenido, ${u.nombre}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'No se pudo registrar');
    } finally {
      setEnviando(false);
    }
  }

  const campos = [
    { k: 'nombre', label: 'Nombre completo', type: 'text', ph: 'Juan Pérez' },
    { k: 'email', label: 'Email', type: 'email', ph: 'juan@correo.com' },
    { k: 'username', label: 'Usuario', type: 'text', ph: 'juanp' },
    { k: 'password', label: 'Contraseña', type: 'password', ph: '••••••••' },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6">
      <div className="w-full max-w-md animate-fade-in">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 text-white"><Car size={24} /></span>
          <span className="font-display text-xl font-bold text-ink-900">AutoDistribuido</span>
        </Link>

        <div className="card p-8">
          <h1 className="font-display text-2xl font-bold text-ink-900">Crear cuenta</h1>
          <p className="mt-1 text-sm text-ink-500">Regístrate para reservar y comprar vehículos.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {campos.map((c) => (
              <div key={c.k}>
                <label className="label">{c.label}</label>
                <input
                  type={c.type}
                  className={`input ${errores[c.k] ? 'border-estado-vendido focus:ring-estado-vendido/30' : ''}`}
                  placeholder={c.ph}
                  value={form[c.k]}
                  onChange={cambiar(c.k)}
                />
                {errores[c.k] && <p className="mt-1 text-xs font-medium text-estado-vendido">{errores[c.k]}</p>}
              </div>
            ))}

            <button type="submit" disabled={enviando} className="btn-primary w-full py-3">
              {enviando ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
              Registrarme
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-500">
            ¿Ya tienes cuenta? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
