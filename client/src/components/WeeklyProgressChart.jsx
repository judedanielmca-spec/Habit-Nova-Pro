import React from 'react';
import { useHabits } from '../hooks/useHabits';

export default function WeeklyProgressChart({ weeklyProgress = [] }) {
  const { selectedDate, setSelectedDate } = useHabits();

  if (!weeklyProgress.length) return null;

  return (
    <div className="weekly-chart-card">
      <div className="weekly-chart-header">
        <h3 className="chart-title">7-Day Consistency</h3>
        <span className="chart-subtitle">Weekly Activity & Momentum</span>
      </div>

      <div className="weekly-bars-container">
        {weeklyProgress.map((item) => {
          const isSelected = item.date === selectedDate;
          const barHeight = Math.max(6, item.percentage);

          let barColor = 'var(--chart-bar-default)';
          if (item.percentage === 100) {
            barColor = 'var(--success-color)';
          } else if (item.percentage >= 50) {
            barColor = 'var(--primary-color)';
          } else if (item.percentage > 0) {
            barColor = 'var(--warning-color)';
          }

          return (
            <div
              key={item.date}
              className={`weekly-bar-col ${isSelected ? 'is-selected' : ''}`}
              onClick={() => setSelectedDate(item.date)}
              role="button"
              tabIndex={0}
              title={`${item.date} (${item.day}): ${item.completed}/${item.total} completed (${item.percentage}%)`}
            >
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    height: `${barHeight}%`,
                    backgroundColor: barColor
                  }}
                />
              </div>
              <div className="bar-meta">
                <span className="bar-day">{item.day}</span>
                <span className="bar-count">{item.completed}/{item.total}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
