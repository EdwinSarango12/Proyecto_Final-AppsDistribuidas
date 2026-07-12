// ============================================================================
//  Cliente HTTP centralizado (axios). Inyecta el JWT en cada petición.
//  baseURL '/api' -> lo sirve el mismo nodo (Express) detrás de NGINX.
// ============================================================================
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Interceptor: añade Authorization si hay token guardado.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de respuesta: si el token expira (401), limpia sesión.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      // Token inválido/expirado: forzar re-login sólo si ya había sesión.
      const enLogin = window.location.pathname.includes('/login');
      if (!enLogin && err.config?.url !== '/auth/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      }
    }
    return Promise.reject(err);
  }
);

// ---- Servicios agrupados por dominio ----
export const authApi = {
  login: (login, password) => api.post('/auth/login', { login, password }),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

export const vehiculosApi = {
  list: (params) => api.get('/vehiculos', { params }),
  get: (id) => api.get(`/vehiculos/${id}`),
  marcas: () => api.get('/vehiculos/marcas'),
  stats: () => api.get('/vehiculos/stats'),
  create: (data) => api.post('/vehiculos', data),
  update: (id, data) => api.put(`/vehiculos/${id}`, data),
  remove: (id) => api.delete(`/vehiculos/${id}`),
};

export const reservasApi = {
  verCarrito: () => api.get('/reservas/carrito'),
  agregar: (vehiculoId) => api.post('/reservas/carrito', { vehiculoId }),
  quitar: (vehiculoId) => api.delete(`/reservas/carrito/${vehiculoId}`),
  reservar: (vehiculoId) => api.post('/reservas/reservar', { vehiculoId }),
  comprar: (vehiculoId) => api.post('/reservas/comprar', { vehiculoId }),
  mias: () => api.get('/reservas'),
};

export const healthApi = { get: () => api.get('/health') };

export default api;
