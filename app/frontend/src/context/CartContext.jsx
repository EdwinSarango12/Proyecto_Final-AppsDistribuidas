// ============================================================================
//  Contexto del carrito / lista de interés. Sincroniza con el backend
//  (tabla carritos) cuando el usuario está autenticado.
// ============================================================================
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { reservasApi } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { autenticado } = useAuth();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(false);

  const refrescar = useCallback(async () => {
    if (!autenticado) { setItems([]); return; }
    setCargando(true);
    try {
      const { data } = await reservasApi.verCarrito();
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setCargando(false);
    }
  }, [autenticado]);

  useEffect(() => { refrescar(); }, [refrescar]);

  async function agregar(vehiculoId) {
    await reservasApi.agregar(vehiculoId);
    await refrescar();
  }
  async function quitar(vehiculoId) {
    await reservasApi.quitar(vehiculoId);
    await refrescar();
  }

  const total = items.reduce((s, i) => s + Number(i.precio), 0);
  const value = { items, total, cantidad: items.length, cargando, agregar, quitar, refrescar };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
