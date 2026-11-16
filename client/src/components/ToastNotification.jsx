import React from 'react';
import { useToast } from '../hooks/useToast';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(toast => {
        let icon = <Info size={18} className="toast-icon info" />;
        if (toast.type === 'success') {
          icon = <CheckCircle2 size={18} className="toast-icon success" />;
        } else if (toast.type === 'error') {
          icon = <AlertCircle size={18} className="toast-icon error" />;
        }

        return (
          <div key={toast.id} className={`toast-card toast-${toast.type}`}>
            <div className="toast-content">
              {icon}
              <span className="toast-message">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="toast-close"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
