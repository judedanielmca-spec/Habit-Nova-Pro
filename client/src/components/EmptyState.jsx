import React from 'react';
import { Sparkles, Plus, CheckCircle2 } from 'lucide-react';

export default function EmptyState({ onAction, message, subtext, actionLabel = 'Create Habit' }) {
  return (
    <div className="empty-state-card">
      <div className="empty-icon-circle">
        <Sparkles size={32} className="empty-icon" />
      </div>
      <h3 className="empty-title">{message || 'No habits found'}</h3>
      <p className="empty-subtext">
        {subtext || 'Build consistency by creating your daily or weekly goals.'}
      </p>
      {onAction && (
        <button className="btn btn-primary btn-empty-action" onClick={onAction}>
          <Plus size={16} />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
