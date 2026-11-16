import React from 'react';

export default function ProgressRing({ percentage = 0, size = 110, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPercentage = Math.min(100, Math.max(0, percentage));
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference;

  let strokeColor = '#3b82f6'; // blue
  if (clampedPercentage >= 100) {
    strokeColor = '#10b981'; // emerald
  } else if (clampedPercentage >= 50) {
    strokeColor = '#6366f1'; // indigo
  } else if (clampedPercentage > 0) {
    strokeColor = '#f59e0b'; // amber
  } else {
    strokeColor = '#94a3b8'; // slate
  }

  return (
    <div className="progress-ring-container" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="progress-ring-svg">
        {/* Background Circle */}
        <circle
          className="progress-ring-bg"
          stroke="var(--border-color)"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Foreground Animated Circle */}
        <circle
          className="progress-ring-fill"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{
            transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.4s ease'
          }}
        />
      </svg>
      <div className="progress-ring-content">
        <span className="progress-ring-number">{clampedPercentage}%</span>
        <span className="progress-ring-label">Done</span>
      </div>
    </div>
  );
}
