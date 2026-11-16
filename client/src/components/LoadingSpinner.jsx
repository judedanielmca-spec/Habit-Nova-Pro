import React from 'react';

export default function LoadingSpinner({ text = 'Loading your habits...' }) {
  return (
    <div className="loading-state-container">
      <div className="spinner" />
      <span className="loading-text">{text}</span>
    </div>
  );
}
