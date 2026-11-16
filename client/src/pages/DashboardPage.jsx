import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Flame, 
  Layers, 
  Search, 
  Filter, 
  Plus, 
  Sparkles 
} from 'lucide-react';
import { useHabits, getTodayDateString } from '../hooks/useHabits';
import StatCard from '../components/StatCard';
import ProgressRing from '../components/ProgressRing';
import WeeklyProgressChart from '../components/WeeklyProgressChart';
import HabitCard from '../components/HabitCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage({ onOpenAddModal, onEditHabit, onDeleteHabit }) {
  const { habits, summary, loading, error, selectedDate, toggleHabit } = useHabits();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFrequency, setFilterFrequency] = useState('all'); // 'all' | 'daily' | 'weekly'
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'completed' | 'pending'

  // Dynamic greeting based on current local hour
  const currentHour = new Date().getHours();
  let greeting = 'Good morning';
  if (currentHour >= 12 && currentHour < 17) {
    greeting = 'Good afternoon';
  } else if (currentHour >= 17) {
    greeting = 'Good evening';
  }

  // Filter habits according to search, frequency, and completion status
  const filteredHabits = useMemo(() => {
    return habits.filter(habit => {
      // Search
      const matchesSearch = habit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (habit.description && habit.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (habit.category && habit.category.toLowerCase().includes(searchQuery.toLowerCase()));

      // Frequency filter
      const matchesFrequency = filterFrequency === 'all' || habit.frequency === filterFrequency;

      // Status filter
      let matchesStatus = true;
      if (filterStatus === 'completed') {
        matchesStatus = Boolean(habit.completedToday);
      } else if (filterStatus === 'pending') {
        matchesStatus = !habit.completedToday;
      }

      return matchesSearch && matchesFrequency && matchesStatus;
    });
  }, [habits, searchQuery, filterFrequency, filterStatus]);

  const isToday = selectedDate === getTodayDateString();

  return (
    <div className="dashboard-page">
      {/* Hero / Welcome Banner */}
      <section className="welcome-banner">
        <div className="welcome-text-group">
          <div className="welcome-tag">
            <Sparkles size={14} className="sparkle-icon" />
            <span>Habit Tracking Dashboard</span>
          </div>
          <h1 className="welcome-headline">
            {greeting}, ready to achieve your goals?
          </h1>
          <p className="welcome-subtext">
            {isToday 
              ? `You have completed ${summary.completedHabits} of ${summary.totalHabits} habits today. Keep the momentum going!`
              : `Viewing historical habits for ${selectedDate}.`}
          </p>
        </div>

        {/* Circular Progress Widget */}
        <div className="welcome-progress-widget">
          <ProgressRing percentage={summary.completionPercentage} size={110} />
          <div className="widget-label">
            <span className="widget-title">Daily Progress</span>
            <span className="widget-stat">
              {summary.completedHabits}/{summary.totalHabits} Done
            </span>
          </div>
        </div>
      </section>

      {/* Metrics Row (FR-04) */}
      <section className="stats-grid">
        <StatCard
          title="Total Habits"
          value={summary.totalHabits}
          subtitle="Active routines being tracked"
          icon={Layers}
          color="blue"
        />
        <StatCard
          title="Completed Today"
          value={summary.completedHabits}
          subtitle="Checked off for today"
          icon={CheckCircle2}
          color="emerald"
          trend={{ text: `${summary.completionPercentage}% of target`, isPositive: summary.completionPercentage > 50 }}
        />
        <StatCard
          title="Pending Habits"
          value={summary.pendingHabits}
          subtitle="Remaining activities for today"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Completion Rate"
          value={`${summary.completionPercentage}%`}
          subtitle="Overall daily performance"
          icon={Flame}
          color="violet"
        />
      </section>

      {/* Weekly Progress Summary Visualizer (FR-04) */}
      <section className="chart-section">
        <WeeklyProgressChart weeklyProgress={summary.weeklyProgress} />
      </section>

      {/* Habits Section */}
      <section className="habits-section">
        {/* Controls Bar: Filters & Search */}
        <div className="habits-controls-bar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search habits by name, category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filters-group">
            {/* Frequency Filter */}
            <div className="pill-filters">
              <button
                className={`filter-pill ${filterFrequency === 'all' ? 'active' : ''}`}
                onClick={() => setFilterFrequency('all')}
              >
                All
              </button>
              <button
                className={`filter-pill ${filterFrequency === 'daily' ? 'active' : ''}`}
                onClick={() => setFilterFrequency('daily')}
              >
                Daily
              </button>
              <button
                className={`filter-pill ${filterFrequency === 'weekly' ? 'active' : ''}`}
                onClick={() => setFilterFrequency('weekly')}
              >
                Weekly
              </button>
            </div>

            {/* Status Filter */}
            <div className="pill-filters">
              <button
                className={`filter-pill ${filterStatus === 'all' ? 'active' : ''}`}
                onClick={() => setFilterStatus('all')}
              >
                All Status
              </button>
              <button
                className={`filter-pill ${filterStatus === 'completed' ? 'active' : ''}`}
                onClick={() => setFilterStatus('completed')}
              >
                Done ({summary.completedHabits})
              </button>
              <button
                className={`filter-pill ${filterStatus === 'pending' ? 'active' : ''}`}
                onClick={() => setFilterStatus('pending')}
              >
                Pending ({summary.pendingHabits})
              </button>
            </div>

            <button
              className="btn btn-primary btn-sm btn-desktop-add"
              onClick={onOpenAddModal}
            >
              <Plus size={16} />
              <span>Add Habit</span>
            </button>
          </div>
        </div>

        {/* Habits List / Feedback */}
        {loading && habits.length === 0 ? (
          <LoadingSpinner text="Loading habits from database..." />
        ) : filteredHabits.length > 0 ? (
          <div className="habits-cards-grid">
            {filteredHabits.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggle={toggleHabit}
                onEdit={onEditHabit}
                onDelete={onDeleteHabit}
              />
            ))}
          </div>
        ) : habits.length === 0 ? (
          <EmptyState
            message="No habits created yet"
            subtext="Start building your productive routine! Create your very first daily or weekly habit."
            onAction={onOpenAddModal}
            actionLabel="Create First Habit"
          />
        ) : (
          <EmptyState
            message="No matching habits"
            subtext="Try adjusting your search query or filter settings."
            onAction={() => {
              setSearchQuery('');
              setFilterFrequency('all');
              setFilterStatus('all');
            }}
            actionLabel="Clear Filters"
          />
        )}
      </section>
    </div>
  );
}
