import React from 'react';
import { 
  CheckCircle, 
  Calendar, 
  BarChart3, 
  ListChecks, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Sun, 
  Moon 
} from 'lucide-react';
import { useHabits, getTodayDateString } from '../hooks/useHabits';

export default function Navbar({ activeTab, setActiveTab, onOpenAddModal, theme, toggleTheme }) {
  const { selectedDate, setSelectedDate } = useHabits();
  const todayStr = getTodayDateString();

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${day}`);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    setSelectedDate(`${y}-${m}-${day}`);
  };

  const handleToday = () => {
    setSelectedDate(todayStr);
  };

  const isToday = selectedDate === todayStr;

  // Format date display
  const dateObj = new Date(selectedDate);
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div className="brand" onClick={() => setActiveTab('dashboard')} role="button" tabIndex={0}>
          <div className="brand-logo">
            <CheckCircle size={22} className="logo-icon" />
          </div>
          <div className="brand-info">
            <span className="brand-title">HabitNova</span>
            <span className="brand-badge">PRO</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <BarChart3 size={18} />
            <span>Dashboard</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'habits' ? 'active' : ''}`}
            onClick={() => setActiveTab('habits')}
          >
            <ListChecks size={18} />
            <span>Habits</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <Calendar size={18} />
            <span>History</span>
          </button>
        </nav>

        {/* Date Selector & Actions */}
        <div className="navbar-actions">
          {/* Quick Date Navigator */}
          <div className="date-navigator">
            <button 
              className="nav-icon-btn" 
              onClick={handlePrevDay} 
              title="Previous Day"
              aria-label="Previous Day"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              className={`date-display-btn ${isToday ? 'is-today' : ''}`}
              onClick={handleToday}
              title={isToday ? 'Viewing Today' : 'Click to jump to Today'}
            >
              <Calendar size={14} />
              <span>{isToday ? 'Today' : formattedDate}</span>
            </button>
            <button 
              className="nav-icon-btn" 
              onClick={handleNextDay} 
              title="Next Day"
              aria-label="Next Day"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Add Habit Button */}
          <button
            className="btn btn-primary btn-add-habit"
            onClick={onOpenAddModal}
          >
            <Plus size={18} />
            <span>New Habit</span>
          </button>
        </div>
      </div>
    </header>
  );
}
