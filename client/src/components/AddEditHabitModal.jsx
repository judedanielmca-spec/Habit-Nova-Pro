import React, { useState, useEffect } from 'react';
import { X, Check, Sparkles } from 'lucide-react';

const CATEGORIES = [
  'Fitness',
  'Health',
  'Learning',
  'Productivity',
  'Mindfulness',
  'Creativity',
  'Finance',
  'General'
];

const COLOR_PRESETS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#6366f1'  // Indigo
];

export default function AddEditHabitModal({ isOpen, onClose, onSave, editingHabit = null }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [target, setTarget] = useState(1);
  const [category, setCategory] = useState('General');
  const [color, setColor] = useState('#3b82f6');
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name || '');
      setDescription(editingHabit.description || '');
      setFrequency(editingHabit.frequency || 'daily');
      setTarget(editingHabit.target || 1);
      setCategory(editingHabit.category || 'General');
      setColor(editingHabit.color || '#3b82f6');
    } else {
      setName('');
      setDescription('');
      setFrequency('daily');
      setTarget(1);
      setCategory('General');
      setColor('#3b82f6');
    }
    setValidationError('');
  }, [editingHabit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setValidationError('Please enter a habit name.');
      return;
    }

    try {
      setIsSubmitting(true);
      setValidationError('');
      await onSave({
        name: name.trim(),
        description: description.trim(),
        frequency,
        target: parseInt(target, 10) || 1,
        category,
        color
      });
      onClose();
    } catch (err) {
      setValidationError(err.message || 'Failed to save habit');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <Sparkles size={20} className="modal-icon" />
            <h3 className="modal-title">
              {editingHabit ? 'Edit Habit' : 'Create New Habit'}
            </h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {validationError && (
            <div className="form-error-banner" role="alert">
              {validationError}
            </div>
          )}

          {/* Name */}
          <div className="form-group">
            <label htmlFor="habit-name" className="form-label">
              Habit Name <span className="required">*</span>
            </label>
            <input
              id="habit-name"
              type="text"
              className="form-input"
              placeholder="e.g., Read 20 Pages, Morning Workout, Meditate"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationError) setValidationError('');
              }}
              autoFocus
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="habit-desc" className="form-label">
              Description <span className="optional">(optional)</span>
            </label>
            <textarea
              id="habit-desc"
              rows={2}
              className="form-textarea"
              placeholder="What does success look like for this habit?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={250}
            />
          </div>

          {/* Frequency & Target */}
          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Frequency</label>
              <div className="radio-button-group">
                <button
                  type="button"
                  className={`radio-tab ${frequency === 'daily' ? 'active' : ''}`}
                  onClick={() => setFrequency('daily')}
                >
                  Daily
                </button>
                <button
                  type="button"
                  className={`radio-tab ${frequency === 'weekly' ? 'active' : ''}`}
                  onClick={() => setFrequency('weekly')}
                >
                  Weekly
                </button>
              </div>
            </div>

            <div className="form-group flex-1">
              <label htmlFor="habit-target" className="form-label">
                Target Frequency
              </label>
              <input
                id="habit-target"
                type="number"
                min={1}
                max={frequency === 'daily' ? 10 : 7}
                className="form-input"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              />
            </div>
          </div>

          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="category-chips">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`chip ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Color Tag */}
          <div className="form-group">
            <label className="form-label">Accent Color</label>
            <div className="color-presets-row">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`color-swatch ${color === preset ? 'active' : ''}`}
                  style={{ backgroundColor: preset }}
                  onClick={() => setColor(preset)}
                  aria-label={`Select color ${preset}`}
                >
                  {color === preset && <Check size={14} color="#ffffff" />}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : editingHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
