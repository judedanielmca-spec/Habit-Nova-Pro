import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', trend }) {
  return (
    <div className={`stat-card stat-${color}`}>
      <div className="stat-header">
        <span className="stat-title">{title}</span>
        <div className={`stat-icon-wrapper icon-${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="stat-body">
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-subtitle">{subtitle}</div>}
      </div>
      {trend && (
        <div className="stat-footer">
          <span className={`trend-badge ${trend.isPositive ? 'trend-up' : 'trend-neutral'}`}>
            {trend.text}
          </span>
        </div>
      )}
    </div>
  );
}
