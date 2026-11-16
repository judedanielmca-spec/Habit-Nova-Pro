import React, { useState, useMemo } from 'react';
import { 
  ListChecks, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Flame, 
  Calendar, 
  Target, 
  ArrowUpDown 
} from 'lucide-react';
import { useHabits } from '../hooks/useHabits';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HabitsManagementPage({ onOpenAddModal, onEditHabit, onDeleteHabit }) {
  const { habits, loading } = useHabits();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('createdAt'); // 'createdAt' | 'name' | 'streak' | 'completions'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' | 'desc'

  const filteredAndSortedHabits = useMemo(() => {
    const filtered = habits.filter(h => 
      h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.description && h.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (h.category && h.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'streak') {
        comparison = (a.currentStreak || 0) - (b.currentStreak || 0);
      } else if (sortBy === 'completions') {
        comparison = (a.totalCompletions || 0) - (b.totalCompletions || 0);
      } else {
        comparison = new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [habits, searchQuery, sortBy, sortOrder]);

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="management-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Habits</h1>
          <p className="page-subtitle">
            Configure, edit, and organize all your habit routines and goals in one place.
          </p>
        </div>
        <button className="btn btn-primary" onClick={onOpenAddModal}>
          <Plus size={18} />
          <span>Add New Habit</span>
        </button>
      </div>

      {/* Control bar */}
      <div className="management-controls">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search all habits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sort-buttons-row">
          <span className="sort-label">Sort by:</span>
          <button 
            className={`sort-btn ${sortBy === 'createdAt' ? 'active' : ''}`}
            onClick={() => toggleSort('createdAt')}
          >
            Date Added <ArrowUpDown size={13} />
          </button>
          <button 
            className={`sort-btn ${sortBy === 'name' ? 'active' : ''}`}
            onClick={() => toggleSort('name')}
          >
            Name <ArrowUpDown size={13} />
          </button>
          <button 
            className={`sort-btn ${sortBy === 'streak' ? 'active' : ''}`}
            onClick={() => toggleSort('streak')}
          >
            Streak <ArrowUpDown size={13} />
          </button>
          <button 
            className={`sort-btn ${sortBy === 'completions' ? 'active' : ''}`}
            onClick={() => toggleSort('completions')}
          >
            Total Checkoffs <ArrowUpDown size={13} />
          </button>
        </div>
      </div>

      {loading && habits.length === 0 ? (
        <LoadingSpinner text="Loading habits..." />
      ) : filteredAndSortedHabits.length > 0 ? (
        <div className="management-table-container">
          <table className="management-table">
            <thead>
              <tr>
                <th>Habit Name</th>
                <th>Category</th>
                <th>Frequency & Target</th>
                <th>Current Streak</th>
                <th>Total Checkoffs</th>
                <th>Created</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedHabits.map((habit) => (
                <tr key={habit.id}>
                  <td>
                    <div className="habit-title-cell">
                      <span 
                        className="color-dot" 
                        style={{ backgroundColor: habit.color || '#3b82f6' }} 
                      />
                      <div>
                        <span className="cell-name">{habit.name}</span>
                        {habit.description && (
                          <span className="cell-desc">{habit.description}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span 
                      className="badge badge-category"
                      style={{
                        backgroundColor: `${habit.color || '#3b82f6'}18`,
                        color: habit.color || '#3b82f6',
                        borderColor: `${habit.color || '#3b82f6'}40`
                      }}
                    >
                      {habit.category || 'General'}
                    </span>
                  </td>
                  <td>
                    <div className="cell-target-info">
                      <span className="badge badge-frequency">{habit.frequency}</span>
                      <span className="cell-sub">{habit.target || 1}x per {habit.frequency}</span>
                    </div>
                  </td>
                  <td>
                    <div className="streak-badge-cell">
                      <Flame size={14} className={habit.currentStreak > 0 ? 'flame-active' : 'flame-muted'} />
                      <span>{habit.currentStreak || 0} days</span>
                    </div>
                  </td>
                  <td>
                    <span className="cell-completions-count">
                      {habit.totalCompletions || 0} times
                    </span>
                  </td>
                  <td>
                    <span className="cell-date">
                      {habit.createdAt ? new Date(habit.createdAt).toLocaleDateString() : '—'}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="table-actions">
                      <button
                        className="action-btn edit-btn"
                        onClick={() => onEditHabit(habit)}
                        title="Edit Habit"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => onDeleteHabit(habit)}
                        title="Delete Habit"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          message="No habits found"
          subtext={searchQuery ? 'No habits match your search criteria.' : 'You have not added any habits yet.'}
          onAction={onOpenAddModal}
          actionLabel="Create Habit"
        />
      )}
    </div>
  );
}
