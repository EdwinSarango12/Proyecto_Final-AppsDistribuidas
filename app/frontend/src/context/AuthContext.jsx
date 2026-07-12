// ============================================================================
//  Contexto de autenticación: guarda el usuario + token en localStorage
//  y expone login / register / logout a toda la app.
// ============================================================================
import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const raw = localStorage.getItem('usuario');
    return raw ? JSON.parse(raw) : null;
  });
  const [cargando, setCargando] = useState(false);

  function persistir(token, usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    setUsuario(usuario);
  }

  async function login(loginId, password) {
    setCargando(true);
    try {
      const { data } = await authApi.login(loginId, password);
      persistir(data.token, data.usuario);
      return data.usuario;
    } finally {
      setCargando(false);
    }
  }

  async function register(datos) {
    setCargando(true);
    try {
      const { data } = await authApi.register(datos);
      persistir(data.token, data.usuario);
      return data.usuario;
    } finally {
      setCargando(false);
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  // Al montar, revalida el token contra el backend (por si expiró).
  useEffect(() => {
    if (localStorage.getItem('token')) {
      authApi.me().catch(() => logout());
    }
  }, []);

  const value = {
    usuario,
    cargando,
    esAdmin: usuario?.rol === 'admin',
    autenticado: !!usuario,
    login,
    register,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
