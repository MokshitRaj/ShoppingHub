import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CartIcon, HeartIcon, CheckIcon, InfoIcon } from './Icons';

/**
 * Toast notifications — smooth slide-in messages for cart/wishlist actions.
 */
const ToastContext = createContext({ toast: () => {} });
let idCounter = 0;

const ICONS = {
  cart: CartIcon,
  heart: HeartIcon,
  check: CheckIcon,
  info: InfoIcon,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (message, { icon = 'cart', duration = 2600 } = {}) => {
      const id = ++idCounter;
      setToasts((t) => [...t.slice(-2), { id, message, icon }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Toast stack */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => {
          const Icon = ICONS[t.icon] || CartIcon;
          return (
            <div key={t.id} className="toast">
              <span className="toast__icon"><Icon size={15} /></span>
              {t.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
