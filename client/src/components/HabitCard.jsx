import React from 'react';
import { Check, Flame, Edit3, Trash2, Calendar, Target } from 'lucide-react';

export default function HabitCard({ habit, onToggle, onEdit, onDelete }) {
  const isCompleted = Boolean(habit.completedToday);

  return (
    <div className={`habit-card ${isCompleted ? 'habit-completed' : ''}`}>
      {/* Left Accent Strip */}
      <div 
        className="habit-accent-strip" 
        style={{ backgroundColor: habit.color || '#3b82f6' }} 
      />

      <div className="habit-card-main">
        {/* Checkbox Trigger */}
        <button
          type="button"
          className={`habit-checkbox ${isCompleted ? 'checked' : ''}`}
          onClick={() => onToggle(habit.id)}
          aria-label={isCompleted ? `Mark ${habit.name} as incomplete` : `Mark ${habit.name} as complete`}
          style={isCompleted ? { backgroundColor: habit.color || '#10b981', borderColor: habit.color || '#10b981' } : {}}
        >
          {isCompleted && <Check size={18} strokeWidth={3} className="check-icon" />}
        </button>

        {/* Habit Content */}
        <div className="habit-content">
          <div className="habit-header-row">
            <h4 className={`habit-name ${isCompleted ? 'strikethrough' : ''}`}>
              {habit.name}
            </h4>
            <div className="habit-tags">
              <span className="badge badge-frequency">
                {habit.frequency === 'daily' ? 'Daily' : 'Weekly'}
              </span>
              {habit.category && (
                <span 
                  className="badge badge-category"
                  style={{ 
                    backgroundColor: `${habit.color || '#3b82f6'}18`,
                    color: habit.color || '#3b82f6',
                    borderColor: `${habit.color || '#3b82f6'}40`
                  }}
                >
                  {habit.category}
                </span>
              )}
            </div>
          </div>

          {habit.description && (
            <p className="habit-description">{habit.description}</p>
          )}

          {/* Habit Metrics Footer */}
          <div className="habit-metrics-row">
            {/* Streak */}
            <div className="metric-item streak-metric" title="Current consecutive streak">
              <Flame size={15} className={`flame-icon ${habit.currentStreak > 0 ? 'active' : ''}`} />
              <span className="metric-text">
                <strong>{habit.currentStreak || 0}</strong> {habit.currentStreak === 1 ? 'day' : 'days'} streak
              </span>
            </div>

            {/* Target */}
            <div className="metric-item" title="Goal Target">
              <Target size={14} className="metric-icon" />
              <span className="metric-text">
                Target: {habit.target || 1}x {habit.frequency}
              </span>
            </div>

            {/* Mini 7-day dot trail */}
            {habit.recentHistory && habit.recentHistory.length > 0 && (
              <div className="recent-dots-container" title="Last 7 days completion">
                {habit.recentHistory.map((hItem, idx) => (
                  <span
                    key={idx}
                    className={`history-dot ${hItem.isCompleted ? 'dot-completed' : 'dot-missed'}`}
                    style={hItem.isCompleted ? { backgroundColor: habit.color || '#10b981' } : {}}
                    title={`${hItem.date}: ${hItem.isCompleted ? 'Completed' : 'Missed'}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="habit-actions">
          <button
            className="action-btn edit-btn"
            onClick={() => onEdit(habit)}
            title="Edit habit details"
            aria-label="Edit habit"
          >
            <Edit3 size={15} />
          </button>
          <button
            className="action-btn delete-btn"
            onClick={() => onDelete(habit)}
            title="Delete habit"
            aria-label="Delete habit"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
