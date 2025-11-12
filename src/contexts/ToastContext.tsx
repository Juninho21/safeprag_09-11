import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastMessage {
  id: number;
  text: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  notify: (text: string, variant?: ToastVariant) => void;
  current: ToastMessage | null;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [current, setCurrent] = useState<ToastMessage | null>(null);

  const notify = useCallback((text: string, variant: ToastVariant = 'info') => {
    const id = Date.now();
    setCurrent({ id, text, variant });
  }, []);

  // Auto-hide after 3s
  useEffect(() => {
    if (!current) return;
    const t = setTimeout(() => setCurrent(null), 3000);
    return () => clearTimeout(t);
  }, [current]);

  return (
    <ToastContext.Provider value={{ notify, current }}>
      {children}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast deve ser usado dentro de ToastProvider');
  }
  return ctx;
}

export const ToastBar: React.FC<{ className?: string }> = ({ className }) => {
  const { current } = useToast();
  if (!current) return null;
  const base = 'inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs shadow-sm ';
  const variantClass = current.variant === 'success'
    ? 'bg-green-50 text-green-700 border border-green-200'
    : current.variant === 'error'
      ? 'bg-red-50 text-red-700 border border-red-200'
      : 'bg-gray-50 text-gray-700 border border-gray-200';
  return (
    <div className={`${base}${variantClass} ${className || ''}`} role="status" aria-live="polite">
      <span className="truncate max-w-[260px]" title={current.text}>{current.text}</span>
    </div>
  );
};