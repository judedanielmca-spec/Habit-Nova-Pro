import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  CheckCircle2, 
  XCircle, 
  Flame, 
  Award 
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from './LoadingSpinner';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function CalendarGrid() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1); // 1-12
  const [calendarData, setCalendarData] = useState(null);
  const [selectedDayData, setSelectedDayData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCalendar = async (year, month) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getCalendarOverview(year, month);
      if (res && res.data) {
        setCalendarData(res.data);
        // Default select today if in the same month, or the first day
        const todayStr = `${year}-${String(month).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        const foundToday = res.data.days.find(d => d.date === todayStr);
        setSelectedDayData(foundToday || res.data.days[res.data.days.length - 1] || null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load calendar data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendar(currentYear, currentMonth);
  }, [currentYear, currentMonth]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentYear(prev => prev - 1);
      setCurrentMonth(12);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentYear(prev => prev + 1);
      setCurrentMonth(1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleCurrentMonth = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth() + 1);
  };

  // Calculate starting day of the week for the 1st day of current month
  const firstDayOfWeek = new Date(currentYear, currentMonth - 1, 1).getDay();

  return (
    <div className="calendar-section">
      {/* Calendar Header */}
      <div className="calendar-controls-card">
        <div className="calendar-title-group">
          <CalendarIcon size={22} className="calendar-header-icon" />
          <h2 className="calendar-current-label">
            {MONTH_NAMES[currentMonth - 1]} {currentYear}
          </h2>
        </div>

        <div className="calendar-nav-buttons">
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={handleCurrentMonth}
            title="Jump to Current Month"
          >
            Current Month
          </button>
          <div className="month-steppers">
            <button 
              className="nav-icon-btn" 
              onClick={handlePrevMonth}
              aria-label="Previous Month"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              className="nav-icon-btn" 
              onClick={handleNextMonth}
              aria-label="Next Month"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading monthly calendar history..." />
      ) : error ? (
        <div className="error-banner">{error}</div>
      ) : (
        <div className="calendar-layout-grid">
          {/* Calendar Month Grid */}
          <div className="calendar-month-card">
            {/* Weekday Labels */}
            <div className="weekdays-grid">
              {DAY_NAMES.map(name => (
                <div key={name} className="weekday-header">
                  {name}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="days-grid">
              {/* Padding empty slots for days before 1st */}
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} className="day-cell day-empty" />
              ))}

              {/* Real Month Days */}
              {calendarData?.days?.map(day => {
                const isSelected = selectedDayData?.date === day.date;
                const isTodayDate = 
                  today.getFullYear() === currentYear &&
                  today.getMonth() + 1 === currentMonth &&
                  today.getDate() === day.dayOfMonth;

                let cellTone = 'cell-none';
                if (day.isFullyCompleted) {
                  cellTone = 'cell-complete';
                } else if (day.isPartiallyCompleted) {
                  cellTone = 'cell-partial';
                }

                return (
                  <div
                    key={day.date}
                    className={`day-cell ${cellTone} ${isSelected ? 'cell-selected' : ''} ${isTodayDate ? 'cell-today' : ''}`}
                    onClick={() => setSelectedDayData(day)}
                    role="button"
                    tabIndex={0}
                    title={`${day.date}: ${day.completedCount}/${day.totalHabits} completed (${day.completionRate}%)`}
                  >
                    <div className="day-number-row">
                      <span className="day-number">{day.dayOfMonth}</span>
                      {isTodayDate && <span className="today-badge">Today</span>}
                    </div>

                    <div className="day-completion-indicator">
                      {day.totalHabits > 0 && (
                        <span className="day-fraction">
                          {day.completedCount}/{day.totalHabits}
                        </span>
                      )}
                    </div>

                    {day.totalHabits > 0 && (
                      <div className="day-mini-bar">
                        <div 
                          className="day-mini-bar-fill" 
                          style={{ width: `${day.completionRate}%` }} 
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="calendar-legend">
              <div className="legend-item">
                <span className="legend-swatch swatch-complete" />
                <span>100% Completed</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-partial" />
                <span>Partially Completed</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-none" />
                <span>No Activity / Incomplete</span>
              </div>
            </div>
          </div>

          {/* Selected Day Details Panel */}
          <div className="selected-day-card">
            {selectedDayData ? (
              <div className="day-detail-content">
                <div className="detail-header">
                  <div className="detail-date-title">
                    <h4>
                      {new Date(selectedDayData.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </h4>
                    <span className="detail-status-pill">
                      {selectedDayData.completionRate}% Goal Achieved
                    </span>
                  </div>
                  <div className="detail-fraction-badge">
                    <strong>{selectedDayData.completedCount}</strong> of {selectedDayData.totalHabits} habits completed
                  </div>
                </div>

                {/* Completed Habits Section */}
                <div className="detail-section">
                  <h5 className="detail-section-title text-success">
                    <CheckCircle2 size={16} />
                    <span>Completed Habits ({selectedDayData.completedHabits.length})</span>
                  </h5>

                  {selectedDayData.completedHabits.length > 0 ? (
                    <ul className="detail-habit-list">
                      {selectedDayData.completedHabits.map(h => (
                        <li key={h.id} className="detail-habit-item item-completed">
                          <span 
                            className="habit-dot-badge" 
                            style={{ backgroundColor: h.color || '#10b981' }} 
                          />
                          <span className="detail-habit-name">{h.name}</span>
                          <span className="detail-category-tag">{h.category}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="detail-empty-text">No habits were marked as completed on this day.</p>
                  )}
                </div>

                {/* Missed Habits Section */}
                <div className="detail-section">
                  <h5 className="detail-section-title text-muted">
                    <XCircle size={16} />
                    <span>Pending or Missed Habits ({selectedDayData.missedHabits.length})</span>
                  </h5>

                  {selectedDayData.missedHabits.length > 0 ? (
                    <ul className="detail-habit-list">
                      {selectedDayData.missedHabits.map(h => (
                        <li key={h.id} className="detail-habit-item item-missed">
                          <span 
                            className="habit-dot-badge" 
                            style={{ backgroundColor: h.color || '#94a3b8' }} 
                          />
                          <span className="detail-habit-name">{h.name}</span>
                          <span className="detail-category-tag">{h.category}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="detail-empty-text">Great job! All habits completed on this date.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="day-detail-placeholder">
                <p>Select any day on the calendar to view detailed completion records.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
