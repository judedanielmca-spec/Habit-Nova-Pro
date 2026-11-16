import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, habitName }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog modal-danger" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="danger-icon-wrapper">
              <AlertTriangle size={20} className="danger-icon" />
            </div>
            <h3 className="modal-title">Delete Habit</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body-content">
          <p>
            Are you sure you want to delete <strong>"{habitName}"</strong>?
          </p>
          <p className="warning-text">
            This action will permanently delete the habit and all of its historical completion records. This action cannot be undone.
          </p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            <Trash2 size={16} />
            <span>Delete Habit</span>
          </button>
        </div>
      </div>
    </div>
  );
}
