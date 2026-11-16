import React from 'react';
import { Calendar, Award, CheckCircle, TrendingUp } from 'lucide-react';
import CalendarGrid from '../components/CalendarGrid';
import { useHabits } from '../hooks/useHabits';

export default function ProgressHistoryPage() {
  const { habits } = useHabits();

  // Aggregate stats across habits
  const totalCompletionsEver = habits.reduce((acc, h) => acc + (h.totalCompletions || 0), 0);
  const bestOverallStreak = habits.reduce((acc, h) => Math.max(acc, h.longestStreak || 0), 0);
  const activeHabitsCount = habits.length;

  return (
    <div className="history-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress & Historical Records</h1>
          <p className="page-subtitle">
            Explore your consistency over time, review past days, and inspect daily checkoffs.
          </p>
        </div>
      </div>

      {/* Historical Milestones */}
      <div className="history-highlights-grid">
        <div className="highlight-card">
          <div className="highlight-icon icon-emerald">
            <CheckCircle size={22} />
          </div>
          <div className="highlight-info">
            <span className="highlight-number">{totalCompletionsEver}</span>
            <span className="highlight-label">Total Habit Checkoffs</span>
          </div>
        </div>

        <div className="highlight-card">
          <div className="highlight-icon icon-amber">
            <Award size={22} />
          </div>
          <div className="highlight-info">
            <span className="highlight-number">{bestOverallStreak} Days</span>
            <span className="highlight-label">Longest Streak Achieved</span>
          </div>
        </div>

        <div className="highlight-card">
          <div className="highlight-icon icon-blue">
            <TrendingUp size={22} />
          </div>
          <div className="highlight-info">
            <span className="highlight-number">{activeHabitsCount}</span>
            <span className="highlight-label">Active Habits Monitored</span>
          </div>
        </div>
      </div>

      {/* Interactive Calendar Component (FR-06) */}
      <CalendarGrid />
    </div>
  );
}
