import { X } from 'lucide-react';

// Modal genérico reutilizable (formularios admin, confirmaciones).
export default function Modal({ abierto, onClose, titulo, children, ancho = 'max-w-2xl' }) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className={`animate-fade-in relative w-full ${ancho} rounded-2xl bg-white shadow-card-hover`}>
        <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
          <h3 className="font-display text-lg font-semibold text-ink-900">{titulo}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink-700">
            <X size={20} />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
