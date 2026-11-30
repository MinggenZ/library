import React, { useEffect } from 'react';
import './ConfirmDialog.css';

function ConfirmDialog({ title, message, confirmText = 'Xác nhận', isProcessing, onConfirm, onCancel }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isProcessing) onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel, isProcessing]);

  return (
    <div
      className="modal-backdrop"
      onClick={() => !isProcessing && onCancel()}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <h3 id="confirm-dialog-title" className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>
        <div className="confirm-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isProcessing}>
            Hủy bỏ
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={isProcessing}>
            {isProcessing ? 'Đang xử lý...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
