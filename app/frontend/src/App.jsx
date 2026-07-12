import { Routes, Route } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Catalogo from './pages/Catalogo';
import Detalle from './pages/Detalle';
import Login from './pages/Login';
import Register from './pages/Register';
import Carrito from './pages/Carrito';
import Reservas from './pages/Reservas';
import Dashboard from './pages/admin/Dashboard';
import VehiculosAdmin from './pages/admin/VehiculosAdmin';
import ReservasAdmin from './pages/admin/ReservasAdmin';

export default function App() {
  return (
    <Routes>
      {/* Autenticación (sin layout) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Sitio público */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Catalogo />} />
        <Route path="/vehiculo/:id" element={<Detalle />} />
        <Route path="/carrito" element={<ProtectedRoute><Carrito /></ProtectedRoute>} />
        <Route path="/reservas" element={<ProtectedRoute><Reservas /></ProtectedRoute>} />
      </Route>

      {/* Panel de administración (sólo rol admin) */}
      <Route
        path="/admin"
        element={<ProtectedRoute rol="admin"><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Dashboard />} />
        <Route path="vehiculos" element={<VehiculosAdmin />} />
        <Route path="reservas" element={<ReservasAdmin />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Catalogo />} />
    </Routes>
  );
}
