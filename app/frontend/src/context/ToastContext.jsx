// ============================================================================
//  Contexto de notificaciones (toasts). Muestra mensajes flotantes de
//  éxito/error/info con auto-cierre y animación.
// ============================================================================
import { createContext, useContext, useCallback, useState } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ICONOS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};
const COLORES = {
  success: 'ring-estado-disponible/30 text-estado-disponible',
  error: 'ring-estado-vendido/30 text-estado-vendido',
  info: 'ring-brand-400/30 text-brand-600',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const quitar = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const notificar = useCallback((mensaje, tipo = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, mensaje, tipo }]);
    setTimeout(() => quitar(id), 3800);
  }, [quitar]);

  const value = {
    exito: (m) => notificar(m, 'success'),
    error: (m) => notificar(m, 'error'),
    info: (m) => notificar(m, 'info'),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-3">
        {toasts.map((t) => {
          const Icon = ICONOS[t.tipo];
          return (
            <div
              key={t.id}
              className={`animate-fade-in flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card-hover ring-1 ${COLORES[t.tipo]}`}
            >
              <Icon size={20} />
              <span className="text-sm font-medium text-ink-800">{t.mensaje}</span>
              <button onClick={() => quitar(t.id)} className="ml-2 text-ink-400 hover:text-ink-700">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>');
  return ctx;
}
