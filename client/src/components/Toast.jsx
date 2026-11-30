import React from 'react';
import './Toast.css';

function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type}`} role="status" aria-live="polite">
      <span className="toast-icon" aria-hidden="true">
        {toast.type === 'error' ? '!' : '✓'}
      </span>
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Đóng thông báo">
        ×
      </button>
    </div>
  );
}

export default Toast;
